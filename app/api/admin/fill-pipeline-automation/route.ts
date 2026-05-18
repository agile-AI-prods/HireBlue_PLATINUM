import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * POST /api/admin/fill-pipeline-automation
 * Excel Macro Equivalent: "Fill Pipeline" - Auto-populate top 3-5 matches per employer
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || (session.user.role !== 'admin' && session.user.role !== 'recruiter')) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            minScore = 70,
            maxMatchesPerEmployer = 5,
            onlyActiveJobs = true,
            replaceExisting = false,
            dryRun = false
        } = body;

        console.log(`🔄 Fill Pipeline Automation started - Min Score: ${minScore}%, Max per Employer: ${maxMatchesPerEmployer}`);

        const results = {
            employersProcessed: 0,
            introductionsCreated: 0,
            introductionsSkipped: 0,
            errors: [] as string[],
            summary: {} as Record<string, any>
        };

        // Get all active employers with jobs
        const employers = await executeWithRetry(async () => {
            return await prisma.employer.findMany({
                where: {
                    jobs: {
                        some: onlyActiveJobs ? { status: 'active' } : {}
                    }
                },
                include: {
                    jobs: {
                        where: onlyActiveJobs ? { status: 'active' } : {},
                        include: {
                            matchScores: {
                                where: {
                                    overallScore: { gte: minScore }
                                },
                                orderBy: { overallScore: 'desc' },
                                take: maxMatchesPerEmployer * 2, // Get extra in case some already exist
                                include: {
                                    candidate: {
                                        select: {
                                            id: true,
                                            user: { select: { name: true, email: true } }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            });
        });

        console.log(`📊 Found ${employers.length} employers with active jobs`);

        // Process each employer
        for (const employer of employers) {
            try {
                results.employersProcessed++;
                let createdForEmployer = 0;
                let skippedForEmployer = 0;

                // Get top matches across all their jobs
                const allMatches = employer.jobs.flatMap(job =>
                    job.matchScores.map(match => ({
                        ...match,
                        jobId: job.id,
                        jobTitle: job.title
                    }))
                );

                // Sort by score and remove duplicates (same candidate)
                const uniqueMatches = allMatches
                    .sort((a, b) => parseFloat(b.overallScore.toString()) - parseFloat(a.overallScore.toString()))
                    .filter((match, index, arr) =>
                        arr.findIndex(m => m.candidateId === match.candidateId) === index
                    )
                    .slice(0, maxMatchesPerEmployer);

                console.log(`👥 Employer ${employer.companyName}: ${uniqueMatches.length} top matches found`);

                // Create introductions for top matches
                for (const match of uniqueMatches) {
                    try {
                        // Check if introduction already exists
                        const existingIntro = await executeWithRetry(async () => {
                            return await prisma.introduction.findFirst({
                                where: {
                                    employerId: employer.id,
                                    candidateId: match.candidateId,
                                    jobId: match.jobId
                                }
                            });
                        });

                        if (existingIntro && !replaceExisting) {
                            skippedForEmployer++;
                            continue;
                        }

                        if (!dryRun) {
                            if (existingIntro && replaceExisting) {
                                // Update existing introduction
                                await executeWithRetry(async () => {
                                    return await prisma.introduction.update({
                                        where: { id: existingIntro.id },
                                        data: {
                                            status: 'pending',
                                            method: 'automated',
                                            message: `Auto-generated top match (${parseFloat(match.overallScore.toString()).toFixed(1)}% compatibility)`,
                                            introducedAt: new Date(),
                                            ownershipExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                                        }
                                    });
                                });
                            } else {
                                // Create new introduction
                                await executeWithRetry(async () => {
                                    return await prisma.introduction.create({
                                        data: {
                                            employerId: employer.id,
                                            candidateId: match.candidateId,
                                            jobId: match.jobId,
                                            recruiterId: session.user.id,
                                            status: 'pending',
                                            method: 'automated',
                                            message: `Auto-generated top match (${parseFloat(match.overallScore.toString()).toFixed(1)}% compatibility)`,
                                            ownershipExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                                        }
                                    });
                                });
                            }
                        }

                        createdForEmployer++;
                        results.introductionsCreated++;

                    } catch (error) {
                        console.error(`Failed to create introduction for ${match.candidateId}:`, error);
                        results.errors.push(`Failed to create introduction: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                }

                results.summary[employer.companyName] = {
                    employerId: employer.id,
                    topMatches: uniqueMatches.length,
                    introductionsCreated: createdForEmployer,
                    introductionsSkipped: skippedForEmployer,
                    averageScore: uniqueMatches.length > 0
                        ? (uniqueMatches.reduce((sum, m) => sum + parseFloat(m.overallScore.toString()), 0) / uniqueMatches.length).toFixed(1)
                        : 0
                };

                results.introductionsSkipped += skippedForEmployer;

            } catch (error) {
                console.error(`Failed to process employer ${employer.companyName}:`, error);
                results.errors.push(`Failed to process employer ${employer.companyName}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        const message = dryRun
            ? `Dry run complete: Would create ${results.introductionsCreated} introductions for ${results.employersProcessed} employers`
            : `Fill Pipeline complete: Created ${results.introductionsCreated} introductions, skipped ${results.introductionsSkipped}`;

        console.log(`✅ ${message}`);

        return NextResponse.json({
            success: true,
            message,
            dryRun,
            results
        });

    } catch (error) {
        console.error('❌ Fill Pipeline Automation failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to run fill pipeline automation',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
