'use client';

import { useState, useEffect } from 'react';
import { notification } from 'antd';

interface AnalyticsData {
    analysisType: string;
    generatedAt: string;
    data: any;
}

export default function AdvancedAnalyticsDashboard() {
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [analysisType, setAnalysisType] = useState('overview');
    const [filters, setFilters] = useState({
        trade: '',
        industry: '',
        location: '',
        dateRange: '30'
    });

    useEffect(() => {
        fetchAnalytics();
    }, [analysisType, filters]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                type: analysisType,
                ...filters
            });

            const response = await fetch(`/api/analytics/advanced?${params}`);
            if (response.ok) {
                const data = await response.json();
                setAnalyticsData(data);
            } else {
                notification.error({
                    message: 'Error',
                    description: 'Failed to fetch analytics data'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to fetch analytics data'
            });
        } finally {
            setLoading(false);
        }
    };

    const renderScoreDistribution = (data: any) => {
        if (!data.scoreDistribution) return null;

        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Score Distribution
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                            {data.scoreDistribution.qualityMetrics.excellentMatches}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Excellent (80-100%)</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                            {data.scoreDistribution.qualityMetrics.goodMatches}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Good (60-80%)</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">
                            {data.scoreDistribution.qualityMetrics.fairMatches}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Fair (40-60%)</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                            {data.scoreDistribution.qualityMetrics.poorMatches}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Poor (0-40%)</div>
                    </div>
                </div>

                <div className="space-y-2">
                    {data.scoreDistribution.scoreDistribution.map((bucket: any, index: number) => (
                        <div key={index} className="flex items-center">
                            <div className="w-20 text-sm text-gray-600 dark:text-gray-300">
                                {bucket.range}%
                            </div>
                            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4 mx-3">
                                <div
                                    className="bg-blue-600 h-4 rounded-full"
                                    style={{ width: `${bucket.percentage}%` }}
                                ></div>
                            </div>
                            <div className="w-16 text-sm text-gray-600 dark:text-gray-300 text-right">
                                {bucket.count}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderCandidateSummary = (data: any) => {
        if (!data.candidateInsights && !data.topPerformers) return null;

        const candidates = data.topPerformers || data.candidateInsights?.topPerformers || [];

        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Top Performing Candidates
                </h3>

                <div className="space-y-4">
                    {candidates.slice(0, 10).map((candidate: any, index: number) => (
                        <div key={candidate.id || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">{candidate.name}</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    {candidate.trade} • {candidate.location}
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold text-blue-600">
                                    {candidate.averageScore?.toFixed(1) || candidate.bestScore?.toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {candidate.totalMatches} matches
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderEmployerSummary = (data: any) => {
        if (!data.employerInsights && !data.topEmployers) return null;

        const employers = data.topEmployers || data.employerInsights?.topEmployers || [];

        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Top Performing Employers
                </h3>

                <div className="space-y-4">
                    {employers.slice(0, 10).map((employer: any, index: number) => (
                        <div key={employer.id || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">{employer.companyName}</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    {employer.industry} • {employer.totalJobs} jobs
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold text-green-600">
                                    {employer.averageScore?.toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {employer.totalMatches} matches
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Advanced Analytics</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Detailed insights and performance analysis
                </p>
            </div>

            {/* Controls */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <select
                    value={analysisType}
                    onChange={(e) => setAnalysisType(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                    <option value="overview">Overview</option>
                    <option value="score-distribution">Score Distribution</option>
                    <option value="candidate-summary">Candidate Summary</option>
                    <option value="employer-summary">Employer Summary</option>
                    <option value="trade-summary">Trade Summary</option>
                    <option value="market-trends">Market Trends</option>
                </select>

                <input
                    type="text"
                    placeholder="Trade (e.g., Electrician)"
                    value={filters.trade}
                    onChange={(e) => setFilters(prev => ({ ...prev, trade: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />

                <input
                    type="text"
                    placeholder="Industry (e.g., Construction)"
                    value={filters.industry}
                    onChange={(e) => setFilters(prev => ({ ...prev, industry: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />

                <input
                    type="text"
                    placeholder="Location (e.g., Houston)"
                    value={filters.location}
                    onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />

                <select
                    value={filters.dateRange}
                    onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                    <option value="7">Last 7 days</option>
                    <option value="30">Last 30 days</option>
                    <option value="90">Last 90 days</option>
                    <option value="365">Last year</option>
                </select>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center p-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600 dark:text-gray-300">Loading analytics...</span>
                </div>
            ) : analyticsData ? (
                <div className="space-y-6">
                    {/* Overview */}
                    {analysisType === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {renderScoreDistribution(analyticsData.data)}
                            {renderCandidateSummary(analyticsData.data)}
                        </div>
                    )}

                    {/* Score Distribution */}
                    {analysisType === 'score-distribution' && renderScoreDistribution(analyticsData.data)}

                    {/* Candidate Summary */}
                    {analysisType === 'candidate-summary' && renderCandidateSummary(analyticsData.data)}

                    {/* Employer Summary */}
                    {analysisType === 'employer-summary' && renderEmployerSummary(analyticsData.data)}

                    {/* Trade Summary */}
                    {analysisType === 'trade-summary' && analyticsData.data.tradeSummaries && (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Trade Performance Summary
                            </h3>

                            <div className="space-y-4">
                                {analyticsData.data.tradeSummaries.map((trade: any, index: number) => (
                                    <div key={trade.trade || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-white">{trade.trade}</h4>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                {trade.candidateCount} candidates • {trade.jobCount} jobs
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-lg font-bold text-blue-600">
                                                {trade.averageScore.toFixed(1)}%
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                Ratio: {trade.supplyDemandRatio.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Generation Info */}
                    <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        Generated at {new Date(analyticsData.generatedAt).toLocaleString()}
                    </div>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <p>No analytics data available</p>
                    <p className="text-sm mt-1">Try adjusting your filters or date range</p>
                </div>
            )}
        </div>
    );
}
