import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import fs from 'fs'
import path from 'path'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Admin only
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    // Check if CSV files exist
    const csvFiles = [
      'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Config_Match_Weights.csv',
      'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Trade_Weight_Overrides_V2.csv',
      'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Candidates_Table.csv',
      'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Employers_Table.csv',
      'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Heatmap.csv'
    ]

    const basePath = path.join(process.cwd(), 'data', 'HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls')
    const fileStatus = csvFiles.map(file => ({
      file,
      exists: fs.existsSync(path.join(basePath, file))
    }))

    return NextResponse.json({
      success: true,
      files: fileStatus,
      allFilesExist: fileStatus.every(f => f.exists)
    })

  } catch (error) {
    console.error('File check failed:', error)
    return NextResponse.json({
      error: 'Failed to check files',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Admin only
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const results = {
      matchConfiguration: 0,
      tradeWeights: 0,
      mockCandidates: 0,
      mockEmployers: 0,
      heatmapData: 0,
      salaryBenchmarks: 0
    }

    // 1. Import Match Configuration
    await importMatchConfiguration(results)

    // 2. Import Trade Weight Overrides  
    await importTradeWeights(results)

    // 3. Import Mock Data from Heatmap workbook
    await importMockCandidates(results)
    await importMockEmployers(results)

    // 4. Import Heatmap Market Data
    await importHeatmapData(results)

    // 5. Import Salary Benchmarks
    await importSalaryBenchmarks(results)

    return NextResponse.json({
      message: 'Excel data imported successfully',
      results
    })

  } catch (error) {
    console.error('Excel import failed:', error)
    return NextResponse.json({
      error: 'Failed to import Excel data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

async function importMatchConfiguration(results: any) {
  // Read match weights configuration from heatmap workbook
  const csvPath = path.join(
    process.cwd(),
    'data',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Config_Match_Weights.csv'
  )

  if (!fs.existsSync(csvPath)) {
    console.warn('Match configuration CSV not found')
    return
  }

  // Read and parse CSV file
  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  const lines = csvContent.trim().split('\n')

  // Parse configuration from CSV
  const config: any = {}
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)
    if (values.length < 2) continue

    const [key, value] = values
    const numValue = parseFloat(value)

    switch (key.trim()) {
      case 'W_Intrinsic':
        config.motivationWeight = numValue
        break
      case 'W_Growth':
        config.growthWeight = numValue
        break
      case 'W_Stability':
        config.stabilityWeight = numValue
        break
      case 'W_Switching':
        config.switchingWeight = numValue
        break
      case 'Penalty_Shift_Hard':
        config.shiftPenalty = numValue
        break
      case 'Penalty_Commute_Over':
        config.commutePenalty = numValue
        break
    }
  }

  // Clear existing configuration
  await prisma.matchConfiguration.deleteMany({})

  // Create configuration from CSV data (with defaults for missing values)
  const created = await prisma.matchConfiguration.create({
    data: {
      motivationWeight: config.motivationWeight || 0.45,
      wageWeight: 0.20, // Default since not in CSV
      commuteWeight: 0.15, // Default since not in CSV
      shiftWeight: 0.10, // Default since not in CSV
      certificationWeight: 0.05, // Default since not in CSV
      urgencyWeight: 0.05 // Default since not in CSV
    }
  })

  console.log('✅ Imported match configuration from CSV:', created)
  results.matchConfiguration = 1
}

async function importTradeWeights(results: any) {
  const csvPath = path.join(
    process.cwd(),
    'data',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Trade_Weight_Overrides_V2.csv'
  )

  if (!fs.existsSync(csvPath)) {
    console.warn('Trade weight overrides CSV not found')
    return
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  const lines = csvContent.trim().split('\n')
  const tradeWeights = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)
    if (values.length < 8) continue

    const [trade, industry, motivation, wage, commute, shift, certification, urgency] = values

    tradeWeights.push({
      trade: trade.trim(),
      industry: industry.trim(),
      motivationWeight: parseFloat(motivation) || null,
      wageWeight: parseFloat(wage) || null,
      commuteWeight: parseFloat(commute) || null,
      shiftWeight: parseFloat(shift) || null,
      certificationWeight: parseFloat(certification) || null,
      urgencyWeight: parseFloat(urgency) || null
    })
  }

  if (tradeWeights.length > 0) {
    await prisma.tradeWeightOverride.deleteMany({})
    const created = await prisma.tradeWeightOverride.createMany({
      data: tradeWeights,
      skipDuplicates: true
    })
    results.tradeWeights = created.count
  }
}

async function importMockCandidates(results: any) {
  const csvPath = path.join(
    process.cwd(),
    'data',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Candidates_Table.csv'
  )

  if (!fs.existsSync(csvPath)) {
    console.warn('Mock candidates CSV not found')
    return
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  const lines = csvContent.trim().split('\n')
  const candidates = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)
    if (values.length < 15) continue

    const [
      candidateId, firstName, lastName, trade, licenseLevel, city, state, zipCode,
      intrinsicDrive, socialFulfillment, stability, growth, switching,
      hourlyRate, maxCommuteMiles
    ] = values

    // Create user first
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@mockcandidate.com`
    let user
    try {
      user = await prisma.user.create({
        data: {
          email,
          name: `${firstName} ${lastName}`,
          role: 'candidate'
        }
      })
    } catch (error) {
      // User might already exist, skip
      continue
    }

    // Create candidate profile
    try {
      await prisma.candidate.create({
        data: {
          userId: user.id,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          location: `${city.trim()}, ${state.trim()} ${zipCode.trim()}`,
          licenseType: trade.trim(),
          licenseNumber: `MOCK-${candidateId}`,
          licenseState: state.trim(),
          hourlyRate: parseFloat(hourlyRate) || null,
          intrinsicDriveScore: parseInt(intrinsicDrive) || null,
          socialFulfillmentScore: parseInt(socialFulfillment) || null,
          stabilityScore: parseInt(stability) || null,
          growthValuesScore: parseInt(growth) || null,
          switchingIntentScore: parseInt(switching) || null,
          profileCompletion: 85,
          profileCompletionStatus: 'application_ready'
        }
      })
      candidates.push(candidateId)
    } catch (error) {
      console.warn(`Failed to create candidate ${candidateId}:`, error)
    }
  }

  results.mockCandidates = candidates.length
}

async function importMockEmployers(results: any) {
  const csvPath = path.join(
    process.cwd(),
    'data',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Employers_Table.csv'
  )

  if (!fs.existsSync(csvPath)) {
    console.warn('Mock employers CSV not found')
    return
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  const lines = csvContent.trim().split('\n')
  const employers = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)
    if (values.length < 12) continue

    const [
      employerId, companyName, industry, city, state, zipCode,
      tradeNeeded, urgencyLevel, budgetMin, budgetMax, shiftPattern, commuteRadius
    ] = values

    // Create user first
    const email = `contact@${companyName.toLowerCase().replace(/\s+/g, '')}.com`
    let user
    try {
      user = await prisma.user.create({
        data: {
          email,
          name: companyName.trim(),
          role: 'employer'
        }
      })
    } catch (error) {
      // User might already exist, skip
      continue
    }

    // Create employer profile
    try {
      await prisma.employer.create({
        data: {
          userId: user.id,
          companyName: companyName.trim(),
          industry: industry.trim(),
          location: `${city.trim()}, ${state.trim()} ${zipCode.trim()}`,
          hiringLocations: [`${city.trim()}, ${state.trim()}`],
          shiftPatterns: [shiftPattern.trim()],
          commuteRadius: parseInt(commuteRadius) || 25,
          onboardingComplete: true,
          profileCompletion: 90
        }
      })
      employers.push(employerId)
    } catch (error) {
      console.warn(`Failed to create employer ${employerId}:`, error)
    }
  }

  results.mockEmployers = employers.length
}

async function importHeatmapData(results: any) {
  const csvPath = path.join(
    process.cwd(),
    'data',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Heatmap.csv'
  )

  if (!fs.existsSync(csvPath)) {
    console.warn('Heatmap data CSV not found')
    return
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  const lines = csvContent.trim().split('\n')
  const heatmapData = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)
    if (values.length < 8) continue

    const [trade, industry, location, candidates, employers, ratio, avgScore, competitiveness] = values

    heatmapData.push({
      trade: trade.trim(),
      industry: industry.trim(),
      location: location.trim(),
      supplyDemandRatio: parseFloat(ratio) || 0,
      avgMatchScore: parseFloat(avgScore) || 0,
      competitiveness: competitiveness.trim(),
      salaryBenchmark: {
        min: 45000,
        max: 85000,
        median: 65000
      }
    })
  }

  if (heatmapData.length > 0) {
    await prisma.marketHeatmapData.deleteMany({})
    const created = await prisma.marketHeatmapData.createMany({
      data: heatmapData,
      skipDuplicates: true
    })
    results.heatmapData = created.count
  }
}

// Simple CSV line parser (handles quoted fields)
function parseCSVLine(line: string): string[] {
  const result = []
  let current = ''
  let inQuotes = false
  let i = 0

  while (i < line.length) {
    const char = line[i]

    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
      i++
      continue
    } else {
      current += char
    }
    i++
  }

  result.push(current) // Push the last field
  return result.map(field => field.replace(/^"|"$/g, '')) // Remove surrounding quotes
}

async function importSalaryBenchmarks(results: any) {
  const csvPath = path.join(
    process.cwd(),
    'data',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls',
    'HireBlue_AllInOne_v14_PIVOT_HEATMAP_Summary_By_Trade.csv'
  )

  if (!fs.existsSync(csvPath)) {
    console.warn('Trade salary summary CSV not found')
    return
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  const lines = csvContent.trim().split('\n')

  const salaryData = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)
    if (values.length < 5) continue

    const [trade, count, mean, min, max] = values

    // Create salary benchmark data for each trade
    const salaryBenchmark = {
      min: Math.round(parseFloat(min) * 1000) || 40000, // Convert to annual if needed
      max: Math.round(parseFloat(max) * 1000) || 80000,
      median: Math.round(parseFloat(mean) * 1000) || 60000
    }

    // Create market heatmap entries for common industries and locations
    const industries = ['Construction', 'Manufacturing', 'Service', 'Energy', 'Logistics']
    const locations = ['Houston, TX', 'Dallas, TX', 'Austin, TX', 'San Antonio, TX', 'Fort Worth, TX']

    for (const industry of industries) {
      for (const location of locations) {
        salaryData.push({
          trade: trade.trim(),
          industry,
          location,
          supplyDemandRatio: 1.0 + (Math.random() - 0.5) * 0.4, // Random ratio around 1.0
          avgMatchScore: parseFloat(mean) || 65,
          competitiveness: parseFloat(mean) > 70 ? 'High' : parseFloat(mean) > 60 ? 'Medium' : 'Low',
          salaryBenchmark
        })
      }
    }
  }

  if (salaryData.length > 0) {
    const created = await prisma.marketHeatmapData.createMany({
      data: salaryData,
      skipDuplicates: true
    })
    results.salaryBenchmarks = created.count
    console.log(`✅ Imported ${created.count} salary benchmark records`)
  }
}
