import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateQuadrantScores } from '@/lib/assessmentQuestions';

/**
 * POST /api/assessment/employer/submit
 * Submit employer culture assessment and calculate quadrant scores
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'employer') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { answers } = body;

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json(
        { error: 'Invalid answers format' },
        { status: 400 }
      );
    }

    // Calculate quadrant scores
    const quadrantScores = calculateQuadrantScores(answers);

    // Update employer with culture quadrant scores
    const updatedEmployer = await prisma.employer.update({
      where: { userId: session.user.id },
      data: {
        qIntrinsic: quadrantScores.qIntrinsic,
        qGrowth: quadrantScores.qGrowth,
        qStability: quadrantScores.qStability,
        qSwitching: quadrantScores.qSwitching,
        cultureAssessmentCompleted: true,
        cultureAssessmentCompletedAt: new Date(),
      },
    });

    // Store individual responses
    const responseRecords = Object.entries(answers).map(([questionId, answer]) => ({
      userId: session.user.id,
      userType: 'employer',
      trade: null,
      questionId,
      questionText: questionId,
      answer: String(answer),
      quadrant: questionId.includes('INT') ? 'Intrinsic' :
        questionId.includes('GRO') ? 'Growth' :
          questionId.includes('STA') ? 'Stability' : 'Switching',
      score: null,
    }));

    // Bulk create responses
    await prisma.assessmentResponse.createMany({
      data: responseRecords,
      skipDuplicates: true,
    });

    return NextResponse.json({
      success: true,
      quadrantScores,
      employer: {
        id: updatedEmployer.id,
        cultureAssessmentCompleted: updatedEmployer.cultureAssessmentCompleted,
      },
    });
  } catch (error) {
    console.error('Error submitting employer culture assessment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

