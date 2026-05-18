import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

/**
 * GET /api/employers/introductions
 * Fetch all candidate introductions for the logged-in employer
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['employer'])(session);

    // Verify user is an employer with retry logic
    const employer = await executeWithRetry(async () => {
        return await prisma.employer.findUnique({
            where: { userId: validatedSession.user.id },
            select: { id: true, companyName: true }
        });
    }, 'Find employer profile');

    if (!employer) {
        return NextResponse.json({ error: 'Employer profile not found' }, { status: 404 });
    }

    // Get URL parameters for filtering and pagination
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Build where clause
    const whereClause: any = {
        employerId: employer.id
    };

    if (status && status !== 'all') {
        whereClause.status = status;
    }

    // Fetch introductions with related data using retry logic
    const [introductions, totalCount] = await Promise.all([
        executeWithRetry(async () => {
            return await prisma.introduction.findMany({
                where: whereClause,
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
                    recruiter: {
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
                        select: {
                            id: true,
                            title: true,
                            location: true,
                            salaryMin: true,
                            salaryMax: true,
                            payType: true
                        }
                    }
                },
                orderBy: {
                    introducedAt: 'desc'
                },
                skip,
                take: limit
            });
        }, 'Fetch introductions'),
        executeWithRetry(async () => {
            return await prisma.introduction.count({
                where: whereClause
            });
        }, 'Count introductions')
    ]);

    // Get match scores for each candidate-job pair with error handling
    const matchScorePromises = introductions.map(async (intro) => {
        if (!intro.jobId) return null;

        try {
            const matchScore = await executeWithRetry(async () => {
                return await prisma.matchScore.findFirst({
                    where: {
                        candidateId: intro.candidateId,
                        jobId: intro.jobId! // Non-null assertion since we checked above
                    },
                    select: { overallScore: true }
                });
            }, 'Fetch match score');

            return {
                introductionId: intro.id,
                matchScore: matchScore?.overallScore
            };
        } catch (error) {
            console.warn(`Failed to fetch match score for introduction ${intro.id}:`, error);
            return {
                introductionId: intro.id,
                matchScore: null
            };
        }
    });

    const matchScores = await Promise.all(matchScorePromises);
    const matchScoreMap = new Map();
    matchScores.forEach(ms => {
        if (ms) {
            matchScoreMap.set(ms.introductionId, ms.matchScore);
        }
    });

    // Format response data
    const formattedIntroductions = introductions.map(intro => ({
        id: intro.id,
        status: intro.status,
        introducedAt: intro.introducedAt,
        ownershipExpiresAt: intro.ownershipExpiresAt,
        method: intro.method,
        message: intro.message,
        response: intro.response,
        respondedAt: intro.respondedAt,
        matchScore: matchScoreMap.get(intro.id),
        candidate: {
            id: intro.candidate.id,
            name: intro.candidate.user.name,
            email: intro.candidate.user.email,
            licenseType: intro.candidate.licenseType,
            experienceYears: intro.candidate.yearsExperience,
            location: intro.candidate.location,
            desiredSalaryMin: intro.candidate.expectedSalaryMin,
            desiredSalaryMax: intro.candidate.expectedSalaryMax,
            qIntrinsic: intro.candidate.qIntrinsic,
            qGrowth: intro.candidate.qGrowth,
            qStability: intro.candidate.qStability,
            qSwitching: intro.candidate.qSwitching,
            assessmentCompleted: intro.candidate.assessmentCompleted
        },
        recruiter: intro.recruiter ? {
            id: intro.recruiter.id,
            name: intro.recruiter.user.name,
            email: intro.recruiter.user.email,
            title: intro.recruiter.title,
            territory: intro.recruiter.territory,
            totalPlacements: intro.recruiter.totalPlacements
        } : null,
        job: intro.job ? {
            id: intro.job.id,
            title: intro.job.title,
            location: intro.job.location,
            salaryMin: intro.job.salaryMin ? parseFloat(intro.job.salaryMin.toString()) : undefined,
            salaryMax: intro.job.salaryMax ? parseFloat(intro.job.salaryMax.toString()) : undefined,
            payType: intro.job.payType
        } : null
    }));

    // Get summary statistics with retry logic
    const statusCounts = await executeWithRetry(async () => {
        return await prisma.introduction.groupBy({
            by: ['status'],
            where: { employerId: employer.id },
            _count: { status: true }
        });
    }, 'Get status counts');

    const summary = {
        total: totalCount,
        pending: statusCounts.find(s => s.status === 'pending')?._count.status || 0,
        accepted: statusCounts.find(s => s.status === 'accepted')?._count.status || 0,
        offered: statusCounts.find(s => s.status === 'offered')?._count.status || 0,
        hired: statusCounts.find(s => s.status === 'hired')?._count.status || 0,
        rejected: statusCounts.find(s => s.status === 'rejected')?._count.status || 0,
        contacted: statusCounts.find(s => s.status === 'contacted')?._count.status || 0
    };

    return NextResponse.json({
        success: true,
        data: {
            introductions: formattedIntroductions,
            summary,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit)
            }
        }
    });
});
