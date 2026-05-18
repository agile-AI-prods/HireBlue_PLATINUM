export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  trade: string;
  location: string;
  zipCode: string;
  maxCommuteMiles: number;
  preferredShifts: string[];
  expectedSalaryMin: number;
  expectedSalaryMax: number;
  certifications: string[];
  softSkills: string[];
  workHistory: string;
  contactReadiness: string;
  quadrantScores: {
    intrinsic: number;
    growth: number;
    stability: number;
    switching: number;
  };
}

export interface Job {
  id: string;
  title: string;
  trade: string;
  location: string;
  zipCode: string;
  salaryMin: number;
  salaryMax: number;
  shiftPatterns: string[];
  requiredCertifications: string[];
  urgencyLevel: 'low' | 'medium' | 'high';
  quadrantRequirements: {
    intrinsic: number;
    growth: number;
    stability: number;
    switching: number;
  };
}

export interface MatchScore {
  overallScore: number;
  breakdown: {
    motivationAlignment: number;
    wageAlignment: number;
    commuteCompatibility: number;
    shiftCompatibility: number;
    certificationsBonus: number;
    urgencyBonus: number;
  };
  strengths: string[];
  gaps: string[];
  recommendations: string[];
}

// Match scoring weights from referential documents
const MATCH_WEIGHTS = {
  MOTIVATION_ALIGNMENT: 0.45,
  WAGE_ALIGNMENT: 0.20,
  COMMUTE_COMPATIBILITY: 0.15,
  SHIFT_COMPATIBILITY: 0.10,
  CERTIFICATIONS_BONUS: 0.05,
  URGENCY_BONUS: 0.05
};

// Quadrant weights from referential documents
const QUADRANT_WEIGHTS = {
  INTRINSIC: 0.30,
  STABILITY: 0.30,
  GROWTH: 0.25,
  SWITCHING: 0.15
};

export function calculateMatchScore(candidate: Candidate, job: Job): MatchScore {
  // 1. Motivation Alignment (45% weight)
  const motivationAlignment = calculateMotivationAlignment(
    candidate.quadrantScores,
    job.quadrantRequirements
  );

  // 2. Wage Alignment (20% weight)
  const wageAlignment = calculateWageAlignment(
    candidate.expectedSalaryMin,
    candidate.expectedSalaryMax,
    job.salaryMin,
    job.salaryMax
  );

  // 3. Commute Compatibility (15% weight)
  const commuteCompatibility = calculateCommuteCompatibility(
    candidate.zipCode,
    job.zipCode,
    candidate.maxCommuteMiles
  );

  // 4. Shift Compatibility (10% weight)
  const shiftCompatibility = calculateShiftCompatibility(
    candidate.preferredShifts,
    job.shiftPatterns
  );

  // 5. Certifications Bonus (5% weight)
  const certificationsBonus = calculateCertificationsBonus(
    candidate.certifications,
    job.requiredCertifications
  );

  // 6. Urgency Bonus (5% weight)
  const urgencyBonus = calculateUrgencyBonus(job.urgencyLevel);

  // Calculate weighted overall score
  const overallScore = 
    (motivationAlignment * MATCH_WEIGHTS.MOTIVATION_ALIGNMENT) +
    (wageAlignment * MATCH_WEIGHTS.WAGE_ALIGNMENT) +
    (commuteCompatibility * MATCH_WEIGHTS.COMMUTE_COMPATIBILITY) +
    (shiftCompatibility * MATCH_WEIGHTS.SHIFT_COMPATIBILITY) +
    (certificationsBonus * MATCH_WEIGHTS.CERTIFICATIONS_BONUS) +
    (urgencyBonus * MATCH_WEIGHTS.URGENCY_BONUS);

  // Generate insights
  const { strengths, gaps, recommendations } = generateInsights(
    candidate,
    job,
    { motivationAlignment, wageAlignment, commuteCompatibility, shiftCompatibility, certificationsBonus, urgencyBonus }
  );

  return {
    overallScore: Math.round(overallScore * 100) / 100,
    breakdown: {
      motivationAlignment: Math.round(motivationAlignment * 100) / 100,
      wageAlignment: Math.round(wageAlignment * 100) / 100,
      commuteCompatibility: Math.round(commuteCompatibility * 100) / 100,
      shiftCompatibility: Math.round(shiftCompatibility * 100) / 100,
      certificationsBonus: Math.round(certificationsBonus * 100) / 100,
      urgencyBonus: Math.round(urgencyBonus * 100) / 100
    },
    strengths,
    gaps,
    recommendations
  };
}

