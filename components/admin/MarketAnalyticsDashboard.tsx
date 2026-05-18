'use client';

import { useEffect, useState } from 'react';
import { notification } from 'antd';

interface MarketAnalyticsData {
    tradePivot: Record<string, Record<string, number>>;
    summary: {
        totalDataPoints: number;
        averageScore: number;
        topTrade: { trade: string; score: number };
        topIndustry: { industry: string; score: number };
        competitiveMarkets: Array<{ trade: string; industry: string; score: number }>;
    };
    trends: {
        supplyDemand: Array<{ trade: string; ratio: number; status: string }>;
        salaryBenchmarks: Array<{ trade: string; industry: string; min: number; max: number; median: number }>;
    };
}

interface MarketAnalyticsProps {
    viewMode?: 'pivot' | 'summary' | 'trends';
}

export default function MarketAnalyticsDashboard({ viewMode = 'pivot' }: MarketAnalyticsProps) {
    const [data, setData] = useState<MarketAnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedTrade, setSelectedTrade] = useState<string>('');
    const [selectedIndustry, setSelectedIndustry] = useState<string>('');

    useEffect(() => {
        fetchAnalyticsData();
    }, [selectedTrade, selectedIndustry]);

    const fetchAnalyticsData = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (selectedTrade) params.append('trade', selectedTrade);
            if (selectedIndustry) params.append('industry', selectedIndustry);
            params.append('view', 'analytics');

            const response = await fetch(`/api/market-analytics?${params}`);
            if (!response.ok) throw new Error('Failed to fetch analytics data');

            const analyticsData = await response.json();
            setData(analyticsData);
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to fetch market analytics data'
            });
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score: number): string => {
        if (score >= 80) return 'bg-green-500 text-white';
        if (score >= 70) return 'bg-green-400 text-white';
        if (score >= 60) return 'bg-yellow-400 text-black';
        if (score >= 50) return 'bg-orange-400 text-white';
        return 'bg-red-400 text-white';
    };

    const getSupplyDemandColor = (ratio: number): string => {
        if (ratio > 1.5) return 'text-red-600 dark:text-red-400';
        if (ratio > 1.0) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-green-600 dark:text-green-400';
    };

    const getSupplyDemandStatus = (ratio: number): string => {
        if (ratio > 1.5) return 'High Demand';
        if (ratio > 1.0) return 'Moderate Demand';
        return 'Candidate Surplus';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8 bg-white dark:bg-gray-900">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-900 dark:text-white">Loading market analytics...</span>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
                <div className="text-center">
                    <h2 className="text-xl font-bold mb-4">No Market Data Available</h2>
                    <p className="text-gray-600 dark:text-gray-300">
                        Market analytics data needs to be populated from real match scores.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Market Analytics Dashboard</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Strategic market insights based on aggregated match data
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-blue-600">{data.summary.totalDataPoints}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Market Segments</div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-green-600">{data.summary.averageScore.toFixed(1)}%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Average Match Score</div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="text-lg font-bold text-purple-600">{data.summary.topTrade.trade}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Top Performing Trade</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{data.summary.topTrade.score.toFixed(1)}% avg</div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="text-lg font-bold text-orange-600">{data.summary.topIndustry.industry}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Top Industry</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{data.summary.topIndustry.score.toFixed(1)}% avg</div>
                </div>
            </div>

            {/* View Mode Tabs */}
            <div className="mb-6">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8">
                        {[
                            { key: 'pivot', label: 'Trade × Industry Pivot' },
                            { key: 'summary', label: 'Market Summary' },
                            { key: 'trends', label: 'Supply & Demand' }
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setSelectedTrade('')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${viewMode === tab.key
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Pivot Table View */}
            {viewMode === 'pivot' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Trade × Industry Performance Matrix
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Average match scores by trade and industry combination
                        </p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                                        Trade
                                    </th>
                                    {Object.keys(Object.values(data.tradePivot)[0] || {}).map((industry) => (
                                        <th key={industry} className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                                            {industry}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                                {Object.entries(data.tradePivot).map(([trade, industries]) => (
                                    <tr key={trade} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                            {trade}
                                        </td>
                                        {Object.entries(industries).map(([industry, score]) => (
                                            <td key={industry} className="px-4 py-4 text-center">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded ${getScoreColor(score)}`}>
                                                    {score.toFixed(1)}%
                                                </span>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Market Summary View */}
            {viewMode === 'summary' && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Most Competitive Markets
                        </h3>
                        <div className="space-y-3">
                            {data.summary.competitiveMarkets.map((market, index) => (
                                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded">
                                    <div>
                                        <span className="font-medium text-gray-900 dark:text-white">{market.trade}</span>
                                        <span className="text-gray-600 dark:text-gray-300"> in {market.industry}</span>
                                    </div>
                                    <span className={`px-2 py-1 text-sm font-semibold rounded ${getScoreColor(market.score)}`}>
                                        {market.score.toFixed(1)}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Supply & Demand Trends */}
            {viewMode === 'trends' && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Supply & Demand Analysis
                        </h3>
                        <div className="space-y-3">
                            {data.trends.supplyDemand.map((item, index) => (
                                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded">
                                    <div>
                                        <span className="font-medium text-gray-900 dark:text-white">{item.trade}</span>
                                        <span className={`ml-2 text-sm ${getSupplyDemandColor(item.ratio)}`}>
                                            {getSupplyDemandStatus(item.ratio)}
                                        </span>
                                    </div>
                                    <span className="text-sm text-gray-600 dark:text-gray-300">
                                        Ratio: {item.ratio.toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Salary Benchmarks
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Trade</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Industry</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Salary Range</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Median</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                                    {data.trends.salaryBenchmarks.map((benchmark, index) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                                {benchmark.trade}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                                                {benchmark.industry}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                                                ${benchmark.min.toLocaleString()} - ${benchmark.max.toLocaleString()}
                                            </td>
                                            <td className="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                                ${benchmark.median.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
