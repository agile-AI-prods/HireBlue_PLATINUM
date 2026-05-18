import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

// GET /api/admin/market-data - List all market heatmap data
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const trade = searchParams.get('trade') || '';
        const industry = searchParams.get('industry') || '';
        const location = searchParams.get('location') || '';

        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};

        if (trade) {
            where.trade = { contains: trade, mode: 'insensitive' };
        }

        if (industry) {
            where.industry = { contains: industry, mode: 'insensitive' };
        }

        if (location) {
            where.location = { contains: location, mode: 'insensitive' };
        }

        const [data, totalCount] = await executeWithRetry(async () => {
            return await Promise.all([
                prisma.marketHeatmapData.findMany({
                    where,
                    skip,
                    take: limit,
                    orderBy: { createdAt: 'desc' }
                }),
                prisma.marketHeatmapData.count({ where })
            ]);
        });

        // Get unique values for filters
        const [trades, industries, locations] = await executeWithRetry(async () => {
            return await Promise.all([
                prisma.marketHeatmapData.findMany({
                    select: { trade: true },
                    distinct: ['trade'],
                    orderBy: { trade: 'asc' }
                }),
                prisma.marketHeatmapData.findMany({
                    select: { industry: true },
                    distinct: ['industry'],
                    orderBy: { industry: 'asc' }
                }),
                prisma.marketHeatmapData.findMany({
                    select: { location: true },
                    distinct: ['location'],
                    orderBy: { location: 'asc' }
                })
            ]);
        });

        return NextResponse.json({
            data,
            totalCount,
            totalPages: Math.ceil(totalCount / limit),
            currentPage: page,
            filters: {
                trades: trades.map(t => t.trade),
                industries: industries.map(i => i.industry),
                locations: locations.map(l => l.location)
            }
        });

    } catch (error) {
        console.error('Error fetching market data:', error);
        return NextResponse.json(
            { error: 'Failed to fetch market data' },
            { status: 500 }
        );
    }
}

// POST /api/admin/market-data - Create new market data entry
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            candidateId,
            employerId,
            trade,
            industry,
            location,
            supplyDemandRatio,
            avgMatchScore,
            competitiveness,
            salaryBenchmark
        } = body;

        // Validate required fields
        if (!trade || !industry || !location) {
            return NextResponse.json(
                { error: 'Trade, industry, and location are required' },
                { status: 400 }
            );
        }

        const data = await executeWithRetry(async () => {
            return await prisma.marketHeatmapData.create({
                data: {
                    candidateId,
                    employerId,
                    trade,
                    industry,
                    location,
                    supplyDemandRatio: supplyDemandRatio || 0,
                    avgMatchScore: avgMatchScore || 0,
                    competitiveness: competitiveness || 'Medium',
                    salaryBenchmark: salaryBenchmark || null
                }
            });
        });

        return NextResponse.json(data, { status: 201 });

    } catch (error) {
        console.error('Error creating market data:', error);
        return NextResponse.json(
            { error: 'Failed to create market data' },
            { status: 500 }
        );
    }
}

// PUT /api/admin/market-data - Update market data entry
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const { id, ...updateData } = body;

        if (!id) {
            return NextResponse.json(
                { error: 'Data ID is required' },
                { status: 400 }
            );
        }

        const data = await executeWithRetry(async () => {
            return await prisma.marketHeatmapData.update({
                where: { id },
                data: updateData
            });
        });

        return NextResponse.json(data);

    } catch (error) {
        console.error('Error updating market data:', error);
        return NextResponse.json(
            { error: 'Failed to update market data' },
            { status: 500 }
        );
    }
}

// DELETE /api/admin/market-data - Delete market data entry
export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Data ID is required' },
                { status: 400 }
            );
        }

        await executeWithRetry(async () => {
            return await prisma.marketHeatmapData.delete({
                where: { id }
            });
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Error deleting market data:', error);
        return NextResponse.json(
            { error: 'Failed to delete market data' },
            { status: 500 }
        );
    }
}
