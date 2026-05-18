import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateQuadrantScores } from '@/lib/assessmentQuestions';

/**
 * POST /api/assessment/submit
 * Submit candidate assessment and calculate quadrant scores
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { answers, trade } = body;

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json(
        { error: 'Invalid answers format' },
        { status: 400 }
      );
    }

    // Calculate quadrant scores
    const quadrantScores = calculateQuadrantScores(answers);

    // Update candidate with quadrant scores
    const updatedCandidate = await prisma.candidate.update({
      where: { userId: session.user.id },
      data: {
        qIntrinsic: quadrantScores.qIntrinsic,
        qGrowth: quadrantScores.qGrowth,
        qStability: quadrantScores.qStability,
        qSwitching: quadrantScores.qSwitching,
        assessmentCompleted: true,
        assessmentCompletedAt: new Date(),
        quadrantAnswers: answers,
      },
    });

    // Store individual responses
    const responseRecords = Object.entries(answers).map(([questionId, answer]) => ({
      userId: session.user.id,
      userType: 'candidate',
      trade,
      questionId,
      questionText: questionId, // Will be updated with actual question text
      answer: String(answer),
      quadrant: questionId.includes('INT') ? 'Intrinsic' :
                questionId.includes('GRO') ? 'Growth' :
                questionId.includes('STA') ? 'Stability' : 'Switching',
      score: null, // Score is embedded in the answer selection
    }));

    // Bulk create responses
    await prisma.assessmentResponse.createMany({
      data: responseRecords,
      skipDuplicates: true,
    });

    return NextResponse.json({
      success: true,
      quadrantScores,
      candidate: {
        id: updatedCandidate.id,
        assessmentCompleted: updatedCandidate.assessmentCompleted,
      },
    });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

