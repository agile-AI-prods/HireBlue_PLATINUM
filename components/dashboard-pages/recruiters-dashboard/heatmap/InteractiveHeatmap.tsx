'use client';

import { useState, useEffect } from 'react';

interface HeatmapCell {
    candidateId: string;
    employerId: string;
    jobId: string;
    score: number | null;
    candidate: {
        id: string;
        name: string;
        trade: string;
        location: string;
        experience: number;
        salaryRange: string;
    };
    employer: {
        id: string;
        name: string;
        industry: string;
        location: string;
        jobTitle: string;
        trade: string;
    };
    matchDetails?: {
        motivationAlignment: number;
        wageAlignment: number;
        commuteCompatibility: number;
        shiftCompatibility: number;
        certificationsBonus: number;
        urgencyBonus: number;
        distanceMiles?: number;
        commuteOverLimit: boolean;
        strengths: string[];
        gaps: string[];
        recommendations: string[];
    };
}

interface HeatmapData {
    type: string;
    candidates?: any[];
    employers?: any[];
    matrix?: HeatmapCell[][];
    stats?: {
        totalCandidates: number;
        totalEmployers: number;
        totalMatches: number;
        averageScore: string;
        highScoreMatches: number;
        mediumScoreMatches: number;
        lowScoreMatches: number;
        scoreDistribution: Record<string, number>;
        filters: { minScore: number; maxScore: number };
    };
    // For Pivot Table view
    data?: Array<{
        trade: string;
        industry: string;
        jobCount: number;
        totalMatches: number;
        averageScore: number;
        scores: number[];
    }>;
    // For Summary Stats view
    byTrade?: Array<{
        name: string;
        jobs: number;
        matches: number;
        avgScore: number;
    }>;
    byIndustry?: Array<{
        name: string;
        jobs: number;
        matches: number;
        avgScore: number;
    }>;
    byLocation?: Array<{
        name: string;
        jobs: number;
        matches: number;
        avgScore: number;
    }>;
    timestamp: string;
}

