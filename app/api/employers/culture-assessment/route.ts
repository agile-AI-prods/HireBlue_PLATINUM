import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/employers/culture-assessment
 * Submit employer culture assessment and calculate quadrant scores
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

        // Verify user is an employer
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        });

        if (user?.role !== 'employer') {
            return NextResponse.json(
                { error: 'Access denied. Employer role required.' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { answers, scores } = body;

        if (!answers || typeof answers !== 'object') {
            return NextResponse.json(
                { error: 'Invalid answers format' },
                { status: 400 }
            );
        }

        if (!scores || !scores.qIntrinsic || !scores.qGrowth || !scores.qStability || !scores.qSwitching) {
            return NextResponse.json(
                { error: 'Invalid scores format' },
                { status: 400 }
            );
        }

        // Update employer with culture quadrant scores
        const updatedEmployer = await prisma.employer.update({
            where: { userId: session.user.id },
            data: {
                qIntrinsic: scores.qIntrinsic,
                qGrowth: scores.qGrowth,
                qStability: scores.qStability,
                qSwitching: scores.qSwitching,
                cultureAssessmentCompleted: true,
                cultureAssessmentCompletedAt: new Date(),
            },
        });

        // Store individual responses for analytics
        const responseRecords = Object.entries(answers).map(([questionId, answer]) => ({
            userId: session.user.id,
            userType: 'employer',
            trade: null, // Employers don't have a specific trade
            questionId,
            questionText: questionId, // Will be enriched with actual question text
            answer: String(answer),
            quadrant: questionId.includes('INT') ? 'Intrinsic' :
                questionId.includes('GRO') ? 'Growth' :
                    questionId.includes('STA') ? 'Stability' : 'Switching',
            score: Number(answer),
        }));

        // Bulk create responses
        await prisma.assessmentResponse.createMany({
            data: responseRecords,
            skipDuplicates: true,
        });

        return NextResponse.json({
            success: true,
            message: 'Culture assessment completed successfully',
            scores: {
                qIntrinsic: updatedEmployer.qIntrinsic,
                qGrowth: updatedEmployer.qGrowth,
                qStability: updatedEmployer.qStability,
                qSwitching: updatedEmployer.qSwitching,
            },
        });
    } catch (error: any) {
        console.error('Error submitting culture assessment:', error);
        return NextResponse.json(
            {
                error: 'Failed to submit culture assessment',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/employers/culture-assessment
 * Get employer's culture assessment status and scores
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

        // Verify user is an employer
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        });

        if (user?.role !== 'employer') {
            return NextResponse.json(
                { error: 'Access denied. Employer role required.' },
                { status: 403 }
            );
        }

        const employer = await prisma.employer.findUnique({
            where: { userId: session.user.id },
            select: {
                qIntrinsic: true,
                qGrowth: true,
                qStability: true,
                qSwitching: true,
                cultureAssessmentCompleted: true,
                cultureAssessmentCompletedAt: true,
            },
        });

        if (!employer) {
            return NextResponse.json(
                { error: 'Employer profile not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            completed: employer.cultureAssessmentCompleted,
            completedAt: employer.cultureAssessmentCompletedAt,
            scores: employer.cultureAssessmentCompleted ? {
                qIntrinsic: employer.qIntrinsic,
                qGrowth: employer.qGrowth,
                qStability: employer.qStability,
                qSwitching: employer.qSwitching,
            } : null,
        });
    } catch (error: any) {
        console.error('Error fetching culture assessment:', error);
        return NextResponse.json(
            {
                error: 'Failed to fetch culture assessment',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
}

