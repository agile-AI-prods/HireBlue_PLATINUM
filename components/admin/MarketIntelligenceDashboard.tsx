/**
 * Market Intelligence Dashboard
 * Advanced analytics and predictive insights UI
 */

'use client';

import { useState, useEffect } from 'react';
import { notification } from 'antd';

interface MarketIntelligenceReport {
    executiveSummary: {
        totalCandidates: number;
        totalJobs: number;
        totalMatches: number;
        averageMatchScore: number;
        marketHealthScore: number;
        topGrowthTrade: string;
        topDemandTrade: string;
        marketTightness: 'loose' | 'balanced' | 'tight';
        keyInsights: string[];
    };
    tradeAnalysis: Array<{
        trade: string;
        candidateCount: number;
        jobCount: number;
        averageMatchScore: number;
        demandSupplyRatio: number;
        averageSalary: number;
        salaryTrend: number;
        growthRate: number;
        competitionLevel: 'low' | 'medium' | 'high';
        marketMaturity: 'emerging' | 'growing' | 'mature' | 'declining';
        placementVelocity: number;
    }>;
    predictiveInsights: Array<{
        type: string;
        confidence: number;
        timeHorizon: string;
        prediction: string;
        impact: 'low' | 'medium' | 'high';
        factors: string[];
        recommendations: string[];
    }>;
    recommendations: Array<{
        priority: 'low' | 'medium' | 'high' | 'critical';
        category: string;
        title: string;
        description: string;
        expectedImpact: string;
        implementation: {
            effort: 'low' | 'medium' | 'high';
            timeframe: string;
            resources: string[];
        };
    }>;
    dataQuality: {
        completeness: number;
        accuracy: number;
        freshness: number;
        confidence: number;
    };
    generatedAt: string;
}

