import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * POST /api/recruiters/pipeline/update
 * Update pipeline entry status with business logic validation
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'recruiter') {
            return NextResponse.json({ error: 'Recruiter access required' }, { status: 403 });
        }

        const body = await request.json();
        const { candidateId, jobId, newStage, notes, priority } = body;

        if (!candidateId || !newStage) {
            return NextResponse.json({ error: 'candidateId and newStage are required' }, { status: 400 });
        }

        // Business logic validation
        const validTransitions: Record<string, string[]> = {
            'new': ['screening', 'rejected'],
            'screening': ['interview', 'rejected'],
            'interview': ['offer', 'rejected'],
            'offer': ['placed', 'rejected'],
            'placed': [],
            'rejected': []
        };

        // Find the current pipeline entry
        const currentEntry = await executeWithRetry(async () => {
            return await prisma.recruiterPipeline.findFirst({
                where: {
                    recruiterId: session.user.id,
                    candidateId,
                    ...(jobId && { jobId }),
                },
                include: {
                    candidate: {
                        select: { firstName: true, lastName: true }
                    },
                    job: {
                        select: { title: true }
                    }
                }
            });
        });

        if (!currentEntry) {
            return NextResponse.json({ error: 'Pipeline entry not found' }, { status: 404 });
        }

        // Validate transition
        const currentStatus = currentEntry.status;
        const allowedTransitions = validTransitions[currentStatus] || [];

        if (!allowedTransitions.includes(newStage)) {
            return NextResponse.json({
                error: `Invalid status transition from ${currentStatus} to ${newStage}`,
                details: `Allowed transitions: ${allowedTransitions.join(', ')}`
            }, { status: 400 });
        }

        // Additional validations for critical stages
        if (newStage === 'offer' && !currentEntry.jobId) {
            return NextResponse.json({
                error: 'Cannot move to Offer stage without a specific job assignment'
            }, { status: 400 });
        }

        if (newStage === 'placed' && currentStatus !== 'offer') {
            return NextResponse.json({
                error: 'Candidates can only be placed after receiving an offer'
            }, { status: 400 });
        }

        // Update the pipeline entry
        const updatedEntry = await executeWithRetry(async () => {
            return await prisma.recruiterPipeline.update({
                where: { id: currentEntry.id },
                data: {
                    status: newStage,
                    lastAction: new Date(),
                    notes: notes || `Status changed from ${currentStatus} to ${newStage}`,
                    ...(priority && { priority }),
                }
            });
        });

        // Create audit log entry (if you have an audit table)
        // await createAuditLog({
        //     action: 'pipeline_status_change',
        //     recruiterId: session.user.id,
        //     candidateId,
        //     details: { from: currentStatus, to: newStage, notes }
        // });

        // Send notifications based on status change
        let notificationMessage = '';
        if (newStage === 'interview') {
            notificationMessage = 'Interview scheduled - please coordinate with employer';
        } else if (newStage === 'offer') {
            notificationMessage = 'Offer stage - awaiting employer approval';
        } else if (newStage === 'placed') {
            notificationMessage = 'Successful placement completed!';
        }

        return NextResponse.json({
            success: true,
            message: 'Pipeline entry updated successfully',
            data: {
                candidateName: `${currentEntry.candidate.firstName} ${currentEntry.candidate.lastName}`,
                previousStatus: currentStatus,
                newStatus: newStage,
                jobTitle: currentEntry.job?.title,
                notification: notificationMessage
            }
        });

    } catch (error) {
        console.error('Pipeline update API error:', error);
        return NextResponse.json(
            { error: 'Failed to update pipeline entry' },
            { status: 500 }
        );
    }
}