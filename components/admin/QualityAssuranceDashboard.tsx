'use client';

import { useState, useEffect } from 'react';
import { notification } from 'antd';

interface QAIssue {
    type: string;
    severity: 'critical' | 'warning' | 'informational';
    entity: string;
    entityId: string;
    entityName: string;
    description: string;
    details: any;
    impact: string;
}

interface QAResults {
    scanDate: string;
    scanScope: string;
    autoFix: boolean;
    issues: {
        criticalIssues: QAIssue[];
        warnings: QAIssue[];
        informational: QAIssue[];
    };
    statistics: {
        totalCandidates: number;
        totalJobs: number;
        totalMatches: number;
        incompleteProfiles: number;
        duplicateProfiles: number;
        lowQualityMatches: number;
        dataInconsistencies: number;
    };
    recommendations: string[];
    fixedIssues: any[];
}

export default function QualityAssuranceDashboard() {
    const [qaResults, setQaResults] = useState<QAResults | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState<QAIssue | null>(null);
    const [scanConfig, setScanConfig] = useState({
        scanScope: 'all',
        autoFix: false,
        generateReport: true
    });

    const runQAScan = async (config = scanConfig) => {
        setLoading(true);
        try {
            const response = await fetch('/api/admin/quality-assurance-scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            if (response.ok) {
                const result = await response.json();
                setQaResults(result.results);

                const totalIssues = result.results.issues.criticalIssues.length +
                    result.results.issues.warnings.length;

                notification.success({
                    message: 'QA Scan Complete',
                    description: `Found ${totalIssues} issues. ${result.results.fixedIssues.length} issues auto-fixed.`
                });
            } else {
                const error = await response.json();
                throw new Error(error.error || 'QA scan failed');
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: error instanceof Error ? error.message : 'QA scan failed'
            });
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
            case 'warning': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
            case 'informational': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
            default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800';
        }
    };

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'critical': return '🚨';
            case 'warning': return '⚠️';
            case 'informational': return 'ℹ️';
            default: return '📝';
        }
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quality Assurance Dashboard</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Monitor data quality, detect issues, and maintain system integrity
                </p>
            </div>

            {/* Scan Controls */}
            <div className="mb-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quality Assurance Scan</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Scan Scope
                        </label>
                        <select
                            value={scanConfig.scanScope}
                            onChange={(e) => setScanConfig(prev => ({ ...prev, scanScope: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="all">All Systems</option>
                            <option value="profiles">Profiles Only</option>
                            <option value="matches">Matches Only</option>
                            <option value="duplicates">Duplicates Only</option>
                        </select>
                    </div>

                    <div className="flex items-center">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={scanConfig.autoFix}
                                onChange={(e) => setScanConfig(prev => ({ ...prev, autoFix: e.target.checked }))}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Auto-fix safe issues</span>
                        </label>
                    </div>

                    <div className="flex items-center">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={scanConfig.generateReport}
                                onChange={(e) => setScanConfig(prev => ({ ...prev, generateReport: e.target.checked }))}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Generate detailed report</span>
                        </label>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={() => runQAScan()}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg disabled:bg-gray-300"
                    >
                        {loading ? 'Scanning...' : 'Run QA Scan'}
                    </button>

                    <button
                        onClick={() => runQAScan({ ...scanConfig, scanScope: 'profiles' })}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
                    >
                        Quick Profile Check
                    </button>

                    <button
                        onClick={() => runQAScan({ ...scanConfig, scanScope: 'duplicates', autoFix: true })}
                        disabled={loading}
                        className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
                    >
                        Find & Fix Duplicates
                    </button>
                </div>
            </div>

            {/* Results */}
            {qaResults && (
                <div className="space-y-6">
                    {/* Statistics Overview */}
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {qaResults.statistics.totalCandidates}
                            </div>
                            <div className="text-sm text-blue-600 dark:text-blue-400">Candidates</div>
                        </div>

                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {qaResults.statistics.totalJobs}
                            </div>
                            <div className="text-sm text-green-600 dark:text-green-400">Jobs</div>
                        </div>

                        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                {qaResults.statistics.totalMatches}
                            </div>
                            <div className="text-sm text-purple-600 dark:text-purple-400">Matches</div>
                        </div>

                        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                {qaResults.statistics.incompleteProfiles}
                            </div>
                            <div className="text-sm text-yellow-600 dark:text-yellow-400">Incomplete</div>
                        </div>

                        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                {qaResults.statistics.duplicateProfiles}
                            </div>
                            <div className="text-sm text-orange-600 dark:text-orange-400">Duplicates</div>
                        </div>

                        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                                {qaResults.statistics.lowQualityMatches}
                            </div>
                            <div className="text-sm text-red-600 dark:text-red-400">Low Quality</div>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                                {qaResults.statistics.dataInconsistencies}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Inconsistent</div>
                        </div>
                    </div>

                    {/* Issues Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Critical Issues */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-800 p-6">
                            <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-4 flex items-center">
                                🚨 Critical Issues ({qaResults.issues.criticalIssues.length})
                            </h3>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {qaResults.issues.criticalIssues.map((issue, index) => (
                                    <div
                                        key={index}
                                        onClick={() => setSelectedIssue(issue)}
                                        className="p-3 bg-red-50 dark:bg-red-900/20 rounded-md cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                    >
                                        <div className="font-medium text-red-800 dark:text-red-200 text-sm">
                                            {issue.entityName}
                                        </div>
                                        <div className="text-red-600 dark:text-red-400 text-xs">
                                            {issue.description}
                                        </div>
                                    </div>
                                ))}
                                {qaResults.issues.criticalIssues.length === 0 && (
                                    <div className="text-gray-500 dark:text-gray-400 text-sm">No critical issues found</div>
                                )}
                            </div>
                        </div>

                        {/* Warnings */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800 p-6">
                            <h3 className="text-lg font-semibold text-yellow-600 dark:text-yellow-400 mb-4 flex items-center">
                                ⚠️ Warnings ({qaResults.issues.warnings.length})
                            </h3>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {qaResults.issues.warnings.map((issue, index) => (
                                    <div
                                        key={index}
                                        onClick={() => setSelectedIssue(issue)}
                                        className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md cursor-pointer hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors"
                                    >
                                        <div className="font-medium text-yellow-800 dark:text-yellow-200 text-sm">
                                            {issue.entityName}
                                        </div>
                                        <div className="text-yellow-600 dark:text-yellow-400 text-xs">
                                            {issue.description}
                                        </div>
                                    </div>
                                ))}
                                {qaResults.issues.warnings.length === 0 && (
                                    <div className="text-gray-500 dark:text-gray-400 text-sm">No warnings found</div>
                                )}
                            </div>
                        </div>

                        {/* Recommendations */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800 p-6">
                            <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-4 flex items-center">
                                💡 Recommendations ({qaResults.recommendations.length})
                            </h3>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {qaResults.recommendations.map((recommendation, index) => (
                                    <div key={index} className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                                        <div className="text-blue-700 dark:text-blue-300 text-sm">
                                            {recommendation}
                                        </div>
                                    </div>
                                ))}
                                {qaResults.recommendations.length === 0 && (
                                    <div className="text-gray-500 dark:text-gray-400 text-sm">No recommendations</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Fixed Issues */}
                    {qaResults.fixedIssues.length > 0 && (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-green-200 dark:border-green-800 p-6">
                            <h3 className="text-lg font-semibold text-green-600 dark:text-green-400 mb-4">
                                ✅ Auto-Fixed Issues ({qaResults.fixedIssues.length})
                            </h3>
                            <div className="space-y-2 max-h-32 overflow-y-auto">
                                {qaResults.fixedIssues.map((fix, index) => (
                                    <div key={index} className="p-2 bg-green-50 dark:bg-green-900/20 rounded-md text-sm">
                                        <span className="font-medium text-green-800 dark:text-green-200">{fix.type}:</span>
                                        <span className="text-green-600 dark:text-green-400 ml-2">{fix.action}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Scan Info */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <span className="font-medium">Scan Date:</span>
                                <div>{new Date(qaResults.scanDate).toLocaleString()}</div>
                            </div>
                            <div>
                                <span className="font-medium">Scope:</span>
                                <div>{qaResults.scanScope}</div>
                            </div>
                            <div>
                                <span className="font-medium">Auto-Fix:</span>
                                <div>{qaResults.autoFix ? 'Enabled' : 'Disabled'}</div>
                            </div>
                            <div>
                                <span className="font-medium">Total Issues:</span>
                                <div>{qaResults.issues.criticalIssues.length + qaResults.issues.warnings.length + qaResults.issues.informational.length}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Issue Detail Modal */}
            {selectedIssue && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                    {getSeverityIcon(selectedIssue.severity)} Issue Details
                                </h2>
                                <button
                                    onClick={() => setSelectedIssue(null)}
                                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
                                >
                                    Close
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className={`p-4 rounded-lg border ${getSeverityColor(selectedIssue.severity)}`}>
                                    <div className="font-semibold mb-2">{selectedIssue.description}</div>
                                    <div className="text-sm opacity-80">{selectedIssue.impact}</div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Type:</span>
                                        <div className="text-gray-900 dark:text-white">{selectedIssue.type}</div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Entity:</span>
                                        <div className="text-gray-900 dark:text-white">{selectedIssue.entity}</div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Entity ID:</span>
                                        <div className="text-gray-900 dark:text-white font-mono text-xs">{selectedIssue.entityId}</div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Severity:</span>
                                        <div className={`text-sm font-medium ${selectedIssue.severity === 'critical' ? 'text-red-600' : selectedIssue.severity === 'warning' ? 'text-yellow-600' : 'text-blue-600'}`}>
                                            {selectedIssue.severity.toUpperCase()}
                                        </div>
                                    </div>
                                </div>

                                {selectedIssue.details && (
                                    <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Details:</span>
                                        <pre className="mt-2 p-3 bg-gray-100 dark:bg-gray-700 rounded-md text-xs overflow-x-auto">
                                            {JSON.stringify(selectedIssue.details, null, 2)}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
