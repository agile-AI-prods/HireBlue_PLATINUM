import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { jobManager } from '@/lib/jobs/backgroundJobManager';

/**
 * GET /api/jobs/[id]
 * Get specific job status
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
    }

    const params = await context.params;
    const job = jobManager.getJob(params.id);

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json({
      job: {
        ...job,
        createdAt: job.createdAt.toISOString(),
        startedAt: job.startedAt?.toISOString(),
        completedAt: job.completedAt?.toISOString(),
      }
    });

  } catch (error) {
    console.error('Job status API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch job status' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/jobs/[id]
 * Cancel a job
 */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
    }

    const params = await context.params;
    const success = jobManager.cancelJob(params.id);

    if (!success) {
      return NextResponse.json({ error: 'Job not found or cannot be cancelled' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Job cancelled successfully',
    });

  } catch (error) {
    console.error('Cancel job API error:', error);
    return NextResponse.json(
      { error: 'Failed to cancel job' },
      { status: 500 }
    );
  }
}