import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { jobManager } from '@/lib/jobs/backgroundJobManager';

/**
 * POST /api/admin/batch-recalculate
 * Excel Macro Equivalent: "Recalculate All Matches" - Bulk recalculation with progress tracking
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            scope = 'all', // 'all', 'trade', 'recent', 'failed'
            trade = null,
            daysRecent = 7,
            batchSize = 100,
            forceRecalculate = false
        } = body;

        console.log(`🔄 Batch Recalculate started - Scope: ${scope}, Trade: ${trade || 'all'}`);

        // Build filters based on scope
        let candidateFilters: any = {};
        let jobFilters: any = { status: 'active' };
        let matchFilters: any = {};

        switch (scope) {
            case 'trade':
                if (!trade) {
                    return NextResponse.json({ error: 'Trade parameter required for trade scope' }, { status: 400 });
                }
                jobFilters.trade = trade;
                break;

            case 'recent':
                const recentDate = new Date();
                recentDate.setDate(recentDate.getDate() - daysRecent);
                candidateFilters.updatedAt = { gte: recentDate };
                jobFilters.updatedAt = { gte: recentDate };
                break;

            case 'failed':
                // Find matches with very low scores or errors
                matchFilters.overallScore = { lt: 30 };
                break;
        }

        // Get counts for estimation
        const [candidateCount, jobCount, existingMatchCount] = await Promise.all([
            executeWithRetry(async () => {
                return await prisma.candidate.count({ where: candidateFilters });
            }),
            executeWithRetry(async () => {
                return await prisma.job.count({ where: jobFilters });
            }),
            executeWithRetry(async () => {
                return await prisma.matchScore.count({
                    where: {
                        ...matchFilters,
                        job: jobFilters,
                        candidate: candidateFilters
                    }
                });
            })
        ]);

        const estimatedTotal = candidateCount * jobCount;
        const estimatedDuration = Math.ceil(estimatedTotal / 50); // ~50 matches per second

        console.log(`📊 Recalculation scope: ${candidateCount} candidates × ${jobCount} jobs = ${estimatedTotal} potential matches`);
        console.log(`📊 Existing matches: ${existingMatchCount}, Estimated duration: ${estimatedDuration}s`);

        // Create background job for the recalculation
        const jobId = jobManager.addJob('match-recalculation', {
            scope,
            trade,
            daysRecent,
            batchSize,
            forceRecalculate,
            candidateFilters,
            jobFilters,
            matchFilters,
            estimatedTotal,
            candidateCount,
            jobCount,
            existingMatchCount,
            userId: session.user.id
        }, estimatedDuration);

        // Start the actual recalculation process
        executeRecalculationJob(jobId);

        return NextResponse.json({
            success: true,
            message: `Batch recalculation started with scope: ${scope}`,
            jobId,
            estimation: {
                candidates: candidateCount,
                jobs: jobCount,
                totalMatches: estimatedTotal,
                existingMatches: existingMatchCount,
                estimatedDuration: `${Math.floor(estimatedDuration / 60)}m ${estimatedDuration % 60}s`
            }
        });

    } catch (error) {
        console.error('❌ Batch Recalculate failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to start batch recalculation',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

/**
 * Execute the recalculation job in background
 */
