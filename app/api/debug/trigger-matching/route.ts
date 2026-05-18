import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get current candidate
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id },
    });

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    // Check if candidate has quadrant scores
    const hasQuadrantScores = candidate.qIntrinsic && candidate.qGrowth &&
      candidate.qStability && candidate.qSwitching;

    if (!hasQuadrantScores) {
      return NextResponse.json({
        error: 'Candidate has not completed assessment',
        candidate: {
          id: candidate.id,
          assessmentCompleted: candidate.assessmentCompleted,
          qIntrinsic: candidate.qIntrinsic,
          qGrowth: candidate.qGrowth,
          qStability: candidate.qStability,
          qSwitching: candidate.qSwitching,
        }
      }, { status: 400 });
    }

    // Trigger batch matching
    const matchingResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/matching/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidateId: candidate.id,
        mode: 'candidate',
      }),
    });

    const matchingResult = await matchingResponse.json();

    // Check existing match scores
    const existingMatches = await prisma.matchScore.findMany({
      where: { candidateId: candidate.id },
      include: {
        job: {
          select: {
            id: true,
            title: true,
          },
          include: {
            employer: {
              select: {
                companyName: true,
              }
            }
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      candidate: {
        id: candidate.id,
        assessmentCompleted: candidate.assessmentCompleted,
        qIntrinsic: candidate.qIntrinsic,
        qGrowth: candidate.qGrowth,
        qStability: candidate.qStability,
        qSwitching: candidate.qSwitching,
      },
      matchingResult,
      existingMatches: existingMatches.length,
      matches: existingMatches.slice(0, 3) // Show first 3 matches
    });
  } catch (error) {
    console.error('Error triggering matching:', error);
    return NextResponse.json({ error: 'Failed to trigger matching' }, { status: 500 });
  }
}
