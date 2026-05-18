import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateMatchScore } from '@/lib/matching/calculateMatchScore';

/**
 * POST /api/matching/batch
 * Calculate match scores for all candidate-job pairs
 * This is a background job endpoint that should be run periodically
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

    // Only admins and system can run batch calculations
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Access denied. Admin role required.' },
        { status: 403 }
      );
    }

    const startTime = Date.now();

    // Get all candidates with completed assessments
    const candidates = await prisma.candidate.findMany({
      where: {
        assessmentCompleted: true,
        qIntrinsic: { not: null },
      },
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
        yearsExperience: true,
        softSkills: true,
        availabilityOTWeekend: true,
      },
    });

    // Get all active jobs
    const jobs = await prisma.job.findMany({
      where: {
        status: 'published',
      },
      select: {
        id: true,
        employerId: true,
        qIntrinsic: true,
        qGrowth: true,
        qStability: true,
        qSwitching: true,
        salaryMin: true,
        salaryMax: true,
        location: true,
        commuteRadius: true,
        shiftPatterns: true,
        certifications: true,
        urgencyLevel: true,
        hiringUrgency: true,
        overtimeRequired: true,
        trade: true,
      },
    });

    let calculatedCount = 0;
    let updatedCount = 0;
    let createdCount = 0;
    const errors: string[] = [];

    // Process in batches to avoid overwhelming the database
    const BATCH_SIZE = 100;

    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];

      for (let j = 0; j < jobs.length; j++) {
        const job = jobs[j];

        try {
          // Prepare data for matching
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
            preferredShifts: candidate.preferredShifts
              ? typeof candidate.preferredShifts === 'string'
                ? JSON.parse(candidate.preferredShifts)
                : candidate.preferredShifts
              : [],
            certifications: candidate.certifications
              ? typeof candidate.certifications === 'string'
                ? JSON.parse(candidate.certifications)
                : candidate.certifications
              : [],
            yearsExperience: candidate.yearsExperience || 0,
            softSkills: candidate.softSkills
              ? typeof candidate.softSkills === 'string'
                ? JSON.parse(candidate.softSkills)
                : candidate.softSkills
              : [],
            availabilityOTWeekend: candidate.availabilityOTWeekend || false,
          };

          const jobMatchData = {
            quadrants: {
              qIntrinsic: job.qIntrinsic || 3.0,
              qGrowth: job.qGrowth || 3.0,
              qStability: job.qStability || 3.0,
              qSwitching: job.qSwitching || 3.0,
            },
            salaryMin: job.salaryMin ? Number(job.salaryMin) : undefined,
            salaryMax: job.salaryMax ? Number(job.salaryMax) : undefined,
            commuteRadius: job.commuteRadius || 50,
            shiftPatterns: job.shiftPatterns
              ? typeof job.shiftPatterns === 'string'
                ? JSON.parse(job.shiftPatterns)
                : job.shiftPatterns
              : [],
            requiredCertifications: job.certifications
              ? typeof job.certifications === 'string'
                ? JSON.parse(job.certifications)
                : job.certifications
              : [],
            urgencyLevel: job.urgencyLevel || 'medium',
            hiringUrgency: job.hiringUrgency || 'medium',
            overtimeRequired: job.overtimeRequired || false,
            trade: job.trade || undefined,
          };

          // Calculate match score
          const matchResult = calculateMatchScore(candidateMatchData, jobMatchData);

          // Check if match already exists
          const existingMatch = await prisma.matchScore.findUnique({
            where: {
              candidateId_jobId: {
                candidateId: candidate.id,
                jobId: job.id,
              },
            },
          });

          if (existingMatch) {
            // Update existing match
            await prisma.matchScore.update({
              where: {
                candidateId_jobId: {
                  candidateId: candidate.id,
                  jobId: job.id,
                },
              },
              data: {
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
                updatedAt: new Date(),
              },
            });
            updatedCount++;
          } else {
            // Create new match
            await prisma.matchScore.create({
              data: {
                candidateId: candidate.id,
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
            });
            createdCount++;
          }

          calculatedCount++;

        } catch (error) {
          errors.push(`Error calculating match for candidate ${candidate.id} and job ${job.id}: ${error}`);
        }

        // Commit batch to database
        if (calculatedCount % BATCH_SIZE === 0) {
          console.log(`Processed ${calculatedCount} matches...`);
        }
      }
    }

    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000; // seconds

    return NextResponse.json({
      success: true,
      statistics: {
        totalCandidates: candidates.length,
        totalJobs: jobs.length,
        potentialMatches: candidates.length * jobs.length,
        calculatedCount,
        createdCount,
        updatedCount,
        errorCount: errors.length,
        duration: `${duration.toFixed(2)}s`,
      },
      errors: errors.length > 0 ? errors.slice(0, 10) : [], // Return first 10 errors
    });

  } catch (error) {
    console.error('Error in batch match calculation:', error);
    return NextResponse.json(
      { error: 'Failed to calculate batch matches', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * GET /api/matching/batch
 * Get batch calculation status and statistics
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get statistics
    const totalMatches = await prisma.matchScore.count();
    const recentMatches = await prisma.matchScore.findMany({
      where: {
        updatedAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        },
      },
      select: {
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: 1,
    });

    const excellentMatches = await prisma.matchScore.count({
      where: {
        overallScore: { gte: 80 },
      },
    });

    const goodMatches = await prisma.matchScore.count({
      where: {
        overallScore: { gte: 70, lt: 80 },
      },
    });

    return NextResponse.json({
      totalMatches,
      excellentMatches,
      goodMatches,
      lastCalculation: recentMatches[0]?.updatedAt || null,
      coverage: {
        candidates: await prisma.candidate.count({ where: { assessmentCompleted: true } }),
        jobs: await prisma.job.count({ where: { status: 'published' } }),
      },
    });

  } catch (error) {
    console.error('Error getting batch status:', error);
    return NextResponse.json(
      { error: 'Failed to get batch status' },
      { status: 500 }
    );
  }
}
