/**
 * HireBlue Matching Algorithm
 * Based on the Excel matching system from HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls
 * 
 * 6-Factor Weighted Scoring System:
 * - Motivation Alignment: 45% (Quadrant comparison)
 * - Wage Alignment: 20%
 * - Commute Distance: 15%
 * - Shift Compatibility: 10%
 * - Certifications: 5% (bonus)
 * - Urgency: 5% (bonus)
 */

import { calculateCommuteScore, haversineDistance } from './haversineDistance';

export interface MatchWeights {
  motivation: number;    // Default: 0.45 (45%)
  wage: number;         // Default: 0.20 (20%)
  commute: number;      // Default: 0.15 (15%)
  shift: number;        // Default: 0.10 (10%)
  certification: number; // Default: 0.05 (5%) - includes soft skills
  urgency: number;      // Default: 0.05 (5%)
  softSkills: number;   // Default: 0.00 (0%) - included in certification
  experience: number;   // Default: 0.00 (0%) - not in Excel spec
}

export interface QuadrantScores {
  qIntrinsic: number;  // 1-5
  qGrowth: number;     // 1-5
  qStability: number;  // 1-5
  qSwitching: number;  // 1-5
}

export interface CandidateMatchData {
  quadrants: QuadrantScores;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  latitude?: number;
  longitude?: number;
  zipCode?: string;
  maxCommuteMiles?: number;
  preferredShifts: string[];
  certifications: string[];
  softSkills?: string[];
  yearsExperience?: number;
  availabilityOTWeekend?: boolean;
}

export interface JobMatchData {
  quadrants: QuadrantScores;
  salaryMin?: number;
  salaryMax?: number;
  latitude?: number;
  longitude?: number;
  zipCode?: string;
  commuteRadius?: number;
  shiftPatterns: string[];
  requiredCertifications: string[];
  urgencyLevel: string; // 'immediate', '30days', 'pipeline'
  hiringUrgency?: string; // New Excel field
  desiredSoftSkills?: string[];
  minYearsExperience?: number;
  overtimeRequired?: boolean;
  trade?: string; // For trade-specific cert matching
}

export interface MatchScoreResult {
  overallScore: number;              // 0-100
  motivationAlignment: number;       // 0-100
  wageAlignment: number;            // 0-100
  commuteCompatibility: number;     // 0-100
  shiftCompatibility: number;       // 0-100
  certificationsBonus: number;      // 0-100
  urgencyBonus: number;             // 0-100
  softSkillsBonus: number;          // 0-100
  experienceBonus: number;          // 0-100
  availabilityScore: number;        // 0-100
  distance?: number;                // miles (Est_Distance_Miles from Excel)
  commuteOverLimit?: boolean;       // true if distance > maxCommuteMiles (Excel field)
  strengths: string[];
  gaps: string[];
  recommendations: string[];
}

// Default weights from Config_Match_Weights_2.csv (Excel specification - must sum to 100%)
export const DEFAULT_WEIGHTS: MatchWeights = {
  motivation: 0.45,      // 45% - Quadrant alignment composite weight
  wage: 0.20,           // 20% - Wage alignment weight  
  commute: 0.15,        // 15% - Distance/commute weight
  shift: 0.10,          // 10% - Shift compatibility weight
  certification: 0.05,  // 5% - Certifications + soft skills bonus weight (combined)
  urgency: 0.05,        // 5% - Employer urgency weight
  softSkills: 0.00,     // 0% - Included in certification weight (Excel combines certs+soft)
  experience: 0.00,     // 0% - Not in Excel specification
};

// Quadrant sub-weights from Config_Quadrant_Weights.csv
const QUADRANT_WEIGHTS = {
  intrinsic: 0.30,
  growth: 0.25,
  stability: 0.30,
  switching: 0.15,
};

/**
 * Calculate motivation alignment score based on quadrant differences
 * Returns a score from 0 to 1
 */
function calculateMotivationScore(
  candidateQuadrants: QuadrantScores,
  jobQuadrants: QuadrantScores
): number {
  // Calculate difference for each quadrant (scale is 1-5, so max difference is 4)
  const diffIntrinsic = Math.abs(candidateQuadrants.qIntrinsic - jobQuadrants.qIntrinsic);
  const diffGrowth = Math.abs(candidateQuadrants.qGrowth - jobQuadrants.qGrowth);
  const diffStability = Math.abs(candidateQuadrants.qStability - jobQuadrants.qStability);
  const diffSwitching = Math.abs(candidateQuadrants.qSwitching - jobQuadrants.qSwitching);

  // Convert differences to scores (0 diff = 1.0, 4 diff = 0.0)
  const scoreIntrinsic = Math.max(0, 1 - (diffIntrinsic / 4));
  const scoreGrowth = Math.max(0, 1 - (diffGrowth / 4));
  const scoreStability = Math.max(0, 1 - (diffStability / 4));
  const scoreSwitching = Math.max(0, 1 - (diffSwitching / 4));

  // Apply quadrant weights
  const compositeScore =
    QUADRANT_WEIGHTS.intrinsic * scoreIntrinsic +
    QUADRANT_WEIGHTS.growth * scoreGrowth +
    QUADRANT_WEIGHTS.stability * scoreStability +
    QUADRANT_WEIGHTS.switching * scoreSwitching;

  return compositeScore;
}

