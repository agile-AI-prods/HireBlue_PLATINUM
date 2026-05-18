import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ placementId: string }> }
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

        const { placementId } = await params;

        // Get placement with related data
        const placement = await prisma.placement.findFirst({
            where: {
                id: placementId,
                recruiterId: recruiter.id
            }
        });

        if (!placement) {
            return NextResponse.json({ error: 'Placement not found' }, { status: 404 });
        }

        // Calculate additional details
        const daysActive = placement.startDate
            ? Math.floor((Date.now() - new Date(placement.startDate).getTime()) / (1000 * 60 * 60 * 24))
            : 0;

        const guaranteeDaysLeft = placement.guaranteeExpiresAt
            ? Math.floor((new Date(placement.guaranteeExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
            : 0;

        const placementDetails = {
            id: placement.id,
            candidateId: placement.candidateId,
            employerId: placement.employerId,
            jobId: placement.jobId,
            startDate: placement.startDate,
            annualCompensation: placement.annualCompCents ? placement.annualCompCents / 100 : 0,
            feeAmount: placement.feeCents / 100,
            feePercentage: placement.annualCompCents ? ((placement.feeCents / placement.annualCompCents) * 100) : 0,
            status: placement.status,
            guaranteeExpiresAt: placement.guaranteeExpiresAt,
            daysActive,
            guaranteeDaysLeft,
            invoiceId: placement.invoiceId,
            msaSnapshot: placement.msaSnapshot,
            createdAt: placement.createdAt,
            updatedAt: placement.updatedAt
        };

        return NextResponse.json({
            success: true,
            data: placementDetails
        });

    } catch (error) {
        console.error('Error fetching placement details:', error);
        return NextResponse.json({ error: 'Failed to fetch placement details' }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ placementId: string }> }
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

        const { placementId } = await params;
        const body = await request.json();
        const { action, notes, invoiceStatus } = body;

        // Verify placement belongs to this recruiter
        const placement = await prisma.placement.findFirst({
            where: {
                id: placementId,
                recruiterId: recruiter.id
            }
        });

        if (!placement) {
            return NextResponse.json({ error: 'Placement not found' }, { status: 404 });
        }

        let updateData: any = {};

        switch (action) {
            case 'mark_paid':
                updateData = {
                    msaSnapshot: {
                        ...(placement.msaSnapshot as any || {}),
                        invoiceStatus: 'paid',
                        paidAt: new Date().toISOString()
                    }
                };
                break;

            case 'add_notes':
                if (!notes) {
                    return NextResponse.json({ error: 'Notes are required' }, { status: 400 });
                }
                updateData = {
                    msaSnapshot: {
                        ...(placement.msaSnapshot as any || {}),
                        notes: notes,
                        notesUpdatedAt: new Date().toISOString()
                    }
                };
                break;

            case 'update_invoice_status':
                if (!invoiceStatus) {
                    return NextResponse.json({ error: 'Invoice status is required' }, { status: 400 });
                }
                updateData = {
                    msaSnapshot: {
                        ...(placement.msaSnapshot as any || {}),
                        invoiceStatus: invoiceStatus,
                        invoiceStatusUpdatedAt: new Date().toISOString()
                    }
                };
                break;

            default:
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        const updatedPlacement = await prisma.placement.update({
            where: { id: placementId },
            data: updateData
        });

        return NextResponse.json({
            success: true,
            message: `Placement ${action.replace('_', ' ')} successfully`,
            placement: updatedPlacement
        });

    } catch (error) {
        console.error('Error updating placement:', error);
        return NextResponse.json({ error: 'Failed to update placement' }, { status: 500 });
    }
}
