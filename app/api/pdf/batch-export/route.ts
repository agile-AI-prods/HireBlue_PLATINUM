import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { onePagerGenerator, CandidateOnePagerData, EmployerOnePagerData } from '@/lib/pdf/onePagerGenerator';
import JSZip from 'jszip';

/**
 * POST /api/pdf/batch-export
 * Export multiple one-pager PDFs in a ZIP file
 * Matches Excel "Export All Candidate One-Pagers" and "Export All Employer One-Pagers" macros
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            type, // 'candidates' or 'employers'
            ids = [], // Specific IDs to export, empty = all
            filters = {}, // Additional filters
            includeMatches = true, // Include top matches in PDFs
            matchLimit = 5 // Number of top matches to include
        } = body;

        if (!['candidates', 'employers'].includes(type)) {
            return NextResponse.json({ error: 'Invalid type. Must be "candidates" or "employers"' }, { status: 400 });
        }

        const zip = new JSZip();
        const errors: string[] = [];
        let successCount = 0;

        if (type === 'candidates') {
            // Export candidate one-pagers
            const candidateQuery: any = {
                where: {
                    ...(ids.length > 0 && { id: { in: ids } }),
                    ...(filters.trade && { licenseType: filters.trade }),
                    ...(filters.minScore && {
                        matchScores: {
                            some: {
                                overallScore: { gte: filters.minScore }
                            }
                        }
                    }),
                },
                include: {
                    matchScores: includeMatches ? {
                        orderBy: { overallScore: 'desc' },
                        take: matchLimit,
                        include: {
                            job: {
                                include: {
                                    employer: {
                                        select: {
                                            companyName: true,
                                            industry: true,
                                            city: true,
                                        }
                                    }
                                }
                            }
                        }
                    } : false,
                }
            };

            const candidates = await prisma.candidate.findMany(candidateQuery);

            for (const candidate of candidates) {
                try {
                    const candidateData: CandidateOnePagerData = {
                        name: `${candidate.firstName} ${candidate.lastName}`,
                        trade: candidate.licenseType || 'Not specified',
                        location: candidate.location || 'Not specified',
                        yearsExperience: candidate.yearsExperience || 0,
                        expectedSalary: candidate.expectedSalaryMin && candidate.expectedSalaryMax
                            ? `$${candidate.expectedSalaryMin.toLocaleString()}-$${candidate.expectedSalaryMax.toLocaleString()}`
                            : 'Not specified',
                        certifications: candidate.certifications || [],
                        quadrantScores: {
                            qIntrinsic: candidate.qIntrinsic || 0,
                            qGrowth: candidate.qGrowth || 0,
                            qStability: candidate.qStability || 0,
                            qSwitching: candidate.qSwitching || 0,
                        },
                        softSkills: candidate.softSkills || [],
                        availability: candidate.contactReadiness || 'Available',
                        workHistory: candidate.workHistoryLast2 || 'Not provided',
                        topMatches: includeMatches && (candidate as any).matchScores
                            ? (candidate as any).matchScores.slice(0, matchLimit).map((match: any) => ({
                                jobTitle: match.job.title,
                                company: match.job.employer.companyName,
                                matchScore: Number(match.overallScore),
                            }))
                            : [],
                    };

                    const pdf = onePagerGenerator.generateCandidateOnePager(candidateData);
                    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

                    const fileName = `${candidate.firstName}_${candidate.lastName}_${candidate.licenseType}_OnePager.pdf`;
                    zip.file(fileName, pdfBuffer);
                    successCount++;

                } catch (error) {
                    console.error(`Error generating PDF for candidate ${candidate.id}:`, error);
                    errors.push(`Failed to generate PDF for ${candidate.firstName} ${candidate.lastName}: ${error}`);
                }
            }

        } else if (type === 'employers') {
            // Export employer one-pagers
            const employerQuery: any = {
                where: {
                    ...(ids.length > 0 && { id: { in: ids } }),
                    ...(filters.industry && { industry: filters.industry }),
                },
                include: {
                    jobs: {
                        where: {
                            status: 'active',
                            ...(filters.trade && { trade: filters.trade }),
                        },
                        include: {
                            matchScores: includeMatches ? {
                                orderBy: { overallScore: 'desc' },
                                take: matchLimit,
                                include: {
                                    candidate: {
                                        select: {
                                            firstName: true,
                                            lastName: true,
                                            licenseType: true,
                                            yearsExperience: true,
                                            location: true,
                                            expectedSalaryMin: true,
                                            expectedSalaryMax: true,
                                        }
                                    }
                                }
                            } : false,
                        }
                    }
                }
            };

            const employers = await prisma.employer.findMany(employerQuery);

            for (const employer of employers) {
                for (const job of (employer as any).jobs) {
                    try {
                        const employerData: EmployerOnePagerData = {
                            companyName: employer.companyName,
                            location: employer.city || 'Not specified',
                            jobTitle: job.title,
                            trade: job.trade || 'Not specified',
                            salaryRange: job.salaryMin && job.salaryMax
                                ? `$${job.salaryMin.toLocaleString()}-$${job.salaryMax.toLocaleString()}`
                                : 'Not specified',
                            urgency: job.hiringUrgency || 'Standard',
                            companySize: 'Not specified', // Not available in current schema
                            benefits: job.benefitsOffered || [],
                            quadrantScores: {
                                qIntrinsic: employer.qIntrinsic || 0,
                                qGrowth: employer.qGrowth || 0,
                                qStability: employer.qStability || 0,
                                qSwitching: employer.qSwitching || 0,
                            },
                            topMatches: includeMatches && (job as any).matchScores
                                ? (job as any).matchScores.slice(0, matchLimit).map((match: any) => ({
                                    candidateName: `${match.candidate.firstName} ${match.candidate.lastName}`,
                                    trade: match.candidate.licenseType,
                                    matchScore: Number(match.overallScore),
                                }))
                                : [],
                        };

                        const pdf = onePagerGenerator.generateEmployerOnePager(employerData);
                        const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

                        const fileName = `${employer.companyName}_${job.title}_${job.trade}_OnePager.pdf`
                            .replace(/[^a-zA-Z0-9_\-\.]/g, '_'); // Sanitize filename
                        zip.file(fileName, pdfBuffer);
                        successCount++;

                    } catch (error) {
                        console.error(`Error generating PDF for employer ${employer.id}, job ${job.id}:`, error);
                        errors.push(`Failed to generate PDF for ${employer.companyName} - ${job.title}: ${error}`);
                    }
                }
            }
        }

        if (successCount === 0) {
            return NextResponse.json(
                { error: 'No PDFs were generated successfully', errors },
                { status: 400 }
            );
        }

        // Generate ZIP file
        const zipBuffer = await zip.generateAsync({ type: 'arraybuffer' });

        const timestamp = new Date().toISOString().split('T')[0];
        const zipFileName = `${type}_one_pagers_${timestamp}.zip`;

        return new NextResponse(new Uint8Array(zipBuffer), {
            status: 200,
            headers: {
                'Content-Type': 'application/zip',
                'Content-Disposition': `attachment; filename="${zipFileName}"`,
                'X-Export-Summary': JSON.stringify({
                    success: successCount,
                    errors: errors.length,
                    type,
                    timestamp: new Date().toISOString()
                })
            },
        });

    } catch (error) {
        console.error('Error in batch PDF export:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    } finally {
        await prisma.$disconnect();
    }
}
