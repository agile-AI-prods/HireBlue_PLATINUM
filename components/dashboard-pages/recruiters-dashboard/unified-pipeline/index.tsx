"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import MobileMenu from "../../../header/MobileMenu";
import Link from "next/link";

// Unified interfaces for all pipeline data
interface Candidate {
    id: string;
    firstName: string;
    lastName: string;
    title: string;
    trade: string;
    appliedDate: string;
    jobTitle?: string;
    jobId?: string;
    matchScore?: number;
    photo?: string;
    pipelineStage?: string;
    priority?: string;
    notes?: string;
    strengths?: string[];
    gaps?: string[];
    recommendations?: string[];
}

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
}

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

interface EmployerMatch {
    employerId: string;
    companyName: string;
    location: string;
    industry: string;
    candidates: Array<{
        id: string;
        name: string;
        title: string;
        matchScore: number;
        trade?: string;
        status?: string;
    }>;
}

interface PipelineStage {
    id: string;
    title: string;
    candidates: Candidate[];
    color: string;
    icon: string;
}

// Pipeline view types
type PipelineView = 'kanban' | 'introductions' | 'interviews' | 'employer-centric';

const INITIAL_STAGES: PipelineStage[] = [
    {
        id: 'new',
        title: 'New Applications',
        candidates: [],
        color: 'bg-blue-100 dark:bg-blue-900/30',
        icon: '📥',
    },
    {
        id: 'screening',
        title: 'Screening',
        candidates: [],
        color: 'bg-yellow-100 dark:bg-yellow-900/30',
        icon: '📋',
    },
    {
        id: 'interview',
        title: 'Interview',
        candidates: [],
        color: 'bg-purple-100 dark:bg-purple-900/30',
        icon: '💼',
    },
    {
        id: 'offer',
        title: 'Offer',
        candidates: [],
        color: 'bg-green-100 dark:bg-green-900/30',
        icon: '🎯',
    },
    {
        id: 'placed',
        title: 'Placed',
        candidates: [],
        color: 'bg-emerald-100 dark:bg-emerald-900/30',
        icon: '✅',
    },
    {
        id: 'rejected',
        title: 'Not a Fit',
        candidates: [],
        color: 'bg-red-100 dark:bg-red-900/30',
        icon: '❌',
    },
];

