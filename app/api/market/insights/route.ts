import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getTradeSalaryBenchmark } from '@/lib/salary-utils'

interface InsightsRequest {
  trade: string
  industry: string
  location: string
  salaryRange?: { min: number; max: number }
}

export async function POST(request: NextRequest) {
  try {
    const { trade, industry, location, salaryRange }: InsightsRequest = await request.json()

    if (!trade || !industry || !location) {
      return NextResponse.json(
        { error: 'Trade, industry, and location are required' },
        { status: 400 }
      )
    }

    // Get market heatmap data
    const heatmapData = await prisma.marketHeatmapData.findFirst({
      where: {
        trade,
        industry,
        location: {
          contains: location.split(',')[0] // Match city
        }
      }
    })

    // Get candidate pool size
    const candidatePoolSize = await prisma.candidate.count({
      where: {
        licenseType: trade,
        location: {
          contains: location.split(',')[0]
        },
        profileCompletionStatus: 'application_ready'
      }
    })

    // Get competing employers
    const competingEmployers = await prisma.employer.count({
      where: {
        industry,
        location: {
          contains: location.split(',')[0]
        },
        onboardingComplete: true
      }
    })

    // Calculate competitiveness
    const supplyDemandRatio = candidatePoolSize / Math.max(competingEmployers, 1)
    let competitiveness = 'Medium'

    if (supplyDemandRatio < 0.5) {
      competitiveness = 'High' // More employers than candidates
    } else if (supplyDemandRatio > 2) {
      competitiveness = 'Low' // Many more candidates than employers
    }

    // Generate salary benchmark
    const salaryBenchmark = await getSalaryBenchmark(trade, industry, location)

    // Generate recommendations
    const recommendedAdjustments = generateRecommendations(
      salaryRange,
      salaryBenchmark,
      competitiveness,
      candidatePoolSize
    )

    // Calculate expected response rate
    const baseResponseRate = 15 // Base 15% response rate
    let expectedResponseRate = baseResponseRate

    if (competitiveness === 'Low') expectedResponseRate += 10
    if (competitiveness === 'High') expectedResponseRate -= 5

    if (salaryRange && isCompetitiveSalary(salaryRange, salaryBenchmark)) {
      expectedResponseRate += 8
    }

    const insights = {
      candidatePoolSize,
      competitiveness,
      salaryBenchmark,
      recommendedAdjustments,
      expectedResponseRate: Math.min(Math.max(expectedResponseRate, 5), 35), // Cap between 5-35%
      marketData: {
        supplyDemandRatio,
        competingEmployers,
        avgMatchScore: heatmapData?.avgMatchScore || 65
      }
    }

    return NextResponse.json(insights)

  } catch (error) {
    console.error('Error generating market insights:', error)
    return NextResponse.json(
      { error: 'Failed to generate market insights' },
      { status: 500 }
    )
  }
}

async function getSalaryBenchmark(trade: string, industry: string, location: string) {
  // Get salary data from database (imported from Excel CSV)
  const dbSalary = await getTradeSalaryBenchmark(trade, industry)

  // Industry-specific salary multipliers
  const industryMultipliers: Record<string, number> = {
    'Energy': 1.2,
    'Manufacturing': 1.1,
    'Construction': 1.0,
    'Facilities': 0.95,
    'Logistics': 0.9
  }

  const multiplier = industryMultipliers[industry] || 1.0

  return {
    min: Math.round(dbSalary.min * multiplier),
    max: Math.round(dbSalary.max * multiplier),
    median: Math.round(dbSalary.median * multiplier)
  }
}

function generateRecommendations(
  salaryRange: { min: number; max: number } | undefined,
  benchmark: { min: number; max: number; median: number },
  competitiveness: string,
  candidatePoolSize: number
): string[] {
  const recommendations = []

  // Salary recommendations
  if (salaryRange) {
    if (salaryRange.max < benchmark.min) {
      recommendations.push(`💰 Consider increasing salary range - current max is ${((benchmark.min - salaryRange.max) / salaryRange.max * 100).toFixed(0)}% below market minimum`)
    } else if (salaryRange.min > benchmark.max) {
      recommendations.push(`💸 Salary range may be too high - consider lowering minimum to attract more candidates`)
    } else if (salaryRange.min < benchmark.median && salaryRange.max >= benchmark.median) {
      recommendations.push(`✅ Salary range is competitive and spans market median`)
    }
  } else {
    recommendations.push(`💡 Add salary range ($${benchmark.min.toLocaleString()}-$${benchmark.max.toLocaleString()}) to attract 35% more applications`)
  }

  // Competition-based recommendations
  if (competitiveness === 'High') {
    recommendations.push(`🏃‍♂️ High competition market - highlight unique benefits like flexible schedules or professional development`)
    recommendations.push(`⚡ Post job urgently and respond to applications within 24 hours`)
  } else if (competitiveness === 'Low') {
    recommendations.push(`🎯 Great candidate market - you can be selective with requirements`)
  }

  // Pool size recommendations
  if (candidatePoolSize < 10) {
    recommendations.push(`📍 Consider expanding location radius by 25 miles to access ${Math.round(candidatePoolSize * 2.5)} more candidates`)
    recommendations.push(`🔄 Consider related trades (e.g., Electrical → Controls, HVAC → Mechanical)`)
  } else if (candidatePoolSize > 50) {
    recommendations.push(`🎉 Excellent candidate pool - you can set specific requirements`)
  }

  return recommendations
}

function isCompetitiveSalary(
  offered: { min: number; max: number },
  benchmark: { min: number; max: number; median: number }
): boolean {
  return offered.min >= benchmark.min && offered.max >= benchmark.median
}
