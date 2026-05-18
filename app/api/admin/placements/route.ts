import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/admin/placements
 * Fetch all placements across the platform for admin oversight
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const status = searchParams.get('status');
        const recruiterId = searchParams.get('recruiterId');
        const employerId = searchParams.get('employerId');
        const skip = (page - 1) * limit;

        // Build where clause
        const whereClause: any = {};
        if (status && status !== 'all') {
            whereClause.status = status;
        }
        if (recruiterId) {
            whereClause.recruiterId = recruiterId;
        }
        if (employerId) {
            whereClause.employerId = employerId;
        }

        // Fetch placements with all related data
        const [placements, totalCount] = await Promise.all([
            prisma.placement.findMany({
                where: whereClause,
                orderBy: {
                    createdAt: 'desc'
                },
                skip,
                take: limit
            }),
            prisma.placement.count({ where: whereClause })
        ]);

        // Get related data separately since Placement doesn't have direct relations
        const candidateIds = Array.from(new Set(placements.map(p => p.candidateId)));
        const employerIds = Array.from(new Set(placements.map(p => p.employerId)));
        const recruiterIds = Array.from(new Set(placements.map(p => p.recruiterId).filter((id): id is string => id !== null)));
        const jobIds = Array.from(new Set(placements.map(p => p.jobId).filter((id): id is string => id !== null)));
        const introductionIds = Array.from(new Set(placements.map(p => p.introductionId).filter((id): id is string => id !== null)));

        const [candidates, employers, recruiters, jobs, introductions] = await Promise.all([
            prisma.candidate.findMany({
                where: { id: { in: candidateIds } },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    title: true,
                    location: true,
                    licenseType: true,
                    licenseState: true,
                    user: { select: { email: true } }
                }
            }),
            prisma.employer.findMany({
                where: { id: { in: employerIds } },
                select: {
                    id: true,
                    companyName: true,
                    location: true,
                    industry: true,
                    user: { select: { email: true } }
                }
            }),
            prisma.recruiter.findMany({
                where: { id: { in: recruiterIds } },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    user: { select: { email: true } }
                }
            }),
            prisma.job.findMany({
                where: { id: { in: jobIds } },
                select: {
                    id: true,
                    title: true,
                    trade: true,
                    salaryMin: true,
                    salaryMax: true
                }
            }),
            prisma.introduction.findMany({
                where: { id: { in: introductionIds } },
                select: {
                    id: true,
                    introducedAt: true,
                    method: true
                }
            })
        ]);

        // Create lookup maps
        const candidateMap = new Map(candidates.map(c => [c.id, c]));
        const employerMap = new Map(employers.map(e => [e.id, e]));
        const recruiterMap = new Map(recruiters.map(r => [r.id, r]));
        const jobMap = new Map(jobs.map(j => [j.id, j]));
        const introductionMap = new Map(introductions.map(i => [i.id, i]));

        // Format data for admin view
        const formattedPlacements = placements.map(placement => {
            const candidate = candidateMap.get(placement.candidateId);
            const employer = employerMap.get(placement.employerId);
            const recruiter = placement.recruiterId ? recruiterMap.get(placement.recruiterId) : null;
            const job = placement.jobId ? jobMap.get(placement.jobId) : null;
            const introduction = placement.introductionId ? introductionMap.get(placement.introductionId) : null;

            // Calculate guarantee status
            const guaranteeDaysLeft = placement.guaranteeExpiresAt
                ? Math.ceil((new Date(placement.guaranteeExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                : 0;

            const daysActive = placement.startDate
                ? Math.floor((Date.now() - new Date(placement.startDate).getTime()) / (1000 * 60 * 60 * 24))
                : 0;

            return {
                id: placement.id,
                status: placement.status,
                createdAt: placement.createdAt,
                offerAcceptedAt: placement.offerAcceptedAt,
                startDate: placement.startDate,
                guaranteeExpiresAt: placement.guaranteeExpiresAt,
                guaranteeDaysLeft: Math.max(0, guaranteeDaysLeft),
                daysActive,

                // Financial info
                annualCompensation: placement.annualCompCents ? placement.annualCompCents / 100 : 0,
                feeAmount: placement.feeCents / 100,
                feePercentage: placement.annualCompCents && placement.annualCompCents > 0
                    ? Math.round((placement.feeCents / placement.annualCompCents) * 100)
                    : 0,
                invoiceId: placement.invoiceId,

                // Related entities
                candidate: candidate ? {
                    id: candidate.id,
                    name: `${candidate.firstName} ${candidate.lastName}`,
                    title: candidate.title,
                    location: candidate.location,
                    license: `${candidate.licenseType} - ${candidate.licenseState}`,
                    email: candidate.user?.email
                } : null,

                employer: employer ? {
                    id: employer.id,
                    companyName: employer.companyName,
                    location: employer.location,
                    industry: employer.industry,
                    email: employer.user?.email
                } : null,

                recruiter: recruiter ? {
                    id: recruiter.id,
                    name: `${recruiter.firstName} ${recruiter.lastName}`,
                    email: recruiter.user?.email
                } : null,

                job: job ? {
                    id: job.id,
                    title: job.title,
                    trade: job.trade,
                    salaryRange: job.salaryMin && job.salaryMax
                        ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}`
                        : null
                } : null,

                introduction: introduction ? {
                    id: introduction.id,
                    introducedAt: introduction.introducedAt,
                    method: introduction.method
                } : null,

                // MSA info
                msaSnapshot: placement.msaSnapshot
            };
        });

        // Calculate summary statistics
        const statusCounts = await prisma.placement.groupBy({
            by: ['status'],
            where: whereClause,
            _count: { id: true }
        });

        const totalRevenue = placements.reduce((sum, p) => sum + (p.feeCents / 100), 0);
        const avgPlacementFee = placements.length > 0 ? totalRevenue / placements.length : 0;

        const summary = {
            total: totalCount,
            active: statusCounts.find(s => s.status === 'active')?._count.id || 0,
            hired: statusCounts.find(s => s.status === 'hired')?._count.id || 0,
            replaced: statusCounts.find(s => s.status === 'replaced')?._count.id || 0,
            refunded: statusCounts.find(s => s.status === 'refunded')?._count.id || 0,
            totalRevenue,
            avgPlacementFee: Math.round(avgPlacementFee),
            inGuarantee: formattedPlacements.filter(p => p.guaranteeDaysLeft > 0).length
        };

        return NextResponse.json({
            success: true,
            data: {
                placements: formattedPlacements,
                summary,
                pagination: {
                    page,
                    limit,
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                }
            }
        });

    } catch (error) {
        console.error('Error fetching admin placements:', error);
        return NextResponse.json(
            { error: 'Failed to fetch placements' },
            { status: 500 }
        );
    }
}
