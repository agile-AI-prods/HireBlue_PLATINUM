import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * POST /api/admin/populate-trade-data-comprehensive
 * Import comprehensive trade-specific data from Excel equivalent
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            tradeScope = 'all', // 'all', 'single'
            specificTrade = null,
            includeQuestions = true,
            includeLicenses = true,
            includeCertifications = true,
            includeWeights = true,
            clearExisting = false
        } = body;

        console.log(`🔄 Populating comprehensive trade data - Scope: ${tradeScope}`);

        // Get or create a system user for assessment responses
        let systemUserId: string;
        try {
            const existingAdmin = await prisma.user.findFirst({
                where: { role: 'admin' },
                select: { id: true }
            });

            if (existingAdmin) {
                systemUserId = existingAdmin.id;
                console.log('📋 Using existing admin user for system data');
            } else {
                // Create a system user if no admin exists
                const systemUser = await prisma.user.create({
                    data: {
                        email: 'system@hireblue.com',
                        name: 'System User',
                        role: 'admin',
                        emailVerified: new Date()
                    }
                });
                systemUserId = systemUser.id;
                console.log('📋 Created system user for assessment data');
            }
        } catch (error) {
            console.error('❌ Failed to get/create system user:', error);
            return NextResponse.json({
                error: 'Failed to initialize system user for data population'
            }, { status: 500 });
        }

        const results = {
            tradesProcessed: 0,
            questionsCreated: 0,
            licensesCreated: 0,
            certificationsCreated: 0,
            weightsCreated: 0,
            errors: [] as string[]
        };

        // Get comprehensive trade data from database
        const tradeData = await getTradeDataFromDatabase();

        const tradesToProcess = tradeScope === 'all'
            ? Object.keys(tradeData)
            : specificTrade ? [specificTrade] : [];

        if (clearExisting) {
            console.log('🗑️ Clearing existing trade data...');
            await Promise.all([
                executeWithRetry(async () => await prisma.tradeConfiguration.deleteMany({})),
                executeWithRetry(async () => await prisma.tradeWeightOverride.deleteMany({})),
                executeWithRetry(async () => await prisma.assessmentResponse.deleteMany({ where: { trade: { not: null } } }))
            ]);
        }

        // Process each trade
        for (const trade of tradesToProcess) {
            try {
                console.log(`📋 Processing trade: ${trade}`);
                const data = tradeData[trade];
                results.tradesProcessed++;

                // 1. Create/Update Trade Configuration
                await executeWithRetry(async () => {
                    return await prisma.tradeConfiguration.upsert({
                        where: { trade },
                        update: {
                            displayName: data.displayName,
                            description: data.description,
                            requiredLicenses: data.requiredLicenses,
                            preferredCerts: data.preferredCertifications,
                            requiredSkills: data.requiredSkills
                        },
                        create: {
                            trade,
                            displayName: data.displayName,
                            description: data.description,
                            requiredLicenses: data.requiredLicenses,
                            preferredCerts: data.preferredCertifications,
                            requiredSkills: data.requiredSkills
                        }
                    });
                });

                // 2. Create Trade Weight Overrides
                if (includeWeights && data.weightOverrides) {
                    for (const industry of data.weightOverrides) {
                        await executeWithRetry(async () => {
                            return await prisma.tradeWeightOverride.upsert({
                                where: {
                                    trade_industry: {
                                        trade,
                                        industry: industry.industry
                                    }
                                },
                                update: {
                                    motivationWeight: industry.motivationWeight,
                                    wageWeight: industry.wageWeight,
                                    commuteWeight: industry.commuteWeight,
                                    shiftWeight: industry.shiftWeight,
                                    certificationWeight: industry.certificationWeight,
                                    urgencyWeight: industry.urgencyWeight
                                },
                                create: {
                                    trade,
                                    industry: industry.industry,
                                    motivationWeight: industry.motivationWeight,
                                    wageWeight: industry.wageWeight,
                                    commuteWeight: industry.commuteWeight,
                                    shiftWeight: industry.shiftWeight,
                                    certificationWeight: industry.certificationWeight,
                                    urgencyWeight: industry.urgencyWeight
                                }
                            });
                        });
                        results.weightsCreated++;
                    }
                }

                // 3. Create Assessment Questions (if they don't exist)
                if (includeQuestions && data.assessmentQuestions) {
                    for (const question of data.assessmentQuestions) {
                        // Check if question already exists
                        const existing = await executeWithRetry(async () => {
                            return await prisma.assessmentResponse.findFirst({
                                where: {
                                    trade,
                                    questionId: question.id
                                }
                            });
                        });

                        if (!existing) {
                            await executeWithRetry(async () => {
                                return await prisma.assessmentResponse.create({
                                    data: {
                                        userId: systemUserId,
                                        userType: 'system',
                                        trade,
                                        questionId: question.id,
                                        questionText: question.text,
                                        answer: question.defaultAnswer || '',
                                        quadrant: question.quadrant,
                                        score: question.defaultScore || 3
                                    }
                                });
                            });
                            results.questionsCreated++;
                        }
                    }
                }

                console.log(`✅ Completed trade: ${trade}`);

            } catch (error) {
                console.error(`Failed to process trade ${trade}:`, error);
                results.errors.push(`Failed to process trade ${trade}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        return NextResponse.json({
            success: true,
            message: `Trade data population complete: ${results.tradesProcessed} trades processed`,
            results
        });

    } catch (error) {
        console.error('❌ Trade data population failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to populate trade data',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

/**
 * Get comprehensive trade data from database instead of hardcoded values
 */
async function getTradeDataFromDatabase(): Promise<Record<string, any>> {
    try {
        // Get existing trade configurations from database
        const tradeConfigs = await prisma.tradeConfiguration.findMany();

        // Get trade weight overrides from database
        const weightOverrides = await prisma.tradeWeightOverride.findMany();

        // Get default match configuration
        const defaultConfig = await prisma.matchConfiguration.findFirst();

        // If no data exists in database, return basic structure for known trades
        if (tradeConfigs.length === 0) {
            console.log('⚠️ No trade configurations found in database. Creating basic structure.');
            return createBasicTradeStructure();
        }

        // Build trade data from database records
        const tradeData: Record<string, any> = {};

        for (const config of tradeConfigs) {
            // Get weight overrides for this trade
            const overrides = weightOverrides.filter(w => w.trade === config.trade);

            tradeData[config.trade] = {
                displayName: config.displayName || config.trade,
                description: config.description || `Professional ${config.trade} services`,
                requiredLicenses: config.requiredLicenses || [],
                preferredCertifications: config.preferredCerts || [],
                averageSalaryMin: 40000, // Default values since not in schema
                averageSalaryMax: 80000, // Default values since not in schema
                physicalDemands: [], // Not in current schema
                workEnvironments: [], // Not in current schema  
                careerProgression: [], // Not in current schema
                requiredSkills: config.requiredSkills || [],
                softSkillsImportance: {}, // Not in current schema
                weightOverrides: overrides.map(override => ({
                    industry: override.industry,
                    motivationWeight: override.motivationWeight || defaultConfig?.motivationWeight || 0.45,
                    wageWeight: override.wageWeight || defaultConfig?.wageWeight || 0.20,
                    commuteWeight: override.commuteWeight || defaultConfig?.commuteWeight || 0.15,
                    shiftWeight: override.shiftWeight || defaultConfig?.shiftWeight || 0.10,
                    certificationWeight: override.certificationWeight || defaultConfig?.certificationWeight || 0.05,
                    urgencyWeight: override.urgencyWeight || defaultConfig?.urgencyWeight || 0.05
                })),
                assessmentQuestions: [] // Will be populated from assessment responses if needed
            };
        }

        console.log(`✅ Loaded trade data from database for ${Object.keys(tradeData).length} trades`);
        return tradeData;

    } catch (error) {
        console.error('❌ Failed to load trade data from database:', error);
        // Fallback to basic structure
        return createBasicTradeStructure();
    }
}

/**
 * Create basic trade structure when no database data exists
 */
function createBasicTradeStructure(): Record<string, any> {
    const basicTrades = ['Electrician', 'Plumber', 'HVAC', 'Welder', 'CDL'];
    const tradeData: Record<string, any> = {};

    for (const trade of basicTrades) {
        tradeData[trade] = {
            displayName: trade,
            description: `Professional ${trade} services`,
            requiredLicenses: [`${trade} License`],
            preferredCertifications: ['OSHA 10'],
            averageSalaryMin: 40000,
            averageSalaryMax: 80000,
            physicalDemands: ['Physical work required'],
            workEnvironments: ['Various'],
            careerProgression: ['Entry Level', 'Experienced', 'Senior'],
            requiredSkills: ['Technical skills', 'Safety procedures'],
            softSkillsImportance: {
                'Safety-Focused': 10,
                'Technical Skills': 9,
                'Problem Solver': 8
            },
            weightOverrides: [{
                industry: 'default',
                motivationWeight: 0.45,
                wageWeight: 0.20,
                commuteWeight: 0.15,
                shiftWeight: 0.10,
                certificationWeight: 0.05,
                urgencyWeight: 0.05
            }],
            assessmentQuestions: []
        };
    }

    return tradeData;
}
