/**
 * Pipeline Manager - Automated Recruiter Pipeline System
 * Based on Excel vision for automatic pipeline filling from top matches
 */

import { prisma, executeWithRetry } from '@/lib/prisma';

export interface PipelineConfig {
    topMatchesPerEmployer: number; // Default: 3-5 matches per employer
    minMatchScore: number; // Minimum score threshold (default: 70%)
    maxPipelineSize: number; // Maximum total pipeline size per recruiter
    refreshIntervalHours: number; // How often to refresh pipeline (default: 24h)
    prioritizeRecent: boolean; // Prioritize recently added candidates/jobs
    excludeApplied: boolean; // Exclude candidates who already applied
    includePartialMatches: boolean; // Include matches with some gaps
}

export interface PipelineFillResult {
    totalAdded: number;
    totalRemoved: number;
    totalUpdated: number;
    byRecruiter: Record<string, {
        added: number;
        removed: number;
        updated: number;
        topMatches: Array<{
            jobId: string;
            jobTitle: string;
            candidateCount: number;
            avgScore: number;
        }>;
    }>;
    errors: string[];
    processingTimeMs: number;
}

/**
 * Fill recruiter pipelines with top matches
 */
export async function fillRecruiterPipelines(
    config: Partial<PipelineConfig> = {},
    progressCallback?: (progress: number, message: string) => void
): Promise<PipelineFillResult> {
    const startTime = Date.now();

    // Default configuration
    const fullConfig: PipelineConfig = {
        topMatchesPerEmployer: 3,
        minMatchScore: 70,
        maxPipelineSize: 50,
        refreshIntervalHours: 24,
        prioritizeRecent: true,
        excludeApplied: true,
        includePartialMatches: false,
        ...config
    };

    const result: PipelineFillResult = {
        totalAdded: 0,
        totalRemoved: 0,
        totalUpdated: 0,
        byRecruiter: {},
        errors: [],
        processingTimeMs: 0,
    };

    try {
        progressCallback?.(10, 'Fetching active recruiters...');

        // Get all active recruiters
        const recruiters = await prisma.user.findMany({
            where: {
                role: 'recruiter',
            },
            include: { recruiter: true }
        });

        if (recruiters.length === 0) {
            result.errors.push('No active recruiters found');
            result.processingTimeMs = Date.now() - startTime;
            return result;
        }

        progressCallback?.(20, `Processing ${recruiters.length} recruiters...`);

        // Get all active jobs
        const allJobs = await prisma.job.findMany({
            where: {
                status: 'active'
            },
            include: {
                employer: true
            }
        });

        if (allJobs.length === 0) {
            result.errors.push('No active jobs found');
            result.processingTimeMs = Date.now() - startTime;
            return result;
        }

        let processedRecruiters = 0;

        for (const recruiter of recruiters) {
            try {
                progressCallback?.(
                    20 + (processedRecruiters / recruiters.length) * 60,
                    `Processing recruiter: ${recruiter.name || recruiter.email}`
                );

                // Initialize recruiter result
                result.byRecruiter[recruiter.id] = {
                    added: 0,
                    removed: 0,
                    updated: 0,
                    topMatches: []
                };

                // Get current pipeline entries for this recruiter
                const currentPipeline = await prisma.recruiterPipeline.findMany({
                    where: {
                        recruiterId: recruiter.id
                    },
                    include: {
                        candidate: true,
                        job: true
                    }
                });

                // Clean up expired or invalid pipeline entries
                const expiredEntries = currentPipeline.filter(entry => {
                    const hoursSinceUpdate = (Date.now() - entry.updatedAt.getTime()) / (1000 * 60 * 60);
                    return hoursSinceUpdate > fullConfig.refreshIntervalHours * 2 || // Double the refresh interval
                        entry.job?.status !== 'active' ||
                        entry.status === 'rejected' ||
                        entry.status === 'hired';
                });

                // Remove expired entries
                if (expiredEntries.length > 0) {
                    await prisma.recruiterPipeline.deleteMany({
                        where: {
                            id: { in: expiredEntries.map(e => e.id) }
                        }
                    });
                    result.byRecruiter[recruiter.id].removed = expiredEntries.length;
                    result.totalRemoved += expiredEntries.length;
                }

                // Get fresh pipeline count after cleanup
                const currentPipelineCount = await prisma.recruiterPipeline.count({
                    where: {
                        recruiterId: recruiter.id,
                        status: { in: ['new', 'contacted', 'interviewing'] }
                    }
                });

                // Skip if pipeline is already at capacity
                if (currentPipelineCount >= fullConfig.maxPipelineSize) {
                    continue;
                }

                // Get top matches for jobs
                const topMatches = await prisma.matchScore.findMany({
                    where: {
                        overallScore: { gte: fullConfig.minMatchScore },
                        job: {
                            status: 'active',
                            id: { in: allJobs.map(j => j.id) }
                        },
                        candidate: {
                            assessmentCompleted: true,
                            user: {
                                role: 'candidate'
                            }
                        },
                        // Exclude if already in pipeline
                        NOT: {
                            AND: [
                                { candidateId: { in: currentPipeline.map(p => p.candidateId) } },
                                { jobId: { in: currentPipeline.map(p => p.jobId) } }
                            ]
                        }
                    },
                    include: {
                        candidate: {
                            include: { user: true }
                        },
                        job: {
                            include: { employer: true }
                        }
                    },
                    orderBy: [
                        { overallScore: 'desc' },
                        ...(fullConfig.prioritizeRecent ? [{ updatedAt: 'desc' as const }] : [])
                    ],
                    take: (fullConfig.maxPipelineSize - currentPipelineCount) * 2 // Get extra to filter
                });

                // Exclude candidates who already applied if configured
                let filteredMatches = topMatches;
                if (fullConfig.excludeApplied) {
                    const appliedCandidateJobPairs = await prisma.application.findMany({
                        where: {
                            candidateId: { in: topMatches.map(m => m.candidateId) },
                            jobId: { in: topMatches.map(m => m.jobId) }
                        },
                        select: { candidateId: true, jobId: true }
                    });

                    const appliedSet = new Set(
                        appliedCandidateJobPairs.map(a => `${a.candidateId}-${a.jobId}`)
                    );

                    filteredMatches = topMatches.filter(match =>
                        !appliedSet.has(`${match.candidateId}-${match.jobId}`)
                    );
                }

                // Group by employer and take top matches per employer
                const matchesByEmployer = new Map<string, typeof filteredMatches>();
                filteredMatches.forEach(match => {
                    const employerId = match.job.employerId;
                    if (!matchesByEmployer.has(employerId)) {
                        matchesByEmployer.set(employerId, []);
                    }
                    matchesByEmployer.get(employerId)!.push(match);
                });

                // Take top matches per employer
                const finalMatches: typeof filteredMatches = [];
                matchesByEmployer.forEach(matches => {
                    const sorted = matches.sort((a, b) => b.overallScore.toNumber() - a.overallScore.toNumber());
                    finalMatches.push(...sorted.slice(0, fullConfig.topMatchesPerEmployer));
                });

                // Limit to remaining pipeline capacity
                const remainingCapacity = fullConfig.maxPipelineSize - currentPipelineCount;
                const matchesToAdd = finalMatches.slice(0, remainingCapacity);

                // Add new pipeline entries
                for (const match of matchesToAdd) {
                    try {
                        await prisma.recruiterPipeline.create({
                            data: {
                                recruiterId: recruiter.id,
                                candidateId: match.candidateId,
                                jobId: match.jobId,
                                matchScore: match.overallScore,
                                priority: match.overallScore.toNumber() >= 90 ? 'high' :
                                    match.overallScore.toNumber() >= 80 ? 'medium' : 'low',
                                status: 'new',
                                notes: `Auto-added: ${match.overallScore.toNumber()}% match`,
                            }
                        });

                        result.byRecruiter[recruiter.id].added++;
                        result.totalAdded++;
                    } catch (error) {
                        result.errors.push(`Failed to add pipeline entry: ${error}`);
                    }
                }

                // Track top matches for this recruiter
                const jobMatchCounts = new Map<string, { count: number; totalScore: number }>();
                matchesToAdd.forEach(match => {
                    const jobId = match.jobId;
                    if (!jobMatchCounts.has(jobId)) {
                        jobMatchCounts.set(jobId, { count: 0, totalScore: 0 });
                    }
                    const current = jobMatchCounts.get(jobId)!;
                    current.count++;
                    current.totalScore += match.overallScore.toNumber();
                });

                result.byRecruiter[recruiter.id].topMatches = Array.from(jobMatchCounts.entries())
                    .map(([jobId, stats]) => {
                        const job = allJobs.find(j => j.id === jobId);
                        return {
                            jobId,
                            jobTitle: job?.title || 'Unknown Job',
                            candidateCount: stats.count,
                            avgScore: Math.round(stats.totalScore / stats.count)
                        };
                    })
                    .sort((a, b) => b.avgScore - a.avgScore);

            } catch (error) {
                result.errors.push(`Error processing recruiter ${recruiter.id}: ${error}`);
            }

            processedRecruiters++;
        }

        progressCallback?.(90, 'Cleaning up expired pipeline entries...');
        await cleanupExpiredPipelineEntries();

        progressCallback?.(100, 'Pipeline filling completed');

    } catch (error) {
        result.errors.push(`Pipeline filling failed: ${error}`);
    }

    result.processingTimeMs = Date.now() - startTime;
    return result;
}

