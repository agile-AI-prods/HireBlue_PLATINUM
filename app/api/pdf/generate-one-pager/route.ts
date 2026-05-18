import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/pdf/generate-one-pager
 * Generate a PDF one-pager for a candidate or job
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { type, id } = body; // type: 'candidate' | 'job', id: string

        if (!type || !id) {
            return NextResponse.json(
                { error: 'Missing type or id' },
                { status: 400 }
            );
        }

        if (type === 'candidate') {
            // Fetch candidate data
            const candidate = await prisma.candidate.findUnique({
                where: { id },
                include: {
                    user: { select: { email: true } },
                },
            });

            if (!candidate) {
                return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
            }

            // Fetch top matches
            const matches = await prisma.matchScore.findMany({
                where: { candidateId: id },
                orderBy: { overallScore: 'desc' },
                take: 5,
                include: {
                    job: {
                        select: {
                            title: true,
                            employer: { select: { companyName: true } },
                        },
                    },
                },
            });

            const pdfData = {
                name: `${candidate.firstName} ${candidate.lastName}`,
                trade: candidate.licenseType || 'N/A',
                location: candidate.location || 'N/A',
                yearsExperience: candidate.yearsExperience || 0,
                expectedSalary: candidate.expectedSalaryMin && candidate.expectedSalaryMax
                    ? `$${candidate.expectedSalaryMin.toLocaleString()} - $${candidate.expectedSalaryMax.toLocaleString()}`
                    : 'N/A',
                certifications: candidate.certifications || [],
                quadrantScores: {
                    qIntrinsic: candidate.qIntrinsic || 3,
                    qGrowth: candidate.qGrowth || 3,
                    qStability: candidate.qStability || 3,
                    qSwitching: candidate.qSwitching || 3,
                },
                softSkills: candidate.softSkills || [],
                availability: candidate.availabilityStartDate
                    ? new Date(candidate.availabilityStartDate).toLocaleDateString()
                    : candidate.contactReadiness || 'Immediate',
                workHistory: candidate.workHistoryLast2 || 'No work history provided',
                topMatches: matches.map(m => ({
                    jobTitle: m.job.title,
                    company: m.job.employer.companyName,
                    matchScore: Number(m.overallScore),
                })),
            };

            return NextResponse.json({
                success: true,
                data: pdfData,
                type: 'candidate',
            });

        } else if (type === 'job') {
            // Fetch job data
            const job = await prisma.job.findUnique({
                where: { id },
                include: {
                    employer: { select: { companyName: true } },
                },
            });

            if (!job) {
                return NextResponse.json({ error: 'Job not found' }, { status: 404 });
            }

            // Fetch top matches
            const matches = await prisma.matchScore.findMany({
                where: { jobId: id },
                orderBy: { overallScore: 'desc' },
                take: 5,
                include: {
                    candidate: {
                        select: {
                            firstName: true,
                            lastName: true,
                            licenseType: true,
                        },
                    },
                },
            });

            const pdfData = {
                jobTitle: job.title,
                companyName: job.employer.companyName,
                location: job.location,
                salaryRange: job.salaryMin && job.salaryMax
                    ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}`
                    : 'Competitive',
                trade: job.trade,
                benefits: job.benefitsOffered || [],
                quadrantScores: {
                    qIntrinsic: job.qIntrinsic || 3,
                    qGrowth: job.qGrowth || 3,
                    qStability: job.qStability || 3,
                    qSwitching: job.qSwitching || 3,
                },
                urgency: job.hiringUrgency || job.urgencyLevel || 'Normal',
                companySize: job.companySize || 'N/A',
                topMatches: matches.map(m => ({
                    candidateName: `${m.candidate.firstName} ${m.candidate.lastName}`,
                    trade: m.candidate.licenseType || 'Unknown',
                    matchScore: Number(m.overallScore),
                })),
            };

            return NextResponse.json({
                success: true,
                data: pdfData,
                type: 'job',
            });
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });

    } catch (error) {
        console.error('Error generating one-pager data:', error);
        return NextResponse.json(
            { error: 'Failed to generate PDF data' },
            { status: 500 }
        );
    }
}

