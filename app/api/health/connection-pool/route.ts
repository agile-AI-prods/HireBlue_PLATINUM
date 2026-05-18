import { NextResponse } from 'next/server';
import { getConnectionStatus } from '@/lib/prisma';

/**
 * GET /api/health/connection-pool
 * Monitor database connection pool status
 */
export async function GET() {
    try {
        const status = getConnectionStatus();

        return NextResponse.json({
            status: 'ok',
            connectionPool: {
                ...status,
                health: status.utilization > 90 ? 'critical' :
                    status.utilization > 70 ? 'warning' : 'healthy',
                recommendations: status.utilization > 90 ? [
                    'Connection pool near capacity',
                    'Consider implementing connection reuse',
                    'Check for connection leaks',
                    'Monitor query performance'
                ] : status.utilization > 70 ? [
                    'Connection pool usage is high',
                    'Monitor for potential bottlenecks'
                ] : [
                    'Connection pool is healthy'
                ]
            },
            timestamp: new Date().toISOString()
        });

    } catch (error: any) {
        console.error('Connection pool monitoring failed:', error);

        return NextResponse.json({
            status: 'error',
            error: error?.message || 'Failed to get connection pool status',
            timestamp: new Date().toISOString()
        }, { status: 500 });
    }
}
