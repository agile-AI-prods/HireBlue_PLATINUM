/**
 * Warning Flag System
 * Identifies and displays problematic matches with visual indicators
 */

export interface MatchWarning {
    type: 'salary' | 'commute' | 'license' | 'experience' | 'availability' | 'culture';
    severity: 'low' | 'medium' | 'high' | 'critical';
    message: string;
    icon: string;
    color: string;
    bgColor: string;
}

export interface MatchFlagsResult {
    warnings: MatchWarning[];
    hasWarnings: boolean;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
}

export interface CandidateData {
    expectedSalaryMin?: number;
    expectedSalaryMax?: number;
    latitude?: number;
    longitude?: number;
    maxCommuteMiles?: number;
    licenseExpiry?: Date;
    yearsExperience?: number;
    availabilityOTWeekend?: boolean;
    quadrants: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
}

export interface JobData {
    salaryMin?: number;
    salaryMax?: number;
    latitude?: number;
    longitude?: number;
    maxCommuteMiles?: number;
    minYearsExperience?: number;
    overtimeRequired?: boolean;
    quadrants: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
}

/**
 * Calculate all warning flags for a candidate-job match
 */
export function calculateMatchWarnings(
    candidate: CandidateData,
    job: JobData,
    distance?: number,
    overallScore?: number
): MatchFlagsResult {
    const warnings: MatchWarning[] = [];

    // 1. Salary Mismatch Warnings
    if (candidate.expectedSalaryMin && job.salaryMax) {
        const salaryGap = candidate.expectedSalaryMin - job.salaryMax;
        if (salaryGap > 10000) {
            warnings.push({
                type: 'salary',
                severity: 'critical',
                message: `Candidate expects $${candidate.expectedSalaryMin.toLocaleString()}+ but job offers max $${job.salaryMax.toLocaleString()}`,
                icon: '💰',
                color: 'text-red-600 dark:text-red-400',
                bgColor: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            });
        } else if (salaryGap > 5000) {
            warnings.push({
                type: 'salary',
                severity: 'high',
                message: `Candidate salary expectation may be above job offer range`,
                icon: '💰',
                color: 'text-orange-600 dark:text-orange-400',
                bgColor: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            });
        }
    }

    if (candidate.expectedSalaryMax && job.salaryMin) {
        const salaryGap = job.salaryMin - candidate.expectedSalaryMax;
        if (salaryGap > 10000) {
            warnings.push({
                type: 'salary',
                severity: 'medium',
                message: `Job requires minimum $${job.salaryMin.toLocaleString()} but candidate expects max $${candidate.expectedSalaryMax.toLocaleString()}`,
                icon: '💰',
                color: 'text-yellow-600 dark:text-yellow-400',
                bgColor: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
            });
        }
    }

    // 2. Commute Distance Warnings
    if (distance && candidate.maxCommuteMiles) {
        if (distance > candidate.maxCommuteMiles * 1.5) {
            warnings.push({
                type: 'commute',
                severity: 'critical',
                message: `${distance.toFixed(1)} mile commute exceeds candidate's ${candidate.maxCommuteMiles} mile limit by 50%+`,
                icon: '🚗',
                color: 'text-red-600 dark:text-red-400',
                bgColor: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            });
        } else if (distance > candidate.maxCommuteMiles) {
            warnings.push({
                type: 'commute',
                severity: 'high',
                message: `${distance.toFixed(1)} mile commute exceeds candidate's ${candidate.maxCommuteMiles} mile preference`,
                icon: '🚗',
                color: 'text-orange-600 dark:text-orange-400',
                bgColor: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            });
        } else if (distance > candidate.maxCommuteMiles * 0.8) {
            warnings.push({
                type: 'commute',
                severity: 'medium',
                message: `${distance.toFixed(1)} mile commute is near candidate's ${candidate.maxCommuteMiles} mile limit`,
                icon: '🚗',
                color: 'text-yellow-600 dark:text-yellow-400',
                bgColor: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
            });
        }
    }

    // 3. License Expiry Warnings
    if (candidate.licenseExpiry) {
        const daysUntilExpiry = Math.ceil((candidate.licenseExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiry < 0) {
            warnings.push({
                type: 'license',
                severity: 'critical',
                message: `Candidate's license expired ${Math.abs(daysUntilExpiry)} days ago`,
                icon: '📜',
                color: 'text-red-600 dark:text-red-400',
                bgColor: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            });
        } else if (daysUntilExpiry <= 30) {
            warnings.push({
                type: 'license',
                severity: 'high',
                message: `Candidate's license expires in ${daysUntilExpiry} days`,
                icon: '📜',
                color: 'text-orange-600 dark:text-orange-400',
                bgColor: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            });
        } else if (daysUntilExpiry <= 90) {
            warnings.push({
                type: 'license',
                severity: 'medium',
                message: `Candidate's license expires in ${daysUntilExpiry} days`,
                icon: '📜',
                color: 'text-yellow-600 dark:text-yellow-400',
                bgColor: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
            });
        }
    }

    // 4. Experience Mismatch Warnings
    if (candidate.yearsExperience !== undefined && job.minYearsExperience) {
        const experienceGap = job.minYearsExperience - candidate.yearsExperience;

        if (experienceGap > 3) {
            warnings.push({
                type: 'experience',
                severity: 'high',
                message: `Job requires ${job.minYearsExperience}+ years but candidate has ${candidate.yearsExperience} years`,
                icon: '⚡',
                color: 'text-orange-600 dark:text-orange-400',
                bgColor: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            });
        } else if (experienceGap > 1) {
            warnings.push({
                type: 'experience',
                severity: 'medium',
                message: `Job prefers ${job.minYearsExperience}+ years, candidate has ${candidate.yearsExperience} years`,
                icon: '⚡',
                color: 'text-yellow-600 dark:text-yellow-400',
                bgColor: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
            });
        }
    }

    // 5. Availability Mismatch Warnings
    if (job.overtimeRequired && candidate.availabilityOTWeekend === false) {
        warnings.push({
            type: 'availability',
            severity: 'high',
            message: 'Job requires overtime/weekend work but candidate is not available',
            icon: '⏰',
            color: 'text-orange-600 dark:text-orange-400',
            bgColor: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
        });
    }

    // 6. Culture Mismatch Warnings (Quadrant differences)
    const cultureMismatch = calculateCultureMismatch(candidate.quadrants, job.quadrants);
    if (cultureMismatch.severity !== 'low') {
        warnings.push({
            type: 'culture',
            severity: cultureMismatch.severity,
            message: cultureMismatch.message,
            icon: '🎯',
            color: cultureMismatch.severity === 'critical' ? 'text-red-600 dark:text-red-400' :
                cultureMismatch.severity === 'high' ? 'text-orange-600 dark:text-orange-400' :
                    'text-yellow-600 dark:text-yellow-400',
            bgColor: cultureMismatch.severity === 'critical' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' :
                cultureMismatch.severity === 'high' ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' :
                    'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
        });
    }

    // 7. Overall Score Warnings
    if (overallScore !== undefined) {
        if (overallScore < 50) {
            warnings.push({
                type: 'salary',
                severity: 'critical',
                message: `Very low match score (${overallScore.toFixed(1)}%) - major compatibility issues`,
                icon: '⚠️',
                color: 'text-red-600 dark:text-red-400',
                bgColor: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            });
        } else if (overallScore < 70) {
            warnings.push({
                type: 'salary',
                severity: 'high',
                message: `Low match score (${overallScore.toFixed(1)}%) - significant compatibility concerns`,
                icon: '⚠️',
                color: 'text-orange-600 dark:text-orange-400',
                bgColor: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            });
        }
    }

    // Count warnings by severity
    const criticalCount = warnings.filter(w => w.severity === 'critical').length;
    const highCount = warnings.filter(w => w.severity === 'high').length;
    const mediumCount = warnings.filter(w => w.severity === 'medium').length;
    const lowCount = warnings.filter(w => w.severity === 'low').length;

    return {
        warnings,
        hasWarnings: warnings.length > 0,
        criticalCount,
        highCount,
        mediumCount,
        lowCount
    };
}

/**
 * Calculate culture mismatch between candidate and job quadrants
 */
function calculateCultureMismatch(candidateQuads: any, jobQuads: any): {
    severity: 'low' | 'medium' | 'high' | 'critical';
    message: string;
} {
    const differences = {
        intrinsic: Math.abs(candidateQuads.qIntrinsic - jobQuads.qIntrinsic),
        growth: Math.abs(candidateQuads.qGrowth - jobQuads.qGrowth),
        stability: Math.abs(candidateQuads.qStability - jobQuads.qStability),
        switching: Math.abs(candidateQuads.qSwitching - jobQuads.qSwitching)
    };

    const avgDifference = (differences.intrinsic + differences.growth + differences.stability + differences.switching) / 4;
    const maxDifference = Math.max(differences.intrinsic, differences.growth, differences.stability, differences.switching);

    if (avgDifference > 2.5 || maxDifference > 3.5) {
        return {
            severity: 'critical',
            message: `Major culture mismatch - significant differences in work values and motivations`
        };
    } else if (avgDifference > 2.0 || maxDifference > 3.0) {
        return {
            severity: 'high',
            message: `Culture mismatch - notable differences in work preferences and values`
        };
    } else if (avgDifference > 1.5 || maxDifference > 2.5) {
        return {
            severity: 'medium',
            message: `Some culture differences - may require discussion about work style preferences`
        };
    } else {
        return {
            severity: 'low',
            message: `Good culture alignment`
        };
    }
}