/**
 * Calculate wage alignment score
 * Returns a score from 0 to 1
 */
function calculateWageScore(
  candidateMin?: number,
  candidateMax?: number,
  jobMin?: number,
  jobMax?: number
): number {
  // If no wage data, return neutral score
  if (!candidateMin || !jobMin) {
    return 0.5;
  }

  const candMid = candidateMax ? (candidateMin + candidateMax) / 2 : candidateMin;
  const jobMid = jobMax ? (jobMin + jobMax) / 2 : jobMin;

  // Perfect match if ranges overlap significantly
  if (candidateMin <= jobMid && candMid <= (jobMax || jobMin * 1.2)) {
    return 1.0;
  }

  // Calculate percentage difference
  const diff = Math.abs(candMid - jobMid);
  const avgSalary = (candMid + jobMid) / 2;
  const percentDiff = diff / avgSalary;

  // 0-10% diff = perfect, 30%+ diff = 0
  if (percentDiff <= 0.10) {
    return 1.0;
  } else if (percentDiff >= 0.30) {
    return 0.0;
  } else {
    // Linear decay between 10% and 30%
    return 1.0 - ((percentDiff - 0.10) / 0.20);
  }
}

/**
 * Calculate shift compatibility score
 * Returns a score from 0 to 1
 */
function calculateShiftScore(
  candidateShifts: string[],
  jobShifts: string[]
): number {
  if (candidateShifts.length === 0 || jobShifts.length === 0) {
    return 0.5; // Neutral if no data
  }

  // Check for any overlap
  const overlap = candidateShifts.some(cs =>
    jobShifts.some(js =>
      cs.toLowerCase().includes(js.toLowerCase()) ||
      js.toLowerCase().includes(cs.toLowerCase())
    )
  );

  return overlap ? 1.0 : 0.0;
}

/**
 * Calculate certification + soft skills bonus (combined in Excel spec)
 * Excel combines both into single 5% "Certs_Soft_Wt" factor
 * Returns a score from 0 to 1
 * Enhanced with trade-specific certification matching
 */
function calculateCertificationBonus(
  candidateCerts: string[],
  requiredCerts: string[],
  trade?: string,
  candidateSoftSkills?: string[],
  desiredSoftSkills?: string[]
): number {
  if (requiredCerts.length === 0) {
    return 0.5; // Neutral if no requirements
  }

  // Use enhanced certification matcher if trade is specified
  if (trade) {
    try {
      const { matchCertifications } = require('./certificationMatcher');
      const result = matchCertifications(candidateCerts, requiredCerts, trade);
      return result.overallScore / 100; // Convert 0-100 to 0-1
    } catch (error) {
      // Fall back to basic matching if certificationMatcher is not available
      console.log('Using basic certification matching');
    }
  }

  // Basic certification matching
  const matchedCertCount = requiredCerts.filter(reqCert =>
    candidateCerts.some(candCert =>
      candCert.toLowerCase().includes(reqCert.toLowerCase()) ||
      reqCert.toLowerCase().includes(candCert.toLowerCase())
    )
  ).length;

  const certScore = requiredCerts.length > 0 ? matchedCertCount / requiredCerts.length : 0.5;

  // Add soft skills matching (Excel combines certs + soft skills)
  let softSkillsScore = 0.5; // Neutral default
  if (desiredSoftSkills && desiredSoftSkills.length > 0 && candidateSoftSkills) {
    const matchedSkillsCount = desiredSoftSkills.filter(desired =>
      candidateSoftSkills.some(candidate =>
        candidate.toLowerCase().includes(desired.toLowerCase()) ||
        desired.toLowerCase().includes(candidate.toLowerCase())
      )
    ).length;
    softSkillsScore = matchedSkillsCount / desiredSoftSkills.length;
  }

  // Combine certification (70%) and soft skills (30%) - Excel treats as single factor
  return (certScore * 0.7) + (softSkillsScore * 0.3);
}

/**
 * Calculate urgency bonus
 * Returns a score from 0 to 1
 */
