import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Verify license via ProviderLicense fallback (mock)
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = await request.json()
  const { licenseNumber, state, firstName, lastName } = body
  if (!licenseNumber || !state) return NextResponse.json({ error: 'Missing licenseNumber/state' }, { status: 400 })

  const match = await prisma.providerLicense.findFirst({ where: { licenseNumber, state } })
  if (!match) {
    return NextResponse.json({ verified: false, reason: 'not_found' })
  }

  const active = match.status?.toLowerCase() === 'active' && (!match.expirationDate || match.expirationDate > new Date())
  const nameOk = compareNames({ firstName, lastName }, { firstName: match.firstName || '', lastName: match.lastName || '' })

  const verified = active && nameOk

  return NextResponse.json({
    verified,
    reason: verified ? 'ok' : active ? 'name_mismatch' : 'inactive_or_expired',
    normalized: {
      provider: match.provider,
      licenseType: match.licenseType,
      licenseNumber: match.licenseNumber,
      status: match.status,
      issueDate: match.issueDate,
      expirationDate: match.expirationDate,
      firstName: match.firstName,
      lastName: match.lastName,
      state: match.state,
    }
  })
}

function compareNames(a: { firstName?: string; lastName?: string }, b: { firstName?: string; lastName?: string }) {
  const norm = (s?: string) => (s || '').trim().toLowerCase()
  return !!(norm(a.firstName) === norm(b.firstName) && norm(a.lastName) === norm(b.lastName))
}


