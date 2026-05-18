import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const documentType = formData.get('type') as string || 'resume'
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // Generate unique filename with timestamp and user ID
    const timestamp = Date.now()
    const fileExtension = file.name.split('.').pop()
    const uniqueFileName = `${session.user.id}_${timestamp}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`

    // Upload to Vercel Blob with unique filename
    const blob = await put(uniqueFileName, file, {
      access: 'public',
      addRandomSuffix: true, // Additional safety for uniqueness
    })

    // Get the candidate record
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    })

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 })
    }

    // Save to database
    const document = await prisma.document.create({
      data: {
        candidateId: candidate.id,
        documentType,
        fileName: file.name,
        fileUrl: blob.url,
        fileSize: file.size,
      }
    })

    // If resume, parse PDF text and return structured data for form pre-filling
    let parsedData = null
    
    // Note: PDF parsing temporarily disabled due to pdf-parse library compatibility issues
    // The file upload will still work, but text extraction is skipped
    console.log('PDF upload completed. Text parsing temporarily disabled for compatibility.')
    
    // TODO: Implement alternative PDF parsing solution (e.g., pdf2pic + OCR, or pdf.js-based solution)

    return NextResponse.json({ 
      data: document,
      parsedData // Return parsed data for form pre-filling
    })
  } catch (error) {
    console.error('Upload failed:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}

function capitalizeSkill(s: string): string {
  return s.split(' ').map(p => p ? p[0].toUpperCase() + p.slice(1) : p).join(' ')
}

// Very lightweight resume text parser. Heuristic-only, safe defaults.
function extractResumeFields(text: string) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const fullTextLower = text.toLowerCase()

  // Email
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)
  const email = emailMatch ? emailMatch[0] : undefined

  // Phone (US formats)
  const phoneMatch = text.match(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)
  const phone = phoneMatch ? phoneMatch[0] : undefined

  // Location (simple City, ST or City, State)
  const locationMatch = text.match(/([A-Za-z\s]+),\s*([A-Z]{2}|[A-Za-z]+)/)
  const location = locationMatch ? locationMatch[0] : undefined

  // Name: take the first non-empty line that doesn't contain common non-name tokens
  let candidateName: string | undefined
  for (const line of lines.slice(0, 5)) {
    if (line.length < 3) continue
    if (/(email|phone|linkedin|github|portfolio|resume|summary|objective)/i.test(line)) continue
    // Likely a name if it has 2-4 words, each capitalized
    const parts = line.split(/\s+/)
    const plausible = parts.length >= 2 && parts.length <= 4 && parts.every((p) => /^[A-Z][a-zA-Z\-'.]*$/.test(p))
    if (plausible) { candidateName = line; break }
  }
  let firstName: string | undefined
  let lastName: string | undefined
  if (candidateName) {
    const parts = candidateName.split(/\s+/)
    firstName = parts[0]
    lastName = parts.slice(1).join(' ') || undefined
  }

  // Education extraction (very simple)
  const education: Array<{ school: string; degree?: string; field?: string; startDate?: Date | null; endDate?: Date | null; isCurrent?: boolean; description?: string; }> = []
  const eduIdx = lines.findIndex((l) => /education/i.test(l))
  if (eduIdx !== -1) {
    for (let i = eduIdx + 1; i < Math.min(lines.length, eduIdx + 10); i++) {
      const l = lines[i]
      if (/experience|work history|licenses?/i.test(l)) break
      if (!l) continue
      // School
      if (/(university|college|institute|school)/i.test(l)) {
        const date = parseYearRange(l) || undefined
        education.push({
          school: l.replace(/\s*\([^)]*\)\s*/g, '').trim(),
          degree: guessDegreeFromLine(l),
          field: guessFieldFromLine(l),
          startDate: date?.start ?? null,
          endDate: date?.end ?? null,
          isCurrent: date?.isCurrent ?? false,
        })
      }
    }
  }

  // Experience extraction (very simple)
  const experience: Array<{ company: string; title: string; location?: string; startDate?: Date | null; endDate?: Date | null; isCurrent?: boolean; description?: string; }> = []
  const expIdx = lines.findIndex((l) => /experience|work history/i.test(l))
  if (expIdx !== -1) {
    for (let i = expIdx + 1; i < Math.min(lines.length, expIdx + 40); i++) {
      const l = lines[i]
      if (/education|licenses?/i.test(l)) break
      if (!l) continue
      // Title at healthcare common roles
      if (/(nurse|rn|lpn|np|provider|clinician|charge nurse|staff nurse)/i.test(l)) {
        const title = l
        // Next lines may include company and dates
        const next = lines[i + 1] || ''
        const date = parseYearRange(l) || parseYearRange(next) || undefined
        const company = /(at|@)\s+([A-Za-z0-9&.,\-\s]+)/i.test(l) ? (l.match(/(at|@)\s+([A-Za-z0-9&.,\-\s]+)/i)?.[2] || 'Unknown Company') : (next && !/\d{4}/.test(next) ? next : 'Unknown Company')
        experience.push({
          company: company.trim(),
          title: title.trim(),
          location,
          startDate: date?.start ?? null,
          endDate: date?.end ?? null,
          isCurrent: date?.isCurrent ?? false,
          description: undefined,
        })
      }
    }
  }

  // Extract About/Summary section
  let about: string | undefined
  const summaryIdx = lines.findIndex((l) => /summary|about|objective|profile/i.test(l))
  if (summaryIdx !== -1) {
    const aboutLines = []
    for (let i = summaryIdx + 1; i < Math.min(lines.length, summaryIdx + 8); i++) {
      const l = lines[i]
      if (/experience|education|skills|work history/i.test(l)) break
      if (l && l.length > 10) aboutLines.push(l)
    }
    about = aboutLines.join(' ').trim() || undefined
  }

  return {
    firstName,
    lastName,
    email,
    phone,
    location,
    about,
    education,
    experience,
  }
}

function parseYearRange(line: string): { start: Date | null; end: Date | null; isCurrent: boolean } | null {
  const m = line.match(/(\b\d{4})\s*[–-]\s*(Present|\b\d{4})/i)
  if (!m) return null
  const startYear = parseInt(m[1], 10)
  const endPart = m[2]
  const endYear = /present/i.test(endPart) ? null : parseInt(endPart, 10)
  return {
    start: isNaN(startYear) ? null : new Date(startYear, 0, 1),
    end: endYear && !isNaN(endYear) ? new Date(endYear, 11, 31) : null,
    isCurrent: /present/i.test(endPart),
  }
}

function guessDegreeFromLine(line: string): string | undefined {
  if (/\bBSN\b/i.test(line)) return 'BSN'
  if (/\bMSN\b/i.test(line)) return 'MSN'
  if (/bachelor/i.test(line)) return 'Bachelor'
  if (/master/i.test(line)) return 'Master'
  if (/associate/i.test(line)) return 'Associate'
  return undefined
}

function guessFieldFromLine(line: string): string | undefined {
  const m = line.match(/in\s+([A-Za-z\s&]+)/i)
  return m ? m[1].trim() : undefined
}
