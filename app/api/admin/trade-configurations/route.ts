import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

// GET /api/admin/trade-configurations - List all trade configurations
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const trade = searchParams.get('trade');

        if (trade) {
            // Get specific trade configuration
            const config = await executeWithRetry(async () => {
                return await prisma.tradeConfiguration.findFirst({
                    where: { trade: trade }
                });
            });

            if (!config) {
                return NextResponse.json({ error: 'Trade configuration not found' }, { status: 404 });
            }

            return NextResponse.json(config);
        }

        // Get all trade configurations
        const configs = await executeWithRetry(async () => {
            return await prisma.tradeConfiguration.findMany({
                orderBy: { trade: 'asc' }
            });
        });

        return NextResponse.json({
            configurations: configs,
            totalCount: configs.length
        });

    } catch (error) {
        console.error('Error fetching trade configurations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch trade configurations' },
            { status: 500 }
        );
    }
}

// POST /api/admin/trade-configurations - Create new trade configuration
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            trade,
            displayName,
            description,
            requiredLicenses,
            preferredCerts,
            minimumExperience,
            requiredSkills,
            availableShifts,
            travelRequirements,
            overtimeExpected,
            isActive
        } = body;

        // Validate required fields
        if (!trade || !displayName) {
            return NextResponse.json(
                { error: 'Trade and displayName are required' },
                { status: 400 }
            );
        }

        // Check if trade already exists
        const existing = await prisma.tradeConfiguration.findFirst({
            where: { trade }
        });

        if (existing) {
            return NextResponse.json(
                { error: 'Trade configuration already exists' },
                { status: 409 }
            );
        }

        const config = await prisma.tradeConfiguration.create({
            data: {
                trade,
                displayName,
                description,
                requiredLicenses: requiredLicenses || [],
                preferredCerts: preferredCerts || [],
                minimumExperience,
                requiredSkills: requiredSkills || [],
                availableShifts: availableShifts || [],
                travelRequirements: travelRequirements || [],
                overtimeExpected: overtimeExpected || false,
                isActive: isActive !== undefined ? isActive : true
            }
        });

        return NextResponse.json(config, { status: 201 });

    } catch (error) {
        console.error('Error creating trade configuration:', error);
        return NextResponse.json(
            { error: 'Failed to create trade configuration' },
            { status: 500 }
        );
    }
}

// PUT /api/admin/trade-configurations - Update trade configuration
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
                { error: 'Configuration ID is required' },
                { status: 400 }
            );
        }

        const config = await prisma.tradeConfiguration.update({
            where: { id },
            data: updateData
        });

        return NextResponse.json(config);

    } catch (error) {
        console.error('Error updating trade configuration:', error);
        return NextResponse.json(
            { error: 'Failed to update trade configuration' },
            { status: 500 }
        );
    }
}

// DELETE /api/admin/trade-configurations - Delete trade configuration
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
                { error: 'Configuration ID is required' },
                { status: 400 }
            );
        }

        await prisma.tradeConfiguration.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Error deleting trade configuration:', error);
        return NextResponse.json(
            { error: 'Failed to delete trade configuration' },
            { status: 500 }
        );
    }
}
