import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/candidates/offers
 * Get all job offers for the logged-in candidate
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify user is a candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Get URL parameters for filtering
        const url = new URL(request.url);
        const status = url.searchParams.get('status') || 'offered'; // Default to offered

        // Build where clause
        const whereClause: any = {
            candidateId: candidate.id
        };

        if (status === 'all') {
            whereClause.status = { in: ['offered', 'hired', 'rejected'] };
        } else {
            whereClause.status = status;
        }

        // Fetch job offers with related data
        const offers = await prisma.introduction.findMany({
            where: whereClause,
            include: {
                employer: {
                    select: {
                        companyName: true,
                        location: true,
                        industry: true,
                        companySize: true,
                        user: {
                            select: { name: true, email: true }
                        }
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
            orderBy: {
                respondedAt: 'desc'
            }
        });

        // Format response data
        const formattedOffers = offers.map(offer => {
            const offeredSalary = offer.job?.salaryMin && offer.job?.salaryMax
                ? Math.round((offer.job.salaryMin.toNumber() + offer.job.salaryMax.toNumber()) / 2)
                : offer.job?.salaryMin?.toNumber() || 0;

            // Calculate offer expiration (7 days from when status changed to offered)
            const offerDate = offer.respondedAt || offer.introducedAt;
            const expiresAt = new Date(offerDate.getTime() + 7 * 24 * 60 * 60 * 1000);
            const isExpired = offer.status === 'offered' && new Date() > expiresAt;

            return {
                id: offer.id,
                status: isExpired ? 'expired' : offer.status,
                employer: {
                    name: offer.employer.companyName,
                    location: offer.employer.location,
                    industry: offer.employer.industry,
                    size: offer.employer.companySize
                },
                job: {
                    title: offer.job?.title,
                    salary: offeredSalary,
                    location: offer.job?.location,
                    shiftPatterns: offer.job?.shiftPatterns || [],
                    benefits: offer.job?.additionalRequirements || [],
                    description: offer.job?.description
                },
                recruiter: offer.recruiter ? {
                    name: `${offer.recruiter.firstName} ${offer.recruiter.lastName}`,
                    email: offer.recruiter.user.email
                } : null,
                offerDetails: {
                    introducedAt: offer.introducedAt,
                    offeredAt: offer.respondedAt,
                    expiresAt: expiresAt,
                    isExpired: isExpired,
                    startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
                    daysLeft: isExpired ? 0 : Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
                }
            };
        });

        // Get summary statistics
        const allOffers = await prisma.introduction.findMany({
            where: { candidateId: candidate.id, status: { in: ['offered', 'hired', 'rejected'] } },
            select: { status: true, respondedAt: true, introducedAt: true }
        });

        const now = new Date();
        const summary = {
            total: allOffers.length,
            active: allOffers.filter(offer => {
                if (offer.status !== 'offered') return false;
                const offerDate = offer.respondedAt || offer.introducedAt;
                const expiresAt = new Date(offerDate.getTime() + 7 * 24 * 60 * 60 * 1000);
                return now <= expiresAt;
            }).length,
            expired: allOffers.filter(offer => {
                if (offer.status !== 'offered') return false;
                const offerDate = offer.respondedAt || offer.introducedAt;
                const expiresAt = new Date(offerDate.getTime() + 7 * 24 * 60 * 60 * 1000);
                return now > expiresAt;
            }).length,
            accepted: allOffers.filter(offer => offer.status === 'hired').length,
            declined: allOffers.filter(offer => offer.status === 'rejected').length
        };

        return NextResponse.json({
            success: true,
            data: {
                offers: formattedOffers,
                summary
            }
        });

    } catch (error: any) {
        console.error('Error fetching candidate offers:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
