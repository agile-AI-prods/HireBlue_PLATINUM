import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/admin/candidates
 * Get all candidates (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const trade = searchParams.get('trade');
    const assessmentCompleted = searchParams.get('assessmentCompleted');
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build where clause
    const where: any = {};

    if (trade) {
      where.licenseType = trade;
    }

    if (assessmentCompleted !== null) {
      where.assessmentCompleted = assessmentCompleted === 'true';
    }

    // Fetch candidates
    const candidates = await prisma.candidate.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        licenseType: true,
        location: true,
        zipCode: true,
        assessmentCompleted: true,
        qIntrinsic: true,
        qGrowth: true,
        qStability: true,
        qSwitching: true,
        expectedSalaryMin: true,
        expectedSalaryMax: true,
        certifications: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });

    // Get total count
    const totalCount = await prisma.candidate.count({ where });

    return NextResponse.json({
      success: true,
      candidates,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + limit < totalCount,
      },
    });
  } catch (error: any) {
    console.error('Error fetching candidates:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch candidates',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

