import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Get candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            include: {
                documents: {
                    orderBy: { uploadedAt: 'desc' }
                }
            }
        });

        if (!candidate) {
            return NextResponse.json(
                { error: 'Candidate profile not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: candidate.documents
        });

    } catch (error) {
        console.error('Error fetching documents:', error);
        return NextResponse.json(
            { error: 'Failed to fetch documents' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { fileName, documentType, fileUrl, fileSize } = body;

        if (!fileName || !documentType || !fileUrl) {
            return NextResponse.json(
                { error: 'Missing required fields: fileName, documentType, fileUrl' },
                { status: 400 }
            );
        }

        // Get candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id }
        });

        if (!candidate) {
            return NextResponse.json(
                { error: 'Candidate profile not found' },
                { status: 404 }
            );
        }

        // Create document
        const document = await prisma.document.create({
            data: {
                candidateId: candidate.id,
                fileName,
                documentType,
                fileUrl,
                fileSize: fileSize || 0,
                uploadedAt: new Date()
            }
        });

        return NextResponse.json({
            success: true,
            data: document
        });

    } catch (error) {
        console.error('Error creating document:', error);
        return NextResponse.json(
            { error: 'Failed to create document' },
            { status: 500 }
        );
    }
}
