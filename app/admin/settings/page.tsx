"use client";
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import Link from 'next/link';

interface SystemSettingsData {
    statistics: {
        totalUsers: number;
        totalJobs: number;
        totalApplications: number;
        totalPlacements: number;
        activeRecruiters: number;
        recentRegistrations: number;
    };
    systemHealth: {
        databaseStatus: string;
        uptime: string;
        avgResponseTime: string;
        totalApiCalls: number;
        errorRate: string;
        activeUsers: number;
    };
    platformConfig: {
        allowNewRegistrations: boolean;
        requireEmailVerification: boolean;
        allowJobPosting: boolean;
        allowApplicationSubmission: boolean;
        maintenanceMode: boolean;
        maxFileUploadSize: string;
        supportedFileTypes: string[];
        emailNotifications: boolean;
        smsNotifications: boolean;
    };
    systemLogs: Array<{
        id: string;
        timestamp: string;
        level: string;
        message: string;
        details: string;
    }>;
}

const SystemSettingsPage = () => {
    const [data, setData] = useState<SystemSettingsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/admin/settings', {
                credentials: 'include'
            });

            if (response.ok) {
                const result = await response.json();
                setData(result.data);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateSetting = async (setting: string, value: boolean) => {
        try {
            setSaving(true);
            const response = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ setting, value })
            });

            if (response.ok) {
                // Update local state
                if (data) {
                    setData({
                        ...data,
                        platformConfig: {
                            ...data.platformConfig,
                            [setting]: value
                        }
                    });
                }
            } else {
                const error = await response.json();
                alert(`Error: ${error.error}`);
            }
        } catch (error) {
            console.error('Error updating setting:', error);
            alert('Failed to update setting');
        } finally {
            setSaving(false);
        }
    };

    const getLogLevelColor = (level: string) => {
        switch (level) {
            case 'error': return 'text-red-600 dark:text-red-400';
            case 'warning': return 'text-yellow-600 dark:text-yellow-400';
            case 'info': return 'text-blue-600 dark:text-blue-400';
            default: return 'text-gray-600 dark:text-gray-400';
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div>
                    <div className="max-w-7xl mx-auto py-8 px-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                            <div className="text-center">
                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                <p className="mt-2 text-gray-600 dark:text-gray-400">Loading system settings...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div>
                <div className="max-w-7xl mx-auto py-8 px-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    ⚙️ System Settings
                                </h1>
                                <p className="text-gray-600 dark:text-gray-400">
                                    Configure platform settings and monitor system health
                                </p>
                            </div>
                            <Link
                                href="/admin/dashboard"
                                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                            >
                                ← Back to Dashboard
                            </Link>
                        </div>

                        {/* System Statistics */}
                        {data?.statistics && (
                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                                <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                        {data.statistics.totalUsers}
                                    </div>
                                    <div className="text-sm text-blue-700 dark:text-blue-300">Total Users</div>
                                </div>
                                <div className="bg-green-50 dark:bg-green-900 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                        {data.statistics.totalJobs}
                                    </div>
                                    <div className="text-sm text-green-700 dark:text-green-300">Total Jobs</div>
                                </div>
                                <div className="bg-purple-50 dark:bg-purple-900 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                        {data.statistics.totalApplications}
                                    </div>
                                    <div className="text-sm text-purple-700 dark:text-purple-300">Applications</div>
                                </div>
                                <div className="bg-orange-50 dark:bg-orange-900 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                        {data.statistics.totalPlacements}
                                    </div>
                                    <div className="text-sm text-orange-700 dark:text-orange-300">Placements</div>
                                </div>
                                <div className="bg-cyan-50 dark:bg-cyan-900 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                                        {data.statistics.activeRecruiters}
                                    </div>
                                    <div className="text-sm text-cyan-700 dark:text-cyan-300">Active Recruiters</div>
                                </div>
                                <div className="bg-pink-50 dark:bg-pink-900 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-pink-600 dark:text-pink-400">
                                        {data.statistics.recentRegistrations}
                                    </div>
                                    <div className="text-sm text-pink-700 dark:text-pink-300">New This Week</div>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* System Health */}
                            {data?.systemHealth && (
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                        🏥 System Health
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600 dark:text-gray-400">Database Status</span>
                                            <span className="text-green-600 dark:text-green-400 font-medium">
                                                {data.systemHealth.databaseStatus}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600 dark:text-gray-400">Uptime</span>
                                            <span className="text-green-600 dark:text-green-400 font-medium">
                                                {data.systemHealth.uptime}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600 dark:text-gray-400">Avg Response Time</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-medium">
                                                {data.systemHealth.avgResponseTime}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600 dark:text-gray-400">Total API Calls</span>
                                            <span className="text-gray-900 dark:text-white font-medium">
                                                {data.systemHealth.totalApiCalls.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600 dark:text-gray-400">Error Rate</span>
                                            <span className="text-red-600 dark:text-red-400 font-medium">
                                                {data.systemHealth.errorRate}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600 dark:text-gray-400">Active Users</span>
                                            <span className="text-purple-600 dark:text-purple-400 font-medium">
                                                {data.systemHealth.activeUsers}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Platform Configuration */}
                            {data?.platformConfig && (
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                        🔧 Platform Configuration
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    Allow New Registrations
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    Enable/disable new user registrations
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => updateSetting('allowNewRegistrations', !data.platformConfig.allowNewRegistrations)}
                                                disabled={saving}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${data.platformConfig.allowNewRegistrations ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                                                    }`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${data.platformConfig.allowNewRegistrations ? 'translate-x-6' : 'translate-x-1'
                                                        }`}
                                                />
                                            </button>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    Email Verification Required
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    Require email verification for new accounts
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => updateSetting('requireEmailVerification', !data.platformConfig.requireEmailVerification)}
                                                disabled={saving}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${data.platformConfig.requireEmailVerification ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                                                    }`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${data.platformConfig.requireEmailVerification ? 'translate-x-6' : 'translate-x-1'
                                                        }`}
                                                />
                                            </button>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    Allow Job Posting
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    Enable/disable job posting functionality
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => updateSetting('allowJobPosting', !data.platformConfig.allowJobPosting)}
                                                disabled={saving}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${data.platformConfig.allowJobPosting ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                                                    }`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${data.platformConfig.allowJobPosting ? 'translate-x-6' : 'translate-x-1'
                                                        }`}
                                                />
                                            </button>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    Allow Application Submission
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    Enable/disable job application submissions
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => updateSetting('allowApplicationSubmission', !data.platformConfig.allowApplicationSubmission)}
                                                disabled={saving}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${data.platformConfig.allowApplicationSubmission ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                                                    }`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${data.platformConfig.allowApplicationSubmission ? 'translate-x-6' : 'translate-x-1'
                                                        }`}
                                                />
                                            </button>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    Maintenance Mode
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    Put the platform in maintenance mode
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => updateSetting('maintenanceMode', !data.platformConfig.maintenanceMode)}
                                                disabled={saving}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${data.platformConfig.maintenanceMode ? 'bg-red-600' : 'bg-gray-200 dark:bg-gray-700'
                                                    }`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${data.platformConfig.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                                                        }`}
                                                />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* System Logs */}
                        {data?.systemLogs && (
                            <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                    📋 Recent System Logs
                                </h3>
                                <div className="space-y-3">
                                    {data.systemLogs.map((log) => (
                                        <div key={log.id} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                            <div className="flex-shrink-0">
                                                <div className={`w-2 h-2 rounded-full ${log.level === 'error' ? 'bg-red-500' :
                                                    log.level === 'warning' ? 'bg-yellow-500' :
                                                        'bg-blue-500'
                                                    }`}></div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <p className={`text-sm font-medium ${getLogLevelColor(log.level)}`}>
                                                        {log.message}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {new Date(log.timestamp).toLocaleString()}
                                                    </p>
                                                </div>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    {log.details}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default SystemSettingsPage;
