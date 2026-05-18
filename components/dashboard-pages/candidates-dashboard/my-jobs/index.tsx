"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import DashboardCandidatesSidebar from "../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import MobileMenu from "../../../header/MobileMenu";
import RoleGuard from "../../../common/RoleGuard";

interface UnifiedJob {
    id: string;
    source: 'application' | 'offer';
    sourceLabel: string;
    status: string;
    statusLabel: string;
    appliedAt: string;
    company: {
        name: string;
        location: string;
        industry: string;
    };
    job: {
        title: string;
        location: string;
        salary: number;
        salaryRange: string;
    };
    recruiter?: {
        name: string;
        email: string;
    } | null;
    canRespond: boolean;
    isExpired: boolean;
    daysLeft: number;
    introductionId?: string;
}

interface JobSummary {
    total: number;
    applications: number;
    offers: number;
    active: number;
    completed: number;
    closed: number;
    pendingResponse: number;
}

const MyJobsPage = () => {
    const { data: session } = useSession();
    const [jobs, setJobs] = useState<UnifiedJob[]>([]);
    const [summary, setSummary] = useState<JobSummary>({
        total: 0,
        applications: 0,
        offers: 0,
        active: 0,
        completed: 0,
        closed: 0,
        pendingResponse: 0
    });
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [sourceFilter, setSourceFilter] = useState('all');

    useEffect(() => {
        if (session?.user) {
            fetchJobs();
        }
    }, [session?.user, statusFilter, sourceFilter]);

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                status: statusFilter,
                source: sourceFilter
            });

            const response = await fetch(`/api/candidates/my-jobs?${queryParams}`);

            if (response.ok) {
                const result = await response.json();
                setJobs(result.data.jobs);
                setSummary(result.data.summary);
            } else {
                console.error('Failed to fetch jobs');
                setJobs([]);
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
            setJobs([]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string, source: string) => {
        const badges: Record<string, string> = {
            // Application statuses
            'applied': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
            'pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
            'reviewed': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400',
            'shortlisted': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
            'approved': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',

            // Introduction/Offer statuses
            'accepted': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
            'offered': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
            'hired': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400',

            // Common statuses
            'rejected': 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
            'expired': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
        };
        return badges[status] || 'bg-gray-100 text-gray-800';
    };

    const getSourceBadge = (source: string) => {
        return source === 'application'
            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
            : 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
    };

    const getSourceIcon = (source: string) => {
        return source === 'application' ? '📝' : '🤝';
    };

    const getStatusIcon = (status: string) => {
        const icons: Record<string, string> = {
            'applied': '📤',
            'pending': '⏳',
            'reviewed': '👀',
            'shortlisted': '⭐',
            'approved': '✅',
            'accepted': '👍',
            'offered': '📋',
            'hired': '🎉',
            'rejected': '❌',
            'expired': '⏰'
        };
        return icons[status] || '📄';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const statusOptions = [
        { value: 'all', label: 'All Jobs', count: summary.total },
        { value: 'active', label: 'Active', count: summary.active },
        { value: 'completed', label: 'Completed', count: summary.completed },
        { value: 'closed', label: 'Closed', count: summary.closed }
    ];

    const sourceOptions = [
        { value: 'all', label: 'All Sources', count: summary.total },
        { value: 'application', label: 'My Applications', count: summary.applications },
        { value: 'offer', label: 'Recruiter Offers', count: summary.offers }
    ];

    return (
        <RoleGuard allowedRoles={['candidate']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <MobileMenu />
                <DashboardCandidatesSidebar />

                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="My Jobs" />
                        <MenuToggler />

                        {/* Summary Stats */}
                        <div className="row mb-4">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content p-4">
                                        <div className="row">
                                            <div className="col-lg-2 col-md-4 col-sm-6 mb-3">
                                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">📊</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                                                {summary.total}
                                                            </h3>
                                                            <p className="text-sm text-blue-600 dark:text-blue-400">
                                                                Total Jobs
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-2 col-md-4 col-sm-6 mb-3">
                                                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">⚡</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                                {summary.active}
                                                            </h3>
                                                            <p className="text-sm text-green-600 dark:text-green-400">
                                                                Active
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-2 col-md-4 col-sm-6 mb-3">
                                                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">📋</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                                                {summary.pendingResponse}
                                                            </h3>
                                                            <p className="text-sm text-purple-600 dark:text-purple-400">
                                                                Need Response
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-2 col-md-4 col-sm-6 mb-3">
                                                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-lg border border-emerald-200 dark:border-emerald-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">🎉</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                                                {summary.completed}
                                                            </h3>
                                                            <p className="text-sm text-emerald-600 dark:text-emerald-400">
                                                                Completed
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-2 col-md-4 col-sm-6 mb-3">
                                                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-lg border border-indigo-200 dark:border-indigo-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">📝</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                                                {summary.applications}
                                                            </h3>
                                                            <p className="text-sm text-indigo-600 dark:text-indigo-400">
                                                                Applications
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-2 col-md-4 col-sm-6 mb-3">
                                                <div className="bg-pink-50 dark:bg-pink-900/20 p-4 rounded-lg border border-pink-200 dark:border-pink-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">🤝</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-pink-600 dark:text-pink-400">
                                                                {summary.offers}
                                                            </h3>
                                                            <p className="text-sm text-pink-600 dark:text-pink-400">
                                                                Offers
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="row mb-4">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content p-4">
                                        <div className="flex flex-wrap gap-4">
                                            {/* Status Filters */}
                                            <div className="flex flex-wrap gap-2">
                                                <span className="text-sm font-medium text-gray-600 dark:text-gray-400 self-center mr-2">Status:</span>
                                                {statusOptions.map((option) => (
                                                    <button
                                                        key={option.value}
                                                        onClick={() => setStatusFilter(option.value)}
                                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === option.value
                                                            ? 'bg-blue-600 text-white'
                                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                                            }`}
                                                    >
                                                        {option.label}
                                                        <span className="bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs">
                                                            {option.count}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>

                                            {/* Source Filters */}
                                            <div className="flex flex-wrap gap-2">
                                                <span className="text-sm font-medium text-gray-600 dark:text-gray-400 self-center mr-2">Source:</span>
                                                {sourceOptions.map((option) => (
                                                    <button
                                                        key={option.value}
                                                        onClick={() => setSourceFilter(option.value)}
                                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sourceFilter === option.value
                                                            ? 'bg-purple-600 text-white'
                                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                                            }`}
                                                    >
                                                        {option.label}
                                                        <span className="bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs">
                                                            {option.count}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Jobs List */}
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-title">
                                        <h4 className="dark:text-white">
                                            My Jobs
                                            {statusFilter !== 'all' && (
                                                <span className="ml-2 text-sm font-normal text-gray-500 capitalize">
                                                    • {statusFilter}
                                                </span>
                                            )}
                                            {sourceFilter !== 'all' && (
                                                <span className="ml-2 text-sm font-normal text-gray-500 capitalize">
                                                    • {sourceFilter === 'application' ? 'Applications' : 'Offers'}
                                                </span>
                                            )}
                                        </h4>
                                    </div>
                                    <div className="widget-content">
                                        {loading ? (
                                            <div className="text-center py-5">
                                                <div className="spinner-border text-primary" role="status">
                                                    <span className="visually-hidden">Loading...</span>
                                                </div>
                                                <p className="mt-3 text-muted">Loading jobs...</p>
                                            </div>
                                        ) : jobs.length === 0 ? (
                                            <div className="text-center py-5">
                                                <i className="la la-briefcase text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                                <h5 className="dark:text-white">No Jobs Found</h5>
                                                <p className="text-muted dark:text-gray-400 mb-4">
                                                    {statusFilter === 'all' && sourceFilter === 'all'
                                                        ? "You haven't applied to any jobs or received any offers yet."
                                                        : `No jobs found with the selected filters.`
                                                    }
                                                </p>
                                                <div className="flex gap-2 justify-center">
                                                    <Link href="/jobs" className="btn btn-primary">
                                                        Browse Jobs
                                                    </Link>
                                                    {(statusFilter !== 'all' || sourceFilter !== 'all') && (
                                                        <button
                                                            onClick={() => {
                                                                setStatusFilter('all');
                                                                setSourceFilter('all');
                                                            }}
                                                            className="btn btn-outline-secondary"
                                                        >
                                                            Clear Filters
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="row">
                                                {jobs.map((job) => (
                                                    <div key={job.id} className="col-lg-6 col-md-12 mb-4">
                                                        <div className="bg-white dark:bg-gray-700 rounded-lg p-6 shadow-md border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-shadow">
                                                            {/* Header */}
                                                            <div className="flex justify-between items-start mb-4">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSourceBadge(job.source)}`}>
                                                                        {getSourceIcon(job.source)} {job.sourceLabel}
                                                                    </span>
                                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(job.status, job.source)}`}>
                                                                        {getStatusIcon(job.status)} {job.statusLabel}
                                                                    </span>
                                                                    {job.canRespond && (
                                                                        <span className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                                                                            {job.daysLeft} days left
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                    {formatDate(job.appliedAt)}
                                                                </div>
                                                            </div>

                                                            {/* Job Info */}
                                                            <div className="mb-4">
                                                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                                                    {job.job.title}
                                                                </h3>
                                                                <p className="text-gray-600 dark:text-gray-400 mb-2">
                                                                    {job.company.name}
                                                                </p>
                                                                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                                                                    <span>📍 {job.job.location}</span>
                                                                    <span>💰 {job.job.salaryRange}</span>
                                                                </div>
                                                            </div>

                                                            {/* Recruiter Info */}
                                                            {job.recruiter && (
                                                                <div className="mb-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded">
                                                                    <div className="flex items-center justify-between">
                                                                        <div>
                                                                            <p className="text-xs text-purple-700 dark:text-purple-300 font-medium">
                                                                                Recruiter: {job.recruiter.name}
                                                                            </p>
                                                                        </div>
                                                                        <Link
                                                                            href={`/candidates-dashboard/messages?recruiterId=${job.recruiter.email}`}
                                                                            className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded transition-colors"
                                                                        >
                                                                            💬 Message
                                                                        </Link>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Action Buttons */}
                                                            <div className="flex gap-2">
                                                                {job.canRespond && job.introductionId && (
                                                                    <Link
                                                                        href={`/candidates-dashboard/job-offer/${job.introductionId}`}
                                                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-center text-sm font-medium transition-colors"
                                                                    >
                                                                        🎉 Respond to Offer
                                                                    </Link>
                                                                )}
                                                                {!job.canRespond && job.introductionId && (
                                                                    <Link
                                                                        href={`/candidates-dashboard/job-offer/${job.introductionId}`}
                                                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-center text-sm font-medium transition-colors"
                                                                    >
                                                                        👁️ View Details
                                                                    </Link>
                                                                )}
                                                                {job.source === 'application' && (
                                                                    <div className="flex-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded text-center text-sm font-medium">
                                                                        Direct Application
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </RoleGuard>
    );
};

export default MyJobsPage;
