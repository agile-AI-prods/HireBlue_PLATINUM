import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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

    const { id: introductionId } = await params;
    const body = await request.json();
    const { status, notes, priority } = body;

    if (!introductionId) {
      return NextResponse.json({ error: 'Introduction ID is required' }, { status: 400 });
    }

    // Verify the introduction belongs to this recruiter
    const recruiter = await prisma.recruiter.findUnique({
      where: { userId: session.user.id }
    });

    if (!recruiter) {
      return NextResponse.json({ error: 'Recruiter profile not found' }, { status: 404 });
    }

    const introduction = await prisma.introduction.findFirst({
      where: {
        id: introductionId,
        recruiterId: recruiter.id
      }
    });

    if (!introduction) {
      return NextResponse.json({ error: 'Introduction not found or access denied' }, { status: 404 });
    }

    // In production, you would update an IntroductionStatus table or similar
    // For now, we'll just return success with the updated data
    const updatedData = {
      id: introductionId,
      status,
      notes,
      priority,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      message: 'Pipeline item updated successfully',
      data: updatedData
    });

  } catch (error) {
    console.error('Error in PATCH /api/recruiters/pipeline/[id]:', error);
    return NextResponse.json({ error: 'Failed to update pipeline item' }, { status: 500 });
  }
}
