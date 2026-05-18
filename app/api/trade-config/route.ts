import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Cache the configurations
let configCache: any = null;
let cacheExpiry: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workbook = searchParams.get('workbook') || 'trades';
    const trade = searchParams.get('trade');

    if (workbook === 'trades') {
      // Load from database with caching
      if (!configCache || Date.now() > cacheExpiry) {
        console.log('Loading trade configuration data from database...');
        configCache = await loadTradeConfigurationFromDatabase();
        cacheExpiry = Date.now() + CACHE_DURATION;
        console.log(`Loaded ${Object.keys(configCache).length} trade configurations from database`);
      }

      if (trade) {
        const tradeConfig = configCache[trade];
        if (!tradeConfig) {
          return NextResponse.json(
            { error: `Trade '${trade}' not found` },
            { status: 404 }
          );
        }
        return NextResponse.json({
          ...tradeConfig,
          source: 'database'
        });
      }

      return NextResponse.json({
        trades: Object.keys(configCache),
        configurations: configCache,
        metadata: {
          totalTrades: Object.keys(configCache).length,
          lastUpdated: new Date().toISOString(),
          source: 'database'
        }
      });
    }

    // Handle legacy 'allinone' requests with database data
    if (workbook === 'allinone') {
      const sheet = searchParams.get('sheet');

      if (sheet === 'Trade_Default_Weights' || sheet === 'Trade_Weight_Overrides') {
        const weights = await loadTradeWeightsFromDatabase();
        return NextResponse.json({
          name: sheet,
          headers: ['Trade', 'Industry', 'Motivation_Wt', 'Wage_Wt', 'Commute_Wt', 'Shift_Wt', 'Certs_Wt', 'Urgency_Wt'],
          data: weights,
          metadata: {
            totalRows: weights.length,
            totalColumns: 8,
            source: 'database'
          }
        });
      }

      if (sheet === 'Config_Match_Weights') {
        const matchConfig = await prisma.matchConfiguration.findFirst();
        if (matchConfig) {
          return NextResponse.json({
            name: sheet,
            headers: ['Key', 'Default_Weight', 'Notes'],
            data: [
              ['Motivation_Align_Wt', matchConfig.motivationWeight, 'Quadrant alignment composite weight'],
              ['Wage_Wt', matchConfig.wageWeight, 'Wage alignment weight'],
              ['Commute_Wt', matchConfig.commuteWeight, 'Distance/commute weight'],
              ['Shift_Wt', matchConfig.shiftWeight, 'Shift compatibility weight'],
              ['Certs_Soft_Wt', matchConfig.certificationWeight, 'Certifications + soft skills bonus weight'],
              ['Urgency_Wt', matchConfig.urgencyWeight, 'Employer urgency weight']
            ],
            metadata: {
              totalRows: 6,
              totalColumns: 3,
              source: 'database'
            }
          });
        }
      }

      return NextResponse.json(
        { error: `Sheet '${sheet}' not found or not supported` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Invalid workbook parameter. Use "trades" or "allinone"' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error loading trade configuration:', error);
    return NextResponse.json(
      { error: 'Failed to load trade configuration data' },
      { status: 500 }
    );
  }
}

