import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

// GET: List all applications with pagination and filtering
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const status = searchParams.get('status') || '';
        const search = searchParams.get('search') || '';

        const skip = (page - 1) * limit;

        // Build where clause
        let whereClause: any = {};

        if (status) {
            whereClause.status = status;
        }

        if (search) {
            whereClause.OR = [
                {
                    candidate: {
                        OR: [
                            { firstName: { contains: search, mode: 'insensitive' } },
                            { lastName: { contains: search, mode: 'insensitive' } }
                        ]
                    }
                },
                {
                    job: {
                        title: { contains: search, mode: 'insensitive' }
                    }
                }
            ];
        }

        // Get applications with related data
        const [applications, totalCount] = await Promise.all([
            prisma.application.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: { appliedAt: 'desc' },
                include: {
                    candidate: {
                        include: {
                            user: {
                                select: {
                                    name: true,
                                    email: true
                                }
                            }
                        }
                    },
                    job: {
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
                            }
                        }
                    }
                }
            }),
            prisma.application.count({ where: whereClause })
        ]);

        // Get status counts
        const statusCounts = await Promise.all([
            prisma.application.count({ where: { status: 'pending' } }),
            prisma.application.count({ where: { status: 'reviewed' } }),
            prisma.application.count({ where: { status: 'shortlisted' } }),
            prisma.application.count({ where: { status: 'rejected' } }),
            prisma.application.count({ where: { status: 'hired' } })
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        return NextResponse.json({
            applications: applications.map(app => ({
                id: app.id,
                status: app.status,
                appliedAt: app.appliedAt,
                candidate: {
                    id: app.candidate.id,
                    firstName: app.candidate.firstName,
                    lastName: app.candidate.lastName,
                    email: app.candidate.user?.email,
                    phone: app.candidate.phone
                },
                job: {
                    id: app.job.id,
                    title: app.job.title,
                    location: app.job.location,
                    employer: {
                        id: app.job.employer.id,
                        companyName: app.job.employer.companyName,
                        email: app.job.employer.user?.email
                    }
                }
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
                pending: statusCounts[0],
                reviewed: statusCounts[1],
                shortlisted: statusCounts[2],
                rejected: statusCounts[3],
                hired: statusCounts[4]
            }
        });

    } catch (error) {
        console.error('Error fetching applications:', error);
        return NextResponse.json(
            { error: 'Failed to fetch applications' },
            { status: 500 }
        );
    }
}

// PUT: Update application status
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { applicationId, action, data } = await request.json();

        if (!applicationId || !action) {
            return NextResponse.json(
                { error: 'Application ID and action are required' },
                { status: 400 }
            );
        }

        let updatedApplication;

        switch (action) {
            case 'updateStatus':
                if (!data.status || !['pending', 'reviewed', 'shortlisted', 'rejected', 'hired'].includes(data.status)) {
                    return NextResponse.json(
                        { error: 'Invalid status' },
                        { status: 400 }
                    );
                }
                updatedApplication = await prisma.application.update({
                    where: { id: applicationId },
                    data: {
                        status: data.status
                    }
                });
                break;

            case 'addNote':
                // Note: adminNotes field doesn't exist in Application model
                // This functionality would need to be implemented with a separate Notes model
                return NextResponse.json(
                    { error: 'Admin notes feature not yet implemented' },
                    { status: 501 }
                );

            default:
                return NextResponse.json(
                    { error: 'Invalid action' },
                    { status: 400 }
                );
        }

        return NextResponse.json({
            success: true,
            application: updatedApplication
        });

    } catch (error) {
        console.error('Error updating application:', error);
        return NextResponse.json(
            { error: 'Failed to update application' },
            { status: 500 }
        );
    }
}
