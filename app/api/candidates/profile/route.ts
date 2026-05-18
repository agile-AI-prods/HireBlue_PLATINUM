import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id || session.user.role !== 'candidate') {
      return NextResponse.json({ error: 'Candidate access required' }, { status: 403 })
    }

    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id },
      include: {
        user: true,
        skills: true,
        educations: true,
        experiences: true,
        documents: true
      }
    })

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 })
    }

    return NextResponse.json(candidate)

  } catch (error) {
    console.error('Error fetching candidate profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}
