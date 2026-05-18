import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, connectWithRetry } from '@/lib/prisma';

/**
 * GET /api/matching/candidate/[id]
 * Get all match scores for a specific candidate
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const minScore = parseFloat(searchParams.get('minScore') || '0');
    const limit = parseInt(searchParams.get('limit') || '50');
    const jobId = searchParams.get('jobId'); // Optional filter by specific job

    // Ensure database connection
    await connectWithRetry(3);

    // Get candidate data
    const candidate = await prisma.candidate.findUnique({
      where: { id },
      select: {
        id: true,
        qIntrinsic: true,
        qGrowth: true,
        qStability: true,
        qSwitching: true,
        expectedSalaryMin: true,
        expectedSalaryMax: true,
        zipCode: true,
        maxCommuteMiles: true,
        preferredShifts: true,
        certifications: true,
        assessmentCompleted: true,
      },
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    if (!candidate.assessmentCompleted || !candidate.qIntrinsic) {
      return NextResponse.json(
        { error: 'Candidate has not completed assessment' },
        { status: 400 }
      );
    }

    // Get all active jobs (or specific job if jobId provided)
    const allJobs = await prisma.job.findMany({
      where: {
        status: 'active',
        ...(jobId ? { id: jobId } : {}),
      },
      include: {
        employer: {
          select: {
            companyName: true,
            location: true,
            industry: true,
            qIntrinsic: true,
            qGrowth: true,
            qStability: true,
            qSwitching: true,
          },
        },
      },
    });

    // Get existing match scores
    const existingMatches = await prisma.matchScore.findMany({
      where: { candidateId: id },
    });

    const existingMatchMap = new Map(
      existingMatches.map(m => [m.jobId, m])
    );

    // Calculate or retrieve match scores for all jobs
    const { calculateMatchScore } = await import('@/lib/matching/calculateMatchScore');
    const matchPromises = allJobs.map(async (job) => {
      let matchScore = existingMatchMap.get(job.id);

      // If match doesn't exist, calculate it on-the-fly
      if (!matchScore) {
        const candidateMatchData = {
          quadrants: {
            qIntrinsic: candidate.qIntrinsic || 3.0,
            qGrowth: candidate.qGrowth || 3.0,
            qStability: candidate.qStability || 3.0,
            qSwitching: candidate.qSwitching || 3.0,
          },
          expectedSalaryMin: candidate.expectedSalaryMin ? Number(candidate.expectedSalaryMin) : undefined,
          expectedSalaryMax: candidate.expectedSalaryMax ? Number(candidate.expectedSalaryMax) : undefined,
          zipCode: candidate.zipCode || undefined,
          maxCommuteMiles: candidate.maxCommuteMiles || 50,
          preferredShifts: candidate.preferredShifts || [],
          certifications: candidate.certifications || [],
        };

        const jobQuadrants = {
          qIntrinsic: job.qIntrinsic || job.employer.qIntrinsic || 3.0,
          qGrowth: job.qGrowth || job.employer.qGrowth || 3.0,
          qStability: job.qStability || job.employer.qStability || 3.0,
          qSwitching: job.qSwitching || job.employer.qSwitching || 3.0,
        };

        const shiftPatterns = Array.isArray(job.shiftPatterns)
          ? job.shiftPatterns
          : typeof job.shiftPatterns === 'string'
            ? JSON.parse(job.shiftPatterns as string)
            : [];

        const requiredCertifications = Array.isArray(job.certifications)
          ? job.certifications
          : typeof job.certifications === 'string'
            ? JSON.parse(job.certifications as string)
            : [];

        const jobMatchData = {
          quadrants: jobQuadrants,
          salaryMin: job.salaryMin ? Number(job.salaryMin) : undefined,
          salaryMax: job.salaryMax ? Number(job.salaryMax) : undefined,
          zipCode: undefined,
          commuteRadius: job.commuteRadius || 50,
          shiftPatterns,
          requiredCertifications,
          urgencyLevel: job.urgencyLevel || 'medium',
        };

        const matchResult = calculateMatchScore(candidateMatchData, jobMatchData);

        // Save to database for future use (async, don't wait)
        prisma.matchScore.create({
          data: {
            candidateId: id,
            jobId: job.id,
            overallScore: matchResult.overallScore,
            motivationAlignment: matchResult.motivationAlignment,
            wageAlignment: matchResult.wageAlignment,
            commuteCompatibility: matchResult.commuteCompatibility,
            shiftCompatibility: matchResult.shiftCompatibility,
            certificationsBonus: matchResult.certificationsBonus,
            urgencyBonus: matchResult.urgencyBonus,
            distanceMiles: matchResult.distance,
            commuteOverLimit: matchResult.commuteOverLimit || false,
            strengths: matchResult.strengths,
            gaps: matchResult.gaps,
            recommendations: matchResult.recommendations,
          },
        }).catch(err => console.error('Error saving match score:', err));

        // Use the calculated result
        matchScore = {
          id: 'temp-' + job.id,
          candidateId: id,
          jobId: job.id,
          overallScore: matchResult.overallScore,
          motivationAlignment: matchResult.motivationAlignment,
          wageAlignment: matchResult.wageAlignment,
          commuteCompatibility: matchResult.commuteCompatibility,
          shiftCompatibility: matchResult.shiftCompatibility,
          certificationsBonus: matchResult.certificationsBonus,
          urgencyBonus: matchResult.urgencyBonus,
          strengths: matchResult.strengths,
          gaps: matchResult.gaps,
          recommendations: matchResult.recommendations,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any;
      }

      return {
        matchScore,
        job,
      };
    });

    const matchResults = await Promise.all(matchPromises);

    // Filter by minimum score and sort
    const matches = matchResults
      .filter(({ matchScore }) => Number(matchScore?.overallScore) >= minScore)
      .sort((a: any, b: any) => Number(b.matchScore?.overallScore) - Number(a.matchScore.overallScore))
      .slice(0, limit)
      .map(({ matchScore, job }) => ({
        matchScore,
        job,
      }));

    // Format response
    const formattedMatches = matches.map(({ matchScore, job }) => ({
      matchId: matchScore?.id,
      overallScore: Number(matchScore?.overallScore),
      job: {
        id: job.id,
        title: job.title,
        trade: job.trade,
        location: job.location,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        urgencyLevel: job.urgencyLevel,
        postedAt: job.postedAt,
        companyName: job.employer?.companyName || 'Unknown Company',
        company: {
          name: job.employer?.companyName || 'Unknown Company',
          location: job.employer?.location,
          industry: job.employer?.industry,
        },
      },
      scores: {
        overall: Number(matchScore?.overallScore),
        motivation: Number(matchScore?.motivationAlignment),
        wage: Number(matchScore?.wageAlignment),
        commute: Number(matchScore?.commuteCompatibility),
        shift: Number(matchScore?.shiftCompatibility),
        certifications: Number(matchScore?.certificationsBonus),
        urgency: Number(matchScore?.urgencyBonus),
      },
      insights: {
        strengths: matchScore?.strengths,
        gaps: matchScore?.gaps,
        recommendations: matchScore?.recommendations,
      },
      calculatedAt: matchScore?.updatedAt,
    }));

    return NextResponse.json({
      candidateId: id,
      totalMatches: formattedMatches.length,
      matches: formattedMatches,
    });
  } catch (error: any) {
    console.error('Error fetching candidate matches:', error);

    // Handle specific Prisma errors
    if (error.code === 'P1001') {
      return NextResponse.json(
        { error: 'Database connection failed. Please try again.' },
        { status: 503 }
      );
    }

    if (error.message?.includes('Engine is not yet connected')) {
      return NextResponse.json(
        { error: 'Database engine not connected. Please try again.' },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

