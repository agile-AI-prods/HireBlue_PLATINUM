import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calculateProfileCompletion } from '@/lib/profileCompletion'
import { withErrorHandling, withDatabaseRetry, requireAuth } from '@/lib/errors/errorHandler'

export const GET = withErrorHandling(async (request: NextRequest) => {
  const session = await getServerSession(authOptions)
  const validatedSession = requireAuth()(session)

  // Get candidate profile with retry logic
  const candidate = await withDatabaseRetry(
    () => prisma.candidate.findUnique({
      where: { userId: validatedSession.user.id },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        },
        applications: {
          include: {
            job: {
              include: {
                employer: {
                  select: {
                    companyName: true
                  }
                }
              }
            }
          }
        },
        documents: true,
        educations: true,
        experiences: true,
        skills: true
      }
    }),
    'Fetch candidate profile'
  );

  if (!candidate) {
    return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 })
  }

  // Calculate real-time profile completion with detailed breakdown
  const profileCompletion = calculateProfileCompletion(candidate);

  // Calculate detailed section scores using the same logic as calculateProfileCompletion
  const detailedBreakdown = {
    basicInfo: {
      weight: 30,
      fields: {
        firstName: !!candidate.firstName?.trim(),
        lastName: !!candidate.lastName?.trim(),
        phone: !!candidate.phone?.trim(),
        location: !!candidate.location?.trim(),
        about: !!candidate.about?.trim()
      },
      get completed() {
        return Object.values(this.fields).every(Boolean);
      },
      get score() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        return Math.round((completedCount / Object.keys(this.fields).length) * 100);
      },
      get contribution() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        const sectionCompletion = completedCount / Object.keys(this.fields).length;
        return Math.round(sectionCompletion * this.weight);
      }
    },
    license: {
      weight: 25,
      fields: {
        licenseType: !!candidate.licenseType?.trim(),
        licenseNumber: !!candidate.licenseNumber?.trim(),
        licenseState: !!candidate.licenseState?.trim(),
        licenseExpiry: !!candidate.licenseExpiry
      },
      get completed() {
        return Object.values(this.fields).every(Boolean);
      },
      get score() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        return Math.round((completedCount / Object.keys(this.fields).length) * 100);
      },
      get contribution() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        const sectionCompletion = completedCount / Object.keys(this.fields).length;
        return Math.round(sectionCompletion * this.weight);
      }
    },
    experience: {
      weight: 20,
      fields: {
        experienceLevel: !!candidate.experienceLevel?.trim(),
        yearsExperience: (candidate.yearsExperience || 0) > 0
      },
      get completed() {
        return Object.values(this.fields).every(Boolean);
      },
      get score() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        return Math.round((completedCount / Object.keys(this.fields).length) * 100);
      },
      get contribution() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        const sectionCompletion = completedCount / Object.keys(this.fields).length;
        return Math.round(sectionCompletion * this.weight);
      }
    },
    salary: {
      weight: 15,
      fields: {
        expectedSalaryMin: (Number(candidate.expectedSalaryMin) || 0) > 0,
        expectedSalaryMax: (Number(candidate.expectedSalaryMax) || 0) > 0,
        availabilityStatus: !!candidate.availabilityStatus?.trim()
      },
      get completed() {
        return Object.values(this.fields).every(Boolean);
      },
      get score() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        return Math.round((completedCount / Object.keys(this.fields).length) * 100);
      },
      get contribution() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        const sectionCompletion = completedCount / Object.keys(this.fields).length;
        return Math.round(sectionCompletion * this.weight);
      }
    },
    professional: {
      weight: 10,
      fields: {
        professionalSummary: !!candidate.professionalSummary?.trim(),
        availabilityStartDate: !!candidate.availabilityStartDate,
        readinessTier: !!candidate.readinessTier?.trim()
      },
      get completed() {
        return Object.values(this.fields).every(Boolean);
      },
      get score() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        return Math.round((completedCount / Object.keys(this.fields).length) * 100);
      },
      get contribution() {
        const completedCount = Object.values(this.fields).filter(Boolean).length;
        const sectionCompletion = completedCount / Object.keys(this.fields).length;
        return Math.round(sectionCompletion * this.weight);
      }
    }
  };

  // Convert getters to actual values for JSON serialization
  const serializedBreakdown = {
    basicInfo: {
      weight: detailedBreakdown.basicInfo.weight,
      completed: detailedBreakdown.basicInfo.completed,
      score: detailedBreakdown.basicInfo.score,
      contribution: detailedBreakdown.basicInfo.contribution,
      fields: detailedBreakdown.basicInfo.fields
    },
    license: {
      weight: detailedBreakdown.license.weight,
      completed: detailedBreakdown.license.completed,
      score: detailedBreakdown.license.score,
      contribution: detailedBreakdown.license.contribution,
      fields: detailedBreakdown.license.fields
    },
    experience: {
      weight: detailedBreakdown.experience.weight,
      completed: detailedBreakdown.experience.completed,
      score: detailedBreakdown.experience.score,
      contribution: detailedBreakdown.experience.contribution,
      fields: detailedBreakdown.experience.fields
    },
    salary: {
      weight: detailedBreakdown.salary.weight,
      completed: detailedBreakdown.salary.completed,
      score: detailedBreakdown.salary.score,
      contribution: detailedBreakdown.salary.contribution,
      fields: detailedBreakdown.salary.fields
    },
    professional: {
      weight: detailedBreakdown.professional.weight,
      completed: detailedBreakdown.professional.completed,
      score: detailedBreakdown.professional.score,
      contribution: detailedBreakdown.professional.contribution,
      fields: detailedBreakdown.professional.fields
    }
  };

  // Update the database with the new completion data if it's different
  if (candidate.profileCompletion !== profileCompletion.completion ||
    candidate.profileCompletionStatus !== profileCompletion.status) {
    await prisma.candidate.update({
      where: { id: candidate.id },
      data: {
        profileCompletion: profileCompletion.completion,
        profileCompletionStatus: profileCompletion.status
      }
    });
  }

  // Calculate fit score if missing but quadrant scores exist
  let overallFitScore = candidate.overallFitScore;

  // If overallFitScore is null but we have quadrant scores, calculate it
  if (!overallFitScore && candidate.qIntrinsic && candidate.qGrowth && candidate.qStability && candidate.qSwitching) {
    // Convert 1-5 scale to 0-100 scale and calculate weighted average
    const intrinsicScore = Math.round((candidate.qIntrinsic - 1) * 25); // 1->0, 5->100
    const growthScore = Math.round((candidate.qGrowth - 1) * 25);
    const stabilityScore = Math.round((candidate.qStability - 1) * 25);
    const switchingScore = Math.round((candidate.qSwitching - 1) * 25);

    // Weighted average (same weights as scoring system)
    overallFitScore = Math.round(
      intrinsicScore * 0.25 +
      growthScore * 0.20 +
      stabilityScore * 0.20 +
      growthScore * 0.20 + // Growth Values (same as growth)
      switchingScore * 0.15
    );

    // Update the database with calculated score
    try {
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: { overallFitScore }
      });
    } catch (error) {
      console.error('Error updating calculated fit score:', error);
    }
  }

  // Calculate statistics
  const stats = {
    // Profile information
    profile: {
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      fullName: `${candidate.firstName} ${candidate.lastName}`,
      title: candidate.title,
      location: candidate.location,
      email: candidate.user?.email,
      profileCompletion: profileCompletion.completion, // Use calculated value
      profileCompletionStatus: profileCompletion.status, // Use calculated status
      missingFields: profileCompletion.missingFields, // Add missing fields info
      isVerified: candidate.isVerified,
      availabilityStatus: candidate.availabilityStatus,
      experienceLevel: candidate.experienceLevel,
      licenseNumber: candidate.licenseNumber,
      licenseState: candidate.licenseState,
      licenseType: candidate.licenseType,
      overallFitScore: overallFitScore || 0
    },

    // Dashboard statistics
    appliedJobs: candidate.applications?.length || 0,
    matchingJobs: 0, // Initialize here
    avgMatchScore: 0, // Initialize here

    // Job alerts (mock for now - would need separate table)
    jobAlerts: 0,

    // Messages (mock for now - would need messaging system)
    messages: 0,

    // Shortlisted jobs (mock for now - would need favorites/bookmarks)
    shortlistedJobs: 0,

    // Skills count
    skillsCount: candidate.skills?.length || 0,

    // Documents count
    documentsCount: candidate.documents?.length || 0,

    // Education count
    educationCount: candidate.educations?.length || 0,

    // Experience count
    experienceCount: candidate.experiences?.length || 0,

    // Recent applications (last 6)
    recentApplications: candidate.applications?.slice(-6).map(app => ({
      id: app.id,
      jobTitle: app.job?.title,
      companyName: app.job?.employer?.companyName,
      location: app.job?.location,
      appliedAt: app.appliedAt,
      status: app.status,
      salaryMin: app.job?.salaryMin,
      salaryMax: app.job?.salaryMax,
      workSchedule: app.job?.workSchedule
    })) || [],

    // Profile completion breakdown with detailed scores
    completionBreakdown: {
      basicInfo: serializedBreakdown.basicInfo.completed,
      license: serializedBreakdown.license.completed,
      education: candidate.educations && candidate.educations.length > 0,
      experience: candidate.experiences && candidate.experiences.length > 0,
      skills: candidate.skills && candidate.skills.length > 0,
      documents: candidate.documents && candidate.documents.length > 0
    },

    // Detailed breakdown with scores and contributions
    detailedBreakdown: serializedBreakdown,

    // Fit scores
    fitScores: {
      intrinsicDrive: candidate.intrinsicDriveScore,
      socialFulfillment: candidate.socialFulfillmentScore,
      stability: candidate.stabilityScore,
      growthValues: candidate.growthValuesScore,
      switchingIntent: candidate.switchingIntentScore,
      overall: overallFitScore || 0
    },

    readinessTier: candidate.readinessTier,

    // Salary information
    salary: {
      currentRange: candidate.currentSalaryRange,
      expectedRange: candidate.expectedSalaryRange,
      hourlyRate: candidate.hourlyRate
    }
  }

  // Fetch matching jobs and average match score from MatchScore table with retry logic
  try {
    const matchScores = await withDatabaseRetry(
      () => prisma.matchScore.findMany({
        where: {
          candidateId: candidate.id,
          overallScore: {
            gte: 60 // Only consider matches with score >= 60%
          }
        },
        include: {
          job: true // Include all job data, we'll filter later
        }
      }),
      'Fetch match scores'
    );

    // Filter out matches where job is null or inactive
    const activeMatches = matchScores.filter(match =>
      match.job !== null && match.job.status === 'active'
    );

    // Calculate matching jobs count and average match score
    const matchingJobs = activeMatches.length;
    const avgMatchScore = activeMatches.length > 0
      ? Math.round(activeMatches.reduce((sum, match) => sum + Number(match.overallScore), 0) / activeMatches.length)
      : 0;

    // Add the calculated values to stats
    stats.matchingJobs = matchingJobs;
    stats.avgMatchScore = avgMatchScore;

  } catch (matchError) {
    console.error('Error fetching match scores:', matchError);
    // Set default values if match calculation fails
    stats.matchingJobs = 0;
    stats.avgMatchScore = 0;
  }

  return NextResponse.json({ data: stats });
});
