'use client';

/**
 * MARKET HEATMAP COMPONENT
 * 
 * IMPORTANT SCALABILITY NOTES:
 * ============================
 * This component visualizes ALL candidate-job matches in a single table.
 * It is designed for SMALL TO MEDIUM datasets only.
 * 
 * PERFORMANCE LIMITS:
 * - Recommended: < 500 cells (e.g., 10 candidates × 10 jobs = 100 cells)
 * - Maximum safe: < 1,000 cells (e.g., 50 candidates × 20 jobs)
 * - WILL FREEZE BROWSER: > 10,000 cells
 * 
 * FOR PRODUCTION AT SCALE (1000s of candidates/jobs):
 * 1. Implement pagination (show 25-50 rows at a time)
 * 2. Use virtual scrolling (react-window or react-virtualized)
 * 3. Add "Top Matches Only" mode (filter to 70%+ matches)
 * 4. Create aggregated view (group by trade/location)
 * 5. Export to CSV for offline analysis
 * 6. Build dedicated analytics dashboard with drill-down
 * 
 * CURRENT IMPLEMENTATION:
 * - Fetches ALL candidates and jobs matching filters
 * - Calculates match scores on-the-fly for missing matches
 * - Renders entire table at once (no pagination)
 * - Best used for demos, small companies, or filtered subsets
 */

import { useEffect, useState } from 'react';
import MatchScoreBadge from './MatchScoreBadge';
import MatchScoreBreakdown from './MatchScoreBreakdown';

interface HeatmapData {
    candidateId: string;
    candidateName: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    overallScore: number;
    scores: {
        overall: number;
        motivation: number;
        wage: number;
        commute: number;
        shift: number;
        certifications: number;
        urgency: number;
    };
    insights: {
        strengths: string[];
        gaps: string[];
        recommendations: string[];
    };
}

interface MarketHeatmapProps {
    trade?: string;
    minScore?: number;
    maxCandidates?: number;
    maxJobs?: number;
    showTopMatchesOnly?: boolean; // New option to show only high-scoring matches
}

