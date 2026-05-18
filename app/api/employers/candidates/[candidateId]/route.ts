import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/employers/candidates/[candidateId]
 * Get detailed candidate information for employers
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ candidateId: string }> }
) {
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

        const { candidateId } = await params;

        // Verify the candidate has applied to this employer's jobs
        const hasApplied = await prisma.application.findFirst({
            where: {
                candidateId: candidateId,
                job: {
                    employerId: employer.id
                }
            }
        });

        if (!hasApplied) {
            return NextResponse.json(
                { error: 'Candidate has not applied to your jobs' },
                { status: 403 }
            );
        }

        // Fetch detailed candidate information
        const candidate = await prisma.candidate.findUnique({
            where: { id: candidateId },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                        createdAt: true
                    }
                },
                documents: {
                    select: {
                        id: true,
                        fileName: true,
                        documentType: true,
                        fileUrl: true,
                        fileSize: true,
                        candidateId: true
                    }
                }
            }
        });

        if (!candidate) {
            return NextResponse.json(
                { error: 'Candidate not found' },
                { status: 404 }
            );
        }

        // Get applications to this employer's jobs
        const applications = await prisma.application.findMany({
            where: {
                candidateId: candidateId,
                job: {
                    employerId: employer.id
                }
            },
            include: {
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

        // Calculate match scores for employer's jobs
        const matchScores = await prisma.matchScore.findMany({
            where: {
                candidateId: candidateId,
                job: {
                    employerId: employer.id
                }
            },
            include: {
                job: {
                    select: {
                        id: true,
                        title: true
                    }
                }
            }
        });

        // Format the response
        const formattedCandidate = {
            id: candidate.id,
            name: candidate.user.name,
            email: candidate.user.email,
            joinedAt: candidate.user.createdAt,

            // Basic Information
            licenseType: candidate.licenseType,
            experienceYears: candidate.yearsExperience || 0,
            location: candidate.location,
            zipCode: candidate.zipCode,
            phone: candidate.phone,

            // Employment Preferences
            desiredSalaryMin: candidate.expectedSalaryMin,
            desiredSalaryMax: candidate.expectedSalaryMax,
            availabilityDate: candidate.availabilityStartDate,
            willingToRelocate: false, // Field doesn't exist in schema
            maxCommuteMiles: candidate.maxCommuteMiles,
            preferredShifts: candidate.preferredShifts,
            availabilityOTWeekend: candidate.availabilityOTWeekend,

            // Skills & Certifications
            certifications: candidate.certifications,
            softSkills: candidate.softSkills,
            // technicalSkills field doesn't exist in schema

            // Quadrant Assessment
            qIntrinsic: candidate.qIntrinsic,
            qGrowth: candidate.qGrowth,
            qStability: candidate.qStability,
            qSwitching: candidate.qSwitching,
            assessmentCompleted: candidate.assessmentCompleted,
            assessmentCompletedAt: candidate.assessmentCompletedAt,

            // Documents
            documents: candidate.documents,

            // Applications to this employer
            applications: applications.map(app => ({
                id: app.id,
                status: app.status === 'applied' ? 'pending' : app.status,
                appliedAt: app.appliedAt,
                job: {
                    id: app.job.id,
                    title: app.job.title,
                    location: app.job.location,
                    salaryMin: app.job.salaryMin ? parseFloat(app.job.salaryMin.toString()) : undefined,
                    salaryMax: app.job.salaryMax ? parseFloat(app.job.salaryMax.toString()) : undefined,
                    payType: app.job.payType
                }
            })),

            // Match Scores
            matchScores: matchScores.map(match => ({
                jobId: match.jobId,
                jobTitle: match.job.title,
                overallScore: match.overallScore,
                motivationAlignment: match.motivationAlignment,
                wageAlignment: match.wageAlignment,
                commuteCompatibility: match.commuteCompatibility,
                shiftCompatibility: match.shiftCompatibility,
                certificationsBonus: match.certificationsBonus,
                urgencyBonus: match.urgencyBonus,
                calculatedAt: match.updatedAt
            }))
        };

        return NextResponse.json({
            candidate: formattedCandidate
        });

    } catch (error: any) {
        console.error('Error fetching candidate details:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
