import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ introductionId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        });

        if (user?.role !== 'recruiter') {
            return NextResponse.json({ error: 'Access denied. Recruiter role required.' }, { status: 403 });
        }

        const recruiter = await prisma.recruiter.findUnique({
            where: { userId: session.user.id }
        });

        if (!recruiter) {
            return NextResponse.json({ error: 'Recruiter profile not found' }, { status: 404 });
        }

        const { introductionId } = await params;

        // Get introduction with related data
        const introduction = await prisma.introduction.findFirst({
            where: {
                id: introductionId,
                recruiterId: recruiter.id
            },
            include: {
                candidate: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        title: true,
                        location: true,
                        licenseType: true,
                        licenseState: true
                    }
                },
                employer: {
                    select: {
                        id: true,
                        companyName: true,
                        location: true
                    }
                },
                job: {
                    select: {
                        id: true,
                        title: true,
                        salaryMin: true,
                        salaryMax: true
                    }
                }
            }
        });

        if (!introduction) {
            return NextResponse.json({ error: 'Introduction not found' }, { status: 404 });
        }

        // Format response
        const introductionData = {
            id: introduction.id,
            candidateId: introduction.candidateId,
            employerId: introduction.employerId,
            jobId: introduction.jobId,
            candidateName: `${introduction.candidate.firstName} ${introduction.candidate.lastName}`,
            candidateTitle: introduction.candidate.title,
            candidateLocation: introduction.candidate.location,
            candidateLicense: `${introduction.candidate.licenseType} - ${introduction.candidate.licenseState}`,
            companyName: introduction.employer.companyName,
            companyLocation: introduction.employer.location,
            jobTitle: introduction.job?.title,
            jobSalaryRange: introduction.job ? `$${introduction.job.salaryMin?.toLocaleString()}-$${introduction.job.salaryMax?.toLocaleString()}` : null,
            introducedAt: introduction.introducedAt.toISOString(),
            status: introduction.status,
            method: introduction.method,
            response: introduction.response,
            respondedAt: introduction.respondedAt?.toISOString()
        };

        return NextResponse.json({
            success: true,
            data: introductionData
        });

    } catch (error) {
        console.error('Error in GET /api/recruiters/introductions/[introductionId]:', error);
        return NextResponse.json({ error: 'Failed to fetch introduction details' }, { status: 500 });
    }
}
