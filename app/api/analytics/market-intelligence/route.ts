import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateMarketAnalytics } from '@/lib/analytics/marketAnalytics';

/**
 * GET /api/analytics/market-intelligence
 * Advanced market analytics with trade×industry pivot tables
 * Implements Excel-style market intelligence and forecasting
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);

        // Parse filters
        const trades = searchParams.get('trades')?.split(',').filter(Boolean);
        const industries = searchParams.get('industries')?.split(',').filter(Boolean);
        const regions = searchParams.get('regions')?.split(',').filter(Boolean);

        // Parse date range
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const dateRange = startDate && endDate ? {
            start: new Date(startDate),
            end: new Date(endDate)
        } : undefined;

        console.log('Market intelligence request:', {
            trades, industries, regions, dateRange
        });

        // Generate comprehensive market analytics
        const analytics = await generateMarketAnalytics({
            dateRange,
            trades,
            industries,
            regions,
        });

        // Calculate summary metrics
        const summaryMetrics = {
            totalTrades: analytics.tradeHeaders.length,
            totalIndustries: analytics.industryHeaders.length,
            totalMarketCombinations: analytics.tradeHeaders.length * analytics.industryHeaders.length,
            hotMarkets: analytics.tradeIndustryMatrix.flat().filter(cell => cell.marketHeat === 'hot').length,
            highDemandMarkets: analytics.tradeIndustryMatrix.flat().filter(cell => cell.demandSupplyRatio > 2).length,
            averageMatchScore: Math.round(
                analytics.tradeIndustryMatrix.flat()
                    .reduce((sum, cell) => sum + cell.averageMatchScore, 0) /
                analytics.tradeIndustryMatrix.flat().length * 100
            ) / 100,
            totalPredictedPlacements: analytics.placementPredictions
                .reduce((sum, forecast) => sum + forecast.nextQuarter.predictedPlacements, 0),
        };

        // Identify top opportunities
        const topOpportunities = analytics.tradeIndustryMatrix.flat()
            .filter(cell => cell.marketHeat === 'hot' && cell.demandSupplyRatio > 1.5)
            .sort((a, b) => (b.averageMatchScore * b.demandSupplyRatio) - (a.averageMatchScore * a.demandSupplyRatio))
            .slice(0, 10);

        // Identify market gaps
        const marketGaps = analytics.tradeIndustryMatrix.flat()
            .filter(cell => cell.jobCount > 5 && cell.candidateCount < 3)
            .sort((a, b) => b.demandSupplyRatio - a.demandSupplyRatio)
            .slice(0, 10);

        // Growth opportunities
        const growthOpportunities = analytics.marketTrends
            .filter(trend => trend.period === 'last_quarter' && trend.jobGrowth > 20)
            .sort((a, b) => b.jobGrowth - a.jobGrowth)
            .slice(0, 10);

        return NextResponse.json({
            analytics,
            summaryMetrics,
            insights: {
                topOpportunities,
                marketGaps,
                growthOpportunities,
            },
            metadata: {
                generatedAt: new Date().toISOString(),
                dataFreshness: 'real-time',
                coveragePeriod: dateRange ? `${dateRange.start.toISOString()} to ${dateRange.end.toISOString()}` : 'all-time',
                methodology: 'HireBlue Predictive Analytics v2.0',
            }
        });

    } catch (error) {
        console.error('Market intelligence API error:', error);
        return NextResponse.json(
            { error: 'Failed to generate market intelligence' },
            { status: 500 }
        );
    }
}
