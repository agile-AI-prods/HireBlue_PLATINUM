import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/admin/introductions
 * Fetch all introductions across the platform for admin oversight
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const status = searchParams.get('status');
        const recruiterId = searchParams.get('recruiterId');
        const employerId = searchParams.get('employerId');
        const skip = (page - 1) * limit;

        // Build where clause
        const whereClause: any = {};
        if (status && status !== 'all') {
            whereClause.status = status;
        }
        if (recruiterId) {
            whereClause.recruiterId = recruiterId;
        }
        if (employerId) {
            whereClause.employerId = employerId;
        }

        // Fetch introductions with all related data
        const [introductions, totalCount] = await Promise.all([
            prisma.introduction.findMany({
                where: whereClause,
                include: {
                    candidate: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            title: true,
                            location: true,
                            licenseType: true,
                            licenseState: true,
                            user: {
                                select: { email: true }
                            }
                        }
                    },
                    employer: {
                        select: {
                            id: true,
                            companyName: true,
                            location: true,
                            industry: true,
                            user: {
                                select: { email: true }
                            }
                        }
                    },
                    recruiter: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            user: {
                                select: { email: true }
                            }
                        }
                    },
                    job: {
                        select: {
                            id: true,
                            title: true,
                            trade: true,
                            salaryMin: true,
                            salaryMax: true
                        }
                    }
                },
                orderBy: {
                    introducedAt: 'desc'
                },
                skip,
                take: limit
            }),
            prisma.introduction.count({ where: whereClause })
        ]);

        // Get placement data for introductions that resulted in hires
        const placementsByIntroId = await prisma.placement.findMany({
            where: {
                introductionId: { in: introductions.map(i => i.id) }
            },
            select: {
                introductionId: true,
                offerAcceptedAt: true,
                startDate: true,
                feeCents: true,
                status: true
            }
        }).then(placements =>
            new Map(placements.map(p => [p.introductionId, p]))
        );

        // Format data for admin view
        const formattedIntroductions = introductions.map(intro => {
            const placement = placementsByIntroId.get(intro.id);
            const ownershipDaysLeft = Math.ceil(
                (new Date(intro.ownershipExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );

            return {
                id: intro.id,
                status: placement ? 'hired' : intro.status,
                introducedAt: intro.introducedAt,
                respondedAt: intro.respondedAt,
                method: intro.method,
                message: intro.message,
                response: intro.response,
                ownershipDaysLeft: Math.max(0, ownershipDaysLeft),

                // Candidate info
                candidate: {
                    id: intro.candidate.id,
                    name: `${intro.candidate.firstName} ${intro.candidate.lastName}`,
                    title: intro.candidate.title,
                    location: intro.candidate.location,
                    license: `${intro.candidate.licenseType} - ${intro.candidate.licenseState}`,
                    email: intro.candidate.user?.email
                },

                // Employer info
                employer: {
                    id: intro.employer.id,
                    companyName: intro.employer.companyName,
                    location: intro.employer.location,
                    industry: intro.employer.industry,
                    email: intro.employer.user?.email
                },

                // Recruiter info
                recruiter: intro.recruiter ? {
                    id: intro.recruiter.id,
                    name: `${intro.recruiter.firstName} ${intro.recruiter.lastName}`,
                    email: intro.recruiter.user?.email
                } : null,

                // Job info
                job: intro.job ? {
                    id: intro.job.id,
                    title: intro.job.title,
                    trade: intro.job.trade,
                    salaryRange: intro.job.salaryMin && intro.job.salaryMax
                        ? `$${intro.job.salaryMin.toLocaleString()} - $${intro.job.salaryMax.toLocaleString()}`
                        : null
                } : null,

                // Placement info (if hired)
                placement: placement ? {
                    startDate: placement.startDate,
                    offerAcceptedAt: placement.offerAcceptedAt,
                    feeAmount: placement.feeCents / 100,
                    status: placement.status
                } : null
            };
        });

        // Calculate summary statistics
        const statusCounts = await prisma.introduction.groupBy({
            by: ['status'],
            where: whereClause,
            _count: { id: true }
        });

        const summary = {
            total: totalCount,
            pending: statusCounts.find(s => s.status === 'pending')?._count.id || 0,
            accepted: statusCounts.find(s => s.status === 'accepted')?._count.id || 0,
            rejected: statusCounts.find(s => s.status === 'rejected')?._count.id || 0,
            contacted: statusCounts.find(s => s.status === 'contacted')?._count.id || 0,
            hired: formattedIntroductions.filter(i => i.status === 'hired').length
        };

        return NextResponse.json({
            success: true,
            data: {
                introductions: formattedIntroductions,
                summary,
                pagination: {
                    page,
                    limit,
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                }
            }
        });

    } catch (error) {
        console.error('Error fetching admin introductions:', error);
        return NextResponse.json(
            { error: 'Failed to fetch introductions' },
            { status: 500 }
        );
    }
}
