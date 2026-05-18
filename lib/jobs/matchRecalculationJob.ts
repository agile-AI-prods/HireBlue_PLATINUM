/**
 * Match Recalculation Background Job
 * Implements Excel "Recalculate Matches" macro functionality
 * Automatically updates all match scores when candidates or jobs change
 */

import { prisma } from '@/lib/prisma';
import { calculateMatchScore, getTradeWeights } from '@/lib/matching/calculateMatchScore';
import { haversineDistance } from '@/lib/matching/haversineDistance';

export interface MatchRecalculationJobData {
    scope: 'all' | 'candidate' | 'employer' | 'trade' | 'recent';
    targetId?: string; // Specific candidate/employer ID if scope is targeted
    trade?: string; // Specific trade if scope is 'trade'
    hoursBack?: number; // For 'recent' scope, default 24 hours
    batchSize?: number; // Number of matches to process per batch, default 100
    forceRecalculate?: boolean; // Recalculate even if scores exist
}

export interface MatchRecalculationResult {
    totalProcessed: number;
    newMatches: number;
    updatedMatches: number;
    deletedMatches: number;
    errors: number;
    processingTimeMs: number;
    averageScoreChange: number;
    topScoreImprovements: Array<{
        candidateId: string;
        jobId: string;
        oldScore: number;
        newScore: number;
        improvement: number;
    }>;
}

/**
 * Execute match recalculation job
 */