async function executeRecalculationJob(jobId: string) {
    const job = jobManager.getJob(jobId);
    if (!job) return;

    try {
        const {
            candidateFilters,
            jobFilters,
            batchSize,
            forceRecalculate,
            estimatedTotal
        } = job.data;

        jobManager.updateProgress(jobId, 5, 'Fetching candidates and jobs...');

        // Get all candidates and jobs
        const [candidates, jobs] = await Promise.all([
            executeWithRetry(async () => {
                return await prisma.candidate.findMany({
                    where: candidateFilters,
                    select: {
                        id: true,
                        qIntrinsic: true,
                        qGrowth: true,
                        qStability: true,
                        qSwitching: true,
                        expectedSalaryMin: true,
                        expectedSalaryMax: true,
                        latitude: true,
                        longitude: true,
                        maxCommuteMiles: true,
                        preferredShifts: true,
                        certifications: true,
                        softSkills: true,
                        yearsExperience: true,
                        availabilityOTWeekend: true
                    }
                });
            }),
            executeWithRetry(async () => {
                return await prisma.job.findMany({
                    where: jobFilters,
                    select: {
                        id: true,
                        employerId: true,
                        trade: true,
                        qIntrinsic: true,
                        qGrowth: true,
                        qStability: true,
                        qSwitching: true,
                        salaryMin: true,
                        salaryMax: true,
                        location: true,
                        shiftPatterns: true,
                        certifications: true,
                        urgencyLevel: true,
                        experienceLevel: true,
                        overtimeRequired: true
                    }
                });
            })
        ]);

        jobManager.updateProgress(jobId, 10, `Processing ${candidates.length} candidates × ${jobs.length} jobs...`);

        let processed = 0;
        let updated = 0;
        let created = 0;
        let skipped = 0;

        // Process in batches
        for (let i = 0; i < candidates.length; i += batchSize) {
            const candidateBatch = candidates.slice(i, i + batchSize);

            for (const candidate of candidateBatch) {
                for (const job of jobs) {
                    try {
                        // Check if match already exists
                        const existingMatch = await executeWithRetry(async () => {
                            return await prisma.matchScore.findUnique({
                                where: {
                                    candidateId_jobId: {
                                        candidateId: candidate.id,
                                        jobId: job.id
                                    }
                                }
                            });
                        });

                        if (existingMatch && !forceRecalculate) {
                            skipped++;
                            processed++;
                            continue;
                        }

                        // Calculate new match score (simplified - in real implementation, use full calculateMatchScore)
                        const matchScore = await calculateSimplifiedMatchScore(candidate, job);

                        if (existingMatch) {
                            // Update existing match
                            await executeWithRetry(async () => {
                                return await prisma.matchScore.update({
                                    where: { id: existingMatch.id },
                                    data: {
                                        overallScore: matchScore.overallScore,
                                        motivationAlignment: matchScore.motivationAlignment,
                                        wageAlignment: matchScore.wageAlignment,
                                        commuteCompatibility: matchScore.commuteCompatibility,
                                        shiftCompatibility: matchScore.shiftCompatibility,
                                        certificationsBonus: matchScore.certificationsBonus,
                                        urgencyBonus: matchScore.urgencyBonus,
                                        updatedAt: new Date()
                                    }
                                });
                            });
                            updated++;
                        } else {
                            // Create new match
                            await executeWithRetry(async () => {
                                return await prisma.matchScore.create({
                                    data: {
                                        candidateId: candidate.id,
                                        jobId: job.id,
                                        overallScore: matchScore.overallScore,
                                        motivationAlignment: matchScore.motivationAlignment,
                                        wageAlignment: matchScore.wageAlignment,
                                        commuteCompatibility: matchScore.commuteCompatibility,
                                        shiftCompatibility: matchScore.shiftCompatibility,
                                        certificationsBonus: matchScore.certificationsBonus,
                                        urgencyBonus: matchScore.urgencyBonus
                                    }
                                });
                            });
                            created++;
                        }

                        processed++;

                        // Update progress
                        if (processed % 50 === 0) {
                            const progress = 10 + ((processed / estimatedTotal) * 85);
                            jobManager.updateProgress(jobId, progress, `Processed ${processed}/${estimatedTotal} matches...`);
                        }

                    } catch (error) {
                        console.error(`Failed to process match ${candidate.id}-${job.id}:`, error);
                        processed++;
                    }
                }
            }
        }

        jobManager.updateProgress(jobId, 95, 'Finalizing results...');

        // Complete the job
        jobManager.completeJob(jobId, {
            processed,
            updated,
            created,
            skipped,
            totalCandidates: candidates.length,
            totalJobs: jobs.length,
            completedAt: new Date()
        });

    } catch (error) {
        jobManager.failJob(jobId, error instanceof Error ? error.message : 'Unknown error');
    }
}

