'use client';

import { useState } from 'react';
import InteractiveMarketHeatmap from '@/components/dashboard-pages/recruiters-dashboard/heatmap/InteractiveHeatmap';
import MarketAnalyticsDashboard from '@/components/admin/MarketAnalyticsDashboard';

type ViewMode = 'realtime' | 'analytics';
type AnalyticsView = 'pivot' | 'summary' | 'trends';

export default function UnifiedHeatmapDashboard() {
    const [viewMode, setViewMode] = useState<ViewMode>('realtime');
    const [analyticsView, setAnalyticsView] = useState<AnalyticsView>('pivot');

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header with Toggle */}
            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Market Intelligence Dashboard
                        </h1>
                        <p className="text-gray-600 dark:text-gray-300 mt-1">
                            {viewMode === 'realtime'
                                ? 'Real-time candidate-job match visualization'
                                : 'Strategic market analytics and trends'
                            }
                        </p>
                    </div>

                    {/* View Mode Toggle */}
                    <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('realtime')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'realtime'
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                                }`}
                        >
                            🔴 Real-Time Matches
                        </button>
                        <button
                            onClick={() => setViewMode('analytics')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ml-1 ${viewMode === 'analytics'
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                                }`}
                        >
                            📈 Market Analytics
                        </button>
                    </div>
                </div>

                {/* Analytics Sub-tabs */}
                {viewMode === 'analytics' && (
                    <div className="border-b border-gray-200 dark:border-gray-700">
                        <nav className="-mb-px flex space-x-8">
                            {[
                                { key: 'pivot', label: 'Trade × Industry Pivot', icon: '📊' },
                                { key: 'summary', label: 'Market Summary', icon: '📋' },
                                { key: 'trends', label: 'Supply & Demand', icon: '📈' }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setAnalyticsView(tab.key as AnalyticsView)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${analyticsView === tab.key
                                            ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                                        }`}
                                >
                                    <span>{tab.icon}</span>
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                )}
            </div>

            {/* Content Area */}
            <div className="mt-6">
                {viewMode === 'realtime' ? (
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                <span className="mr-2">🔴</span>
                                Live Candidate-Job Match Heatmap
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                Interactive matrix showing real-time match scores between candidates and job openings
                            </p>
                        </div>
                        <div className="p-0">
                            <InteractiveMarketHeatmap />
                        </div>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                <span className="mr-2">📈</span>
                                Strategic Market Analytics
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                Aggregated market insights based on historical match data and industry trends
                            </p>
                        </div>
                        <div className="p-0">
                            <MarketAnalyticsDashboard viewMode={analyticsView} />
                        </div>
                    </div>
                )}
            </div>

            {/* Info Panel */}
            <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                    <div className="text-blue-600 dark:text-blue-400 text-xl">💡</div>
                    <div>
                        <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">
                            Understanding the Data Sources
                        </h4>
                        <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                            <p>
                                <strong>Real-Time Matches:</strong> Shows live candidate-job pairings with calculated match scores based on current data.
                            </p>
                            <p>
                                <strong>Market Analytics:</strong> Displays aggregated trends and insights from historical match data, organized by trade and industry.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
