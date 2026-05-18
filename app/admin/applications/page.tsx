"use client";
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import Link from 'next/link';

interface Application {
    id: string;
    status: string;
    appliedAt: string;
    candidate: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
    };
    job: {
        id: string;
        title: string;
        location: string;
        employer: {
            id: string;
            companyName: string;
            email: string;
        };
    };
}

interface ApplicationManagementData {
    applications: Application[];
    pagination: {
        page: number;
        limit: number;
        totalCount: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
    statusCounts: {
        pending: number;
        reviewed: number;
        shortlisted: number;
        rejected: number;
        hired: number;
    };
}

const ApplicationManagementPage = () => {
    const [data, setData] = useState<ApplicationManagementData | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [filters, setFilters] = useState({
        status: '',
        search: ''
    });

    useEffect(() => {
        fetchApplications();
    }, [currentPage, filters]);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: currentPage.toString(),
                limit: '10',
                ...filters
            });

            const response = await fetch(`/api/admin/applications?${params}`, {
                credentials: 'include'
            });

            if (response.ok) {
                const result = await response.json();
                setData(result);
            }
        } catch (error) {
            console.error('Error fetching applications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setCurrentPage(1);
    };

    const handleApplicationAction = async (applicationId: string, action: string, data?: any) => {
        try {
            const response = await fetch('/api/admin/applications', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ applicationId, action, data })
            });

            if (response.ok) {
                fetchApplications(); // Refresh the list
            } else {
                const error = await response.json();
                alert(`Error: ${error.error}`);
            }
        } catch (error) {
            console.error('Error performing application action:', error);
            alert('Failed to perform action');
        }
    };

    const getStatusBadgeColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'reviewed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
            case 'shortlisted': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
            case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case 'hired': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
        }
    };

    return (
        <AdminLayout>
            <div className="py-8 px-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                📋 Application Management
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                Review and manage job applications across the platform
                            </p>
                        </div>
                        <Link
                            href="/admin/dashboard"
                            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>

                    {/* Status Statistics */}
                    {data?.statusCounts && (
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                            <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4">
                                <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                    {data.statusCounts.pending}
                                </div>
                                <div className="text-sm text-yellow-700 dark:text-yellow-300">Pending</div>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                    {data.statusCounts.reviewed}
                                </div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">Reviewed</div>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900 rounded-lg p-4">
                                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                    {data.statusCounts.shortlisted}
                                </div>
                                <div className="text-sm text-purple-700 dark:text-purple-300">Shortlisted</div>
                            </div>
                            <div className="bg-red-50 dark:bg-red-900 rounded-lg p-4">
                                <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                                    {data.statusCounts.rejected}
                                </div>
                                <div className="text-sm text-red-700 dark:text-red-300">Rejected</div>
                            </div>
                            <div className="bg-green-50 dark:bg-green-900 rounded-lg p-4">
                                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                    {data.statusCounts.hired}
                                </div>
                                <div className="text-sm text-green-700 dark:text-green-300">Hired</div>
                            </div>
                        </div>
                    )}

                    {/* Filters */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Search
                                </label>
                                <input
                                    type="text"
                                    placeholder="Search by candidate or job..."
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Status
                                </label>
                                <select
                                    value={filters.status}
                                    onChange={(e) => handleFilterChange('status', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                                >
                                    <option value="">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="reviewed">Reviewed</option>
                                    <option value="shortlisted">Shortlisted</option>
                                    <option value="rejected">Rejected</option>
                                    <option value="hired">Hired</option>
                                </select>
                            </div>
                            <div className="flex items-end">
                                <button
                                    onClick={() => setFilters({ status: '', search: '' })}
                                    className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Applications Table */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                <p className="mt-2 text-gray-600 dark:text-gray-400">Loading applications...</p>
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Candidate
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Job Details
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Employer
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Applied
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                            {data?.applications.map((application) => (
                                                <tr key={application.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {application.candidate.firstName} {application.candidate.lastName}
                                                            </div>
                                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                                {application.candidate.email}
                                                            </div>
                                                            {application.candidate.phone && (
                                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                                    {application.candidate.phone}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {application.job.title}
                                                            </div>
                                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                                {application.job.location}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {application.job.employer.companyName}
                                                            </div>
                                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                                {application.job.employer.email}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(application.status)}`}>
                                                            {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {new Date(application.appliedAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <div className="flex space-x-2">
                                                            {application.status === 'pending' && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleApplicationAction(application.id, 'updateStatus', { status: 'reviewed' })}
                                                                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                                                                    >
                                                                        Review
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleApplicationAction(application.id, 'updateStatus', { status: 'shortlisted' })}
                                                                        className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
                                                                    >
                                                                        Shortlist
                                                                    </button>
                                                                </>
                                                            )}
                                                            {application.status === 'reviewed' && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleApplicationAction(application.id, 'updateStatus', { status: 'shortlisted' })}
                                                                        className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
                                                                    >
                                                                        Shortlist
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleApplicationAction(application.id, 'updateStatus', { status: 'hired' })}
                                                                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                                                                    >
                                                                        Hire
                                                                    </button>
                                                                </>
                                                            )}
                                                            {application.status === 'shortlisted' && (
                                                                <button
                                                                    onClick={() => handleApplicationAction(application.id, 'updateStatus', { status: 'hired' })}
                                                                    className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                                                                >
                                                                    Hire
                                                                </button>
                                                            )}
                                                            {!['rejected', 'hired'].includes(application.status) && (
                                                                <button
                                                                    onClick={() => handleApplicationAction(application.id, 'updateStatus', { status: 'rejected' })}
                                                                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                                                >
                                                                    Reject
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {data?.pagination && data.pagination.totalPages > 1 && (
                                    <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                                        <div className="flex-1 flex justify-between sm:hidden">
                                            <button
                                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                disabled={!data.pagination.hasPrev}
                                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Previous
                                            </button>
                                            <button
                                                onClick={() => setCurrentPage(prev => prev + 1)}
                                                disabled={!data.pagination.hasNext}
                                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Next
                                            </button>
                                        </div>
                                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                            <div>
                                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                                    Showing{' '}
                                                    <span className="font-medium">
                                                        {(data.pagination.page - 1) * data.pagination.limit + 1}
                                                    </span>{' '}
                                                    to{' '}
                                                    <span className="font-medium">
                                                        {Math.min(data.pagination.page * data.pagination.limit, data.pagination.totalCount)}
                                                    </span>{' '}
                                                    of{' '}
                                                    <span className="font-medium">{data.pagination.totalCount}</span>{' '}
                                                    results
                                                </p>
                                            </div>
                                            <div>
                                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                                    <button
                                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                        disabled={!data.pagination.hasPrev}
                                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        Previous
                                                    </button>
                                                    <button
                                                        onClick={() => setCurrentPage(prev => prev + 1)}
                                                        disabled={!data.pagination.hasNext}
                                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        Next
                                                    </button>
                                                </nav>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default ApplicationManagementPage;
