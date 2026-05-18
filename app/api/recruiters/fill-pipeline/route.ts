import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/recruiters/fill-pipeline
 * Auto-populate recruiter pipeline with top matches for each employer
 * Matches Excel "Fill Recruiter Pipeline" macro functionality
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            minScore = 70, // Minimum match score threshold
            maxMatches = 3, // Maximum matches per employer (Excel uses top 3)
            trade = null, // Filter by specific trade
            overwriteExisting = false, // Whether to overwrite existing introductions
            excludeIntroduced = true, // Whether to exclude already introduced candidates
        } = body;

        const results = {
            employersProcessed: 0,
            introductionsCreated: 0,
            introductionsSkipped: 0,
            errors: [] as string[],
            summary: [] as any[],
        };

        // Get all active jobs with their employers
        const jobs = await prisma.job.findMany({
            where: {
                isActive: true,
                ...(trade && { trade }),
            },
            include: {
                employer: {
                    select: {
                        id: true,
                        companyName: true,
                        industry: true,
                    }
                },
                matchScores: {
                    where: {
                        overallScore: {
                            gte: minScore,
                        },
                        ...(excludeIntroduced && {
                            candidate: {
                                introductions: {
                                    none: {
                                        jobId: undefined, // Will be set per job
                                    }
                                }
                            }
                        }),
                    },
                    orderBy: {
                        overallScore: 'desc',
                    },
                    take: maxMatches,
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                licenseType: true,
                                contactReadiness: true,
                                introductions: excludeIntroduced ? {
                                    select: {
                                        jobId: true,
                                        status: true,
                                    }
                                } : false,
                            }
                        }
                    }
                },
                introductions: {
                    select: {
                        candidateId: true,
                        status: true,
                    }
                }
            },
            orderBy: [
                { employer: { companyName: 'asc' } },
                { title: 'asc' }
            ]
        });

        // Process each job
        for (const job of jobs) {
            try {
                const employerName = job.employer.companyName;
                const existingIntroductions = new Set(job.introductions.map(intro => intro.candidateId));

                let createdForJob = 0;
                let skippedForJob = 0;

                // Filter matches to exclude already introduced candidates if specified
                const availableMatches = job.matchScores.filter(match => {
                    if (excludeIntroduced && existingIntroductions.has(match.candidateId)) {
                        return false;
                    }
                    // Additional filter: exclude candidates with active introductions to this job
                    if (excludeIntroduced && match.candidate.introductions) {
                        const hasActiveIntroduction = match.candidate.introductions.some(
                            intro => intro.jobId === job.id && ['new', 'contacted', 'screening', 'interviewing'].includes(intro.status)
                        );
                        if (hasActiveIntroduction) {
                            return false;
                        }
                    }
                    return true;
                });

                // Create introductions for top matches
                for (const match of availableMatches) {
                    try {
                        // Check if introduction already exists
                        if (!overwriteExisting && existingIntroductions.has(match.candidateId)) {
                            skippedForJob++;
                            continue;
                        }

                        // Create introduction
                        await prisma.introduction.create({
                            data: {
                                candidateId: match.candidateId,
                                employerId: job.employerId,
                                jobId: job.id,
                                recruiterId: session.user.id, // Current user as recruiter
                                method: 'presented',
                                ownershipExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                                status: 'pending',
                                message: `Auto-generated introduction via Fill Pipeline automation. Match score: ${Number(match.overallScore).toFixed(1)}%`,
                            }
                        });

                        createdForJob++;
                        results.introductionsCreated++;

                    } catch (error) {
                        console.error(`Error creating introduction for candidate ${match.candidateId} to job ${job.id}:`, error);
                        results.errors.push(`Failed to create introduction for ${match.candidate.firstName} ${match.candidate.lastName} to ${employerName} - ${job.title}: ${error}`);
                    }
                }

                // Add to summary
                results.summary.push({
                    employer: employerName,
                    job: job.title,
                    trade: job.trade,
                    totalMatches: job.matchScores.length,
                    availableMatches: availableMatches.length,
                    introductionsCreated: createdForJob,
                    introductionsSkipped: skippedForJob,
                    topCandidates: availableMatches.slice(0, Math.min(3, availableMatches.length)).map(match => ({
                        name: `${match.candidate.firstName} ${match.candidate.lastName}`,
                        matchScore: Number(match.overallScore),
                        trade: match.candidate.licenseType,
                        readiness: match.candidate.contactReadiness,
                    }))
                });

                results.employersProcessed++;

            } catch (error) {
                console.error(`Error processing job ${job.id}:`, error);
                results.errors.push(`Failed to process job ${job.title} at ${job.employer.companyName}: ${error}`);
            }
        }

        // Calculate final statistics
        const stats = {
            totalEmployers: results.employersProcessed,
            totalJobs: jobs.length,
            totalIntroductions: results.introductionsCreated,
            averageIntroductionsPerEmployer: results.employersProcessed > 0
                ? (results.introductionsCreated / results.employersProcessed).toFixed(1)
                : 0,
            successRate: jobs.length > 0
                ? ((results.employersProcessed / jobs.length) * 100).toFixed(1) + '%'
                : '0%',
            parameters: {
                minScore,
                maxMatches,
                trade,
                overwriteExisting,
                excludeIntroduced,
            }
        };

        return NextResponse.json({
            success: true,
            message: `Pipeline filled successfully! Created ${results.introductionsCreated} introductions for ${results.employersProcessed} employers.`,
            stats,
            results,
        });

    } catch (error) {
        console.error('Error in fill pipeline automation:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    } finally {
        await prisma.$disconnect();
    }
}