// Get scoring configuration for a specific trade
export async function POST(request: NextRequest) {
  try {
    const { trade, action } = await request.json();

    if (action === 'scoring') {
      const scoringConfig = await getTradeSpecificScoringConfig(trade);
      return NextResponse.json(scoringConfig);
    }

    return NextResponse.json(
      { error: 'Invalid action. Use "scoring"' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error processing trade configuration request:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}

async function loadTradeConfigurationFromDatabase() {
  const configurations: Record<string, any> = {};

  try {
    // Load all trade configurations
    const tradeConfigs = await prisma.tradeConfiguration.findMany({
      where: { isActive: true },
      orderBy: { trade: 'asc' }
    });

    // Load all trade weight overrides
    const tradeWeights = await prisma.tradeWeightOverride.findMany();

    // Load default match configuration
    const defaultConfig = await prisma.matchConfiguration.findFirst();

    for (const config of tradeConfigs) {
      // Find weight overrides for this trade
      const weightOverrides = tradeWeights.filter(w => w.trade === config.trade);

      configurations[config.trade] = {
        trade: config.trade,
        displayName: config.displayName,
        description: config.description,

        // Requirements
        licenses: config.requiredLicenses,
        certifications: config.preferredCerts,
        experience: config.minimumExperience,
        skills: config.requiredSkills,

        // Preferences
        shifts: config.availableShifts,
        travel: config.travelRequirements,
        overtime: config.overtimeExpected,

        // Weights (use overrides if available, otherwise default)
        weights: weightOverrides.length > 0 ?
          weightOverrides.reduce((acc, override) => {
            acc[override.industry] = {
              motivation: override.motivationWeight || defaultConfig?.motivationWeight || 0.45,
              wage: override.wageWeight || defaultConfig?.wageWeight || 0.20,
              commute: override.commuteWeight || defaultConfig?.commuteWeight || 0.15,
              shift: override.shiftWeight || defaultConfig?.shiftWeight || 0.10,
              certification: override.certificationWeight || defaultConfig?.certificationWeight || 0.05,
              urgency: override.urgencyWeight || defaultConfig?.urgencyWeight || 0.05
            };
            return acc;
          }, {} as Record<string, any>) :
          {
            default: {
              motivation: defaultConfig?.motivationWeight || 0.45,
              wage: defaultConfig?.wageWeight || 0.20,
              commute: defaultConfig?.commuteWeight || 0.15,
              shift: defaultConfig?.shiftWeight || 0.10,
              certification: defaultConfig?.certificationWeight || 0.05,
              urgency: defaultConfig?.urgencyWeight || 0.05
            }
          },

        // Metadata
        isActive: config.isActive,
        lastUpdated: config.updatedAt.toISOString()
      };
    }

    return configurations;
  } catch (error) {
    console.error('Database error loading trade configurations:', error);
    throw new Error('Failed to load trade configurations from database');
  }
}

async function loadTradeWeightsFromDatabase() {
  const weights: string[][] = [];

  try {
    // Load default configuration
    const defaultConfig = await prisma.matchConfiguration.findFirst();

    // Load all trade weight overrides
    const tradeWeights = await prisma.tradeWeightOverride.findMany({
      orderBy: [{ trade: 'asc' }, { industry: 'asc' }]
    });

    for (const weight of tradeWeights) {
      weights.push([
        weight.trade,
        weight.industry,
        (weight.motivationWeight || defaultConfig?.motivationWeight || 0.45).toString(),
        (weight.wageWeight || defaultConfig?.wageWeight || 0.20).toString(),
        (weight.commuteWeight || defaultConfig?.commuteWeight || 0.15).toString(),
        (weight.shiftWeight || defaultConfig?.shiftWeight || 0.10).toString(),
        (weight.certificationWeight || defaultConfig?.certificationWeight || 0.05).toString(),
        (weight.urgencyWeight || defaultConfig?.urgencyWeight || 0.05).toString()
      ]);
    }

    return weights;
  } catch (error) {
    console.error('Database error loading trade weights:', error);
    return [];
  }
}

async function getTradeSpecificScoringConfig(trade: string) {
  try {
    const defaultConfig = await prisma.matchConfiguration.findFirst();
    const tradeWeights = await prisma.tradeWeightOverride.findMany({
      where: { trade }
    });

    const scoringConfig = {
      trade,
      defaultWeights: {
        motivation: defaultConfig?.motivationWeight || 0.45,
        wage: defaultConfig?.wageWeight || 0.20,
        commute: defaultConfig?.commuteWeight || 0.15,
        shift: defaultConfig?.shiftWeight || 0.10,
        certification: defaultConfig?.certificationWeight || 0.05,
        urgency: defaultConfig?.urgencyWeight || 0.05
      },
      overrideWeights: tradeWeights.reduce((acc, weight) => {
        acc[weight.industry] = {
          motivation: weight.motivationWeight,
          wage: weight.wageWeight,
          commute: weight.commuteWeight,
          shift: weight.shiftWeight,
          certification: weight.certificationWeight,
          urgency: weight.urgencyWeight
        };
        return acc;
      }, {} as Record<string, any>),
      source: 'database'
    };

    return scoringConfig;
  } catch (error) {
    console.error('Database error loading scoring config:', error);
    throw new Error('Failed to load scoring configuration from database');
  }
}