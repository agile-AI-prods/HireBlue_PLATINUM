import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { scheduleAutomaticPipelineRefresh } from '@/lib/jobs/pipelineManager';

/**
 * POST /api/admin/pipeline-refresh
 * Trigger automatic pipeline refresh
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            topMatchesPerEmployer = 3,
            minMatchScore = 70,
            maxPipelineSize = 100,
            prioritizeRecent = true,
            excludeApplied = true,
        } = body;

        console.log('🔄 Pipeline refresh triggered:', {
            topMatchesPerEmployer,
            minMatchScore,
            maxPipelineSize,
            prioritizeRecent,
            excludeApplied,
        });

        const jobId = await scheduleAutomaticPipelineRefresh({
            topMatchesPerEmployer,
            minMatchScore,
            maxPipelineSize,
            refreshIntervalHours: 24,
            prioritizeRecent,
            excludeApplied,
            includePartialMatches: false,
        });

        return NextResponse.json({
            success: true,
            jobId,
            message: 'Pipeline refresh scheduled successfully',
            estimatedDuration: '10 minutes',
        });

    } catch (error) {
        console.error('Pipeline refresh API error:', error);
        return NextResponse.json(
            { error: 'Failed to schedule pipeline refresh' },
            { status: 500 }
        );
    }
}
