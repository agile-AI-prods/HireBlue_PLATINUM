import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calculateQuadrantScores } from '@/lib/assessmentQuestions'
import { geocodeAddress } from '@/lib/geocoding'
import { calculateProfileCompletion } from '@/lib/profileCompletion'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const getAll = searchParams.get('all') === 'true' // New parameter for getting all candidates

    // Check if this is a request for the authenticated user's own profile
    const isOwnProfile = session?.user?.id && !getAll && searchParams.get('userId') === session.user.id

    // If requesting own profile (candidates accessing their own data)
    if (isOwnProfile || (session?.user?.role === 'candidate' && !getAll)) {
      const candidate = await prisma.candidate.findUnique({
        where: { userId: session.user.id },
        include: {
          user: {
            select: {
              email: true,
              name: true,
              role: true
            }
          },
          documents: true
        }
      })

      return NextResponse.json({ data: candidate })
    }

    // For recruiters, employers, and admins - return paginated list of all candidates
    if (session?.user?.role && ['recruiter', 'employer', 'admin'].includes(session.user.role)) {
      const candidates = await prisma.candidate.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true
            }
          },
          documents: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      // Format candidates to include firstName/lastName from name
      const formattedCandidates = candidates.map(candidate => {
        const nameParts = candidate.user?.name?.split(' ') || ['', '']
        return {
          ...candidate,
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || ''
        }
      })

      const total = await prisma.candidate.count()

      return NextResponse.json({
        data: formattedCandidates,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      })
    }

    // Unauthenticated users get empty response
    return NextResponse.json({ data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } })

  } catch (error) {
    console.error('Error in GET /api/candidates:', error)
    return NextResponse.json({ error: 'Failed to fetch candidates' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Extract special fields that need processing
    const { skills, quadrantAnswers, ...candidateData } = body

    // Calculate quadrant scores from answers if provided
    let quadrantScores: Record<string, any> = {}
    if (quadrantAnswers && Object.keys(quadrantAnswers).length > 0) {
      const scores = calculateQuadrantScores(quadrantAnswers)
      quadrantScores = {
        qIntrinsic: scores.qIntrinsic,
        qGrowth: scores.qGrowth,
        qStability: scores.qStability,
        qSwitching: scores.qSwitching,
        assessmentCompleted: true,
        assessmentCompletedAt: new Date()
      }
    }

    // Geocode address if location and zipCode are provided
    let geoData: Record<string, any> = {}
    if (candidateData.location && candidateData.zipCode) {
      try {
        const coords = await geocodeAddress(candidateData.location, candidateData.zipCode)
        if (coords) {
          geoData = {
            latitude: coords.latitude,
            longitude: coords.longitude
          }
        }
      } catch (error) {
        console.error('Geocoding failed, continuing without coordinates:', error)
      }
    }

    // Merge all data
    const finalData = {
      ...candidateData,
      ...quadrantScores,
      ...geoData
    }

    // Calculate profile completion
    const profileData = calculateProfileCompletion({ ...candidateData, ...quadrantScores });
    finalData.profileCompletion = profileData.completion;
    finalData.profileCompletionStatus = profileData.status;

    // Check if candidate already exists
    const existingCandidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    })

    let candidate
    if (existingCandidate) {
      // Update existing candidate
      candidate = await prisma.candidate.update({
        where: { userId: session.user.id },
        data: finalData
      })
    } else {
      // Create new candidate
      candidate = await prisma.candidate.create({
        data: {
          ...finalData,
          userId: session.user.id
        }
      })
    }

    // If assessment was completed, trigger match calculation in background
    if (quadrantScores.assessmentCompleted) {
      // Fire and forget - don't wait for this to complete
      // Use existing batch matching endpoint
      fetch(`${process.env.NEXTAUTH_URL}/api/matching/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'candidate',
          ids: [candidate.id]
        })
      }).catch(err => console.error('Failed to trigger match calculation:', err))
    }

    return NextResponse.json({ data: candidate })
  } catch (error) {
    console.error('Error in POST /api/candidates:', error)
    return NextResponse.json({ error: 'Failed to save candidate data' }, { status: 500 })
  }
}
