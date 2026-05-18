import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Admin-only CSV upload endpoint to import provider license records
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const source = (formData.get('source') as string) || 'upload'
  if (!file) return NextResponse.json({ error: 'Missing file' }, { status: 400 })

  const text = await file.text()
  // Basic CSV parse (no quoted fields handling beyond simple split).
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0)
  if (lines.length < 2) return NextResponse.json({ error: 'Empty CSV' }, { status: 400 })

  const header = lines[0].split(',').map(h => h.trim().toLowerCase())
  const idx = (name: string) => header.findIndex(h => h.includes(name.toLowerCase()))

  const res = { inserted: 0, updated: 0, errors: 0 }

  for (let i = 1; i < lines.length; i++) {
    try {
      const cols = lines[i].split(',')
      const record = {
        provider: 'TDLR-MOCK',
        licenseType: cols[idx('license type')]?.trim() || '',
        licenseNumber: cols[idx('license number')]?.trim() || cols[idx('license number / id')]?.trim() || '',
        status: cols[idx('license status')]?.trim() || '',
        state: cols[idx('jurisdiction state')]?.trim() || cols[idx('state')]?.trim() || '',
        county: cols[idx('county')]?.trim() || null,
        issueDate: parseDate(cols[idx('issue date')]),
        expirationDate: parseDate(cols[idx('expiration date')]),
        firstName: cols[idx('first name')]?.trim() || null,
        lastName: cols[idx('last name')]?.trim() || null,
        phone: cols[idx('phone')]?.trim() || null,
        email: cols[idx('email')]?.trim() || null,
        dateOfBirth: parseDate(cols[idx('date of birth')]),
        city: cols[idx('houston')]?.trim() || null, // column holds city in sample
        stateFull: cols[idx('state')]?.trim() || null,
        zipcode: cols[idx('zipcode')]?.trim() || null,
        source,
      }

      if (!record.licenseNumber || !record.state) continue

      // Upsert by (state, licenseNumber)
      const existing = await prisma.providerLicense.findFirst({ where: { state: record.state, licenseNumber: record.licenseNumber } })
      if (existing) {
        await prisma.providerLicense.update({ where: { id: existing.id }, data: record })
        res.updated++
      } else {
        await prisma.providerLicense.create({ data: record })
        res.inserted++
      }
    } catch (e) {
      res.errors++
    }
  }

  return NextResponse.json({ success: true, ...res })
}

function parseDate(v?: string): Date | null {
  if (!v) return null
  const s = v.trim()
  if (!s) return null
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d
}


