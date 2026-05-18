"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import Link from "next/link";

interface Interview {
    id: string;
    candidateName: string;
    candidateTitle: string;
    companyName: string;
    position: string;
    scheduledAt: string;
    duration: number;
    type: 'phone' | 'video' | 'in-person';
    status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
    location?: string;
    meetingLink?: string;
    notes?: string;
    interviewer: string;
    stage: string;
}

const InterviewsPage = () => {
    const { data: session } = useSession();
    const [interviews, setInterviews] = useState<Interview[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewFilter, setViewFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        if (session?.user?.id) {
            fetchInterviews();
        }
    }, [session?.user?.id]);

    const fetchInterviews = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/interviews', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setInterviews(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching interviews:', error);
            // No interviews yet - show empty state
            setInterviews([]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'scheduled': return 'bg-primary text-white';
            case 'completed': return 'bg-success text-white';
            case 'cancelled': return 'bg-danger text-white';
            case 'no-show': return 'bg-warning text-dark';
            default: return 'bg-secondary text-white';
        }
    };

    const getTypeBadgeClass = (type: string) => {
        switch (type) {
            case 'video': return 'bg-blue-500 text-white';
            case 'phone': return 'bg-green-500 text-white';
            case 'in-person': return 'bg-purple-500 text-white';
            default: return 'bg-gray-500 text-white';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'video': return 'la-video';
            case 'phone': return 'la-phone';
            case 'in-person': return 'la-map-marker';
            default: return 'la-calendar';
        }
    };

    const isUpcoming = (scheduledAt: string) => {
        return new Date(scheduledAt) > new Date();
    };

    const filteredInterviews = interviews.filter(interview => {
        const matchesView = viewFilter === 'all' ||
            (viewFilter === 'upcoming' && isUpcoming(interview.scheduledAt)) ||
            (viewFilter === 'past' && !isUpcoming(interview.scheduledAt));

        const matchesStatus = statusFilter === 'all' || interview.status === statusFilter;

        return matchesView && matchesStatus;
    });

    const upcomingCount = interviews.filter(i => isUpcoming(i.scheduledAt)).length;
    const completedCount = interviews.filter(i => i.status === 'completed').length;
    const totalThisWeek = interviews.filter(i => {
        const interviewDate = new Date(i.scheduledAt);
        const now = new Date();
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);
        return interviewDate >= weekStart && interviewDate <= weekEnd;
    }).length;

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Interviews" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Loading interviews...</p>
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
                    <BreadCrumb title="Interview Management" />
                    <MenuToggler />

                    {/* Interview Stats */}
                    <div className="row mb-4">
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-blue dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-calendar-check"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{upcomingCount}</h4>
                                        <p className="dark:text-white">Upcoming</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-green dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-check-circle"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{completedCount}</h4>
                                        <p className="dark:text-white">Completed</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-yellow dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-calendar"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{totalThisWeek}</h4>
                                        <p className="dark:text-white">This Week</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-red dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-percentage"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">
                                            {interviews.length > 0 ? Math.round((completedCount / interviews.length) * 100) : 0}%
                                        </h4>
                                        <p className="dark:text-white">Completion Rate</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="dark:text-white">Interview Schedule</h4>
                                        <div className="d-flex gap-3">
                                            <button className="btn btn-success btn-sm">
                                                <i className="la la-plus me-1"></i>
                                                Schedule New
                                            </button>
                                            <button className="btn btn-outline-primary btn-sm">
                                                <i className="la la-calendar-alt me-1"></i>
                                                Calendar View
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {/* Filters */}
                                    <div className="row mb-4">
                                        <div className="col-md-6">
                                            <div className="btn-group" role="group">
                                                <button
                                                    type="button"
                                                    className={`btn ${viewFilter === 'upcoming' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setViewFilter('upcoming')}
                                                >
                                                    Upcoming ({upcomingCount})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${viewFilter === 'past' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setViewFilter('past')}
                                                >
                                                    Past ({interviews.length - upcomingCount})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${viewFilter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setViewFilter('all')}
                                                >
                                                    All ({interviews.length})
                                                </button>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <select
                                                className="form-select"
                                                value={statusFilter}
                                                onChange={(e) => setStatusFilter(e.target.value)}
                                            >
                                                <option value="all">All Statuses</option>
                                                <option value="scheduled">Scheduled</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                                <option value="no-show">No Show</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Interview List */}
                                    {filteredInterviews.length === 0 ? (
                                        <div className="text-center py-5">
                                            <i className="la la-calendar-times text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                            <h5 className="text-muted dark:text-gray-400">No interviews found</h5>
                                            <p className="text-muted dark:text-gray-400 mb-4">
                                                {viewFilter === 'upcoming' ? 'No upcoming interviews scheduled.' : 'No interviews match your current filters.'}
                                            </p>
                                            <button className="btn btn-primary">
                                                <i className="la la-plus me-2"></i>
                                                Schedule Interview
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="interviews-list">
                                            {filteredInterviews
                                                .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
                                                .map((interview) => (
                                                    <div key={interview.id} className="card mb-3 dark:bg-gray-700">
                                                        <div className="card-body">
                                                            <div className="d-flex justify-content-between align-items-start">
                                                                <div className="flex-grow-1">
                                                                    <div className="d-flex align-items-center mb-2">
                                                                        <i className={`la ${getTypeIcon(interview.type)} text-primary me-2`}></i>
                                                                        <h6 className="mb-0 me-3 dark:text-white">{interview.candidateName}</h6>
                                                                        <span className={`badge ${getStatusBadgeClass(interview.status)} me-2`}>
                                                                            {interview.status.charAt(0).toUpperCase() + interview.status.slice(1)}
                                                                        </span>
                                                                        <span className={`badge ${getTypeBadgeClass(interview.type)} me-2`}>
                                                                            {interview.type.charAt(0).toUpperCase() + interview.type.slice(1)}
                                                                        </span>
                                                                    </div>

                                                                    <p className="text-muted dark:text-gray-400 mb-2">
                                                                        <strong>{interview.position}</strong> at <strong>{interview.companyName}</strong>
                                                                    </p>

                                                                    <div className="row">
                                                                        <div className="col-md-6">
                                                                            <div className="small text-muted dark:text-gray-400">
                                                                                <div className="mb-1">
                                                                                    <i className="la la-calendar me-1"></i>
                                                                                    {new Date(interview.scheduledAt).toLocaleDateString()} at {new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-clock me-1"></i>
                                                                                    {interview.duration} minutes
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-user me-1"></i>
                                                                                    Interviewer: {interview.interviewer}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="col-md-6">
                                                                            <div className="small text-muted dark:text-gray-400">
                                                                                <div className="mb-1">
                                                                                    <i className="la la-layer-group me-1"></i>
                                                                                    Stage: {interview.stage}
                                                                                </div>
                                                                                {interview.meetingLink && (
                                                                                    <div className="mb-1">
                                                                                        <i className="la la-link me-1"></i>
                                                                                        <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-primary">
                                                                                            Join Meeting
                                                                                        </a>
                                                                                    </div>
                                                                                )}
                                                                                {interview.location && (
                                                                                    <div className="mb-1">
                                                                                        <i className="la la-map-marker me-1"></i>
                                                                                        {interview.location}
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {interview.notes && (
                                                                        <div className="mt-2 p-2 bg-light dark:bg-gray-600 rounded">
                                                                            <small className="text-muted dark:text-gray-300">
                                                                                <i className="la la-sticky-note me-1"></i>
                                                                                {interview.notes}
                                                                            </small>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="interview-actions">
                                                                    <div className="dropdown">
                                                                        <button
                                                                            className="btn btn-outline-secondary btn-sm dropdown-toggle"
                                                                            type="button"
                                                                            data-bs-toggle="dropdown"
                                                                        >
                                                                            Actions
                                                                        </button>
                                                                        <ul className="dropdown-menu">
                                                                            {interview.status === 'scheduled' && (
                                                                                <>
                                                                                    <li>
                                                                                        <button className="dropdown-item">
                                                                                            <i className="la la-edit me-2"></i>Reschedule
                                                                                        </button>
                                                                                    </li>
                                                                                    <li>
                                                                                        <button className="dropdown-item">
                                                                                            <i className="la la-check me-2"></i>Mark Complete
                                                                                        </button>
                                                                                    </li>
                                                                                    <li>
                                                                                        <button className="dropdown-item text-warning">
                                                                                            <i className="la la-times me-2"></i>Cancel
                                                                                        </button>
                                                                                    </li>
                                                                                    <li><hr className="dropdown-divider" /></li>
                                                                                </>
                                                                            )}
                                                                            <li>
                                                                                <button className="dropdown-item">
                                                                                    <i className="la la-eye me-2"></i>View Details
                                                                                </button>
                                                                            </li>
                                                                            <li>
                                                                                <button className="dropdown-item">
                                                                                    <i className="la la-comment me-2"></i>Add Notes
                                                                                </button>
                                                                            </li>
                                                                            <li>
                                                                                <button className="dropdown-item">
                                                                                    <i className="la la-share me-2"></i>Send Reminder
                                                                                </button>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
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
    );
};

export default InterviewsPage;
