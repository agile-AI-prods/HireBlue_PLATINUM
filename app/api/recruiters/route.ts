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

    // Check if user has recruiter role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role !== 'recruiter') {
      return NextResponse.json({ error: 'Access denied. Recruiter role required.' }, { status: 403 });
    }

    const recruiter = await prisma.recruiter.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        },
        introductions: {
          include: {
            candidate: {
              select: {
                firstName: true,
                lastName: true,
                title: true,
                location: true
              }
            },
            employer: {
              select: {
                companyName: true
              }
            }
          },
          orderBy: {
            introducedAt: 'desc'
          },
          take: 10
        }
      }
    });

    return NextResponse.json({ data: recruiter });
  } catch (error) {
    console.error('Error in GET /api/recruiters:', error);
    return NextResponse.json({ error: 'Failed to fetch recruiter data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has recruiter role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role !== 'recruiter') {
      return NextResponse.json({ error: 'Access denied. Recruiter role required.' }, { status: 403 });
    }

    const body = await request.json();

    // Extract and validate the data
    const {
      firstName,
      lastName,
      phone,
      title,
      territory,
      commission,
      totalPlacements,
      totalRevenue,
      avgTimeToPlacement,
      monthlySubmittals,
      monthlyInterviews,
      monthlyOffers,
      industries,
      jobTypes,
      licenseTypes
    } = body;

    const recruiter = await prisma.recruiter.upsert({
      where: { userId: session.user.id },
      update: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(title !== undefined && { title }),
        ...(territory !== undefined && { territory }),
        ...(commission !== undefined && { commission }),
        ...(totalPlacements !== undefined && { totalPlacements }),
        ...(totalRevenue !== undefined && { totalRevenue }),
        ...(avgTimeToPlacement !== undefined && { avgTimeToPlacement }),
        ...(monthlySubmittals !== undefined && { monthlySubmittals }),
        ...(monthlyInterviews !== undefined && { monthlyInterviews }),
        ...(monthlyOffers !== undefined && { monthlyOffers }),
        ...(industries !== undefined && { industries }),
        ...(jobTypes !== undefined && { jobTypes }),
        ...(licenseTypes !== undefined && { licenseTypes }),
        updatedAt: new Date()
      },
      create: {
        userId: session.user.id,
        firstName: firstName || 'Recruiter',
        lastName: lastName || 'User',
        phone,
        title,
        territory,
        commission,
        totalPlacements: totalPlacements || 0,
        totalRevenue: totalRevenue || 0,
        avgTimeToPlacement,
        monthlySubmittals: monthlySubmittals || 0,
        monthlyInterviews: monthlyInterviews || 0,
        monthlyOffers: monthlyOffers || 0,
        industries: industries || [],
        jobTypes: jobTypes || [],
        licenseTypes: licenseTypes || []
      }
    });

    return NextResponse.json({ 
      data: recruiter,
      message: 'Recruiter profile updated successfully' 
    });
  } catch (error) {
    console.error('Error in POST /api/recruiters:', error);
    return NextResponse.json({ error: 'Failed to update recruiter profile' }, { status: 500 });
  }
}
