import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET all education records for the authenticated candidate
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
  if (!candidate) {
    return NextResponse.json({ data: [] })
  }

  const educations = await prisma.education.findMany({ where: { candidateId: candidate.id }, orderBy: { startDate: 'desc' } })
  return NextResponse.json({ data: educations })
}

// POST create a new education record
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
    if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })

    const created = await prisma.education.create({
      data: {
        candidateId: candidate.id,
        school: body.school,
        degree: body.degree || null,
        field: body.field || null,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        isCurrent: Boolean(body.isCurrent),
        description: body.description || null,
      },
    })
    return NextResponse.json({ data: created })
  } catch (error) {
    console.error('POST /api/education error', error)
    return NextResponse.json({ error: 'Failed to create education' }, { status: 500 })
  }
}

// PUT update an education record
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    if (!body.id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    // Enforce ownership: ensure the education belongs to the authenticated candidate
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
    if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })

    const existing = await prisma.education.findUnique({ where: { id: body.id } })
    if (!existing || existing.candidateId !== candidate.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const updated = await prisma.education.update({
      where: { id: existing.id },
      data: {
        school: body.school,
        degree: body.degree ?? undefined,
        field: body.field ?? undefined,
        startDate: body.startDate ? new Date(body.startDate) : undefined,
        endDate: body.endDate ? new Date(body.endDate) : undefined,
        isCurrent: typeof body.isCurrent === 'boolean' ? body.isCurrent : undefined,
        description: body.description ?? undefined,
      },
    })
    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error('PUT /api/education error', error)
    return NextResponse.json({ error: 'Failed to update education' }, { status: 500 })
  }
}

// DELETE an education record (expects ?id=)
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    // Enforce ownership
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
    if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })

    const existing = await prisma.education.findUnique({ where: { id } })
    if (!existing || existing.candidateId !== candidate.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    await prisma.education.delete({ where: { id: existing.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/education error', error)
    return NextResponse.json({ error: 'Failed to delete education' }, { status: 500 })
  }
}


