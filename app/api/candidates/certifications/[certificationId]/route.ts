import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * PUT /api/candidates/certifications/[certificationId]
 * Update a specific certification
 */
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ certificationId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { certificationId } = await params;

        // Get candidate profile
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Verify certification belongs to this candidate
        const existingCert = await prisma.certification.findFirst({
            where: {
                id: certificationId,
                candidateId: candidate.id
            }
        });

        if (!existingCert) {
            return NextResponse.json(
                { error: 'Certification not found or access denied' },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { name, issuer, issueDate, expiryDate, credentialId, status } = body;

        // Update certification
        const certification = await prisma.certification.update({
            where: { id: certificationId },
            data: {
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
        console.error('Error updating certification:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/candidates/certifications/[certificationId]
 * Delete a specific certification
 */
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ certificationId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { certificationId } = await params;

        // Get candidate profile
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Verify certification belongs to this candidate
        const existingCert = await prisma.certification.findFirst({
            where: {
                id: certificationId,
                candidateId: candidate.id
            }
        });

        if (!existingCert) {
            return NextResponse.json(
                { error: 'Certification not found or access denied' },
                { status: 404 }
            );
        }

        // Delete certification
        await prisma.certification.delete({
            where: { id: certificationId }
        });

        return NextResponse.json({
            success: true,
            message: 'Certification deleted successfully'
        });

    } catch (error: any) {
        console.error('Error deleting certification:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
