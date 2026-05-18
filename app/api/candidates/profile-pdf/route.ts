import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Get candidate data with all relations
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id },
      include: {
        user: true,
        educations: true,
        experiences: true,
        skills: true,
        awards: true,
      }
    })

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 })
    }

    // Import PDF library dynamically to avoid build issues
    const pdfLib = await import('pdf-lib')
    const PDFDocument = pdfLib.PDFDocument
    const rgb = pdfLib.rgb

    // Create PDF document
    const pdfDoc = await PDFDocument.create()
    const page = pdfDoc.addPage([612, 792]) // Letter size
    const { width, height } = page.getSize()

    // Colors
    const primaryColor = rgb(0.2, 0.4, 0.8)
    const textColor = rgb(0.2, 0.2, 0.2)
    const lightGray = rgb(0.9, 0.9, 0.9)

    let currentY = height - 60

    // Header
    page.drawText(`${candidate.firstName} ${candidate.lastName}`, {
      x: 50,
      y: currentY,
      size: 24,
      color: primaryColor,
    })
    currentY -= 30

    if (candidate.title) {
      page.drawText(candidate.title, {
        x: 50,
        y: currentY,
        size: 16,
        color: textColor,
      })
      currentY -= 20
    }

    // Contact info
    const contactInfo = []
    if (candidate.user.email) contactInfo.push(`Email: ${candidate.user.email}`)
    if (candidate.phone) contactInfo.push(`Phone: ${candidate.phone}`)
    if (candidate.location) contactInfo.push(`Location: ${candidate.location}`)

    contactInfo.forEach(info => {
      page.drawText(info, {
        x: 50,
        y: currentY,
        size: 12,
        color: textColor,
      })
      currentY -= 16
    })

    currentY -= 20

    // About section
    if (candidate.about) {
      page.drawText('About', {
        x: 50,
        y: currentY,
        size: 16,
        color: primaryColor,
      })
      currentY -= 20

      // Split long text into lines
      const aboutLines = wrapText(candidate.about, 70)
      aboutLines.forEach(line => {
        page.drawText(line, {
          x: 50,
          y: currentY,
          size: 11,
          color: textColor,
        })
        currentY -= 14
      })
      currentY -= 10
    }

    // Experience level and salary
    page.drawText('Professional Summary', {
      x: 50,
      y: currentY,
      size: 16,
      color: primaryColor,
    })
    currentY -= 20

    if (candidate.experienceLevel) {
      page.drawText(`Experience Level: ${formatExperienceLevel(candidate.experienceLevel)}`, {
        x: 50,
        y: currentY,
        size: 11,
        color: textColor,
      })
      currentY -= 16
    }

    if (candidate.expectedSalaryRange) {
      page.drawText(`Expected Salary: ${candidate.expectedSalaryRange} (${candidate.expectedSalaryType || 'yearly'})`, {
        x: 50,
        y: currentY,
        size: 11,
        color: textColor,
      })
      currentY -= 16
    }

    if (candidate.ageRange) {
      page.drawText(`Age Range: ${candidate.ageRange}`, {
        x: 50,
        y: currentY,
        size: 11,
        color: textColor,
      })
      currentY -= 16
    }

    currentY -= 10

    // License info
    if (candidate.licenseNumber) {
      page.drawText('License Information', {
        x: 50,
        y: currentY,
        size: 16,
        color: primaryColor,
      })
      currentY -= 20

      page.drawText(`License: ${candidate.licenseType || ''} #${candidate.licenseNumber}`, {
        x: 50,
        y: currentY,
        size: 11,
        color: textColor,
      })
      currentY -= 16

      page.drawText(`State: ${candidate.licenseState || ''}`, {
        x: 50,
        y: currentY,
        size: 11,
        color: textColor,
      })
      currentY -= 16

      currentY -= 10
    }

    // Skills
    if (candidate.skills.length > 0) {
      page.drawText('Skills', {
        x: 50,
        y: currentY,
        size: 16,
        color: primaryColor,
      })
      currentY -= 20

      const skillNames = candidate.skills.map(s => s.name).join(', ')
      const skillLines = wrapText(skillNames, 70)
      skillLines.forEach(line => {
        page.drawText(line, {
          x: 50,
          y: currentY,
          size: 11,
          color: textColor,
        })
        currentY -= 14
      })
      currentY -= 10
    }

    // Languages
    if (candidate.languages.length > 0) {
      page.drawText('Languages', {
        x: 50,
        y: currentY,
        size: 16,
        color: primaryColor,
      })
      currentY -= 20

      const languageText = candidate.languages.join(', ')
      const languageLines = wrapText(languageText, 70)
      languageLines.forEach(line => {
        page.drawText(line, {
          x: 50,
          y: currentY,
          size: 11,
          color: textColor,
        })
        currentY -= 14
      })
      currentY -= 10
    }

    // Fit scores
    if (candidate.overallFitScore !== null) {
      page.drawText('Cultural Fit Assessment', {
        x: 50,
        y: currentY,
        size: 16,
        color: primaryColor,
      })
      currentY -= 20

      page.drawText(`Overall Fit Score: ${candidate.overallFitScore}/100`, {
        x: 50,
        y: currentY,
        size: 11,
        color: textColor,
      })
      currentY -= 16

      if (candidate.readinessTier) {
        page.drawText(`Readiness to Move: ${formatReadinessTier(candidate.readinessTier)}`, {
          x: 50,
          y: currentY,
          size: 11,
          color: textColor,
        })
        currentY -= 16
      }

      const fitScores = [
        { label: 'Intrinsic Drive', score: candidate.intrinsicDriveScore },
        { label: 'Social Fulfillment', score: candidate.socialFulfillmentScore },
        { label: 'Stability', score: candidate.stabilityScore },
        { label: 'Growth & Values', score: candidate.growthValuesScore },
        { label: 'Switching Intent', score: candidate.switchingIntentScore },
      ]

      fitScores.forEach(({ label, score }) => {
        if (score !== null) {
          page.drawText(`${label}: ${score}/100`, {
            x: 70,
            y: currentY,
            size: 10,
            color: textColor,
          })
          currentY -= 14
        }
      })
    }

    // Generate PDF buffer
    const pdfBytes = await pdfDoc.save()

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${candidate.firstName}_${candidate.lastName}_Profile.pdf"`,
      },
    })

  } catch (error) {
    console.error('PDF generation failed:', error)
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 })
  }
}

// Helper functions
function wrapText(text: string, maxLength: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let currentLine = ''

  words.forEach(word => {
    if ((currentLine + word).length <= maxLength) {
      currentLine += (currentLine ? ' ' : '') + word
    } else {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    }
  })

  if (currentLine) lines.push(currentLine)
  return lines
}

function formatExperienceLevel(level: string): string {
  const levels = {
    fresh: 'Fresh/Entry Level',
    junior: 'Junior (1-3 years)',
    senior: 'Senior (4-8 years)',
    expert: 'Expert (8+ years)'
  }
  return levels[level as keyof typeof levels] || level
}

function formatReadinessTier(tier: string): string {
  const tiers = {
    now: 'Immediately Available',
    '30d': 'Available in 30 Days',
    quarter: 'Available in 3 Months',
    year: 'Available in 6-12 Months'
  }
  return tiers[tier as keyof typeof tiers] || tier
}
