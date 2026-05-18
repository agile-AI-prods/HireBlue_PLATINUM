import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/debug/fix-assessment-status
 * Fix assessment completion status for candidates who have quadrant scores but flag is false
 */
export async function POST(request: NextRequest) {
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
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate profile not found' },
        { status: 404 }
      );
    }

    // Check if we have quadrant scores but assessment is marked as not completed
    const hasQuadrantScores = candidate.qIntrinsic && candidate.qGrowth && 
                            candidate.qStability && candidate.qSwitching;

    if (hasQuadrantScores && !candidate.assessmentCompleted) {
      // Fix the assessment completion status
      const updatedCandidate = await prisma.candidate.update({
        where: { userId: session.user.id },
        data: {
          assessmentCompleted: true,
          assessmentCompletedAt: candidate.assessmentCompletedAt || new Date(),
        },
      });

      return NextResponse.json({
        message: 'Assessment status fixed',
        before: {
          assessmentCompleted: candidate.assessmentCompleted,
          assessmentCompletedAt: candidate.assessmentCompletedAt,
        },
        after: {
          assessmentCompleted: updatedCandidate.assessmentCompleted,
          assessmentCompletedAt: updatedCandidate.assessmentCompletedAt,
        },
        quadrantScores: {
          qIntrinsic: candidate.qIntrinsic,
          qGrowth: candidate.qGrowth,
          qStability: candidate.qStability,
          qSwitching: candidate.qSwitching,
        },
      });
    } else if (!hasQuadrantScores) {
      return NextResponse.json({
        message: 'No quadrant scores found - assessment genuinely not completed',
        assessmentCompleted: candidate.assessmentCompleted,
        quadrantScores: {
          qIntrinsic: candidate.qIntrinsic,
          qGrowth: candidate.qGrowth,
          qStability: candidate.qStability,
          qSwitching: candidate.qSwitching,
        },
      });
    } else {
      return NextResponse.json({
        message: 'Assessment status is already correct',
        assessmentCompleted: candidate.assessmentCompleted,
        quadrantScores: {
          qIntrinsic: candidate.qIntrinsic,
          qGrowth: candidate.qGrowth,
          qStability: candidate.qStability,
          qSwitching: candidate.qSwitching,
        },
      });
    }
  } catch (error) {
    console.error('Error fixing assessment status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
