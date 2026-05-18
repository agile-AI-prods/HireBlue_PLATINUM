'use client';

import { useState, useEffect } from 'react';

interface Placement {
    id: string;
    status: string;
    createdAt: string;
    offerAcceptedAt: string;
    startDate?: string;
    guaranteeExpiresAt?: string;
    guaranteeDaysLeft: number;
    daysActive: number;
    annualCompensation: number;
    feeAmount: number;
    feePercentage: number;
    invoiceId?: string;
    candidate: {
        id: string;
        name: string;
        title: string;
        location: string;
        license: string;
        email: string;
    };
    employer: {
        id: string;
        companyName: string;
        location: string;
        industry: string;
        email: string;
    };
    recruiter?: {
        id: string;
        name: string;
        email: string;
    };
    job?: {
        id: string;
        title: string;
        trade: string;
        salaryRange?: string;
    };
    introduction?: {
        id: string;
        introducedAt: string;
        method: string;
    };
    msaSnapshot: any;
}

interface PlacementSummary {
    total: number;
    active: number;
    hired: number;
    replaced: number;
    refunded: number;
    totalRevenue: number;
    avgPlacementFee: number;
    inGuarantee: number;
}

export default function AdminPlacementsView() {
    const [placements, setPlacements] = useState<Placement[]>([]);
    const [summary, setSummary] = useState<PlacementSummary>({
        total: 0,
        active: 0,
        hired: 0,
        replaced: 0,
        refunded: 0,
        totalRevenue: 0,
        avgPlacementFee: 0,
        inGuarantee: 0
    });
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchPlacements();
    }, [currentPage, statusFilter]);

    const fetchPlacements = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                page: currentPage.toString(),
                limit: '20',
                ...(statusFilter !== 'all' && { status: statusFilter })
            });

            const response = await fetch(`/api/admin/placements?${queryParams}`);
            if (response.ok) {
                const result = await response.json();
                setPlacements(result.data.placements);
                setSummary(result.data.summary);
                setTotalPages(result.data.pagination.totalPages);
            }
        } catch (error) {
            console.error('Error fetching placements:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status.toLowerCase()) {
            case 'active': return 'bg-green-500 text-white';
            case 'hired': return 'bg-blue-500 text-white';
            case 'replaced': return 'bg-yellow-500 text-white';
            case 'refunded': return 'bg-red-500 text-white';
            case 'void': return 'bg-gray-500 text-white';
            default: return 'bg-gray-500 text-white';
        }
    };

    const getGuaranteeStatus = (guaranteeDaysLeft: number) => {
        if (guaranteeDaysLeft > 30) return { text: 'Safe', class: 'text-green-600' };
        if (guaranteeDaysLeft > 0) return { text: `${guaranteeDaysLeft}d left`, class: 'text-yellow-600' };
        return { text: 'Expired', class: 'text-gray-500' };
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-gray-600 dark:text-gray-400">Loading placements...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Platform Placements
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                        All successful placements across the platform
                    </p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{summary.total}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-green-600">{summary.active}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-blue-600">{summary.hired}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Hired</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-yellow-600">{summary.inGuarantee}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">In Guarantee</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-purple-600">{formatCurrency(summary.totalRevenue)}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-indigo-600">{formatCurrency(summary.avgPlacementFee)}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Avg Fee</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-yellow-600">{summary.replaced}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Replaced</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-red-600">{summary.refunded}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Refunded</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
                {['all', 'active', 'hired', 'replaced', 'refunded'].map((status) => (
                    <button
                        key={status}
                        onClick={() => {
                            setStatusFilter(status);
                            setCurrentPage(1);
                        }}
                        className={`px-4 py-2 rounded-lg transition-colors ${statusFilter === status
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                            }`}
                    >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                ))}
            </div>

            {/* Placements Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Candidate
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Employer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Recruiter
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Position
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Compensation
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Fee
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Guarantee
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Dates
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {placements.map((placement) => {
                                const guaranteeStatus = getGuaranteeStatus(placement.guaranteeDaysLeft);

                                return (
                                    <tr key={placement.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {placement.candidate.name}
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    {placement.candidate.title}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    {placement.candidate.license}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {placement.employer.companyName}
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    {placement.employer.industry}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    {placement.employer.location}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {placement.recruiter ? (
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {placement.recruiter.name}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        {placement.recruiter.email}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-400">Direct</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {placement.job ? (
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {placement.job.title}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        {placement.job.trade}
                                                    </div>
                                                    {placement.job.salaryRange && (
                                                        <div className="text-xs text-gray-400">
                                                            {placement.job.salaryRange}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-400">N/A</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                {formatCurrency(placement.annualCompensation)}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Annual
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-green-600">
                                                {formatCurrency(placement.feeAmount)}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {placement.feePercentage}%
                                            </div>
                                            {placement.invoiceId && (
                                                <div className="text-xs text-blue-500">
                                                    Invoiced
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(placement.status)}`}>
                                                {placement.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className={`text-sm font-medium ${guaranteeStatus.class}`}>
                                                {guaranteeStatus.text}
                                            </div>
                                            {placement.guaranteeExpiresAt && (
                                                <div className="text-xs text-gray-500">
                                                    Until {formatDate(placement.guaranteeExpiresAt)}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                            <div>
                                                <strong>Started:</strong> {placement.startDate ? formatDate(placement.startDate) : 'TBD'}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Placed: {formatDate(placement.createdAt)}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {placement.daysActive} days active
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="bg-white dark:bg-gray-800 px-4 py-3 border-t border-gray-200 dark:border-gray-700 sm:px-6">
                        <div className="flex items-center justify-between">
                            <div className="flex-1 flex justify-between sm:hidden">
                                <button
                                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                    disabled={currentPage === 1}
                                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                    disabled={currentPage === totalPages}
                                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                        Showing page <span className="font-medium">{currentPage}</span> of{' '}
                                        <span className="font-medium">{totalPages}</span>
                                    </p>
                                </div>
                                <div>
                                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                        <button
                                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                            disabled={currentPage === 1}
                                            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                        >
                                            Previous
                                        </button>
                                        <button
                                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                            disabled={currentPage === totalPages}
                                            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                        >
                                            Next
                                        </button>
                                    </nav>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