export default function MarketIntelligenceDashboard() {
    const [report, setReport] = useState<MarketIntelligenceReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'trades' | 'predictions' | 'recommendations'>('overview');
    const [filters, setFilters] = useState({
        trades: '',
        regions: '',
        includeForecasts: true,
        startDate: '',
        endDate: '',
    });

    useEffect(() => {
        fetchReport();
    }, []);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value.toString());
            });

            const response = await fetch(`/api/intelligence/market-report?${params}`);
            if (response.ok) {
                const data = await response.json();
                setReport(data.report);
            } else {
                throw new Error('Failed to fetch market intelligence report');
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: error instanceof Error ? error.message : 'Failed to load market intelligence',
            });
        } finally {
            setLoading(false);
        }
    };

    const getHealthScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600 dark:text-green-400';
        if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-red-600 dark:text-red-400';
    };

    const getCompetitionColor = (level: string) => {
        switch (level) {
            case 'high': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300';
            case 'medium': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300';
            case 'low': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300';
            default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'critical': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800';
            case 'high': return 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-800';
            case 'medium': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
            case 'low': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
            default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-600';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Generating market intelligence...</p>
                </div>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Data Available</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">Unable to generate market intelligence report</p>
                <button
                    onClick={fetchReport}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Market Intelligence</h1>
                        <p className="text-gray-600 dark:text-gray-300 mt-1">
                            Advanced analytics and predictive insights for strategic decision making
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            Generated: {new Date(report.generatedAt).toLocaleString()}
                        </div>
                        <button
                            onClick={fetchReport}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                            🔄 Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Data Quality Indicator */}
            <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">Data Quality:</div>
                        <div className="flex items-center gap-2">
                            <div className="text-sm font-medium">Completeness: {report.dataQuality.completeness}%</div>
                            <div className="text-sm font-medium">Accuracy: {report.dataQuality.accuracy}%</div>
                            <div className="text-sm font-medium">Freshness: {report.dataQuality.freshness}h</div>
                        </div>
                    </div>
                    <div className={`text-lg font-bold ${getHealthScoreColor(report.dataQuality.confidence)}`}>
                        {report.dataQuality.confidence}% Confidence
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="mb-6">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8">
                        {([
                            { key: 'overview', label: 'Executive Overview', icon: '📊' },
                            { key: 'trades', label: 'Trade Analysis', icon: '🔧' },
                            { key: 'predictions', label: 'Predictions', icon: '🔮' },
                            { key: 'recommendations', label: 'Recommendations', icon: '💡' },
                        ] as const).map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === tab.key
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300'
                                    }`}
                            >
                                <span>{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Market Health</p>
                                    <p className={`text-3xl font-bold ${getHealthScoreColor(report.executiveSummary.marketHealthScore)}`}>
                                        {report.executiveSummary.marketHealthScore}/100
                                    </p>
                                </div>
                                <div className="text-3xl">🎯</div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Matches</p>
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                        {report.executiveSummary.totalMatches.toLocaleString()}
                                    </p>
                                </div>
                                <div className="text-3xl">🤝</div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg Match Score</p>
                                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                                        {Math.round(report.executiveSummary.averageMatchScore)}%
                                    </p>
                                </div>
                                <div className="text-3xl">📈</div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Market Tightness</p>
                                    <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">
                                        {report.executiveSummary.marketTightness}
                                    </p>
                                </div>
                                <div className="text-3xl">
                                    {report.executiveSummary.marketTightness === 'tight' ? '🔥' :
                                        report.executiveSummary.marketTightness === 'balanced' ? '⚖️' : '❄️'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Key Insights */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold mb-4">Key Market Insights</h3>
                        <div className="space-y-3">
                            {report.executiveSummary.keyInsights.map((insight, index) => (
                                <div key={index} className="flex items-start gap-3">
                                    <div className="text-blue-500 mt-1">💡</div>
                                    <p className="text-gray-700 dark:text-gray-300">{insight}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Opportunities */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-semibold mb-4">🚀 Top Growth Trade</h3>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                                    {report.executiveSummary.topGrowthTrade}
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Fastest growing opportunity</p>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-semibold mb-4">🔥 Top Demand Trade</h3>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">
                                    {report.executiveSummary.topDemandTrade}
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Highest demand currently</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Trade Analysis Tab */}
            {activeTab === 'trades' && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold">Trade Performance Analysis</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Trade</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Supply/Demand</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Match Score</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Avg Salary</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Growth</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Competition</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Placement Speed</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {report.tradeAnalysis.map((trade) => (
                                        <tr key={trade.trade} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-medium text-gray-900 dark:text-white">{trade.trade}</div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    {trade.candidateCount} candidates, {trade.jobCount} jobs
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {trade.demandSupplyRatio.toFixed(2)}:1
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    {trade.demandSupplyRatio > 1.5 ? 'High demand' :
                                                        trade.demandSupplyRatio > 0.8 ? 'Balanced' : 'Low demand'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {Math.round(trade.averageMatchScore)}%
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {formatCurrency(trade.averageSalary)}
                                                </div>
                                                <div className={`text-xs ${trade.salaryTrend > 0 ? 'text-green-600' : trade.salaryTrend < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                                                    {trade.salaryTrend > 0 ? '↗' : trade.salaryTrend < 0 ? '↘' : '→'} {Math.abs(trade.salaryTrend)}%
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className={`text-sm font-medium ${trade.growthRate > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {trade.growthRate > 0 ? '+' : ''}{trade.growthRate}%
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCompetitionColor(trade.competitionLevel)}`}>
                                                    {trade.competitionLevel}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {trade.placementVelocity} days
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Predictions Tab */}
            {activeTab === 'predictions' && (
                <div className="space-y-6">
                    {report.predictiveInsights.map((insight, index) => (
                        <div key={index} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="text-2xl">🔮</div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {insight.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                        </h3>
                                        <div className="flex items-center gap-4 mt-1">
                                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                                Confidence: {insight.confidence}%
                                            </span>
                                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                                Timeframe: {insight.timeHorizon.replace('_', ' ')}
                                            </span>
                                            <span className={`text-xs px-2 py-1 rounded-full ${insight.impact === 'high' ? 'bg-red-100 text-red-800' :
                                                    insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-green-100 text-green-800'
                                                }`}>
                                                {insight.impact} impact
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-4">
                                <p className="text-gray-700 dark:text-gray-300 text-lg">{insight.prediction}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Key Factors</h4>
                                    <ul className="space-y-1">
                                        {insight.factors.map((factor, factorIndex) => (
                                            <li key={factorIndex} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                                <span className="text-blue-500">•</span>
                                                {factor}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Recommended Actions</h4>
                                    <ul className="space-y-1">
                                        {insight.recommendations.map((rec, recIndex) => (
                                            <li key={recIndex} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                                <span className="text-green-500">→</span>
                                                {rec}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Recommendations Tab */}
            {activeTab === 'recommendations' && (
                <div className="space-y-6">
                    {report.recommendations.map((rec, index) => (
                        <div key={index} className={`rounded-lg border p-6 ${getPriorityColor(rec.priority)}`}>
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="text-2xl">
                                        {rec.priority === 'critical' ? '🚨' :
                                            rec.priority === 'high' ? '⚡' :
                                                rec.priority === 'medium' ? '📈' : '💡'}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold">{rec.title}</h3>
                                        <div className="flex items-center gap-4 mt-1">
                                            <span className="text-sm opacity-75 capitalize">
                                                {rec.priority} Priority
                                            </span>
                                            <span className="text-sm opacity-75">
                                                {rec.category.replace('_', ' ')}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <p className="mb-4 opacity-90">{rec.description}</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="font-medium mb-2">Expected Impact</h4>
                                    <p className="text-sm opacity-75">{rec.expectedImpact}</p>
                                </div>

                                <div>
                                    <h4 className="font-medium mb-2">Implementation</h4>
                                    <div className="text-sm space-y-1 opacity-75">
                                        <div>Effort: {rec.implementation.effort}</div>
                                        <div>Timeframe: {rec.implementation.timeframe}</div>
                                        <div>Resources: {rec.implementation.resources.join(', ')}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
