'use client';

import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

const RecalculateMatchesPage = () => {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handleRecalculate = async () => {
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const res = await fetch('/api/admin/recalculate-all-matches', {
                method: 'POST',
            });

            const data = await res.json();

            if (res.ok) {
                setResult(data);
            } else {
                setError(data.error || 'Failed to recalculate matches');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div className="p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        Recalculate Match Scores
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Admin Dashboard › Recalculate Matches
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-4xl">
                    {/* Info Box */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-6">
                        <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
                            What does this do?
                        </h3>
                        <p className="text-blue-800 dark:text-blue-200 mb-4">
                            This tool will recalculate match scores for ALL candidates and jobs in the system.
                        </p>
                        <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-2 list-disc list-inside">
                            <li>Finds all candidates who have completed their assessment</li>
                            <li>Finds all active jobs with quadrant scores</li>
                            <li>Calculates match scores for every candidate-job pair</li>
                            <li>Updates existing matches or creates new ones</li>
                        </ul>
                    </div>

                    {/* Action Button */}
                    <button
                        onClick={handleRecalculate}
                        disabled={loading}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Calculating...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Recalculate All Matches
                            </>
                        )}
                    </button>

                    {/* Error Display */}
                    {error && (
                        <div className="mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                            <h4 className="text-red-900 dark:text-red-100 font-semibold mb-2 flex items-center gap-2">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                Error
                            </h4>
                            <p className="text-red-700 dark:text-red-300">{error}</p>
                        </div>
                    )}

                    {/* Success Display */}
                    {result && (
                        <div className="mt-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                            <h4 className="text-green-900 dark:text-green-100 font-semibold mb-4 flex items-center gap-2">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Success!
                            </h4>
                            <div className="grid grid-cols-2 gap-4 text-green-900 dark:text-green-100">
                                <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-4">
                                    <div className="text-sm text-green-700 dark:text-green-300 mb-1">Candidates Processed</div>
                                    <div className="text-3xl font-bold">{result.stats.candidatesProcessed}</div>
                                </div>
                                <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-4">
                                    <div className="text-sm text-green-700 dark:text-green-300 mb-1">Jobs Processed</div>
                                    <div className="text-3xl font-bold">{result.stats.jobsProcessed}</div>
                                </div>
                                <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-4">
                                    <div className="text-sm text-green-700 dark:text-green-300 mb-1">Matches Created</div>
                                    <div className="text-3xl font-bold">{result.stats.matchesCreated}</div>
                                </div>
                                <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-4">
                                    <div className="text-sm text-green-700 dark:text-green-300 mb-1">Matches Updated</div>
                                    <div className="text-3xl font-bold">{result.stats.matchesUpdated}</div>
                                </div>
                            </div>
                            {result.stats.errors > 0 && (
                                <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
                                    <div className="text-yellow-900 dark:text-yellow-100 font-semibold">
                                        {result.stats.errors} errors occurred
                                    </div>
                                    {result.errors && (
                                        <ul className="mt-2 text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                                            {result.errors.slice(0, 5).map((err: string, i: number) => (
                                                <li key={i}>• {err}</li>
                                            ))}
                                            {result.errors.length > 5 && (
                                                <li>• ... and {result.errors.length - 5} more</li>
                                            )}
                                        </ul>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

export default RecalculateMatchesPage;