function calculateMotivationAlignment(
  candidateScores: Candidate['quadrantScores'],
  jobRequirements: Job['quadrantRequirements']
): number {
  // Calculate weighted alignment for each quadrant
  const intrinsicAlignment = 1 - Math.abs(candidateScores.intrinsic - jobRequirements.intrinsic) / 5;
  const growthAlignment = 1 - Math.abs(candidateScores.growth - jobRequirements.growth) / 5;
  const stabilityAlignment = 1 - Math.abs(candidateScores.stability - jobRequirements.stability) / 5;
  const switchingAlignment = 1 - Math.abs(candidateScores.switching - jobRequirements.switching) / 5;

  // Apply quadrant weights
  return Math.max(0, 
    (intrinsicAlignment * QUADRANT_WEIGHTS.INTRINSIC) +
    (growthAlignment * QUADRANT_WEIGHTS.GROWTH) +
    (stabilityAlignment * QUADRANT_WEIGHTS.STABILITY) +
    (switchingAlignment * QUADRANT_WEIGHTS.SWITCHING)
  );
}

function calculateWageAlignment(
  candidateMin: number,
  candidateMax: number,
  jobMin: number,
  jobMax: number
): number {
  const candidateMid = (candidateMin + candidateMax) / 2;
  const jobMid = (jobMin + jobMax) / 2;
  
  // Calculate overlap percentage
  const overlap = Math.max(0, Math.min(candidateMax, jobMax) - Math.max(candidateMin, jobMin));
  const totalRange = Math.max(candidateMax, jobMax) - Math.min(candidateMin, jobMin);
  
  if (totalRange === 0) return 1;
  
  return Math.min(1, overlap / totalRange);
}

function calculateCommuteCompatibility(
  candidateZip: string,
  jobZip: string,
  maxCommuteMiles: number
): number {
  // For now, use a simple distance calculation
  // In production, this would use ZIP code centroids and actual distance calculation
  const distance = calculateDistance(candidateZip, jobZip);
  
  if (distance <= maxCommuteMiles) {
    return 1;
  } else if (distance <= maxCommuteMiles * 1.5) {
    return 0.5;
  } else {
    return 0;
  }
}

function calculateShiftCompatibility(
  candidateShifts: string[],
  jobShifts: string[]
): number {
  if (candidateShifts.length === 0 || jobShifts.length === 0) return 0;
  
  const overlap = candidateShifts.filter(shift => jobShifts.includes(shift)).length;
  return overlap / Math.max(candidateShifts.length, jobShifts.length);
}

function calculateCertificationsBonus(
  candidateCerts: string[],
  requiredCerts: string[]
): number {
  if (requiredCerts.length === 0) return 1;
  
  const hasRequired = requiredCerts.filter(cert => candidateCerts.includes(cert)).length;
  return hasRequired / requiredCerts.length;
}

function calculateUrgencyBonus(urgencyLevel: string): number {
  switch (urgencyLevel) {
    case 'high': return 1;
    case 'medium': return 0.5;
    case 'low': return 0;
    default: return 0;
  }
}

function calculateDistance(zip1: string, zip2: string): number {
  // Import the real distance calculation
  const { calculateDistance: realCalculateDistance } = require('../data/zip-centroids');
  return realCalculateDistance(zip1, zip2);
}

function generateInsights(
  candidate: Candidate,
  job: Job,
  scores: {
    motivationAlignment: number;
    wageAlignment: number;
    commuteCompatibility: number;
    shiftCompatibility: number;
    certificationsBonus: number;
    urgencyBonus: number;
  }
): { strengths: string[]; gaps: string[]; recommendations: string[] } {
  const strengths: string[] = [];
  const gaps: string[] = [];
  const recommendations: string[] = [];

  // Analyze strengths
  if (scores.motivationAlignment > 0.8) {
    strengths.push('Strong alignment with company culture and values');
  }
  if (scores.wageAlignment > 0.8) {
    strengths.push('Salary expectations align well with position');
  }
  if (scores.commuteCompatibility === 1) {
    strengths.push('Location is within your preferred commute range');
  }
  if (scores.shiftCompatibility > 0.8) {
    strengths.push('Shift preferences match the position requirements');
  }
  if (scores.certificationsBonus === 1) {
    strengths.push('You have all required certifications');
  }

  // Identify gaps
  if (scores.motivationAlignment < 0.6) {
    gaps.push('Consider if the company culture aligns with your values');
  }
  if (scores.wageAlignment < 0.6) {
    gaps.push('Salary expectations may not align with this position');
  }
  if (scores.commuteCompatibility < 0.5) {
    gaps.push('Location may be outside your preferred commute range');
  }
  if (scores.shiftCompatibility < 0.5) {
    gaps.push('Shift requirements may not match your preferences');
  }
  if (scores.certificationsBonus < 0.5) {
    gaps.push('Consider obtaining required certifications');
  }

  // Generate recommendations
  // Note: overallScore is not available in this context, using individual scores instead
  if (scores.motivationAlignment < 0.6 && scores.wageAlignment < 0.6) {
    recommendations.push('Consider improving your profile to better match this position');
  }
  if (scores.certificationsBonus < 1) {
    recommendations.push('Obtain missing certifications to improve your match score');
  }
  if (scores.commuteCompatibility < 1) {
    recommendations.push('Consider if the commute distance is acceptable for you');
  }

  return { strengths, gaps, recommendations };
}
