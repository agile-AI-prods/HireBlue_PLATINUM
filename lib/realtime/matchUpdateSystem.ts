/**
 * Real-time Match Score Updates and Notifications System
 * Implements live updates when candidates/jobs change and triggers recalculation
 */

import { prisma } from '@/lib/prisma';
import { scheduleMatchRecalculation } from '@/lib/jobs/matchRecalculationJob';
import { scheduleAutomaticPipelineRefresh } from '@/lib/jobs/pipelineManager';

export interface MatchUpdateTrigger {
    type: 'candidate_update' | 'job_update' | 'employer_update' | 'assessment_complete' | 'job_posted';
    entityId: string;
    changes: string[];
    priority: 'low' | 'medium' | 'high';
    affectedMatches?: number;
}

export interface NotificationRule {
    id: string;
    userId: string;
    type: 'match_score_change' | 'new_high_match' | 'pipeline_update' | 'application_update';
    conditions: {
        minScoreChange?: number;
        minScore?: number;
        trades?: string[];
        industries?: string[];
    };
    frequency: 'immediate' | 'hourly' | 'daily';
    enabled: boolean;
}

/**
 * Handle real-time updates when entities change
 */
export async function handleEntityUpdate(trigger: MatchUpdateTrigger): Promise<void> {
    try {
        console.log(`🔄 Processing entity update:`, trigger);

        // Determine which matches need recalculation
        const recalculationScope = await determineRecalculationScope(trigger);

        if (recalculationScope.totalAffected === 0) {
            console.log(`⏭️ No matches affected by ${trigger.type} for ${trigger.entityId}`);
            return;
        }

        // Schedule match recalculation based on priority
        const jobId = await scheduleMatchRecalculation(
            recalculationScope.scope,
            recalculationScope.targetId,
            recalculationScope.trade
        );

        // If high priority, also refresh recruiter pipelines
        if (trigger.priority === 'high') {
            await scheduleAutomaticPipelineRefresh({
                topMatchesPerEmployer: 3,
                minMatchScore: 75,
                prioritizeRecent: true,
            });
        }

        // Create notifications for affected users
        await createMatchUpdateNotifications(trigger, recalculationScope);

        console.log(`✅ Entity update processed: ${trigger.type} -> Job ${jobId}`);

    } catch (error) {
        console.error(`❌ Failed to handle entity update:`, error);
    }
}

/**
 * Determine which matches need recalculation based on the update
 */
async function determineRecalculationScope(trigger: MatchUpdateTrigger): Promise<{
    scope: 'candidate' | 'employer' | 'trade' | 'all';
    targetId?: string;
    trade?: string;
    totalAffected: number;
}> {
    switch (trigger.type) {
        case 'candidate_update': {
            // Get candidate's trade and count affected jobs
            const candidate = await prisma.candidate.findUnique({
                where: { id: trigger.entityId },
                select: { licenseType: true }
            });

            if (!candidate) return { scope: 'all', totalAffected: 0 };

            const affectedJobs = await prisma.job.count({
                where: {
                    ...(candidate.licenseType && { trade: candidate.licenseType }),
                    status: 'active'
                }
            });

            return {
                scope: 'candidate',
                targetId: trigger.entityId,
                trade: candidate.licenseType || undefined,
                totalAffected: affectedJobs
            };
        }

        case 'job_update':
        case 'job_posted': {
            // Get job's trade and employer
            const job = await prisma.job.findUnique({
                where: { id: trigger.entityId },
                select: { trade: true, employerId: true }
            });

            if (!job) return { scope: 'all', totalAffected: 0 };

            const affectedCandidates = await prisma.candidate.count({
                where: {
                    licenseType: job.trade,
                    assessmentCompleted: true
                }
            });

            return {
                scope: 'employer',
                targetId: job.employerId,
                trade: job.trade,
                totalAffected: affectedCandidates
            };
        }

        case 'employer_update': {
            // Count all active jobs for this employer
            const affectedJobs = await prisma.job.count({
                where: {
                    employerId: trigger.entityId,
                    status: 'active'
                }
            });

            return {
                scope: 'employer',
                targetId: trigger.entityId,
                totalAffected: affectedJobs * 10 // Estimate candidates per job
            };
        }

        case 'assessment_complete': {
            // When candidate completes assessment, recalculate all their potential matches
            const candidate = await prisma.candidate.findUnique({
                where: { id: trigger.entityId },
                select: { licenseType: true }
            });

            if (!candidate) return { scope: 'all', totalAffected: 0 };

            const affectedJobs = await prisma.job.count({
                where: {
                    ...(candidate.licenseType && { trade: candidate.licenseType }),
                    status: 'active'
                }
            });

            return {
                scope: 'candidate',
                targetId: trigger.entityId,
                trade: candidate.licenseType || undefined,
                totalAffected: affectedJobs
            };
        }

        default:
            return { scope: 'all', totalAffected: 0 };
    }
}

