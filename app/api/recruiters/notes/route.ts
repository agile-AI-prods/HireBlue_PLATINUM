import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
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

        // Get all placements with notes
        const placements = await prisma.placement.findMany({
            where: {
                recruiterId: recruiter.id
            },
            orderBy: {
                updatedAt: 'desc'
            }
        });

        // Format notes data
        const notes = placements
            .map(placement => {
                const msaData = placement.msaSnapshot as any;

                if (!msaData?.notes) return null;

                return {
                    id: `${placement.id}-notes`,
                    placementId: placement.id,
                    candidateId: placement.candidateId,
                    employerId: placement.employerId,
                    jobId: placement.jobId,
                    content: msaData.notes,
                    createdAt: msaData.notesUpdatedAt || placement.updatedAt,
                    updatedAt: msaData.notesUpdatedAt || placement.updatedAt,
                    placementAmount: placement.feeCents / 100,
                    placementStartDate: placement.startDate,
                    placementStatus: placement.status
                };
            })
            .filter(note => note !== null);

        return NextResponse.json({
            success: true,
            data: notes,
            total: notes.length
        });

    } catch (error) {
        console.error('Error fetching notes:', error);
        return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
    }
}
