import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getQuestionsForTrade, EMPLOYER_CULTURE_QUESTIONS } from '@/lib/assessmentQuestions';

/**
 * GET /api/assessment/questions
 * Get assessment questions based on user type and trade
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const userType = searchParams.get('userType') || session.user.role;
    const trade = searchParams.get('trade');

    // For employers, return culture assessment questions
    if (userType === 'employer') {
      return NextResponse.json({
        questions: EMPLOYER_CULTURE_QUESTIONS,
        userType: 'employer',
        totalQuestions: EMPLOYER_CULTURE_QUESTIONS.length,
      });
    }

    // For candidates, require trade
    if (userType === 'candidate') {
      if (!trade) {
        return NextResponse.json(
          { error: 'Trade parameter is required for candidates' },
          { status: 400 }
        );
      }

      const questions = getQuestionsForTrade(trade);
      return NextResponse.json({
        questions,
        trade,
        userType: 'candidate',
        totalQuestions: questions.length,
      });
    }

    return NextResponse.json(
      { error: 'Invalid user type' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error fetching assessment questions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