/**
 * Create notifications for users affected by match updates
 */
async function createMatchUpdateNotifications(
    trigger: MatchUpdateTrigger,
    scope: { scope: string; targetId?: string; trade?: string; totalAffected: number }
): Promise<void> {
    try {
        // Get notification rules for affected users
        const notificationRules = await getActiveNotificationRules(trigger, scope);

        for (const rule of notificationRules) {
            // Check if notification should be sent based on frequency
            const shouldSend = await shouldSendNotification(rule);
            if (!shouldSend) continue;

            // Create notification
            await createNotification({
                userId: rule.userId,
                type: getNotificationType(trigger.type),
                title: getNotificationTitle(trigger),
                message: getNotificationMessage(trigger, scope),
                data: {
                    trigger,
                    scope,
                    ruleId: rule.id,
                }
            });

            // Update last notification time
            await updateLastNotificationTime(rule.id);
        }

    } catch (error) {
        console.error('Failed to create match update notifications:', error);
    }
}

/**
 * Get active notification rules for the update
 */
async function getActiveNotificationRules(
    trigger: MatchUpdateTrigger,
    scope: any
): Promise<NotificationRule[]> {
    // This would query a NotificationRules table (to be added to schema)
    // For now, return mock rules for admins and recruiters
    const users = await prisma.user.findMany({
        where: {
            role: { in: ['admin', 'recruiter'] },
        },
        select: { id: true, role: true }
    });

    return users.map(user => ({
        id: `rule_${user.id}`,
        userId: user.id,
        type: 'match_score_change',
        conditions: {
            minScoreChange: 10,
            minScore: 70,
            trades: scope.trade ? [scope.trade] : undefined,
        },
        frequency: trigger.priority === 'high' ? 'immediate' : 'hourly',
        enabled: true,
    }));
}

/**
 * Check if notification should be sent based on frequency rules
 */
async function shouldSendNotification(rule: NotificationRule): Promise<boolean> {
    if (rule.frequency === 'immediate') return true;

    // Check last notification time from database
    // For now, always return true for demo
    return true;
}

/**
 * Create a notification record
 */
async function createNotification(data: {
    userId: string;
    type: string;
    title: string;
    message: string;
    data?: any;
}): Promise<void> {
    await prisma.notification.create({
        data: {
            userId: data.userId,
            type: data.type,
            title: data.title,
            message: data.message,
            data: data.data || {},
            read: false,
        }
    });

    console.log('Notification created:', data.title);
}

/**
 * Update last notification time for a rule
 */
async function updateLastNotificationTime(ruleId: string): Promise<void> {
    // This would update a NotificationRules table
    // For now, just log
    console.log(`📧 Updated last notification time for rule ${ruleId}`);
}

/**
 * Get notification type based on trigger type
 */
function getNotificationType(triggerType: string): string {
    switch (triggerType) {
        case 'assessment_complete':
            return 'new_candidate_ready';
        case 'job_posted':
            return 'new_job_posted';
        case 'candidate_update':
        case 'job_update':
            return 'match_score_update';
        default:
            return 'system_update';
    }
}

/**
 * Get notification title based on trigger
 */
function getNotificationTitle(trigger: MatchUpdateTrigger): string {
    switch (trigger.type) {
        case 'assessment_complete':
            return 'New Candidate Ready for Matching';
        case 'job_posted':
            return 'New Job Posted - Matches Available';
        case 'candidate_update':
            return 'Candidate Profile Updated';
        case 'job_update':
            return 'Job Requirements Updated';
        case 'employer_update':
            return 'Employer Culture Profile Updated';
        default:
            return 'System Update';
    }
}

/**
 * Get notification message based on trigger and scope
 */
function getNotificationMessage(trigger: MatchUpdateTrigger, scope: any): string {
    const affectedText = scope.totalAffected > 0
        ? ` affecting ${scope.totalAffected} potential matches`
        : '';

    switch (trigger.type) {
        case 'assessment_complete':
            return `A ${scope.trade || 'new'} candidate has completed their assessment and is ready for matching${affectedText}.`;
        case 'job_posted':
            return `A new ${scope.trade || ''} job has been posted${affectedText}.`;
        case 'candidate_update':
            return `A candidate profile has been updated${affectedText}. Match scores are being recalculated.`;
        case 'job_update':
            return `Job requirements have been updated${affectedText}. Match scores are being recalculated.`;
        case 'employer_update':
            return `An employer's culture profile has been updated${affectedText}. Match scores are being recalculated.`;
        default:
            return `System update detected${affectedText}.`;
    }
}

