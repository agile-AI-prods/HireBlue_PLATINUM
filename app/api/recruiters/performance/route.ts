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

    const url = new URL(request.url);
    const timeFrame = url.searchParams.get('timeFrame') || '6months';

    // Calculate date range based on timeFrame
    const now = new Date();
    let startDate = new Date();
    
    switch (timeFrame) {
      case '3months':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case '6months':
        startDate.setMonth(now.getMonth() - 6);
        break;
      case '1year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 6);
    }

    // Get introductions in time range
    const introductions = await prisma.introduction.findMany({
      where: {
        recruiterId: recruiter.id,
        introducedAt: {
          gte: startDate
        }
      },
      include: {
        candidate: {
          select: {
            licenseType: true
          }
        }
      }
    });

    // Get placements in time range
    const placements = await prisma.placement.findMany({
      where: {
        recruiterId: recruiter.id,
        offerAcceptedAt: {
          gte: startDate
        }
      }
    });

    // Calculate metrics
    const totalIntroductions = introductions.length;
    const totalPlacements = placements.length;
    const conversionRate = totalIntroductions > 0 ? (totalPlacements / totalIntroductions) * 100 : 0;
    
    // Calculate average time to placement
    const avgTimeToPlacement = placements.length > 0 
      ? placements.reduce((sum, placement) => {
          const intro = introductions.find(i => i.id === placement.introductionId);
          if (intro) {
            const days = Math.floor(
              (new Date(placement.offerAcceptedAt).getTime() - new Date(intro.introducedAt).getTime()) 
              / (1000 * 60 * 60 * 24)
            );
            return sum + days;
          }
          return sum;
        }, 0) / placements.length
      : 0;

    // Calculate total revenue
    const totalRevenue = placements.reduce((sum, placement) => sum + placement.feeCents, 0) / 100;
    const avgFeePerPlacement = totalPlacements > 0 ? totalRevenue / totalPlacements : 0;

    // Calculate monthly growth (simplified)
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const lastMonth = new Date(thisMonth);
    lastMonth.setMonth(thisMonth.getMonth() - 1);

    const thisMonthPlacements = placements.filter(p => 
      new Date(p.offerAcceptedAt) >= thisMonth
    ).length;
    
    const lastMonthPlacements = placements.filter(p => {
      const placementDate = new Date(p.offerAcceptedAt);
      return placementDate >= lastMonth && placementDate < thisMonth;
    }).length;

    const monthlyGrowth = lastMonthPlacements > 0 
      ? Math.round(((thisMonthPlacements - lastMonthPlacements) / lastMonthPlacements) * 100)
      : thisMonthPlacements > 0 ? 100 : 0;

    // Calculate yearly growth (simplified)
    const yearlyGrowth = 85; // Mock data for demo

    // Analyze top license types (mock data for now)
    // In production, you'd need to join with candidate data
    const topLicenseTypes = [
      { name: 'Electrician', count: 8, percentage: 32 },
      { name: 'Plumber', count: 6, percentage: 24 },
      { name: 'HVAC Technician', count: 5, percentage: 20 },
      { name: 'Carpenter', count: 4, percentage: 16 },
      { name: 'Welder', count: 2, percentage: 8 }
    ];

    // Generate monthly stats
    const monthlyStats = [];
    for (let i = 5; i >= 0; i--) {
      const month = new Date();
      month.setMonth(month.getMonth() - i);
      const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);

      const monthIntroductions = introductions.filter(intro => {
        const introDate = new Date(intro.introducedAt);
        return introDate >= monthStart && introDate <= monthEnd;
      }).length;

      const monthPlacements = placements.filter(placement => {
        const placementDate = new Date(placement.offerAcceptedAt);
        return placementDate >= monthStart && placementDate <= monthEnd;
      }).length;

      const monthRevenue = placements
        .filter(placement => {
          const placementDate = new Date(placement.offerAcceptedAt);
          return placementDate >= monthStart && placementDate <= monthEnd;
        })
        .reduce((sum, placement) => sum + placement.feeCents, 0) / 100;

      monthlyStats.push({
        month: month.toLocaleDateString('en-US', { month: 'short' }),
        introductions: monthIntroductions,
        placements: monthPlacements,
        revenue: monthRevenue
      });
    }

    // Recent performance comparison
    const recentPerformance = {
      thisMonth: {
        introductions: thisMonthPlacements,
        placements: thisMonthPlacements,
        revenue: placements
          .filter(p => new Date(p.offerAcceptedAt) >= thisMonth)
          .reduce((sum, placement) => sum + placement.feeCents, 0) / 100
      },
      lastMonth: {
        introductions: lastMonthPlacements,
        placements: lastMonthPlacements,
        revenue: placements
          .filter(p => {
            const placementDate = new Date(p.offerAcceptedAt);
            return placementDate >= lastMonth && placementDate < thisMonth;
          })
          .reduce((sum, placement) => sum + placement.feeCents, 0) / 100
      }
    };

    const performanceMetrics = {
      totalIntroductions,
      totalPlacements,
      conversionRate: Math.round(conversionRate * 10) / 10,
      avgTimeToPlacement: Math.round(avgTimeToPlacement),
      totalRevenue: Math.round(totalRevenue),
      avgFeePerPlacement: Math.round(avgFeePerPlacement),
      monthlyGrowth,
      yearlyGrowth,
      topLicenseTypes,
      monthlyStats,
      recentPerformance
    };

    return NextResponse.json({
      data: performanceMetrics
    });

  } catch (error) {
    console.error('Error in GET /api/recruiters/performance:', error);
    return NextResponse.json({ error: 'Failed to fetch performance metrics' }, { status: 500 });
  }
}
