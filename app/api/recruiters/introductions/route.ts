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

    // Get introductions with related data and check for placements
    const introductions = await prisma.introduction.findMany({
      where: {
        recruiterId: recruiter.id
      },
      include: {
        candidate: {
          select: {
            firstName: true,
            lastName: true,
            title: true,
            location: true,
            licenseType: true,
            licenseState: true
          }
        },
        employer: {
          select: {
            companyName: true,
            location: true
          }
        }
      },
      orderBy: {
        introducedAt: 'desc'
      }
    });

    // Get placement data to determine which introductions resulted in hires
    const placementsByIntroId = await prisma.placement.findMany({
      where: {
        introductionId: { in: introductions.map(i => i.id) }
      },
      select: {
        introductionId: true,
        offerAcceptedAt: true,
        startDate: true,
        status: true
      }
    }).then(placements =>
      new Map(placements.map(p => [p.introductionId, p]))
    );

    // Transform data for frontend
    const introductionData = introductions.map(intro => {
      const daysAgo = Math.floor(
        (Date.now() - new Date(intro.introducedAt).getTime()) / (1000 * 60 * 60 * 24)
      );

      const ownershipDaysLeft = Math.floor(
        (new Date(intro.ownershipExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );

      // Check if this introduction has an associated placement (actual hire)
      const placement = placementsByIntroId.get(intro.id);

      // Determine status: if there's a placement, it's "hired", otherwise use database status
      let status = intro.status || 'pending';
      if (placement) {
        status = 'hired';
      } else if (ownershipDaysLeft < 0) {
        status = 'expired';
      }

      return {
        id: intro.id,
        candidateName: `${intro.candidate.firstName} ${intro.candidate.lastName}`,
        candidateTitle: intro.candidate.title,
        candidateLocation: intro.candidate.location,
        candidateLicense: `${intro.candidate.licenseType} - ${intro.candidate.licenseState}`,
        companyName: intro.employer.companyName,
        companyLocation: intro.employer.location,
        introducedAt: intro.introducedAt.toISOString(),
        method: intro.method,
        status,
        daysAgo,
        ownershipExpiresAt: intro.ownershipExpiresAt.toISOString(),
        assets: intro.assets,
        response: intro.response,
        respondedAt: intro.respondedAt,
        placement: placement ? {
          startDate: placement.startDate?.toISOString(),
          offerAcceptedAt: placement.offerAcceptedAt.toISOString(),
          placementStatus: placement.status
        } : null
      };
    });

    return NextResponse.json({
      data: introductionData
    });

  } catch (error) {
    console.error('Error in GET /api/recruiters/introductions:', error);
    return NextResponse.json({ error: 'Failed to fetch introductions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const {
      candidateId,
      employerId,
      jobId,
      method,
      assets
    } = body;

    // Validate required fields
    if (!candidateId || !employerId || !method) {
      return NextResponse.json({
        error: 'Missing required fields: candidateId, employerId, method'
      }, { status: 400 });
    }

    // Check if introduction already exists
    const existingIntroduction = await prisma.introduction.findFirst({
      where: {
        candidateId,
        employerId,
        recruiterId: recruiter.id
      }
    });

    if (existingIntroduction) {
      // Check if ownership window is still active
      const ownershipExpired = new Date(existingIntroduction.ownershipExpiresAt) < new Date();
      if (!ownershipExpired) {
        return NextResponse.json({
          error: 'Active introduction already exists for this candidate-employer pair'
        }, { status: 409 });
      }
    }

    // Calculate ownership expiration (365 days from now)
    const ownershipExpiresAt = new Date();
    ownershipExpiresAt.setDate(ownershipExpiresAt.getDate() + 365);

    // Create introduction
    const introduction = await prisma.introduction.create({
      data: {
        candidateId,
        employerId,
        jobId,
        recruiterId: recruiter.id,
        introducedAt: new Date(),
        ownershipExpiresAt,
        method,
        assets: assets || {}
      },
      include: {
        candidate: {
          select: {
            firstName: true,
            lastName: true,
            title: true
          }
        },
        employer: {
          select: {
            companyName: true
          }
        }
      }
    });

    return NextResponse.json({
      message: 'Introduction created successfully',
      data: introduction
    });

  } catch (error) {
    console.error('Error in POST /api/recruiters/introductions:', error);
    return NextResponse.json({ error: 'Failed to create introduction' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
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

    const body = await request.json();
    const { introductionId, status, assets } = body;

    if (!introductionId) {
      return NextResponse.json({ error: 'Introduction ID is required' }, { status: 400 });
    }

    // Update introduction
    const updatedIntroduction = await prisma.introduction.update({
      where: { id: introductionId },
      data: {
        assets: assets || undefined,
        // Status updates might be tracked in a separate table
      }
    });

    return NextResponse.json({
      message: 'Introduction updated successfully',
      data: updatedIntroduction
    });

  } catch (error) {
    console.error('Error in PATCH /api/recruiters/introductions:', error);
    return NextResponse.json({ error: 'Failed to update introduction' }, { status: 500 });
  }
}