function calculateUrgencyBonus(urgencyLevel: string, hiringUrgency?: string): number {
  const level = (hiringUrgency || urgencyLevel).toLowerCase();

  if (level.includes('immediate')) {
    return 1.0;
  } else if (level.includes('30') || level.includes('month')) {
    return 0.67;
  } else if (level.includes('pipeline') || level.includes('quarter')) {
    return 0.33;
  }

  return 0.5; // Default medium urgency
}

/**
 * Calculate soft skills bonus
 * Returns a score from 0 to 1
 */
function calculateSoftSkillsBonus(
  candidateSkills?: string[],
  desiredSkills?: string[]
): number {
  if (!desiredSkills || desiredSkills.length === 0 || !candidateSkills || candidateSkills.length === 0) {
    return 0.5; // Neutral if no data
  }

  const matchedCount = desiredSkills.filter(desired =>
    candidateSkills.some(candSkill =>
      candSkill.toLowerCase().includes(desired.toLowerCase()) ||
      desired.toLowerCase().includes(candSkill.toLowerCase())
    )
  ).length;

  return matchedCount / desiredSkills.length;
}

/**
 * Calculate experience bonus
 * Returns a score from 0 to 1
 */
function calculateExperienceBonus(
  candidateYears?: number,
  minRequired?: number
): number {
  if (!minRequired || !candidateYears) {
    return 0.5; // Neutral if no data
  }

  if (candidateYears >= minRequired) {
    // Bonus for exceeding requirements
    const excess = candidateYears - minRequired;
    return Math.min(1.0, 0.7 + (excess * 0.05)); // Cap at 1.0
  } else {
    // Penalty for not meeting requirements
    const deficit = minRequired - candidateYears;
    return Math.max(0.0, 0.7 - (deficit * 0.15));
  }
}

/**
 * Calculate OT/Weekend availability score
 * Returns a score from 0 to 1
 */
function calculateAvailabilityScore(
  candidateOTAvailable?: boolean,
  jobOTRequired?: boolean
): number {
  if (!jobOTRequired) {
    return 1.0; // Perfect if not required
  }

  return candidateOTAvailable ? 1.0 : 0.3; // Big penalty if required but candidate not available
}

/**
 * Generate match strengths, gaps, and recommendations
 */
function generateInsights(
  scores: Partial<MatchScoreResult>,
  candidate: CandidateMatchData,
  job: JobMatchData
): {
  strengths: string[];
  gaps: string[];
  recommendations: string[];
} {
  const strengths: string[] = [];
  const gaps: string[] = [];
  const recommendations: string[] = [];

  // Motivation alignment insights
  if (scores.motivationAlignment! >= 85) {
    strengths.push('Excellent cultural fit - motivation profiles align strongly');
  } else if (scores.motivationAlignment! >= 70) {
    strengths.push('Good cultural alignment with shared work values');
  } else if (scores.motivationAlignment! < 50) {
    gaps.push('Significant differences in work motivation preferences');
    recommendations.push('Consider discussing work style preferences during interview');
  }

  // Wage insights
  if (scores.wageAlignment! >= 85) {
    strengths.push('Salary expectations align well with offer');
  } else if (scores.wageAlignment! < 50) {
    gaps.push('Salary expectations may not align with budget');
    recommendations.push('Discuss total compensation package including benefits');
  }

  // Commute insights
  if (scores.commuteCompatibility! >= 85) {
    strengths.push('Excellent location - short commute distance');
  } else if (scores.commuteCompatibility! < 50) {
    gaps.push('Long commute distance may be a concern');
    recommendations.push('Consider remote work options or flexible schedule');
  }

  // Shift insights
  if (scores.shiftCompatibility! >= 85) {
    strengths.push('Schedule preferences match job requirements');
  } else if (scores.shiftCompatibility! === 0) {
    gaps.push('Shift pattern mismatch');
    recommendations.push('Verify shift flexibility during screening');
  }

  // Certification insights
  if (scores.certificationsBonus! >= 85) {
    strengths.push('Has all required certifications');
  } else if (scores.certificationsBonus! < 50 && job.requiredCertifications.length > 0) {
    gaps.push('Missing some required certifications');
    recommendations.push('Discuss certification timeline and training options');
  }

  return { strengths, gaps, recommendations };
}

/**
 * Main function to calculate match score between candidate and job
 */
