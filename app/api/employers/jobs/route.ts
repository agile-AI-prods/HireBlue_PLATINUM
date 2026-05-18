import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get employer ID from user session
    const employer = await prisma.employer.findUnique({
      where: { userId: session.user.id }
    })

    if (!employer) {
      return NextResponse.json(
        { error: 'Employer profile not found' },
        { status: 404 }
      )
    }

    // Get jobs for this employer
    const jobs = await prisma.job.findMany({
      where: {
        employerId: employer.id
      },
      include: {
        applications: {
          select: {
            id: true,
            status: true
          }
        }
      },
      orderBy: {
        postedAt: 'desc'
      }
    })

    // Transform the data for the frontend
    const transformedJobs = jobs.map(job => ({
      id: job.id,
      title: job.title,
      trade: job.trade,
      industry: job.industry,
      location: job.location,
      description: job.description,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      payType: job.payType,
      status: job.status,
      postedAt: job.postedAt,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      applicationCount: job.applications.length,
      applications: job.applications
    }))

    return NextResponse.json({
      jobs: transformedJobs,
      total: jobs.length
    })

  } catch (error) {
    console.error('Error fetching employer jobs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}
