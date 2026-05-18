import { NextRequest, NextResponse } from 'next/server'
import { calculateDistance, getNearbyZips } from '@/data/zip-centroids'

export async function POST(request: NextRequest) {
  try {
    const { zip1, zip2, radius } = await request.json()
    
    if (!zip1 || !zip2) {
      return NextResponse.json(
        { error: 'Both zip1 and zip2 are required' },
        { status: 400 }
      )
    }

    const distance = calculateDistance(zip1, zip2)
    
    const response: any = {
      zip1,
      zip2,
      distance: distance,
      unit: 'miles'
    }

    // If radius is provided, also return nearby ZIP codes
    if (radius && typeof radius === 'number') {
      const nearbyZips = getNearbyZips(zip1, radius)
      response.nearbyZips = nearbyZips
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error calculating distance:', error)
    return NextResponse.json(
      { error: 'Failed to calculate distance' },
      { status: 500 }
    )
  }
}
