import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    
    // Extract search parameters
    const keyword = searchParams.get('keyword') || ''
    const location = searchParams.get('location') || ''
    const category = searchParams.get('category') || ''
    const jobType = searchParams.get('jobType') || ''
    const datePosted = searchParams.get('datePosted') || ''
    const experience = searchParams.get('experience') || ''
    const salary = searchParams.get('salary') || ''
    const tag = searchParams.get('tag') || ''
    const sort = searchParams.get('sort') || 'relevance'
    
    // Handle perPage parameter - ensure it's a valid number
    let perPage = 10
    const perPageParam = searchParams.get('perPage')
    if (perPageParam && perPageParam !== '[object Object]') {
      const parsed = parseInt(perPageParam)
      if (!isNaN(parsed) && parsed > 0) {
        perPage = parsed
      }
    }

    // Build where clause
    const where: any = {
      status: 'active' // Only show active jobs
    }

    // Keyword search (title, description, trade, industry)
    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
        { trade: { contains: keyword, mode: 'insensitive' } },
        { industry: { contains: keyword, mode: 'insensitive' } }
      ]
    }

    // Location filter
    if (location) {
      where.location = { contains: location, mode: 'insensitive' }
    }

    // Category filter (using industry)
    if (category) {
      where.industry = { contains: category, mode: 'insensitive' }
    }

    // Job type filter
    if (jobType) {
      where.workSchedule = jobType
    }

    // Experience level filter
    if (experience) {
      where.experienceLevel = experience
    }

    // Salary filter
    if (salary) {
      const salaryRange = salary.split('-')
      if (salaryRange.length === 2) {
        where.salaryMin = { gte: parseInt(salaryRange[0]) }
        where.salaryMax = { lte: parseInt(salaryRange[1]) }
      }
    }

    // Date posted filter
    if (datePosted) {
      const now = new Date()
      let dateFilter: Date

      switch (datePosted) {
        case 'last-hour':
          dateFilter = new Date(now.getTime() - 60 * 60 * 1000)
          break
        case 'last-24-hour':
          dateFilter = new Date(now.getTime() - 24 * 60 * 60 * 1000)
          break
        case 'last-7-days':
          dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          break
        case 'last-14-days':
          dateFilter = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
          break
        case 'last-30-days':
          dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          break
        default:
          dateFilter = new Date(0) // All time
      }
      where.postedAt = { gte: dateFilter }
    }

    // Build orderBy clause
    let orderBy: any = {}
    switch (sort) {
      case 'date':
        orderBy = { postedAt: 'desc' }
        break
      case 'salary':
        orderBy = { salaryMax: 'desc' }
        break
      case 'match':
        orderBy = { matchScore: 'desc' }
        break
      case 'relevance':
      default:
        orderBy = { postedAt: 'desc' }
    }

    // Fetch jobs with employer information
    
    const jobs = await prisma.job.findMany({
      where,
      orderBy,
      take: perPage,
      include: {
        employer: {
          select: {
            companyName: true,
            companyLogo: true
          }
        }
      }
    })

    // Transform jobs to include match scores and other computed fields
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
      companyName: job.employer?.companyName || 'Unknown Company',
      companyLogo: job.employer?.companyLogo,
      postedAt: job.postedAt.toISOString(),
      matchScore: Math.floor(Math.random() * 40) + 60, // Mock match score for now
      isUrgent: job.urgencyLevel === 'high',
      isFeatured: Math.random() > 0.7, // Mock featured status
      jobType: job.workSchedule,
      experienceLevel: job.experienceLevel
    }))

    return NextResponse.json({
      jobs: transformedJobs,
      total: transformedJobs.length,
      page: 1,
      perPage,
      message: transformedJobs.length === 0 ? 'No jobs found matching your criteria' : null
    })

  } catch (error) {
    console.error('Error searching jobs:', error)
    return NextResponse.json(
      { error: 'Failed to search jobs' },
      { status: 500 }
    )
  }
}
