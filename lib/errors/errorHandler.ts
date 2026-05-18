/**
 * Comprehensive Error Handling Utilities for HireBlue API
 * Provides consistent error handling, logging, and retry mechanisms
 */

import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma, executeWithRetry } from '@/lib/prisma';

export interface ApiError {
    code: string;
    message: string;
    details?: any;
    statusCode: number;
}

export class HireBlueError extends Error {
    public readonly code: string;
    public readonly statusCode: number;
    public readonly details?: any;

    constructor(code: string, message: string, statusCode: number = 500, details?: any) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'HireBlueError';
    }
}

/**
 * Database-specific error codes and their mappings
 */
export const DB_ERROR_CODES = {
    CONNECTION_FAILED: 'DB_CONNECTION_FAILED',
    TIMEOUT: 'DB_TIMEOUT',
    CONSTRAINT_VIOLATION: 'DB_CONSTRAINT_VIOLATION',
    NOT_FOUND: 'DB_NOT_FOUND',
    DUPLICATE_ENTRY: 'DB_DUPLICATE_ENTRY',
    INVALID_QUERY: 'DB_INVALID_QUERY',
    POOL_EXHAUSTED: 'DB_POOL_EXHAUSTED',
} as const;

/**
 * Maps Prisma errors to user-friendly error responses
 */
export function mapPrismaError(error: any): HireBlueError {
    // Handle Prisma-specific errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case 'P2002':
                return new HireBlueError(
                    DB_ERROR_CODES.DUPLICATE_ENTRY,
                    'A record with this information already exists',
                    409,
                    { field: error.meta?.target }
                );
            case 'P2025':
                return new HireBlueError(
                    DB_ERROR_CODES.NOT_FOUND,
                    'The requested record was not found',
                    404
                );
            case 'P2003':
                return new HireBlueError(
                    DB_ERROR_CODES.CONSTRAINT_VIOLATION,
                    'This operation violates a database constraint',
                    400,
                    { constraint: error.meta?.field_name }
                );
            case 'P2024':
                return new HireBlueError(
                    DB_ERROR_CODES.POOL_EXHAUSTED,
                    'Database connection pool is exhausted. Please try again.',
                    503
                );
            case 'P1017':
            case 'P2028':
                return new HireBlueError(
                    DB_ERROR_CODES.CONNECTION_FAILED,
                    'Database connection failed. Please try again.',
                    503
                );
            default:
                return new HireBlueError(
                    DB_ERROR_CODES.INVALID_QUERY,
                    'Database query failed',
                    400,
                    { prismaCode: error.code }
                );
        }
    }

    // Handle connection errors
    if (error instanceof Prisma.PrismaClientUnknownRequestError) {
        if (error.message.includes('Engine is not yet connected') ||
            error.message.includes('connection') ||
            error.message.includes('Response from the Engine was empty')) {
            return new HireBlueError(
                DB_ERROR_CODES.CONNECTION_FAILED,
                'Database connection failed. Please try again.',
                503
            );
        }

        if (error.message.includes('timeout')) {
            return new HireBlueError(
                DB_ERROR_CODES.TIMEOUT,
                'Database operation timed out. Please try again.',
                504
            );
        }
    }

    // Handle validation errors
    if (error instanceof Prisma.PrismaClientValidationError) {
        return new HireBlueError(
            DB_ERROR_CODES.INVALID_QUERY,
            'Invalid data provided',
            400,
            { validation: error.message }
        );
    }

    // Default error
    return new HireBlueError(
        'UNKNOWN_ERROR',
        error.message || 'An unexpected error occurred',
        500
    );
}

/**
 * Wraps API route handlers with comprehensive error handling
 */
export function withErrorHandling<T extends any[], R>(
    handler: (...args: T) => Promise<R>
) {
    return async (...args: T): Promise<R | NextResponse> => {
        try {
            return await handler(...args);
        } catch (error: any) {
            console.error('API Error:', {
                message: error.message,
                stack: error.stack,
                code: error.code,
                timestamp: new Date().toISOString(),
                args: args.length > 0 ? 'Request received' : 'No args'
            });

            const mappedError = mapPrismaError(error);

            return NextResponse.json(
                {
                    error: mappedError.message,
                    code: mappedError.code,
                    ...(process.env.NODE_ENV === 'development' && {
                        details: mappedError.details,
                        stack: error.stack
                    })
                },
                { status: mappedError.statusCode }
            );
        }
    };
}

