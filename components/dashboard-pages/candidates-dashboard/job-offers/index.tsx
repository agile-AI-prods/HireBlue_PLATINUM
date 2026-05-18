"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import DashboardCandidatesSidebar from "../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import MobileMenu from "../../../header/MobileMenu";
import RoleGuard from "../../../common/RoleGuard";

interface JobOffer {
    id: string;
    status: string;
    employer: {
        name: string;
        location: string;
        industry: string;
        size: string;
    };
    job: {
        title: string;
        salary: number;
        location: string;
        shiftPatterns: string[];
        benefits: string[];
        description?: string;
    };
    recruiter?: {
        name: string;
        email: string;
    };
    offerDetails: {
        introducedAt: string;
        offeredAt: string;
        expiresAt: string;
        isExpired: boolean;
        startDate: string;
        daysLeft: number;
    };
}

interface OfferSummary {
    total: number;
    active: number;
    expired: number;
    accepted: number;
    declined: number;
}

const JobOffersPage = () => {
    const { data: session } = useSession();
    const [offers, setOffers] = useState<JobOffer[]>([]);
    const [summary, setSummary] = useState<OfferSummary>({
        total: 0,
        active: 0,
        expired: 0,
        accepted: 0,
        declined: 0
    });
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('offered');

    useEffect(() => {
        if (session?.user) {
            fetchOffers();
        }
    }, [session?.user, statusFilter]);

    const fetchOffers = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                status: statusFilter
            });

            const response = await fetch(`/api/candidates/offers?${queryParams}`);

            if (response.ok) {
                const result = await response.json();
                setOffers(result.data.offers);
                setSummary(result.data.summary);
            } else {
                console.error('Failed to fetch job offers');
                setOffers([]);
            }
        } catch (error) {
            console.error('Error fetching job offers:', error);
            setOffers([]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            offered: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
            expired: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
            hired: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
            rejected: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
        };
        return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
    };

    const getStatusIcon = (status: string) => {
        const icons = {
            offered: '📋',
            expired: '⏰',
            hired: '🎉',
            rejected: '❌'
        };
        return icons[status as keyof typeof icons] || '📄';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const statusOptions = [
        { value: 'offered', label: 'Active Offers', count: summary.active },
        { value: 'all', label: 'All Offers', count: summary.total },
        { value: 'hired', label: 'Accepted', count: summary.accepted },
        { value: 'rejected', label: 'Declined', count: summary.declined }
    ];

    return (
        <RoleGuard allowedRoles={['candidate']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <MobileMenu />
                <DashboardCandidatesSidebar />

                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Job Offers" />
                        <MenuToggler />

                        {/* Summary Stats */}
                        <div className="row mb-4">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content p-4">
                                        <div className="row">
                                            <div className="col-lg-3 col-md-6 mb-3">
                                                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">📋</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                                                {summary.active}
                                                            </h3>
                                                            <p className="text-sm text-purple-600 dark:text-purple-400">
                                                                Active Offers
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-3 col-md-6 mb-3">
                                                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">🎉</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                                {summary.accepted}
                                                            </h3>
                                                            <p className="text-sm text-green-600 dark:text-green-400">
                                                                Accepted
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-3 col-md-6 mb-3">
                                                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-700">
                                                    <div className="flex items-center">
                                                        <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center mr-3">
                                                            <span className="text-white text-xl">⏰</span>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-2xl font-bold text-red-600 dark:text-red-400">
                                                                {summary.expired}
                                                            </h3>
                                                            <p className="text-sm text-red-600 dark:text-red-400">
                                                                Expired
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-3 col-md-6 mb-3">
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
                                                                Total Offers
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
                                        <div className="flex flex-wrap gap-2">
                                            {statusOptions.map((option) => (
                                                <button
                                                    key={option.value}
                                                    onClick={() => setStatusFilter(option.value)}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === option.value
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
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Job Offers List */}
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-title">
                                        <h4 className="dark:text-white">
                                            Job Offers
                                            {statusFilter !== 'all' && (
                                                <span className="ml-2 text-sm font-normal text-gray-500 capitalize">
                                                    • {statusFilter === 'offered' ? 'Active' : statusFilter}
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
                                                <p className="mt-3 text-muted">Loading job offers...</p>
                                            </div>
                                        ) : offers.length === 0 ? (
                                            <div className="text-center py-5">
                                                <i className="la la-briefcase text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                                <h5 className="dark:text-white">
                                                    {statusFilter === 'offered' ? 'No Active Job Offers' : `No ${statusFilter} Job Offers`}
                                                </h5>
                                                <p className="text-muted dark:text-gray-400 mb-4">
                                                    {statusFilter === 'offered'
                                                        ? "You don't have any active job offers at the moment."
                                                        : `No job offers with status "${statusFilter}" found.`
                                                    }
                                                </p>
                                                {statusFilter !== 'all' && (
                                                    <button
                                                        onClick={() => setStatusFilter('all')}
                                                        className="btn btn-primary"
                                                    >
                                                        View All Offers
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="row">
                                                {offers.map((offer) => (
                                                    <div key={offer.id} className="col-lg-6 col-md-12 mb-4">
                                                        <div className="bg-white dark:bg-gray-700 rounded-lg p-6 shadow-md border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-shadow">
                                                            {/* Header */}
                                                            <div className="flex justify-between items-start mb-4">
                                                                <div className="flex items-center gap-2">
                                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(offer.status)}`}>
                                                                        {getStatusIcon(offer.status)} {offer.status.toUpperCase()}
                                                                    </span>
                                                                    {offer.status === 'offered' && !offer.offerDetails.isExpired && (
                                                                        <span className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                                                                            {offer.offerDetails.daysLeft} days left
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                    {formatDate(offer.offerDetails.offeredAt)}
                                                                </div>
                                                            </div>

                                                            {/* Job Info */}
                                                            <div className="mb-4">
                                                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                                                    {offer.job.title}
                                                                </h3>
                                                                <p className="text-gray-600 dark:text-gray-400 mb-2">
                                                                    {offer.employer.name}
                                                                </p>
                                                                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                                                                    <span>📍 {offer.job.location}</span>
                                                                    <span>💰 ${offer.job.salary.toLocaleString()}/year</span>
                                                                </div>
                                                            </div>

                                                            {/* Company Info */}
                                                            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                                                                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400">
                                                                    <div><strong>Industry:</strong> {offer.employer.industry}</div>
                                                                    <div><strong>Size:</strong> {offer.employer.size}</div>
                                                                </div>
                                                            </div>

                                                            {/* Action Buttons */}
                                                            <div className="flex gap-2">
                                                                {offer.status === 'offered' && !offer.offerDetails.isExpired && (
                                                                    <Link
                                                                        href={`/candidates-dashboard/job-offer/${offer.id}`}
                                                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-center text-sm font-medium transition-colors"
                                                                    >
                                                                        🎉 View & Respond
                                                                    </Link>
                                                                )}
                                                                {(offer.status === 'expired' || offer.status === 'hired' || offer.status === 'rejected') && (
                                                                    <Link
                                                                        href={`/candidates-dashboard/job-offer/${offer.id}`}
                                                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-center text-sm font-medium transition-colors"
                                                                    >
                                                                        👁️ View Details
                                                                    </Link>
                                                                )}
                                                                {offer.recruiter && (
                                                                    <Link
                                                                        href={`/candidates-dashboard/messages?recruiterId=${offer.recruiter.email}`}
                                                                        className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500 rounded text-sm font-medium transition-colors"
                                                                        title="Contact recruiter"
                                                                    >
                                                                        💬
                                                                    </Link>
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

export default JobOffersPage;
