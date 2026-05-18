import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * Update recruiter statistics based on actual placement data
 */
export async function updateRecruiterStats(recruiterId: string) {
    try {
        // Get all placements for this recruiter
        const placements = await executeWithRetry(async () => {
            return await prisma.placement.findMany({
                where: { recruiterId },
                select: {
                    feeCents: true,
                    createdAt: true,
                    status: true
                }
            });
        }, 'Fetch recruiter placements');

        // Calculate statistics
        const totalPlacements = placements.length;
        const totalRevenue = placements.reduce((sum, p) => sum + p.feeCents, 0) / 100; // Convert cents to dollars

        // Calculate average time to placement (from first placement to most recent)
        let avgTimeToPlacement = 0;
        if (placements.length > 0) {
            const sortedPlacements = placements.sort((a, b) =>
                new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );

            const firstPlacement = sortedPlacements[0];
            const lastPlacement = sortedPlacements[sortedPlacements.length - 1];

            if (placements.length === 1) {
                avgTimeToPlacement = 0; // Single placement, no average
            } else {
                const totalDays = Math.floor(
                    (new Date(lastPlacement.createdAt).getTime() - new Date(firstPlacement.createdAt).getTime()) /
                    (1000 * 60 * 60 * 24)
                );
                avgTimeToPlacement = Math.round(totalDays / (placements.length - 1));
            }
        }

        // Update recruiter record
        await executeWithRetry(async () => {
            return await prisma.recruiter.update({
                where: { id: recruiterId },
                data: {
                    totalPlacements,
                    totalRevenue,
                    avgTimeToPlacement
                }
            });
        }, 'Update recruiter statistics');

        console.log(`✅ Updated recruiter ${recruiterId} stats: ${totalPlacements} placements, $${totalRevenue} revenue`);

        return {
            totalPlacements,
            totalRevenue,
            avgTimeToPlacement
        };

    } catch (error) {
        console.error(`❌ Failed to update recruiter ${recruiterId} stats:`, error);
        throw error;
    }
}

/**
 * Update statistics for all recruiters
 */
export async function updateAllRecruiterStats() {
    try {
        console.log('🔄 Starting bulk recruiter stats update...');

        const recruiters = await executeWithRetry(async () => {
            return await prisma.recruiter.findMany({
                select: { id: true, firstName: true, lastName: true }
            });
        }, 'Fetch all recruiters');

        let updated = 0;
        let errors = 0;

        for (const recruiter of recruiters) {
            try {
                await updateRecruiterStats(recruiter.id);
                updated++;
            } catch (error) {
                console.error(`Failed to update stats for recruiter ${recruiter.firstName} ${recruiter.lastName}:`, error);
                errors++;
            }
        }

        console.log(`✅ Bulk update complete: ${updated} updated, ${errors} errors`);

        return {
            total: recruiters.length,
            updated,
            errors
        };

    } catch (error) {
        console.error('❌ Failed to update all recruiter stats:', error);
        throw error;
    }
}

/**
 * Get real-time recruiter statistics (from placement data)
 */
export async function getRecruiterStats(recruiterId: string) {
    try {
        const placements = await executeWithRetry(async () => {
            return await prisma.placement.findMany({
                where: { recruiterId },
                select: {
                    feeCents: true,
                    createdAt: true,
                    status: true
                }
            });
        }, 'Fetch recruiter placements for stats');

        const totalPlacements = placements.length;
        const totalRevenue = placements.reduce((sum, p) => sum + p.feeCents, 0) / 100;

        // Calculate average time to placement
        let avgTimeToPlacement = 0;
        if (placements.length > 1) {
            const sortedPlacements = placements.sort((a, b) =>
                new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );

            const firstPlacement = sortedPlacements[0];
            const lastPlacement = sortedPlacements[sortedPlacements.length - 1];

            const totalDays = Math.floor(
                (new Date(lastPlacement.createdAt).getTime() - new Date(firstPlacement.createdAt).getTime()) /
                (1000 * 60 * 60 * 24)
            );
            avgTimeToPlacement = Math.round(totalDays / (placements.length - 1));
        }

        return {
            totalPlacements,
            totalRevenue,
            avgTimeToPlacement
        };

    } catch (error) {
        console.error(`Failed to get recruiter stats for ${recruiterId}:`, error);
        return {
            totalPlacements: 0,
            totalRevenue: 0,
            avgTimeToPlacement: 0
        };
    }
}