/**
 * Database operation wrapper with retry logic and error handling
 */
export async function withDatabaseRetry<T>(
    operation: () => Promise<T>,
    operationName: string = 'Database operation',
    maxRetries: number = 3
): Promise<T> {
    try {
        return await executeWithRetry(operation, operationName, maxRetries);
    } catch (error: any) {
        console.error(`${operationName} failed after ${maxRetries} retries:`, {
            message: error.message,
            code: error.code,
            timestamp: new Date().toISOString()
        });
        throw mapPrismaError(error);
    }
}

/**
 * Session validation wrapper
 */
export function requireAuth(allowedRoles?: string[]) {
    return function (session: any) {
        if (!session?.user?.id) {
            throw new HireBlueError(
                'AUTH_REQUIRED',
                'Authentication required',
                401
            );
        }

        if (allowedRoles && !allowedRoles.includes(session.user.role)) {
            throw new HireBlueError(
                'INSUFFICIENT_PERMISSIONS',
                'Insufficient permissions',
                403,
                { required: allowedRoles, current: session.user.role }
            );
        }

        return session;
    };
}

/**
 * Input validation wrapper
 */
export function validateInput<T>(
    data: any,
    validator: (data: any) => data is T,
    errorMessage: string = 'Invalid input data'
): T {
    if (!validator(data)) {
        throw new HireBlueError(
            'VALIDATION_ERROR',
            errorMessage,
            400,
            { received: data }
        );
    }
    return data;
}

/**
 * Rate limiting error
 */
export function createRateLimitError(retryAfter?: number): HireBlueError {
    return new HireBlueError(
        'RATE_LIMIT_EXCEEDED',
        'Too many requests. Please try again later.',
        429,
        { retryAfter }
    );
}

/**
 * Health check for database connection
 */
export async function checkDatabaseHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    latency: number;
    details: any;
}> {
    const startTime = Date.now();

    try {
        // Simple query to test connection
        await executeWithRetry(() => prisma.user.count({ take: 1 }));

        const latency = Date.now() - startTime;

        return {
            status: latency < 1000 ? 'healthy' : 'degraded',
            latency,
            details: {
                timestamp: new Date().toISOString(),
                connectionPool: 'active'
            }
        };
    } catch (error: any) {
        return {
            status: 'unhealthy',
            latency: Date.now() - startTime,
            details: {
                error: error.message,
                timestamp: new Date().toISOString()
            }
        };
    }
}

/**
 * Structured logging utility
 */
export function logError(
    operation: string,
    error: any,
    context?: Record<string, any>
) {
    const logEntry = {
        level: 'error',
        operation,
        message: error.message,
        code: error.code,
        stack: error.stack,
        timestamp: new Date().toISOString(),
        ...context
    };

    console.error('HireBlue Error:', JSON.stringify(logEntry, null, 2));
}

/**
 * Success response helper
 */
export function createSuccessResponse<T>(
    data: T,
    message?: string,
    statusCode: number = 200
): NextResponse {
    return NextResponse.json(
        {
            success: true,
            data,
            ...(message && { message }),
            timestamp: new Date().toISOString()
        },
        { status: statusCode }
    );
}

/**
 * Pagination helper with error handling
 */
export function validatePagination(
    page?: string | null,
    limit?: string | null,
    maxLimit: number = 100
): { page: number; limit: number; skip: number } {
    const parsedPage = Math.max(1, parseInt(page || '1', 10));
    const parsedLimit = Math.min(maxLimit, Math.max(1, parseInt(limit || '10', 10)));

    if (isNaN(parsedPage) || isNaN(parsedLimit)) {
        throw new HireBlueError(
            'VALIDATION_ERROR',
            'Invalid pagination parameters',
            400,
            { page, limit }
        );
    }

    return {
        page: parsedPage,
        limit: parsedLimit,
        skip: (parsedPage - 1) * parsedLimit
    };
}

