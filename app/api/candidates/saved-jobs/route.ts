import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/candidates/saved-jobs
 * Get all saved/bookmarked jobs for the authenticated candidate
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Fetch saved jobs
        const savedJobs = await prisma.savedJob.findMany({
            where: {
                candidateId: candidate.id
            },
            include: {
                job: {
                    include: {
                        employer: {
                            select: {
                                companyName: true,
                                location: true,
                                city: true,
                                industry: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Format response
        const formattedJobs = savedJobs.map(saved => ({
            id: saved.id,
            savedAt: saved.createdAt,
            notes: saved.notes,
            job: {
                id: saved.job.id,
                title: saved.job.title,
                trade: saved.job.trade,
                location: saved.job.location,
                description: saved.job.description,
                salaryMin: saved.job.salaryMin ? Number(saved.job.salaryMin) : null,
                salaryMax: saved.job.salaryMax ? Number(saved.job.salaryMax) : null,
                payType: saved.job.payType,
                workSchedule: saved.job.workSchedule,
                status: saved.job.status,
                postedAt: saved.job.postedAt,
                employer: {
                    companyName: saved.job.employer.companyName,
                    location: saved.job.employer.location || saved.job.employer.city,
                    industry: saved.job.employer.industry
                }
            }
        }));

        return NextResponse.json({
            success: true,
            data: formattedJobs,
            total: formattedJobs.length
        });

    } catch (error) {
        console.error('Error fetching saved jobs:', error);
        return NextResponse.json(
            { error: 'Failed to fetch saved jobs' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/candidates/saved-jobs
 * Save/bookmark a job
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        const { jobId, notes } = await request.json();

        if (!jobId) {
            return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
        }

        // Check if job exists
        const job = await prisma.job.findUnique({
            where: { id: jobId }
        });

        if (!job) {
            return NextResponse.json({ error: 'Job not found' }, { status: 404 });
        }

        // Check if already saved
        const existing = await prisma.savedJob.findUnique({
            where: {
                candidateId_jobId: {
                    candidateId: candidate.id,
                    jobId: jobId
                }
            }
        });

        if (existing) {
            return NextResponse.json({
                success: false,
                message: 'Job already saved'
            }, { status: 409 });
        }

        // Save the job
        const savedJob = await prisma.savedJob.create({
            data: {
                candidateId: candidate.id,
                jobId: jobId,
                notes: notes || null
            },
            include: {
                job: {
                    include: {
                        employer: {
                            select: {
                                companyName: true
                            }
                        }
                    }
                }
            }
        });

        return NextResponse.json({
            success: true,
            message: 'Job saved successfully',
            data: {
                id: savedJob.id,
                jobTitle: savedJob.job.title,
                companyName: savedJob.job.employer.companyName
            }
        });

    } catch (error) {
        console.error('Error saving job:', error);
        return NextResponse.json(
            { error: 'Failed to save job' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/candidates/saved-jobs
 * Remove a saved job
 */
export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        const { jobId } = await request.json();

        if (!jobId) {
            return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
        }

        // Delete the saved job
        await prisma.savedJob.deleteMany({
            where: {
                candidateId: candidate.id,
                jobId: jobId
            }
        });

        return NextResponse.json({
            success: true,
            message: 'Job removed from saved list'
        });

    } catch (error) {
        console.error('Error removing saved job:', error);
        return NextResponse.json(
            { error: 'Failed to remove saved job' },
            { status: 500 }
        );
    }
}
