import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { jobManager } from '@/lib/jobs/backgroundJobManager';
import JSZip from 'jszip';
import { onePagerGenerator } from '@/lib/pdf/onePagerGenerator';

/**
 * POST /api/admin/export-all-packets
 * Excel Macro Equivalent: "Export All Packets" - Generate ZIP of all one-pagers
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || (session.user.role !== 'admin' && session.user.role !== 'recruiter')) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            exportType = 'both', // 'candidates', 'employers', 'both'
            minScore = 70,
            maxItems = 500,
            includeBranding = true,
            customFileName = null,
            trade = null,
            location = null
        } = body;

        console.log(`🔄 Export All Packets started - Type: ${exportType}, Min Score: ${minScore}%`);

        // Build filters
        let candidateFilters: any = {};
        let jobFilters: any = { status: 'active' };

        if (trade) {
            jobFilters.trade = trade;
        }
        if (location) {
            candidateFilters.location = { contains: location, mode: 'insensitive' };
            jobFilters.location = { contains: location, mode: 'insensitive' };
        }

        // Get counts for estimation
        const [candidateCount, employerCount] = await Promise.all([
            exportType !== 'employers' ? executeWithRetry(async () => {
                return await prisma.candidate.count({ where: candidateFilters });
            }) : Promise.resolve(0),
            exportType !== 'candidates' ? executeWithRetry(async () => {
                return await prisma.employer.count({
                    where: {
                        jobs: { some: jobFilters }
                    }
                });
            }) : Promise.resolve(0)
        ]);

        const totalItems = candidateCount + employerCount;
        const estimatedDuration = Math.ceil(totalItems * 2); // ~2 seconds per PDF

        console.log(`📊 Export scope: ${candidateCount} candidates + ${employerCount} employers = ${totalItems} packets`);

        if (totalItems > maxItems) {
            return NextResponse.json({
                error: `Export size too large: ${totalItems} items exceeds limit of ${maxItems}. Please add filters.`
            }, { status: 400 });
        }

        // Create background job for the export
        const jobId = jobManager.addJob('data-export', {
            exportType,
            minScore,
            maxItems,
            includeBranding,
            customFileName,
            trade,
            location,
            candidateFilters,
            jobFilters,
            candidateCount,
            employerCount,
            totalItems,
            userId: session.user.id
        }, estimatedDuration);

        // Start the actual export process
        executeExportJob(jobId);

        return NextResponse.json({
            success: true,
            message: `Batch export started: ${totalItems} packets`,
            jobId,
            estimation: {
                candidates: candidateCount,
                employers: employerCount,
                totalPackets: totalItems,
                estimatedDuration: `${Math.floor(estimatedDuration / 60)}m ${estimatedDuration % 60}s`
            }
        });

    } catch (error) {
        console.error('❌ Export All Packets failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to start batch export',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

/**
 * Execute the export job in background
 */
