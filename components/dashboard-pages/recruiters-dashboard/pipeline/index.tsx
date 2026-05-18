"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import Link from "next/link";

interface PipelineCandidate {
    id: string;
    candidateName: string;
    candidateTitle: string;
    candidateLocation: string;
    candidateLicense: string;
    companyName: string;
    companyLocation: string;
    introducedAt: string;
    method: string;
    daysInPipeline: number;
    status: 'submitted' | 'reviewing' | 'interviewing' | 'offer' | 'hired' | 'rejected';
    nextAction: string;
    priority: 'high' | 'medium' | 'low';
    notes?: string;
}

const PipelinePage = () => {
    const { data: session } = useSession();
    const [pipelineCandidates, setPipelineCandidates] = useState<PipelineCandidate[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'date' | 'priority' | 'status'>('date');

    useEffect(() => {
        if (session?.user?.id) {
            fetchPipelineData();
        }
    }, [session?.user?.id]);

    const fetchPipelineData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/pipeline', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setPipelineCandidates(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching pipeline data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'submitted': return 'bg-blue-500 text-white';
            case 'reviewing': return 'bg-yellow-500 text-white';
            case 'interviewing': return 'bg-purple-500 text-white';
            case 'offer': return 'bg-green-500 text-white';
            case 'hired': return 'bg-success text-white';
            case 'rejected': return 'bg-danger text-white';
            default: return 'bg-gray-500 text-white';
        }
    };

    const getPriorityIcon = (priority: string) => {
        switch (priority) {
            case 'high': return { icon: 'la-exclamation-triangle', color: 'text-danger' };
            case 'medium': return { icon: 'la-exclamation-circle', color: 'text-warning' };
            case 'low': return { icon: 'la-info-circle', color: 'text-info' };
            default: return { icon: 'la-minus', color: 'text-muted' };
        }
    };

    const getUrgencyClass = (daysInPipeline: number) => {
        if (daysInPipeline > 30) return 'border-danger';
        if (daysInPipeline > 14) return 'border-warning';
        return 'border-success';
    };

    const filteredCandidates = pipelineCandidates.filter(candidate => {
        if (activeFilter === 'all') return true;
        return candidate.status === activeFilter;
    });

    const sortedCandidates = [...filteredCandidates].sort((a, b) => {
        switch (sortBy) {
            case 'date':
                return new Date(b.introducedAt).getTime() - new Date(a.introducedAt).getTime();
            case 'priority':
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            case 'status':
                return a.status.localeCompare(b.status);
            default:
                return 0;
        }
    });

    const statusCounts = pipelineCandidates.reduce((acc, candidate) => {
        acc[candidate.status] = (acc[candidate.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const handleStatusUpdate = async (candidateId: string, newStatus: string) => {
        try {
            const response = await fetch(`/api/recruiters/pipeline/${candidateId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                fetchPipelineData(); // Refresh data
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Active Pipeline" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Loading pipeline data...</p>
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
                    <BreadCrumb title="Active Pipeline" />
                    <MenuToggler />

                    {/* Pipeline Summary Cards */}
                    <div className="row mb-4">
                        <div className="col-xl-2 col-lg-4 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-blue dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-users"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{pipelineCandidates.length}</h4>
                                        <p className="dark:text-white">Total Active</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-lg-4 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-yellow dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-eye"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{statusCounts.reviewing || 0}</h4>
                                        <p className="dark:text-white">Under Review</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-lg-4 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-purple dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-calendar-check"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{statusCounts.interviewing || 0}</h4>
                                        <p className="dark:text-white">Interviewing</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-lg-4 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-green dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-handshake"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{statusCounts.offer || 0}</h4>
                                        <p className="dark:text-white">Offer Stage</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-lg-4 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-red dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-clock"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">
                                            {pipelineCandidates.filter(c => c.daysInPipeline > 30).length}
                                        </h4>
                                        <p className="dark:text-white">Stale (30+ days)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-lg-4 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-cyan dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-exclamation-triangle"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">
                                            {pipelineCandidates.filter(c => c.priority === 'high').length}
                                        </h4>
                                        <p className="dark:text-white">High Priority</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filters and Controls */}
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="dark:text-white">Pipeline Management</h4>
                                        <div className="d-flex gap-3">
                                            <select
                                                className="form-select form-select-sm"
                                                value={sortBy}
                                                onChange={(e) => setSortBy(e.target.value as 'date' | 'priority' | 'status')}
                                            >
                                                <option value="date">Sort by Date</option>
                                                <option value="priority">Sort by Priority</option>
                                                <option value="status">Sort by Status</option>
                                            </select>
                                            <Link href="/recruiters-dashboard/candidate-search" className="btn btn-primary btn-sm">
                                                <i className="la la-plus me-1"></i>
                                                Add Candidates
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {/* Status Filter Tabs */}
                                    <ul className="nav nav-tabs mb-4" role="tablist">
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeFilter === 'all' ? 'active' : ''}`}
                                                onClick={() => setActiveFilter('all')}
                                            >
                                                All ({pipelineCandidates.length})
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeFilter === 'submitted' ? 'active' : ''}`}
                                                onClick={() => setActiveFilter('submitted')}
                                            >
                                                Submitted ({statusCounts.submitted || 0})
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeFilter === 'reviewing' ? 'active' : ''}`}
                                                onClick={() => setActiveFilter('reviewing')}
                                            >
                                                Reviewing ({statusCounts.reviewing || 0})
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeFilter === 'interviewing' ? 'active' : ''}`}
                                                onClick={() => setActiveFilter('interviewing')}
                                            >
                                                Interviewing ({statusCounts.interviewing || 0})
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeFilter === 'offer' ? 'active' : ''}`}
                                                onClick={() => setActiveFilter('offer')}
                                            >
                                                Offer ({statusCounts.offer || 0})
                                            </button>
                                        </li>
                                    </ul>

                                    {/* Pipeline Items */}
                                    {sortedCandidates.length === 0 ? (
                                        <div className="text-center py-5">
                                            <i className="la la-tasks text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                            <h5 className="text-muted dark:text-gray-400">No candidates in pipeline</h5>
                                            <p className="text-muted dark:text-gray-400 mb-4">
                                                Start by searching for candidates and creating introductions.
                                            </p>
                                            <Link href="/recruiters-dashboard/candidate-search" className="btn btn-primary">
                                                <i className="la la-search me-2"></i>
                                                Search Candidates
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="pipeline-items">
                                            {sortedCandidates.map((candidate) => {
                                                const priorityInfo = getPriorityIcon(candidate.priority);
                                                return (
                                                    <div
                                                        key={candidate.id}
                                                        className={`card mb-3 ${getUrgencyClass(candidate.daysInPipeline)} dark:bg-gray-700`}
                                                    >
                                                        <div className="card-body">
                                                            <div className="d-flex justify-content-between align-items-start">
                                                                <div className="flex-grow-1">
                                                                    <div className="d-flex align-items-center mb-2">
                                                                        <i className={`la ${priorityInfo.icon} ${priorityInfo.color} me-2`}></i>
                                                                        <h6 className="mb-0 me-3 dark:text-white">{candidate.candidateName}</h6>
                                                                        <span className={`badge ${getStatusBadgeClass(candidate.status)} me-2`}>
                                                                            {candidate.status.charAt(0).toUpperCase() + candidate.status.slice(1)}
                                                                        </span>
                                                                        <small className="text-muted dark:text-gray-400">
                                                                            {candidate.daysInPipeline} days in pipeline
                                                                        </small>
                                                                    </div>

                                                                    <p className="text-muted dark:text-gray-400 mb-2">
                                                                        <strong>{candidate.candidateTitle}</strong> at <strong>{candidate.companyName}</strong>
                                                                    </p>

                                                                    <div className="row">
                                                                        <div className="col-md-6">
                                                                            <div className="small text-muted dark:text-gray-400">
                                                                                <div className="mb-1">
                                                                                    <i className="la la-map-marker me-1"></i>
                                                                                    {candidate.candidateLocation} → {candidate.companyLocation}
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-certificate me-1"></i>
                                                                                    {candidate.candidateLicense}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="col-md-6">
                                                                            <div className="small text-muted dark:text-gray-400">
                                                                                <div className="mb-1">
                                                                                    <i className="la la-calendar me-1"></i>
                                                                                    Introduced: {new Date(candidate.introducedAt).toLocaleDateString()}
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-clipboard me-1"></i>
                                                                                    Next: {candidate.nextAction}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {candidate.notes && (
                                                                        <div className="mt-2 p-2 bg-light dark:bg-gray-600 rounded">
                                                                            <small className="text-muted dark:text-gray-300">
                                                                                <i className="la la-sticky-note me-1"></i>
                                                                                {candidate.notes}
                                                                            </small>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="pipeline-actions">
                                                                    <div className="dropdown">
                                                                        <button
                                                                            className="btn btn-outline-secondary btn-sm dropdown-toggle"
                                                                            type="button"
                                                                            data-bs-toggle="dropdown"
                                                                        >
                                                                            Actions
                                                                        </button>
                                                                        <ul className="dropdown-menu">
                                                                            <li>
                                                                                <button
                                                                                    className="dropdown-item"
                                                                                    onClick={() => handleStatusUpdate(candidate.id, 'reviewing')}
                                                                                >
                                                                                    <i className="la la-eye me-2"></i>Mark as Reviewing
                                                                                </button>
                                                                            </li>
                                                                            <li>
                                                                                <button
                                                                                    className="dropdown-item"
                                                                                    onClick={() => handleStatusUpdate(candidate.id, 'interviewing')}
                                                                                >
                                                                                    <i className="la la-calendar-check me-2"></i>Schedule Interview
                                                                                </button>
                                                                            </li>
                                                                            <li>
                                                                                <button
                                                                                    className="dropdown-item"
                                                                                    onClick={() => handleStatusUpdate(candidate.id, 'offer')}
                                                                                >
                                                                                    <i className="la la-handshake me-2"></i>Mark as Offer
                                                                                </button>
                                                                            </li>
                                                                            <li><hr className="dropdown-divider" /></li>
                                                                            <li>
                                                                                <Link
                                                                                    href={`/recruiters-dashboard/introductions/${candidate.id}`}
                                                                                    className="dropdown-item"
                                                                                >
                                                                                    <i className="la la-eye me-2"></i>View Details
                                                                                </Link>
                                                                            </li>
                                                                            <li>
                                                                                <button className="dropdown-item">
                                                                                    <i className="la la-comment me-2"></i>Add Note
                                                                                </button>
                                                                            </li>
                                                                        </ul>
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
                </div>
            </section>
        </div>
    );
};

export default PipelinePage;
