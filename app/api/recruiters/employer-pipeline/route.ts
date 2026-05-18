import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/recruiters/employer-pipeline
 * Get employer-centric pipeline view showing each employer with their top matches
 * Matches Excel vision: "Employer #1 → Top 3 Candidates, Employer #2 → Top 3 Candidates"
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '5'); // Top N matches per employer
        const minScore = parseFloat(searchParams.get('minScore') || '70'); // Minimum match score
        const trade = searchParams.get('trade'); // Filter by trade
        const status = searchParams.get('status'); // Filter by introduction status

        // Get all published jobs with their employers
        const jobs = await prisma.job.findMany({
            where: {
                status: 'published', // Changed from 'active' to 'published'
                ...(trade && { trade }),
            },
            include: {
                employer: {
                    select: {
                        id: true,
                        companyName: true,
                        industry: true,
                        city: true,
                        completeAddress: true,
                    }
                },
                matchScores: {
                    where: {
                        overallScore: {
                            gte: minScore,
                        },
                    },
                    orderBy: {
                        overallScore: 'desc',
                    },
                    take: limit,
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                licenseType: true,
                                yearsExperience: true,
                                location: true,
                                expectedSalaryMin: true,
                                expectedSalaryMax: true,
                                contactReadiness: true,
                            }
                        }
                    }
                },
                introductions: {
                    where: {
                        ...(status && { status }),
                    },
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                            }
                        }
                    }
                }
            },
            orderBy: [
                { employer: { companyName: 'asc' } },
                { title: 'asc' }
            ]
        });

        // Transform data into employer-centric format
        const employerPipeline = jobs.reduce((acc, job) => {
            const employerId = job.employer.id;

            if (!acc[employerId]) {
                acc[employerId] = {
                    employer: job.employer,
                    jobs: [],
                    totalTopMatches: 0,
                    totalIntroductions: 0,
                    introductionsByStatus: {},
                };
            }

            // Count introductions by status
            const introductionsByStatus = job.introductions.reduce((statusAcc, intro) => {
                statusAcc[intro.status] = (statusAcc[intro.status] || 0) + 1;
                return statusAcc;
            }, {} as Record<string, number>);

            // Get introduced candidate IDs for this job
            const introducedCandidateIds = new Set(job.introductions.map(intro => intro.candidateId));

            acc[employerId].jobs.push({
                id: job.id,
                title: job.title,
                trade: job.trade,
                salaryMin: job.salaryMin,
                salaryMax: job.salaryMax,
                hiringUrgency: job.hiringUrgency,
                topMatches: job.matchScores.map(match => ({
                    candidate: match.candidate,
                    matchScore: Number(match.overallScore),
                    distanceMiles: match.distanceMiles,
                    commuteOverLimit: match.commuteOverLimit,
                    isIntroduced: introducedCandidateIds.has(match.candidateId),
                    motivationAlignment: Number(match.motivationAlignment),
                    wageAlignment: Number(match.wageAlignment),
                    commuteCompatibility: Number(match.commuteCompatibility),
                    shiftCompatibility: Number(match.shiftCompatibility),
                    certificationsBonus: Number(match.certificationsBonus),
                    urgencyBonus: Number(match.urgencyBonus),
                    strengths: match.strengths,
                    gaps: match.gaps,
                    recommendations: match.recommendations,
                    createdAt: match.createdAt,
                })),
                introductionsByStatus,
                totalIntroductions: job.introductions.length,
            });

            acc[employerId].totalTopMatches += job.matchScores.length;
            acc[employerId].totalIntroductions += job.introductions.length;

            // Aggregate introduction statuses
            Object.entries(introductionsByStatus).forEach(([status, count]) => {
                acc[employerId].introductionsByStatus[status] =
                    (acc[employerId].introductionsByStatus[status] || 0) + count;
            });

            return acc;
        }, {} as Record<string, any>);

        // Convert to array and sort by company name
        const pipelineArray = Object.values(employerPipeline).sort((a: any, b: any) =>
            a.employer.companyName.localeCompare(b.employer.companyName)
        );

        // Calculate summary statistics
        const summary = {
            totalEmployers: pipelineArray.length,
            totalJobs: jobs.length,
            totalTopMatches: pipelineArray.reduce((sum: number, emp: any) => sum + emp.totalTopMatches, 0),
            totalIntroductions: pipelineArray.reduce((sum: number, emp: any) => sum + emp.totalIntroductions, 0),
            averageMatchesPerEmployer: pipelineArray.length > 0
                ? (pipelineArray.reduce((sum: number, emp: any) => sum + emp.totalTopMatches, 0) / pipelineArray.length).toFixed(1)
                : 0,
            filters: {
                limit,
                minScore,
                trade,
                status,
            }
        };

        return NextResponse.json({
            success: true,
            data: pipelineArray,
            summary,
        });

    } catch (error) {
        console.error('Error fetching employer pipeline:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    } finally {
        await prisma.$disconnect();
    }
}
