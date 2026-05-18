import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/matching/candidate/me
 * Get personalized job recommendations for the authenticated candidate
 * Returns jobs ranked by match score
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get candidate
        const candidate = await prisma.candidate.findUnique({
            where: { userId: session.user.id }
        });

        if (!candidate) {
            return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
        }

        // Parse query params
        const { searchParams } = new URL(request.url);
        const minScore = parseInt(searchParams.get('minScore') || '60');
        const limit = parseInt(searchParams.get('limit') || '10');

        // Fetch match scores for this candidate
        const matches = await prisma.matchScore.findMany({
            where: {
                candidateId: candidate.id,
                overallScore: {
                    gte: minScore
                }
            },
            include: {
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
                overallScore: 'desc'
            },
            take: limit
        });

        // Filter out closed/expired jobs
        const activeMatches = matches.filter(match =>
            match.job.status === 'published'
        );

        // Format response
        const formattedMatches = activeMatches.map(match => ({
            matchScore: {
                id: match.id,
                overallScore: Math.round(Number(match.overallScore) * 100) / 100,
                motivationAlignment: Math.round(Number(match.motivationAlignment) * 100) / 100,
                wageAlignment: Math.round(Number(match.wageAlignment) * 100) / 100,
                commuteCompatibility: Math.round(Number(match.commuteCompatibility) * 100) / 100,
                shiftCompatibility: Math.round(Number(match.shiftCompatibility) * 100) / 100,
                strengths: match.strengths,
                gaps: match.gaps,
                recommendations: match.recommendations
            },
            job: {
                id: match.job.id,
                title: match.job.title,
                companyName: match.job.employer?.companyName || 'Company',
                location: match.job.location,
                salaryMin: match.job.salaryMin ? Number(match.job.salaryMin) : undefined,
                salaryMax: match.job.salaryMax ? Number(match.job.salaryMax) : undefined,
                jobCategory: match.job.trade,
                postedDate: match.job.createdAt.toISOString(),
                deadline: match.job.postedAt.toISOString()
            }
        }));

        return NextResponse.json({
            matches: formattedMatches,
            total: formattedMatches.length,
            candidateId: candidate.id
        });
    } catch (error) {
        console.error('Error fetching candidate recommendations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch recommendations' },
            { status: 500 }
        );
    }
}