export async function executeMatchRecalculation(
    jobData: MatchRecalculationJobData,
    progressCallback?: (progress: number, message: string) => void
): Promise<MatchRecalculationResult> {
    const startTime = Date.now();
    const result: MatchRecalculationResult = {
        totalProcessed: 0,
        newMatches: 0,
        updatedMatches: 0,
        deletedMatches: 0,
        errors: 0,
        processingTimeMs: 0,
        averageScoreChange: 0,
        topScoreImprovements: [],
    };

    try {
        progressCallback?.(5, 'Initializing match recalculation...');

        // Build candidate and job queries based on scope
        const { candidateWhere, jobWhere } = buildScopeQueries(jobData);

        // Fetch candidates with assessment data
        progressCallback?.(10, 'Fetching candidates...');
        const candidates = await prisma.candidate.findMany({
            where: candidateWhere,
            include: {
                user: {
                    select: { id: true, name: true }
                },
                applications: {
                    select: { jobId: true }
                }
            }
        });

        // Fetch active jobs with employer data
        progressCallback?.(15, 'Fetching jobs...');
        const jobs = await prisma.job.findMany({
            where: jobWhere,
            include: {
                employer: {
                    select: {
                        id: true,
                        companyName: true,
                        qIntrinsic: true,
                        qGrowth: true,
                        qStability: true,
                        qSwitching: true,
                        latitude: true,
                        longitude: true,
                    }
                }
            }
        });

        const totalCombinations = candidates.length * jobs.length;
        progressCallback?.(20, `Processing ${totalCombinations} candidate-job combinations...`);

        let processed = 0;
        const batchSize = jobData.batchSize || 100;
        const scoreChanges: number[] = [];

        // Process in batches to avoid memory issues
        for (let i = 0; i < candidates.length; i += Math.ceil(batchSize / jobs.length)) {
            const candidateBatch = candidates.slice(i, i + Math.ceil(batchSize / jobs.length));

            for (const candidate of candidateBatch) {
                for (const job of jobs) {
                    try {
                        // Skip if candidate already applied (optional optimization)
                        const hasApplied = candidate.applications.some(app => app.jobId === job.id);

                        // Check if match score already exists
                        const existingMatch = await prisma.matchScore.findUnique({
                            where: {
                                candidateId_jobId: {
                                    candidateId: candidate.id,
                                    jobId: job.id
                                }
                            }
                        });

                        // Skip if exists and not forcing recalculation
                        if (existingMatch && !jobData.forceRecalculate) {
                            processed++;
                            continue;
                        }

                        // Calculate new match score
                        const matchResult = await calculateCandidateJobMatch(candidate, job);

                        if (matchResult) {
                            if (existingMatch) {
                                // Update existing match
                                const oldScore = parseFloat(existingMatch.overallScore.toString());
                                const newScore = matchResult.overallScore;
                                const scoreChange = Math.abs(newScore - oldScore);
                                scoreChanges.push(scoreChange);

                                // Track significant improvements
                                if (newScore > oldScore + 5) {
                                    result.topScoreImprovements.push({
                                        candidateId: candidate.id,
                                        jobId: job.id,
                                        oldScore,
                                        newScore,
                                        improvement: newScore - oldScore
                                    });
                                }

                                await prisma.matchScore.update({
                                    where: { id: existingMatch.id },
                                    data: {
                                        overallScore: matchResult.overallScore,
                                        motivationAlignment: matchResult.motivationAlignment,
                                        wageAlignment: matchResult.wageAlignment,
                                        commuteCompatibility: matchResult.commuteCompatibility,
                                        shiftCompatibility: matchResult.shiftCompatibility,
                                        certificationsBonus: matchResult.certificationsBonus,
                                        urgencyBonus: matchResult.urgencyBonus,
                                        distanceMiles: matchResult.distance,
                                        commuteOverLimit: matchResult.commuteOverLimit,
                                        strengths: matchResult.strengths,
                                        gaps: matchResult.gaps,
                                        recommendations: matchResult.recommendations,
                                        updatedAt: new Date(),
                                    }
                                });
                                result.updatedMatches++;
                            } else {
                                // Create new match
                                await prisma.matchScore.create({
                                    data: {
                                        candidateId: candidate.id,
                                        jobId: job.id,
                                        overallScore: matchResult.overallScore,
                                        motivationAlignment: matchResult.motivationAlignment,
                                        wageAlignment: matchResult.wageAlignment,
                                        commuteCompatibility: matchResult.commuteCompatibility,
                                        shiftCompatibility: matchResult.shiftCompatibility,
                                        certificationsBonus: matchResult.certificationsBonus,
                                        urgencyBonus: matchResult.urgencyBonus,
                                        distanceMiles: matchResult.distance,
                                        commuteOverLimit: matchResult.commuteOverLimit,
                                        strengths: matchResult.strengths,
                                        gaps: matchResult.gaps,
                                        recommendations: matchResult.recommendations,
                                    }
                                });
                                result.newMatches++;
                            }
                        }

                        processed++;

                        // Update progress every 50 processed matches
                        if (processed % 50 === 0) {
                            const progress = 20 + ((processed / totalCombinations) * 70);
                            progressCallback?.(progress, `Processed ${processed}/${totalCombinations} matches...`);
                        }

                    } catch (error) {
                        console.error(`Error processing match for candidate ${candidate.id} and job ${job.id}:`, error);
                        result.errors++;
                    }
                }
            }
        }

        result.totalProcessed = processed;
        result.averageScoreChange = scoreChanges.length > 0
            ? scoreChanges.reduce((a, b) => a + b, 0) / scoreChanges.length
            : 0;

        // Sort top improvements by improvement amount
        result.topScoreImprovements.sort((a, b) => b.improvement - a.improvement);
        result.topScoreImprovements = result.topScoreImprovements.slice(0, 10);

        // Clean up old/invalid matches if requested
        if (jobData.scope === 'all') {
            progressCallback?.(90, 'Cleaning up invalid matches...');
            const deletedCount = await cleanupInvalidMatches();
            result.deletedMatches = deletedCount;
        }

        result.processingTimeMs = Date.now() - startTime;
        progressCallback?.(100, `Completed: ${result.totalProcessed} matches processed`);

        return result;

    } catch (error) {
        console.error('Match recalculation job failed:', error);
        throw error;
    }
}

/**
 * Build where clauses based on job scope
 */
function buildScopeQueries(jobData: MatchRecalculationJobData) {
    let candidateWhere: any = {
        assessmentCompleted: true, // Only candidates who completed assessment
        qIntrinsic: { not: null },
    };

    let jobWhere: any = {
        status: 'active',
    };

    switch (jobData.scope) {
        case 'candidate':
            if (jobData.targetId) {
                candidateWhere.id = jobData.targetId;
            }
            break;

        case 'employer':
            if (jobData.targetId) {
                jobWhere.employerId = jobData.targetId;
            }
            break;

        case 'trade':
            if (jobData.trade) {
                candidateWhere.licenseType = jobData.trade;
                jobWhere.trade = jobData.trade;
            }
            break;

        case 'recent':
            const hoursBack = jobData.hoursBack || 24;
            const cutoffDate = new Date(Date.now() - (hoursBack * 60 * 60 * 1000));

            candidateWhere.OR = [
                { updatedAt: { gte: cutoffDate } },
                { assessmentCompletedAt: { gte: cutoffDate } }
            ];

            jobWhere.OR = [
                { updatedAt: { gte: cutoffDate } },
                { createdAt: { gte: cutoffDate } }
            ];
            break;

        case 'all':
        default:
            // No additional filters
            break;
    }

    return { candidateWhere, jobWhere };
}

