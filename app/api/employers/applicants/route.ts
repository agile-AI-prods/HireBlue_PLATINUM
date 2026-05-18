import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/employers/applicants
 * Get all applicants for the employer's jobs
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Verify user is an employer
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        });

        if (user?.role !== 'employer') {
            return NextResponse.json(
                { error: 'Access denied. Employer role required.' },
                { status: 403 }
            );
        }

        // Get employer
        const employer = await prisma.employer.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!employer) {
            return NextResponse.json(
                { error: 'Employer profile not found' },
                { status: 404 }
            );
        }

        // Get URL parameters for filtering
        const url = new URL(request.url);
        const jobId = url.searchParams.get('jobId');
        const status = url.searchParams.get('status'); // 'pending', 'approved', 'rejected'

        // Build where clause
        const whereClause: any = {
            job: {
                employerId: employer.id
            }
        };

        if (jobId) {
            whereClause.jobId = jobId;
        }

        if (status && status !== 'all') {
            whereClause.status = status;
        }

        // Fetch applications with candidate and job details
        const applications = await prisma.application.findMany({
            where: whereClause,
            include: {
                candidate: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true
                            }
                        }
                    }
                },
                job: {
                    select: {
                        id: true,
                        title: true,
                        location: true,
                        salaryMin: true,
                        salaryMax: true,
                        payType: true
                    }
                }
            },
            orderBy: {
                appliedAt: 'desc'
            }
        });

        // Get match scores for these applications
        const matchScores = await prisma.matchScore.findMany({
            where: {
                candidateId: {
                    in: applications.map(app => app.candidateId)
                },
                jobId: {
                    in: applications.map(app => app.jobId)
                }
            }
        });

        // Create a map for quick lookup
        const matchScoreMap = new Map(
            matchScores.map(score => [`${score.candidateId}-${score.jobId}`, score.overallScore])
        );

        // Format the response
        const formattedApplications = applications.map(app => {
            const matchScoreKey = `${app.candidateId}-${app.jobId}`;
            const matchScore = matchScoreMap.get(matchScoreKey);

            return {
                id: app.id,
                // Map 'applied' status to 'pending' for UI consistency
                status: app.status === 'applied' ? 'pending' : app.status,
                appliedAt: app.appliedAt,
                matchScore: matchScore ? Math.round(Number(matchScore)) : undefined,
                candidate: {
                    id: app.candidate.id,
                    name: app.candidate.user.name,
                    email: app.candidate.user.email,
                    licenseType: app.candidate.licenseType,
                    experienceYears: app.candidate.yearsExperience || 0,
                    location: app.candidate.location,
                    desiredSalaryMin: app.candidate.expectedSalaryMin,
                    desiredSalaryMax: app.candidate.expectedSalaryMax,
                    availabilityDate: app.candidate.availabilityStartDate,
                    willingToRelocate: false, // Field doesn't exist in schema
                    // Quadrant scores for matching
                    qIntrinsic: app.candidate.qIntrinsic,
                    qGrowth: app.candidate.qGrowth,
                    qStability: app.candidate.qStability,
                    qSwitching: app.candidate.qSwitching,
                    assessmentCompleted: app.candidate.assessmentCompleted
                },
                job: {
                    id: app.job.id,
                    title: app.job.title,
                    location: app.job.location,
                    // Convert string salary values to numbers
                    salaryMin: app.job.salaryMin ? parseFloat(app.job.salaryMin.toString()) : undefined,
                    salaryMax: app.job.salaryMax ? parseFloat(app.job.salaryMax.toString()) : undefined,
                    payType: app.job.payType
                }
            };
        });

        // Get summary statistics
        const totalApplications = applications.length;
        const approvedCount = applications.filter(app => app.status === 'approved').length;
        const rejectedCount = applications.filter(app => app.status === 'rejected').length;
        // Map 'applied' status to 'pending' for UI consistency
        const pendingCount = applications.filter(app => app.status === 'pending' || app.status === 'applied').length;

        return NextResponse.json({
            applications: formattedApplications,
            summary: {
                total: totalApplications,
                approved: approvedCount,
                rejected: rejectedCount,
                pending: pendingCount
            }
        });

    } catch (error: any) {
        console.error('Error fetching employer applicants:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
