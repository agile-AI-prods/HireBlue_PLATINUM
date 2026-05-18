"use client";
import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

const AdminSetupPage = () => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);
    const [adminExists, setAdminExists] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        checkAdminStatus();
    }, []);

    const checkAdminStatus = async () => {
        try {
            const response = await fetch('/api/admin/check-status');
            const data = await response.json();

            if (response.ok) {
                setAdminExists(data.adminExists);
            } else {
                setError(data.error || 'Failed to check admin status');
            }
        } catch (err) {
            setError('Failed to check admin status');
        } finally {
            setIsChecking(false);
        }
    };

    const createDefaultAdmin = async () => {
        try {
            const response = await fetch('/api/admin/create-default', {
                method: 'POST'
            });

            const data = await response.json();

            if (response.ok) {
                alert('Default admin created successfully! You can now login.');
                router.push('/login');
            } else {
                setError(data.error || 'Failed to create admin');
            }
        } catch (err) {
            setError('Failed to create admin');
        }
    };

    if (status === 'loading' || isChecking) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Checking admin status...</p>
                </div>
            </div>
        );
    }

    if (adminExists) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-2xl">✅</span>
                        </div>
                        <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Admin Already Exists
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            The default admin account has already been created. You can login with the credentials from your environment variables.
                        </p>
                        <button
                            onClick={() => router.push('/login')}
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                            Go to Login
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
            <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">🛠️</span>
                    </div>
                    <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Admin Setup Required
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        No admin account exists yet. Create the default admin account using your environment variables.
                    </p>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-md">
                            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button
                            onClick={createDefaultAdmin}
                            className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                        >
                            Create Default Admin
                        </button>
                        <button
                            onClick={() => router.push('/login')}
                            className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                        >
                            Go to Login
                        </button>
                    </div>

                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-md">
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                            <strong>Note:</strong> The admin credentials are read from your environment variables:
                            <br />• DEFAULT_ADMIN_EMAIL
                            <br />• DEFAULT_ADMIN_PASSWORD
                            <br />• DEFAULT_ADMIN_NAME
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSetupPage;