/**
 * Get recruiter pipeline with filtering and sorting
 */
export async function getRecruiterPipeline(
    recruiterId: string,
    filters: {
        status?: string[];
        priority?: string[];
        minScore?: number;
        trade?: string;
        limit?: number;
        offset?: number;
    } = {}
) {
    const {
        status = ['new', 'contacted', 'interviewing'],
        priority,
        minScore,
        trade,
        limit = 50,
        offset = 0
    } = filters;

    return await prisma.recruiterPipeline.findMany({
        where: {
            recruiterId,
            status: { in: status },
            ...(priority && { priority: { in: priority } }),
            ...(minScore && { matchScore: { gte: minScore } }),
            ...(trade && {
                OR: [
                    { candidate: { licenseType: trade } },
                    { job: { trade } }
                ]
            })
        },
        include: {
            candidate: {
                include: {
                    user: {
                        select: { name: true, email: true }
                    }
                }
            },
            job: {
                include: {
                    employer: {
                        select: { companyName: true }
                    }
                }
            }
        },
        orderBy: [
            { priority: 'desc' },
            { matchScore: 'desc' },
            { addedToPlacement: 'desc' }
        ],
        skip: offset,
        take: limit
    });
}

/**
 * Update pipeline entry status and notes
 */
export async function updatePipelineEntry(
    entryId: string,
    updates: {
        status?: string;
        notes?: string;
        priority?: string;
    }
) {
    return await prisma.recruiterPipeline.update({
        where: { id: entryId },
        data: {
            ...updates,
            ...(updates.status && { lastAction: new Date() }),
            updatedAt: new Date()
        }
    });
}

/**
 * Clean up expired pipeline entries
 */
async function cleanupExpiredPipelineEntries() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    await prisma.recruiterPipeline.deleteMany({
        where: {
            OR: [
                { status: 'rejected', updatedAt: { lt: thirtyDaysAgo } },
                { status: 'hired', updatedAt: { lt: thirtyDaysAgo } },
                { status: 'expired', updatedAt: { lt: thirtyDaysAgo } }
            ]
        }
    });
}

/**
 * Schedule automatic pipeline refresh
 */
export async function scheduleAutomaticPipelineRefresh(
    config: Partial<PipelineConfig> = {}
) {
    // This would integrate with a job scheduler like Bull/BullMQ in production
    console.log('Scheduling automatic pipeline refresh with config:', config);

    // For now, just return a promise that resolves
    return Promise.resolve({
        message: 'Pipeline refresh scheduled',
        config
    });
}