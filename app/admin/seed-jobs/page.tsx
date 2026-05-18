'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function SeedJobsPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handleSeedJobs = async () => {
        try {
            setLoading(true);
            setError('');
            setResult(null);

            const res = await fetch('/api/admin/seed-jobs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to seed jobs');
            }

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="max-w-4xl mx-auto py-12 px-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                            Seed Sample Jobs
                        </h1>
                        <p className="text-gray-600 dark:text-gray-300">
                            Create sample jobs with quadrant scores for testing the matching system.
                        </p>
                    </div>

                    {/* Action Button */}
                    <div className="mb-8">
                        <button
                            onClick={handleSeedJobs}
                            disabled={loading}
                            className={`px-6 py-3 rounded-lg font-medium ${loading
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                        >
                            {loading ? (
                                <span className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating Jobs...
                                </span>
                            ) : (
                                'Create 5 Sample Jobs'
                            )}
                        </button>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                            <h3 className="text-red-800 dark:text-red-200 font-semibold mb-2">Error</h3>
                            <p className="text-red-600 dark:text-red-300">{error}</p>
                        </div>
                    )}

                    {/* Success Result */}
                    {result && (
                        <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                            <h3 className="text-green-800 dark:text-green-200 font-semibold mb-4">
                                ✅ Success! Created {result.jobs?.length || 0} Sample Jobs
                            </h3>

                            {result.jobs && (
                                <div className="space-y-3">
                                    {result.jobs.map((job: any, index: number) => (
                                        <div key={job.id} className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-green-200 dark:border-green-700">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                                                        {job.title}
                                                    </h4>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                                        {job.trade} • {job.location}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">Quadrant Scores:</div>
                                                    <div className="text-sm font-mono">
                                                        I:{job.quadrants.qIntrinsic} G:{job.quadrants.qGrowth} S:{job.quadrants.qStability} Sw:{job.quadrants.qSwitching}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="mt-6 flex gap-4">
                                <Link
                                    href="/jobs"
                                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                                >
                                    View Jobs & Test Matching →
                                </Link>
                                <Link
                                    href="/admin/dashboard"
                                    className="inline-flex items-center px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 font-medium"
                                >
                                    Back to Admin Dashboard
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Job Profiles Preview */}
                    <div className="mt-8 bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
                            Sample Job Profiles to be Created:
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="bg-white dark:bg-gray-600 p-4 rounded border">
                                <h4 className="font-medium text-purple-700 dark:text-purple-300">Senior Electrician</h4>
                                <p className="text-gray-600 dark:text-gray-300">High problem-solving, stable environment</p>
                                <div className="text-xs mt-2 font-mono">I:4.5 G:3.2 S:4.0 Sw:2.5</div>
                            </div>
                            <div className="bg-white dark:bg-gray-600 p-4 rounded border">
                                <h4 className="font-medium text-blue-700 dark:text-blue-300">HVAC Technician</h4>
                                <p className="text-gray-600 dark:text-gray-300">Growth-focused, adaptable</p>
                                <div className="text-xs mt-2 font-mono">I:3.5 G:4.2 S:3.0 Sw:4.0</div>
                            </div>
                            <div className="bg-white dark:bg-gray-600 p-4 rounded border">
                                <h4 className="font-medium text-green-700 dark:text-green-300">CDL Driver</h4>
                                <p className="text-gray-600 dark:text-gray-300">Very stable, routine-oriented</p>
                                <div className="text-xs mt-2 font-mono">I:2.5 G:2.0 S:4.8 Sw:1.5</div>
                            </div>
                            <div className="bg-white dark:bg-gray-600 p-4 rounded border">
                                <h4 className="font-medium text-orange-700 dark:text-orange-300">Welder</h4>
                                <p className="text-gray-600 dark:text-gray-300">High variety, skill development</p>
                                <div className="text-xs mt-2 font-mono">I:4.2 G:4.5 S:2.2 Sw:4.3</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
