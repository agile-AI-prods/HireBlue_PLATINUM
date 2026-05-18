import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, connectWithRetry } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get candidate
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id },
    });

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    // Get all jobs
    const allJobs = await prisma.job.findMany({
      where: { status: 'active' },
      select: { id: true, title: true },
      take: 10,
    });

    // Get all match scores for this candidate
    const matchScores = await prisma.matchScore.findMany({
      where: { candidateId: candidate.id },
      include: {
        job: {
          select: { id: true, title: true },
        },
      },
    });

    // Check which jobs have matches
    const jobMatchStatus = allJobs.map(job => {
      const match = matchScores.find(m => m.job.id === job.id);
      return {
        jobId: job.id,
        jobTitle: job.title,
        hasMatch: !!match,
        matchScore: match?.overallScore,
      };
    });

    return NextResponse.json({
      candidateId: candidate.id,
      totalJobs: allJobs.length,
      totalMatches: matchScores.length,
      jobMatchStatus,
      allMatchedJobIds: matchScores.map(m => m.job.id),
      allAvailableJobIds: allJobs.map(j => j.id),
    });
  } catch (error: any) {
    console.error('Error checking matches:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
