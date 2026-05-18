'use client';

import { useState, useEffect } from 'react';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface AnalyticsData {
    overview: {
        totalUsers: number;
        totalCandidates: number;
        totalEmployers: number;
        totalRecruiters: number;
        totalJobs: number;
        totalApplications: number;
        totalPlacements: number;
        totalMatches: number;
        avgMatchScore: number;
        conversionRate: number;
        totalRevenue: number;
        avgPlacementFee: number;
        trends: {
            users: number;
            jobs: number;
            applications: number;
            placements: number;
            matches: number;
        };
    };
    recentActivity: {
        newUsers: number;
        newJobs: number;
        newApplications: number;
        newPlacements: number;
        newMatches: number;
    };
    timeSeries: {
        userRegistrations: { labels: string[]; data: number[] };
        jobPostings: { labels: string[]; data: number[] };
        applications: { labels: string[]; data: number[] };
        placements: { labels: string[]; data: number[] };
        matches: { labels: string[]; data: number[] };
    };
    distributions: {
        roles: Array<{ label: string; value: number }>;
        trades: Array<{ label: string; value: number }>;
        applicationStatuses: Array<{ label: string; value: number }>;
        matchQuality: {
            excellent: number;
            good: number;
            moderate: number;
            poor: number;
        };
        supplyDemand: {
            trades: string[];
            candidates: number[];
            jobs: number[];
        };
    };
    topPerformers: {
        recruiters: Array<{
            id: string;
            name: string;
            email: string;
            placements: number;
            revenue: number;
            joinedAt: string;
        }>;
    };
    geography: {
        states: Array<{ state: string; count: number }>;
    };
    systemHealth: {
        activeUsers: number;
        inactiveUsers: number;
        completedProfiles: number;
        incompleteProfiles: number;
    };
}

