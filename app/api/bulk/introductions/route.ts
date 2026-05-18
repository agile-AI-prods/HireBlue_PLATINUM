import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * POST /api/bulk/introductions
 * Create multiple introductions at once
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'recruiter') {
            return NextResponse.json({ error: 'Recruiter access required' }, { status: 403 });
        }

        const body = await request.json();
        const { introductions, sendEmails = false } = body;

        if (!Array.isArray(introductions) || introductions.length === 0) {
            return NextResponse.json({ error: 'Introductions array is required' }, { status: 400 });
        }

        console.log(`🔄 Creating ${introductions.length} bulk introductions...`);

        const results = {
            successful: 0,
            failed: 0,
            errors: [] as string[],
            createdIntroductions: [] as any[]
        };

        // Process introductions in batches
        const batchSize = 10;
        for (let i = 0; i < introductions.length; i += batchSize) {
            const batch = introductions.slice(i, i + batchSize);

            for (const intro of batch) {
                try {
                    // Validate required fields
                    if (!intro.candidateId || !intro.jobId) {
                        results.failed++;
                        results.errors.push(`Missing candidateId or jobId for introduction ${i + 1}`);
                        continue;
                    }

                    // Check if introduction already exists
                    const existingIntro = await executeWithRetry(async () => {
                        return await prisma.introduction.findFirst({
                            where: {
                                candidateId: intro.candidateId,
                                jobId: intro.jobId,
                                recruiterId: session.user.id
                            }
                        });
                    });

                    if (existingIntro) {
                        results.failed++;
                        results.errors.push(`Introduction already exists for candidate ${intro.candidateId} and job ${intro.jobId}`);
                        continue;
                    }

                    // Create the introduction
                    const newIntroduction = await executeWithRetry(async () => {
                        return await prisma.introduction.create({
                            data: {
                                candidateId: intro.candidateId,
                                jobId: intro.jobId,
                                employerId: intro.employerId, // Required field
                                recruiterId: session.user.id,
                                status: intro.status || 'pending',
                                message: intro.message || '',
                                method: 'shared', // Default method
                                ownershipExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
                            },
                            include: {
                                candidate: {
                                    select: {
                                        user: { select: { name: true, email: true } }
                                    }
                                },
                                job: {
                                    select: {
                                        title: true,
                                        employer: { select: { companyName: true } }
                                    }
                                }
                            }
                        });
                    });

                    results.successful++;
                    results.createdIntroductions.push(newIntroduction);

                    // Send email notification if requested
                    if (sendEmails && newIntroduction.job) {
                        try {
                            await fetch(`${process.env.NEXTAUTH_URL}/api/notifications/send-email`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    type: 'introduction',
                                    recipientId: intro.candidateId,
                                    data: {
                                        jobTitle: newIntroduction.job.title,
                                        companyName: newIntroduction.job.employer.companyName,
                                        introductionId: newIntroduction.id
                                    }
                                })
                            });
                        } catch (emailError) {
                            console.warn('Failed to send introduction email:', emailError);
                        }
                    }

                } catch (error) {
                    console.error('Failed to create introduction:', error);
                    results.failed++;
                    results.errors.push(`Failed to create introduction: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            }
        }

        console.log(`✅ Bulk introductions complete: ${results.successful} successful, ${results.failed} failed`);

        return NextResponse.json({
            success: true,
            message: `Created ${results.successful} introductions, ${results.failed} failed`,
            results
        });

    } catch (error) {
        console.error('❌ Bulk introductions failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to create bulk introductions',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
