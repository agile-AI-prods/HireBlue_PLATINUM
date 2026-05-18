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

    // Get placements from database
    const placements = await prisma.placement.findMany({
      where: {
        recruiterId: recruiter.id
      },
      orderBy: {
        offerAcceptedAt: 'desc'
      }
    });

    // Transform data for frontend
    const placementData = placements.map(placement => {
      const daysActive = placement.startDate
        ? Math.floor((Date.now() - new Date(placement.startDate).getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      const guaranteeDaysLeft = placement.guaranteeExpiresAt
        ? Math.floor((new Date(placement.guaranteeExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : 0;

      // Determine placement status
      let status = 'active';
      if (guaranteeDaysLeft > 0 && guaranteeDaysLeft < 90) status = 'guarantee';

      // Calculate fee percentage
      const feePercentage = placement.annualCompCents && placement.annualCompCents > 0
        ? Math.round((placement.feeCents / placement.annualCompCents) * 100)
        : 0;

      // Use placement data and mock data for related entities
      // In production, you'd need to join with related tables
      return {
        id: placement.id,
        candidateName: `Candidate ${placement.candidateId.slice(-4)}`, // Mock name
        candidateTitle: 'Electrician', // Mock title
        companyName: `Company ${placement.employerId.slice(-4)}`, // Mock company
        position: 'Senior Electrician', // Mock position
        startDate: placement.startDate?.toISOString().split('T')[0] || '',
        annualCompensation: placement.annualCompCents ? Math.round(placement.annualCompCents / 100) : 0,
        feeAmount: Math.round(placement.feeCents / 100),
        feePercentage,
        status,
        guaranteeExpiresAt: placement.guaranteeExpiresAt?.toISOString() || '',
        placedAt: placement.offerAcceptedAt.toISOString(),
        invoiceStatus: placement.invoiceId ? 'invoiced' : 'pending',
        daysActive,
        msaType: 'Standard 20%', // This would come from MSA snapshot
        notes: null
      };
    });

    return NextResponse.json({
      data: placementData
    });

  } catch (error) {
    console.error('Error in GET /api/recruiters/placements:', error);
    return NextResponse.json({ error: 'Failed to fetch placements' }, { status: 500 });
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
      introductionId,
      startDate,
      annualCompensation,
      feeAmount,
      msaSnapshot
    } = body;

    // Validate required fields
    if (!candidateId || !employerId || !startDate || !annualCompensation || !feeAmount) {
      return NextResponse.json({
        error: 'Missing required fields: candidateId, employerId, startDate, annualCompensation, feeAmount'
      }, { status: 400 });
    }

    // If introductionId is provided, validate that the introduction was accepted
    if (introductionId) {
      const introduction = await prisma.introduction.findFirst({
        where: {
          id: introductionId,
          recruiterId: recruiter.id
        }
      });

      if (!introduction) {
        return NextResponse.json({
          error: 'Introduction not found or access denied'
        }, { status: 404 });
      }

      if (introduction.status !== 'accepted') {
        return NextResponse.json({
          error: 'Placement can only be created for accepted introductions. Current status: ' + introduction.status
        }, { status: 400 });
      }

      // Check if placement already exists for this introduction
      const existingPlacement = await prisma.placement.findFirst({
        where: { introductionId }
      });

      if (existingPlacement) {
        return NextResponse.json({
          error: 'Placement already exists for this introduction'
        }, { status: 409 });
      }
    }

    // Calculate guarantee expiration (90 days from start date)
    const guaranteeExpiresAt = new Date(startDate);
    guaranteeExpiresAt.setDate(guaranteeExpiresAt.getDate() + 90);

    // Create placement record
    const placement = await prisma.placement.create({
      data: {
        employerId,
        candidateId,
        jobId,
        introductionId,
        recruiterId: recruiter.id,
        offerAcceptedAt: new Date(),
        startDate: new Date(startDate),
        annualCompCents: Math.round(annualCompensation * 100),
        feeCents: Math.round(feeAmount * 100),
        msaSnapshot: msaSnapshot || {},
        guaranteeExpiresAt,
        status: 'active'
      }
    });

    return NextResponse.json({
      message: 'Placement recorded successfully',
      data: placement
    });

  } catch (error) {
    console.error('Error in POST /api/recruiters/placements:', error);
    return NextResponse.json({ error: 'Failed to record placement' }, { status: 500 });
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
    const { placementId, status, notes } = body;

    if (!placementId) {
      return NextResponse.json({ error: 'Placement ID is required' }, { status: 400 });
    }

    // Update placement
    const updatedPlacement = await prisma.placement.update({
      where: { id: placementId },
      data: {
        status: status || undefined,
        // notes would be stored in a separate notes table or field
      }
    });

    return NextResponse.json({
      message: 'Placement updated successfully',
      data: updatedPlacement
    });

  } catch (error) {
    console.error('Error in PATCH /api/recruiters/placements:', error);
    return NextResponse.json({ error: 'Failed to update placement' }, { status: 500 });
  }
}
