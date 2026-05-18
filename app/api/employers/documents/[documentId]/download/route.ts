import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { readFile } from 'fs/promises';
import { join } from 'path';

/**
 * GET /api/employers/documents/[documentId]/download
 * Download a candidate document (for employers who have received applications)
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ documentId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Verify user is an employer
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        });

        if (user?.role !== 'employer') {
            return NextResponse.json(
                { error: 'Access denied. Employer role required.' },
                { status: 403 }
            );
        }

        // Get employer
        const employer = await prisma.employer.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!employer) {
            return NextResponse.json(
                { error: 'Employer profile not found' },
                { status: 404 }
            );
        }

        const { documentId } = await params;

        // Get document details with candidate info
        const document = await prisma.document.findUnique({
            where: { id: documentId },
            include: {
                candidate: {
                    select: {
                        id: true,
                        user: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            }
        });

        if (!document) {
            return NextResponse.json(
                { error: 'Document not found' },
                { status: 404 }
            );
        }

        // Verify the candidate has applied to this employer's jobs
        const hasApplied = await prisma.application.findFirst({
            where: {
                candidateId: document.candidateId,
                job: {
                    employerId: employer.id
                }
            }
        });

        if (!hasApplied) {
            return NextResponse.json(
                { error: 'Access denied. Candidate has not applied to your jobs.' },
                { status: 403 }
            );
        }

        // Check if document has a file URL (stored externally) or file path (stored locally)
        if (document.fileUrl) {
            // For external URLs, we'll proxy the download to maintain security
            try {
                const fileResponse = await fetch(document.fileUrl);
                if (!fileResponse.ok) {
                    throw new Error('External file not accessible');
                }

                const fileBuffer = await fileResponse.arrayBuffer();
                const response = new NextResponse(fileBuffer);

                // Set headers for file download
                response.headers.set('Content-Type', fileResponse.headers.get('content-type') || 'application/octet-stream');
                response.headers.set('Content-Disposition', `attachment; filename="${document.fileName}"`);
                response.headers.set('Content-Length', fileBuffer.byteLength.toString());

                // Add security headers
                response.headers.set('X-Content-Type-Options', 'nosniff');
                response.headers.set('X-Frame-Options', 'DENY');

                return response;
            } catch (urlError) {
                console.error('Error fetching external file:', urlError);
                return NextResponse.json(
                    { error: 'External file not accessible' },
                    { status: 404 }
                );
            }
        }

        // If stored locally, read and serve the file
        if (!document.fileUrl) {
            return NextResponse.json(
                { error: 'Document file not available' },
                { status: 404 }
            );
        }

        try {
            // Handle different storage types
            let fileBuffer: Buffer;

            if (document.fileUrl.startsWith('http')) {
                // External URL (e.g., Vercel Blob) - fetch the file
                const response = await fetch(document.fileUrl);
                if (!response.ok) {
                    throw new Error('Failed to fetch file from external URL');
                }
                const arrayBuffer = await response.arrayBuffer();
                fileBuffer = Buffer.from(arrayBuffer);
            } else {
                // Local file path
                const localPath = join(process.cwd(), 'uploads', document.fileUrl);
                fileBuffer = await readFile(localPath);
            }

            // Determine content type based on file extension
            const getContentType = (fileName: string) => {
                const ext = fileName.toLowerCase().split('.').pop();
                switch (ext) {
                    case 'pdf': return 'application/pdf';
                    case 'doc': return 'application/msword';
                    case 'docx': return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
                    case 'txt': return 'text/plain';
                    case 'jpg':
                    case 'jpeg': return 'image/jpeg';
                    case 'png': return 'image/png';
                    case 'gif': return 'image/gif';
                    default: return 'application/octet-stream';
                }
            };

            const contentType = getContentType(document.fileName);

            // Create response with file
            const response = new NextResponse(new Uint8Array(fileBuffer));

            // Set headers for file download
            response.headers.set('Content-Type', contentType);
            response.headers.set('Content-Disposition', `attachment; filename="${document.fileName}"`);
            response.headers.set('Content-Length', fileBuffer.length.toString());

            // Add security headers
            response.headers.set('X-Content-Type-Options', 'nosniff');
            response.headers.set('X-Frame-Options', 'DENY');

            return response;

        } catch (fileError) {
            console.error('Error reading file:', fileError);
            return NextResponse.json(
                { error: 'File not accessible' },
                { status: 404 }
            );
        }

    } catch (error: any) {
        console.error('Error downloading document:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
