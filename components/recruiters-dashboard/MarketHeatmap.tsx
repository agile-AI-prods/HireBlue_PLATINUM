'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

/**
 * Market Heatmap Component
 * 
 * Visual matrix showing all candidates × employers with color-coded match scores
 * Inspired by HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls
 */

interface HeatmapCell {
    candidateId: string;
    candidateName: string;
    trade: string;
    employerId: string;
    employerName: string;
    jobId?: string;
    jobTitle?: string;
    matchScore: number;
}

interface HeatmapData {
    candidates: {
        id: string;
        name: string;
        trade: string;
        location: string;
    }[];
    employers: {
        id: string;
        name: string;
        industry: string;
        activeJobs: number;
    }[];
    matches: HeatmapCell[];
}

export default function MarketHeatmap() {
    const { data: session } = useSession();
    const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);
    const [filters, setFilters] = useState({
        trade: '',
        minScore: 0,
        location: ''
    });
    const [view, setView] = useState<'grid' | 'table'>('grid');

    useEffect(() => {
        fetchHeatmapData();
    }, [filters]);

    const fetchHeatmapData = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filters.trade) params.append('trade', filters.trade);
            if (filters.minScore > 0) params.append('minScore', filters.minScore.toString());
            if (filters.location) params.append('location', filters.location);

            const response = await fetch(`/api/matching/heatmap?${params.toString()}`);
            if (response.ok) {
                const data = await response.json();
                setHeatmapData(data);
            } else {
                console.error('Failed to fetch heatmap data');
            }
        } catch (error) {
            console.error('Error fetching heatmap:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score: number): string => {
        if (score >= 90) return 'bg-green-600 dark:bg-green-500';
        if (score >= 80) return 'bg-green-500 dark:bg-green-600';
        if (score >= 70) return 'bg-yellow-500 dark:bg-yellow-600';
        if (score >= 60) return 'bg-orange-400 dark:bg-orange-500';
        if (score >= 50) return 'bg-orange-500 dark:bg-orange-600';
        return 'bg-red-500 dark:bg-red-600';
    };

    const getScoreTextColor = (score: number): string => {
        return 'text-white';
    };

    const getMatchForCell = (candidateId: string, employerId: string): HeatmapCell | null => {
        if (!heatmapData) return null;
        return heatmapData.matches.find(
            m => m.candidateId === candidateId && m.employerId === employerId
        ) || null;
    };

    const exportToCSV = () => {
        if (!heatmapData) return;

        const csvRows = [
            ['Candidate', 'Trade', 'Employer', 'Industry', 'Match Score', 'Job Title']
        ];

        heatmapData.matches
            .filter(m => m.matchScore >= filters.minScore)
            .sort((a, b) => b.matchScore - a.matchScore)
            .forEach(match => {
                csvRows.push([
                    match.candidateName,
                    match.trade,
                    match.employerName,
                    '',
                    match.matchScore.toFixed(1),
                    match.jobTitle || ''
                ]);
            });

        const csvContent = csvRows.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `heatmap-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading market heatmap...</p>
                </div>
            </div>
        );
    }

    if (!heatmapData || heatmapData.candidates.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
                <div className="text-6xl mb-4">📊</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                    No Data Available
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                    Complete candidate assessments and employer culture profiles to generate the heatmap.
                </p>
            </div>
        );
    }

    return (
        <div className="market-heatmap">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                            🔥 Market Heatmap
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {heatmapData.candidates.length} candidates × {heatmapData.employers.length} employers
                            = {heatmapData.matches.length} potential matches
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setView(view === 'grid' ? 'table' : 'grid')}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            {view === 'grid' ? '📋 Table View' : '🎨 Grid View'}
                        </button>
                        <button
                            onClick={exportToCSV}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            📥 Export CSV
                        </button>
                        <button
                            onClick={fetchHeatmapData}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            🔄 Refresh
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Trade
                        </label>
                        <select
                            value={filters.trade}
                            onChange={(e) => setFilters({ ...filters, trade: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                            <option value="">All Trades</option>
                            <option value="Electrician">Electrician</option>
                            <option value="Plumber">Plumber</option>
                            <option value="HVAC">HVAC</option>
                            <option value="Welder">Welder</option>
                            <option value="CDL">CDL Driver</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Min Score
                        </label>
                        <select
                            value={filters.minScore}
                            onChange={(e) => setFilters({ ...filters, minScore: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                            <option value="0">All Scores (0%+)</option>
                            <option value="50">Fair (50%+)</option>
                            <option value="70">Good (70%+)</option>
                            <option value="80">Excellent (80%+)</option>
                            <option value="90">Perfect (90%+)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Location
                        </label>
                        <input
                            type="text"
                            value={filters.location}
                            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                            placeholder="City, State or ZIP"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ trade: '', minScore: 0, location: '' })}
                            className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>

                {/* Legend */}
                <div className="mt-4 flex items-center gap-4 text-sm">
                    <span className="text-gray-700 dark:text-gray-300 font-semibold">Legend:</span>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-green-600 rounded"></div>
                        <span className="text-gray-600 dark:text-gray-400">90%+ Excellent</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-yellow-500 rounded"></div>
                        <span className="text-gray-600 dark:text-gray-400">70-89% Good</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-orange-500 rounded"></div>
                        <span className="text-gray-600 dark:text-gray-400">50-69% Fair</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-red-500 rounded"></div>
                        <span className="text-gray-600 dark:text-gray-400">&lt;50% Poor</span>
                    </div>
                </div>
            </div>

            {/* Heatmap Grid View */}
            {view === 'grid' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-100 dark:bg-gray-700">
                                <th className="sticky left-0 z-10 bg-gray-100 dark:bg-gray-700 p-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 border-r-2 border-gray-300 dark:border-gray-600">
                                    Candidate
                                </th>
                                {heatmapData.employers.slice(0, 20).map((employer) => (
                                    <th
                                        key={employer.id}
                                        className="p-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 min-w-[80px] border-l border-gray-200 dark:border-gray-600"
                                        title={employer.name}
                                    >
                                        <div className="truncate">{employer.name.split(' ')[0]}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{employer.industry}</div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {heatmapData.candidates.slice(0, 50).map((candidate) => (
                                <tr key={candidate.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="sticky left-0 z-10 bg-white dark:bg-gray-800 p-3 text-sm font-medium text-gray-900 dark:text-gray-100 border-r-2 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <div className="truncate max-w-[200px]">{candidate.name}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{candidate.trade} • {candidate.location}</div>
                                    </td>
                                    {heatmapData.employers.slice(0, 20).map((employer) => {
                                        const match = getMatchForCell(candidate.id, employer.id);
                                        return (
                                            <td
                                                key={`${candidate.id}-${employer.id}`}
                                                className="p-1 text-center border-l border-gray-200 dark:border-gray-600 cursor-pointer"
                                                onClick={() => match && setSelectedCell(match)}
                                            >
                                                {match ? (
                                                    <div
                                                        className={`${getScoreColor(match.matchScore)} ${getScoreTextColor(match.matchScore)} rounded text-xs font-bold py-1 hover:scale-110 transition-transform`}
                                                        title={`${match.matchScore.toFixed(1)}% match`}
                                                    >
                                                        {match.matchScore.toFixed(0)}
                                                    </div>
                                                ) : (
                                                    <div className="text-gray-300 dark:text-gray-600 text-xs">-</div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Table View */}
            {view === 'table' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-100 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Rank</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Candidate</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Trade</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Employer</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Industry</th>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900 dark:text-gray-100">Match Score</th>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900 dark:text-gray-100">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {heatmapData.matches
                                .filter(m => m.matchScore >= filters.minScore)
                                .sort((a, b) => b.matchScore - a.matchScore)
                                .slice(0, 100)
                                .map((match, index) => (
                                    <tr key={`${match.candidateId}-${match.employerId}`} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                            #{index + 1}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 font-medium">
                                            {match.candidateName}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                                            {match.trade}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                            {match.employerName}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                                            {match.jobTitle || 'Multiple positions'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={`inline-block px-3 py-1 ${getScoreColor(match.matchScore)} ${getScoreTextColor(match.matchScore)} rounded-full text-xs font-bold`}>
                                                {match.matchScore.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button
                                                onClick={() => setSelectedCell(match)}
                                                className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Match Detail Modal */}
            {selectedCell && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCell(null)}>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full p-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                    Match Details
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    {selectedCell.candidateName} ↔ {selectedCell.employerName}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedCell(null)}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Match Score */}
                            <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
                                <div className="text-5xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                                    {selectedCell.matchScore.toFixed(1)}%
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Overall Match Score
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <Link
                                    href={`/candidates-dashboard/profile?id=${selectedCell.candidateId}`}
                                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-center font-medium"
                                >
                                    View Candidate Profile
                                </Link>
                                {selectedCell.jobId && (
                                    <Link
                                        href={`/jobs/${selectedCell.jobId}`}
                                        className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-center font-medium"
                                    >
                                        View Job Posting
                                    </Link>
                                )}
                            </div>

                            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                                >
                                    Create Introduction
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

