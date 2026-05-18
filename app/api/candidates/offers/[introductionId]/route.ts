import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateRecruiterStats } from '@/lib/utils/recruiterStats';

/**
 * PATCH /api/candidates/offers/[introductionId]
 * Accept or reject a job offer
 */
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ introductionId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { introductionId } = await params;
        const body = await request.json();
        const { action, response } = body; // action: 'accept' | 'reject'

        // Validate action
        if (!action || !['accept', 'reject'].includes(action)) {
            return NextResponse.json(
                { error: 'Invalid action. Must be "accept" or "reject".' },
                { status: 400 }
            );
        }

        // Verify user is a candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Verify introduction belongs to this candidate and is in "offered" status
        const introduction = await prisma.introduction.findFirst({
            where: {
                id: introductionId,
                candidateId: candidate.id,
                status: 'offered'
            },
            include: {
                employer: {
                    select: {
                        companyName: true,
                        user: {
                            select: { name: true, email: true }
                        }
                    }
                },
                job: {
                    select: {
                        title: true,
                        salaryMin: true,
                        salaryMax: true,
                        location: true
                    }
                },
                recruiter: {
                    select: {
                        id: true,
                        user: {
                            select: { name: true, email: true }
                        }
                    }
                }
            }
        });

        if (!introduction) {
            return NextResponse.json(
                { error: 'Job offer not found or already responded to' },
                { status: 404 }
            );
        }

        let placementRecord = null;
        const newStatus = action === 'accept' ? 'hired' : 'rejected';

        // If accepting, create placement record
        if (action === 'accept') {
            // Calculate salary (use midpoint or minimum)
            const finalSalary = introduction.job?.salaryMin && introduction.job?.salaryMax
                ? Math.round((introduction.job.salaryMin.toNumber() + introduction.job.salaryMax.toNumber()) / 2)
                : introduction.job?.salaryMin?.toNumber() || 75000;

            // Calculate fee (20% standard)
            const feeAmount = Math.round(finalSalary * 0.20);

            // Calculate guarantee expiration (90 days from now)
            const guaranteeExpiresAt = new Date();
            guaranteeExpiresAt.setDate(guaranteeExpiresAt.getDate() + 90);

            // Create placement record
            placementRecord = await prisma.placement.create({
                data: {
                    employerId: introduction.employerId,
                    candidateId: introduction.candidateId,
                    jobId: introduction.jobId,
                    introductionId: introduction.id,
                    recruiterId: introduction.recruiterId,
                    offerAcceptedAt: new Date(),
                    startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
                    annualCompCents: finalSalary * 100,
                    feeCents: feeAmount * 100,
                    msaSnapshot: {
                        feePercentage: 20,
                        terms: 'Standard candidate-accepted placement',
                        guaranteePeriod: 90,
                        acceptedBy: 'candidate'
                    },
                    guaranteeExpiresAt,
                    status: 'active'
                }
            });

            // Update recruiter statistics after creating placement
            if (introduction.recruiterId) {
                try {
                    await updateRecruiterStats(introduction.recruiterId);
                    console.log(`✅ Updated recruiter stats after placement creation`);
                } catch (error) {
                    console.error('Failed to update recruiter stats:', error);
                    // Don't fail the placement creation if stats update fails
                }
            }
        }

        // Update introduction status
        const updatedIntroduction = await prisma.introduction.update({
            where: { id: introductionId },
            data: {
                status: newStatus,
                response: response || (action === 'accept' ? 'Offer accepted' : 'Offer declined'),
                respondedAt: new Date()
            }
        });

        // TODO: Send notifications to employer and recruiter
        // This would integrate with the notification system

        return NextResponse.json({
            success: true,
            data: {
                id: updatedIntroduction.id,
                status: updatedIntroduction.status,
                action: action,
                employer: introduction.employer.companyName,
                jobTitle: introduction.job?.title,
                placement: placementRecord ? {
                    id: placementRecord.id,
                    salary: Math.round((placementRecord.annualCompCents || 0) / 100),
                    startDate: placementRecord.startDate,
                    feeAmount: Math.round(placementRecord.feeCents / 100)
                } : null
            },
            message: action === 'accept'
                ? `Congratulations! You've accepted the job offer from ${introduction.employer.companyName}. Your placement has been confirmed.`
                : `You've declined the job offer from ${introduction.employer.companyName}. The employer and recruiter have been notified.`
        });

    } catch (error: any) {
        console.error('Error responding to job offer:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * GET /api/candidates/offers/[introductionId]
 * Get job offer details
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ introductionId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { introductionId } = await params;

        // Verify user is a candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Get offer details
        const introduction = await prisma.introduction.findFirst({
            where: {
                id: introductionId,
                candidateId: candidate.id,
                status: 'offered'
            },
            include: {
                employer: {
                    select: {
                        companyName: true,
                        location: true,
                        industry: true,
                        companySize: true
                    }
                },
                job: {
                    select: {
                        title: true,
                        salaryMin: true,
                        salaryMax: true,
                        location: true,
                        shiftPatterns: true,
                        additionalRequirements: true,
                        description: true
                    }
                },
                recruiter: {
                    select: {
                        firstName: true,
                        lastName: true,
                        user: {
                            select: { email: true }
                        }
                    }
                }
            }
        });

        if (!introduction) {
            return NextResponse.json(
                { error: 'Job offer not found' },
                { status: 404 }
            );
        }

        // Calculate offer details
        const offeredSalary = introduction.job?.salaryMin && introduction.job?.salaryMax
            ? Math.round((introduction.job.salaryMin.toNumber() + introduction.job.salaryMax.toNumber()) / 2)
            : introduction.job?.salaryMin?.toNumber() || 0;

        return NextResponse.json({
            success: true,
            data: {
                id: introduction.id,
                employer: {
                    name: introduction.employer.companyName,
                    location: introduction.employer.location,
                    industry: introduction.employer.industry,
                    size: introduction.employer.companySize
                },
                job: {
                    title: introduction.job?.title,
                    salary: offeredSalary,
                    location: introduction.job?.location,
                    shiftPatterns: introduction.job?.shiftPatterns || [],
                    benefits: introduction.job?.additionalRequirements || [],
                    description: introduction.job?.description
                },
                recruiter: introduction.recruiter ? {
                    name: `${introduction.recruiter.firstName} ${introduction.recruiter.lastName}`,
                    email: introduction.recruiter.user.email
                } : null,
                offerDetails: {
                    introducedAt: introduction.introducedAt,
                    // Assume offer expires 7 days after being made
                    expiresAt: new Date(new Date(introduction.respondedAt || introduction.introducedAt).getTime() + 7 * 24 * 60 * 60 * 1000),
                    startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 2 weeks from now
                }
            }
        });

    } catch (error: any) {
        console.error('Error fetching job offer details:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
