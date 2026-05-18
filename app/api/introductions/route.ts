import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/introductions
 * Create an introduction request between candidate and employer
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { candidateId, jobId, employerId, message, method } = body;

        // Validate required fields
        if (!candidateId || !jobId || !employerId) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Check if introduction already exists
        const existingIntro = await prisma.introduction.findFirst({
            where: {
                candidateId,
                jobId,
                employerId,
            },
        });

        if (existingIntro) {
            return NextResponse.json(
                { error: 'Introduction already exists' },
                { status: 400 }
            );
        }

        // Get recruiter info if session user is a recruiter
        let recruiterId = null;
        if (session.user.role === 'recruiter') {
            const recruiter = await prisma.recruiter.findUnique({
                where: { userId: session.user.id },
                select: { id: true },
            });
            recruiterId = recruiter?.id || null;
        }

        // Create the introduction
        const introduction = await prisma.introduction.create({
            data: {
                candidateId,
                jobId,
                employerId,
                recruiterId,
                status: 'pending',
                message: message || null,
                method: method || 'direct', // Use provided method or default to 'direct'
                ownershipExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 365 days ownership period
            },
            include: {
                candidate: {
                    select: {
                        firstName: true,
                        lastName: true,
                        licenseType: true,
                    },
                },
                job: {
                    select: {
                        title: true,
                    },
                },
                employer: {
                    select: {
                        companyName: true,
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            introduction,
            message: 'Introduction created successfully',
        });
    } catch (error: any) {
        console.error('Error creating introduction:', error);
        return NextResponse.json(
            {
                error: 'Failed to create introduction',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/introductions
 * Get introductions for the logged-in user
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

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        let introductions: any[] = [];

        // Get introductions based on user role
        if (session.user.role === 'candidate') {
            const candidate = await prisma.candidate.findUnique({
                where: { userId: session.user.id },
                select: { id: true },
            });

            if (candidate) {
                introductions = await prisma.introduction.findMany({
                    where: {
                        candidateId: candidate.id,
                        ...(status && { status }),
                    },
                    include: {
                        job: {
                            select: {
                                title: true,
                                location: true,
                            },
                        },
                        employer: {
                            select: {
                                companyName: true,
                            },
                        },
                        recruiter: {
                            select: {
                                firstName: true,
                                lastName: true,
                            },
                        },
                    },
                    orderBy: {
                        introducedAt: 'desc',
                    },
                });
            }
        } else if (session.user.role === 'employer') {
            const employer = await prisma.employer.findUnique({
                where: { userId: session.user.id },
                select: { id: true },
            });

            if (employer) {
                introductions = await prisma.introduction.findMany({
                    where: {
                        employerId: employer.id,
                        ...(status && { status }),
                    },
                    include: {
                        candidate: {
                            select: {
                                firstName: true,
                                lastName: true,
                                licenseType: true,
                            },
                        },
                        job: {
                            select: {
                                title: true,
                            },
                        },
                        recruiter: {
                            select: {
                                firstName: true,
                                lastName: true,
                            },
                        },
                    },
                    orderBy: {
                        introducedAt: 'desc',
                    },
                });
            }
        } else if (session.user.role === 'recruiter') {
            const recruiter = await prisma.recruiter.findUnique({
                where: { userId: session.user.id },
                select: { id: true },
            });

            if (recruiter) {
                introductions = await prisma.introduction.findMany({
                    where: {
                        recruiterId: recruiter.id,
                        ...(status && { status }),
                    },
                    include: {
                        candidate: {
                            select: {
                                firstName: true,
                                lastName: true,
                                licenseType: true,
                            },
                        },
                        job: {
                            select: {
                                title: true,
                            },
                        },
                        employer: {
                            select: {
                                companyName: true,
                            },
                        },
                    },
                    orderBy: {
                        introducedAt: 'desc',
                    },
                });
            }
        }

        return NextResponse.json({
            success: true,
            introductions,
            count: introductions.length,
        });
    } catch (error: any) {
        console.error('Error fetching introductions:', error);
        return NextResponse.json(
            {
                error: 'Failed to fetch introductions',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
}

