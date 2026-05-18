import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const applicationData = await request.json();
        console.log('Received application data:', applicationData);
        
        // Validate required fields
        if (!applicationData.jobId || !applicationData.coverLetter) {
            return NextResponse.json({ 
                error: 'Missing required fields: jobId and coverLetter are required' 
            }, { status: 400 });
        }

        // Check if job exists
        console.log('Looking for job with ID:', applicationData.jobId);
        const job = await prisma.job.findUnique({
            where: { id: applicationData.jobId }
        });

        if (!job) {
            console.log('Job not found in database for ID:', applicationData.jobId);
            return NextResponse.json({ error: 'Job not found' }, { status: 404 });
        }
        console.log('Job found:', job.title);

        // Find or create candidate record for this user
        let candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id }
        });

        if (!candidate) {
            // Create candidate record if it doesn't exist
            candidate = await prisma.candidate.create({
                data: {
                    userId: session.user.id,
                    firstName: session.user.name?.split(' ')[0] || 'Unknown',
                    lastName: session.user.name?.split(' ').slice(1).join(' ') || 'User'
                }
            });
        }

        // Check if user already applied to this job
        const existingApplication = await prisma.application.findFirst({
            where: {
                jobId: applicationData.jobId,
                candidateId: candidate.id
            }
        });

        if (existingApplication) {
            return NextResponse.json({ 
                error: 'You have already applied to this job' 
            }, { status: 400 });
        }

        // Create the application
        const application = await prisma.application.create({
            data: {
                jobId: applicationData.jobId,
                candidateId: candidate.id,
                status: 'applied'
            },
            include: {
                job: {
                    select: {
                        title: true,
                        employer: {
                            select: {
                                companyName: true
                            }
                        }
                    }
                }
            }
        });

        // Application count is automatically managed by Prisma relations

        return NextResponse.json({
            success: true,
            message: 'Application submitted successfully',
            application: {
                id: application.id,
                jobTitle: application.job.title,
                companyName: application.job.employer.companyName,
                appliedAt: application.appliedAt
            }
        });

    } catch (error) {
        console.error('Error submitting application:', error);
        return NextResponse.json({ 
            error: 'Internal server error' 
        }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const skip = (page - 1) * limit;
        const jobId = searchParams.get('jobId');

        // Find candidate record for this user
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id }
        });

        if (!candidate) {
            return NextResponse.json({ 
                applications: [],
                pagination: {
                    page: 1,
                    limit: 10,
                    total: 0,
                    pages: 0
                }
            });
        }

        const whereClause: any = {
            candidateId: candidate.id
        };
        
        if (jobId) {
            whereClause.jobId = jobId;
        }

        const applications = await prisma.application.findMany({
            where: whereClause,
            include: {
                job: {
                    select: {
                        id: true,
                        title: true,
                        location: true,
                        salaryMin: true,
                        salaryMax: true,
                        payType: true,
                        employer: {
                            select: {
                                companyName: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                appliedAt: 'desc'
            },
            skip,
            take: limit
        });

        const total = await prisma.application.count({
            where: {
                candidateId: candidate.id
            }
        });

        return NextResponse.json({
            applications,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('Error fetching applications:', error);
        return NextResponse.json({ 
            error: 'Internal server error' 
        }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}
