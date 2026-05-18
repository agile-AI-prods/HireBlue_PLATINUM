import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * PATCH /api/introductions/[id]
 * Update introduction status (accept/reject)
 */
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();
        const { status, response } = body;

        if (!status || !['accepted', 'rejected', 'contacted'].includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status' },
                { status: 400 }
            );
        }

        // Update the introduction
        const introduction = await prisma.introduction.update({
            where: { id },
            data: {
                status,
                response: response || null,
                respondedAt: new Date(),
            },
            include: {
                candidate: {
                    select: {
                        firstName: true,
                        lastName: true,
                    },
                },
                job: {
                    select: {
                        title: true,
                    },
                },
                employer: {
                    select: {
                        companyName: true,
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            introduction,
            message: `Introduction ${status} successfully`,
        });
    } catch (error: any) {
        console.error('Error updating introduction:', error);
        return NextResponse.json(
            {
                error: 'Failed to update introduction',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
}