/**
 * Simplified match score calculation for batch processing
 */
async function calculateSimplifiedMatchScore(candidate: any, job: any) {
    // Basic implementation - in production, use full calculateMatchScore function
    const motivationScore = calculateMotivationAlignment(candidate, job);
    const wageScore = calculateWageAlignment(candidate, job);
    const commuteScore = calculateCommuteAlignment(candidate, job);
    const shiftScore = calculateShiftAlignment(candidate, job);
    const certScore = calculateCertificationAlignment(candidate, job);
    const urgencyScore = calculateUrgencyAlignment(job);

    const overallScore = (
        (motivationScore * 0.45) +
        (wageScore * 0.20) +
        (commuteScore * 0.15) +
        (shiftScore * 0.10) +
        (certScore * 0.05) +
        (urgencyScore * 0.05)
    ) * 100;

    return {
        overallScore: Math.round(overallScore * 100) / 100,
        motivationAlignment: Math.round(motivationScore * 100 * 100) / 100,
        wageAlignment: Math.round(wageScore * 100 * 100) / 100,
        commuteCompatibility: Math.round(commuteScore * 100 * 100) / 100,
        shiftCompatibility: Math.round(shiftScore * 100 * 100) / 100,
        certificationsBonus: Math.round(certScore * 100 * 100) / 100,
        urgencyBonus: Math.round(urgencyScore * 100 * 100) / 100,
        distanceMiles: candidate.latitude && job.location ?
            null : null // Cannot calculate distance without job coordinates
    };
}

// Simplified scoring functions
function calculateMotivationAlignment(candidate: any, job: any): number {
    const cQuads = [candidate.qIntrinsic, candidate.qGrowth, candidate.qStability, candidate.qSwitching];
    const jQuads = [job.qIntrinsic, job.qGrowth, job.qStability, job.qSwitching];
    const diffs = cQuads.map((c, i) => Math.abs(c - jQuads[i]));
    const avgDiff = diffs.reduce((sum, diff) => sum + diff, 0) / 4;
    return Math.max(0, 1 - (avgDiff / 4));
}

function calculateWageAlignment(candidate: any, job: any): number {
    if (!candidate.expectedSalaryMin || !job.salaryMax) return 0.5;
    if (candidate.expectedSalaryMin <= job.salaryMax) return 1.0;
    const gap = candidate.expectedSalaryMin - job.salaryMax;
    return Math.max(0, 1 - (gap / job.salaryMax));
}

function calculateCommuteAlignment(candidate: any, job: any): number {
    if (!candidate.latitude || !job.location) return 0.5;
    // For now, use a simple location-based check since job doesn't have lat/lng
    if (candidate.location && job.location && candidate.location.toLowerCase().includes(job.location.toLowerCase())) {
        return 1.0;
    }
    return 0.3; // Assume different locations have lower compatibility
}

function calculateShiftAlignment(candidate: any, job: any): number {
    if (!candidate.preferredShifts || !job.shiftPatterns) return 0.5;
    const matches = candidate.preferredShifts.filter((shift: string) =>
        job.shiftPatterns.includes(shift)
    ).length;
    return matches / Math.max(candidate.preferredShifts.length, job.shiftPatterns.length);
}

function calculateCertificationAlignment(candidate: any, job: any): number {
    if (!job.certifications || (Array.isArray(job.certifications) && job.certifications.length === 0)) return 1.0;
    const jobCerts = Array.isArray(job.certifications) ? job.certifications : [];
    const candidateCerts = candidate.certifications || [];
    const matches = jobCerts.filter((cert: string) => 
        candidateCerts.includes(cert)
    ).length;
    return jobCerts.length > 0 ? matches / jobCerts.length : 1.0;
}

function calculateUrgencyAlignment(job: any): number {
    const urgencyMap: Record<string, number> = {
        'immediate': 1.0,
        '30days': 0.8,
        'pipeline': 0.5
    };
    return urgencyMap[job.urgencyLevel] || 0.5;
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3959; // Earth's radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