export default function UnifiedPipeline() {
    const searchParams = useSearchParams();
    const router = useRouter();

    // Get initial view and filters from URL params
    const initialView = (searchParams.get('view') as PipelineView) || 'kanban';
    const initialFilter = searchParams.get('filter') || 'all';

    // State management for all views
    const [view, setView] = useState<PipelineView>(initialView);
    const [loading, setLoading] = useState(true);

    // Kanban pipeline state
    const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [showDetails, setShowDetails] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [candidateToUpdate, setCandidateToUpdate] = useState<{ candidate: Candidate; currentStage: string } | null>(null);

    // Introductions state
    const [introductions, setIntroductions] = useState<Introduction[]>([]);
    const [introStatusFilter, setIntroStatusFilter] = useState(initialFilter === 'pending' ? 'pending' : 'all');

    // Interviews state
    const [interviews, setInterviews] = useState<Interview[]>([]);
    const [viewFilter, setViewFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
    const [interviewStatusFilter, setInterviewStatusFilter] = useState<string>('all');

    // Employer-centric state
    const [employerMatches, setEmployerMatches] = useState<EmployerMatch[]>([]);
    const [limit, setLimit] = useState(5);
    const [minScore, setMinScore] = useState(70);
    const [tradeFilter, setTradeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
    const [bulkIntroducing, setBulkIntroducing] = useState(false);

    const { data: session } = useSession();

    // Update URL when view changes
    const updateURL = (newView: PipelineView, filter?: string) => {
        const params = new URLSearchParams();
        params.set('view', newView);
        if (filter && filter !== 'all') {
            params.set('filter', filter);
        }
        router.push(`/recruiters-dashboard/unified-pipeline?${params.toString()}`, { scroll: false });
    };

    // Status change validation rules
    const statusValidationRules: Record<string, string[]> = {
        'new': ['screening', 'rejected'],
        'screening': ['interview', 'rejected'],
        'interview': ['offer', 'rejected'],
        'offer': ['placed', 'rejected'],
        'placed': [],
        'rejected': []
    };

    useEffect(() => {
        if (session?.user?.id) {
            fetchDataForCurrentView();
        }
    }, [session?.user?.id, view, introStatusFilter, viewFilter, interviewStatusFilter, limit, minScore, tradeFilter, statusFilter]);

    const fetchDataForCurrentView = async () => {
        setLoading(true);
        try {
            switch (view) {
                case 'kanban':
                    await fetchPipelineData();
                    break;
                case 'introductions':
                    await fetchIntroductions();
                    break;
                case 'interviews':
                    await fetchInterviews();
                    break;
                case 'employer-centric':
                    await fetchEmployerMatches();
                    break;
            }
        } catch (error) {
            console.error(`Error fetching ${view} data:`, error);
        } finally {
            setLoading(false);
        }
    };

    const fetchPipelineData = async () => {
        try {
            const response = await fetch('/api/recruiters/pipeline', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                // API returns candidates directly, not nested in data
                const candidates = result.candidates || [];

                // Transform data into stages
                const updatedStages = INITIAL_STAGES.map(stage => ({
                    ...stage,
                    candidates: candidates.filter((candidate: any) =>
                        candidate.pipelineStage === stage.id
                    ) || []
                }));

                setStages(updatedStages);
            }
        } catch (error) {
            console.error('Error fetching pipeline data:', error);
        }
    };

    const fetchIntroductions = async () => {
        try {
            const response = await fetch('/api/recruiters/introductions', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setIntroductions(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching introductions:', error);
        }
    };

    const fetchInterviews = async () => {
        try {
            const response = await fetch('/api/recruiters/interviews', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setInterviews(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching interviews:', error);
            setInterviews([]);
        }
    };

    const fetchEmployerMatches = async () => {
        try {
            const params = new URLSearchParams({
                limit: limit.toString(),
                minScore: minScore.toString(),
                ...(tradeFilter && { trade: tradeFilter }),
                ...(statusFilter && { status: statusFilter }),
            });

            const response = await fetch(`/api/recruiters/employer-pipeline?${params}`);
            if (response.ok) {
                const result = await response.json();
                console.log('Employer pipeline response:', result);
                setEmployerMatches(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching employer matches:', error);
        }
    };

    // Bulk selection handlers
    const toggleCandidateSelection = (candidateId: string, jobId: string) => {
        const key = `${candidateId}-${jobId}`;
        setSelectedCandidates(prev => {
            const newSet = new Set(prev);
            if (newSet.has(key)) {
                newSet.delete(key);
            } else {
                newSet.add(key);
            }
            return newSet;
        });
    };

    const selectAllForEmployer = (employerData: any) => {
        const newSelections = new Set(selectedCandidates);
        employerData.jobs.forEach((job: any) => {
            job.topMatches?.forEach((match: any) => {
                if (!match.isIntroduced) {
                    newSelections.add(`${match.candidate.id}-${job.id}`);
                }
            });
        });
        setSelectedCandidates(newSelections);
    };

    const deselectAllForEmployer = (employerData: any) => {
        const newSelections = new Set(selectedCandidates);
        employerData.jobs.forEach((job: any) => {
            job.topMatches?.forEach((match: any) => {
                newSelections.delete(`${match.candidate.id}-${job.id}`);
            });
        });
        setSelectedCandidates(newSelections);
    };

    const clearAllSelections = () => {
        setSelectedCandidates(new Set());
    };

    // Single introduction handler
    const handleIntroduction = async (candidateId: string, jobId: string, employerId: string) => {
        try {
            const response = await fetch('/api/recruiters/introductions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    candidateId,
                    jobId,
                    employerId,
                    method: 'presented',
                }),
            });

            if (response.ok) {
                alert('Candidate introduced successfully!');
                await fetchEmployerMatches(); // Refresh data
            } else {
                const error = await response.json();
                alert(`Error: ${error.error || 'Failed to introduce candidate'}`);
            }
        } catch (error) {
            console.error('Error introducing candidate:', error);
            alert('Failed to introduce candidate. Please try again.');
        }
    };

    // Bulk introduction handler
    const handleBulkIntroduction = async (employerData: any) => {
        const selectedForEmployer = Array.from(selectedCandidates).filter(key => {
            const [candidateId, jobId] = key.split('-');
            return employerData.jobs.some((job: any) => job.id === jobId);
        });

        if (selectedForEmployer.length === 0) {
            alert('Please select at least one candidate to introduce.');
            return;
        }

        if (!confirm(`Introduce ${selectedForEmployer.length} candidate(s) to ${employerData.employer.companyName}?`)) {
            return;
        }

        setBulkIntroducing(true);

        try {
            const introductions = selectedForEmployer.map(key => {
                const [candidateId, jobId] = key.split('-');
                return { candidateId, jobId, employerId: employerData.employer.id };
            });

            const response = await fetch('/api/recruiters/introductions/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ introductions }),
            });

            if (response.ok) {
                const result = await response.json();
                alert(`Successfully introduced ${result.successCount} candidate(s)!`);
                // Clear selections for this employer
                deselectAllForEmployer(employerData);
                await fetchEmployerMatches();
            } else {
                const error = await response.json();
                alert(`Error: ${error.error || 'Failed to introduce candidates'}`);
            }
        } catch (error) {
            console.error('Error with bulk introduction:', error);
            alert('Failed to introduce candidates. Please try again.');
        } finally {
            setBulkIntroducing(false);
        }
    };

    // Pipeline management functions
    const handleStatusUpdate = (candidate: Candidate, currentStage: string) => {
        setCandidateToUpdate({ candidate, currentStage });
        setShowStatusModal(true);
    };

    const executeStatusChange = async (candidate: Candidate, fromStatus: string, toStatus: string, notes?: string) => {
        try {
            const response = await fetch('/api/recruiters/pipeline/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    candidateId: candidate.id,
                    newStage: toStatus,
                    notes: notes || `Status changed from ${fromStatus} to ${toStatus}`,
                }),
            });

            if (response.ok) {
                await fetchPipelineData();
                setShowStatusModal(false);
                setCandidateToUpdate(null);
            } else {
                const error = await response.json();
                alert(`Error: ${error.error}`);
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status. Please try again.');
        }
    };

    // Utility functions
    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusBadgeClass = (status: string) => {
        const classes: Record<string, string> = {
            'accepted': 'bg-success text-white',
            'pending': 'bg-warning text-white',
            'rejected': 'bg-danger text-white',
            'contacted': 'bg-info text-white',
            'expired': 'bg-secondary text-white',
            'hired': 'bg-primary text-white',
            'scheduled': 'bg-primary text-white',
            'completed': 'bg-success text-white',
            'cancelled': 'bg-danger text-white',
            'no-show': 'bg-warning text-dark'
        };
        return classes[status.toLowerCase()] || 'bg-secondary text-white';
    };

    const getMethodBadgeClass = (method: string) => {
        const classes: Record<string, string> = {
            'submitted': 'bg-blue-500 text-white',
            'shared': 'bg-yellow-500 text-white',
            'presented': 'bg-green-500 text-white'
        };
        return classes[method.toLowerCase()] || 'bg-gray-500 text-white';
    };

    // View components
    const renderViewTabs = () => (
        <div className="mb-6">
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-8">
                    {[
                        { id: 'kanban', label: 'Pipeline Board', icon: '📊' },
                        { id: 'introductions', label: 'Introductions', icon: '🤝' },
                        { id: 'interviews', label: 'Interviews', icon: '📅' },
                        { id: 'employer-centric', label: 'Employer View', icon: '🏢' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setView(tab.id as PipelineView);
                                updateURL(tab.id as PipelineView);
                            }}
                            className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${view === tab.id
                                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                }`}
                        >
                            <span>{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );

    const renderKanbanView = () => (
        <div>
            {/* Pipeline Stats - Simplified
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
                {stages.map((stage) => (
                    <div key={stage.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <span className="text-2xl">{stage.icon}</span>
                            <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                {stage.candidates.length}
                            </span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 font-medium">
                            {stage.title}
                        </p>
                    </div>
                ))}
            </div> */}

            {/* Kanban Board - Cleaner Design */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {stages.map((stage) => (
                    <div key={stage.id} className="flex flex-col">
                        {/* Column Header - Minimal */}
                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 mb-3 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">{stage.icon}</span>
                                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                        {stage.title}
                                    </h3>
                                </div>
                                {/* <span className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-0.5 rounded-full text-xs font-semibold">
                                    {stage.candidates.length}
                                </span> */}
                            </div>
                        </div>

                        {/* Candidates List - Simplified Cards */}
                        <div className="space-y-2 flex-1">
                            {stage.candidates.map((candidate) => (
                                <div
                                    key={candidate.id}
                                    onClick={() => {
                                        setSelectedCandidate(candidate);
                                        setShowDetails(true);
                                    }}
                                    className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-blue-500 hover:shadow-sm transition-all"
                                >
                                    {/* Candidate Header */}
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0">
                                            {getInitials(candidate.firstName, candidate.lastName)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                                {candidate.firstName} {candidate.lastName}
                                            </h4>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                {candidate.trade || 'Trade Professional'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Match Score - Compact */}
                                    {candidate.matchScore && (
                                        <div className="flex items-center justify-between text-xs mb-2">
                                            <span className="text-gray-600 dark:text-gray-400">Match Score</span>
                                            <span className="font-semibold text-green-600 dark:text-green-400">
                                                {candidate.matchScore}%
                                            </span>
                                        </div>
                                    )}

                                    {/* Job Title - Compact */}
                                    {candidate.jobTitle && (
                                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 truncate">
                                            {candidate.jobTitle}
                                        </p>
                                    )}

                                    {/* Date - Compact */}
                                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-700">
                                        <span>{formatDate(candidate.appliedDate)}</span>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleStatusUpdate(candidate, stage.id);
                                            }}
                                            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                                        >
                                            Update →
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {/* Empty State - Minimal */}
                            {stage.candidates.length === 0 && (
                                <div className="text-center py-8 text-gray-400 dark:text-gray-600">
                                    <div className="text-3xl mb-2 opacity-50">{stage.icon}</div>
                                    <p className="text-xs">No candidates</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderIntroductionsView = () => (
        <div>
            {/* Filters - Cleaner */}
            <div className="mb-6 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex gap-2">
                    {['all', 'pending', 'accepted', 'rejected', 'hired'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setIntroStatusFilter(status)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${introStatusFilter === status
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-500'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>
                <Link
                    href="/recruiters-dashboard/introductions/create"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    + New Introduction
                </Link>
            </div>

            {/* Introductions List - Simplified */}
            <div className="space-y-3">
                {introductions
                    .filter(intro => introStatusFilter === 'all' || intro.status === introStatusFilter)
                    .map((intro) => (
                        <div key={intro.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex-1">
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                                        {intro.candidateName}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {intro.candidateTitle}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadgeClass(intro.status)}`}>
                                        {intro.status}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Company</span>
                                    <p className="text-gray-900 dark:text-white font-medium">{intro.companyName}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Location</span>
                                    <p className="text-gray-900 dark:text-white font-medium">{intro.companyLocation}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Introduced</span>
                                    <p className="text-gray-900 dark:text-white font-medium">{formatDate(intro.introducedAt)}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Days Ago</span>
                                    <p className="text-gray-900 dark:text-white font-medium">{intro.daysAgo} days</p>
                                </div>
                            </div>
                        </div>
                    ))}
            </div>
        </div>
    );

    const renderInterviewsView = () => {
        const filteredInterviews = interviews.filter(interview => {
            const isUpcoming = (scheduledAt: string) => new Date(scheduledAt) > new Date();
            const matchesView = viewFilter === 'all' ||
                (viewFilter === 'upcoming' && isUpcoming(interview.scheduledAt)) ||
                (viewFilter === 'past' && !isUpcoming(interview.scheduledAt));
            const matchesStatus = interviewStatusFilter === 'all' || interview.status === interviewStatusFilter;
            return matchesView && matchesStatus;
        });

        return (
            <div>
                {/* Filters - Cleaner */}
                <div className="mb-6 flex flex-wrap gap-3 items-center justify-between">
                    <div className="flex gap-2">
                        {[
                            { value: 'upcoming', label: 'Upcoming' },
                            { value: 'past', label: 'Past' },
                            { value: 'all', label: 'All' }
                        ].map((filter) => (
                            <button
                                key={filter.value}
                                onClick={() => setViewFilter(filter.value as any)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${viewFilter === filter.value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-500'
                                    }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        {['all', 'scheduled', 'completed', 'cancelled'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setInterviewStatusFilter(status)}
                                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${interviewStatusFilter === status
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-purple-500'
                                    }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Interviews List - Simplified */}
                <div className="space-y-3">
                    {filteredInterviews.map((interview) => (
                        <div key={interview.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-purple-500 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex-1">
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                                        {interview.candidateName}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {interview.candidateTitle} • {interview.companyName}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadgeClass(interview.status)}`}>
                                        {interview.status}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Position</span>
                                    <p className="text-gray-900 dark:text-white font-medium">{interview.position}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Scheduled</span>
                                    <p className="text-gray-900 dark:text-white font-medium">{formatDate(interview.scheduledAt)}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Duration</span>
                                    <p className="text-gray-900 dark:text-white font-medium">{interview.duration} min</p>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400 text-xs">Type</span>
                                    <p className="text-gray-900 dark:text-white font-medium capitalize">{interview.type}</p>
                                </div>
                            </div>

                            {interview.notes && (
                                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                                    <p className="text-sm text-gray-700 dark:text-gray-300">{interview.notes}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {filteredInterviews.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-4xl mb-3 opacity-50">📅</div>
                        <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">
                            No interviews found
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            No interviews match your current filters.
                        </p>
                    </div>
                )}
            </div>
        );
    };

    const renderEmployerCentricView = () => (
        <div>
            {/* Filters - Cleaner */}
            <div className="mb-6 flex flex-wrap gap-3 items-center">
                <div className="flex gap-2 items-center">
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Candidates per employer:</label>
                    <select
                        value={limit}
                        onChange={(e) => setLimit(Number(e.target.value))}
                        className="px-2 py-1 border border-gray-300 dark:border-gray-700 rounded text-xs bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    >
                        <option value={3}>3</option>
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                    </select>
                </div>

                <div className="flex gap-2 items-center">
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Min match score:</label>
                    <select
                        value={minScore}
                        onChange={(e) => setMinScore(Number(e.target.value))}
                        className="px-2 py-1 border border-gray-300 dark:border-gray-700 rounded text-xs bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    >
                        <option value={50}>50%</option>
                        <option value={60}>60%</option>
                        <option value={70}>70%</option>
                        <option value={80}>80%</option>
                        <option value={90}>90%</option>
                    </select>
                </div>
            </div>

            {/* Employer Matches - Enhanced */}
            <div className="space-y-4">
                {employerMatches.map((employerData: any) => {
                    const selectedCount = Array.from(selectedCandidates).filter(key => {
                        const [, jobId] = key.split('-');
                        return employerData.jobs.some((job: any) => job.id === jobId);
                    }).length;

                    const totalUnintroduced = employerData.jobs.reduce((sum: number, job: any) =>
                        sum + (job.topMatches?.filter((m: any) => !m.isIntroduced).length || 0), 0
                    );

                    return (
                        <div key={employerData.employer.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                            {/* Employer Header with Metrics */}
                            <div className="mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {employerData.employer.companyName}
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            {employerData.employer.city || employerData.employer.completeAddress} {employerData.employer.industry && `• ${employerData.employer.industry}`}
                                        </p>
                                    </div>

                                    {/* Quick Metrics */}
                                    <div className="flex gap-3">
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                                {employerData.jobs.length}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">Active Jobs</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-green-600 dark:text-green-400">
                                                {employerData.totalTopMatches}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">Top Matches</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                                                {employerData.totalIntroductions || 0}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">Introduced</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Bulk Actions Bar */}
                                {totalUnintroduced > 0 && (
                                    <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => selectAllForEmployer(employerData)}
                                                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                                            >
                                                Select All ({totalUnintroduced})
                                            </button>
                                            {selectedCount > 0 && (
                                                <>
                                                    <span className="text-xs text-gray-400">|</span>
                                                    <button
                                                        onClick={() => deselectAllForEmployer(employerData)}
                                                        className="text-xs text-gray-600 dark:text-gray-400 hover:underline"
                                                    >
                                                        Deselect All
                                                    </button>
                                                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                                        {selectedCount} selected
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                        {selectedCount > 0 && (
                                            <button
                                                onClick={() => handleBulkIntroduction(employerData)}
                                                disabled={bulkIntroducing}
                                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                                            >
                                                {bulkIntroducing ? 'Introducing...' : `Introduce ${selectedCount} →`}
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Jobs and Top Matches */}
                            <div className="space-y-3">
                                {employerData.jobs.map((job: any) => (
                                    <div key={job.id} className="border border-gray-100 dark:border-gray-700 rounded-lg p-3">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                                                {job.title}
                                            </h4>
                                            <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded">
                                                {job.trade}
                                            </span>
                                        </div>

                                        {/* Top Matches for this Job */}
                                        {job.topMatches && job.topMatches.length > 0 ? (
                                            <div className="space-y-2 mt-2">
                                                {job.topMatches.map((match: any) => {
                                                    const selectionKey = `${match.candidate.id}-${job.id}`;
                                                    const isSelected = selectedCandidates.has(selectionKey);

                                                    return (
                                                        <div key={match.candidate.id} className={`flex items-center gap-2 p-2 rounded transition-colors ${isSelected
                                                            ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700'
                                                            : 'bg-gray-50 dark:bg-gray-700/50'
                                                            }`}>
                                                            {/* Checkbox */}
                                                            {!match.isIntroduced && (
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isSelected}
                                                                    onChange={() => toggleCandidateSelection(match.candidate.id, job.id)}
                                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                                                />
                                                            )}

                                                            {/* Candidate Info */}
                                                            <div className="flex-1">
                                                                <h5 className="font-medium text-gray-900 dark:text-white text-xs">
                                                                    {match.candidate.firstName} {match.candidate.lastName}
                                                                </h5>
                                                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                                                    {match.candidate.licenseType} • {match.candidate.yearsExperience || 0} yrs exp
                                                                    {match.distanceMiles && ` • ${match.distanceMiles}mi`}
                                                                </p>
                                                            </div>

                                                            {/* Match Score */}
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-sm font-semibold ${match.matchScore >= 80
                                                                    ? 'text-green-600 dark:text-green-400'
                                                                    : match.matchScore >= 60
                                                                        ? 'text-yellow-600 dark:text-yellow-400'
                                                                        : 'text-orange-600 dark:text-orange-400'
                                                                    }`}>
                                                                    {Math.round(match.matchScore)}%
                                                                </span>

                                                                {/* Action Buttons */}
                                                                {match.isIntroduced ? (
                                                                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                                                                        ✓ Introduced
                                                                    </span>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => handleIntroduction(match.candidate.id, job.id, employerData.employer.id)}
                                                                        className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap"
                                                                    >
                                                                        Introduce →
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                                No matches found above {minScore}%
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {employerMatches.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-4xl mb-3 opacity-50">🏢</div>
                    <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">
                        No employer matches found
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Try adjusting your filters to see more results.
                    </p>
                </div>
            )}
        </div>
    );

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <MobileMenu />
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Pipeline Management" />
                        <MenuToggler />
                        <div className="text-center py-12">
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
            <MobileMenu />
            <DashboardRecruiterSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Pipeline Management" />
                    <MenuToggler />

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content">
                                    {renderViewTabs()}

                                    {view === 'kanban' && renderKanbanView()}
                                    {view === 'introductions' && renderIntroductionsView()}
                                    {view === 'interviews' && renderInterviewsView()}
                                    {view === 'employer-centric' && renderEmployerCentricView()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Status Update Modal */}
            {showStatusModal && candidateToUpdate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Update Status: {candidateToUpdate.candidate.firstName} {candidateToUpdate.candidate.lastName}
                        </h3>

                        <div className="space-y-3">
                            {statusValidationRules[candidateToUpdate.currentStage]?.map((nextStatus) => (
                                <button
                                    key={nextStatus}
                                    onClick={() => executeStatusChange(
                                        candidateToUpdate.candidate,
                                        candidateToUpdate.currentStage,
                                        nextStatus
                                    )}
                                    className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                                >
                                    <div className="font-medium text-gray-900 dark:text-white">
                                        Move to {nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowStatusModal(false);
                                    setCandidateToUpdate(null);
                                }}
                                className="flex-1 px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Candidate Details Modal */}
            {showDetails && selectedCandidate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                {selectedCandidate.firstName} {selectedCandidate.lastName}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowDetails(false);
                                    setSelectedCandidate(null);
                                }}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Basic Information</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium">Trade:</span> {selectedCandidate.trade}
                                    </div>
                                    <div>
                                        <span className="font-medium">Title:</span> {selectedCandidate.title}
                                    </div>
                                    <div>
                                        <span className="font-medium">Applied:</span> {formatDate(selectedCandidate.appliedDate)}
                                    </div>
                                    {selectedCandidate.matchScore && (
                                        <div>
                                            <span className="font-medium">Match Score:</span> {selectedCandidate.matchScore}%
                                        </div>
                                    )}
                                </div>
                            </div>

                            {selectedCandidate.jobTitle && (
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Position</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {selectedCandidate.jobTitle}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowDetails(false);
                                    setSelectedCandidate(null);
                                }}
                                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
