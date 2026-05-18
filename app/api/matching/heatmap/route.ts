import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/matching/heatmap
 * Generate market heatmap data (candidates × employers matrix)
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Only recruiters and admins can access heatmap
        if (session.user.role !== 'recruiter' && session.user.role !== 'admin') {
            return NextResponse.json(
                { error: 'Access denied. Recruiter or admin role required.' },
                { status: 403 }
            );
        }

        const { searchParams } = new URL(request.url);
        const trade = searchParams.get('trade');
        const minScore = parseInt(searchParams.get('minScore') || '0');
        const location = searchParams.get('location');

        // Build candidate filter
        const candidateWhere: any = {
            assessmentCompleted: true,
        };

        if (location) {
            candidateWhere.OR = [
                { location: { contains: location, mode: 'insensitive' } },
                { zipCode: { contains: location } },
            ];
        }

        // Fetch candidates with completed assessments
        const candidates = await prisma.candidate.findMany({
            where: candidateWhere,
            select: {
                id: true,
                user: {
                    select: {
                        name: true,
                        email: true,
                    }
                },
                title: true, // Job title (closest to trade)
                location: true,
                qIntrinsic: true,
                qGrowth: true,
                qStability: true,
                qSwitching: true,
            },
            take: 100, // Limit to prevent overwhelming the UI
        });

        // Build employer filter
        const employerWhere: any = {};

        if (location) {
            employerWhere.OR = [
                { city: { contains: location, mode: 'insensitive' } },
                { state: { contains: location, mode: 'insensitive' } },
                { zipCode: { contains: location } },
            ];
        }

        // Fetch employers with active jobs
        const employers = await prisma.employer.findMany({
            where: employerWhere,
            select: {
                id: true,
                companyName: true,
                industry: true,
                city: true,
                location: true,
                qIntrinsic: true,
                qGrowth: true,
                qStability: true,
                qSwitching: true,
                jobs: {
                    where: {
                        status: 'published',
                    },
                    select: {
                        id: true,
                        title: true,
                        trade: true,
                    }
                }
            },
            take: 60, // Limit to manageable number
        });

        // Fetch existing match scores
        const candidateIds = candidates.map(c => c.id);
        const employerIds = employers.map(e => e.id);

        const existingMatches = await prisma.matchScore.findMany({
            where: {
                candidateId: { in: candidateIds },
                job: {
                    employerId: { in: employerIds },
                    ...(trade ? { trade: trade } : {}) // Filter by trade if specified
                },
                overallScore: { gte: minScore }
            },
            include: {
                candidate: {
                    include: {
                        user: true
                    }
                },
                job: {
                    include: {
                        employer: true
                    }
                }
            },
            orderBy: {
                overallScore: 'desc'
            },
            take: 1000, // Limit total matches
        });

        // Transform to heatmap format
        const matches = existingMatches.map(match => ({
            candidateId: match.candidateId,
            candidateName: match.candidate.user.name || 'Unknown',
            trade: match.job.trade || '', // Trade comes from Job
            employerId: match.job.employerId!,
            employerName: match.job.employer.companyName,
            jobId: match.jobId,
            jobTitle: match.job.title,
            matchScore: Number(match.overallScore), // Convert Decimal to number
        }));

        // Transform candidates and employers for display
        const candidatesData = candidates.map(c => ({
            id: c.id,
            name: c.user.name || c.user.email || 'Unknown',
            trade: c.title || 'General', // Use title as trade indicator
            location: c.location || 'Not specified',
        }));

        const employersData = employers.map(e => ({
            id: e.id,
            name: e.companyName,
            industry: e.industry || '',
            activeJobs: e.jobs.length,
        }));

        // Calculate summary statistics
        const totalPotentialMatches = candidates.length * employers.reduce((sum, e) => sum + e.jobs.length, 0);
        const excellentMatches = matches.filter(m => m.matchScore >= 80).length;
        const goodMatches = matches.filter(m => m.matchScore >= 70 && m.matchScore < 80).length;

        return NextResponse.json({
            candidates: candidatesData,
            employers: employersData,
            matches,
            statistics: {
                totalCandidates: candidates.length,
                totalEmployers: employers.length,
                totalMatches: matches.length,
                totalPotentialMatches,
                excellentMatches,
                goodMatches,
                coveragePercentage: totalPotentialMatches > 0
                    ? ((matches.length / totalPotentialMatches) * 100).toFixed(1)
                    : 0,
            }
        });

    } catch (error) {
        console.error('Error generating heatmap:', error);
        return NextResponse.json(
            { error: 'Failed to generate heatmap data' },
            { status: 500 }
        );
    }
}