export default function InteractiveMarketHeatmap() {
    const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);
    const [selectedStat, setSelectedStat] = useState<{
        type: 'trade' | 'industry' | 'location';
        name: string;
        data: any;
    } | null>(null);

    // Dynamic filter options from API
    const [filterOptions, setFilterOptions] = useState<{
        trades: string[];
        industries: string[];
        locations: string[];
    }>({
        trades: [],
        industries: [],
        locations: []
    });

    // Slicer filters (Excel-style)
    const [filters, setFilters] = useState({
        trade: '',
        location: '',
        industry: '',
        minScore: 0,
        maxScore: 100,
        view: 'matrix' as 'matrix' | 'pivot' | 'summary'
    });

    // Fetch filter options on mount
    const fetchFilterOptions = async () => {
        try {
            const response = await fetch('/api/filter-options');
            if (response.ok) {
                const data = await response.json();
                setFilterOptions(data.options);
            }
        } catch (err) {
            console.error('Failed to fetch filter options:', err);
        }
    };

    const fetchHeatmapData = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();

            if (filters.trade) params.append('trade', filters.trade);
            if (filters.location) params.append('location', filters.location);
            if (filters.industry) params.append('industry', filters.industry);
            params.append('minScore', filters.minScore.toString());
            params.append('maxScore', filters.maxScore.toString());
            params.append('view', filters.view);

            const response = await fetch(`/api/market-heatmap?${params}`);
            if (!response.ok) throw new Error('Failed to fetch heatmap data');

            const data = await response.json();
            setHeatmapData(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFilterOptions();
    }, []); // Fetch filter options once on mount

    useEffect(() => {
        fetchHeatmapData();
    }, [filters]);

    const getScoreColor = (score: number | null) => {
        if (score === null) return 'bg-gray-100 dark:bg-gray-600';
        if (score >= 90) return 'bg-green-500 dark:bg-green-600';
        if (score >= 80) return 'bg-green-400 dark:bg-green-500';
        if (score >= 70) return 'bg-yellow-400 dark:bg-yellow-500';
        if (score >= 60) return 'bg-orange-400 dark:bg-orange-500';
        return 'bg-red-400 dark:bg-red-500';
    };

    const getScoreTextColor = (score: number | null) => {
        if (score === null) return 'text-gray-500 dark:text-gray-400';
        if (score >= 70) return 'text-white';
        return 'text-gray-800 dark:text-gray-200';
    };

    const handleCellClick = (cell: HeatmapCell) => {
        setSelectedCell(cell);
    };

    const closeModal = () => {
        setSelectedCell(null);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600 dark:text-gray-400">Loading market heatmap...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800 dark:text-red-300">Error loading heatmap</h3>
                        <p className="text-sm text-red-700 dark:text-red-400 mt-1">{error}</p>
                        <button
                            onClick={fetchHeatmapData}
                            className="mt-2 text-sm text-red-600 dark:text-red-400 hover:text-red-500 dark:hover:text-red-300 underline"
                        >
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Interactive Market Heatmap</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Excel-style heatmap with slicers - Click cells for match details
                    </p>
                </div>

                <div className="flex space-x-3">
                    <button
                        onClick={fetchHeatmapData}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
                    >
                        Refresh Data
                    </button>
                </div>
            </div>

            {/* Slicers (Excel-style filters) */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Slicers (Filters)</h3>
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Trade</label>
                        <select
                            value={filters.trade}
                            onChange={(e) => setFilters(prev => ({ ...prev, trade: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">All Trades</option>
                            {filterOptions.trades.map(trade => (
                                <option key={trade} value={trade}>{trade}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Industry</label>
                        <select
                            value={filters.industry}
                            onChange={(e) => setFilters(prev => ({ ...prev, industry: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">All Industries</option>
                            {filterOptions.industries.map(industry => (
                                <option key={industry} value={industry}>{industry}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                        <select
                            value={filters.location}
                            onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">All Locations</option>
                            {filterOptions.locations.map(location => (
                                <option key={location} value={location}>{location}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Score</label>
                        <select
                            value={filters.minScore}
                            onChange={(e) => setFilters(prev => ({ ...prev, minScore: parseInt(e.target.value) }))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value={0}>0%</option>
                            <option value={50}>50%</option>
                            <option value={60}>60%</option>
                            <option value={70}>70%</option>
                            <option value={80}>80%</option>
                            <option value={90}>90%</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Score</label>
                        <select
                            value={filters.maxScore}
                            onChange={(e) => setFilters(prev => ({ ...prev, maxScore: parseInt(e.target.value) }))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value={60}>60%</option>
                            <option value={70}>70%</option>
                            <option value={80}>80%</option>
                            <option value={90}>90%</option>
                            <option value={100}>100%</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">View Type</label>
                        <select
                            value={filters.view}
                            onChange={(e) => setFilters(prev => ({ ...prev, view: e.target.value as 'matrix' | 'pivot' | 'summary' }))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="matrix">Matrix Heatmap</option>
                            <option value="pivot">Pivot Table</option>
                            <option value="summary">Summary Stats</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Statistics */}
            {heatmapData && heatmapData.stats && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{heatmapData.stats.totalCandidates}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Candidates</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{heatmapData.stats.totalEmployers}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Employers</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{heatmapData.stats.totalMatches}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Total Matches</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{heatmapData.stats.averageScore}%</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Average Score</div>
                    </div>
                </div>
            )}

            {/* Heatmap Matrix */}
            {heatmapData && heatmapData.type === 'matrix' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Candidate × Employer Match Matrix</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Click any cell to see detailed match breakdown</p>
                    </div>

                    <div className="overflow-auto max-h-96">
                        <table className="min-w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider sticky left-0 bg-gray-50 dark:bg-gray-700 z-10">
                                        Candidates
                                    </th>
                                    {heatmapData.employers?.map((employer) => (
                                        <th key={employer.id} className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider min-w-24">
                                            <div className="transform whitespace-nowrap">
                                                {employer.name.length > 15 ? employer.name.substring(0, 15) + '...' : employer.name}
                                            </div>
                                            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{employer.trade}</div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {heatmapData.matrix?.map((row, rowIndex) => (
                                    <tr key={rowIndex}>
                                        <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white sticky left-0 bg-white dark:bg-gray-800 z-10 border-r border-gray-200 dark:border-gray-700">
                                            <div>{heatmapData.candidates?.[rowIndex]?.name}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{heatmapData.candidates?.[rowIndex]?.trade}</div>
                                        </td>
                                        {row.map((cell, cellIndex) => (
                                            <td key={cellIndex} className="px-1 py-1">
                                                <div
                                                    className={`w-20 h-12 flex items-center justify-center rounded cursor-pointer transition-all hover:scale-105 ${getScoreColor(cell.score)} ${getScoreTextColor(cell.score)}`}
                                                    onClick={() => cell.score && handleCellClick(cell)}
                                                    title={cell.score ? `${cell.score.toFixed(1)}% match` : 'No match data'}
                                                >
                                                    {cell.score ? cell.score.toFixed(0) : '-'}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Pivot Table View */}
            {heatmapData && heatmapData.type === 'pivot' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Pivot Table: Matches by Trade & Industry</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Aggregated match statistics grouped by trade and industry</p>
                    </div>

                    <div className="overflow-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Trade</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Industry</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Jobs</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Matches</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Avg Score</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {heatmapData.data && heatmapData.data.length > 0 ? (
                                    heatmapData.data.map((row: any, index: number) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{row.trade}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{row.industry}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900 dark:text-white">{row.jobCount}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900 dark:text-white">{row.totalMatches}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.averageScore >= 80 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : row.averageScore >= 60 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                                                    {row.averageScore}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                            No data available for pivot table view
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Summary Stats View */}
            {heatmapData && heatmapData.type === 'summary' && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Summary Statistics</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">High-level market overview by trade, industry, and location</p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-full">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                                </svg>
                                Click cards for details
                            </div>
                        </div>

                        {/* By Trade */}
                        {heatmapData.byTrade && heatmapData.byTrade.length > 0 && (
                            <div className="mb-6">
                                <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">By Trade</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {heatmapData.byTrade.map((stat: any) => (
                                        <div
                                            key={stat.name}
                                            onClick={() => setSelectedStat({ type: 'trade', name: stat.name, data: stat })}
                                            className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border-2 border-transparent hover:border-blue-500"
                                        >
                                            <div className="font-medium text-gray-900 dark:text-white flex items-center justify-between">
                                                {stat.name}
                                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                </svg>
                                            </div>
                                            <div className="mt-2 space-y-1">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Jobs:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{stat.jobs}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Matches:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{stat.matches}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Avg Score:</span>
                                                    <span className={`font-medium ${stat.avgScore >= 80 ? 'text-green-600 dark:text-green-400' : stat.avgScore >= 60 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                                                        {stat.avgScore}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* By Industry */}
                        {heatmapData.byIndustry && heatmapData.byIndustry.length > 0 && (
                            <div className="mb-6">
                                <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">By Industry</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {heatmapData.byIndustry.map((stat: any) => (
                                        <div
                                            key={stat.name}
                                            onClick={() => setSelectedStat({ type: 'industry', name: stat.name, data: stat })}
                                            className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border-2 border-transparent hover:border-blue-500"
                                        >
                                            <div className="font-medium text-gray-900 dark:text-white flex items-center justify-between">
                                                {stat.name}
                                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                </svg>
                                            </div>
                                            <div className="mt-2 space-y-1">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Jobs:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{stat.jobs}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Matches:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{stat.matches}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Avg Score:</span>
                                                    <span className={`font-medium ${stat.avgScore >= 80 ? 'text-green-600 dark:text-green-400' : stat.avgScore >= 60 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                                                        {stat.avgScore}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* By Location */}
                        {heatmapData.byLocation && heatmapData.byLocation.length > 0 && (
                            <div>
                                <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">By Location</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {heatmapData.byLocation.map((stat: any) => (
                                        <div
                                            key={stat.name}
                                            onClick={() => setSelectedStat({ type: 'location', name: stat.name, data: stat })}
                                            className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border-2 border-transparent hover:border-blue-500"
                                        >
                                            <div className="font-medium text-gray-900 dark:text-white flex items-center justify-between">
                                                {stat.name}
                                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                </svg>
                                            </div>
                                            <div className="mt-2 space-y-1">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Jobs:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{stat.jobs}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Matches:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{stat.matches}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600 dark:text-gray-400">Avg Score:</span>
                                                    <span className={`font-medium ${stat.avgScore >= 80 ? 'text-green-600 dark:text-green-400' : stat.avgScore >= 60 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                                                        {stat.avgScore}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(!heatmapData.byTrade || heatmapData.byTrade.length === 0) &&
                            (!heatmapData.byIndustry || heatmapData.byIndustry.length === 0) &&
                            (!heatmapData.byLocation || heatmapData.byLocation.length === 0) && (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    No data available for summary statistics
                                </div>
                            )}
                    </div>
                </div>
            )}

            {/* Match Details Modal */}
            {selectedCell && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white dark:bg-gray-800 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Match Details</h3>
                            <button
                                onClick={closeModal}
                                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Match Overview */}
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h4 className="font-medium text-gray-900 dark:text-white">Candidate</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-300">{selectedCell.candidate.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{selectedCell.candidate.trade} • {selectedCell.candidate.location}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900 dark:text-white">Employer</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-300">{selectedCell.employer.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{selectedCell.employer.jobTitle} • {selectedCell.employer.location}</p>
                                    </div>
                                </div>
                                <div className="mt-4 text-center">
                                    <div className={`inline-flex items-center px-4 py-2 rounded-full text-lg font-bold ${getScoreColor(selectedCell.score)} ${getScoreTextColor(selectedCell.score)}`}>
                                        Overall Match: {selectedCell.score?.toFixed(1)}%
                                    </div>
                                </div>
                            </div>

                            {/* Score Breakdown */}
                            {selectedCell.matchDetails && (
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white mb-3">Score Breakdown</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Motivation Alignment:</span>
                                                <span className="text-sm font-medium dark:text-white">{selectedCell.matchDetails.motivationAlignment.toFixed(1)}%</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Wage Alignment:</span>
                                                <span className="text-sm font-medium dark:text-white">{selectedCell.matchDetails.wageAlignment.toFixed(1)}%</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Commute Compatibility:</span>
                                                <span className="text-sm font-medium dark:text-white">{selectedCell.matchDetails.commuteCompatibility.toFixed(1)}%</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Shift Compatibility:</span>
                                                <span className="text-sm font-medium dark:text-white">{selectedCell.matchDetails.shiftCompatibility.toFixed(1)}%</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Certifications Bonus:</span>
                                                <span className="text-sm font-medium dark:text-white">{selectedCell.matchDetails.certificationsBonus.toFixed(1)}%</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Urgency Bonus:</span>
                                                <span className="text-sm font-medium dark:text-white">{selectedCell.matchDetails.urgencyBonus.toFixed(1)}%</span>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedCell.matchDetails.distanceMiles && (
                                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Distance:</span>
                                                <span className={`text-sm font-medium ${selectedCell.matchDetails.commuteOverLimit ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                                                    {selectedCell.matchDetails.distanceMiles.toFixed(1)} miles
                                                    {selectedCell.matchDetails.commuteOverLimit && ' (Over limit)'}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Strengths and Gaps */}
                            {selectedCell.matchDetails && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <h4 className="font-medium text-green-800 dark:text-green-300 mb-2">Strengths</h4>
                                        <ul className="text-sm text-green-700 dark:text-green-400 space-y-1">
                                            {selectedCell.matchDetails.strengths.map((strength, index) => (
                                                <li key={index} className="flex items-start">
                                                    <span className="text-green-500 mr-2">•</span>
                                                    {strength}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-red-800 dark:text-red-300 mb-2">Areas for Improvement</h4>
                                        <ul className="text-sm text-red-700 dark:text-red-400 space-y-1">
                                            {selectedCell.matchDetails.gaps.map((gap, index) => (
                                                <li key={index} className="flex items-start">
                                                    <span className="text-red-500 mr-2">•</span>
                                                    {gap}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Detailed Stats Modal */}
            {selectedStat && (
                <DetailedStatsModal
                    type={selectedStat.type}
                    name={selectedStat.name}
                    data={selectedStat.data}
                    onClose={() => setSelectedStat(null)}
                />
            )}
        </div>
    );
}

// Detailed Stats Modal Component
interface DetailedStatsModalProps {
    type: 'trade' | 'industry' | 'location';
    name: string;
    data: any;
    onClose: () => void;
}

function DetailedStatsModal({ type, name, data, onClose }: DetailedStatsModalProps) {
    const [detailedData, setDetailedData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'matches' | 'jobs'>('overview');

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                const response = await fetch(`/api/heatmap-details?type=${type}&value=${encodeURIComponent(name)}`);
                if (response.ok) {
                    const data = await response.json();
                    setDetailedData(data);
                } else {
                    console.error('Failed to fetch detailed data');
                }
            } catch (error) {
                console.error('Error fetching detailed data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [type, name]);

    const getTypeLabel = () => {
        switch (type) {
            case 'trade': return 'Trade';
            case 'industry': return 'Industry';
            case 'location': return 'Location';
            default: return type;
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" onClick={onClose}>
            <div
                className="relative top-10 mx-auto p-6 border w-11/12 max-w-5xl shadow-lg rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 mb-10"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {getTypeLabel()} Details
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                    </div>
                ) : detailedData ? (
                    <>
                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                    {detailedData.statistics.totalJobs}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Total Jobs</div>
                            </div>
                            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                    {detailedData.statistics.totalMatches}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Total Matches</div>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                    {detailedData.statistics.avgScore}%
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Avg Score</div>
                            </div>
                            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                    {detailedData.statistics.scoreDistribution.excellent}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">90%+ Matches</div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                            <div className="flex space-x-6">
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'overview'
                                            ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                        }`}
                                >
                                    Overview
                                </button>
                                <button
                                    onClick={() => setActiveTab('matches')}
                                    className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'matches'
                                            ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                        }`}
                                >
                                    Top Matches ({detailedData.topMatches.length})
                                </button>
                                <button
                                    onClick={() => setActiveTab('jobs')}
                                    className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'jobs'
                                            ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                        }`}
                                >
                                    All Jobs ({detailedData.jobs.length})
                                </button>
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div className="max-h-96 overflow-y-auto">
                            {/* Overview Tab */}
                            {activeTab === 'overview' && (
                                <div className="space-y-6">
                                    {/* Score Distribution */}
                                    <div>
                                        <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                                            Score Distribution
                                        </h4>
                                        <div className="space-y-3">
                                            <div className="flex items-center">
                                                <div className="w-32 text-sm text-gray-600 dark:text-gray-400">
                                                    Excellent (90%+)
                                                </div>
                                                <div className="flex-1 h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-green-500 flex items-center justify-end px-2"
                                                        style={{
                                                            width: `${(detailedData.statistics.scoreDistribution.excellent / detailedData.statistics.totalMatches * 100) || 0}%`
                                                        }}
                                                    >
                                                        <span className="text-xs text-white font-medium">
                                                            {detailedData.statistics.scoreDistribution.excellent}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center">
                                                <div className="w-32 text-sm text-gray-600 dark:text-gray-400">
                                                    Good (80-89%)
                                                </div>
                                                <div className="flex-1 h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-blue-500 flex items-center justify-end px-2"
                                                        style={{
                                                            width: `${(detailedData.statistics.scoreDistribution.good / detailedData.statistics.totalMatches * 100) || 0}%`
                                                        }}
                                                    >
                                                        <span className="text-xs text-white font-medium">
                                                            {detailedData.statistics.scoreDistribution.good}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center">
                                                <div className="w-32 text-sm text-gray-600 dark:text-gray-400">
                                                    Fair (60-79%)
                                                </div>
                                                <div className="flex-1 h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-yellow-500 flex items-center justify-end px-2"
                                                        style={{
                                                            width: `${(detailedData.statistics.scoreDistribution.fair / detailedData.statistics.totalMatches * 100) || 0}%`
                                                        }}
                                                    >
                                                        <span className="text-xs text-white font-medium">
                                                            {detailedData.statistics.scoreDistribution.fair}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center">
                                                <div className="w-32 text-sm text-gray-600 dark:text-gray-400">
                                                    Poor (&lt;60%)
                                                </div>
                                                <div className="flex-1 h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-red-500 flex items-center justify-end px-2"
                                                        style={{
                                                            width: `${(detailedData.statistics.scoreDistribution.poor / detailedData.statistics.totalMatches * 100) || 0}%`
                                                        }}
                                                    >
                                                        <span className="text-xs text-white font-medium">
                                                            {detailedData.statistics.scoreDistribution.poor}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Summary Stats */}
                                    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                                        <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                                            Summary
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="text-gray-600 dark:text-gray-400">Total Jobs:</span>
                                                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                                                    {detailedData.statistics.totalJobs}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600 dark:text-gray-400">Total Matches:</span>
                                                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                                                    {detailedData.statistics.totalMatches}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600 dark:text-gray-400">Average Score:</span>
                                                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                                                    {detailedData.statistics.avgScore}%
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600 dark:text-gray-400">Match Rate:</span>
                                                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                                                    {detailedData.statistics.totalJobs > 0
                                                        ? (detailedData.statistics.totalMatches / detailedData.statistics.totalJobs).toFixed(1)
                                                        : 0
                                                    } matches/job
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Matches Tab */}
                            {activeTab === 'matches' && (
                                <div className="space-y-3">
                                    {detailedData.topMatches.length === 0 ? (
                                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                            No matches found
                                        </div>
                                    ) : (
                                        detailedData.topMatches.map((match: any, index: number) => (
                                            <div
                                                key={match.matchId}
                                                className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600/50 transition-colors"
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <span className="text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded">
                                                                #{index + 1}
                                                            </span>
                                                            <h5 className="font-medium text-gray-900 dark:text-white">
                                                                {match.candidate.name}
                                                            </h5>
                                                            <span className={`text-lg font-bold ${match.score >= 90 ? 'text-green-600 dark:text-green-400' :
                                                                    match.score >= 80 ? 'text-blue-600 dark:text-blue-400' :
                                                                        match.score >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                                                                            'text-red-600 dark:text-red-400'
                                                                }`}>
                                                                {match.score}%
                                                            </span>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                                            <div>
                                                                <span className="text-gray-600 dark:text-gray-400">Trade:</span>
                                                                <span className="ml-2 text-gray-900 dark:text-white">
                                                                    {match.candidate.trade || 'N/A'}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-600 dark:text-gray-400">Experience:</span>
                                                                <span className="ml-2 text-gray-900 dark:text-white">
                                                                    {match.candidate.experience || 0} years
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-600 dark:text-gray-400">Location:</span>
                                                                <span className="ml-2 text-gray-900 dark:text-white">
                                                                    {match.candidate.location || 'N/A'}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-600 dark:text-gray-400">Job:</span>
                                                                <span className="ml-2 text-gray-900 dark:text-white">
                                                                    {match.job.title}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                            Employer: {match.job.employer} • {match.job.location}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Jobs Tab */}
                            {activeTab === 'jobs' && (
                                <div className="space-y-3">
                                    {detailedData.jobs.length === 0 ? (
                                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                            No jobs found
                                        </div>
                                    ) : (
                                        detailedData.jobs.map((job: any) => (
                                            <div
                                                key={job.id}
                                                className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600/50 transition-colors"
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <h5 className="font-medium text-gray-900 dark:text-white">
                                                        {job.title}
                                                    </h5>
                                                    <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-2 py-1 rounded">
                                                        {job.applicationsCount} applications
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4 text-sm">
                                                    <div>
                                                        <span className="text-gray-600 dark:text-gray-400">Trade:</span>
                                                        <span className="ml-2 text-gray-900 dark:text-white">
                                                            {job.trade || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-600 dark:text-gray-400">Industry:</span>
                                                        <span className="ml-2 text-gray-900 dark:text-white">
                                                            {job.industry || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-600 dark:text-gray-400">Location:</span>
                                                        <span className="ml-2 text-gray-900 dark:text-white">
                                                            {job.location || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-600 dark:text-gray-400">Experience:</span>
                                                        <span className="ml-2 text-gray-900 dark:text-white">
                                                            {job.experienceRequired || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                                    <span>Employer: {job.employer}</span>
                                                    {job.salary && <span>Salary: {job.salary}</span>}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        Failed to load detailed data
                    </div>
                )}
            </div>
        </div>
    );
}
