import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * PATCH /api/employers/introductions/[introductionId]
 * Update introduction status (accept/reject/contact) and add response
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
        const { status, response } = body;

        // Validate status
        const validStatuses = ['pending', 'accepted', 'rejected', 'contacted', 'offered'];
        if (!status || !validStatuses.includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status. Must be one of: ' + validStatuses.join(', ') },
                { status: 400 }
            );
        }

        // Verify user is an employer
        const employer = await prisma.employer.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!employer) {
            return NextResponse.json({ error: 'Employer profile not found' }, { status: 404 });
        }

        // Verify introduction belongs to this employer
        const introduction = await prisma.introduction.findFirst({
            where: {
                id: introductionId,
                employerId: employer.id
            }
        });

        if (!introduction) {
            return NextResponse.json(
                { error: 'Introduction not found or access denied' },
                { status: 404 }
            );
        }

        // Special handling for "offered" status - prepare job offer
        let offerDetails = null;
        if (status === 'offered') {
            // Verify introduction was previously accepted
            if (introduction.status !== 'accepted') {
                return NextResponse.json(
                    { error: 'Can only make offers to accepted introductions. Current status: ' + introduction.status },
                    { status: 400 }
                );
            }

            // Check if offer already exists
            const existingOffer = await prisma.introduction.findFirst({
                where: {
                    id: introduction.id,
                    status: 'offered'
                }
            });

            if (existingOffer) {
                return NextResponse.json(
                    { error: 'Job offer has already been made for this introduction' },
                    { status: 409 }
                );
            }

            // Get job details for offer
            const job = await prisma.job.findUnique({
                where: { id: introduction.jobId || '' },
                select: {
                    title: true,
                    salaryMin: true,
                    salaryMax: true,
                    location: true,
                    shiftPatterns: true,
                    additionalRequirements: true
                }
            });

            // Calculate offered salary (use midpoint or minimum)
            const offeredSalary = job?.salaryMin && job?.salaryMax
                ? Math.round((job.salaryMin.toNumber() + job.salaryMax.toNumber()) / 2)
                : job?.salaryMin?.toNumber() || 75000; // Default fallback

            offerDetails = {
                jobTitle: job?.title || 'Position',
                salary: offeredSalary,
                location: job?.location || 'Location TBD',
                shiftPatterns: job?.shiftPatterns || [],
                benefits: job?.additionalRequirements || [],
                startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
                offerExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 1 week to respond
            };

            // TODO: Send notification to candidate about job offer
            // This would integrate with the notification system
        }

        // Update introduction
        const updatedIntroduction = await prisma.introduction.update({
            where: { id: introductionId },
            data: {
                status,
                response: response || null,
                respondedAt: new Date()
            },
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
                recruiter: {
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
            }
        });

        // TODO: Send notification to recruiter about status change
        // This would integrate with the notification system

        return NextResponse.json({
            success: true,
            data: {
                id: updatedIntroduction.id,
                status: updatedIntroduction.status,
                response: updatedIntroduction.response,
                respondedAt: updatedIntroduction.respondedAt,
                candidate: {
                    id: updatedIntroduction.candidate.id,
                    name: updatedIntroduction.candidate.user.name,
                    email: updatedIntroduction.candidate.user.email
                },
                recruiter: updatedIntroduction.recruiter ? {
                    id: updatedIntroduction.recruiter.id,
                    name: updatedIntroduction.recruiter.user.name,
                    email: updatedIntroduction.recruiter.user.email
                } : null,
                job: updatedIntroduction.job,
                offer: offerDetails
            },
            message: status === 'offered'
                ? 'Job offer sent to candidate! They have 7 days to respond.'
                : 'Introduction status updated successfully.'
        });

    } catch (error: any) {
        console.error('Error updating introduction:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * GET /api/employers/introductions/[introductionId]
 * Get detailed information about a specific introduction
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

        // Verify user is an employer
        const employer = await prisma.employer.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!employer) {
            return NextResponse.json({ error: 'Employer profile not found' }, { status: 404 });
        }

        // Fetch detailed introduction
        const introduction = await prisma.introduction.findFirst({
            where: {
                id: introductionId,
                employerId: employer.id
            },
            include: {
                candidate: {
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
                                fileSize: true
                            }
                        }
                    }
                },
                recruiter: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true
                            }
                        }
                    }
                },
                job: true
            }
        });

        if (!introduction) {
            return NextResponse.json(
                { error: 'Introduction not found or access denied' },
                { status: 404 }
            );
        }

        // Get match score if job is specified
        let matchScore = null;
        if (introduction.jobId) {
            const matchScoreRecord = await prisma.matchScore.findFirst({
                where: {
                    candidateId: introduction.candidateId,
                    jobId: introduction.jobId
                },
                select: { overallScore: true }
            });
            matchScore = matchScoreRecord?.overallScore;
        }

        return NextResponse.json({
            success: true,
            data: {
                ...introduction,
                matchScore,
                candidate: {
                    ...introduction.candidate,
                    name: introduction.candidate.user.name,
                    email: introduction.candidate.user.email,
                    joinedAt: introduction.candidate.user.createdAt
                },
                recruiter: introduction.recruiter ? {
                    ...introduction.recruiter,
                    name: introduction.recruiter.user.name,
                    email: introduction.recruiter.user.email
                } : null
            }
        });

    } catch (error: any) {
        console.error('Error fetching introduction details:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
