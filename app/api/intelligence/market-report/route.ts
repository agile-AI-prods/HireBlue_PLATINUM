import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateMarketIntelligenceReport } from '@/lib/intelligence/marketIntelligence';

/**
 * GET /api/intelligence/market-report
 * Generate comprehensive market intelligence report with predictive analytics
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
        const regions = searchParams.get('regions')?.split(',').filter(Boolean);
        const includeForecasts = searchParams.get('includeForecasts') !== 'false';

        // Parse date range
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const timeframe = startDate && endDate ? {
            start: new Date(startDate),
            end: new Date(endDate)
        } : undefined;

        console.log('🧠 Market intelligence report request:', {
            trades, regions, timeframe, includeForecasts
        });

        // Generate comprehensive market intelligence report
        const report = await generateMarketIntelligenceReport({
            trades,
            regions,
            timeframe,
            includeForecasts,
        });

        // Calculate report metadata
        const metadata = {
            generationTime: Date.now() - new Date(report.generatedAt).getTime(),
            dataPoints: report.tradeAnalysis.length + report.regionAnalysis.length + report.temporalTrends.length,
            confidenceScore: report.dataQuality.confidence,
            reportSize: JSON.stringify(report).length,
            cacheExpiry: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
        };

        // Extract key highlights for quick access
        const highlights = {
            marketHealth: report.executiveSummary.marketHealthScore,
            topOpportunity: report.recommendations.find(r => r.priority === 'high')?.title,
            criticalAlert: report.recommendations.filter(r => r.priority === 'critical').length > 0,
            dataFreshness: report.dataQuality.freshness,
            predictionCount: report.predictiveInsights.length,
        };

        return NextResponse.json({
            report,
            metadata,
            highlights,
            status: 'success',
        });

    } catch (error) {
        console.error('Market intelligence API error:', error);
        return NextResponse.json(
            {
                error: 'Failed to generate market intelligence report',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
