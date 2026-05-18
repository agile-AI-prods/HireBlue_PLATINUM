import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { matchNotificationService } from '@/lib/notifications/matchNotificationService';

/**
 * POST /api/notifications/send-match-alerts
 * Send email notifications for new high-quality matches
 * Can be triggered manually or via cron job
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        // Only admins or system cron jobs can trigger this
        if (!session?.user || (session.user.role !== 'admin' && !request.headers.get('x-cron-secret'))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json().catch(() => ({}));
        const { minScore = 70, lookbackHours = 24 } = body;

        // Get recent high-quality matches
        const cutoffDate = new Date(Date.now() - lookbackHours * 60 * 60 * 1000);

        const recentMatches = await prisma.matchScore.findMany({
            where: {
                overallScore: {
                    gte: minScore
                },
                createdAt: {
                    gte: cutoffDate
                },
                // Only get matches that haven't been notified yet
                notificationSent: false
            },
            include: {
                candidate: {
                    include: {
                        user: {
                            select: {
                                email: true,
                                name: true
                            }
                        }
                    }
                },
                job: {
                    include: {
                        employer: {
                            include: {
                                user: {
                                    select: {
                                        email: true,
                                        name: true
                                    }
                                }
                            }
                        }
                    }
                }
            },
            take: 50 // Limit to prevent overwhelming the email service
        });

        if (recentMatches.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No new matches to notify',
                count: 0
            });
        }

        // Prepare notification data
        const notifications = recentMatches.map(match => ({
            candidate: {
                email: match.candidate.user.email,
                name: match.candidate.user.name || `${match.candidate.firstName} ${match.candidate.lastName}`,
                userType: 'candidate' as const
            },
            employer: {
                email: match.job.employer.user.email,
                name: match.job.employer.user.name || match.job.employer.companyName,
                userType: 'employer' as const
            },
            matchData: {
                matchScore: Number(match.overallScore),
                candidateId: match.candidateId,
                candidateName: `${match.candidate.firstName} ${match.candidate.lastName}`,
                jobId: match.jobId,
                jobTitle: match.job.title,
                companyName: match.job.employer.companyName,
                trade: match.job.trade,
                location: match.job.location,
                candidateSalaryRange: match.candidate.expectedSalaryMin && match.candidate.expectedSalaryMax
                    ? `$${match.candidate.expectedSalaryMin.toLocaleString()} - $${match.candidate.expectedSalaryMax.toLocaleString()}`
                    : undefined,
                jobSalaryRange: match.job.salaryMin && match.job.salaryMax
                    ? `$${match.job.salaryMin.toLocaleString()} - $${match.job.salaryMax.toLocaleString()}`
                    : undefined,
            }
        }));

        // Send notifications
        const result = await matchNotificationService.sendBatchNotifications(notifications);

        // Mark matches as notified
        await prisma.matchScore.updateMany({
            where: {
                id: {
                    in: recentMatches.map(m => m.id)
                }
            },
            data: {
                notificationSent: true,
                notificationSentAt: new Date()
            }
        }).catch(err => {
            // Ignore if fields don't exist in schema
            console.log('Could not update notification status:', err.message);
        });

        return NextResponse.json({
            success: true,
            message: 'Match notifications sent',
            stats: {
                totalMatches: recentMatches.length,
                successful: result.successful,
                failed: result.failed,
                minScore,
                lookbackHours
            },
            errors: result.errors.length > 0 ? result.errors : undefined
        });

    } catch (error) {
        console.error('Error sending match alerts:', error);
        return NextResponse.json(
            { error: 'Failed to send match alerts', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

/**
 * GET /api/notifications/send-match-alerts
 * Get notification status and recent activity
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get notification stats
        const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const stats = {
            pendingNotifications: await prisma.matchScore.count({
                where: {
                    overallScore: { gte: 70 },
                    notificationSent: false,
                    createdAt: { gte: last24h }
                }
            }).catch(() => 0),
            sentLast24h: await prisma.matchScore.count({
                where: {
                    notificationSent: true,
                    notificationSentAt: { gte: last24h }
                }
            }).catch(() => 0),
            totalHighQualityMatches: await prisma.matchScore.count({
                where: {
                    overallScore: { gte: 70 }
                }
            })
        };

        return NextResponse.json({
            success: true,
            stats,
            message: `${stats.pendingNotifications} matches pending notification`
        });

    } catch (error) {
        console.error('Error fetching notification stats:', error);
        return NextResponse.json(
            { error: 'Failed to fetch stats' },
            { status: 500 }
        );
    }
}

