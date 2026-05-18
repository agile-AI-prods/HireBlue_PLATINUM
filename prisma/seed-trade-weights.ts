import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedTradeWeights() {
    console.log('🌱 Seeding trade weight overrides from Excel data...');

    // Trade weight overrides from Trade_Weight_Overrides_V2.csv
    const tradeWeights = [
        {
            trade: 'CDL',
            industry: 'default', // Default for all industries
            motivationWeight: 0.40,
            wageWeight: 0.20,
            commuteWeight: 0.20,
            shiftWeight: 0.10,
            certificationWeight: 0.05,
            urgencyWeight: 0.05,
        },
        {
            trade: 'Welder',
            industry: 'default',
            motivationWeight: 0.45,
            wageWeight: 0.20,
            commuteWeight: 0.15,
            shiftWeight: 0.10,
            certificationWeight: 0.05,
            urgencyWeight: 0.05,
        },
        {
            trade: 'Electrician',
            industry: 'default',
            motivationWeight: 0.50,
            wageWeight: 0.15,
            commuteWeight: 0.15,
            shiftWeight: 0.10,
            certificationWeight: 0.05,
            urgencyWeight: 0.05,
        }
    ];

    for (const weight of tradeWeights) {
        await prisma.tradeWeightOverride.upsert({
            where: {
                trade_industry: {
                    trade: weight.trade,
                    industry: weight.industry
                }
            },
            update: {
                motivationWeight: weight.motivationWeight,
                wageWeight: weight.wageWeight,
                commuteWeight: weight.commuteWeight,
                shiftWeight: weight.shiftWeight,
                certificationWeight: weight.certificationWeight,
                urgencyWeight: weight.urgencyWeight,
            },
            create: {
                trade: weight.trade,
                industry: weight.industry,
                motivationWeight: weight.motivationWeight,
                wageWeight: weight.wageWeight,
                commuteWeight: weight.commuteWeight,
                shiftWeight: weight.shiftWeight,
                certificationWeight: weight.certificationWeight,
                urgencyWeight: weight.urgencyWeight,
            }
        });

        console.log(`✅ Seeded weight override for ${weight.trade}`);
    }

    console.log('🎉 Trade weight overrides seeded successfully!');
}

seedTradeWeights()
    .catch((e) => {
        console.error('❌ Error seeding trade weights:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
