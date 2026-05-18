import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * GET /api/matching/heatmap-advanced
 * Advanced heatmap data with detailed breakdown for interactive analysis
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || (session.user.role !== 'admin' && session.user.role !== 'recruiter')) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '1000');
        const minScore = parseFloat(searchParams.get('minScore') || '0');
        const trade = searchParams.get('trade');
        const industry = searchParams.get('industry');

        console.log(`🔄 Fetching advanced heatmap data - Limit: ${limit}, Min Score: ${minScore}%`);

        // Build filters
        let matchFilters: any = {
            overallScore: { gte: minScore }
        };

        let jobFilters: any = { status: 'active' };
        if (trade) jobFilters.trade = trade;
        if (industry) jobFilters.industry = industry;

        // Get detailed match data
        const matches = await executeWithRetry(async () => {
            return await prisma.matchScore.findMany({
                where: {
                    ...matchFilters,
                    job: jobFilters
                },
                take: limit,
                orderBy: { overallScore: 'desc' },
                include: {
                    candidate: {
                        select: {
                            id: true,
                            location: true,
                            user: { select: { name: true } }
                        }
                    },
                    job: {
                        select: {
                            id: true,
                            title: true,
                            trade: true,
                            industry: true,
                            location: true,
                            salaryMin: true,
                            salaryMax: true,
                            urgencyLevel: true,
                            employer: {
                                select: {
                                    companyName: true,
                                    industry: true
                                }
                            }
                        }
                    }
                }
            });
        });

        // Transform data for heatmap
        const heatmapData = matches.map(match => ({
            candidateId: match.candidateId,
            candidateName: match.candidate.user.name || 'Unknown',
            jobId: match.jobId,
            jobTitle: match.job.title,
            employerName: match.job.employer.companyName,
            matchScore: parseFloat(match.overallScore.toString()),
            trade: match.job.trade,
            industry: match.job.industry || match.job.employer.industry || 'Unknown',
            location: match.job.location || match.candidate.location || 'Unknown',
            salaryRange: match.job.salaryMin
                ? `$${match.job.salaryMin.toLocaleString()} - $${match.job.salaryMax?.toLocaleString() || 'Open'}`
                : 'Negotiable',
            urgency: match.job.urgencyLevel || 'Standard',
            details: {
                motivationAlignment: parseFloat(match.motivationAlignment.toString()),
                wageAlignment: parseFloat(match.wageAlignment.toString()),
                commuteCompatibility: parseFloat(match.commuteCompatibility.toString()),
                shiftCompatibility: parseFloat(match.shiftCompatibility.toString()),
                certificationsBonus: parseFloat(match.certificationsBonus.toString()),
                urgencyBonus: parseFloat(match.urgencyBonus.toString())
            }
        }));

        // Generate metadata
        const metadata = {
            totalMatches: matches.length,
            uniqueCandidates: new Set(matches.map(m => m.candidateId)).size,
            uniqueJobs: new Set(matches.map(m => m.jobId)).size,
            avgScore: matches.length > 0
                ? matches.reduce((sum, m) => sum + parseFloat(m.overallScore.toString()), 0) / matches.length
                : 0,
            scoreDistribution: {
                '90-100': matches.filter(m => parseFloat(m.overallScore.toString()) >= 90).length,
                '80-89': matches.filter(m => parseFloat(m.overallScore.toString()) >= 80 && parseFloat(m.overallScore.toString()) < 90).length,
                '70-79': matches.filter(m => parseFloat(m.overallScore.toString()) >= 70 && parseFloat(m.overallScore.toString()) < 80).length,
                '60-69': matches.filter(m => parseFloat(m.overallScore.toString()) >= 60 && parseFloat(m.overallScore.toString()) < 70).length,
                '<60': matches.filter(m => parseFloat(m.overallScore.toString()) < 60).length
            },
            trades: Array.from(new Set(matches.map(m => m.job.trade))),
            industries: Array.from(new Set(matches.map(m => m.job.industry || m.job.employer.industry))).filter(Boolean),
            locations: Array.from(new Set([
                ...matches.map(m => m.job.location),
                ...matches.map(m => m.candidate.location)
            ])).filter(Boolean)
        };

        console.log(`✅ Advanced heatmap data: ${heatmapData.length} matches, ${metadata.uniqueCandidates} candidates, ${metadata.uniqueJobs} jobs`);

        return NextResponse.json({
            success: true,
            heatmapData,
            metadata
        });

    } catch (error) {
        console.error('❌ Advanced heatmap data fetch failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to fetch advanced heatmap data',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
