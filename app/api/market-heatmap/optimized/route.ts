import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/market-heatmap/optimized
 * Optimized market heatmap API with pagination and performance optimizations
 * Handles large datasets efficiently by implementing server-side pagination
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);

        // Pagination parameters
        const candidatePage = parseInt(searchParams.get('candidatePage') || '1');
        const jobPage = parseInt(searchParams.get('jobPage') || '1');
        const pageSize = Math.min(parseInt(searchParams.get('pageSize') || '25'), 100); // Max 100 per page

        // Filters
        const tradeFilter = searchParams.get('trade');
        const locationFilter = searchParams.get('location');
        const industryFilter = searchParams.get('industry');
        const minScore = parseFloat(searchParams.get('minScore') || '0');
        const maxScore = parseFloat(searchParams.get('maxScore') || '100');
        const viewMode = searchParams.get('viewMode') || 'matrix';

        console.log('Optimized heatmap request:', {
            candidatePage, jobPage, pageSize, tradeFilter, locationFilter, industryFilter, minScore, maxScore, viewMode
        });

        // Build where clauses for filtering
        const candidateWhere: any = {
            assessmentCompleted: true,
            qIntrinsic: { not: null },
            ...(tradeFilter && { licenseType: tradeFilter }),
            ...(locationFilter && { location: { contains: locationFilter, mode: 'insensitive' } }),
        };

        const jobWhere: any = {
            status: 'active',
            ...(tradeFilter && { trade: tradeFilter }),
            ...(industryFilter && {
                employer: {
                    industry: { contains: industryFilter, mode: 'insensitive' }
                }
            }),
        };

        // Get total counts for pagination
        const [totalCandidates, totalJobs] = await Promise.all([
            prisma.candidate.count({ where: candidateWhere }),
            prisma.job.count({ where: jobWhere })
        ]);

        // Calculate pagination info
        const candidatePagination = {
            currentPage: candidatePage,
            totalPages: Math.ceil(totalCandidates / pageSize),
            pageSize,
            totalItems: totalCandidates,
            hasNextPage: candidatePage < Math.ceil(totalCandidates / pageSize),
            hasPrevPage: candidatePage > 1,
        };

        const jobPagination = {
            currentPage: jobPage,
            totalPages: Math.ceil(totalJobs / pageSize),
            pageSize,
            totalItems: totalJobs,
            hasNextPage: jobPage < Math.ceil(totalJobs / pageSize),
            hasPrevPage: jobPage > 1,
        };

        // Fetch paginated candidates
        const candidates = await prisma.candidate.findMany({
            where: candidateWhere,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                licenseType: true,
                location: true,
                user: {
                    select: { name: true }
                }
            },
            orderBy: [
                { updatedAt: 'desc' },
                { lastName: 'asc' }
            ],
            skip: (candidatePage - 1) * pageSize,
            take: pageSize,
        });

        // Fetch paginated jobs
        const jobs = await prisma.job.findMany({
            where: jobWhere,
            select: {
                id: true,
                title: true,
                trade: true,
                location: true,
                employer: {
                    select: {
                        companyName: true,
                        industry: true
                    }
                }
            },
            orderBy: [
                { updatedAt: 'desc' },
                { title: 'asc' }
            ],
            skip: (jobPage - 1) * pageSize,
            take: pageSize,
        });

        // Get match scores for the current page combinations
        const candidateIds = candidates.map(c => c.id);
        const jobIds = jobs.map(j => j.id);

        let matches: any[] = [];
        let totalMatches = 0;
        let averageScore = 0;

        if (candidateIds.length > 0 && jobIds.length > 0) {
            // For matrix view, get all combinations for current page
            if (viewMode === 'matrix') {
                const matchScores = await prisma.matchScore.findMany({
                    where: {
                        candidateId: { in: candidateIds },
                        jobId: { in: jobIds },
                        overallScore: {
                            gte: minScore,
                            lte: maxScore
                        }
                    },
                    select: {
                        candidateId: true,
                        jobId: true,
                        overallScore: true,
                        distanceMiles: true,
                        commuteOverLimit: true,
                        strengths: true,
                        gaps: true,
                        recommendations: true,
                    }
                });

                // Check which matches are in recruiter pipelines
                const pipelineMatches = await prisma.recruiterPipeline.findMany({
                    where: {
                        candidateId: { in: candidateIds },
                        jobId: { in: jobIds },
                        status: { in: ['new', 'contacted', 'interviewing'] }
                    },
                    select: {
                        candidateId: true,
                        jobId: true,
                        priority: true,
                    }
                });

                const pipelineLookup = new Map();
                pipelineMatches.forEach(p => {
                    pipelineLookup.set(`${p.candidateId}-${p.jobId}`, p);
                });

                matches = matchScores.map(match => ({
                    candidateId: match.candidateId,
                    candidateName: candidates.find(c => c.id === match.candidateId)?.user?.name ||
                        `${candidates.find(c => c.id === match.candidateId)?.firstName} ${candidates.find(c => c.id === match.candidateId)?.lastName}`,
                    jobId: match.jobId,
                    jobTitle: jobs.find(j => j.id === match.jobId)?.title || 'Unknown',
                    companyName: jobs.find(j => j.id === match.jobId)?.employer?.companyName || 'Unknown',
                    overallScore: parseFloat(match.overallScore.toString()),
                    distance: match.distanceMiles ? parseFloat(match.distanceMiles.toString()) : null,
                    commuteOverLimit: match.commuteOverLimit,
                    priority: calculatePriority(parseFloat(match.overallScore.toString()), match.distanceMiles ? parseFloat(match.distanceMiles.toString()) : null),
                    inPipeline: pipelineLookup.has(`${match.candidateId}-${match.jobId}`),
                    strengths: match.strengths,
                    gaps: match.gaps,
                    recommendations: match.recommendations,
                }));

                totalMatches = matches.length;
                averageScore = matches.length > 0
                    ? matches.reduce((sum, m) => sum + (m.overallScore || 0), 0) / matches.length
                    : 0;

            } else if (viewMode === 'list') {
                // For list view, get top matches across all candidates and jobs
                const topMatches = await prisma.matchScore.findMany({
                    where: {
                        overallScore: {
                            gte: minScore,
                            lte: maxScore
                        },
                        ...(tradeFilter && {
                            OR: [
                                { candidate: { licenseType: tradeFilter } },
                                { job: { trade: tradeFilter } }
                            ]
                        })
                    },
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                location: true,
                                user: { select: { name: true } }
                            }
                        },
                        job: {
                            select: {
                                id: true,
                                title: true,
                                location: true,
                                employer: { select: { companyName: true } }
                            }
                        }
                    },
                    orderBy: { overallScore: 'desc' },
                    take: pageSize * 5, // Get more for list view
                });

                matches = topMatches.map(match => ({
                    candidateId: match.candidateId,
                    candidateName: match.candidate.user?.name || `${match.candidate.firstName} ${match.candidate.lastName}`,
                    jobId: match.jobId,
                    jobTitle: match.job.title,
                    companyName: match.job.employer?.companyName || 'Unknown',
                    overallScore: parseFloat(match.overallScore.toString()),
                    distance: match.distanceMiles ? parseFloat(match.distanceMiles.toString()) : null,
                    commuteOverLimit: match.commuteOverLimit,
                    priority: calculatePriority(parseFloat(match.overallScore.toString()), match.distanceMiles ? parseFloat(match.distanceMiles.toString()) : null),
                    inPipeline: false, // Would need separate query for pipeline status
                }));

                totalMatches = matches.length;
                averageScore = matches.length > 0
                    ? matches.reduce((sum, m) => sum + (m.overallScore || 0), 0) / matches.length
                    : 0;
            }
        }

        // Format response data
        const heatmapData = {
            candidates: candidates.map(c => ({
                id: c.id,
                name: c.user?.name || `${c.firstName} ${c.lastName}`,
                trade: c.licenseType || 'Unknown',
                location: c.location || 'Unknown',
            })),
            jobs: jobs.map(j => ({
                id: j.id,
                title: j.title,
                companyName: j.employer?.companyName || 'Unknown',
                trade: j.trade || 'Unknown',
                location: j.location || 'Unknown',
            })),
            matches,
            totalCandidates,
            totalJobs,
            totalMatches,
            averageScore: Math.round(averageScore * 100) / 100,
            timestamp: new Date().toISOString(),
        };

        return NextResponse.json({
            heatmap: heatmapData,
            candidatePagination,
            jobPagination,
            performance: {
                candidatesLoaded: candidates.length,
                jobsLoaded: jobs.length,
                matchesCalculated: matches.length,
                totalPossibleCombinations: candidates.length * jobs.length,
                optimizationLevel: viewMode === 'matrix' ? 'paginated' : 'filtered',
            }
        });

    } catch (error) {
        console.error('Optimized heatmap API error:', error);
        return NextResponse.json(
            { error: 'Failed to generate optimized heatmap' },
            { status: 500 }
        );
    }
}

/**
 * Calculate match priority based on score and distance
 */
function calculatePriority(score: number, distance: number | null): 'high' | 'medium' | 'low' {
    if (score >= 90) return 'high';
    if (score >= 80) return 'medium';
    if (score >= 70) {
        // Consider distance for medium-score matches
        if (distance && distance <= 20) return 'medium';
    }
    return 'low';
}
