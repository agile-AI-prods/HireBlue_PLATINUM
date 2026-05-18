import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id: jobId } = await params

    // Verify the job belongs to the authenticated employer
    const employer = await prisma.employer.findUnique({
      where: { userId: session.user.id }
    })

    if (!employer) {
      return NextResponse.json(
        { error: 'Employer profile not found' },
        { status: 404 }
      )
    }

    const job = await prisma.job.findFirst({
      where: {
        id: jobId,
        employerId: employer.id
      }
    })

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found or access denied' },
        { status: 404 }
      )
    }

    // Get applications for this job
    const applications = await prisma.application.findMany({
      where: {
        jobId: jobId
      },
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            location: true,
            experienceLevel: true,
            skills: {
              select: {
                name: true
              }
            },
            profileImage: true,
            user: {
              select: {
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        appliedAt: 'desc'
      }
    })

    return NextResponse.json({
      applications: applications,
      total: applications.length
    })

  } catch (error) {
    console.error('Error fetching job applications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    )
  }
}
