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

    // Get employer profile
    const employer = await prisma.employer.findUnique({
      where: { userId: session.user.id }
    })

    if (!employer) {
      return NextResponse.json(
        { error: 'Employer profile not found' },
        { status: 404 }
      )
    }

    // Get job statistics
    const totalJobs = await prisma.job.count({
      where: { employerId: employer.id }
    })

    const activeJobs = await prisma.job.count({
      where: { 
        employerId: employer.id,
        status: 'active'
      }
    })

    // Get application statistics
    const totalApplications = await prisma.application.count({
      where: {
        job: {
          employerId: employer.id
        }
      }
    })

    // Get average match score (mock for now)
    const avgMatchScore = Math.floor(Math.random() * 20) + 70

    // Get top performing jobs
    const topPerformingJobs = await prisma.job.findMany({
      where: { employerId: employer.id },
      orderBy: { postedAt: 'desc' },
      take: 5,
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    })

    const transformedTopJobs = topPerformingJobs.map(job => ({
      id: job.id,
      title: job.title,
      trade: job.trade,
      industry: job.industry,
      location: job.location,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      payType: job.payType,
      status: job.status,
      postedAt: job.postedAt.toISOString(),
      applicationCount: job._count.applications,
      viewCount: Math.floor(Math.random() * 100) + 20, // Mock view count
      matchScore: Math.floor(Math.random() * 30) + 60 // Mock match score
    }))

    return NextResponse.json({
      totalJobs,
      activeJobs,
      totalApplications,
      avgMatchScore,
      topPerformingJobs: transformedTopJobs
    })

  } catch (error) {
    console.error('Error fetching employer analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