/**
 * Trigger match updates when candidate assessment is completed
 */
export async function onCandidateAssessmentComplete(candidateId: string): Promise<void> {
    await handleEntityUpdate({
        type: 'assessment_complete',
        entityId: candidateId,
        changes: ['quadrant_scores'],
        priority: 'high',
    });
}

/**
 * Trigger match updates when job is posted
 */
export async function onJobPosted(jobId: string): Promise<void> {
    await handleEntityUpdate({
        type: 'job_posted',
        entityId: jobId,
        changes: ['new_job'],
        priority: 'high',
    });
}

/**
 * Trigger match updates when candidate profile changes
 */
export async function onCandidateProfileUpdate(
    candidateId: string,
    changes: string[]
): Promise<void> {
    const priority = changes.some(change =>
        ['licenseType', 'location', 'expectedSalary', 'maxCommuteMiles'].includes(change)
    ) ? 'high' : 'medium';

    await handleEntityUpdate({
        type: 'candidate_update',
        entityId: candidateId,
        changes,
        priority,
    });
}

/**
 * Trigger match updates when job requirements change
 */
export async function onJobUpdate(jobId: string, changes: string[]): Promise<void> {
    const priority = changes.some(change =>
        ['trade', 'salaryMin', 'salaryMax', 'location', 'requiredCertifications'].includes(change)
    ) ? 'high' : 'medium';

    await handleEntityUpdate({
        type: 'job_update',
        entityId: jobId,
        changes,
        priority,
    });
}

/**
 * Trigger match updates when employer culture profile changes
 */
export async function onEmployerCultureUpdate(employerId: string): Promise<void> {
    await handleEntityUpdate({
        type: 'employer_update',
        entityId: employerId,
        changes: ['culture_quadrants'],
        priority: 'medium',
    });
}

/**
 * Get real-time match updates for a user
 */
export async function getRealtimeMatchUpdates(
    userId: string,
    filters: {
        limit?: number;
        unreadOnly?: boolean;
        types?: string[];
    } = {}
): Promise<any[]> {
    // TODO: Uncomment after running database migration
    return [];

    // const notifications = await prisma.notification.findMany({
    //     where: {
    //         userId,
    //         ...(filters.unreadOnly && { read: false }),
    //         ...(filters.types && { type: { in: filters.types } }),
    //     },
    //     orderBy: { createdAt: 'desc' },
    //     take: filters.limit || 50,
    // });

    // return notifications;
}

/**
 * Mark notifications as read
 */
export async function markNotificationsAsRead(
    userId: string,
    notificationIds?: string[]
): Promise<void> {
    await prisma.notification.updateMany({
        where: {
            userId,
            ...(notificationIds && { id: { in: notificationIds } }),
        },
        data: {
            read: true,
            updatedAt: new Date(),
        }
    });
}

/**
 * Get notification statistics for a user
 */
export async function getNotificationStats(userId: string): Promise<{
    total: number;
    unread: number;
    byType: Record<string, number>;
    recent: number; // Last 24 hours
}> {
    const [total, unread, byType, recent] = await Promise.all([
        prisma.notification.count({ where: { userId } }),
        prisma.notification.count({ where: { userId, read: false } }),
        prisma.notification.groupBy({
            by: ['type'],
            where: { userId },
            _count: { type: true },
        }),
        prisma.notification.count({
            where: {
                userId,
                createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
            }
        }),
    ]);

    const typeStats = byType.reduce((acc, item) => {
        acc[item.type] = item._count.type;
        return acc;
    }, {} as Record<string, number>);

    return {
        total,
        unread,
        byType: typeStats,
        recent,
    };
}

/**
 * Get notifications for a user with filtering
 */
export async function getNotifications(
    userId: string,
    filters: {
        limit?: number;
        unreadOnly?: boolean;
        types?: string[];
    } = {}
): Promise<any[]> {
    const { limit = 50, unreadOnly = false, types } = filters;

    return await prisma.notification.findMany({
        where: {
            userId,
            ...(unreadOnly && { read: false }),
            ...(types && { type: { in: types } }),
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
    });
}
