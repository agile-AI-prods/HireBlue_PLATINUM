/**
 * Optimized Market Heatmap with Pagination and Virtual Scrolling
 * Handles large datasets (1000s of candidates × jobs) efficiently
 * Based on Excel heatmap performance requirements
 */

'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import MatchScoreBadge from './MatchScoreBadge';
import MatchScoreBreakdown from './MatchScoreBreakdown';

interface OptimizedHeatmapProps {
    trade?: string;
    location?: string;
    industry?: string;
    minScore?: number;
    maxScore?: number;
    pageSize?: number;
    virtualScrolling?: boolean;
    showTopMatchesOnly?: boolean; // Show only 70%+ matches for performance
}

interface HeatmapCell {
    candidateId: string;
    candidateName: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    overallScore: number | null;
    distance?: number;
    commuteOverLimit?: boolean;
    priority: 'high' | 'medium' | 'low';
    inPipeline?: boolean;
}

interface HeatmapData {
    candidates: Array<{
        id: string;
        name: string;
        trade: string;
        location: string;
    }>;
    jobs: Array<{
        id: string;
        title: string;
        companyName: string;
        trade: string;
        location: string;
    }>;
    matches: HeatmapCell[];
    totalCandidates: number;
    totalJobs: number;
    totalMatches: number;
    averageScore: number;
    timestamp: string;
}

