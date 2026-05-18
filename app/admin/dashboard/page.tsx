"use client";
import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import Link from 'next/link';

const AdminDashboardPage = () => {
    return (
        <AdminLayout>
            <div className="py-8 px-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        🛠️ Admin Dashboard
                    </h1>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Recruiter Management */}
                        <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">👥</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                                        Recruiter Management
                                    </h3>
                                    <p className="text-sm text-blue-700 dark:text-blue-300">
                                        Create and manage recruiter accounts
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/recruiters"
                                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                            >
                                Manage Recruiters
                            </Link>
                        </div>

                        {/* User Management */}
                        <div className="bg-green-50 dark:bg-green-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">👤</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">
                                        User Management
                                    </h3>
                                    <p className="text-sm text-green-700 dark:text-green-300">
                                        Manage all platform users
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/users"
                                className="inline-block px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                            >
                                Manage Users
                            </Link>
                        </div>

                        {/* System Analytics */}
                        <div className="bg-purple-50 dark:bg-purple-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">📊</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-100">
                                        System Analytics
                                    </h3>
                                    <p className="text-sm text-purple-700 dark:text-purple-300">
                                        Platform performance metrics
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/analytics"
                                className="inline-block px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                            >
                                View Analytics
                            </Link>
                        </div>

                        {/* Job Management */}
                        <div className="bg-orange-50 dark:bg-orange-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">💼</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-orange-900 dark:text-orange-100">
                                        Job Management
                                    </h3>
                                    <p className="text-sm text-orange-700 dark:text-orange-300">
                                        Monitor and manage job postings
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/jobs"
                                className="inline-block px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
                            >
                                Manage Jobs
                            </Link>
                        </div>

                        {/* Application Management */}
                        <div className="bg-red-50 dark:bg-red-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">📋</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-red-900 dark:text-red-100">
                                        Application Management
                                    </h3>
                                    <p className="text-sm text-red-700 dark:text-red-300">
                                        Review and manage applications
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/applications"
                                className="inline-block px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                            >
                                Manage Applications
                            </Link>
                        </div>

                        {/* System Settings */}
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-600 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">⚙️</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        System Settings
                                    </h3>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                        Configure platform settings
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/settings"
                                className="inline-block px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                            >
                                System Settings
                            </Link>
                        </div>

                        {/* Market Heatmap */}
                        <div className="bg-cyan-50 dark:bg-cyan-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">🗺️</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-cyan-900 dark:text-cyan-100">
                                        Market Heatmap
                                    </h3>
                                    <p className="text-sm text-cyan-700 dark:text-cyan-300">
                                        Visualize candidate-job matches
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/heatmap"
                                className="inline-block px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors"
                            >
                                View Heatmap
                            </Link>
                        </div>

                        {/* Seed Jobs (Admin Tool) */}
                        <div className="bg-indigo-50 dark:bg-indigo-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">🌱</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-indigo-900 dark:text-indigo-100">
                                        Seed Sample Jobs
                                    </h3>
                                    <p className="text-sm text-indigo-700 dark:text-indigo-300">
                                        Generate test data for matching
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/seed-jobs"
                                className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                            >
                                Seed Jobs
                            </Link>
                        </div>

                        {/* Recalculate Matches */}
                        <div className="bg-teal-50 dark:bg-teal-900 rounded-lg p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-teal-100 dark:bg-teal-800 rounded-full flex items-center justify-center mr-4">
                                    <span className="text-2xl">🔄</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-teal-900 dark:text-teal-100">
                                        Recalculate Matches
                                    </h3>
                                    <p className="text-sm text-teal-700 dark:text-teal-300">
                                        Refresh all match scores
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/recalculate-matches"
                                className="inline-block px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
                            >
                                Recalculate All
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminDashboardPage;