export function calculateMatchScore(
  candidate: CandidateMatchData,
  job: JobMatchData,
  weights: MatchWeights = DEFAULT_WEIGHTS
): MatchScoreResult {
  // 1. Calculate Motivation Alignment (45%)
  const motivationScore = calculateMotivationScore(
    candidate.quadrants,
    job.quadrants
  );

  // 2. Calculate Wage Alignment (20%)
  const wageScore = calculateWageScore(
    candidate.expectedSalaryMin,
    candidate.expectedSalaryMax,
    job.salaryMin,
    job.salaryMax
  );

  // 3. Calculate Commute Compatibility (15%)
  let commuteScore = 0.5; // Default neutral
  let distance: number | undefined;
  let commuteOverLimit = false;

  if (candidate.latitude && candidate.longitude && job.latitude && job.longitude) {
    distance = haversineDistance(
      candidate.latitude,
      candidate.longitude,
      job.latitude,
      job.longitude
    );

    const maxCommute = candidate.maxCommuteMiles || job.commuteRadius || 50;
    commuteScore = calculateCommuteScore(distance, maxCommute);
    commuteOverLimit = distance > maxCommute; // Excel field: Commute_Over_Limit
  }

  // 4. Calculate Shift Compatibility (10%)
  const shiftScore = calculateShiftScore(
    candidate.preferredShifts,
    job.shiftPatterns
  );

  // 5. Calculate Certifications + Soft Skills Bonus (5% combined - Excel spec)
  const certScore = calculateCertificationBonus(
    candidate.certifications,
    job.requiredCertifications,
    job.trade,
    candidate.softSkills,
    job.desiredSoftSkills
  );

  // 6. Calculate Urgency Bonus (5%)
  const urgencyScore = calculateUrgencyBonus(job.urgencyLevel, job.hiringUrgency);

  // Note: Soft skills now included in certification score (Excel combines them)
  const softSkillsScore = 0; // Set to 0 since included in certScore

  // Note: Experience bonus not in Excel spec, set to 0
  const experienceScore = 0;

  // 9. Calculate Availability Score (bonus factor)
  const availScore = calculateAvailabilityScore(
    candidate.availabilityOTWeekend,
    job.overtimeRequired
  );

  // Calculate weighted composite score (0-1 scale)
  const compositeScore =
    weights.motivation * motivationScore +
    weights.wage * wageScore +
    weights.commute * commuteScore +
    weights.shift * shiftScore +
    weights.certification * certScore +
    weights.urgency * urgencyScore +
    weights.softSkills * softSkillsScore +
    weights.experience * experienceScore;

  // Convert to 0-100 scale
  const overallScore = Math.round(compositeScore * 100 * 100) / 100; // 2 decimal places

  const result: MatchScoreResult = {
    overallScore,
    motivationAlignment: Math.round(motivationScore * 100 * 100) / 100,
    wageAlignment: Math.round(wageScore * 100 * 100) / 100,
    commuteCompatibility: Math.round(commuteScore * 100 * 100) / 100,
    shiftCompatibility: Math.round(shiftScore * 100 * 100) / 100,
    certificationsBonus: Math.round(certScore * 100 * 100) / 100,
    urgencyBonus: Math.round(urgencyScore * 100 * 100) / 100,
    softSkillsBonus: Math.round(softSkillsScore * 100 * 100) / 100,
    experienceBonus: Math.round(experienceScore * 100 * 100) / 100,
    availabilityScore: Math.round(availScore * 100 * 100) / 100,
    distance,
    commuteOverLimit,
    strengths: [],
    gaps: [],
    recommendations: [],
  };

  // Generate insights
  const insights = generateInsights(result, candidate, job);
  result.strengths = insights.strengths;
  result.gaps = insights.gaps;
  result.recommendations = insights.recommendations;

  return result;
}

/**
 * Get recommended weights for a specific trade
 * Based on Trade_Weight_Overrides_V2.csv from Excel vision
 * Now queries database instead of hardcoded values
 */
export async function getTradeWeights(trade: string, industry: string = 'default'): Promise<MatchWeights> {
  try {
    // Import Prisma client dynamically to avoid issues
    const { prisma, executeWithRetry } = await import('@/lib/prisma');

    // Query database for trade-specific weight overrides
    const override = await executeWithRetry(() =>
      prisma.tradeWeightOverride.findFirst({
        where: {
          trade: trade,
          industry: industry,
        },
      })
    );

    if (override) {
      // Use database values, filling in defaults for any null values
      return {
        motivation: override.motivationWeight ?? DEFAULT_WEIGHTS.motivation,
        wage: override.wageWeight ?? DEFAULT_WEIGHTS.wage,
        commute: override.commuteWeight ?? DEFAULT_WEIGHTS.commute,
        shift: override.shiftWeight ?? DEFAULT_WEIGHTS.shift,
        certification: override.certificationWeight ?? DEFAULT_WEIGHTS.certification,
        urgency: override.urgencyWeight ?? DEFAULT_WEIGHTS.urgency,
        softSkills: DEFAULT_WEIGHTS.softSkills, // Always 0 per Excel spec
        experience: DEFAULT_WEIGHTS.experience, // Always 0 per Excel spec
      };
    }
  } catch (error) {
    console.warn(`Failed to fetch trade weights from database for ${trade}:`, error);
  }

  // Fallback to default weights if database query fails or no override found
  return DEFAULT_WEIGHTS;
}

