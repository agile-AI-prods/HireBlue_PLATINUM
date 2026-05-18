import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { getTradeSalaryBenchmark } from '@/lib/salary-utils';

/**
 * GET /api/market-analytics
 * Market Analytics Dashboard API - Uses MarketHeatmapData for aggregated insights
 * Based on Excel Trade × Industry pivot tables and market analysis
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || (session.user.role !== 'admin' && session.user.role !== 'recruiter')) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const trade = searchParams.get('trade');
        const industry = searchParams.get('industry');
        const view = searchParams.get('view') || 'analytics';

        // Build where clause for filtering
        const where: any = {};
        if (trade) where.trade = { contains: trade, mode: 'insensitive' };
        if (industry) where.industry = { contains: industry, mode: 'insensitive' };

        // Fetch market heatmap data with retry logic
        const marketData = await executeWithRetry(async () => {
            return await prisma.marketHeatmapData.findMany({
                where,
                orderBy: [
                    { trade: 'asc' },
                    { industry: 'asc' }
                ]
            });
        });

        if (marketData.length === 0) {
            // Return empty structure if no data
            return NextResponse.json({
                tradePivot: {},
                summary: {
                    totalDataPoints: 0,
                    averageScore: 0,
                    topTrade: { trade: 'N/A', score: 0 },
                    topIndustry: { industry: 'N/A', score: 0 },
                    competitiveMarkets: []
                },
                trends: {
                    supplyDemand: [],
                    salaryBenchmarks: []
                }
            });
        }

        // Generate Trade × Industry Pivot Table (Excel style)
        const tradePivot: Record<string, Record<string, number>> = {};
        const tradeScores: Record<string, number[]> = {};
        const industryScores: Record<string, number[]> = {};
        const competitiveMarkets: Array<{ trade: string; industry: string; score: number }> = [];

        marketData.forEach(data => {
            // Build pivot table
            if (!tradePivot[data.trade]) {
                tradePivot[data.trade] = {};
            }
            tradePivot[data.trade][data.industry] = data.avgMatchScore;

            // Collect scores for summary calculations
            if (!tradeScores[data.trade]) tradeScores[data.trade] = [];
            if (!industryScores[data.industry]) industryScores[data.industry] = [];

            tradeScores[data.trade].push(data.avgMatchScore);
            industryScores[data.industry].push(data.avgMatchScore);

            // Collect competitive markets (high-scoring combinations)
            if (data.avgMatchScore >= 75) {
                competitiveMarkets.push({
                    trade: data.trade,
                    industry: data.industry,
                    score: data.avgMatchScore
                });
            }
        });

        // Calculate summary statistics
        const allScores = marketData.map(d => d.avgMatchScore);
        const averageScore = allScores.reduce((sum, score) => sum + score, 0) / allScores.length;

        // Find top performing trade
        const tradeAverages = Object.entries(tradeScores).map(([trade, scores]) => ({
            trade,
            score: scores.reduce((sum, score) => sum + score, 0) / scores.length
        }));
        const topTrade = tradeAverages.reduce((max, current) =>
            current.score > max.score ? current : max,
            { trade: 'N/A', score: 0 }
        );

        // Find top performing industry
        const industryAverages = Object.entries(industryScores).map(([industry, scores]) => ({
            industry,
            score: scores.reduce((sum, score) => sum + score, 0) / scores.length
        }));
        const topIndustry = industryAverages.reduce((max, current) =>
            current.score > max.score ? current : max,
            { industry: 'N/A', score: 0 }
        );

        // Sort competitive markets by score
        competitiveMarkets.sort((a, b) => b.score - a.score);

        // Generate supply/demand trends
        const supplyDemandTrends = Object.entries(tradeScores).map(([trade, scores]) => {
            // Calculate average supply/demand ratio for this trade
            const tradeData = marketData.filter(d => d.trade === trade);
            const avgRatio = tradeData.reduce((sum, d) => sum + d.supplyDemandRatio, 0) / tradeData.length;

            return {
                trade,
                ratio: avgRatio,
                status: avgRatio > 1.5 ? 'High Demand' : avgRatio > 1.0 ? 'Moderate' : 'Surplus'
            };
        });

        // Generate salary benchmarks
        const salaryBenchmarks = marketData
            .filter(d => d.salaryBenchmark && typeof d.salaryBenchmark === 'object')
            .map(d => ({
                trade: d.trade,
                industry: d.industry,
                min: (d.salaryBenchmark as any)?.min || 0,
                max: (d.salaryBenchmark as any)?.max || 0,
                median: (d.salaryBenchmark as any)?.median || 0
            }))
            .filter(d => d.min > 0); // Only include valid salary data

        const analyticsData = {
            tradePivot,
            summary: {
                totalDataPoints: marketData.length,
                averageScore: Math.round(averageScore * 100) / 100,
                topTrade,
                topIndustry,
                competitiveMarkets: competitiveMarkets.slice(0, 10) // Top 10
            },
            trends: {
                supplyDemand: supplyDemandTrends,
                salaryBenchmarks: salaryBenchmarks.slice(0, 20) // Top 20
            }
        };

        return NextResponse.json(analyticsData);

    } catch (error) {
        console.error('Error fetching market analytics:', error);
        return NextResponse.json(
            { error: 'Failed to fetch market analytics' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/market-analytics
 * Populate MarketHeatmapData from real match scores
 * This creates the aggregated data that the analytics dashboard uses
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        console.log('🔄 Starting market data population from real match scores...');

        // Clear existing market data
        await executeWithRetry(async () => {
            return await prisma.marketHeatmapData.deleteMany();
        });

        // Aggregate real match scores by trade, industry, and location
        // We need to get this data through Job and Candidate relationships
        const matchScores = await executeWithRetry(async () => {
            return await prisma.matchScore.findMany({
                where: {
                    overallScore: { gt: 0 } // Only include valid scores
                },
                include: {
                    job: {
                        select: {
                            trade: true,
                            industry: true,
                            location: true
                        }
                    },
                    candidate: {
                        select: {
                            location: true
                        }
                    }
                }
            });
        });

        console.log(`📊 Found ${matchScores.length} match scores to aggregate`);

        // Group and aggregate the data manually
        const aggregateMap = new Map<string, {
            trade: string;
            industry: string;
            location: string;
            scores: number[];
            count: number;
        }>();

        matchScores.forEach(match => {
            if (!match.job?.trade || !match.job?.industry || !match.job?.location) return;

            const key = `${match.job.trade}-${match.job.industry}-${match.job.location}`;
            const score = parseFloat(match.overallScore.toString());

            if (!aggregateMap.has(key)) {
                aggregateMap.set(key, {
                    trade: match.job.trade,
                    industry: match.job.industry,
                    location: match.job.location,
                    scores: [],
                    count: 0
                });
            }

            const aggregate = aggregateMap.get(key)!;
            aggregate.scores.push(score);
            aggregate.count++;
        });

        const matchAggregates = Array.from(aggregateMap.values()).map(agg => ({
            trade: agg.trade,
            industry: agg.industry,
            location: agg.location,
            _avg: {
                overallScore: agg.scores.reduce((sum, score) => sum + score, 0) / agg.scores.length
            },
            _count: {
                id: agg.count
            }
        }));

        console.log(`📊 Found ${matchAggregates.length} market segments to populate`);

        let populatedCount = 0;
        const marketDataToCreate: Array<{
            trade: string;
            industry: string;
            location: string;
            supplyDemandRatio: number;
            avgMatchScore: number;
            competitiveness: string;
            salaryBenchmark: any;
        }> = [];

        for (const aggregate of matchAggregates) {
            if (!aggregate.trade || !aggregate.industry || !aggregate.location) continue;

            // Calculate supply/demand ratio (simplified - could be enhanced)
            const candidateCount = await executeWithRetry(async () => {
                // Get candidates who have match scores for this trade
                return await prisma.candidate.count({
                    where: {
                        location: { contains: aggregate.location, mode: 'insensitive' },
                        matchScores: {
                            some: {
                                job: {
                                    trade: aggregate.trade
                                }
                            }
                        }
                    }
                });
            });

            const jobCount = await executeWithRetry(async () => {
                return await prisma.job.count({
                    where: {
                        trade: aggregate.trade,
                        industry: aggregate.industry,
                        status: 'active'
                    }
                });
            });

            const supplyDemandRatio = jobCount > 0 ? jobCount / Math.max(candidateCount, 1) : 1.0;

            // Determine competitiveness based on average score
            const avgScore = aggregate._avg.overallScore || 0;
            let competitiveness = 'Medium';
            if (avgScore >= 80) competitiveness = 'High';
            else if (avgScore < 60) competitiveness = 'Low';

            // Create salary benchmark (simplified - could pull from real salary data)
            // Get salary data from database (imported from Excel CSV)
            const salaryData = await getTradeSalaryBenchmark(aggregate.trade, 'Construction');

            const salaryBenchmark = {
                min: salaryData.min,
                max: salaryData.max,
                median: salaryData.median
            };

            marketDataToCreate.push({
                trade: aggregate.trade,
                industry: aggregate.industry,
                location: aggregate.location,
                supplyDemandRatio,
                avgMatchScore: avgScore,
                competitiveness,
                salaryBenchmark
            });
        }

        // Bulk create market data
        if (marketDataToCreate.length > 0) {
            await executeWithRetry(async () => {
                return await prisma.marketHeatmapData.createMany({
                    data: marketDataToCreate
                });
            });
            populatedCount = marketDataToCreate.length;
        }

        console.log(`✅ Successfully populated ${populatedCount} market data entries`);

        return NextResponse.json({
            success: true,
            message: `Populated ${populatedCount} market data entries from real match scores`,
            summary: {
                totalSegments: populatedCount,
                trades: Array.from(new Set(marketDataToCreate.map(d => d.trade))),
                industries: Array.from(new Set(marketDataToCreate.map(d => d.industry))),
                locations: Array.from(new Set(marketDataToCreate.map(d => d.location)))
            }
        });

    } catch (error) {
        console.error('❌ Failed to populate market data:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to populate market data',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
