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
                skills: {
                    orderBy: { name: 'asc' }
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
            data: candidate.skills
        });

    } catch (error) {
        console.error('Error fetching skills:', error);
        return NextResponse.json(
            { error: 'Failed to fetch skills' },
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
        const { skills } = body;

        if (!Array.isArray(skills)) {
            return NextResponse.json(
                { error: 'Skills must be an array' },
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

        // Delete existing skills and create new ones
        await prisma.skill.deleteMany({
            where: { candidateId: candidate.id }
        });

        // Create new skills
        const createdSkills = await Promise.all(
            skills.map((skill: any) =>
                prisma.skill.create({
                    data: {
                        candidateId: candidate.id,
                        name: skill.name,
                        level: skill.level || 'intermediate'
                    }
                })
            )
        );

        return NextResponse.json({
            success: true,
            data: createdSkills
        });

    } catch (error) {
        console.error('Error updating skills:', error);
        return NextResponse.json(
            { error: 'Failed to update skills' },
            { status: 500 }
        );
    }
}
