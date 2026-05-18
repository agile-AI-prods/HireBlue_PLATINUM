import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/recruiters/introductions/bulk
 * Create multiple introductions at once
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || session.user.role !== 'recruiter') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { introductions } = await request.json();

        if (!Array.isArray(introductions) || introductions.length === 0) {
            return NextResponse.json({
                error: 'Invalid request. Provide an array of introductions.'
            }, { status: 400 });
        }

        // Validate each introduction
        for (const intro of introductions) {
            if (!intro.candidateId || !intro.jobId || !intro.employerId) {
                return NextResponse.json({
                    error: 'Each introduction must have candidateId, jobId, and employerId'
                }, { status: 400 });
            }
        }

        const results = {
            successCount: 0,
            failedCount: 0,
            errors: [] as string[],
            created: [] as any[]
        };

        // Process each introduction
        for (const intro of introductions) {
            try {
                // Check if already introduced
                const existing = await prisma.introduction.findFirst({
                    where: {
                        candidateId: intro.candidateId,
                        jobId: intro.jobId,
                        employerId: intro.employerId,
                    }
                });

                if (existing) {
                    results.failedCount++;
                    results.errors.push(`Candidate ${intro.candidateId} already introduced to job ${intro.jobId}`);
                    continue;
                }

                // Calculate ownership expiration (365 days from now)
                const ownershipExpiresAt = new Date();
                ownershipExpiresAt.setDate(ownershipExpiresAt.getDate() + 365);

                // Create the introduction
                const introduction = await prisma.introduction.create({
                    data: {
                        candidateId: intro.candidateId,
                        jobId: intro.jobId,
                        employerId: intro.employerId,
                        recruiterId: session.user.id,
                        method: 'presented',
                        status: 'pending',
                        ownershipExpiresAt,
                        introducedAt: new Date(),
                    },
                    include: {
                        candidate: {
                            select: {
                                firstName: true,
                                lastName: true,
                            }
                        },
                        job: {
                            select: {
                                title: true,
                            }
                        }
                    }
                });

                results.successCount++;
                results.created.push({
                    id: introduction.id,
                    candidateName: `${introduction.candidate.firstName} ${introduction.candidate.lastName}`,
                    jobTitle: introduction.job?.title || 'Unknown Job'
                });

            } catch (error) {
                console.error(`Error creating introduction for ${intro.candidateId}:`, error);
                results.failedCount++;
                results.errors.push(`Failed to introduce candidate ${intro.candidateId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        return NextResponse.json({
            success: results.successCount > 0,
            successCount: results.successCount,
            failedCount: results.failedCount,
            errors: results.errors,
            created: results.created,
            message: `Successfully introduced ${results.successCount} out of ${introductions.length} candidate(s).`
        });

    } catch (error) {
        console.error('Error in bulk introductions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    } finally {
        await prisma.$disconnect();
    }
}

