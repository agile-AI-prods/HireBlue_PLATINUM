import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/debug/candidate-status
 * Debug endpoint to check candidate assessment status
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Get candidate profile
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        assessmentCompleted: true,
        assessmentCompletedAt: true,
        qIntrinsic: true,
        qGrowth: true,
        qStability: true,
        qSwitching: true,
        quadrantAnswers: true,
      },
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate profile not found' },
        { status: 404 }
      );
    }

    // Get assessment responses count
    const responseCount = await prisma.assessmentResponse.count({
      where: { userId: session.user.id },
    });

    return NextResponse.json({
      userId: session.user.id,
      candidateId: candidate.id,
      assessmentCompleted: candidate.assessmentCompleted,
      assessmentCompletedAt: candidate.assessmentCompletedAt,
      quadrantScores: {
        qIntrinsic: candidate.qIntrinsic,
        qGrowth: candidate.qGrowth,
        qStability: candidate.qStability,
        qSwitching: candidate.qSwitching,
      },
      responseCount,
      hasQuadrantAnswers: !!candidate.quadrantAnswers,
    });
  } catch (error) {
    console.error('Error checking candidate status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
