import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/filter-options
 * Returns unique values for dropdown filters (trades, industries, locations)
 */
export async function GET() {
    try {
        // Fetch all jobs to extract unique values
        const jobs = await prisma.job.findMany({
            where: { status: 'published' },
            select: {
                trade: true,
                industry: true,
                location: true,
            }
        });

        // Extract unique values and sort
        const trades = Array.from(new Set(jobs.map(j => j.trade).filter(Boolean))).sort();
        const industries = Array.from(new Set(jobs.map(j => j.industry).filter(Boolean))).sort();
        const locations = Array.from(new Set(jobs.map(j => j.location).filter(Boolean))).sort();

        // Also get unique candidate license types
        const candidates = await prisma.candidate.findMany({
            select: {
                licenseType: true,
                location: true,
            }
        });

        const candidateTrades = Array.from(new Set(candidates.map(c => c.licenseType).filter(Boolean))).sort();
        const candidateLocations = Array.from(new Set(candidates.map(c => c.location).filter(Boolean))).sort();

        // Combine and deduplicate
        const allTrades = Array.from(new Set([...trades, ...candidateTrades])).sort();
        const allLocations = Array.from(new Set([...locations, ...candidateLocations])).sort();

        return NextResponse.json({
            success: true,
            options: {
                trades: allTrades,
                industries: industries,
                locations: allLocations,
            },
            counts: {
                trades: allTrades.length,
                industries: industries.length,
                locations: allLocations.length,
            }
        });
    } catch (error: any) {
        console.error('Error fetching filter options:', error);
        return NextResponse.json(
            {
                error: 'Failed to fetch filter options',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
}

