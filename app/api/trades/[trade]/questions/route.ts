import { NextRequest, NextResponse } from 'next/server'
import { getTradeApplicationQuestions } from '@/data/trade-specific-data'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ trade: string }> }
) {
  try {
    const { trade } = await params
    
    if (!trade) {
      return NextResponse.json(
        { error: 'Trade parameter is required' },
        { status: 400 }
      )
    }

    const questions = getTradeApplicationQuestions(trade)
    
    if (!questions) {
      return NextResponse.json(
        { error: 'No questions found for this trade' },
        { status: 404 }
      )
    }

    return NextResponse.json(questions)

  } catch (error) {
    console.error('Error fetching trade questions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch trade questions' },
      { status: 500 }
    )
  }
}
