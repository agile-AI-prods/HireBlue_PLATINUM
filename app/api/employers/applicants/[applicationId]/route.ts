import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * PATCH /api/employers/applicants/[applicationId]
 * Update application status (approve/reject)
 */
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ applicationId: string }> }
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

        const { applicationId } = await params;
        const body = await request.json();
        const { status } = body;

        // Validate status
        if (!['approved', 'rejected', 'pending'].includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status. Must be approved, rejected, or pending.' },
                { status: 400 }
            );
        }

        // Verify the application belongs to this employer
        const application = await prisma.application.findFirst({
            where: {
                id: applicationId,
                job: {
                    employerId: employer.id
                }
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
                    select: { title: true }
                }
            }
        });

        if (!application) {
            return NextResponse.json(
                { error: 'Application not found or access denied' },
                { status: 404 }
            );
        }

        // Update application status
        const updatedApplication = await prisma.application.update({
            where: { id: applicationId },
            data: {
                status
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
                    select: { title: true }
                }
            }
        });

        // TODO: Send notification email to candidate about status update
        // This could be implemented later with email service

        return NextResponse.json({
            success: true,
            application: {
                id: updatedApplication.id,
                status: updatedApplication.status,
                candidate: {
                    name: updatedApplication.candidate.user.name,
                    email: updatedApplication.candidate.user.email
                },
                job: {
                    title: updatedApplication.job.title
                }
            }
        });

    } catch (error: any) {
        console.error('Error updating application status:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
