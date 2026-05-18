'use client';

import { useState } from 'react';
import MarketHeatmap from '@/components/matching/MarketHeatmap';
import AdminLayout from '@/components/admin/AdminLayout';

export default function MarketHeatmapPage() {
    const [selectedTrade, setSelectedTrade] = useState<string>('');
    const [minScore, setMinScore] = useState<number>(0);
    const [maxCandidates, setMaxCandidates] = useState<number>(10);
    const [maxJobs, setMaxJobs] = useState<number>(10);
    const [showWarning, setShowWarning] = useState(true);

    const trades = ['All Trades', 'Electrician', 'Plumber', 'HVAC', 'Welder', 'CDL Driver'];

    return (
        <AdminLayout>
            <div className="p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        Market Heatmap Analysis
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Visualize candidate-job matching across your entire market
                    </p>

                    {/* Scalability Notice */}
                    {showWarning && (
                        <div className="mt-4 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 p-4 relative">
                            <button
                                onClick={() => setShowWarning(false)}
                                className="absolute top-2 right-2 text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                            <div className="flex items-start gap-3">
                                <svg className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                                <div className="flex-1">
                                    <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-100">
                                        ⚠️ Scalability Limitation
                                    </h3>
                                    <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                                        <strong>This heatmap is designed for analysis of smaller datasets.</strong> For optimal performance:
                                    </p>
                                    <ul className="text-sm text-amber-700 dark:text-amber-300 mt-2 space-y-1 ml-5 list-disc">
                                        <li><strong>Recommended:</strong> Keep total cells under 500 (e.g., 10 candidates × 10 jobs = 100 cells)</li>
                                        <li><strong>Maximum safe limit:</strong> 50 candidates × 20 jobs = 1,000 cells</li>
                                        <li><strong>For thousands of matches:</strong> Use the "Top Matches" view or export to CSV instead</li>
                                    </ul>
                                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 italic">
                                        💡 Production Tip: For real-world scale (1000s of candidates), implement paginated views, aggregated summaries, or a dedicated analytics dashboard.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Filters */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                        Filters
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Trade
                            </label>
                            <select
                                value={selectedTrade}
                                onChange={(e) => setSelectedTrade(e.target.value === 'All Trades' ? '' : e.target.value)}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2"
                            >
                                {trades.map((trade) => (
                                    <option key={trade} value={trade === 'All Trades' ? '' : trade}>
                                        {trade}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Min Score (%)
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={minScore}
                                onChange={(e) => setMinScore(parseInt(e.target.value) || 0)}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Max Candidates
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={maxCandidates}
                                onChange={(e) => setMaxCandidates(parseInt(e.target.value) || 10)}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Max Jobs
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={maxJobs}
                                onChange={(e) => setMaxJobs(parseInt(e.target.value) || 10)}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2"
                            />
                        </div>
                    </div>
                </div>

                {/* Heatmap */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <MarketHeatmap
                        trade={selectedTrade || undefined}
                        minScore={minScore}
                        maxCandidates={maxCandidates}
                        maxJobs={maxJobs}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}

