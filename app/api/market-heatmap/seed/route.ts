import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/market-heatmap/seed
 * Seed the MarketHeatmapData table with sample data
 */
export async function POST(request: NextRequest) {
    try {
        console.log('Seeding market heatmap data...');

        // Check if data already exists
        const existingCount = await prisma.marketHeatmapData.count();

        if (existingCount > 0) {
            return NextResponse.json({
                message: `Market heatmap already has ${existingCount} records. Skipping seed.`,
                existingRecords: existingCount
            });
        }

        // Sample trades and industries
        const trades = [
            'Electrician',
            'Plumber',
            'HVAC Technician',
            'Welder',
            'Carpenter',
            'CDL Driver',
            'Heavy Equipment Operator',
            'Painter',
            'Roofer',
            'Concrete Worker'
        ];

        const industries = [
            'Construction',
            'Manufacturing',
            'Energy & Utilities',
            'Transportation',
            'Healthcare Facilities',
            'Commercial Real Estate',
            'Residential Services',
            'Industrial Maintenance',
            'Infrastructure',
            'Oil & Gas'
        ];

        const locations = [
            'Texas',
            'California',
            'Florida',
            'New York',
            'Pennsylvania',
            'Illinois',
            'Ohio',
            'Georgia',
            'North Carolina',
            'Michigan'
        ];

        const competitivenessLevels = ['High', 'Medium', 'Low'];

        // Generate sample data
        const seedData = [];

        for (const trade of trades) {
            for (const industry of industries) {
                for (const location of locations.slice(0, 3)) { // Limit locations to keep data manageable
                    const supplyDemandRatio = Math.random() * 2 + 0.5; // 0.5 to 2.5
                    const avgMatchScore = Math.random() * 40 + 60; // 60 to 100
                    const competitiveness = competitivenessLevels[Math.floor(Math.random() * competitivenessLevels.length)];

                    // Generate salary benchmark
                    const baseSalary = Math.floor(Math.random() * 50000) + 40000; // 40k to 90k base
                    const salaryBenchmark = {
                        min: baseSalary,
                        max: baseSalary + Math.floor(Math.random() * 30000) + 10000,
                        median: baseSalary + Math.floor(Math.random() * 15000) + 5000
                    };

                    seedData.push({
                        trade,
                        industry,
                        location,
                        supplyDemandRatio,
                        avgMatchScore,
                        competitiveness,
                        salaryBenchmark
                    });
                }
            }
        }

        // Insert data in batches
        const batchSize = 100;
        let insertedCount = 0;

        for (let i = 0; i < seedData.length; i += batchSize) {
            const batch = seedData.slice(i, i + batchSize);

            await prisma.marketHeatmapData.createMany({
                data: batch,
                skipDuplicates: true
            });

            insertedCount += batch.length;
            console.log(`Inserted batch ${Math.ceil(i / batchSize) + 1}: ${insertedCount}/${seedData.length} records`);
        }

        console.log(`Successfully seeded ${insertedCount} market heatmap records`);

        return NextResponse.json({
            message: 'Market heatmap data seeded successfully',
            recordsCreated: insertedCount,
            trades: trades.length,
            industries: industries.length,
            locations: locations.slice(0, 3).length
        });

    } catch (error) {
        console.error('Error seeding market heatmap data:', error);
        return NextResponse.json(
            { error: 'Failed to seed market heatmap data', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