const MarketHeatmap = ({
    trade,
    minScore = 0,
    maxCandidates = 10,
    maxJobs = 10,
    showTopMatchesOnly = false
}: MarketHeatmapProps) => {
    const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
    const [candidates, setCandidates] = useState<any[]>([]);
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMatch, setSelectedMatch] = useState<HeatmapData | null>(null);
    const [showBreakdown, setShowBreakdown] = useState(false);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [candidatesPerPage] = useState(25);
    const [totalCandidates, setTotalCandidates] = useState(0);

    useEffect(() => {
        fetchHeatmapData();
    }, [trade, minScore, maxCandidates, maxJobs]);

    const fetchHeatmapData = async () => {
        try {
            setLoading(true);

            // Fetch all candidates
            const candidatesRes = await fetch('/api/admin/candidates');
            const candidatesData = await candidatesRes.json();
            const allCandidates = candidatesData.candidates || [];

            // Filter by trade if specified
            const filteredCandidates = trade
                ? allCandidates.filter((c: any) => c.licenseType === trade)
                : allCandidates;

            // Store total for pagination
            setTotalCandidates(filteredCandidates.length);

            // Limit candidates
            const limitedCandidates = filteredCandidates.slice(0, maxCandidates);
            setCandidates(limitedCandidates);

            // Fetch all jobs
            const jobsRes = await fetch('/api/admin/jobs');
            const jobsData = await jobsRes.json();
            const allJobs = jobsData.jobs || [];

            // Filter by trade if specified
            const filteredJobs = trade
                ? allJobs.filter((j: any) => j.trade === trade)
                : allJobs;

            // Limit jobs
            const limitedJobs = filteredJobs.slice(0, maxJobs);
            setJobs(limitedJobs);

            // Fetch match scores for all candidate-job combinations
            const matchPromises = limitedCandidates.map(async (candidate: any) => {
                try {
                    const matchRes = await fetch(`/api/matching/candidate/${candidate.id}?minScore=${minScore}`);
                    if (matchRes.ok) {
                        const matchData = await matchRes.json();
                        return matchData.matches.map((match: any) => ({
                            candidateId: candidate.id,
                            candidateName: `${candidate.firstName} ${candidate.lastName}`,
                            jobId: match.job.id,
                            jobTitle: match.job.title,
                            companyName: match.job.companyName,
                            overallScore: match.scores.overall,
                            scores: match.scores,
                            insights: match.insights,
                        }));
                    }
                    return [];
                } catch (error) {
                    console.error(`Error fetching matches for candidate ${candidate.id}:`, error);
                    return [];
                }
            });

            const allMatches = await Promise.all(matchPromises);
            const flatMatches = allMatches.flat();
            setHeatmapData(flatMatches);
        } catch (error) {
            console.error('Error fetching heatmap data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getMatchScore = (candidateId: string, jobId: string): HeatmapData | null => {
        return heatmapData.find(
            m => m.candidateId === candidateId && m.jobId === jobId
        ) || null;
    };

    const handleCellClick = (match: HeatmapData | null) => {
        if (match) {
            setSelectedMatch(match);
            setShowBreakdown(true);
        }
    };

    const exportToCSV = () => {
        // Create CSV header
        const headers = ['Candidate', 'Job Title', 'Company', 'Overall Score', 'Motivation', 'Wage', 'Commute', 'Shift', 'Certifications', 'Urgency'];

        // Create CSV rows
        const rows = heatmapData.map(match => [
            match.candidateName,
            match.jobTitle,
            match.companyName,
            match.scores.overall.toFixed(1),
            match.scores.motivation.toFixed(1),
            match.scores.wage.toFixed(1),
            match.scores.commute.toFixed(1),
            match.scores.shift.toFixed(1),
            match.scores.certifications.toFixed(1),
            match.scores.urgency.toFixed(1)
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `hireblue-heatmap-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading market heatmap...</p>
                </div>
            </div>
        );
    }

    if (candidates.length === 0 || jobs.length === 0) {
        return (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
                <h3 className="text-yellow-800 dark:text-yellow-200 font-semibold mb-2">
                    No Data Available
                </h3>
                <p className="text-yellow-600 dark:text-yellow-300">
                    {candidates.length === 0
                        ? 'No candidates found with completed assessments.'
                        : 'No active jobs found.'}
                </p>
            </div>
        );
    }

    // Calculate total cells for warning
    const totalCells = candidates.length * jobs.length;
    const showPerformanceWarning = totalCells > 500;

    return (
        <div className="market-heatmap">
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                            Market Heatmap
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            Showing match compatibility across {candidates.length} candidates and {jobs.length} jobs
                            {trade && ` for ${trade} positions`}
                        </p>
                    </div>
                    {heatmapData.length > 0 && (
                        <button
                            onClick={exportToCSV}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Export CSV
                        </button>
                    )}
                </div>

                {/* Performance Warning */}
                {showPerformanceWarning && (
                    <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            <div className="flex-1">
                                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">
                                    Performance Warning
                                </h3>
                                <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-1">
                                    Displaying {totalCells} cells may impact browser performance.
                                    Consider reducing max candidates/jobs or increasing the minimum score filter.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Scalability Info */}
                {!trade && (
                    <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            <div className="flex-1">
                                <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                                    💡 Pro Tip
                                </h3>
                                <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                                    For large datasets, select a specific trade and increase the minimum score to 70% to focus on high-quality matches.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Heatmap Grid */}
            <div className="overflow-x-auto">
                <div className="inline-block min-w-full">
                    <table className="min-w-full border-collapse">
                        <thead>
                            <tr>
                                <th className="sticky left-0 z-10 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-3 text-left">
                                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                        Candidate / Job
                                    </span>
                                </th>
                                {jobs.map((job) => (
                                    <th
                                        key={job.id}
                                        className="border border-gray-300 dark:border-gray-600 p-3 bg-gray-50 dark:bg-gray-800 min-w-[150px]"
                                    >
                                        <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                            {job.title}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {job.employer?.companyName || 'Unknown Company'}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {candidates.map((candidate) => (
                                <tr key={candidate.id}>
                                    <td className="sticky left-0 z-10 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-3">
                                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                            {candidate.firstName} {candidate.lastName}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {candidate.licenseType || 'No Trade'}
                                        </div>
                                    </td>
                                    {jobs.map((job) => {
                                        const match = getMatchScore(candidate.id, job.id);
                                        return (
                                            <td
                                                key={`${candidate.id}-${job.id}`}
                                                className="border border-gray-300 dark:border-gray-600 p-2 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                                onClick={() => handleCellClick(match)}
                                            >
                                                {match ? (
                                                    <div className="flex items-center justify-center">
                                                        <MatchScoreBadge score={match.overallScore} size="sm" />
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 dark:text-gray-500 text-xs">
                                                        N/A
                                                    </span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Legend */}
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Match Score Legend
                </h3>
                <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                        <MatchScoreBadge score={95} size="sm" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Excellent (90-100%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MatchScoreBadge score={85} size="sm" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Great (80-89%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MatchScoreBadge score={75} size="sm" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Good (70-79%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MatchScoreBadge score={65} size="sm" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Fair (60-69%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MatchScoreBadge score={50} size="sm" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Low (Below 60%)</span>
                    </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                    💡 Click any cell to see detailed match breakdown
                </p>
            </div>

            {/* Pagination Controls */}
            {totalCandidates > maxCandidates && (
                <div className="mt-6 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Showing {candidates.length} of {totalCandidates} candidates
                    </div>
                    <div className="text-sm text-blue-600 dark:text-blue-400">
                        💡 Increase "Max Candidates" filter to show more rows
                    </div>
                </div>
            )}

            {/* Match Breakdown Modal */}
            {showBreakdown && selectedMatch && (
                <MatchScoreBreakdown
                    match={{
                        overallScore: selectedMatch.scores.overall,
                        candidateId: selectedMatch.candidateId || '',
                        jobId: selectedMatch.jobId || '',
                        strengths: selectedMatch.insights?.strengths || [],
                        gaps: selectedMatch.insights?.gaps || [],
                        recommendations: selectedMatch.insights?.recommendations || [],
                    }}
                    candidate={{
                        id: selectedMatch.candidateId || '',
                        name: selectedMatch.candidateName || 'Candidate',
                        location: undefined,
                    }}
                    job={{
                        id: selectedMatch.jobId || '',
                        title: selectedMatch.jobTitle || 'Job',
                        companyName: selectedMatch.companyName || 'Company',
                    }}
                    onClose={() => setShowBreakdown(false)}
                />
            )}
        </div>
    );
};

export default MarketHeatmap;

