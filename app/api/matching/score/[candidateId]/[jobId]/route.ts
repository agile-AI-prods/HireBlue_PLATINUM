import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateMatchScore, getTradeWeights, DEFAULT_WEIGHTS } from '@/lib/matching/calculateMatchScore';

/**
 * GET /api/matching/score/[candidateId]/[jobId]
 * Get or calculate match score between a specific candidate and job
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ candidateId: string; jobId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { candidateId, jobId } = await params;

        if (!candidateId || !jobId) {
            return NextResponse.json(
                { error: 'candidateId and jobId are required' },
                { status: 400 }
            );
        }

        // Check if match score already exists
        const existingMatch = await prisma.matchScore.findUnique({
            where: {
                candidateId_jobId: {
                    candidateId,
                    jobId,
                },
            },
        });

        if (existingMatch) {
            return NextResponse.json({
                score: existingMatch.overallScore,
                breakdown: {
                    motivationAlignment: existingMatch.motivationAlignment,
                    wageAlignment: existingMatch.wageAlignment,
                    commuteCompatibility: existingMatch.commuteCompatibility,
                    shiftCompatibility: existingMatch.shiftCompatibility,
                    certificationsBonus: existingMatch.certificationsBonus,
                    urgencyBonus: existingMatch.urgencyBonus,
                },
                insights: {
                    strengths: existingMatch.strengths,
                    gaps: existingMatch.gaps,
                    recommendations: existingMatch.recommendations,
                },
                cached: true,
                updatedAt: existingMatch.updatedAt,
            });
        }

        // If not cached, calculate it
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
                yearsExperience: true,
                softSkills: true,
                availabilityOTWeekend: true,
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

        // Fetch job data
        const job = await prisma.job.findUnique({
            where: { id: jobId },
            select: {
                id: true,
                title: true,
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

        if (!job) {
            return NextResponse.json(
                { error: 'Job not found' },
                { status: 404 }
            );
        }

        // Prepare candidate data for matching
        const candidateMatchData = {
            quadrants: {
                qIntrinsic: candidate.qIntrinsic || 0,
                qGrowth: candidate.qGrowth || 0,
                qStability: candidate.qStability || 0,
                qSwitching: candidate.qSwitching || 0,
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

        // Prepare job data for matching
        const jobMatchData = {
            quadrants: {
                qIntrinsic: job.qIntrinsic || 0,
                qGrowth: job.qGrowth || 0,
                qStability: job.qStability || 0,
                qSwitching: job.qSwitching || 0,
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

        // Calculate match score with trade-specific weights
        const weights = job.trade ? await getTradeWeights(job.trade) : DEFAULT_WEIGHTS;
        const matchResult = calculateMatchScore(
            candidateMatchData,
            jobMatchData,
            weights
        );

        // Save to database for future use
        await prisma.matchScore.create({
            data: {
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
            score: matchResult.overallScore,
            breakdown: {
                motivationAlignment: matchResult.motivationAlignment,
                wageAlignment: matchResult.wageAlignment,
                commuteCompatibility: matchResult.commuteCompatibility,
                shiftCompatibility: matchResult.shiftCompatibility,
                certificationsBonus: matchResult.certificationsBonus,
                urgencyBonus: matchResult.urgencyBonus,
            },
            insights: {
                strengths: matchResult.strengths,
                gaps: matchResult.gaps,
                recommendations: matchResult.recommendations,
            },
            cached: false,
        });
    } catch (error) {
        console.error('Error calculating match score:', error);
        return NextResponse.json(
            { error: 'Failed to calculate match score' },
            { status: 500 }
        );
    }
}

