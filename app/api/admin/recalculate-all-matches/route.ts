import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateMatchScore } from '@/lib/matching/calculateMatchScore';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all active candidates with quadrant scores
    const candidates = await prisma.candidate.findMany({
      where: {
        assessmentCompleted: true,
        qIntrinsic: { not: null },
        qGrowth: { not: null },
        qStability: { not: null },
        qSwitching: { not: null },
      },
    });

    // Get all active jobs with quadrant scores
    const jobs = await prisma.job.findMany({
      where: {
        status: 'active',
        qIntrinsic: { not: null },
        qGrowth: { not: null },
        qStability: { not: null },
        qSwitching: { not: null },
      },
    });

    let matchesCreated = 0;
    let matchesUpdated = 0;
    const errors: string[] = [];

    // Calculate matches for each candidate-job pair
    for (const candidate of candidates) {
      for (const job of jobs) {
        try {
          // Transform candidate data to match interface
          const candidateData = {
            quadrants: {
              qIntrinsic: candidate.qIntrinsic || 3,
              qGrowth: candidate.qGrowth || 3,
              qStability: candidate.qStability || 3,
              qSwitching: candidate.qSwitching || 3,
            },
            expectedSalaryMin: candidate.expectedSalaryMin ? Number(candidate.expectedSalaryMin) : undefined,
            expectedSalaryMax: candidate.expectedSalaryMax ? Number(candidate.expectedSalaryMax) : undefined,
            zipCode: candidate.location || undefined,
            maxCommuteMiles: candidate.maxCommuteMiles || 25,
            preferredShifts: candidate.preferredShifts || [],
            certifications: candidate.certifications || [],
            softSkills: candidate.softSkills || [],
            yearsExperience: candidate.yearsExperience || undefined,
            availabilityOTWeekend: candidate.availabilityOTWeekend || false,
          };

          // Transform job data to match interface
          const jobData = {
            quadrants: {
              qIntrinsic: job.qIntrinsic || 3,
              qGrowth: job.qGrowth || 3,
              qStability: job.qStability || 3,
              qSwitching: job.qSwitching || 3,
            },
            salaryMin: job.salaryMin ? Number(job.salaryMin) : undefined,
            salaryMax: job.salaryMax ? Number(job.salaryMax) : undefined,
            zipCode: job.location || undefined,
            shiftPatterns: Array.isArray(job.shiftPatterns)
              ? (job.shiftPatterns as string[]).filter(Boolean)
              : [],
            requiredCertifications: Array.isArray(job.certifications)
              ? (job.certifications as string[]).filter(Boolean)
              : [],
            urgencyLevel: job.urgencyLevel || 'normal',
            trade: job.trade,
            desiredSoftSkills: [],
            minYearsExperience: undefined,
            overtimeRequired: job.overtimeRequired || false,
          };

          const matchResult = calculateMatchScore(candidateData, jobData);

          // Check if match already exists
          const existingMatch = await prisma.matchScore.findFirst({
            where: {
              candidateId: candidate.id,
              jobId: job.id,
            },
          });

          if (existingMatch) {
            // Update existing match
            await prisma.matchScore.update({
              where: { id: existingMatch.id },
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
              },
            });
            matchesUpdated++;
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
            matchesCreated++;
          }
        } catch (error: any) {
          errors.push(`Error calculating match for candidate ${candidate.id} and job ${job.id}: ${error.message}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Batch matching completed',
      stats: {
        candidatesProcessed: candidates.length,
        jobsProcessed: jobs.length,
        matchesCreated,
        matchesUpdated,
        totalMatches: matchesCreated + matchesUpdated,
        errors: errors.length,
      },
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error('Error in batch matching:', error);
    return NextResponse.json(
      { error: 'Failed to recalculate matches', details: error.message },
      { status: 500 }
    );
  }
}
