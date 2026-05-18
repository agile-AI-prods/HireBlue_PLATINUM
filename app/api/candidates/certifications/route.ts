import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/candidates/certifications
 * Fetch all certifications for the logged-in candidate
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get candidate profile
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Fetch certifications
        const certifications = await prisma.certification.findMany({
            where: { candidateId: candidate.id },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json({
            success: true,
            data: certifications
        });

    } catch (error: any) {
        console.error('Error fetching certifications:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/candidates/certifications
 * Create a new certification for the logged-in candidate
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get candidate profile
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        const body = await request.json();
        const { name, issuer, issueDate, expiryDate, credentialId, status } = body;

        // Validate required fields
        if (!name || !issuer || !issueDate || !expiryDate) {
            return NextResponse.json(
                { error: 'Name, issuer, issue date, and expiry date are required' },
                { status: 400 }
            );
        }

        // Create certification
        const certification = await prisma.certification.create({
            data: {
                candidateId: candidate.id,
                name,
                issuer,
                issueDate: new Date(issueDate),
                expiryDate: new Date(expiryDate),
                credentialId: credentialId || null,
                status: status || 'active'
            }
        });

        return NextResponse.json({
            success: true,
            data: certification
        });

    } catch (error: any) {
        console.error('Error creating certification:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
