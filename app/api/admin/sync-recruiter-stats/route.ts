import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { updateAllRecruiterStats } from '@/lib/utils/recruiterStats';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

/**
 * POST /api/admin/sync-recruiter-stats
 * Sync all recruiter statistics with real placement data
 */
export const POST = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    try {
        console.log('🔄 Starting recruiter stats sync...');

        const result = await updateAllRecruiterStats();

        return NextResponse.json({
            success: true,
            message: 'Recruiter statistics synchronized successfully',
            data: result
        });

    } catch (error) {
        console.error('❌ Failed to sync recruiter stats:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to synchronize recruiter statistics',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
});
