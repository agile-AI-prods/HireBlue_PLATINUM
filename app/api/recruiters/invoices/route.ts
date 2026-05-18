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

        // Get all placements with invoice information
        const placements = await prisma.placement.findMany({
            where: {
                recruiterId: recruiter.id,
                invoiceId: {
                    not: null
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Format invoice data
        const invoices = placements.map(placement => {
            const msaData = placement.msaSnapshot as any;

            return {
                id: placement.invoiceId,
                placementId: placement.id,
                amount: placement.feeCents / 100,
                currency: 'USD',
                status: msaData?.invoiceStatus || 'pending',
                createdAt: placement.createdAt,
                dueDate: msaData?.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                paidAt: msaData?.paidAt || null,
                candidateId: placement.candidateId,
                employerId: placement.employerId,
                jobId: placement.jobId,
                startDate: placement.startDate,
                annualCompensation: placement.annualCompCents ? placement.annualCompCents / 100 : 0,
                feePercentage: placement.annualCompCents ? ((placement.feeCents / placement.annualCompCents) * 100) : 0,
                notes: msaData?.notes || null
            };
        });

        // Calculate summary stats
        const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
        const paidAmount = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);
        const pendingAmount = totalAmount - paidAmount;
        const overdueInvoices = invoices.filter(inv =>
            inv.status !== 'paid' && new Date(inv.dueDate) < new Date()
        ).length;

        return NextResponse.json({
            success: true,
            data: invoices,
            summary: {
                totalInvoices: invoices.length,
                totalAmount,
                paidAmount,
                pendingAmount,
                overdueInvoices
            }
        });

    } catch (error) {
        console.error('Error fetching invoices:', error);
        return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
    }
}