async function executeExportJob(jobId: string) {
    const job = jobManager.getJob(jobId);
    if (!job) return;

    try {
        const {
            exportType,
            minScore,
            candidateFilters,
            jobFilters,
            includeBranding,
            customFileName
        } = job.data;

        jobManager.updateProgress(jobId, 5, 'Initializing export...');

        const zip = new JSZip();
        let processed = 0;
        const totalItems = job.data.totalItems;

        // Export candidates
        if (exportType !== 'employers') {
            jobManager.updateProgress(jobId, 10, 'Fetching candidate data...');

            const candidates = await executeWithRetry(async () => {
                return await prisma.candidate.findMany({
                    where: candidateFilters,
                    include: {
                        user: { select: { name: true, email: true } },
                        experiences: true,
                        matchScores: {
                            where: {
                                overallScore: { gte: minScore }
                            },
                            orderBy: { overallScore: 'desc' },
                            take: 5,
                            include: {
                                job: {
                                    select: {
                                        title: true,
                                        employer: { select: { companyName: true } }
                                    }
                                }
                            }
                        }
                    }
                });
            });

            jobManager.updateProgress(jobId, 20, `Generating ${candidates.length} candidate PDFs...`);

            // Create candidate folder
            const candidateFolder = zip.folder('candidates');

            for (const candidate of candidates) {
                try {
                    const candidateData = {
                        name: candidate.user.name || 'Unknown',
                        trade: 'Unknown', // TODO: Get from assessment
                        location: candidate.location || 'Unknown',
                        yearsExperience: candidate.yearsExperience || 0,
                        expectedSalary: candidate.expectedSalaryMin ?
                            `$${candidate.expectedSalaryMin.toLocaleString()} - $${candidate.expectedSalaryMax?.toLocaleString() || 'Open'}` :
                            'Negotiable',
                        certifications: candidate.certifications || [],
                        quadrantScores: {
                            qIntrinsic: candidate.qIntrinsic || 3,
                            qGrowth: candidate.qGrowth || 3,
                            qStability: candidate.qStability || 3,
                            qSwitching: candidate.qSwitching || 3
                        },
                        softSkills: candidate.softSkills || [],
                        availability: candidate.availabilityStatus || 'Available',
                        workHistory: 'See experience section',
                        experiences: candidate.experiences.map(exp => ({
                            id: exp.id,
                            companyName: exp.company,
                            position: exp.title,
                            startDate: exp.startDate || new Date(),
                            endDate: exp.endDate,
                            isCurrentJob: exp.isCurrent,
                            createdAt: new Date(),
                            updatedAt: new Date()
                        })),
                        topMatches: candidate.matchScores.map(match => ({
                            jobTitle: match.job.title,
                            company: match.job.employer.companyName,
                            matchScore: parseFloat(match.overallScore.toString())
                        }))
                    };

                    const pdf = onePagerGenerator.generateCandidateOnePager(candidateData);
                    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

                    const fileName = `${candidate.user.name?.replace(/[^a-zA-Z0-9]/g, '_') || 'candidate'}_${candidate.id.slice(-8)}.pdf`;
                    candidateFolder?.file(fileName, pdfBuffer);

                    processed++;
                    const progress = 20 + ((processed / totalItems) * 60);
                    jobManager.updateProgress(jobId, progress, `Generated ${processed}/${totalItems} PDFs...`);

                } catch (error) {
                    console.error(`Failed to generate PDF for candidate ${candidate.id}:`, error);
                }
            }
        }

        // Export employers
        if (exportType !== 'candidates') {
            jobManager.updateProgress(jobId, 50, 'Fetching employer data...');

            const employers = await executeWithRetry(async () => {
                return await prisma.employer.findMany({
                    where: {
                        jobs: { some: jobFilters }
                    },
                    include: {
                        jobs: {
                            where: jobFilters,
                            include: {
                                matchScores: {
                                    where: {
                                        overallScore: { gte: minScore }
                                    },
                                    orderBy: { overallScore: 'desc' },
                                    take: 5,
                                    include: {
                                        candidate: {
                                            select: {
                                                user: { select: { name: true } }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                });
            });

            // Create employer folder
            const employerFolder = zip.folder('employers');

            for (const employer of employers) {
                try {
                    // Generate one PDF per job
                    for (const job of employer.jobs) {
                        const employerData = {
                            jobTitle: job.title,
                            companyName: employer.companyName,
                            location: job.location || employer.location || 'Unknown',
                            salaryRange: job.salaryMin ?
                                `$${job.salaryMin.toLocaleString()} - $${job.salaryMax?.toLocaleString() || 'Open'}` :
                                'Competitive',
                            trade: job.trade,
                            benefits: [], // TODO: Get from job data
                            quadrantScores: {
                                qIntrinsic: job.qIntrinsic || 3,
                                qGrowth: job.qGrowth || 3,
                                qStability: job.qStability || 3,
                                qSwitching: job.qSwitching || 3
                            },
                            urgency: job.urgencyLevel || 'Standard',
                            companySize: employer.companySize || 'Not specified',
                            topMatches: job.matchScores.map(match => ({
                                candidateName: match.candidate.user.name || 'Unknown',
                                trade: job.trade,
                                matchScore: parseFloat(match.overallScore.toString())
                            }))
                        };

                        const pdf = onePagerGenerator.generateEmployerOnePager(employerData);
                        const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

                        const fileName = `${employer.companyName.replace(/[^a-zA-Z0-9]/g, '_')}_${job.title.replace(/[^a-zA-Z0-9]/g, '_')}_${job.id.slice(-8)}.pdf`;
                        employerFolder?.file(fileName, pdfBuffer);

                        processed++;
                        const progress = 50 + ((processed / totalItems) * 40);
                        jobManager.updateProgress(jobId, progress, `Generated ${processed}/${totalItems} PDFs...`);
                    }

                } catch (error) {
                    console.error(`Failed to generate PDF for employer ${employer.id}:`, error);
                }
            }
        }

        jobManager.updateProgress(jobId, 90, 'Creating ZIP file...');

        // Generate the ZIP file
        const zipBuffer = await zip.generateAsync({ type: 'arraybuffer' });
        const fileName = customFileName || `hireblue_packets_${new Date().toISOString().split('T')[0]}.zip`;

        // In a real implementation, you'd save this to a file storage service
        // For now, we'll just return the download info
        jobManager.updateProgress(jobId, 95, 'Preparing download...');

        jobManager.completeJob(jobId, {
            fileName,
            fileSize: `${(zipBuffer.byteLength / 1024 / 1024).toFixed(2)} MB`,
            packetsGenerated: processed,
            downloadUrl: `/api/downloads/${jobId}`, // Mock URL
            completedAt: new Date()
        });

    } catch (error) {
        jobManager.failJob(jobId, error instanceof Error ? error.message : 'Unknown error');
    }
}
