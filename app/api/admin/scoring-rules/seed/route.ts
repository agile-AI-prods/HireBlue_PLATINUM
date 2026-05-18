import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Admin only
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    // Read the CSV file from the data directory
    const csvPath = path.join(process.cwd(), 'data', 'HireBlue_Trade_Scoring_and_Quad_Resumes.csv')

    if (!fs.existsSync(csvPath)) {
      return NextResponse.json({ error: 'CSV file not found' }, { status: 404 })
    }

    const csvContent = fs.readFileSync(csvPath, 'utf-8')
    const lines = csvContent.trim().split('\n')
    const headers = lines[0].split(',')

    // Validate CSV structure
    const expectedHeaders = ['QuestionKey', 'Question', 'Quadrant', 'Option', 'Score']
    if (!expectedHeaders.every(h => headers.includes(h))) {
      return NextResponse.json({
        error: 'Invalid CSV format',
        expected: expectedHeaders,
        found: headers
      }, { status: 400 })
    }

    // Parse CSV rows
    const rules = []
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue

      // Simple CSV parsing (handles basic cases)
      const values = parseCSVLine(line)
      if (values.length < 5) continue

      const [questionKey, question, quadrant, option, scoreStr] = values
      const score = parseInt(scoreStr)

      if (isNaN(score)) {
        console.warn(`Invalid score for row ${i + 1}: ${scoreStr}`)
        continue
      }

      rules.push({
        questionKey: questionKey.trim(),
        question: question.trim(),
        quadrant: quadrant.trim(),
        option: option.trim(),
        score
      })
    }

    if (rules.length === 0) {
      return NextResponse.json({ error: 'No valid rules found in CSV' }, { status: 400 })
    }

    // Clear existing rules and insert new ones
    await prisma.scoringRule.deleteMany({})

    const created = await prisma.scoringRule.createMany({
      data: rules,
      skipDuplicates: true
    })

    return NextResponse.json({
      message: 'Scoring rules seeded successfully',
      rulesCreated: created.count,
      totalRules: rules.length
    })

  } catch (error) {
    console.error('Scoring rules seed failed:', error)
    return NextResponse.json({ error: 'Failed to seed scoring rules' }, { status: 500 })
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
