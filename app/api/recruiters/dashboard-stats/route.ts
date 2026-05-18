import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

export const GET = withErrorHandling(async (request: NextRequest) => {
  const session = await getServerSession(authOptions);
  const validatedSession = requireAuth(['recruiter'])(session);

  // Check if user has recruiter role and get recruiter profile
  const [user, recruiter] = await Promise.all([
    executeWithRetry(async () => {
      const { prisma } = await import('@/lib/prisma');
      return await prisma.user.findUnique({
        where: { id: validatedSession.user.id },
        select: { role: true }
      });
    }),
    executeWithRetry(async () => {
      const { prisma } = await import('@/lib/prisma');
      return await prisma.recruiter.findUnique({
        where: { userId: validatedSession.user.id },
        include: {
          introductions: {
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
          }
        }
      });
    })
  ]);

  if (user?.role !== 'recruiter') {
    return NextResponse.json({ error: 'Access denied. Recruiter role required.' }, { status: 403 });
  }

  if (!recruiter) {
    return NextResponse.json({ error: 'Recruiter profile not found' }, { status: 404 });
  }

  // Get real pipeline data
  const pipelineData = await executeWithRetry(async () => {
    const { prisma } = await import('@/lib/prisma');
    return await prisma.recruiterPipeline.findMany({
      where: { recruiterId: validatedSession.user.id },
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
        job: {
          include: {
            employer: {
              select: {
                companyName: true,
                location: true
              }
            }
          }
        }
      },
      orderBy: {
        lastAction: 'desc'
      }
    });
  });

  // Get introduction data (this is the real workflow data)
  const introductionData = await executeWithRetry(async () => {
    const { prisma } = await import('@/lib/prisma');
    return await prisma.introduction.findMany({
      where: {
        recruiterId: recruiter.id // Use recruiter.id from Recruiter table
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
  });

  // Get placements for this recruiter
  const placements = await executeWithRetry(async () => {
    const { prisma } = await import('@/lib/prisma');
    return await prisma.placement.findMany({
      where: {
        recruiterId: recruiter.id
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
  });

  // Calculate this month's statistics
  const thisMonth = new Date();
  thisMonth.setDate(1);
  thisMonth.setHours(0, 0, 0, 0);

  const nextMonth = new Date(thisMonth);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  // Filter introduction data by this month (this is the real activity)
  const thisMonthIntroductions = introductionData.filter(intro =>
    new Date(intro.introducedAt) >= thisMonth &&
    new Date(intro.introducedAt) < nextMonth
  );

  // Filter pipeline data by this month
  const thisMonthPipeline = pipelineData.filter(entry =>
    new Date(entry.createdAt) >= thisMonth &&
    new Date(entry.createdAt) < nextMonth
  );

  const thisMonthPlacements = placements.filter(placement =>
    new Date(placement.createdAt) >= thisMonth &&
    new Date(placement.createdAt) < nextMonth
  );

  // Calculate real introduction statistics (the actual workflow)
  const introductionStats = {
    total: introductionData.length,
    pending: introductionData.filter(intro => intro.status === 'pending').length,
    accepted: introductionData.filter(intro => intro.status === 'accepted').length,
    interviewing: introductionData.filter(intro => intro.status === 'interviewing').length,
    offered: introductionData.filter(intro => intro.status === 'offered').length,
    hired: introductionData.filter(intro => intro.status === 'hired').length,
    passed: introductionData.filter(intro => intro.status === 'passed').length
  };

  // Calculate pipeline statistics (secondary data)
  const pipelineStats = {
    new: pipelineData.filter(entry => entry.status === 'new').length,
    screening: pipelineData.filter(entry => entry.status === 'screening').length,
    interview: pipelineData.filter(entry => entry.status === 'interview').length,
    offer: pipelineData.filter(entry => entry.status === 'offer').length,
    placed: pipelineData.filter(entry => entry.status === 'placed').length,
    rejected: pipelineData.filter(entry => entry.status === 'rejected').length
  };

  // Calculate this month's activity
  const thisMonthStats = {
    introductions: thisMonthIntroductions.length,
    interviews: thisMonthIntroductions.filter(intro => intro.status === 'interviewing').length,
    offers: thisMonthIntroductions.filter(intro => intro.status === 'offered').length,
    placements: thisMonthIntroductions.filter(intro => intro.status === 'hired').length
  };

  const stats = {
    profile: {
      firstName: recruiter.firstName,
      lastName: recruiter.lastName,
      title: recruiter.title,
      territory: recruiter.territory,
      commission: recruiter.commission,
      totalPlacements: introductionStats.hired, // Use real hired count
      totalRevenue: thisMonthPlacements.reduce((sum, p) => sum + p.feeCents, 0) / 100,
      avgTimeToPlacement: recruiter.avgTimeToPlacement || 0,
      industries: recruiter.industries,
      jobTypes: recruiter.jobTypes,
      licenseTypes: recruiter.licenseTypes,
    },

    // Current period stats using real introduction data
    thisMonth: {
      introductions: thisMonthStats.introductions,
      interviews: thisMonthStats.interviews,
      offers: thisMonthStats.offers,
      placements: thisMonthStats.placements,
      revenue: thisMonthPlacements.reduce((sum, p) => sum + p.feeCents, 0) / 100
    },

    // Pipeline stats using introduction workflow
    pipeline: {
      active: introductionStats.accepted + introductionStats.interviewing, // Accepted + Interviewing
      interviewing: introductionStats.interviewing,
      offerStage: introductionStats.offered,
      pending: introductionStats.pending
    },

    // Recent activity from introductions
    recentIntroductions: introductionData.slice(0, 6).map(intro => ({
      id: intro.id,
      candidateName: `${intro.candidate.firstName} ${intro.candidate.lastName}`,
      candidateTitle: intro.candidate.title,
      candidateLocation: intro.candidate.location,
      candidateLicense: `${intro.candidate.licenseType} - ${intro.candidate.licenseState}`,
      companyName: intro.employer.companyName,
      companyLocation: intro.employer.location,
      introducedAt: intro.introducedAt,
      method: intro.method,
      status: intro.status, // Add status for better tracking
      daysAgo: Math.floor((Date.now() - new Date(intro.introducedAt).getTime()) / (1000 * 60 * 60 * 24))
    })),

    recentPlacements: placements.slice(0, 6).map(placement => ({
      id: placement.id,
      feeCents: placement.feeCents,
      feeAmount: placement.feeCents / 100,
      offerAcceptedAt: placement.offerAcceptedAt,
      startDate: placement.startDate,
      status: placement.status,
      daysAgo: Math.floor((Date.now() - new Date(placement.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    })),

    // Performance metrics using real data
    performance: {
      conversionRate: introductionData.length > 0
        ? Math.round((introductionStats.hired / introductionData.length) * 100)
        : 0,
      avgDaysToPlacement: recruiter.avgTimeToPlacement || 0,
      thisMonthGrowth: {
        introductions: thisMonthStats.introductions,
        placements: thisMonthStats.placements
      }
    }
  };

  return NextResponse.json({ data: stats });
});
