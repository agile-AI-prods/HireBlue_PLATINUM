import { NextRequest, NextResponse } from 'next/server';
import { checkDatabaseHealth, getConnectionStatus } from '@/lib/prisma';
import { withErrorHandling } from '@/lib/errors/errorHandler';

export const GET = withErrorHandling(async (request: NextRequest) => {
    // Health check should be public for monitoring purposes
    const healthCheck = await checkDatabaseHealth();
    const connectionStatus = getConnectionStatus();

    return NextResponse.json({
        database: healthCheck,
        connectionPool: connectionStatus,
        timestamp: new Date().toISOString()
    });
});