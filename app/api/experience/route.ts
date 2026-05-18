import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
  if (!candidate) return NextResponse.json({ data: [] })
  const experiences = await prisma.experience.findMany({ where: { candidateId: candidate.id }, orderBy: { startDate: 'desc' } })
  return NextResponse.json({ data: experiences })
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const body = await request.json()
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
    if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })

    const created = await prisma.experience.create({
      data: {
        candidateId: candidate.id,
        company: body.company,
        title: body.title,
        location: body.location || null,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        isCurrent: Boolean(body.isCurrent),
        description: body.description || null,
      },
    })
    return NextResponse.json({ data: created })
  } catch (error) {
    console.error('POST /api/experience error', error)
    return NextResponse.json({ error: 'Failed to create experience' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const body = await request.json()
    if (!body.id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    // Enforce ownership
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
    if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })

    const existing = await prisma.experience.findUnique({ where: { id: body.id } })
    if (!existing || existing.candidateId !== candidate.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const updated = await prisma.experience.update({
      where: { id: existing.id },
      data: {
        company: body.company,
        title: body.title,
        location: body.location ?? undefined,
        startDate: body.startDate ? new Date(body.startDate) : undefined,
        endDate: body.endDate ? new Date(body.endDate) : undefined,
        isCurrent: typeof body.isCurrent === 'boolean' ? body.isCurrent : undefined,
        description: body.description ?? undefined,
      },
    })
    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error('PUT /api/experience error', error)
    return NextResponse.json({ error: 'Failed to update experience' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    // Enforce ownership
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } })
    if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    const existing = await prisma.experience.findUnique({ where: { id } })
    if (!existing || existing.candidateId !== candidate.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    await prisma.experience.delete({ where: { id: existing.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/experience error', error)
    return NextResponse.json({ error: 'Failed to delete experience' }, { status: 500 })
  }
}


