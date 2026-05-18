import { NextRequest, NextResponse } from 'next/server';
import { executeWithRetry } from '@/lib/prisma';
import { withErrorHandling } from '@/lib/errors/errorHandler';

/**
 * GET /api/market-heatmap
 * Enhanced interactive market heatmap with slicers (filters)
 * Matches Excel heatmap with Trade, Location, Score filters and drill-down capability
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);

  // Slicer filters
  const tradeFilter = searchParams.get('trade');
  const locationFilter = searchParams.get('location');
  const minScore = parseFloat(searchParams.get('minScore') || '0');
  const maxScore = parseFloat(searchParams.get('maxScore') || '100');
  const industryFilter = searchParams.get('industry');
  const viewType = searchParams.get('view') || 'matrix'; // 'matrix', 'pivot', 'summary'

  console.log('Generating interactive market heatmap with filters:', {
    tradeFilter, locationFilter, minScore, maxScore, industryFilter, viewType
  });

  // Build dynamic where clause for filtering
  const whereClause: any = {
    status: 'published', // Changed from 'active' to 'published'
    ...(tradeFilter && { trade: tradeFilter }),
    ...(industryFilter && { industry: industryFilter }),
  };

  // Fetch jobs with match scores and detailed information using retry logic
  const jobs = await executeWithRetry(async () => {
    const { prisma } = await import('@/lib/prisma');
    return await prisma.job.findMany({
      where: whereClause,
      include: {
        employer: {
          select: {
            id: true,
            companyName: true,
            industry: true,
            city: true,
            completeAddress: true,
          }
        },
        matchScores: {
          where: {
            overallScore: {
              gte: minScore,
              lte: maxScore,
            },
          },
          include: {
            candidate: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                licenseType: true,
                location: true,
                yearsExperience: true,
                expectedSalaryMin: true,
                expectedSalaryMax: true,
              }
            }
          },
          orderBy: {
            overallScore: 'desc'
          }
        }
      }
    });
  });

  // Filter by location if specified
  const filteredJobs = locationFilter
    ? jobs.filter(job =>
      job.employer.city?.toLowerCase().includes(locationFilter.toLowerCase()) ||
      job.employer.completeAddress?.toLowerCase().includes(locationFilter.toLowerCase())
    )
    : jobs;

  if (viewType === 'matrix') {
    // Generate matrix heatmap (Candidates × Jobs)
    const matrix = generateMatrixHeatmap(filteredJobs, minScore, maxScore);
    return NextResponse.json(matrix);
  } else if (viewType === 'pivot') {
    // Generate pivot table (Trade × Industry)
    const pivot = generatePivotTable(filteredJobs);
    return NextResponse.json(pivot);
  } else if (viewType === 'summary') {
    // Generate summary statistics
    const summary = generateSummaryStats(filteredJobs);
    return NextResponse.json(summary);
  }

  // Default: return enhanced matrix view
  const result = generateMatrixHeatmap(filteredJobs, minScore, maxScore);
  return NextResponse.json(result);
});

function generateMatrixHeatmap(jobs: any[], minScore: number, maxScore: number) {
  const candidates = new Map();
  const employers = new Map();
  const matchMatrix: any[][] = [];

  // Collect all unique candidates and employers
  jobs.forEach(job => {
    // Add employer
    if (!employers.has(job.employerId)) {
      employers.set(job.employerId, {
        id: job.employerId,
        name: job.employer.companyName,
        industry: job.employer.industry,
        location: job.employer.city,
        jobTitle: job.title,
        trade: job.trade,
        jobId: job.id,
      });
    }

    // Add candidates from match scores
    job.matchScores.forEach((match: any) => {
      if (!candidates.has(match.candidateId)) {
        candidates.set(match.candidateId, {
          id: match.candidateId,
          name: `${match.candidate.firstName} ${match.candidate.lastName}`,
          trade: match.candidate.licenseType,
          location: match.candidate.location,
          experience: match.candidate.yearsExperience,
          salaryRange: match.candidate.expectedSalaryMin && match.candidate.expectedSalaryMax
            ? `$${match.candidate.expectedSalaryMin.toLocaleString()}-$${match.candidate.expectedSalaryMax.toLocaleString()}`
            : 'Not specified',
        });
      }
    });
  });

  const candidateList = Array.from(candidates.values());
  const employerList = Array.from(employers.values());

  // Build matrix
  candidateList.forEach((candidate, candidateIndex) => {
    const row: any[] = [];
    employerList.forEach((employer, employerIndex) => {
      // Find match score between this candidate and employer
      const job = jobs.find(j => j.employerId === employer.id);
      const match = job?.matchScores.find((m: any) => m.candidateId === candidate.id);

      const cell = {
        candidateId: candidate.id,
        employerId: employer.id,
        jobId: employer.jobId,
        score: match ? Number(match.overallScore) : null,
        candidate: candidate,
        employer: employer,
        matchDetails: match ? {
          motivationAlignment: Number(match.motivationAlignment),
          wageAlignment: Number(match.wageAlignment),
          commuteCompatibility: Number(match.commuteCompatibility),
          shiftCompatibility: Number(match.shiftCompatibility),
          certificationsBonus: Number(match.certificationsBonus),
          urgencyBonus: Number(match.urgencyBonus),
          distanceMiles: match.distanceMiles,
          commuteOverLimit: match.commuteOverLimit,
          strengths: match.strengths,
          gaps: match.gaps,
          recommendations: match.recommendations,
        } : null
      };

      row.push(cell);
    });
    matchMatrix.push(row);
  });

  // Calculate statistics
  const allScores = matchMatrix.flat()
    .map(cell => cell.score)
    .filter(score => score !== null);

  const stats = {
    totalCandidates: candidateList.length,
    totalEmployers: employerList.length,
    totalMatches: allScores.length,
    averageScore: allScores.length > 0 ? (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1) : 0,
    highScoreMatches: allScores.filter(s => s >= 85).length,
    mediumScoreMatches: allScores.filter(s => s >= 70 && s < 85).length,
    lowScoreMatches: allScores.filter(s => s < 70).length,
    scoreDistribution: calculateScoreDistribution(allScores),
    filters: { minScore, maxScore },
  };

  return {
    type: 'matrix',
    candidates: candidateList,
    employers: employerList,
    matrix: matchMatrix,
    stats,
    timestamp: new Date().toISOString(),
  };
}

function generatePivotTable(jobs: any[]) {
  const pivot = new Map();

  jobs.forEach(job => {
    const trade = job.trade || 'Unknown';
    const industry = job.employer.industry || 'Unknown';
    const key = `${trade}|${industry}`;

    if (!pivot.has(key)) {
      pivot.set(key, {
        trade,
        industry,
        jobCount: 0,
        totalMatches: 0,
        averageScore: 0,
        scores: [],
      });
    }

    const entry = pivot.get(key);
    entry.jobCount++;

    job.matchScores.forEach((match: any) => {
      entry.totalMatches++;
      entry.scores.push(Number(match.overallScore));
    });

    entry.averageScore = entry.scores.length > 0
      ? (entry.scores.reduce((a: number, b: number) => a + b, 0) / entry.scores.length).toFixed(1)
      : 0;
  });

  return {
    type: 'pivot',
    data: Array.from(pivot.values()),
    timestamp: new Date().toISOString(),
  };
}

function generateSummaryStats(jobs: any[]) {
  const tradeStats = new Map();
  const industryStats = new Map();
  const locationStats = new Map();

  jobs.forEach(job => {
    // Trade statistics
    const trade = job.trade || 'Unknown';
    if (!tradeStats.has(trade)) {
      tradeStats.set(trade, { jobs: 0, matches: 0, scores: [] });
    }
    const tradeEntry = tradeStats.get(trade);
    tradeEntry.jobs++;

    // Industry statistics  
    const industry = job.employer.industry || 'Unknown';
    if (!industryStats.has(industry)) {
      industryStats.set(industry, { jobs: 0, matches: 0, scores: [] });
    }
    const industryEntry = industryStats.get(industry);
    industryEntry.jobs++;

    // Location statistics
    const location = job.employer.city || 'Unknown';
    if (!locationStats.has(location)) {
      locationStats.set(location, { jobs: 0, matches: 0, scores: [] });
    }
    const locationEntry = locationStats.get(location);
    locationEntry.jobs++;

    // Add match scores
    job.matchScores.forEach((match: any) => {
      const score = Number(match.overallScore);
      tradeEntry.matches++;
      tradeEntry.scores.push(score);
      industryEntry.matches++;
      industryEntry.scores.push(score);
      locationEntry.matches++;
      locationEntry.scores.push(score);
    });
  });

  // Calculate averages and format for frontend
  const formatStats = (statMap: Map<any, any>) => {
    return Array.from(statMap.entries()).map(([name, stats]) => ({
      name,
      jobs: stats.jobs,
      matches: stats.matches,
      avgScore: stats.scores.length > 0
        ? Number((stats.scores.reduce((a: number, b: number) => a + b, 0) / stats.scores.length).toFixed(1))
        : 0
    }));
  };

  return {
    type: 'summary',
    byTrade: formatStats(tradeStats),
    byIndustry: formatStats(industryStats),
    byLocation: formatStats(locationStats),
    timestamp: new Date().toISOString(),
  };
}

function calculateScoreDistribution(scores: number[]) {
  const distribution = {
    '90-100': 0,
    '80-89': 0,
    '70-79': 0,
    '60-69': 0,
    '50-59': 0,
    '0-49': 0,
  };

  scores.forEach(score => {
    if (score >= 90) distribution['90-100']++;
    else if (score >= 80) distribution['80-89']++;
    else if (score >= 70) distribution['70-79']++;
    else if (score >= 60) distribution['60-69']++;
    else if (score >= 50) distribution['50-59']++;
    else distribution['0-49']++;
  });

  return distribution;
}