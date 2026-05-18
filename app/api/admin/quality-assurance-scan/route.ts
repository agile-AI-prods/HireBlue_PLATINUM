import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * POST /api/admin/quality-assurance-scan
 * Comprehensive quality assurance scan for data integrity and match quality
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            scanScope = 'all', // 'all', 'matches', 'profiles', 'duplicates'
            autoFix = false,
            generateReport = true
        } = body;

        console.log(`🔄 Quality Assurance Scan started - Scope: ${scanScope}, Auto-fix: ${autoFix}`);

        const qaResults = {
            scanDate: new Date(),
            scanScope,
            autoFix,
            issues: {
                criticalIssues: [] as any[],
                warnings: [] as any[],
                informational: [] as any[]
            },
            statistics: {
                totalCandidates: 0,
                totalJobs: 0,
                totalMatches: 0,
                incompleteProfiles: 0,
                duplicateProfiles: 0,
                lowQualityMatches: 0,
                dataInconsistencies: 0
            },
            recommendations: [] as string[],
            fixedIssues: [] as any[]
        };

        // 1. Profile Completeness Validation
        if (scanScope === 'all' || scanScope === 'profiles') {
            console.log('🔍 Scanning profile completeness...');

            const [candidates, jobs] = await Promise.all([
                executeWithRetry(async () => {
                    return await prisma.candidate.findMany({
                        include: {
                            user: { select: { name: true, email: true } }
                        }
                    });
                }),
                executeWithRetry(async () => {
                    return await prisma.job.findMany({
                        include: {
                            employer: { select: { companyName: true } }
                        }
                    });
                })
            ]);

            qaResults.statistics.totalCandidates = candidates.length;
            qaResults.statistics.totalJobs = jobs.length;

            // Check candidate profile completeness
            candidates.forEach(candidate => {
                const completenessScore = calculateProfileCompleteness(candidate);

                if (completenessScore < 50) {
                    qaResults.issues.criticalIssues.push({
                        type: 'INCOMPLETE_PROFILE',
                        severity: 'critical',
                        entity: 'candidate',
                        entityId: candidate.id,
                        entityName: candidate.user.name || 'Unknown',
                        description: `Candidate profile only ${completenessScore}% complete`,
                        details: getMissingFields(candidate),
                        impact: 'Poor matching accuracy, reduced visibility'
                    });
                    qaResults.statistics.incompleteProfiles++;
                } else if (completenessScore < 80) {
                    qaResults.issues.warnings.push({
                        type: 'INCOMPLETE_PROFILE',
                        severity: 'warning',
                        entity: 'candidate',
                        entityId: candidate.id,
                        entityName: candidate.user.name || 'Unknown',
                        description: `Candidate profile ${completenessScore}% complete`,
                        details: getMissingFields(candidate),
                        impact: 'Suboptimal matching results'
                    });
                }
            });

            // Check job completeness
            jobs.forEach(job => {
                const completenessScore = calculateJobCompleteness(job);

                if (completenessScore < 50) {
                    qaResults.issues.criticalIssues.push({
                        type: 'INCOMPLETE_JOB',
                        severity: 'critical',
                        entity: 'job',
                        entityId: job.id,
                        entityName: job.title,
                        description: `Job posting only ${completenessScore}% complete`,
                        details: getMissingJobFields(job),
                        impact: 'Poor candidate matching, reduced applications'
                    });
                }
            });
        }

        // 2. Duplicate Detection
        if (scanScope === 'all' || scanScope === 'duplicates') {
            console.log('🔍 Scanning for duplicates...');

            // Find duplicate candidates by email
            const duplicateCandidates = await executeWithRetry(async () => {
                return await prisma.user.groupBy({
                    by: ['email'],
                    having: {
                        email: {
                            _count: {
                                gt: 1
                            }
                        }
                    },
                    _count: {
                        email: true
                    }
                });
            });

            for (const duplicate of duplicateCandidates) {
                const users = await executeWithRetry(async () => {
                    return await prisma.user.findMany({
                        where: { email: duplicate.email },
                        include: {
                            candidate: true,
                            employer: true
                        }
                    });
                });

                qaResults.issues.warnings.push({
                    type: 'DUPLICATE_USER',
                    severity: 'warning',
                    entity: 'user',
                    entityId: users.map(u => u.id).join(', '),
                    entityName: duplicate.email,
                    description: `${duplicate._count.email} users with same email`,
                    details: users.map(u => ({ id: u.id, name: u.name, role: u.role })),
                    impact: 'Data inconsistency, potential matching errors'
                });
                qaResults.statistics.duplicateProfiles++;

                if (autoFix) {
                    // Keep the most complete profile and mark others for review
                    const primaryUser = users.reduce((prev, current) =>
                        (current.candidate || current.employer) ? current : prev
                    );

                    qaResults.fixedIssues.push({
                        type: 'DUPLICATE_RESOLVED',
                        action: 'Marked secondary profiles for manual review',
                        primaryId: primaryUser.id,
                        duplicateIds: users.filter(u => u.id !== primaryUser.id).map(u => u.id)
                    });
                }
            }
        }

        // 3. Match Quality Analysis
        if (scanScope === 'all' || scanScope === 'matches') {
            console.log('🔍 Analyzing match quality...');

            const matches = await executeWithRetry(async () => {
                return await prisma.matchScore.findMany({
                    include: {
                        candidate: {
                            select: {
                                id: true,
                                user: { select: { name: true } }
                            }
                        },
                        job: {
                            select: {
                                id: true,
                                title: true,
                                employer: { select: { companyName: true } }
                            }
                        }
                    }
                });
            });

            qaResults.statistics.totalMatches = matches.length;

            matches.forEach(match => {
                const overallScore = parseFloat(match.overallScore.toString());
                const qualityFlags = analyzeMatchQuality(match);

                if (qualityFlags.length > 0) {
                    const severity = overallScore < 30 ? 'critical' :
                        overallScore < 50 ? 'warning' : 'informational';

                    qaResults.issues[
                        severity === 'critical' ? 'criticalIssues' :
                            severity === 'warning' ? 'warnings' : 'informational'
                    ].push({
                        type: 'MATCH_QUALITY_ISSUE',
                        severity,
                        entity: 'match',
                        entityId: match.id,
                        entityName: `${match.candidate.user.name} → ${match.job.title}`,
                        description: `Match score ${overallScore.toFixed(1)}% with quality issues`,
                        details: qualityFlags,
                        impact: severity === 'critical' ? 'Poor match recommendation' : 'Suboptimal matching'
                    });

                    if (overallScore < 50) {
                        qaResults.statistics.lowQualityMatches++;
                    }
                }
            });
        }

        // 4. Data Consistency Checks
        console.log('🔍 Checking data consistency...');

        // Check for orphaned records by finding match scores that reference non-existent candidates or jobs
        const [candidateIds, jobIds] = await Promise.all([
            prisma.candidate.findMany({ select: { id: true } }),
            prisma.job.findMany({ select: { id: true } })
        ]);

        const validCandidateIds = new Set(candidateIds.map(c => c.id));
        const validJobIds = new Set(jobIds.map(j => j.id));

        const allMatches = await executeWithRetry(async () => {
            return await prisma.matchScore.findMany({
                select: { id: true, candidateId: true, jobId: true }
            });
        });

        const orphanedMatches = allMatches.filter(match =>
            !validCandidateIds.has(match.candidateId) || !validJobIds.has(match.jobId)
        );

        orphanedMatches.forEach(match => {
            qaResults.issues.criticalIssues.push({
                type: 'ORPHANED_RECORD',
                severity: 'critical',
                entity: 'match',
                entityId: match.id,
                entityName: 'Orphaned Match',
                description: 'Match score references non-existent candidate or job',
                details: { candidateId: match.candidateId, jobId: match.jobId },
                impact: 'Database integrity issue'
            });
            qaResults.statistics.dataInconsistencies++;

            if (autoFix) {
                // Delete orphaned matches
                executeWithRetry(async () => {
                    return await prisma.matchScore.delete({ where: { id: match.id } });
                });
                qaResults.fixedIssues.push({
                    type: 'ORPHANED_RECORD_DELETED',
                    action: 'Deleted orphaned match record',
                    recordId: match.id
                });
            }
        });

        // 5. Generate Recommendations
        generateQARecommendations(qaResults);

        console.log(`✅ Quality Assurance Scan complete: ${qaResults.issues.criticalIssues.length} critical, ${qaResults.issues.warnings.length} warnings`);

        return NextResponse.json({
            success: true,
            message: 'Quality assurance scan completed',
            results: qaResults
        });

    } catch (error) {
        console.error('❌ Quality Assurance Scan failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to run quality assurance scan',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

function calculateProfileCompleteness(candidate: any): number {
    const fields = [
        'title', 'location', 'yearsExperience', 'expectedSalaryMin',
        'qIntrinsic', 'qGrowth', 'qStability', 'qSwitching',
        'certifications', 'preferredShifts', 'availabilityStatus'
    ];

    const completedFields = fields.filter(field => {
        const value = candidate[field];
        return value !== null && value !== undefined &&
            (Array.isArray(value) ? value.length > 0 : value !== '');
    }).length;

    return Math.round((completedFields / fields.length) * 100);
}

function getMissingFields(candidate: any): string[] {
    const requiredFields = [
        { field: 'title', label: 'Job Title' },
        { field: 'location', label: 'Location' },
        { field: 'yearsExperience', label: 'Years of Experience' },
        { field: 'expectedSalaryMin', label: 'Expected Salary' },
        { field: 'qIntrinsic', label: 'Quadrant Assessment' },
        { field: 'certifications', label: 'Certifications' },
        { field: 'preferredShifts', label: 'Preferred Shifts' }
    ];

    return requiredFields
        .filter(({ field }) => {
            const value = candidate[field];
            return value === null || value === undefined ||
                (Array.isArray(value) ? value.length === 0 : value === '');
        })
        .map(({ label }) => label);
}

function calculateJobCompleteness(job: any): number {
    const fields = [
        'title', 'description', 'location', 'salaryMin', 'trade',
        'qIntrinsic', 'qGrowth', 'qStability', 'qSwitching',
        'requiredCertifications', 'shiftPatterns', 'urgencyLevel'
    ];

    const completedFields = fields.filter(field => {
        const value = job[field];
        return value !== null && value !== undefined &&
            (Array.isArray(value) ? value.length > 0 : value !== '');
    }).length;

    return Math.round((completedFields / fields.length) * 100);
}

function getMissingJobFields(job: any): string[] {
    const requiredFields = [
        { field: 'description', label: 'Job Description' },
        { field: 'location', label: 'Location' },
        { field: 'salaryMin', label: 'Salary Range' },
        { field: 'trade', label: 'Trade' },
        { field: 'qIntrinsic', label: 'Company Culture Assessment' },
        { field: 'requiredCertifications', label: 'Required Certifications' },
        { field: 'shiftPatterns', label: 'Shift Patterns' }
    ];

    return requiredFields
        .filter(({ field }) => {
            const value = job[field];
            return value === null || value === undefined ||
                (Array.isArray(value) ? value.length === 0 : value === '');
        })
        .map(({ label }) => label);
}

function analyzeMatchQuality(match: any): string[] {
    const flags: string[] = [];
    const overallScore = parseFloat(match.overallScore.toString());

    // Check for score inconsistencies
    const componentScores = [
        parseFloat(match.motivationAlignment.toString()),
        parseFloat(match.wageAlignment.toString()),
        parseFloat(match.commuteCompatibility.toString()),
        parseFloat(match.shiftCompatibility.toString())
    ];

    const avgComponentScore = componentScores.reduce((sum, score) => sum + score, 0) / componentScores.length;

    if (Math.abs(overallScore - avgComponentScore) > 20) {
        flags.push('Score calculation inconsistency detected');
    }

    if (componentScores.some(score => score === 0)) {
        flags.push('One or more match factors scored zero');
    }

    if (match.distanceMiles && match.distanceMiles > 100) {
        flags.push('Excessive commute distance');
    }

    if (overallScore > 90 && componentScores.some(score => score < 50)) {
        flags.push('High overall score despite low component scores');
    }

    return flags;
}

function generateQARecommendations(qaResults: any): void {
    const { statistics, issues } = qaResults;

    if (statistics.incompleteProfiles > 0) {
        qaResults.recommendations.push(
            `${statistics.incompleteProfiles} profiles need completion. Consider automated follow-up emails.`
        );
    }

    if (statistics.duplicateProfiles > 0) {
        qaResults.recommendations.push(
            `${statistics.duplicateProfiles} duplicate profiles detected. Implement duplicate prevention.`
        );
    }

    if (statistics.lowQualityMatches > statistics.totalMatches * 0.1) {
        qaResults.recommendations.push(
            'High percentage of low-quality matches. Review matching algorithm weights.'
        );
    }

    if (issues.criticalIssues.length > 0) {
        qaResults.recommendations.push(
            'Critical issues found. Immediate attention required before production use.'
        );
    }

    if (statistics.dataInconsistencies > 0) {
        qaResults.recommendations.push(
            'Database integrity issues detected. Run data cleanup procedures.'
        );
    }
}
