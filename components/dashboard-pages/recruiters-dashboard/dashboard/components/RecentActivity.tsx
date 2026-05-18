"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface Introduction {
    id: string;
    candidateName: string;
    candidateTitle: string;
    candidateLocation: string;
    candidateLicense: string;
    companyName: string;
    companyLocation: string;
    introducedAt: string;
    method: string;
    daysAgo: number;
}

interface Placement {
    id: string;
    feeCents: number;
    feeAmount: number;
    offerAcceptedAt: string;
    startDate: string;
    status: string;
    daysAgo: number;
}

const RecentActivity = () => {
    const { data: session } = useSession();
    const [recentIntroductions, setRecentIntroductions] = useState<Introduction[]>([]);
    const [recentPlacements, setRecentPlacements] = useState<Placement[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'introductions' | 'placements'>('introductions');

    useEffect(() => {
        if (session?.user?.id) {
            fetchRecentActivity();
        }
    }, [session?.user?.id]);

    const fetchRecentActivity = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/dashboard-stats', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setRecentIntroductions(result.data.recentIntroductions || []);
                setRecentPlacements(result.data.recentPlacements || []);
            }
        } catch (error) {
            console.error('Error fetching recent activity:', error);
        } finally {
            setLoading(false);
        }
    };

    const getMethodBadgeClass = (method: string) => {
        switch (method.toLowerCase()) {
            case 'submitted': return 'bg-blue-500 text-white';
            case 'shared': return 'bg-yellow-500 text-white';
            case 'presented': return 'bg-green-500 text-white';
            default: return 'bg-gray-500 text-white';
        }
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status.toLowerCase()) {
            case 'hired': return 'bg-green-500 text-white';
            case 'replaced': return 'bg-yellow-500 text-white';
            case 'refunded': return 'bg-red-500 text-white';
            case 'void': return 'bg-gray-500 text-white';
            default: return 'bg-blue-500 text-white';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="text-center p-4">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2 text-muted">Loading recent activity...</p>
            </div>
        );
    }

    return (
        <div className="tabs-box dark:text-white">
            <div className="widget-title">
                <h4 className="dark:text-white">Recent Activity</h4>
            </div>

            <div className="widget-content dark:text-white">
                {/* Tab Navigation */}
                <div className="flex border-b border-gray-200 dark:border-gray-600 mb-4">
                    <button
                        className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'introductions'
                            ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-gray-700'
                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                            }`}
                        onClick={() => setActiveTab('introductions')}
                        type="button"
                    >
                        <i className="la la-handshake me-2"></i>
                        Recent Introductions ({recentIntroductions.length})
                    </button>
                    <button
                        className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'placements'
                            ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-gray-700'
                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                            }`}
                        onClick={() => setActiveTab('placements')}
                        type="button"
                    >
                        <i className="la la-trophy me-2"></i>
                        Recent Placements ({recentPlacements.length})
                    </button>
                </div>

                {/* Tab Content */}
                <div className="tab-content">
                    {/* Introductions Tab */}
                    {activeTab === 'introductions' && (
                        <div className="tab-pane fade show active">
                            {recentIntroductions.length > 0 ? (
                                <div className="activity-list">
                                    {recentIntroductions.map((intro) => (
                                        <div key={intro.id} className="activity-item border-bottom pb-3 mb-3 dark:border-gray-600">
                                            <div className="d-flex justify-content-between align-items-start">
                                                <div className="flex-grow-1">
                                                    <div className="d-flex align-items-center mb-2">
                                                        <h6 className="mb-0 me-2 dark:text-white">{intro.candidateName}</h6>
                                                        <span className={`badge ${getMethodBadgeClass(intro.method)} me-2`}>
                                                            {intro.method}
                                                        </span>
                                                    </div>
                                                    <p className="text-muted dark:text-gray-400 mb-1">
                                                        <strong>{intro.candidateTitle}</strong> at <strong>{intro.companyName}</strong>
                                                    </p>
                                                    <div className="small text-muted dark:text-gray-400">
                                                        <i className="la la-map-marker me-1"></i>
                                                        {intro.candidateLocation} → {intro.companyLocation}
                                                        <span className="ms-3">
                                                            <i className="la la-certificate me-1"></i>
                                                            {intro.candidateLicense}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-end">
                                                    <small className="text-muted dark:text-gray-400">
                                                        {intro.daysAgo === 0 ? 'Today' : `${intro.daysAgo} days ago`}
                                                    </small>
                                                    <div className="mt-1">
                                                        <Link
                                                            href={`/recruiters-dashboard/introductions/${intro.id}`}
                                                            className="btn btn-sm btn-outline-primary"
                                                        >
                                                            View Details
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="text-center">
                                        <Link href="/recruiters-dashboard/introductions" className="btn btn-outline-primary">
                                            View All Introductions
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <i className="la la-handshake text-muted mb-3" style={{ fontSize: '3rem' }}></i>
                                    <p className="text-muted dark:text-gray-400 mb-3">No recent introductions found.</p>
                                    <Link href="/recruiters-dashboard/candidate-search" className="btn btn-primary">
                                        <i className="la la-search me-2"></i>
                                        Find Candidates to Introduce
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Placements Tab */}
                    {activeTab === 'placements' && (
                        <div className="tab-pane fade show active">
                            {recentPlacements.length > 0 ? (
                                <div className="activity-list">
                                    {recentPlacements.map((placement) => (
                                        <div key={placement.id} className="activity-item border-bottom pb-3 mb-3 dark:border-gray-600">
                                            <div className="d-flex justify-content-between align-items-start">
                                                <div className="flex-grow-1">
                                                    <div className="d-flex align-items-center mb-2">
                                                        <h6 className="mb-0 me-2 dark:text-white">
                                                            <i className="la la-dollar-sign text-success me-1"></i>
                                                            ${placement.feeAmount.toLocaleString()}
                                                        </h6>
                                                        <span className={`badge ${getStatusBadgeClass(placement.status)}`}>
                                                            {placement.status}
                                                        </span>
                                                    </div>
                                                    <div className="small text-muted dark:text-gray-400">
                                                        <div className="mb-1">
                                                            <i className="la la-calendar me-1"></i>
                                                            Offer Accepted: {formatDate(placement.offerAcceptedAt)}
                                                        </div>
                                                        {placement.startDate && (
                                                            <div>
                                                                <i className="la la-play me-1"></i>
                                                                Start Date: {formatDate(placement.startDate)}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="text-end">
                                                    <small className="text-muted dark:text-gray-400">
                                                        {placement.daysAgo === 0 ? 'Today' : `${placement.daysAgo} days ago`}
                                                    </small>
                                                    <div className="mt-1">
                                                        <Link
                                                            href={`/recruiters-dashboard/placements/${placement.id}`}
                                                            className="btn btn-sm btn-outline-success"
                                                        >
                                                            View Details
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="text-center">
                                        <Link href="/recruiters-dashboard/placements" className="btn btn-outline-success">
                                            View All Placements
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <i className="la la-trophy text-muted mb-3" style={{ fontSize: '3rem' }}></i>
                                    <p className="text-muted dark:text-gray-400 mb-3">No recent placements found.</p>
                                    <Link href="/recruiters-dashboard/pipeline" className="btn btn-success">
                                        <i className="la la-tasks me-2"></i>
                                        Manage Active Pipeline
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecentActivity;
