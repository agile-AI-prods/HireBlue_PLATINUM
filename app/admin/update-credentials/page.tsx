"use client";
import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';

const UpdateAdminCredentialsPage = () => {
    const { data: session } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleUpdateCredentials = async () => {
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const response = await fetch('/api/admin/update-credentials', {
                method: 'POST'
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/admin/dashboard');
                }, 2000);
            } else {
                setError(data.error || 'Failed to update credentials');
            }
        } catch (err) {
            setError('Failed to update credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div>
                <div className="max-w-2xl mx-auto py-8 px-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                            🔄 Update Admin Credentials
                        </h1>

                        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-md">
                            <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">
                                How it works:
                            </h3>
                            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                                <li>• Reads new credentials from your environment variables</li>
                                <li>• Updates the database with the new email, password, and name</li>
                                <li>• You can then login with the new credentials</li>
                            </ul>
                        </div>

                        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-md">
                            <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                                Current Environment Variables:
                            </h3>
                            <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                                <p><strong>Email:</strong> {process.env.NEXT_PUBLIC_DEFAULT_ADMIN_EMAIL || 'Not visible (server-side only)'}</p>
                                <p><strong>Name:</strong> {process.env.NEXT_PUBLIC_DEFAULT_ADMIN_NAME || 'Not visible (server-side only)'}</p>
                                <p><strong>Password:</strong> Hidden for security</p>
                            </div>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-md">
                                <p className="text-red-800 dark:text-red-200">{error}</p>
                            </div>
                        )}

                        {success && (
                            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-md">
                                <p className="text-green-800 dark:text-green-200">
                                    ✅ Admin credentials updated successfully! Redirecting to dashboard...
                                </p>
                            </div>
                        )}

                        <div className="flex space-x-4">
                            <button
                                onClick={handleUpdateCredentials}
                                disabled={loading || success}
                                className={`px-6 py-2 rounded-md font-medium transition-colors ${loading || success
                                    ? 'bg-gray-400 text-white cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                            >
                                {loading ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Updating...
                                    </span>
                                ) : success ? (
                                    '✅ Updated!'
                                ) : (
                                    '🔄 Update Credentials'
                                )}
                            </button>

                            <button
                                onClick={() => router.push('/admin/dashboard')}
                                className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>

                        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-md">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                                Alternative Methods:
                            </h3>
                            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                                <p><strong>1. Command Line:</strong> Run <code className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">npx tsx prisma/update-admin.ts</code></p>
                                <p><strong>2. Automatic:</strong> Login with new credentials - system will update automatically</p>
                                <p><strong>3. Manual:</strong> Update database directly using Prisma Studio or SQL</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default UpdateAdminCredentialsPage;
