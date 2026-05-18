"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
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
    status: string;
    daysAgo: number;
    ownershipExpiresAt: string;
    assets?: any;
}

const IntroductionsPage = () => {
    const { data: session } = useSession();
    const [introductions, setIntroductions] = useState<Introduction[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        if (session?.user?.id) {
            fetchIntroductions();
        }
    }, [session?.user?.id]);

    const fetchIntroductions = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/introductions', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setIntroductions(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching introductions:', error);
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
            case 'accepted': return 'bg-success text-white';
            case 'pending': return 'bg-warning text-white';
            case 'rejected': return 'bg-danger text-white';
            case 'contacted': return 'bg-info text-white';
            case 'expired': return 'bg-secondary text-white';
            case 'hired': return 'bg-primary text-white';
            default: return 'bg-secondary text-white';
        }
    };

    const getOwnershipStatus = (expiresAt: string) => {
        const now = new Date();
        const expires = new Date(expiresAt);
        const daysLeft = Math.ceil((expires.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (daysLeft < 0) return { text: 'Expired', class: 'text-danger' };
        if (daysLeft < 30) return { text: `${daysLeft} days left`, class: 'text-warning' };
        return { text: `${daysLeft} days left`, class: 'text-success' };
    };

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Introductions" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Loading introductions...</p>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
            <DashboardRecruiterSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Introductions Management" />
                    <MenuToggler />

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="dark:text-white">Your Introductions</h4>
                                        <Link href="/recruiters-dashboard/candidate-search" className="btn btn-primary">
                                            <i className="la la-plus me-2"></i>
                                            Create New Introduction
                                        </Link>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {/* Status Filters */}
                                    <div className="filter-tabs mb-4">
                                        <div className="btn-group" role="group">
                                            <button
                                                type="button"
                                                className={`btn ${statusFilter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                onClick={() => setStatusFilter('all')}
                                            >
                                                All ({introductions.length})
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn ${statusFilter === 'pending' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                onClick={() => setStatusFilter('pending')}
                                            >
                                                Pending ({introductions.filter(i => i.status === 'pending').length})
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn ${statusFilter === 'accepted' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                onClick={() => setStatusFilter('accepted')}
                                            >
                                                Accepted ({introductions.filter(i => i.status === 'accepted').length})
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn ${statusFilter === 'hired' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                onClick={() => setStatusFilter('hired')}
                                            >
                                                Hired ({introductions.filter(i => i.status === 'hired').length})
                                            </button>
                                        </div>
                                    </div>

                                    {/* Introductions List */}
                                    {introductions.length === 0 ? (
                                        <div className="text-center py-5">
                                            <i className="la la-handshake text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                            <h5 className="text-muted dark:text-gray-400">No introductions yet</h5>
                                            <p className="text-muted dark:text-gray-400 mb-4">
                                                Start by searching for candidates and creating your first introduction.
                                            </p>
                                            <Link href="/recruiters-dashboard/candidate-search" className="btn btn-primary">
                                                <i className="la la-search me-2"></i>
                                                Find Candidates
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="introductions-list">
                                            {introductions
                                                .filter(intro => statusFilter === 'all' || intro.status === statusFilter)
                                                .map((intro) => {
                                                    const ownershipStatus = getOwnershipStatus(intro.ownershipExpiresAt);
                                                    return (
                                                        <div key={intro.id} className="card mb-3 dark:bg-gray-700">
                                                            <div className="card-body">
                                                                <div className="d-flex justify-content-between align-items-start">
                                                                    <div className="flex-grow-1">
                                                                        <div className="d-flex align-items-center mb-2">
                                                                            <h6 className="mb-0 me-3 dark:text-white">{intro.candidateName}</h6>
                                                                            <span className={`badge ${getMethodBadgeClass(intro.method)} me-2`}>
                                                                                {intro.method}
                                                                            </span>
                                                                            <span className={`badge ${getStatusBadgeClass(intro.status)} me-2`}>
                                                                                {intro.status.charAt(0).toUpperCase() + intro.status.slice(1)}
                                                                            </span>
                                                                            <small className="text-muted dark:text-gray-400">
                                                                                {intro.daysAgo === 0 ? 'Today' : `${intro.daysAgo} days ago`}
                                                                            </small>
                                                                        </div>

                                                                        <p className="text-muted dark:text-gray-400 mb-2">
                                                                            <strong>{intro.candidateTitle}</strong> introduced to <strong>{intro.companyName}</strong>
                                                                        </p>

                                                                        <div className="row">
                                                                            <div className="col-md-6">
                                                                                <div className="small text-muted dark:text-gray-400">
                                                                                    <div className="mb-1">
                                                                                        <i className="la la-map-marker me-1"></i>
                                                                                        {intro.candidateLocation} → {intro.companyLocation}
                                                                                    </div>
                                                                                    <div className="mb-1">
                                                                                        <i className="la la-certificate me-1"></i>
                                                                                        {intro.candidateLicense}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <div className="col-md-6">
                                                                                <div className="small text-muted dark:text-gray-400">
                                                                                    <div className="mb-1">
                                                                                        <i className="la la-calendar me-1"></i>
                                                                                        Introduced: {new Date(intro.introducedAt).toLocaleDateString()}
                                                                                    </div>
                                                                                    <div className="mb-1">
                                                                                        <i className="la la-shield me-1"></i>
                                                                                        <span className={ownershipStatus.class}>
                                                                                            Ownership: {ownershipStatus.text}
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div className="introduction-actions">
                                                                        <div className="btn-group">
                                                                            <Link
                                                                                href={`/recruiters-dashboard/introductions/${intro.id}`}
                                                                                className="btn btn-outline-primary btn-sm"
                                                                            >
                                                                                <i className="la la-eye me-1"></i>
                                                                                View Details
                                                                            </Link>

                                                                            {/* Show Create Placement button for accepted introductions */}
                                                                            {intro.status === 'accepted' && (
                                                                                <Link
                                                                                    href={`/recruiters-dashboard/placements/create?introductionId=${intro.id}`}
                                                                                    className="btn btn-success btn-sm"
                                                                                >
                                                                                    <i className="la la-trophy me-1"></i>
                                                                                    Create Placement
                                                                                </Link>
                                                                            )}

                                                                            <button className="btn btn-outline-secondary btn-sm">
                                                                                <i className="la la-comment me-1"></i>
                                                                                Message
                                                                            </button>
                                                                            <div className="dropdown">
                                                                                <button
                                                                                    className="btn btn-outline-secondary btn-sm dropdown-toggle"
                                                                                    type="button"
                                                                                    data-bs-toggle="dropdown"
                                                                                >
                                                                                    <i className="la la-ellipsis-h"></i>
                                                                                </button>
                                                                                <ul className="dropdown-menu">
                                                                                    <li>
                                                                                        <button className="dropdown-item">
                                                                                            <i className="la la-calendar me-2"></i>Schedule Interview
                                                                                        </button>
                                                                                    </li>
                                                                                    <li>
                                                                                        <button className="dropdown-item">
                                                                                            <i className="la la-edit me-2"></i>Update Status
                                                                                        </button>
                                                                                    </li>
                                                                                    <li>
                                                                                        <button className="dropdown-item">
                                                                                            <i className="la la-download me-2"></i>Download Resume
                                                                                        </button>
                                                                                    </li>
                                                                                    <li><hr className="dropdown-divider" /></li>
                                                                                    <li>
                                                                                        <button className="dropdown-item text-danger">
                                                                                            <i className="la la-trash me-2"></i>Archive
                                                                                        </button>
                                                                                    </li>
                                                                                </ul>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">Introduction Analytics</h4>
                                </div>
                                <div className="widget-content">
                                    <div className="row text-center">
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-primary">{introductions.length}</h3>
                                                <p className="text-muted dark:text-gray-400">Total Introductions</p>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-success">
                                                    {introductions.filter(i => i.status === 'hired').length}
                                                </h3>
                                                <p className="text-muted dark:text-gray-400">Successful Hires</p>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-warning">
                                                    {introductions.filter(i => i.status === 'active').length}
                                                </h3>
                                                <p className="text-muted dark:text-gray-400">Currently Active</p>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-info">
                                                    {introductions.length > 0
                                                        ? Math.round((introductions.filter(i => i.status === 'hired').length / introductions.length) * 100)
                                                        : 0
                                                    }%
                                                </h3>
                                                <p className="text-muted dark:text-gray-400">Success Rate</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default IntroductionsPage;
