"use client";

import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

export default function PopulatePipelinePage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const populatePipeline = async () => {
        setLoading(true);
        setResult(null);

        try {
            const response = await fetch('/api/admin/populate-pipeline-test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();
            setResult(data);
        } catch (error) {
            setResult({ error: 'Failed to populate pipeline' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div className="py-12">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
                            Populate Pipeline with Test Data
                        </h1>

                        <div className="mb-8">
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                This will populate the recruiter pipeline with test data to demonstrate the pipeline functionality.
                                It will create sample candidates in different pipeline stages.
                            </p>

                            <button
                                onClick={populatePipeline}
                                disabled={loading}
                                className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                                {loading ? 'Populating...' : 'Populate Pipeline'}
                            </button>
                        </div>

                        {result && (
                            <div className={`p-4 rounded-lg ${result.success
                                ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                                : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                                }`}>
                                <h3 className={`font-semibold mb-2 ${result.success
                                    ? 'text-green-800 dark:text-green-200'
                                    : 'text-red-800 dark:text-red-200'
                                    }`}>
                                    {result.success ? 'Success!' : 'Error'}
                                </h3>

                                {result.success ? (
                                    <div className="text-green-700 dark:text-green-300">
                                        <p className="mb-2">{result.message}</p>
                                        <p>Created {result.results?.entriesCreated} pipeline entries</p>
                                        {result.results?.errors?.length > 0 && (
                                            <div className="mt-2">
                                                <p className="font-medium">Errors:</p>
                                                <ul className="list-disc list-inside">
                                                    {result.results.errors.map((error: string, index: number) => (
                                                        <li key={index}>{error}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-red-700 dark:text-red-300">{result.error}</p>
                                )}
                            </div>
                        )}

                        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                                Next Steps:
                            </h3>
                            <ol className="list-decimal list-inside text-blue-700 dark:text-blue-300 space-y-1">
                                <li>Go to the Recruiter Dashboard</li>
                                <li>Navigate to "Active Pipeline"</li>
                                <li>You should now see candidates in different pipeline stages</li>
                                <li>Try dragging candidates between stages to test the functionality</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
