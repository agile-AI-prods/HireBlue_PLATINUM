import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { jobManager } from '@/lib/jobs/backgroundJobManager';

/**
 * POST /api/admin/market-refresh
 * Excel Macro Equivalent: "Market Refresh" - Update all market analytics and heatmap data
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            refreshScope = 'all', // 'all', 'heatmap', 'analytics', 'pivot'
            clearExisting = true,
            recalculateMatches = false
        } = body;

        console.log(`🔄 Market Refresh started - Scope: ${refreshScope}`);

        // Get data counts for estimation
        const [matchCount, candidateCount, jobCount] = await Promise.all([
            executeWithRetry(async () => {
                return await prisma.matchScore.count();
            }),
            executeWithRetry(async () => {
                return await prisma.candidate.count();
            }),
            executeWithRetry(async () => {
                return await prisma.job.count({ where: { status: 'active' } });
            })
        ]);

        const estimatedDuration = Math.ceil((matchCount / 100) + 30); // Processing time estimate

        console.log(`📊 Market data: ${matchCount} matches, ${candidateCount} candidates, ${jobCount} jobs`);

        // Create background job for the refresh
        const jobId = jobManager.addJob('data-export', {
            refreshScope,
            clearExisting,
            recalculateMatches,
            matchCount,
            candidateCount,
            jobCount,
            userId: session.user.id
        }, estimatedDuration);

        // Start the actual refresh process
        executeMarketRefreshJob(jobId);

        return NextResponse.json({
            success: true,
            message: `Market refresh started with scope: ${refreshScope}`,
            jobId,
            estimation: {
                matches: matchCount,
                candidates: candidateCount,
                jobs: jobCount,
                estimatedDuration: `${Math.floor(estimatedDuration / 60)}m ${estimatedDuration % 60}s`
            }
        });

    } catch (error) {
        console.error('❌ Market Refresh failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to start market refresh',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

/**
 * Execute the market refresh job in background
 */
