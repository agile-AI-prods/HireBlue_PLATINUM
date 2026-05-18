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
                awards: {
                    orderBy: { year: 'desc' }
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
            data: candidate.awards || []
        });

    } catch (error) {
        console.error('Error fetching awards:', error);
        return NextResponse.json(
            { error: 'Failed to fetch awards' },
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
        const { title, issuer, year, description } = body;

        if (!title || !issuer || !year) {
            return NextResponse.json(
                { error: 'Missing required fields: title, issuer, year' },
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

        // Create award
        const award = await prisma.award.create({
            data: {
                candidateId: candidate.id,
                title,
                issuer,
                year: parseInt(year),
                description: description || null
            }
        });

        return NextResponse.json({
            success: true,
            data: award
        });

    } catch (error) {
        console.error('Error creating award:', error);
        return NextResponse.json(
            { error: 'Failed to create award' },
            { status: 500 }
        );
    }
}
