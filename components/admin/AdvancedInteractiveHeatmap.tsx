'use client';

import { useState, useEffect, useMemo } from 'react';
import { notification } from 'antd';

interface HeatmapCell {
    candidateId: string;
    candidateName: string;
    jobId: string;
    jobTitle: string;
    employerName: string;
    matchScore: number;
    trade: string;
    industry: string;
    location: string;
    salaryRange: string;
    urgency: string;
    details: {
        motivationAlignment: number;
        wageAlignment: number;
        commuteCompatibility: number;
        shiftCompatibility: number;
        certificationsBonus: number;
        urgencyBonus: number;
    };
}

interface FilterState {
    trades: string[];
    industries: string[];
    locations: string[];
    scoreRange: [number, number];
    salaryRange: [number, number];
    urgencyLevels: string[];
}

export default function AdvancedInteractiveHeatmap() {
    const [heatmapData, setHeatmapData] = useState<HeatmapCell[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'matrix' | 'pivot' | 'summary'>('matrix');
    const [filters, setFilters] = useState<FilterState>({
        trades: [],
        industries: [],
        locations: [],
        scoreRange: [0, 100],
        salaryRange: [30000, 150000],
        urgencyLevels: []
    });
    const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);
    const [availableFilters, setAvailableFilters] = useState({
        trades: [] as string[],
        industries: [] as string[],
        locations: [] as string[],
        urgencyLevels: [] as string[]
    });

    useEffect(() => {
        fetchHeatmapData();
    }, []);

    const fetchHeatmapData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/matching/heatmap-advanced');
            if (response.ok) {
                const data = await response.json();
                setHeatmapData(data.heatmapData || []);

                // Extract available filter options
                const trades = Array.from(new Set(data.heatmapData.map((cell: HeatmapCell) => cell.trade)));
                const industries = Array.from(new Set(data.heatmapData.map((cell: HeatmapCell) => cell.industry)));
                const locations = Array.from(new Set(data.heatmapData.map((cell: HeatmapCell) => cell.location)));
                const urgencyLevels = Array.from(new Set(data.heatmapData.map((cell: HeatmapCell) => cell.urgency)));

                setAvailableFilters({
                    trades: trades.filter(Boolean) as string[],
                    industries: industries.filter(Boolean) as string[],
                    locations: locations.filter(Boolean) as string[],
                    urgencyLevels: urgencyLevels.filter(Boolean) as string[]
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to fetch heatmap data'
            });
        } finally {
            setLoading(false);
        }
    };

    // Filter and process data
    const filteredData = useMemo(() => {
        return heatmapData.filter(cell => {
            if (filters.trades.length > 0 && !filters.trades.includes(cell.trade)) return false;
            if (filters.industries.length > 0 && !filters.industries.includes(cell.industry)) return false;
            if (filters.locations.length > 0 && !filters.locations.includes(cell.location)) return false;
            if (filters.urgencyLevels.length > 0 && !filters.urgencyLevels.includes(cell.urgency)) return false;
            if (cell.matchScore < filters.scoreRange[0] || cell.matchScore > filters.scoreRange[1]) return false;

            return true;
        });
    }, [heatmapData, filters]);

    // Generate pivot table data
    const pivotData = useMemo(() => {
        const pivot: Record<string, Record<string, number[]>> = {};

        filteredData.forEach(cell => {
            const rowKey = cell.trade;
            const colKey = cell.industry;

            if (!pivot[rowKey]) pivot[rowKey] = {};
            if (!pivot[rowKey][colKey]) pivot[rowKey][colKey] = [];

            pivot[rowKey][colKey].push(cell.matchScore);
        });

        // Calculate averages
        const pivotAverages: Record<string, Record<string, number>> = {};
        Object.keys(pivot).forEach(rowKey => {
            pivotAverages[rowKey] = {};
            Object.keys(pivot[rowKey]).forEach(colKey => {
                const scores = pivot[rowKey][colKey];
                pivotAverages[rowKey][colKey] = scores.length > 0
                    ? scores.reduce((sum, score) => sum + score, 0) / scores.length
                    : 0;
            });
        });

        return pivotAverages;
    }, [filteredData]);

    // Generate summary statistics
    const summaryStats = useMemo(() => {
        const stats = {
            totalMatches: filteredData.length,
            avgScore: filteredData.length > 0
                ? filteredData.reduce((sum, cell) => sum + cell.matchScore, 0) / filteredData.length
                : 0,
            highQualityMatches: filteredData.filter(cell => cell.matchScore >= 80).length,
            byTrade: {} as Record<string, { count: number; avgScore: number }>,
            byIndustry: {} as Record<string, { count: number; avgScore: number }>,
            scoreDistribution: {
                '90-100': 0,
                '80-89': 0,
                '70-79': 0,
                '60-69': 0,
                '50-59': 0,
                '<50': 0
            }
        };

        // Calculate trade stats
        filteredData.forEach(cell => {
            // By trade
            if (!stats.byTrade[cell.trade]) {
                stats.byTrade[cell.trade] = { count: 0, avgScore: 0 };
            }
            stats.byTrade[cell.trade].count++;

            // By industry
            if (!stats.byIndustry[cell.industry]) {
                stats.byIndustry[cell.industry] = { count: 0, avgScore: 0 };
            }
            stats.byIndustry[cell.industry].count++;

            // Score distribution
            if (cell.matchScore >= 90) stats.scoreDistribution['90-100']++;
            else if (cell.matchScore >= 80) stats.scoreDistribution['80-89']++;
            else if (cell.matchScore >= 70) stats.scoreDistribution['70-79']++;
            else if (cell.matchScore >= 60) stats.scoreDistribution['60-69']++;
            else if (cell.matchScore >= 50) stats.scoreDistribution['50-59']++;
            else stats.scoreDistribution['<50']++;
        });

        // Calculate averages
        Object.keys(stats.byTrade).forEach(trade => {
            const tradeData = filteredData.filter(cell => cell.trade === trade);
            stats.byTrade[trade].avgScore = tradeData.reduce((sum, cell) => sum + cell.matchScore, 0) / tradeData.length;
        });

        Object.keys(stats.byIndustry).forEach(industry => {
            const industryData = filteredData.filter(cell => cell.industry === industry);
            stats.byIndustry[industry].avgScore = industryData.reduce((sum, cell) => sum + cell.matchScore, 0) / industryData.length;
        });

        return stats;
    }, [filteredData]);

    const exportToExcel = async () => {
        try {
            const response = await fetch('/api/admin/export-heatmap-excel', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    data: filteredData,
                    viewMode,
                    filters,
                    pivotData: viewMode === 'pivot' ? pivotData : null,
                    summaryStats: viewMode === 'summary' ? summaryStats : null
                })
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `hireblue_heatmap_${viewMode}_${new Date().toISOString().split('T')[0]}.xlsx`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                notification.success({
                    message: 'Success',
                    description: 'Heatmap exported to Excel successfully'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to export heatmap to Excel'
            });
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 90) return 'bg-green-500';
        if (score >= 80) return 'bg-green-400';
        if (score >= 70) return 'bg-yellow-400';
        if (score >= 60) return 'bg-orange-400';
        if (score >= 50) return 'bg-orange-500';
        return 'bg-red-500';
    };

    if (loading) {
        return (
            <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
                <div className="flex items-center justify-center h-64">
                    <div className="text-lg">Loading advanced heatmap...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Advanced Interactive Heatmap</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Interactive market analysis with pivot slicers and drill-down capabilities
                </p>
            </div>

            {/* Controls */}
            <div className="mb-6 space-y-4">
                {/* View Mode Selector */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode('matrix')}
                        className={`px-4 py-2 rounded-lg ${viewMode === 'matrix'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                    >
                        Matrix View
                    </button>
                    <button
                        onClick={() => setViewMode('pivot')}
                        className={`px-4 py-2 rounded-lg ${viewMode === 'pivot'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                    >
                        Pivot Table
                    </button>
                    <button
                        onClick={() => setViewMode('summary')}
                        className={`px-4 py-2 rounded-lg ${viewMode === 'summary'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                    >
                        Summary Stats
                    </button>
                    <button
                        onClick={exportToExcel}
                        className="ml-auto bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                    >
                        Export to Excel
                    </button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                        <label className="block text-sm font-medium mb-2">Trades</label>
                        <select
                            multiple
                            value={filters.trades}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                trades: Array.from(e.target.selectedOptions, option => option.value)
                            }))}
                            className="w-full h-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                        >
                            {availableFilters.trades.map(trade => (
                                <option key={trade} value={trade}>{trade}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Industries</label>
                        <select
                            multiple
                            value={filters.industries}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                industries: Array.from(e.target.selectedOptions, option => option.value)
                            }))}
                            className="w-full h-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                        >
                            {availableFilters.industries.map(industry => (
                                <option key={industry} value={industry}>{industry}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Score Range: {filters.scoreRange[0]}-{filters.scoreRange[1]}%</label>
                        <div className="space-y-2">
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={filters.scoreRange[0]}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    scoreRange: [parseInt(e.target.value), prev.scoreRange[1]]
                                }))}
                                className="w-full"
                            />
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={filters.scoreRange[1]}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    scoreRange: [prev.scoreRange[0], parseInt(e.target.value)]
                                }))}
                                className="w-full"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Urgency</label>
                        <select
                            multiple
                            value={filters.urgencyLevels}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                urgencyLevels: Array.from(e.target.selectedOptions, option => option.value)
                            }))}
                            className="w-full h-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                        >
                            {availableFilters.urgencyLevels.map(urgency => (
                                <option key={urgency} value={urgency}>{urgency}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="text-sm text-gray-600 dark:text-gray-400">
                    Showing {filteredData.length} matches out of {heatmapData.length} total
                </div>
            </div>

            {/* Content */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                {viewMode === 'matrix' && (
                    <MatrixView
                        data={filteredData}
                        onCellClick={setSelectedCell}
                        getScoreColor={getScoreColor}
                    />
                )}

                {viewMode === 'pivot' && (
                    <PivotTableView
                        data={pivotData}
                        getScoreColor={getScoreColor}
                    />
                )}

                {viewMode === 'summary' && (
                    <SummaryStatsView stats={summaryStats} />
                )}
            </div>

            {/* Cell Detail Modal */}
            {selectedCell && (
                <CellDetailModal
                    cell={selectedCell}
                    onClose={() => setSelectedCell(null)}
                />
            )}
        </div>
    );
}

function MatrixView({
    data,
    onCellClick,
    getScoreColor
}: {
    data: HeatmapCell[];
    onCellClick: (cell: HeatmapCell) => void;
    getScoreColor: (score: number) => string;
}) {
    const candidates = Array.from(new Set(data.map(cell => cell.candidateName))).slice(0, 20);
    const jobs = Array.from(new Set(data.map(cell => `${cell.jobTitle} (${cell.employerName})`))).slice(0, 15);

    return (
        <div className="overflow-auto">
            <table className="min-w-full">
                <thead>
                    <tr>
                        <th className="sticky left-0 bg-gray-50 dark:bg-gray-700 px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Candidates
                        </th>
                        {jobs.map(job => (
                            <th key={job} className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider min-w-[80px]">
                                <div className="transform -rotate-45 origin-left whitespace-nowrap">
                                    {job.length > 20 ? job.substring(0, 20) + '...' : job}
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {candidates.map(candidateName => (
                        <tr key={candidateName}>
                            <td className="sticky left-0 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-600">
                                {candidateName}
                            </td>
                            {jobs.map(job => {
                                const cell = data.find(c =>
                                    c.candidateName === candidateName &&
                                    `${c.jobTitle} (${c.employerName})` === job
                                );
                                return (
                                    <td key={job} className="px-2 py-2 text-center">
                                        {cell ? (
                                            <div
                                                onClick={() => onCellClick(cell)}
                                                className={`w-12 h-8 ${getScoreColor(cell.matchScore)} rounded cursor-pointer hover:opacity-80 flex items-center justify-center text-white text-xs font-medium`}
                                                title={`${cell.matchScore.toFixed(1)}%`}
                                            >
                                                {cell.matchScore.toFixed(0)}
                                            </div>
                                        ) : (
                                            <div className="w-12 h-8 bg-gray-100 dark:bg-gray-600 rounded"></div>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function PivotTableView({
    data,
    getScoreColor
}: {
    data: Record<string, Record<string, number>>;
    getScoreColor: (score: number) => string;
}) {
    const trades = Object.keys(data);
    const industries = Array.from(new Set(Object.values(data).flatMap(row => Object.keys(row))));

    return (
        <div className="overflow-auto">
            <table className="min-w-full">
                <thead>
                    <tr>
                        <th className="sticky left-0 bg-gray-50 dark:bg-gray-700 px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Trade \ Industry
                        </th>
                        {industries.map(industry => (
                            <th key={industry} className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                {industry}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {trades.map(trade => (
                        <tr key={trade}>
                            <td className="sticky left-0 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-600">
                                {trade}
                            </td>
                            {industries.map(industry => {
                                const score = data[trade]?.[industry] || 0;
                                return (
                                    <td key={industry} className="px-4 py-2 text-center">
                                        {score > 0 ? (
                                            <div className={`inline-block px-3 py-1 rounded-full text-white text-sm font-medium ${getScoreColor(score)}`}>
                                                {score.toFixed(1)}%
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">-</span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function SummaryStatsView({ stats }: { stats: any }) {
    return (
        <div className="space-y-6">
            {/* Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalMatches}</div>
                    <div className="text-sm text-blue-600 dark:text-blue-400">Total Matches</div>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.avgScore.toFixed(1)}%</div>
                    <div className="text-sm text-green-600 dark:text-green-400">Average Score</div>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.highQualityMatches}</div>
                    <div className="text-sm text-purple-600 dark:text-purple-400">High Quality (80%+)</div>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {((stats.highQualityMatches / stats.totalMatches) * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-orange-600 dark:text-orange-400">Quality Rate</div>
                </div>
            </div>

            {/* Score Distribution */}
            <div>
                <h3 className="text-lg font-semibold mb-4">Score Distribution</h3>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                    {Object.entries(stats.scoreDistribution).map(([range, count]) => (
                        <div key={range} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg text-center">
                            <div className="text-lg font-bold text-gray-900 dark:text-white">{count as number}</div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">{range}%</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* By Trade */}
            <div>
                <h3 className="text-lg font-semibold mb-4">Performance by Trade</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-gray-700">
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Trade</th>
                                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Matches</th>
                                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Avg Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(stats.byTrade).map(([trade, data]: [string, any]) => (
                                <tr key={trade}>
                                    <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white">{trade}</td>
                                    <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 text-right">{data.count}</td>
                                    <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 text-right">{data.avgScore.toFixed(1)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function CellDetailModal({
    cell,
    onClose
}: {
    cell: HeatmapCell;
    onClose: () => void;
}) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Match Details</h2>
                        <button
                            onClick={onClose}
                            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
                        >
                            Close
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Candidate</h3>
                                <p className="text-gray-600 dark:text-gray-300">{cell.candidateName}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Job</h3>
                                <p className="text-gray-600 dark:text-gray-300">{cell.jobTitle}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{cell.employerName}</p>
                            </div>
                        </div>

                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{cell.matchScore.toFixed(1)}%</div>
                                <div className="text-sm text-blue-600 dark:text-blue-400">Overall Match Score</div>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Score Breakdown</h3>
                            <div className="space-y-2">
                                {Object.entries(cell.details).map(([factor, score]) => (
                                    <div key={factor} className="flex justify-between items-center">
                                        <span className="text-gray-600 dark:text-gray-300 capitalize">
                                            {factor.replace(/([A-Z])/g, ' $1').trim()}
                                        </span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {(score as number).toFixed(1)}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">Trade:</span>
                                <span className="ml-2 text-gray-900 dark:text-white">{cell.trade}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">Industry:</span>
                                <span className="ml-2 text-gray-900 dark:text-white">{cell.industry}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">Location:</span>
                                <span className="ml-2 text-gray-900 dark:text-white">{cell.location}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">Urgency:</span>
                                <span className="ml-2 text-gray-900 dark:text-white">{cell.urgency}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
