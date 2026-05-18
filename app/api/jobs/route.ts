import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { jobManager } from '@/lib/jobs/backgroundJobManager';

/**
 * GET /api/jobs
 * Get background jobs status
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
    }

    const jobs = jobManager.getJobs();

    return NextResponse.json({
      jobs: jobs.map(job => ({
        ...job,
        createdAt: job.createdAt.toISOString(),
        startedAt: job.startedAt?.toISOString(),
        completedAt: job.completedAt?.toISOString(),
      })),
      total: jobs.length,
    });

  } catch (error) {
    console.error('Jobs API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/jobs
 * Create a new background job
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
    }

    const body = await request.json();
    const { type, data, estimatedDuration } = body;

    if (!type || !['match-recalculation', 'bulk-email', 'data-export', 'data-import', 'pipeline-refresh'].includes(type)) {
      return NextResponse.json({ error: 'Invalid job type' }, { status: 400 });
    }

    const jobId = jobManager.addJob(type, data || {}, estimatedDuration || 300);

    return NextResponse.json({
      success: true,
      jobId,
      message: 'Job created successfully',
    });

  } catch (error) {
    console.error('Create job API error:', error);
    return NextResponse.json(
      { error: 'Failed to create job' },
      { status: 500 }
    );
  }
}