async function executeMarketRefreshJob(jobId: string) {
    const job = jobManager.getJob(jobId);
    if (!job) return;

    try {
        const { refreshScope, clearExisting, recalculateMatches } = job.data;
        let refreshedItems = 0;

        jobManager.updateProgress(jobId, 5, 'Starting market refresh...');

        // 1. Clear existing data if requested
        if (clearExisting) {
            jobManager.updateProgress(jobId, 10, 'Clearing existing market data...');

            if (refreshScope === 'all' || refreshScope === 'heatmap') {
                await executeWithRetry(async () => {
                    return await prisma.marketHeatmapData.deleteMany({});
                });
            }
        }

        // 2. Recalculate matches if requested
        if (recalculateMatches) {
            jobManager.updateProgress(jobId, 20, 'Triggering match recalculation...');

            // Trigger the batch recalculate endpoint
            try {
                await fetch(`${process.env.NEXTAUTH_URL}/api/admin/recalculate-all-matches`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ scope: 'all' })
                });
            } catch (error) {
                console.warn('Failed to trigger match recalculation:', error);
            }
        }

        // 3. Refresh Market Heatmap Data
        if (refreshScope === 'all' || refreshScope === 'heatmap') {
            jobManager.updateProgress(jobId, 30, 'Refreshing market heatmap data...');

            // Get all match data grouped by trade, industry, location
            const matchData = await executeWithRetry(async () => {
                return await prisma.matchScore.findMany({
                    include: {
                        job: {
                            select: {
                                trade: true,
                                industry: true,
                                location: true,
                                employer: { select: { industry: true } }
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

            // Group and aggregate data
            const marketMap = new Map<string, {
                trade: string;
                industry: string;
                location: string;
                scores: number[];
                candidateCount: number;
                jobCount: number;
            }>();

            matchData.forEach(match => {
                const trade = match.job.trade;
                const industry = match.job.industry || match.job.employer.industry || 'Unknown';
                const location = match.job.location || match.candidate.location || 'Unknown';
                const key = `${trade}|${industry}|${location}`;

                if (!marketMap.has(key)) {
                    marketMap.set(key, {
                        trade,
                        industry,
                        location,
                        scores: [],
                        candidateCount: 0,
                        jobCount: 0
                    });
                }

                const entry = marketMap.get(key)!;
                entry.scores.push(parseFloat(match.overallScore.toString()));
            });

            // Create market heatmap records
            const marketDataToCreate = Array.from(marketMap.entries()).map(([key, data]) => {
                const avgScore = data.scores.reduce((sum, score) => sum + score, 0) / data.scores.length;
                const supplyDemandRatio = data.candidateCount > 0 ? data.jobCount / data.candidateCount : 0;

                let competitiveness = 'Medium';
                if (avgScore > 80) competitiveness = 'High';
                else if (avgScore < 60) competitiveness = 'Low';

                return {
                    trade: data.trade,
                    industry: data.industry,
                    location: data.location,
                    avgMatchScore: avgScore,
                    supplyDemandRatio,
                    competitiveness,
                    salaryBenchmark: {
                        min: 45000,
                        max: 85000,
                        median: 65000
                    }
                };
            });

            // Batch insert market data
            for (let i = 0; i < marketDataToCreate.length; i += 100) {
                const batch = marketDataToCreate.slice(i, i + 100);
                await executeWithRetry(async () => {
                    return await prisma.marketHeatmapData.createMany({
                        data: batch,
                        skipDuplicates: true
                    });
                });
                refreshedItems += batch.length;

                const progress = 30 + ((i / marketDataToCreate.length) * 40);
                jobManager.updateProgress(jobId, progress, `Created ${refreshedItems} market data records...`);
            }
        }

        // 4. Refresh Analytics Data
        if (refreshScope === 'all' || refreshScope === 'analytics') {
            jobManager.updateProgress(jobId, 70, 'Refreshing analytics data...');

            // Calculate trade summaries
            const trades = await executeWithRetry(async () => {
                return await prisma.job.findMany({
                    select: { trade: true },
                    distinct: ['trade'],
                    where: { status: 'active' }
                });
            });

            for (const tradeObj of trades) {
                const trade = tradeObj.trade;

                // Get trade statistics
                const [matchStats, candidateCount, jobCount] = await Promise.all([
                    executeWithRetry(async () => {
                        return await prisma.matchScore.aggregate({
                            where: {
                                job: { trade: trade }
                            },
                            _avg: { overallScore: true },
                            _count: { id: true },
                            _max: { overallScore: true },
                            _min: { overallScore: true }
                        });
                    }),
                    executeWithRetry(async () => {
                        return await prisma.candidate.count();
                    }),
                    executeWithRetry(async () => {
                        return await prisma.job.count({
                            where: { trade: trade, status: 'active' }
                        });
                    })
                ]);

                // Store trade analytics (in a real implementation, you'd have a TradeAnalytics table)
                console.log(`Trade ${trade}: ${matchStats._count.id} matches, avg score ${matchStats._avg.overallScore?.toString()}`);
                refreshedItems++;
            }
        }

        // 5. Generate Pivot Tables
        if (refreshScope === 'all' || refreshScope === 'pivot') {
            jobManager.updateProgress(jobId, 85, 'Generating pivot tables...');

            // Create trade × industry pivot data
            const pivotData = await executeWithRetry(async () => {
                return await prisma.$queryRaw`
                    SELECT 
                        j.trade,
                        j.industry,
                        COUNT(ms.id) as match_count,
                        AVG(ms."overallScore") as avg_score,
                        MAX(ms."overallScore") as max_score,
                        MIN(ms."overallScore") as min_score
                    FROM "MatchScore" ms
                    JOIN "Job" j ON ms."jobId" = j.id
                    WHERE j.status = 'active'
                    GROUP BY j.trade, j.industry
                    ORDER BY j.trade, j.industry
                `;
            });

            console.log(`Generated ${(pivotData as any[]).length} pivot table entries`);
            refreshedItems += (pivotData as any[]).length;
        }

        jobManager.updateProgress(jobId, 95, 'Finalizing market refresh...');

        // Complete the job
        jobManager.completeJob(jobId, {
            refreshScope,
            refreshedItems,
            marketDataRecords: refreshScope.includes('heatmap') ? refreshedItems : 0,
            analyticsUpdated: refreshScope.includes('analytics'),
            pivotTablesGenerated: refreshScope.includes('pivot'),
            completedAt: new Date()
        });

    } catch (error) {
        jobManager.failJob(jobId, error instanceof Error ? error.message : 'Unknown error');
    }
}
