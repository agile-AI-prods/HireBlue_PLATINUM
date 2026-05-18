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

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Get system statistics
    const [
      totalUsers,
      totalCandidates,
      totalEmployers,
      totalRecruiters,
      totalJobs,
      totalApplications,
      totalIntroductions,
      totalPlacements,
      recentActivities,
      systemHealth
    ] = await Promise.all([
      // User counts
      prisma.user.count(),
      prisma.candidate.count(),
      prisma.employer.count(),
      prisma.recruiter.count(),

      // Job counts
      prisma.job.count(),
      prisma.application.count(),
      prisma.introduction.count(),
      prisma.placement.count(),

      // Recent activities (last 24 hours)
      prisma.user.findMany({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      }),

      // System health (mock for now)
      Promise.resolve({
        uptime: '99.9%',
        avgResponseTime: '1.2s',
        apiCalls: Math.floor(Math.random() * 1000) + 500,
        lastUpdated: new Date().toISOString()
      })
    ]);

    // Calculate growth percentages based on recent activity
    // Get counts from 7 days ago for comparison
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [
      usersLastWeek,
      candidatesLastWeek,
      employersLastWeek,
      jobsLastWeek
    ] = await Promise.all([
      prisma.user.count({ where: { createdAt: { lt: sevenDaysAgo } } }),
      prisma.candidate.count({ where: { createdAt: { lt: sevenDaysAgo } } }),
      prisma.employer.count({ where: { createdAt: { lt: sevenDaysAgo } } }),
      prisma.job.count({ where: { createdAt: { lt: sevenDaysAgo } } })
    ]);

    const calculateGrowth = (current: number, previous: number): string => {
      if (previous === 0) return current > 0 ? '+100%' : '0%';
      const growth = ((current - previous) / previous) * 100;
      return growth > 0 ? `+${growth.toFixed(1)}%` : `${growth.toFixed(1)}%`;
    };

    const stats = {
      overview: {
        totalUsers,
        totalCandidates,
        totalEmployers,
        totalRecruiters,
        totalJobs,
        totalApplications,
        totalIntroductions,
        totalPlacements
      },
      growth: {
        users: calculateGrowth(totalUsers, usersLastWeek),
        candidates: calculateGrowth(totalCandidates, candidatesLastWeek),
        employers: calculateGrowth(totalEmployers, employersLastWeek),
        jobs: calculateGrowth(totalJobs, jobsLastWeek)
      },
      recentActivities: recentActivities.map(activity => ({
        id: activity.id,
        user: activity.name || activity.email,
        action: 'Account created',
        details: `New ${activity.role} account`,
        time: getTimeAgo(activity.createdAt),
        type: 'registration',
        status: 'success'
      })),
      systemHealth,
      notifications: [
        {
          id: 1,
          title: "System Status",
          message: "All systems operational",
          time: "Just now",
          type: "success",
          icon: "la-check-circle"
        },
        {
          id: 2,
          title: "New Users",
          message: `${recentActivities.length} new users in the last 24 hours`,
          time: "1 hour ago",
          type: "info",
          icon: "la-user-plus"
        }
      ]
    };

    return NextResponse.json({ data: stats });

  } catch (error) {
    console.error('Error in GET /api/admin/dashboard-stats:', error);
    return NextResponse.json({
      error: 'Failed to fetch admin dashboard statistics'
    }, { status: 500 });
  }
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hours ago`;

  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} days ago`;
}
