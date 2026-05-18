import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * GET /api/recruiters/pipeline
 * Get recruiter's pipeline data
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== 'recruiter') {
      return NextResponse.json({ error: 'Recruiter access required' }, { status: 403 });
    }

    // Get or create recruiter profile
    let recruiter = await executeWithRetry(async () => {
      return await prisma.recruiter.findUnique({
        where: { userId: session.user.id }
      });
    });

    if (!recruiter) {
      // Create recruiter profile if it doesn't exist
      const userName = session.user.name || session.user.email || 'Recruiter';
      const nameParts = userName.split(' ');

      recruiter = await executeWithRetry(async () => {
        return await prisma.recruiter.create({
          data: {
            userId: session.user.id,
            firstName: nameParts[0] || 'Recruiter',
            lastName: nameParts.slice(1).join(' ') || '',
            email: session.user.email,
            title: 'Recruiter',
            territory: 'General',
            commission: 0.15, // 15% default commission
          }
        });
      });
    }

    // Check if we have pipeline entries
    let pipelineEntries = await executeWithRetry(async () => {
      return await prisma.recruiterPipeline.findMany({
        where: { recruiterId: session.user.id }, // Use session.user.id since it points to User table
        include: {
          candidate: {
            include: {
              user: { select: { name: true, email: true } }
            }
          },
          job: {
            include: {
              employer: { select: { companyName: true } }
            }
          }
        }
      });
    });

    // Transform data for UI compatibility
    const candidates = pipelineEntries.map((entry: any) => ({
      id: entry.candidate.id,
      firstName: entry.candidate.user.name?.split(' ')[0] || entry.candidate.firstName || 'Unknown',
      lastName: entry.candidate.user.name?.split(' ').slice(1).join(' ') || entry.candidate.lastName || '',
      title: `${entry.candidate.licenseType || 'Trade'} Professional`,
      trade: entry.candidate.licenseType || 'Unknown',
      matchScore: parseFloat(entry.matchScore.toString()),
      appliedDate: entry.addedToPlacement.toISOString(),
      jobTitle: entry.job.title,
      jobId: entry.job.id,
      pipelineStage: entry.status,
      priority: entry.priority,
      notes: entry.notes,
      strengths: entry.strengths,
      gaps: entry.gaps,
      recommendations: entry.recommendations,
    }));

    return NextResponse.json({
      candidates,
      total: candidates.length,
      hasMore: false,
    });

  } catch (error) {
    console.error('Pipeline API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pipeline data' },
      { status: 500 }
    );
  }
}