export default function UnifiedAnalyticsDashboard() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
    const [selectedView, setSelectedView] = useState<'overview' | 'trends' | 'performance' | 'geography'>('overview');

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/admin/unified-analytics?range=${timeRange}`);
            if (response.ok) {
                const result = await response.json();
                setData(result.data);
            }
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !data) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-gray-600 dark:text-gray-400">Loading comprehensive analytics...</span>
            </div>
        );
    }

    // Chart configurations
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: 'rgb(107, 114, 128)',
                },
            },
        },
        scales: {
            x: {
                ticks: { color: 'rgb(107, 114, 128)' },
                grid: { color: 'rgba(107, 114, 128, 0.1)' },
            },
            y: {
                ticks: { color: 'rgb(107, 114, 128)' },
                grid: { color: 'rgba(107, 114, 128, 0.1)' },
            },
        },
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const getTrendColor = (trend: number) => {
        return trend >= 0 ? 'text-green-500' : 'text-red-500';
    };

    const getTrendIcon = (trend: number) => {
        return trend >= 0 ? '↑' : '↓';
    };

    return (
        <div className="unified-analytics-dashboard p-8">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        📊 Platform Analytics
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Comprehensive insights and performance metrics
                    </p>
                </div>

                {/* Time Range Selector */}
                <div className="flex gap-2">
                    {(['7d', '30d', '90d', '1y'] as const).map((range) => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`px-4 py-2 rounded-lg transition-colors ${timeRange === range
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                                }`}
                        >
                            {range === '7d' && 'Last 7 Days'}
                            {range === '30d' && 'Last 30 Days'}
                            {range === '90d' && 'Last 90 Days'}
                            {range === '1y' && 'Last Year'}
                        </button>
                    ))}
                </div>
            </div>

            {/* View Selector */}
            <div className="mb-6">
                <div className="flex gap-2">
                    {([
                        { key: 'overview', label: '📈 Overview', icon: '📈' },
                        { key: 'trends', label: '📊 Trends', icon: '📊' },
                        { key: 'performance', label: '🏆 Performance', icon: '🏆' },
                        { key: 'geography', label: '🗺️ Geography', icon: '🗺️' }
                    ] as const).map((view) => (
                        <button
                            key={view.key}
                            onClick={() => setSelectedView(view.key)}
                            className={`px-4 py-2 rounded-lg transition-colors ${selectedView === view.key
                                ? 'bg-blue-500 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600'
                                }`}
                        >
                            {view.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Overview KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</h3>
                        <span className={`text-sm ${getTrendColor(data.overview.trends.users)}`}>
                            {getTrendIcon(data.overview.trends.users)} {Math.abs(data.overview.trends.users)}%
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {data.overview.totalUsers.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {data.recentActivity.newUsers} new today
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Matches</h3>
                        <span className={`text-sm ${getTrendColor(data.overview.trends.matches)}`}>
                            {getTrendIcon(data.overview.trends.matches)} {Math.abs(data.overview.trends.matches)}%
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {data.overview.totalMatches.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {data.recentActivity.newMatches} new today
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Placements</h3>
                        <span className={`text-sm ${getTrendColor(data.overview.trends.placements)}`}>
                            {getTrendIcon(data.overview.trends.placements)} {Math.abs(data.overview.trends.placements)}%
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {data.overview.totalPlacements}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {data.recentActivity.newPlacements} new today
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {formatCurrency(data.overview.totalRevenue)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {formatCurrency(data.overview.avgPlacementFee)} avg per placement
                    </p>
                </div>
            </div>

            {/* Conditional Content Based on Selected View */}
            {selectedView === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* User Role Distribution */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            User Role Distribution
                        </h3>
                        <div className="h-64 flex items-center justify-center">
                            <Pie
                                data={{
                                    labels: data.distributions.roles.map(r => r.label.charAt(0).toUpperCase() + r.label.slice(1)),
                                    datasets: [{
                                        data: data.distributions.roles.map(r => r.value),
                                        backgroundColor: [
                                            'rgba(99, 102, 241, 0.8)',
                                            'rgba(16, 185, 129, 0.8)',
                                            'rgba(245, 158, 11, 0.8)',
                                            'rgba(239, 68, 68, 0.8)',
                                        ]
                                    }]
                                }}
                                options={{
                                    ...chartOptions,
                                    scales: undefined,
                                }}
                            />
                        </div>
                    </div>

                    {/* System Health */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            System Health
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400">Active Users</span>
                                <span className="font-semibold text-green-600">{data.systemHealth.activeUsers.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400">Inactive Users</span>
                                <span className="font-semibold text-red-600">{data.systemHealth.inactiveUsers.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400">Completed Profiles</span>
                                <span className="font-semibold text-blue-600">{data.systemHealth.completedProfiles.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400">Incomplete Profiles</span>
                                <span className="font-semibold text-yellow-600">{data.systemHealth.incompleteProfiles.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400">Conversion Rate</span>
                                <span className="font-semibold text-purple-600">{data.overview.conversionRate}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400">Avg Match Score</span>
                                <span className="font-semibold text-indigo-600">{data.overview.avgMatchScore}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {selectedView === 'trends' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Match Trends */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Match Trends
                        </h3>
                        <div className="h-64">
                            <Line
                                data={{
                                    labels: data.timeSeries.matches.labels,
                                    datasets: [{
                                        label: 'Matches Created',
                                        data: data.timeSeries.matches.data,
                                        borderColor: 'rgb(99, 102, 241)',
                                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                        fill: true,
                                        tension: 0.4,
                                    }]
                                }}
                                options={chartOptions}
                            />
                        </div>
                    </div>

                    {/* Application Trends */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Application Trends
                        </h3>
                        <div className="h-64">
                            <Line
                                data={{
                                    labels: data.timeSeries.applications.labels,
                                    datasets: [{
                                        label: 'Applications',
                                        data: data.timeSeries.applications.data,
                                        borderColor: 'rgb(16, 185, 129)',
                                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                        fill: true,
                                        tension: 0.4,
                                    }]
                                }}
                                options={chartOptions}
                            />
                        </div>
                    </div>

                    {/* Supply vs Demand */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Supply vs Demand by Trade
                        </h3>
                        <div className="h-64">
                            <Bar
                                data={{
                                    labels: data.distributions.supplyDemand.trades,
                                    datasets: [
                                        {
                                            label: 'Candidates',
                                            data: data.distributions.supplyDemand.candidates,
                                            backgroundColor: 'rgba(59, 130, 246, 0.8)',
                                        },
                                        {
                                            label: 'Open Jobs',
                                            data: data.distributions.supplyDemand.jobs,
                                            backgroundColor: 'rgba(16, 185, 129, 0.8)',
                                        }
                                    ]
                                }}
                                options={chartOptions}
                            />
                        </div>
                    </div>

                    {/* Match Quality */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Match Quality Distribution
                        </h3>
                        <div className="h-64 flex items-center justify-center">
                            <Doughnut
                                data={{
                                    labels: ['Excellent (85-100%)', 'Good (70-84%)', 'Moderate (50-69%)', 'Poor (<50%)'],
                                    datasets: [{
                                        data: [
                                            data.distributions.matchQuality.excellent,
                                            data.distributions.matchQuality.good,
                                            data.distributions.matchQuality.moderate,
                                            data.distributions.matchQuality.poor,
                                        ],
                                        backgroundColor: [
                                            'rgba(16, 185, 129, 0.8)',
                                            'rgba(59, 130, 246, 0.8)',
                                            'rgba(245, 158, 11, 0.8)',
                                            'rgba(239, 68, 68, 0.8)',
                                        ]
                                    }]
                                }}
                                options={{
                                    ...chartOptions,
                                    scales: undefined,
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {selectedView === 'performance' && (
                <div className="grid grid-cols-1 gap-6">
                    {/* Top Recruiters */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            🏆 Top Performing Recruiters
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-200 dark:border-gray-600">
                                        <th className="text-left py-2 text-gray-600 dark:text-gray-400">Recruiter</th>
                                        <th className="text-left py-2 text-gray-600 dark:text-gray-400">Placements</th>
                                        <th className="text-left py-2 text-gray-600 dark:text-gray-400">Revenue</th>
                                        <th className="text-left py-2 text-gray-600 dark:text-gray-400">Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.topPerformers.recruiters.slice(0, 5).map((recruiter, index) => (
                                        <tr key={recruiter.id} className="border-b border-gray-100 dark:border-gray-700">
                                            <td className="py-3">
                                                <div>
                                                    <div className="font-medium text-gray-900 dark:text-white">
                                                        #{index + 1} {recruiter.name}
                                                    </div>
                                                    <div className="text-sm text-gray-500">{recruiter.email}</div>
                                                </div>
                                            </td>
                                            <td className="py-3 font-semibold text-blue-600">{recruiter.placements}</td>
                                            <td className="py-3 font-semibold text-green-600">{formatCurrency(recruiter.revenue)}</td>
                                            <td className="py-3 text-gray-600 dark:text-gray-400">
                                                {recruiter.joinedAt ? new Date(recruiter.joinedAt).toLocaleDateString() : 'N/A'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {selectedView === 'geography' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Geographic Distribution */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            🗺️ Geographic Distribution
                        </h3>
                        <div className="space-y-3">
                            {data.geography.states.slice(0, 10).map((state, index) => (
                                <div key={state.state} className="flex justify-between items-center">
                                    <span className="text-gray-700 dark:text-gray-300">
                                        #{index + 1} {state.state}
                                    </span>
                                    <span className="font-semibold text-blue-600">
                                        {state.count.toLocaleString()} candidates
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Trade Distribution */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Trade Distribution
                        </h3>
                        <div className="h-64 flex items-center justify-center">
                            <Doughnut
                                data={{
                                    labels: data.distributions.trades.map(t => t.label),
                                    datasets: [{
                                        data: data.distributions.trades.map(t => t.value),
                                        backgroundColor: [
                                            'rgba(255, 99, 132, 0.8)',
                                            'rgba(54, 162, 235, 0.8)',
                                            'rgba(255, 206, 86, 0.8)',
                                            'rgba(75, 192, 192, 0.8)',
                                            'rgba(153, 102, 255, 0.8)',
                                        ]
                                    }]
                                }}
                                options={{
                                    ...chartOptions,
                                    scales: undefined,
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* AI Insights Section */}
            <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    💡 AI-Powered Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                        <span className="text-2xl">📈</span>
                        <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">Platform Growth</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                User registrations increased by {Math.abs(data.overview.trends.users)}% this period.
                                Strong growth trajectory maintained.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="text-2xl">🎯</span>
                        <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">Match Quality</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Average match score of {data.overview.avgMatchScore}% indicates high-quality algorithmic matching.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="text-2xl">💰</span>
                        <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">Revenue Performance</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Total revenue of {formatCurrency(data.overview.totalRevenue)} with {data.overview.conversionRate}% conversion rate.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="text-2xl">⚠️</span>
                        <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">System Health</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {data.systemHealth.incompleteProfiles} profiles need completion.
                                Focus on onboarding improvements.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
