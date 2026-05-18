import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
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

        const body = await request.json();
        const { placementId } = body;

        if (!placementId) {
            return NextResponse.json({ error: 'Placement ID is required' }, { status: 400 });
        }

        // Get placement details
        const placement = await prisma.placement.findFirst({
            where: {
                id: placementId,
                recruiterId: recruiter.id
            }
        });

        if (!placement) {
            return NextResponse.json({ error: 'Placement not found' }, { status: 404 });
        }

        // Generate invoice ID
        const invoiceNumber = `INV-${Date.now()}-${placement.id.slice(-6)}`;

        // Update placement with invoice info
        const updatedPlacement = await prisma.placement.update({
            where: { id: placementId },
            data: {
                invoiceId: invoiceNumber,
                // In a real system, you'd also update invoice status, sent date, etc.
            }
        });

        // In a real system, you'd integrate with an invoicing service like:
        // - Stripe Invoicing
        // - QuickBooks
        // - FreshBooks
        // - Or generate PDF invoices

        const invoiceData = {
            invoiceNumber,
            placementId: placement.id,
            amount: placement.feeCents / 100,
            currency: 'USD',
            status: 'sent',
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            description: `Placement fee for candidate placement`,
            createdAt: new Date(),
        };

        return NextResponse.json({
            success: true,
            message: 'Invoice generated successfully',
            invoice: invoiceData
        });

    } catch (error) {
        console.error('Error generating invoice:', error);
        return NextResponse.json({ error: 'Failed to generate invoice' }, { status: 500 });
    }
}
