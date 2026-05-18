'use client';

import { useState } from 'react';
import { notification } from 'antd';

export default function ExcelMacrosDashboard() {
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [results, setResults] = useState<Record<string, any>>({});

    const executeMacro = async (macroType: string, config: any = {}) => {
        setLoading(prev => ({ ...prev, [macroType]: true }));

        try {
            const endpoints: Record<string, string> = {
                'fill-pipeline': '/api/admin/fill-pipeline-automation',
                'batch-recalculate': '/api/admin/batch-recalculate',
                'export-packets': '/api/admin/export-all-packets',
                'market-refresh': '/api/admin/market-refresh'
            };

            const response = await fetch(endpoints[macroType], {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            if (response.ok) {
                const result = await response.json();
                setResults(prev => ({ ...prev, [macroType]: result }));

                notification.success({
                    message: 'Success',
                    description: result.message || `${macroType} completed successfully`
                });

                // If background job, start polling for status
                if (result.jobId) {
                    startJobPolling(result.jobId, macroType);
                }
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Operation failed');
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: error instanceof Error ? error.message : 'Operation failed'
            });
        } finally {
            setLoading(prev => ({ ...prev, [macroType]: false }));
        }
    };

    const startJobPolling = (jobId: string, macroType: string) => {
        const pollInterval = setInterval(async () => {
            try {
                const response = await fetch(`/api/jobs?jobId=${jobId}`);
                if (response.ok) {
                    const { job } = await response.json();

                    if (job.status === 'completed') {
                        clearInterval(pollInterval);
                        notification.success({
                            message: 'Job Completed',
                            description: `${macroType} finished successfully`
                        });
                        setResults(prev => ({
                            ...prev,
                            [macroType]: { ...prev[macroType], job }
                        }));
                    } else if (job.status === 'failed') {
                        clearInterval(pollInterval);
                        notification.error({
                            message: 'Job Failed',
                            description: job.error || `${macroType} failed`
                        });
                    }
                }
            } catch (error) {
                console.error('Polling error:', error);
            }
        }, 3000);

        // Clear polling after 10 minutes
        setTimeout(() => clearInterval(pollInterval), 600000);
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Excel Macro Automation</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Execute Excel macro equivalents for bulk operations and data management
                </p>
            </div>

            {/* Macro Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Fill Pipeline */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                <span className="mr-2">🎯</span>
                                Fill Pipeline
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                Auto-populate top 3-5 matches per employer
                            </p>
                        </div>
                        <button
                            onClick={() => executeMacro('fill-pipeline', {
                                minScore: 70,
                                maxMatchesPerEmployer: 5,
                                onlyActiveJobs: true
                            })}
                            disabled={loading['fill-pipeline']}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
                        >
                            {loading['fill-pipeline'] ? 'Running...' : 'Execute'}
                        </button>
                    </div>

                    {results['fill-pipeline'] && (
                        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                            <div className="text-sm text-green-700 dark:text-green-300">
                                <p><strong>Employers:</strong> {results['fill-pipeline'].results?.employersProcessed || 0}</p>
                                <p><strong>Introductions:</strong> {results['fill-pipeline'].results?.introductionsCreated || 0}</p>
                                <p><strong>Skipped:</strong> {results['fill-pipeline'].results?.introductionsSkipped || 0}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Batch Recalculate */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                <span className="mr-2">🔄</span>
                                Batch Recalculate
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                Recalculate all match scores
                            </p>
                        </div>
                        <button
                            onClick={() => executeMacro('batch-recalculate', {
                                scope: 'all',
                                forceRecalculate: false
                            })}
                            disabled={loading['batch-recalculate']}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
                        >
                            {loading['batch-recalculate'] ? 'Running...' : 'Execute'}
                        </button>
                    </div>

                    {results['batch-recalculate'] && (
                        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                            <div className="text-sm text-green-700 dark:text-green-300">
                                <p><strong>Job ID:</strong> {results['batch-recalculate'].jobId}</p>
                                <p><strong>Candidates:</strong> {results['batch-recalculate'].estimation?.candidates || 0}</p>
                                <p><strong>Jobs:</strong> {results['batch-recalculate'].estimation?.jobs || 0}</p>
                                <p><strong>Duration:</strong> {results['batch-recalculate'].estimation?.estimatedDuration || 'Unknown'}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Export All Packets */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                <span className="mr-2">📦</span>
                                Export All Packets
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                Generate ZIP of all one-pagers
                            </p>
                        </div>
                        <button
                            onClick={() => executeMacro('export-packets', {
                                exportType: 'both',
                                minScore: 70,
                                maxItems: 500
                            })}
                            disabled={loading['export-packets']}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
                        >
                            {loading['export-packets'] ? 'Running...' : 'Execute'}
                        </button>
                    </div>

                    {results['export-packets'] && (
                        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                            <div className="text-sm text-green-700 dark:text-green-300">
                                <p><strong>Job ID:</strong> {results['export-packets'].jobId}</p>
                                <p><strong>Candidates:</strong> {results['export-packets'].estimation?.candidates || 0}</p>
                                <p><strong>Employers:</strong> {results['export-packets'].estimation?.employers || 0}</p>
                                <p><strong>Total Packets:</strong> {results['export-packets'].estimation?.totalPackets || 0}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Market Refresh */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                <span className="mr-2">📊</span>
                                Market Refresh
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                Update all market analytics
                            </p>
                        </div>
                        <button
                            onClick={() => executeMacro('market-refresh', {
                                refreshScope: 'all',
                                clearExisting: true,
                                recalculateMatches: false
                            })}
                            disabled={loading['market-refresh']}
                            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
                        >
                            {loading['market-refresh'] ? 'Running...' : 'Execute'}
                        </button>
                    </div>

                    {results['market-refresh'] && (
                        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                            <div className="text-sm text-green-700 dark:text-green-300">
                                <p><strong>Job ID:</strong> {results['market-refresh'].jobId}</p>
                                <p><strong>Matches:</strong> {results['market-refresh'].estimation?.matches || 0}</p>
                                <p><strong>Candidates:</strong> {results['market-refresh'].estimation?.candidates || 0}</p>
                                <p><strong>Jobs:</strong> {results['market-refresh'].estimation?.jobs || 0}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                        onClick={() => executeMacro('fill-pipeline', {
                            minScore: 80,
                            maxMatchesPerEmployer: 3,
                            dryRun: true
                        })}
                        className="p-3 text-left border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        <div className="font-medium text-gray-900 dark:text-white">Dry Run Pipeline</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Test pipeline fill without creating introductions</div>
                    </button>

                    <button
                        onClick={() => executeMacro('batch-recalculate', {
                            scope: 'recent',
                            daysRecent: 7
                        })}
                        className="p-3 text-left border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        <div className="font-medium text-gray-900 dark:text-white">Recent Recalculate</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Recalculate matches from last 7 days</div>
                    </button>

                    <button
                        onClick={() => executeMacro('market-refresh', {
                            refreshScope: 'heatmap',
                            clearExisting: false
                        })}
                        className="p-3 text-left border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        <div className="font-medium text-gray-900 dark:text-white">Heatmap Only</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Refresh only heatmap data</div>
                    </button>
                </div>
            </div>
        </div>
    );
}
