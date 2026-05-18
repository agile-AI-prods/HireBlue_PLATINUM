import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';

/**
 * GET /api/admin/trade-configuration
 * Get all trade configurations
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    const { searchParams } = new URL(request.url);
    const trade = searchParams.get('trade');

    // Build where clause
    const whereClause: any = {};
    if (trade) {
        whereClause.trade = trade;
    }

    // Fetch trade configurations
    const tradeConfigs = await executeWithRetry(async () => {
        return await prisma.tradeConfiguration.findMany({
            where: whereClause,
            orderBy: { trade: 'asc' }
        });
    }, 'Fetch trade configurations');

    // Transform to match frontend interface
    const transformedTrades = tradeConfigs.map(config => ({
        id: config.id,
        trade: config.trade,
        displayName: config.displayName || config.trade,
        description: config.description || '',
        requiredLicenses: config.requiredLicenses || [],
        preferredCertifications: config.preferredCerts || [],
        averageSalaryMin: 0, // Not in schema
        averageSalaryMax: 0, // Not in schema
        physicalDemands: [], // Not in schema
        workEnvironments: [], // Not in schema
        careerProgression: [], // Not in schema
        softSkillsImportance: {} // Not in schema
    }));

    return NextResponse.json({
        success: true,
        trades: transformedTrades,
        total: transformedTrades.length
    });
});

/**
 * POST /api/admin/trade-configuration
 * Create a new trade configuration
 */
export const POST = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    const body = await request.json();
    const {
        trade,
        displayName,
        description,
        requiredLicenses,
        preferredCertifications,
        minimumExperience,
        requiredSkills,
        availableShifts,
        travelRequirements,
        overtimeExpected
    } = body;

    // Validate required fields
    if (!trade || !displayName) {
        return NextResponse.json({
            error: 'Trade and display name are required'
        }, { status: 400 });
    }

    // Check if trade already exists
    const existingTrade = await executeWithRetry(async () => {
        return await prisma.tradeConfiguration.findUnique({
            where: { trade }
        });
    }, 'Check existing trade');

    if (existingTrade) {
        return NextResponse.json({
            error: 'Trade configuration already exists'
        }, { status: 400 });
    }

    // Create new trade configuration
    const newTradeConfig = await executeWithRetry(async () => {
        return await prisma.tradeConfiguration.create({
            data: {
                trade,
                displayName,
                description: description || '',
                requiredLicenses: requiredLicenses || [],
                preferredCerts: preferredCertifications || [],
                minimumExperience: minimumExperience || '',
                requiredSkills: requiredSkills || [],
                availableShifts: availableShifts || [],
                travelRequirements: travelRequirements || [],
                overtimeExpected: overtimeExpected || false
            }
        });
    }, 'Create trade configuration');

    return NextResponse.json({
        success: true,
        trade: {
            id: newTradeConfig.id,
            trade: newTradeConfig.trade,
            displayName: newTradeConfig.displayName,
            description: newTradeConfig.description,
            requiredLicenses: newTradeConfig.requiredLicenses,
            preferredCertifications: newTradeConfig.preferredCerts,
            averageSalaryMin: 0,
            averageSalaryMax: 0,
            physicalDemands: [],
            workEnvironments: [],
            careerProgression: [],
            softSkillsImportance: {}
        }
    });
});

/**
 * PUT /api/admin/trade-configuration
 * Update an existing trade configuration
 */
export const PUT = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    const body = await request.json();
    const {
        id,
        trade,
        displayName,
        description,
        requiredLicenses,
        preferredCertifications,
        minimumExperience,
        requiredSkills,
        availableShifts,
        travelRequirements,
        overtimeExpected
    } = body;

    // Validate required fields
    if (!id) {
        return NextResponse.json({
            error: 'Trade configuration ID is required'
        }, { status: 400 });
    }

    // Check if trade configuration exists
    const existingTrade = await executeWithRetry(async () => {
        return await prisma.tradeConfiguration.findUnique({
            where: { id }
        });
    }, 'Find existing trade configuration');

    if (!existingTrade) {
        return NextResponse.json({
            error: 'Trade configuration not found'
        }, { status: 404 });
    }

    // Update trade configuration
    const updatedTradeConfig = await executeWithRetry(async () => {
        return await prisma.tradeConfiguration.update({
            where: { id },
            data: {
                ...(trade && { trade }),
                ...(displayName && { displayName }),
                ...(description !== undefined && { description }),
                ...(requiredLicenses !== undefined && { requiredLicenses }),
                ...(preferredCertifications !== undefined && { preferredCerts: preferredCertifications }),
                ...(minimumExperience !== undefined && { minimumExperience }),
                ...(requiredSkills !== undefined && { requiredSkills }),
                ...(availableShifts !== undefined && { availableShifts }),
                ...(travelRequirements !== undefined && { travelRequirements }),
                ...(overtimeExpected !== undefined && { overtimeExpected })
            }
        });
    }, 'Update trade configuration');

    return NextResponse.json({
        success: true,
        trade: {
            id: updatedTradeConfig.id,
            trade: updatedTradeConfig.trade,
            displayName: updatedTradeConfig.displayName,
            description: updatedTradeConfig.description,
            requiredLicenses: updatedTradeConfig.requiredLicenses,
            preferredCertifications: updatedTradeConfig.preferredCerts,
            averageSalaryMin: 0,
            averageSalaryMax: 0,
            physicalDemands: [],
            workEnvironments: [],
            careerProgression: [],
            softSkillsImportance: {}
        }
    });
});

/**
 * DELETE /api/admin/trade-configuration
 * Delete a trade configuration
 */
export const DELETE = withErrorHandling(async (request: NextRequest) => {
    const session = await getServerSession(authOptions);
    const validatedSession = requireAuth(['admin'])(session);

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
        return NextResponse.json({
            error: 'Trade configuration ID is required'
        }, { status: 400 });
    }

    // Check if trade configuration exists
    const existingTrade = await executeWithRetry(async () => {
        return await prisma.tradeConfiguration.findUnique({
            where: { id }
        });
    }, 'Find existing trade configuration');

    if (!existingTrade) {
        return NextResponse.json({
            error: 'Trade configuration not found'
        }, { status: 404 });
    }

    // Delete trade configuration
    await executeWithRetry(async () => {
        return await prisma.tradeConfiguration.delete({
            where: { id }
        });
    }, 'Delete trade configuration');

    return NextResponse.json({
        success: true,
        message: 'Trade configuration deleted successfully'
    });
});