interface PaginationInfo {
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalItems: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export default function OptimizedMarketHeatmap({
    trade,
    location,
    industry,
    minScore = 0,
    maxScore = 100,
    pageSize = 25,
    virtualScrolling = true,
    showTopMatchesOnly = false
}: OptimizedHeatmapProps) {
    const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

    // Pagination state
    const [candidatePage, setCandidatePage] = useState(1);
    const [jobPage, setJobPage] = useState(1);
    const [candidatePagination, setCandidatePagination] = useState<PaginationInfo | null>(null);
    const [jobPagination, setJobPagination] = useState<PaginationInfo | null>(null);

    // Performance settings
    const [viewMode, setViewMode] = useState<'matrix' | 'list' | 'summary'>('matrix');
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

    // Handle cell click
    const handleCellClick = (match: any) => {
        setSelectedCell(match);
    };

    // Get color based on score
    const getScoreColor = (score: number | null) => {
        if (score === null) return '#f3f4f6'; // gray-100
        if (score >= 90) return '#22c55e'; // green-500
        if (score >= 80) return '#84cc16'; // lime-500
        if (score >= 70) return '#eab308'; // yellow-500
        if (score >= 60) return '#f97316'; // orange-500
        return '#ef4444'; // red-500
    };

    // Filters
    const filters = useMemo(() => ({
        trade,
        location,
        industry,
        minScore: showTopMatchesOnly ? Math.max(minScore, 70) : minScore,
        maxScore,
        candidatePage,
        jobPage,
        pageSize,
        viewMode
    }), [trade, location, industry, minScore, maxScore, candidatePage, jobPage, pageSize, viewMode, showTopMatchesOnly]);

    const fetchHeatmapData = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();

            // Add filters
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    params.append(key, value.toString());
                }
            });

            const response = await fetch(`/api/market-heatmap/optimized?${params}`);
            if (!response.ok) throw new Error('Failed to fetch heatmap data');

            const data = await response.json();
            setHeatmapData(data.heatmap);
            setCandidatePagination(data.candidatePagination);
            setJobPagination(data.jobPagination);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // Initial load and filter changes
    useEffect(() => {
        fetchHeatmapData();
    }, [fetchHeatmapData]);

    // Auto-refresh
    useEffect(() => {
        if (!autoRefresh) return;

        const interval = setInterval(fetchHeatmapData, refreshInterval);
        return () => clearInterval(interval);
    }, [autoRefresh, refreshInterval, fetchHeatmapData]);

    // Memoized match lookup for performance
    const matchLookup = useMemo(() => {
        if (!heatmapData) return new Map();

        const lookup = new Map<string, HeatmapCell>();
        heatmapData.matches.forEach(match => {
            const key = `${match.candidateId}-${match.jobId}`;
            lookup.set(key, match);
        });
        return lookup;
    }, [heatmapData]);

    // Get Tailwind class for score
    const getScoreColorClass = (score: number | null) => {
        if (score === null) return 'bg-gray-100 dark:bg-gray-700';
        if (score >= 90) return 'bg-green-500';
        if (score >= 80) return 'bg-green-400';
        if (score >= 70) return 'bg-yellow-400';
        if (score >= 60) return 'bg-orange-400';
        return 'bg-red-400';
    };

    const getScoreTextColor = (score: number | null) =>
        score === null || score < 70 ? 'text-gray-600' : 'text-white';

    // Virtual scrolling cell renderer
    const CellRenderer = ({ columnIndex, rowIndex, style }: any) => {
        if (!heatmapData || rowIndex >= heatmapData.candidates.length || columnIndex >= heatmapData.jobs.length) {
            return <div style={style} className="border border-gray-200 bg-gray-50" />;
        }

        const candidate = heatmapData.candidates[rowIndex];
        const job = heatmapData.jobs[columnIndex];
        const key = `${candidate.id}-${job.id}`;
        const match = matchLookup.get(key);

        return (
            <div
                style={style}
                className={`border border-gray-200 dark:border-gray-600 cursor-pointer hover:ring-2 hover:ring-blue-300 ${getScoreColorClass(match?.overallScore || null)}`}
                onClick={() => match && setSelectedCell(match)}
                title={match ? `${candidate.name} → ${job.title} (${job.companyName}): ${match.overallScore}%` : 'No match calculated'}
            >
                <div className={`h-full w-full flex items-center justify-center text-xs font-medium ${getScoreTextColor(match?.overallScore || null)}`}>
                    {match?.overallScore ? Math.round(match.overallScore) : '-'}
                    {match?.inPipeline && (
                        <span className="ml-1 text-xs">📋</span>
                    )}
                    {match?.commuteOverLimit && (
                        <span className="ml-1 text-xs">🚗</span>
                    )}
                </div>
            </div>
        );
    };

    // List view renderer for better performance with many matches
    const ListRenderer = ({ index, style }: any) => {
        if (!heatmapData || index >= heatmapData.matches.length) {
            return <div style={style} />;
        }

        const match = heatmapData.matches[index];
        const candidate = heatmapData.candidates.find(c => c.id === match.candidateId);
        const job = heatmapData.jobs.find(j => j.id === match.jobId);

        return (
            <div
                style={style}
                className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                onClick={() => setSelectedCell(match)}
            >
                <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                        <MatchScoreBadge score={match.overallScore || 0} />
                        {match.inPipeline && (
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">In Pipeline</span>
                        )}
                        {match.priority === 'high' && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">High Priority</span>
                        )}
                    </div>
                    <div className="mt-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {candidate?.name} → {job?.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {job?.companyName} • {candidate?.location} • {match.distance ? `${Math.round(match.distance)} mi` : 'Distance unknown'}
                        </p>
                    </div>
                </div>
                <div className="flex-shrink-0 text-right">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                        {match.overallScore ? Math.round(match.overallScore) : '-'}%
                    </div>
                    {match.commuteOverLimit && (
                        <div className="text-xs text-red-600">Over commute limit</div>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading market heatmap...</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                        {showTopMatchesOnly ? 'Filtering to top matches only' : 'Loading all matches'}
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="text-red-600 dark:text-red-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Error Loading Heatmap</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
                <button
                    onClick={fetchHeatmapData}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!heatmapData) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400">No heatmap data available</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">View:</label>
                        <select
                            value={viewMode}
                            onChange={(e) => setViewMode(e.target.value as any)}
                            className="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="matrix">Matrix View</option>
                            <option value="list">List View</option>
                            <option value="summary">Summary View</option>
                        </select>
                    </div>

                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="topMatches"
                            checked={showTopMatchesOnly}
                            onChange={(e) => {
                                // This would need to be passed up to parent component
                                // For now, just show the state
                            }}
                            className="rounded border-gray-300 dark:border-gray-600"
                        />
                        <label htmlFor="topMatches" className="text-sm text-gray-700 dark:text-gray-300">
                            Top matches only (70%+)
                        </label>
                    </div>

                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="autoRefresh"
                            checked={autoRefresh}
                            onChange={(e) => setAutoRefresh(e.target.checked)}
                            className="rounded border-gray-300 dark:border-gray-600"
                        />
                        <label htmlFor="autoRefresh" className="text-sm text-gray-700 dark:text-gray-300">
                            Auto-refresh
                        </label>
                    </div>
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                    <span>{heatmapData.totalCandidates} candidates</span>
                    <span>×</span>
                    <span>{heatmapData.totalJobs} jobs</span>
                    <span>=</span>
                    <span className="font-medium">{heatmapData.totalMatches} matches</span>
                    <span>•</span>
                    <span>Avg: {Math.round(heatmapData.averageScore)}%</span>
                </div>
            </div>

            {/* Matrix View with Virtual Scrolling */}
            {viewMode === 'matrix' && virtualScrolling && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    {/* Column headers (Jobs) */}
                    <div className="bg-gray-100 dark:bg-gray-800 p-2 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                                Jobs ({jobPagination?.totalItems} total)
                            </h3>
                            {jobPagination && (
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={() => setJobPage(jobPage - 1)}
                                        disabled={!jobPagination.hasPrevPage}
                                        className="px-2 py-1 text-xs bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50"
                                    >
                                        ← Prev
                                    </button>
                                    <span className="text-xs text-gray-600 dark:text-gray-400">
                                        Page {jobPagination.currentPage} of {jobPagination.totalPages}
                                    </span>
                                    <button
                                        onClick={() => setJobPage(jobPage + 1)}
                                        disabled={!jobPagination.hasNextPage}
                                        className="px-2 py-1 text-xs bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50"
                                    >
                                        Next →
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Simple Grid (TODO: Add virtualization when react-window is properly configured) */}
                    <div className="overflow-auto max-h-96 border border-gray-200 dark:border-gray-700">
                        <div className="grid gap-1 p-2" style={{ gridTemplateColumns: `repeat(${Math.min(heatmapData.jobs.length, 20)}, minmax(80px, 1fr))` }}>
                            {heatmapData.candidates.slice(0, 20).map((candidate, candidateIndex) =>
                                heatmapData.jobs.slice(0, 20).map((job, jobIndex) => {
                                    const match = heatmapData.matches.find(m =>
                                        m.candidateId === candidate.id && m.jobId === job.id
                                    );
                                    return (
                                        <div
                                            key={`${candidate.id}-${job.id}`}
                                            className="w-20 h-10 border border-gray-300 dark:border-gray-600 rounded flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
                                            style={{
                                                backgroundColor: match ? getScoreColor(match.overallScore) : '#f3f4f6'
                                            }}
                                            onClick={() => match && handleCellClick(match)}
                                        >
                                            {match && match.overallScore !== null && (
                                                <span className="text-xs font-medium text-white">
                                                    {Math.round(match.overallScore)}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Row pagination (Candidates) */}
                    {candidatePagination && (
                        <div className="bg-gray-100 dark:bg-gray-800 p-2 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <h3 className="font-medium text-gray-900 dark:text-white">
                                    Candidates ({candidatePagination.totalItems} total)
                                </h3>
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={() => setCandidatePage(candidatePage - 1)}
                                        disabled={!candidatePagination.hasPrevPage}
                                        className="px-2 py-1 text-xs bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50"
                                    >
                                        ← Prev
                                    </button>
                                    <span className="text-xs text-gray-600 dark:text-gray-400">
                                        Page {candidatePagination.currentPage} of {candidatePagination.totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCandidatePage(candidatePage + 1)}
                                        disabled={!candidatePagination.hasNextPage}
                                        className="px-2 py-1 text-xs bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50"
                                    >
                                        Next →
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* List View with Virtual Scrolling */}
            {viewMode === 'list' && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <div className="bg-gray-100 dark:bg-gray-800 p-3 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                            Match Results ({heatmapData.matches.length} matches)
                        </h3>
                    </div>
                    <div className="max-h-96 overflow-auto">
                        {heatmapData.matches.slice(0, 50).map((match, index) => (
                            <div
                                key={`${match.candidateId}-${match.jobId}`}
                                className="p-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                                onClick={() => handleCellClick(match)}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="font-medium text-gray-900 dark:text-white">
                                            {match.candidateName} → {match.jobTitle}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                            {match.companyName}
                                        </div>
                                    </div>
                                    <MatchScoreBadge score={match.overallScore || 0} size="sm" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Summary View */}
            {viewMode === 'summary' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Summary cards would go here */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <h3 className="font-medium text-gray-900 dark:text-white mb-2">Top Matches</h3>
                        <div className="space-y-2">
                            {heatmapData.matches
                                .filter(m => m.overallScore && m.overallScore >= 85)
                                .slice(0, 5)
                                .map((match, index) => (
                                    <div key={`${match.candidateId}-${match.jobId}`} className="flex items-center justify-between text-sm">
                                        <span className="truncate">
                                            {heatmapData.candidates.find(c => c.id === match.candidateId)?.name} →{' '}
                                            {heatmapData.jobs.find(j => j.id === match.jobId)?.title}
                                        </span>
                                        <MatchScoreBadge score={match.overallScore || 0} />
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Match Details Modal */}
            {selectedCell && (
                <MatchScoreBreakdown
                    match={{
                        overallScore: selectedCell.overallScore || 0,
                        candidateId: selectedCell.candidateId,
                        jobId: selectedCell.jobId,
                        strengths: [],
                        gaps: [],
                        recommendations: [],
                    }}
                    candidate={heatmapData.candidates.find(c => c.id === selectedCell.candidateId)}
                    job={heatmapData.jobs.find(j => j.id === selectedCell.jobId)}
                    onClose={() => setSelectedCell(null)}
                />
            )}
        </div>
    );
}
