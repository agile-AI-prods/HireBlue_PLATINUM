import { prisma } from '@/lib/prisma'

/**
 * Get salary benchmarks from database (imported from Excel CSV)
 */
export async function getSalaryBenchmarks(trade?: string, industry?: string, location?: string) {
    const whereClause: any = {}

    if (trade) whereClause.trade = trade
    if (industry) whereClause.industry = industry
    if (location) whereClause.location = location

    const data = await prisma.marketHeatmapData.findMany({
        where: whereClause,
        select: {
            trade: true,
            industry: true,
            location: true,
            salaryBenchmark: true
        }
    })

    // Group by trade and return salary data
    const salaryMap = new Map()

    for (const item of data) {
        const key = `${item.trade}-${item.industry || 'default'}`
        if (item.salaryBenchmark && typeof item.salaryBenchmark === 'object') {
            salaryMap.set(key, {
                trade: item.trade,
                industry: item.industry,
                ...item.salaryBenchmark
            })
        }
    }

    return salaryMap
}

/**
 * Get salary benchmark for specific trade/industry combination
 */
export async function getTradeSalaryBenchmark(trade: string, industry?: string) {
    const salaries = await getSalaryBenchmarks(trade, industry)
    const key = `${trade}-${industry || 'default'}`

    // Try specific industry first, then fallback to default
    return salaries.get(key) || salaries.get(`${trade}-default`) || {
        trade,
        min: 40000,
        max: 80000,
        median: 60000
    }
}

/**
 * Get all unique trades with salary data
 */
export async function getTradesWithSalaryData() {
    const data = await prisma.marketHeatmapData.findMany({
        select: {
            trade: true,
            salaryBenchmark: true
        },
        distinct: ['trade']
    })

    return data
        .filter(item => item.salaryBenchmark)
        .map(item => item.trade)
}