/**
 * Calculate match score between candidate and job
 */
async function calculateCandidateJobMatch(candidate: any, job: any) {
    try {
        // Skip if candidate doesn't have quadrant scores
        if (!candidate.qIntrinsic || !job.employer.qIntrinsic) {
            return null;
        }

        // Build candidate match data
        const candidateData = {
            quadrants: {
                qIntrinsic: candidate.qIntrinsic,
                qGrowth: candidate.qGrowth,
                qStability: candidate.qStability,
                qSwitching: candidate.qSwitching,
            },
            expectedSalaryMin: candidate.expectedSalaryMin,
            expectedSalaryMax: candidate.expectedSalaryMax,
            latitude: candidate.latitude,
            longitude: candidate.longitude,
            maxCommuteMiles: candidate.maxCommuteMiles || 50,
            preferredShifts: candidate.preferredShifts || [],
            certifications: candidate.certifications || [],
            softSkills: candidate.softSkills || [],
            yearsExperience: candidate.yearsExperience,
            availabilityOTWeekend: candidate.availabilityOTWeekend,
        };

        // Build job match data
        const jobData = {
            quadrants: {
                qIntrinsic: job.employer.qIntrinsic,
                qGrowth: job.employer.qGrowth,
                qStability: job.employer.qStability,
                qSwitching: job.employer.qSwitching,
            },
            salaryMin: job.salaryMin,
            salaryMax: job.salaryMax,
            latitude: job.employer.latitude || job.latitude,
            longitude: job.employer.longitude || job.longitude,
            shiftPatterns: job.shiftPattern ? [job.shiftPattern] : [],
            requiredCertifications: job.requiredCertifications || [],
            urgencyLevel: job.urgencyLevel || 'medium',
            desiredSoftSkills: job.desiredSoftSkills || [],
            minYearsExperience: job.minYearsExperience,
            overtimeRequired: job.overtimeRequired,
            trade: job.trade,
        };

        // Get trade-specific weights
        const weights = await getTradeWeights(job.trade || 'default');

        // Calculate match score
        const matchResult = calculateMatchScore(candidateData, jobData, weights);

        return matchResult;

    } catch (error) {
        console.error('Error calculating match score:', error);
        return null;
    }
}

/**
 * Clean up invalid matches (candidates/jobs that no longer exist or are inactive)
 */
async function cleanupInvalidMatches(): Promise<number> {
    try {
        // Delete matches where candidate is deleted or inactive
        const deletedCandidateMatches = await prisma.matchScore.deleteMany({
            where: {
                OR: [
                    {
                        candidate: {
                            user: {
                                // Exclude matches for users who are not candidates
                                role: { not: 'candidate' }
                            }
                        }
                    },
                    {
                        candidate: {
                            assessmentCompleted: false
                        }
                    }
                ]
            }
        });

        // Delete matches where job is deleted or inactive
        const deletedJobMatches = await prisma.matchScore.deleteMany({
            where: {
                job: {
                    OR: [
                        { status: 'closed' },
                        { status: 'draft' }
                    ]
                }
            }
        });

        return deletedCandidateMatches.count + deletedJobMatches.count;

    } catch (error) {
        console.error('Error cleaning up invalid matches:', error);
        return 0;
    }
}

/**
 * Schedule automatic match recalculation
 * Should be called when:
 * - New candidate completes assessment
 * - New job is posted
 * - Candidate/employer profile is updated
 * - Trade weights are modified
 */
export async function scheduleMatchRecalculation(
    scope: MatchRecalculationJobData['scope'],
    targetId?: string,
    trade?: string
): Promise<string> {
    // Import job manager dynamically to avoid circular dependencies
    const { jobManager } = await import('./backgroundJobManager');

    const jobData: MatchRecalculationJobData = {
        scope,
        targetId,
        trade,
        batchSize: 200, // Larger batches for scheduled jobs
        forceRecalculate: false, // Only calculate missing matches
    };

    const jobId = jobManager.addJob('match-recalculation', jobData, 300); // 5 min estimate
    console.log(`🔄 Scheduled match recalculation job: ${jobId} (scope: ${scope})`);

    return jobId;
}
