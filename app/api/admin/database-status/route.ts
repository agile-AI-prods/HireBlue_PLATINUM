import { NextRequest, NextResponse } from 'next/server';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * GET /api/admin/database-status
 * Check database connection status
 */
export async function GET(request: NextRequest) {
    try {
        const startTime = Date.now();

        // Test basic connection with retry logic
        await executeWithRetry(async () => {
            return await prisma.$queryRaw`SELECT 1 as test`;
        });

        const responseTime = Date.now() - startTime;

        // Get basic database info with retry logic
        const [candidateCount, employerCount, recruiterCount, jobCount] = await executeWithRetry(async () => {
            return await Promise.all([
                prisma.candidate.count(),
                prisma.employer.count(),
                prisma.recruiter.count(),
                prisma.job.count()
            ]);
        });

        return NextResponse.json({
            status: 'connected',
            responseTime: `${responseTime}ms`,
            timestamp: new Date().toISOString(),
            counts: {
                candidates: candidateCount,
                employers: employerCount,
                recruiters: recruiterCount,
                jobs: jobCount
            }
        });

    } catch (error: any) {
        console.error('Database status check failed:', error);

        return NextResponse.json({
            status: 'disconnected',
            error: error?.message || 'Unknown error',
            errorCode: error?.code,
            timestamp: new Date().toISOString(),
            details: {
                type: error?.constructor?.name,
                retryable: error?.code === 'P1017' || error?.message?.includes('connection')
            }
        }, { status: 503 });
    }
}
