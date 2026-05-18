import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateMatchScore } from '@/lib/matching/calculateMatchScore';

/**
 * POST /api/matching/calculate
 * Calculate match score between a candidate and a job
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { candidateId, jobId } = body;

    if (!candidateId || !jobId) {
      return NextResponse.json(
        { error: 'candidateId and jobId are required' },
        { status: 400 }
      );
    }

    // Fetch candidate data
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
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

    // Fetch job data with employer info
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        employer: {
          select: {
            qIntrinsic: true,
            qGrowth: true,
            qStability: true,
            qSwitching: true,
          },
        },
      },
    });

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    // Use job quadrants if available, otherwise use employer culture quadrants
    const jobQuadrants = {
      qIntrinsic: job.qIntrinsic || job.employer.qIntrinsic || 3.0,
      qGrowth: job.qGrowth || job.employer.qGrowth || 3.0,
      qStability: job.qStability || job.employer.qStability || 3.0,
      qSwitching: job.qSwitching || job.employer.qSwitching || 3.0,
    };

    // Prepare candidate match data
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

    // Prepare job match data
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
      zipCode: undefined, // TODO: Add job location geocoding
      commuteRadius: job.commuteRadius || 50,
      shiftPatterns,
      requiredCertifications,
      urgencyLevel: job.urgencyLevel || 'medium',
    };

    // Calculate match score
    const matchResult = calculateMatchScore(candidateMatchData, jobMatchData);

    // Store match score in database
    const matchScore = await prisma.matchScore.upsert({
      where: {
        candidateId_jobId: {
          candidateId,
          jobId,
        },
      },
      update: {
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
      create: {
        candidateId,
        jobId,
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
    });

    return NextResponse.json({
      success: true,
      matchScore: {
        ...matchResult,
        id: matchScore.id,
        createdAt: matchScore.createdAt,
        updatedAt: matchScore.updatedAt,
      },
    });
  } catch (error) {
    console.error('Error calculating match score:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
