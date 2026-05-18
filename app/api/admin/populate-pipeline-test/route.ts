import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * POST /api/admin/populate-pipeline-test
 * Populate pipeline with test data for demonstration
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        console.log('🔄 Populating pipeline with test data...');

        // Get the first recruiter
        const recruiter = await executeWithRetry(async () => {
            return await prisma.user.findFirst({
                where: { role: 'recruiter' },
                include: { recruiter: true }
            });
        });

        if (!recruiter) {
            return NextResponse.json({ error: 'No recruiters found' }, { status: 404 });
        }

        // Get some candidates
        const candidates = await executeWithRetry(async () => {
            return await prisma.candidate.findMany({
                take: 10,
                include: {
                    user: { select: { name: true, email: true } }
                }
            });
        });

        // Get some jobs
        const jobs = await executeWithRetry(async () => {
            return await prisma.job.findMany({
                take: 5,
                where: { status: 'active' },
                include: { employer: true }
            });
        });

        if (candidates.length === 0 || jobs.length === 0) {
            return NextResponse.json({
                error: 'No candidates or jobs found. Please seed the database first.'
            }, { status: 404 });
        }

        // Clear existing pipeline entries for this recruiter
        await executeWithRetry(async () => {
            return await prisma.recruiterPipeline.deleteMany({
                where: { recruiterId: recruiter.id }
            });
        });

        const pipelineStages = ['new', 'screening', 'interview', 'offer', 'placed', 'rejected'];
        const results = {
            entriesCreated: 0,
            errors: [] as string[]
        };

        // Create pipeline entries
        for (let i = 0; i < Math.min(candidates.length, 6); i++) {
            const candidate = candidates[i];
            const job = jobs[i % jobs.length];
            const stage = pipelineStages[i % pipelineStages.length];

            try {
                await executeWithRetry(async () => {
                    return await prisma.recruiterPipeline.create({
                        data: {
                            recruiterId: recruiter.id,
                            candidateId: candidate.id,
                            jobId: job.id,
                            matchScore: 75 + (i * 5), // Varying match scores
                            status: stage,
                            priority: i < 2 ? 'high' : i < 4 ? 'medium' : 'low',
                            addedToPlacement: new Date(),
                            lastAction: new Date(),
                            notes: `Test pipeline entry ${i + 1}`,
                            strengths: ['Experience', 'Skills', 'Availability'],
                            gaps: i % 2 === 0 ? ['Certification'] : [],
                            recommendations: ['Schedule interview', 'Check references']
                        }
                    });
                });
                results.entriesCreated++;
            } catch (error) {
                results.errors.push(`Failed to create entry for candidate ${candidate.id}: ${error}`);
            }
        }

        console.log(`✅ Created ${results.entriesCreated} pipeline entries`);

        return NextResponse.json({
            success: true,
            message: 'Pipeline populated with test data',
            results
        });

    } catch (error) {
        console.error('Pipeline test data population error:', error);
        return NextResponse.json(
            { error: 'Failed to populate pipeline with test data' },
            { status: 500 }
        );
    }
}
