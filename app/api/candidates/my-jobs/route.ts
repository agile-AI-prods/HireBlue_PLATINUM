import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

/**
 * GET /api/candidates/my-jobs
 * Get all job-related activities for the candidate (applications + offers)
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['candidate'])(session);

    // Verify user is a candidate with retry logic
    const candidate = await executeWithRetry(async () => {
        return await prisma.candidate.findUnique({
            where: { userId: validatedSession.user.id },
            select: { id: true }
        });
    }, 'Find candidate profile');

    if (!candidate) {
        return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
    }

    // Get URL parameters for filtering
    const url = new URL(request.url);
    const statusFilter = url.searchParams.get('status') || 'all';
    const sourceFilter = url.searchParams.get('source') || 'all'; // 'application', 'offer', 'all'

    // Fetch direct applications with retry logic
    const applications = await executeWithRetry(async () => {
        return await prisma.application.findMany({
            where: { candidateId: candidate.id },
            include: {
                job: {
                    include: {
                        employer: {
                            select: {
                                companyName: true,
                                location: true,
                                industry: true
                            }
                        }
                    }
                }
            },
            orderBy: { appliedAt: 'desc' }
        });
    }, 'Fetch applications');

    // Fetch recruiter introductions/offers with retry logic
    const introductions = await executeWithRetry(async () => {
        return await prisma.introduction.findMany({
            where: {
                candidateId: candidate.id,
                status: { in: ['offered', 'hired', 'rejected', 'accepted'] }
            },
            include: {
                employer: {
                    select: {
                        companyName: true,
                        location: true,
                        industry: true
                    }
                },
                job: {
                    select: {
                        title: true,
                        salaryMin: true,
                        salaryMax: true,
                        location: true,
                        shiftPatterns: true,
                        additionalRequirements: true,
                        description: true
                    }
                },
                recruiter: {
                    select: {
                        firstName: true,
                        lastName: true,
                        user: {
                            select: { email: true }
                        }
                    }
                }
            },
            orderBy: { introducedAt: 'desc' }
        });
    }, 'Fetch introductions');

    // Transform applications to unified format
    const unifiedApplications = applications.map(app => {
        return {
            id: `app_${app.id}`,
            source: 'application',
            sourceLabel: 'Direct Application',
            status: app.status,
            statusLabel: getStatusLabel(app.status, 'application'),
            appliedAt: app.appliedAt,
            company: {
                name: app.job.employer.companyName,
                location: app.job.employer.location,
                industry: app.job.employer.industry
            },
            job: {
                title: app.job.title,
                location: app.job.location,
                salary: app.job.salaryMin && app.job.salaryMax
                    ? Math.round((app.job.salaryMin.toNumber() + app.job.salaryMax.toNumber()) / 2)
                    : app.job.salaryMin?.toNumber() || 0,
                salaryRange: app.job.salaryMin && app.job.salaryMax
                    ? `$${app.job.salaryMin.toNumber().toLocaleString()} - $${app.job.salaryMax.toNumber().toLocaleString()}`
                    : app.job.salaryMin ? `$${app.job.salaryMin.toNumber().toLocaleString()}+` : 'Not specified'
            },
            recruiter: null,
            canRespond: false,
            isExpired: false,
            daysLeft: 0
        };
    });

    // Transform introductions to unified format
    const unifiedIntroductions = introductions.map(intro => {
        const offeredSalary = intro.job?.salaryMin && intro.job?.salaryMax
            ? Math.round((intro.job.salaryMin.toNumber() + intro.job.salaryMax.toNumber()) / 2)
            : intro.job?.salaryMin?.toNumber() || 0;

        // Calculate offer expiration for offered status
        let isExpired = false;
        let daysLeft = 0;
        let canRespond = false;

        if (intro.status === 'offered') {
            const offerDate = intro.respondedAt || intro.introducedAt;
            const expiresAt = new Date(offerDate.getTime() + 7 * 24 * 60 * 60 * 1000);
            isExpired = new Date() > expiresAt;
            daysLeft = isExpired ? 0 : Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
            canRespond = !isExpired;
        }

        return {
            id: `intro_${intro.id}`,
            source: 'offer',
            sourceLabel: 'Recruiter Introduction',
            status: isExpired ? 'expired' : intro.status,
            statusLabel: getStatusLabel(isExpired ? 'expired' : intro.status, 'offer'),
            appliedAt: intro.introducedAt,
            company: {
                name: intro.employer.companyName,
                location: intro.employer.location,
                industry: intro.employer.industry
            },
            job: {
                title: intro.job?.title || 'Position',
                location: intro.job?.location || 'Location TBD',
                salary: offeredSalary,
                salaryRange: intro.job?.salaryMin && intro.job?.salaryMax
                    ? `$${intro.job.salaryMin.toNumber().toLocaleString()} - $${intro.job.salaryMax.toNumber().toLocaleString()}`
                    : intro.job?.salaryMin ? `$${intro.job.salaryMin.toNumber().toLocaleString()}+` : 'Not specified'
            },
            recruiter: intro.recruiter ? {
                name: `${intro.recruiter.firstName} ${intro.recruiter.lastName}`,
                email: intro.recruiter.user.email
            } : null,
            canRespond: canRespond,
            isExpired: isExpired,
            daysLeft: daysLeft,
            introductionId: intro.id
        };
    });

    // Combine and sort by date
    let allJobs = [...unifiedApplications, ...unifiedIntroductions];
    allJobs.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());

    // Apply filters
    if (sourceFilter !== 'all') {
        allJobs = allJobs.filter(job => job.source === sourceFilter);
    }

    if (statusFilter !== 'all') {
        if (statusFilter === 'active') {
            allJobs = allJobs.filter(job =>
                ['applied', 'pending', 'reviewed', 'shortlisted', 'offered', 'accepted'].includes(job.status)
            );
        } else if (statusFilter === 'completed') {
            allJobs = allJobs.filter(job =>
                ['hired', 'approved', 'placed'].includes(job.status)
            );
        } else if (statusFilter === 'closed') {
            allJobs = allJobs.filter(job =>
                ['rejected', 'expired'].includes(job.status)
            );
        } else {
            allJobs = allJobs.filter(job => job.status === statusFilter);
        }
    }

    // Calculate summary statistics
    const summary = {
        total: unifiedApplications.length + unifiedIntroductions.length,
        applications: unifiedApplications.length,
        offers: unifiedIntroductions.length,
        active: allJobs.filter(job =>
            ['applied', 'pending', 'reviewed', 'shortlisted', 'offered', 'accepted'].includes(job.status)
        ).length,
        completed: allJobs.filter(job =>
            ['hired', 'approved', 'placed'].includes(job.status)
        ).length,
        closed: allJobs.filter(job =>
            ['rejected', 'expired'].includes(job.status)
        ).length,
        pendingResponse: allJobs.filter(job => job.canRespond).length
    };

    return NextResponse.json({
        success: true,
        data: {
            jobs: allJobs,
            summary
        }
    });
});

function getStatusLabel(status: string, source: 'application' | 'offer'): string {
    const labels: Record<string, string> = {
        // Application statuses
        'applied': 'Applied',
        'pending': 'Under Review',
        'reviewed': 'Reviewed',
        'shortlisted': 'Shortlisted',
        'approved': 'Approved',
        'rejected': 'Rejected',

        // Introduction/Offer statuses
        'accepted': 'Employer Interested',
        'offered': 'Job Offer Received',
        'hired': 'Hired',
        'expired': 'Offer Expired'
    };

    return labels[status] || status.charAt(0).toUpperCase() + status.slice(1);
}
