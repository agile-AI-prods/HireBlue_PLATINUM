'use client';

import { useState, useEffect } from 'react';
import { notification } from 'antd';

interface BackgroundJob {
    id: string;
    type: 'match-recalculation' | 'bulk-email' | 'data-export' | 'data-import';
    status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
    progress: number;
    data: any;
    result?: any;
    error?: string;
    createdAt: string;
    startedAt?: string;
    completedAt?: string;
    estimatedDuration?: number;
    actualDuration?: number;
}

export default function BackgroundJobsDashboard() {
    const [jobs, setJobs] = useState<BackgroundJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedJobType, setSelectedJobType] = useState<string>('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newJobData, setNewJobData] = useState({
        type: 'match-recalculation',
        scope: 'all',
        estimatedTotal: 1000
    });

    useEffect(() => {
        fetchJobs();
        const interval = setInterval(fetchJobs, 3000); // Refresh every 3 seconds
        return () => clearInterval(interval);
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await fetch('/api/jobs');
            if (response.ok) {
                const data = await response.json();
                setJobs(data.jobs || []);
            }
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const createJob = async () => {
        try {
            const response = await fetch('/api/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: newJobData.type,
                    data: {
                        scope: newJobData.scope,
                        estimatedTotal: newJobData.estimatedTotal
                    },
                    estimatedDuration: Math.floor(newJobData.estimatedTotal / 10) // rough estimate
                })
            });

            if (response.ok) {
                const result = await response.json();
                notification.success({
                    message: 'Success',
                    description: `${newJobData.type} job created successfully`
                });
                setShowCreateModal(false);
                fetchJobs();
            } else {
                const error = await response.json();
                notification.error({
                    message: 'Error',
                    description: error.error || 'Failed to create job'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to create job'
            });
        }
    };

    const cancelJob = async (jobId: string) => {
        try {
            const response = await fetch(`/api/jobs?jobId=${jobId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                notification.success({
                    message: 'Success',
                    description: 'Job cancelled successfully'
                });
                fetchJobs();
            } else {
                const error = await response.json();
                notification.error({
                    message: 'Error',
                    description: error.error || 'Failed to cancel job'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to cancel job'
            });
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'text-green-600 dark:text-green-400';
            case 'running': return 'text-blue-600 dark:text-blue-400';
            case 'failed': return 'text-red-600 dark:text-red-400';
            case 'cancelled': return 'text-gray-600 dark:text-gray-400';
            default: return 'text-yellow-600 dark:text-yellow-400';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return '✅';
            case 'running': return '🔄';
            case 'failed': return '❌';
            case 'cancelled': return '⏹️';
            default: return '⏳';
        }
    };

    const getJobTypeIcon = (type: string) => {
        switch (type) {
            case 'match-recalculation': return '🔄';
            case 'bulk-email': return '📧';
            case 'data-export': return '📤';
            case 'data-import': return '📥';
            default: return '⚙️';
        }
    };

    const formatDuration = (seconds?: number) => {
        if (!seconds) return 'N/A';
        if (seconds < 60) return `${seconds}s`;
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}m ${remainingSeconds}s`;
    };

    const filteredJobs = selectedJobType
        ? jobs.filter(job => job.type === selectedJobType)
        : jobs;

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Background Jobs</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Monitor and manage long-running background operations
                </p>
            </div>

            {/* Controls */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                <div className="flex items-center space-x-4">
                    <select
                        value={selectedJobType}
                        onChange={(e) => setSelectedJobType(e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                        <option value="">All Job Types</option>
                        <option value="match-recalculation">Match Recalculation</option>
                        <option value="bulk-email">Bulk Email</option>
                        <option value="data-export">Data Export</option>
                        <option value="data-import">Data Import</option>
                    </select>

                    <button
                        onClick={fetchJobs}
                        className="px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 
                       border border-blue-300 dark:border-blue-600 rounded-md"
                    >
                        🔄 Refresh
                    </button>
                </div>

                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                >
                    <span className="mr-2">➕</span>
                    Create Job
                </button>
            </div>

            {/* Jobs List */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Jobs ({filteredJobs.length})
                    </h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">Loading jobs...</p>
                    </div>
                ) : filteredJobs.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        <p>No background jobs found</p>
                        <p className="text-sm mt-1">Create a job to see it here</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200 dark:divide-gray-600">
                        {filteredJobs.map((job) => (
                            <div key={job.id} className="p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <span className="text-2xl">{getJobTypeIcon(job.type)}</span>
                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-white flex items-center">
                                                {job.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                <span className={`ml-2 text-sm ${getStatusColor(job.status)}`}>
                                                    {getStatusIcon(job.status)} {job.status.toUpperCase()}
                                                </span>
                                            </h4>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                ID: {job.id}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Created: {new Date(job.createdAt).toLocaleString()}
                                        </p>
                                        {job.completedAt && (
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Duration: {formatDuration(job.actualDuration)}
                                            </p>
                                        )}
                                        {job.status === 'queued' && (
                                            <button
                                                onClick={() => cancelJob(job.id)}
                                                className="text-xs text-red-600 dark:text-red-400 hover:underline mt-1"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                {job.status === 'running' && (
                                    <div className="mt-3">
                                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-300 mb-1">
                                            <span>Progress</span>
                                            <span>{job.progress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                            <div
                                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                style={{ width: `${job.progress}%` }}
                                            ></div>
                                        </div>
                                        {job.data.progressMessage && (
                                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                                                {job.data.progressMessage}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Results */}
                                {job.result && job.status === 'completed' && (
                                    <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                                        <div className="text-sm text-green-700 dark:text-green-300">
                                            {job.type === 'match-recalculation' && (
                                                <>
                                                    <p><strong>Processed:</strong> {job.result.processedMatches}</p>
                                                    <p><strong>Updated:</strong> {job.result.updatedScores}</p>
                                                    <p><strong>New Matches:</strong> {job.result.newMatches}</p>
                                                </>
                                            )}
                                            {job.type === 'bulk-email' && (
                                                <>
                                                    <p><strong>Total:</strong> {job.result.totalRecipients}</p>
                                                    <p><strong>Sent:</strong> {job.result.sent}</p>
                                                    <p><strong>Failed:</strong> {job.result.failed}</p>
                                                    <p><strong>Success Rate:</strong> {job.result.successRate.toFixed(1)}%</p>
                                                </>
                                            )}
                                            {job.type === 'data-export' && (
                                                <>
                                                    <p><strong>Records:</strong> {job.result.recordCount}</p>
                                                    <p><strong>File Size:</strong> {job.result.fileSize}</p>
                                                    <p><strong>Format:</strong> {job.result.format}</p>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Error */}
                                {job.error && job.status === 'failed' && (
                                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                                        <p className="text-sm text-red-700 dark:text-red-300">{job.error}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Job Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Create Background Job
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Job Type
                                </label>
                                <select
                                    value={newJobData.type}
                                    onChange={(e) => setNewJobData(prev => ({ ...prev, type: e.target.value as any }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                    <option value="match-recalculation">Match Recalculation</option>
                                    <option value="data-export">Data Export</option>
                                    <option value="data-import">Data Import</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Scope
                                </label>
                                <select
                                    value={newJobData.scope}
                                    onChange={(e) => setNewJobData(prev => ({ ...prev, scope: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                    <option value="all">All Records</option>
                                    <option value="trade">By Trade</option>
                                    <option value="recent">Recent Only</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Estimated Total Items
                                </label>
                                <input
                                    type="number"
                                    value={newJobData.estimatedTotal}
                                    onChange={(e) => setNewJobData(prev => ({ ...prev, estimatedTotal: parseInt(e.target.value) || 1000 }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3 mt-6">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white 
                           border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={createJob}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                Create Job
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
