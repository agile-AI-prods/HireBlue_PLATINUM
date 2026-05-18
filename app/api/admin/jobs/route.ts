import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

// GET: List all jobs with pagination and filtering
export const GET = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || '';
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';

    const skip = (page - 1) * limit;

    // Build where clause
    let whereClause: any = {};

    if (status) {
        whereClause.status = status;
    }

    if (category) {
        whereClause.trade = category;
    }

    if (search) {
        whereClause.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { location: { contains: search, mode: 'insensitive' } }
        ];
    }

    // Get jobs with related data
    const [jobs, totalCount] = await Promise.all([
        executeWithRetry(async () => {
            return await prisma.job.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    employer: {
                        include: {
                            user: {
                                select: {
                                    name: true,
                                    email: true
                                }
                            }
                        }
                    },
                    _count: {
                        select: {
                            applications: true
                        }
                    }
                }
            });
        }, 'Fetch jobs with related data'),
        executeWithRetry(async () => {
            return await prisma.job.count({ where: whereClause });
        }, 'Count total jobs')
    ]);

    // Get status counts
    const statusCounts = await executeWithRetry(async () => {
        return await Promise.all([
            prisma.job.count({ where: { status: 'active' } }),
            prisma.job.count({ where: { status: 'paused' } }),
            prisma.job.count({ where: { status: 'closed' } }),
            prisma.job.count({ where: { status: 'draft' } })
        ]);
    }, 'Get job status counts');

    // Get trade counts
    const tradeCounts = await executeWithRetry(async () => {
        return await prisma.job.groupBy({
            by: ['trade'],
            _count: {
                id: true
            },
            orderBy: {
                _count: {
                    id: 'desc'
                }
            }
        });
    }, 'Get job trade counts');

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
        jobs: jobs.map(job => ({
            id: job.id,
            title: job.title,
            description: job.description,
            location: job.location,
            trade: job.trade,
            status: job.status,
            salaryMin: job.salaryMin,
            salaryMax: job.salaryMax,
            workSchedule: job.workSchedule,
            experienceLevel: job.experienceLevel,
            createdAt: job.createdAt,
            updatedAt: job.updatedAt,
            employer: {
                id: job.employer.id,
                companyName: job.employer.companyName,
                user: job.employer.user
            },
            applicationCount: job._count.applications
        })),
        pagination: {
            page,
            limit,
            totalCount,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1
        },
        statusCounts: {
            active: statusCounts[0],
            paused: statusCounts[1],
            closed: statusCounts[2],
            draft: statusCounts[3]
        },
        tradeCounts: tradeCounts.map(trade => ({
            trade: trade.trade || 'Uncategorized',
            count: trade._count.id
        }))
    });
});

// PUT: Update job status
export const PUT = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    const { jobId, action, data } = await request.json();

    if (!jobId || !action) {
        return NextResponse.json(
            { error: 'Job ID and action are required' },
            { status: 400 }
        );
    }

    let updatedJob;

    switch (action) {
        case 'updateStatus':
            if (!data.status || !['active', 'paused', 'closed', 'draft'].includes(data.status)) {
                return NextResponse.json(
                    { error: 'Invalid status' },
                    { status: 400 }
                );
            }
            updatedJob = await executeWithRetry(async () => {
                return await prisma.job.update({
                    where: { id: jobId },
                    data: {
                        status: data.status,
                        updatedAt: new Date()
                    }
                });
            }, 'Update job status');
            break;

        case 'featureJob':
            // Note: isFeatured field doesn't exist in Job model
            // This functionality would need to be implemented with a separate FeaturedJobs model
            return NextResponse.json(
                { error: 'Job featuring feature not yet implemented' },
                { status: 501 }
            );

        case 'deleteJob':
            // Soft delete by updating status to closed
            updatedJob = await executeWithRetry(async () => {
                return await prisma.job.update({
                    where: { id: jobId },
                    data: {
                        status: 'closed',
                        updatedAt: new Date()
                    }
                });
            }, 'Soft delete job');
            break;

        default:
            return NextResponse.json(
                { error: 'Invalid action' },
                { status: 400 }
            );
    }

    return NextResponse.json({
        success: true,
        job: updatedJob
    });
});
