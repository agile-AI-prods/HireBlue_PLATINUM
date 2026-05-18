import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

/**
 * GET /api/admin/unified-analytics
 * Comprehensive analytics combining system metrics and advanced insights
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '30d';

    // Calculate date range
    const now = new Date();
    const daysMap = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
    const days = daysMap[range as keyof typeof daysMap] || 30;
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const prevStartDate = new Date(startDate.getTime() - days * 24 * 60 * 60 * 1000);

    // Parallel data fetching for performance
    const [
        // Core metrics
        totalUsers,
        totalCandidates,
        totalEmployers,
        totalRecruiters,
        totalJobs,
        totalApplications,
        totalPlacements,
        totalMatchScores,

        // Time-based data
        recentUsers,
        recentJobs,
        recentApplications,
        recentPlacements,
        recentMatches,

        // Previous period for trends
        prevUsers,
        prevJobs,
        prevApplications,
        prevPlacements,
        prevMatches,

        // Detailed data
        matchScores,
        applications,
        placements,
        candidates,
        jobs,
        recruiters
    ] = await Promise.all([
        // Core metrics
        prisma.user.count(),
        prisma.candidate.count(),
        prisma.employer.count(),
        prisma.recruiter.count(),
        prisma.job.count({ where: { status: 'active' } }),
        prisma.application.count(),
        prisma.placement.count(),
        prisma.matchScore.count(),

        // Recent activity (last 24 hours)
        prisma.user.count({
            where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
        }),
        prisma.job.count({
            where: {
                status: 'active',
                createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
            }
        }),
        prisma.application.count({
            where: { appliedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
        }),
        prisma.placement.count({
            where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
        }),
        prisma.matchScore.count({
            where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
        }),

        // Previous period counts
        prisma.user.count({
            where: {
                createdAt: { gte: prevStartDate, lt: startDate }
            }
        }),
        prisma.job.count({
            where: {
                status: 'active',
                createdAt: { gte: prevStartDate, lt: startDate }
            }
        }),
        prisma.application.count({
            where: { appliedAt: { gte: prevStartDate, lt: startDate } }
        }),
        prisma.placement.count({
            where: { createdAt: { gte: prevStartDate, lt: startDate } }
        }),
        prisma.matchScore.count({
            where: { createdAt: { gte: prevStartDate, lt: startDate } }
        }),

        // Detailed data for analysis
        prisma.matchScore.findMany({
            where: { createdAt: { gte: startDate } },
            select: {
                id: true,
                overallScore: true,
                createdAt: true,
                candidate: {
                    select: { title: true, location: true }
                },
                job: {
                    select: { trade: true, employer: { select: { industry: true } } }
                }
            }
        }),
        prisma.application.findMany({
            where: { appliedAt: { gte: startDate } },
            select: {
                id: true,
                status: true,
                appliedAt: true,
                job: {
                    select: { trade: true }
                }
            }
        }),
        prisma.placement.findMany({
            where: { createdAt: { gte: startDate } },
            select: {
                id: true,
                feeCents: true,
                createdAt: true,
                startDate: true,
                status: true
            }
        }),
        prisma.candidate.findMany({
            select: {
                id: true,
                title: true,
                location: true,
                createdAt: true,
                qIntrinsic: true,
                qGrowth: true,
                qStability: true,
                qSwitching: true
            }
        }),
        prisma.job.findMany({
            where: { status: 'active' },
            select: {
                id: true,
                trade: true,
                createdAt: true,
                employer: {
                    select: { industry: true, location: true }
                }
            }
        }),
        // Get all recruiters to calculate actual placement counts
        prisma.recruiter.findMany({
            select: {
                id: true,
                firstName: true,
                lastName: true,
                totalRevenue: true,
                user: {
                    select: { email: true, createdAt: true }
                }
            },
            take: 20 // Get more to calculate actual counts
        })
    ]);

    // Calculate actual placement counts for recruiters (fix the discrepancy)
    const recruitersWithActualCounts = await Promise.all(
        recruiters.map(async (recruiter) => {
            const actualPlacementCount = await executeWithRetry(async () => {
                return await prisma.placement.count({
                    where: { recruiterId: recruiter.id }
                });
            }, `Count placements for recruiter ${recruiter.id}`);
            const actualRevenue = await executeWithRetry(async () => {
                return await prisma.placement.aggregate({
                    where: { recruiterId: recruiter.id },
                    _sum: { feeCents: true }
                });
            }, `Aggregate revenue for recruiter ${recruiter.id}`);

            return {
                ...recruiter,
                actualPlacements: actualPlacementCount,
                actualRevenue: actualRevenue._sum.feeCents ? actualRevenue._sum.feeCents / 100 : 0
            };
        })
    );

    // Sort by actual placements
    const topRecruitersByActualPlacements = recruitersWithActualCounts
        .sort((a, b) => b.actualPlacements - a.actualPlacements)
        .slice(0, 10);

    // Calculate trends
    const calculateTrend = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return Number(((current - previous) / previous * 100).toFixed(1));
    };

    // Calculate conversion rates
    const conversionRate = totalApplications > 0 ? (totalPlacements / totalApplications) * 100 : 0;
    const avgMatchScore = matchScores.length > 0
        ? matchScores.reduce((sum, m) => sum + Number(m.overallScore), 0) / matchScores.length
        : 0;

    // Calculate revenue
    const totalRevenue = placements.reduce((sum, p) => sum + (p.feeCents / 100), 0);
    const avgPlacementFee = placements.length > 0 ? totalRevenue / placements.length : 0;

    // Time series data
    const createTimeSeries = (data: any[], dateField: string, buckets: number = 30) => {
        const labels: string[] = [];
        const values: number[] = [];
        const bucketSize = Math.ceil(days / buckets);

        for (let i = 0; i < buckets; i++) {
            const bucketStart = new Date(startDate.getTime() + i * bucketSize * 24 * 60 * 60 * 1000);
            const bucketEnd = new Date(bucketStart.getTime() + bucketSize * 24 * 60 * 60 * 1000);

            const count = data.filter(item => {
                const date = new Date(item[dateField]);
                return date >= bucketStart && date < bucketEnd;
            }).length;

            labels.push(bucketStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            values.push(count);
        }

        return { labels, data: values };
    };

    // Role distribution
    const roleDistribution = await executeWithRetry(async () => {
        return await prisma.user.groupBy({
            by: ['role'],
            _count: { id: true }
        });
    }, 'Get role distribution');

    // Trade distribution
    const tradeCounts: Record<string, number> = {};
    jobs.forEach(job => {
        const trade = job.trade || 'Other';
        tradeCounts[trade] = (tradeCounts[trade] || 0) + 1;
    });

    // Match quality distribution
    const matchQuality = {
        excellent: matchScores.filter(m => Number(m.overallScore) >= 85).length,
        good: matchScores.filter(m => Number(m.overallScore) >= 70 && Number(m.overallScore) < 85).length,
        moderate: matchScores.filter(m => Number(m.overallScore) >= 50 && Number(m.overallScore) < 70).length,
        poor: matchScores.filter(m => Number(m.overallScore) < 50).length,
    };

    // Supply vs Demand
    const trades = ['CDL', 'Electrician', 'HVAC', 'Plumber', 'Welder'];
    const supplyDemand = {
        trades,
        candidates: trades.map(t => candidates.filter(c => c.title?.includes(t)).length),
        jobs: trades.map(t => jobs.filter(j => j.trade === t).length),
    };

    // Application status distribution
    const applicationStatuses = await executeWithRetry(async () => {
        return await prisma.application.groupBy({
            by: ['status'],
            _count: { id: true }
        });
    }, 'Get application status distribution');

    // Geographic insights
    const locationCounts: Record<string, number> = {};
    candidates.forEach(candidate => {
        if (candidate.location) {
            const state = candidate.location.split(',').pop()?.trim();
            if (state) {
                locationCounts[state] = (locationCounts[state] || 0) + 1;
            }
        }
    });

    const topStates = Object.entries(locationCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10);

    // Create comprehensive response
    const analyticsData = {
        // Overview metrics
        overview: {
            totalUsers,
            totalCandidates,
            totalEmployers,
            totalRecruiters,
            totalJobs,
            totalApplications,
            totalPlacements,
            totalMatches: totalMatchScores,
            avgMatchScore: Number(avgMatchScore.toFixed(1)),
            conversionRate: Number(conversionRate.toFixed(2)),
            totalRevenue,
            avgPlacementFee: Number(avgPlacementFee.toFixed(0)),
            trends: {
                users: calculateTrend(recentUsers, prevUsers),
                jobs: calculateTrend(recentJobs, prevJobs),
                applications: calculateTrend(recentApplications, prevApplications),
                placements: calculateTrend(recentPlacements, prevPlacements),
                matches: calculateTrend(recentMatches, prevMatches)
            }
        },

        // Recent activity (24h)
        recentActivity: {
            newUsers: recentUsers,
            newJobs: recentJobs,
            newApplications: recentApplications,
            newPlacements: recentPlacements,
            newMatches: recentMatches
        },

        // Time series data
        timeSeries: {
            userRegistrations: createTimeSeries(candidates, 'createdAt'),
            jobPostings: createTimeSeries(jobs, 'createdAt'),
            applications: createTimeSeries(applications, 'appliedAt'),
            placements: createTimeSeries(placements, 'createdAt'),
            matches: createTimeSeries(matchScores, 'createdAt')
        },

        // Distribution data
        distributions: {
            roles: roleDistribution.map(r => ({ label: r.role, value: r._count.id })),
            trades: Object.entries(tradeCounts).map(([trade, count]) => ({ label: trade, value: count })),
            applicationStatuses: applicationStatuses.map(s => ({ label: s.status || 'Unknown', value: s._count.id })),
            matchQuality,
            supplyDemand
        },

        // Top performers
        topPerformers: {
            recruiters: topRecruitersByActualPlacements.map(r => ({
                id: r.id,
                name: `${r.firstName} ${r.lastName}`,
                email: r.user?.email,
                placements: r.actualPlacements, // Use actual placement count
                revenue: r.actualRevenue, // Use actual revenue
                joinedAt: r.user?.createdAt
            }))
        },

        // Geographic insights
        geography: {
            states: topStates.map(([state, count]) => ({ state, count }))
        },

        // System health
        systemHealth: {
            activeUsers: await executeWithRetry(async () => {
                return await prisma.user.count({ where: { emailVerified: { not: null } } });
            }, 'Count active users'),
            inactiveUsers: await executeWithRetry(async () => {
                return await prisma.user.count({ where: { emailVerified: null } });
            }, 'Count inactive users'),
            completedProfiles: candidates.filter(c => c.qIntrinsic && c.qGrowth && c.qStability && c.qSwitching).length,
            incompleteProfiles: candidates.filter(c => !c.qIntrinsic || !c.qGrowth || !c.qStability || !c.qSwitching).length
        }
    };

    return NextResponse.json({
        success: true,
        data: analyticsData,
        meta: {
            range,
            days,
            generatedAt: new Date().toISOString()
        }
    });
});
