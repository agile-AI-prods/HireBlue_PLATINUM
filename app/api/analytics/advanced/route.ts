import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * GET /api/analytics/advanced
 * Advanced analytics with score distributions, summaries, and detailed insights
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || (session.user.role !== 'admin' && session.user.role !== 'recruiter')) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const analysisType = searchParams.get('type') || 'overview';
        const trade = searchParams.get('trade');
        const industry = searchParams.get('industry');
        const location = searchParams.get('location');
        const dateRange = searchParams.get('dateRange') || '30'; // days

        console.log(`🔄 Generating advanced analytics: ${analysisType}`);

        // Build date filter
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(dateRange));

        // Base filters
        const matchFilters: any = {
            createdAt: { gte: startDate }
        };

        const jobFilters: any = {};
        const candidateFilters: any = {};

        if (trade) {
            jobFilters.trade = trade;
            candidateFilters.trade = trade;
        }
        if (industry) {
            jobFilters.industry = industry;
        }
        if (location) {
            jobFilters.location = { contains: location, mode: 'insensitive' };
            candidateFilters.location = { contains: location, mode: 'insensitive' };
        }

        let analyticsData: any = {};

        switch (analysisType) {
            case 'score-distribution':
                analyticsData = await generateScoreDistribution(matchFilters);
                break;
            case 'candidate-summary':
                analyticsData = await generateCandidateSummary(candidateFilters, matchFilters);
                break;
            case 'employer-summary':
                analyticsData = await generateEmployerSummary(jobFilters, matchFilters);
                break;
            case 'trade-summary':
                analyticsData = await generateTradeSummary(matchFilters);
                break;
            case 'market-trends':
                analyticsData = await generateMarketTrends(matchFilters);
                break;
            case 'overview':
            default:
                analyticsData = await generateOverviewAnalytics(matchFilters);
                break;
        }

        return NextResponse.json({
            success: true,
            analysisType,
            filters: { trade, industry, location, dateRange },
            generatedAt: new Date().toISOString(),
            data: analyticsData
        });

    } catch (error) {
        console.error('❌ Advanced analytics failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to generate advanced analytics',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

/**
 * Generate score distribution histogram
 */
async function generateScoreDistribution(matchFilters: any) {
    const matchScores = await executeWithRetry(async () => {
        return await prisma.matchScore.findMany({
            where: matchFilters,
            select: {
                overallScore: true,
                motivationAlignment: true,
                wageAlignment: true,
                commuteCompatibility: true,
                shiftCompatibility: true,
                certificationsBonus: true,
                urgencyBonus: true
            }
        });
    });

    // Create score buckets (0-10, 10-20, etc.)
    const buckets = Array.from({ length: 10 }, (_, i) => ({
        range: `${i * 10}-${(i + 1) * 10}`,
        count: 0,
        percentage: 0
    }));

    // Count scores in each bucket
    matchScores.forEach(match => {
        const score = parseFloat(match.overallScore.toString());
        const bucketIndex = Math.min(Math.floor(score / 10), 9);
        buckets[bucketIndex].count++;
    });

    // Calculate percentages
    const totalMatches = matchScores.length;
    buckets.forEach(bucket => {
        bucket.percentage = totalMatches > 0 ? (bucket.count / totalMatches) * 100 : 0;
    });

    // Calculate component score averages
    const componentAverages = {
        motivation: calculateAverage(matchScores.map(m => parseFloat(m.motivationAlignment.toString()))),
        wage: calculateAverage(matchScores.map(m => parseFloat(m.wageAlignment.toString()))),
        commute: calculateAverage(matchScores.map(m => parseFloat(m.commuteCompatibility.toString()))),
        shift: calculateAverage(matchScores.map(m => parseFloat(m.shiftCompatibility.toString()))),
        certification: calculateAverage(matchScores.map(m => parseFloat(m.certificationsBonus.toString()))),
        urgency: calculateAverage(matchScores.map(m => parseFloat(m.urgencyBonus.toString())))
    };

    return {
        totalMatches,
        averageScore: calculateAverage(matchScores.map(m => parseFloat(m.overallScore.toString()))),
        scoreDistribution: buckets,
        componentBreakdown: componentAverages,
        qualityMetrics: {
            excellentMatches: buckets.slice(8, 10).reduce((sum, b) => sum + b.count, 0), // 80-100%
            goodMatches: buckets.slice(6, 8).reduce((sum, b) => sum + b.count, 0), // 60-80%
            fairMatches: buckets.slice(4, 6).reduce((sum, b) => sum + b.count, 0), // 40-60%
            poorMatches: buckets.slice(0, 4).reduce((sum, b) => sum + b.count, 0) // 0-40%
        }
    };
}

/**
 * Generate candidate summary analytics
 */
async function generateCandidateSummary(candidateFilters: any, matchFilters: any) {
    const candidates = await executeWithRetry(async () => {
        return await prisma.candidate.findMany({
            where: candidateFilters,
            include: {
                user: { select: { name: true } },
                matchScores: {
                    where: matchFilters,
                    orderBy: { overallScore: 'desc' },
                    take: 5,
                    include: {
                        job: {
                            select: {
                                title: true,
                                employer: { select: { companyName: true } }
                            }
                        }
                    }
                }
            }
        });
    });

    const candidateSummaries = candidates.map(candidate => {
        const scores = candidate.matchScores.map(m => parseFloat(m.overallScore.toString()));
        return {
            id: candidate.id,
            name: candidate.user.name || 'Unknown',
            trade: 'Unknown', // TODO: Get from AssessmentResponse or add to Candidate model
            location: candidate.location || 'Unknown',
            totalMatches: candidate.matchScores.length,
            averageScore: calculateAverage(scores),
            bestScore: scores.length > 0 ? Math.max(...scores) : 0,
            topMatches: candidate.matchScores.slice(0, 3).map(match => ({
                jobTitle: match.job.title,
                company: match.job.employer.companyName,
                score: parseFloat(match.overallScore.toString())
            }))
        };
    });

    // Sort by average score (descending)
    candidateSummaries.sort((a, b) => b.averageScore - a.averageScore);

    return {
        totalCandidates: candidates.length,
        topPerformers: candidateSummaries.slice(0, 10),
        tradeBreakdown: groupByField(candidateSummaries, 'trade'),
        locationBreakdown: groupByField(candidateSummaries, 'location'),
        averageMatchesPerCandidate: calculateAverage(candidateSummaries.map(c => c.totalMatches)),
        overallAverageScore: calculateAverage(candidateSummaries.map(c => c.averageScore))
    };
}

/**
 * Generate employer summary analytics
 */
async function generateEmployerSummary(jobFilters: any, matchFilters: any) {
    const jobs = await executeWithRetry(async () => {
        return await prisma.job.findMany({
            where: jobFilters,
            include: {
                employer: { select: { companyName: true, industry: true } },
                matchScores: {
                    where: matchFilters,
                    orderBy: { overallScore: 'desc' },
                    take: 5,
                    include: {
                        candidate: {
                            select: {
                                user: { select: { name: true } }
                            }
                        }
                    }
                }
            }
        });
    });

    const employerSummaries = jobs.reduce((acc: any, job) => {
        const employerId = job.employerId;
        if (!acc[employerId]) {
            acc[employerId] = {
                id: employerId,
                companyName: job.employer.companyName,
                industry: job.employer.industry,
                totalJobs: 0,
                totalMatches: 0,
                averageScore: 0,
                bestScore: 0,
                topCandidates: []
            };
        }

        const employer = acc[employerId];
        employer.totalJobs++;
        employer.totalMatches += job.matchScores.length;

        const jobScores = job.matchScores.map(m => parseFloat(m.overallScore.toString()));
        if (jobScores.length > 0) {
            const jobAverage = calculateAverage(jobScores);
            const jobBest = Math.max(...jobScores);

            employer.averageScore = (employer.averageScore * (employer.totalJobs - 1) + jobAverage) / employer.totalJobs;
            employer.bestScore = Math.max(employer.bestScore, jobBest);
        }

        // Add top candidates for this job
        job.matchScores.slice(0, 2).forEach(match => {
            employer.topCandidates.push({
                candidateName: match.candidate.user.name || 'Unknown',
                trade: 'Unknown', // TODO: Get from AssessmentResponse or add to Candidate model
                score: parseFloat(match.overallScore.toString()),
                jobTitle: job.title
            });
        });

        return acc;
    }, {});

    const employerList = Object.values(employerSummaries) as any[];
    employerList.sort((a: any, b: any) => b.averageScore - a.averageScore);

    // Limit top candidates per employer
    employerList.forEach(employer => {
        employer.topCandidates = employer.topCandidates
            .sort((a: any, b: any) => b.score - a.score)
            .slice(0, 5);
    });

    return {
        totalEmployers: employerList.length,
        totalJobs: jobs.length,
        topEmployers: employerList.slice(0, 10),
        industryBreakdown: groupByField(employerList, 'industry'),
        averageJobsPerEmployer: calculateAverage(employerList.map(e => e.totalJobs)),
        overallAverageScore: calculateAverage(employerList.map(e => e.averageScore))
    };
}

/**
 * Generate trade-specific summary analytics
 */
async function generateTradeSummary(matchFilters: any) {
    // Get unique trades from jobs
    const trades = await executeWithRetry(async () => {
        return await prisma.job.findMany({
            select: { trade: true },
            distinct: ['trade'],
            where: { status: 'active' }
        });
    });

    const tradeSummaries = await Promise.all(
        trades.map(async (tradeObj: any) => {
            const trade = tradeObj.trade;

            // Get match scores for this trade via job relation
            const matchStats = await executeWithRetry(async () => {
                return await prisma.matchScore.aggregate({
                    where: {
                        ...matchFilters,
                        job: { trade: trade }
                    },
                    _avg: { overallScore: true },
                    _count: { id: true },
                    _max: { overallScore: true },
                    _min: { overallScore: true }
                });
            });

            // Get candidate and job counts for this trade
            const [candidateCount, jobCount] = await Promise.all([
                executeWithRetry(async () => {
                    return await prisma.candidate.count();
                }),
                executeWithRetry(async () => {
                    return await prisma.job.count({
                        where: { trade: trade, status: 'active' }
                    });
                })
            ]);

            return {
                trade: trade,
                totalMatches: matchStats._count.id || 0,
                averageScore: parseFloat(matchStats._avg.overallScore?.toString() || '0'),
                bestScore: parseFloat(matchStats._max.overallScore?.toString() || '0'),
                worstScore: parseFloat(matchStats._min.overallScore?.toString() || '0'),
                candidateCount,
                jobCount,
                supplyDemandRatio: candidateCount > 0 ? jobCount / candidateCount : 0
            };
        })
    );

    tradeSummaries.sort((a, b) => b.averageScore - a.averageScore);

    return {
        totalTrades: tradeSummaries.length,
        tradeSummaries,
        marketBalance: {
            oversupplied: tradeSummaries.filter(t => t.supplyDemandRatio < 0.5),
            balanced: tradeSummaries.filter(t => t.supplyDemandRatio >= 0.5 && t.supplyDemandRatio <= 1.5),
            undersupplied: tradeSummaries.filter(t => t.supplyDemandRatio > 1.5)
        }
    };
}

/**
 * Generate market trends analytics
 */
async function generateMarketTrends(matchFilters: any) {
    // Get match scores grouped by week for trend analysis
    const weeklyData = await executeWithRetry(async () => {
        return await prisma.$queryRaw`
            SELECT 
                DATE_TRUNC('week', "createdAt") as week,
                COUNT(*) as match_count,
                AVG("overallScore") as avg_score,
                COUNT(DISTINCT "candidateId") as unique_candidates,
                COUNT(DISTINCT "jobId") as unique_jobs
            FROM "MatchScore"
            WHERE "createdAt" >= ${matchFilters.createdAt.gte}
            GROUP BY DATE_TRUNC('week', "createdAt")
            ORDER BY week ASC
        `;
    });

    return {
        weeklyTrends: weeklyData,
        growthMetrics: {
            totalMatches: (weeklyData as any[]).reduce((sum, week: any) => sum + parseInt(week.match_count), 0),
            averageWeeklyMatches: calculateAverage((weeklyData as any[]).map((week: any) => parseInt(week.match_count))),
            scoreImprovement: calculateTrendSlope((weeklyData as any[]).map((week: any) => parseFloat(week.avg_score)))
        }
    };
}

/**
 * Generate overview analytics
 */
async function generateOverviewAnalytics(matchFilters: any) {
    const [scoreDistribution, candidateSummary, employerSummary] = await Promise.all([
        generateScoreDistribution(matchFilters),
        generateCandidateSummary({}, matchFilters),
        generateEmployerSummary({}, matchFilters)
    ]);

    return {
        scoreDistribution,
        candidateInsights: {
            totalCandidates: candidateSummary.totalCandidates,
            averageScore: candidateSummary.overallAverageScore,
            topPerformers: candidateSummary.topPerformers.slice(0, 5)
        },
        employerInsights: {
            totalEmployers: employerSummary.totalEmployers,
            totalJobs: employerSummary.totalJobs,
            averageScore: employerSummary.overallAverageScore,
            topEmployers: employerSummary.topEmployers.slice(0, 5)
        }
    };
}

// Utility functions
function calculateAverage(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
}

function groupByField(items: any[], field: string): Record<string, number> {
    return items.reduce((acc, item) => {
        const key = item[field] || 'Unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});
}

function calculateTrendSlope(values: number[]): number {
    if (values.length < 2) return 0;

    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, i) => sum + (i * val), 0);
    const sumXX = (n * (n - 1) * (2 * n - 1)) / 6;

    return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
}
