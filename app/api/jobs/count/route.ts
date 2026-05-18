import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const totalJobs = await prisma.job.count()
    const activeJobs = await prisma.job.count({
      where: { status: 'active' }
    })
    
    return NextResponse.json({
      totalJobs,
      activeJobs,
      message: activeJobs === 0 ? 'No active jobs found in database' : `${activeJobs} active jobs found`
    })

  } catch (error) {
    console.error('Error counting jobs:', error)
    return NextResponse.json(
      { error: 'Failed to count jobs' },
      { status: 500 }
    )
  }
}
