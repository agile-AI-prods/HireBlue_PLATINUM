import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withErrorHandling } from '@/lib/errors/errorHandler';

export const GET = withErrorHandling(async (request: NextRequest) => {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'trade', 'industry', or 'location'
    const value = searchParams.get('value'); // The actual value (e.g., 'Electrician', 'Construction', 'Los Angeles, CA')

    if (!type || !value) {
        return NextResponse.json({
            error: 'Missing required parameters: type and value'
        }, { status: 400 });
    }

    // Build the where clause based on type
    const whereClause: any = { status: 'published' };

    if (type === 'trade') {
        whereClause.trade = value;
    } else if (type === 'industry') {
        whereClause.industry = value;
    } else if (type === 'location') {
        whereClause.location = value;
    } else {
        return NextResponse.json({
            error: 'Invalid type. Must be: trade, industry, or location'
        }, { status: 400 });
    }

    // Fetch jobs that match the criteria
    const jobs = await prisma.job.findMany({
        where: whereClause,
        include: {
            employer: {
                select: {
                    id: true,
                    companyName: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                }
            },
            applications: {
                select: {
                    id: true,
                    status: true,
                    appliedAt: true,
                    candidate: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            licenseType: true,
                            location: true
                        }
                    }
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    // Fetch all matches for these jobs
    const jobIds = jobs.map(j => j.id);
    const matches = await prisma.matchScore.findMany({
        where: {
            jobId: { in: jobIds },
            overallScore: { gt: 0 }
        },
        include: {
            candidate: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    licenseType: true,
                    location: true,
                    experienceLevel: true
                }
            },
            job: {
                select: {
                    id: true,
                    title: true,
                    location: true,
                    employer: {
                        select: {
                            companyName: true,
                            user: {
                                select: {
                                    name: true
                                }
                            }
                        }
                    }
                }
            }
        },
        orderBy: {
            overallScore: 'desc'
        },
        take: 50 // Limit to top 50 matches
    });

    // Calculate statistics
    const totalJobs = jobs.length;
    const totalMatches = matches.length;
    const scores = matches.map(m => Number(m.overallScore) || 0);
    const avgScore = scores.length > 0
        ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1))
        : 0;

    // Score distribution
    const scoreDistribution = {
        excellent: scores.filter(s => s >= 90).length,
        good: scores.filter(s => s >= 80 && s < 90).length,
        fair: scores.filter(s => s >= 60 && s < 80).length,
        poor: scores.filter(s => s < 60).length
    };

    // Top 10 matches
    const topMatches = matches.slice(0, 10).map(m => ({
        matchId: m.id,
        score: m.overallScore,
        candidate: {
            id: m.candidate.id,
            name: `${m.candidate.firstName} ${m.candidate.lastName}`,
            licenseType: m.candidate.licenseType,
            location: m.candidate.location,
            experience: m.candidate.experienceLevel
        },
        job: {
            id: m.job.id,
            title: m.job.title,
            location: m.job.location,
            employer: m.job.employer.companyName || m.job.employer.user.name || 'Unknown'
        },
        createdAt: m.createdAt
    }));

    // Jobs list
    const jobsList = jobs.map(j => ({
        id: j.id,
        title: j.title,
        trade: j.trade,
        industry: j.industry,
        location: j.location,
        experienceRequired: j.experienceLevel,
        salary: j.salaryMin ? `${j.salaryMin}-${j.salaryMax}` : 'Not specified',
        employer: j.employer.companyName || j.employer.user.name || 'Unknown',
        applicationsCount: j.applications.length,
        createdAt: j.createdAt
    }));

    return NextResponse.json({
        success: true,
        type,
        value,
        statistics: {
            totalJobs,
            totalMatches,
            avgScore,
            scoreDistribution
        },
        topMatches,
        jobs: jobsList,
        timestamp: new Date().toISOString()
    });
});

