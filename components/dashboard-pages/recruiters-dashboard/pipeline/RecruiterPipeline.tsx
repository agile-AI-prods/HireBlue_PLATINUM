'use client';

import { useState, useEffect } from 'react';

interface Candidate {
    id: string;
    firstName: string;
    lastName: string;
    title: string;
    trade: string;
    photo?: string;
    matchScore?: number;
    appliedDate: string;
    jobTitle?: string;
    jobId?: string;
}

interface PipelineStage {
    id: string;
    title: string;
    candidates: Candidate[];
    color: string;
    icon: string;
}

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
        color: 'bg-gray-100 dark:bg-gray-700',
        icon: '❌',
    },
];

export default function RecruiterPipeline() {
    const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);
    const [loading, setLoading] = useState(true);
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [showDetails, setShowDetails] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [candidateToUpdate, setCandidateToUpdate] = useState<{ candidate: Candidate; currentStage: string } | null>(null);

    // Status change validation rules
    const statusValidationRules: Record<string, string[]> = {
        'new': ['screening', 'rejected'], // New candidates can go to screening or be rejected
        'screening': ['interview', 'rejected'], // Screening can go to interview or rejected
        'interview': ['offer', 'rejected'], // Interview can go to offer or rejected (with approval)
        'offer': ['placed', 'rejected'], // Offer can go to placed or rejected (with employer confirmation)
        'placed': [], // Placed is final (no further moves)
        'rejected': [] // Rejected is final (no further moves)
    };

    const getStatusDisplayName = (status: string) => {
        const statusMap: Record<string, string> = {
            'new': 'New Applications',
            'screening': 'Screening',
            'interview': 'Interview',
            'offer': 'Offer',
            'placed': 'Placed',
            'rejected': 'Not a Fit'
        };
        return statusMap[status] || status;
    };

    const getValidNextStatuses = (currentStatus: string) => {
        return statusValidationRules[currentStatus] || [];
    };

    const handleStatusUpdate = (candidate: Candidate, currentStage: string) => {
        setCandidateToUpdate({ candidate, currentStage });
        setShowStatusModal(true);
    };

    const validateStatusChange = (candidate: Candidate, fromStatus: string, toStatus: string): { valid: boolean; message?: string } => {
        const validNextStatuses = getValidNextStatuses(fromStatus);

        if (!validNextStatuses.includes(toStatus)) {
            return {
                valid: false,
                message: `Cannot move candidate directly from ${getStatusDisplayName(fromStatus)} to ${getStatusDisplayName(toStatus)}`
            };
        }

        // Additional business logic validations
        if (toStatus === 'offer' && !candidate.jobId) {
            return {
                valid: false,
                message: 'Cannot move to Offer stage without a specific job assignment'
            };
        }

        if (toStatus === 'placed' && fromStatus !== 'offer') {
            return {
                valid: false,
                message: 'Candidates can only be placed after receiving an offer'
            };
        }

        return { valid: true };
    };

    const executeStatusChange = async (candidate: Candidate, fromStatus: string, toStatus: string, notes?: string) => {
        try {
            setLoading(true);

            const response = await fetch('/api/recruiters/pipeline/update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    candidateId: candidate.id,
                    jobId: candidate.jobId,
                    newStage: toStatus,
                    notes: notes || `Status changed from ${getStatusDisplayName(fromStatus)} to ${getStatusDisplayName(toStatus)}`,
                    priority: 'medium'
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to update candidate status');
            }

            // Update local state
            setStages(prevStages => {
                const newStages = prevStages.map(stage => ({
                    ...stage,
                    candidates: stage.candidates.filter(c => c.id !== candidate.id)
                }));

                const targetStage = newStages.find(stage => stage.id === toStatus);
                if (targetStage) {
                    targetStage.candidates.push(candidate);
                }

                return newStages;
            });

            // Show success notification with business context
            let successMessage = `${candidate.firstName} ${candidate.lastName} moved to ${getStatusDisplayName(toStatus)}`;

            if (toStatus === 'interview') {
                successMessage += '. Remember to schedule the interview and notify the employer.';
            } else if (toStatus === 'offer') {
                successMessage += '. Employer approval required before extending offer.';
            } else if (toStatus === 'placed') {
                successMessage += '. Congratulations on the successful placement!';
            }

            // You can add notification here if you have a notification system
            console.log(successMessage);

        } catch (error) {
            console.error('Error updating status:', error);
            // You can add error notification here
        } finally {
            setLoading(false);
            setShowStatusModal(false);
            setCandidateToUpdate(null);
        }
    };

    useEffect(() => {
        fetchPipelineData();
    }, []);

    const fetchPipelineData = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/recruiters/pipeline');
            if (response.ok) {
                const data = await response.json();

                // Organize candidates by stage
                const stageMap: { [key: string]: Candidate[] } = {
                    new: [],
                    screening: [],
                    interview: [],
                    offer: [],
                    placed: [],
                    rejected: [],
                };

                data.candidates?.forEach((candidate: any) => {
                    const stage = candidate.pipelineStage || 'new';
                    if (stageMap[stage]) {
                        stageMap[stage].push({
                            id: candidate.id,
                            firstName: candidate.firstName,
                            lastName: candidate.lastName,
                            title: candidate.title || 'Candidate',
                            trade: candidate.licenseType || 'Unknown',
                            photo: candidate.photo,
                            matchScore: candidate.matchScore,
                            appliedDate: candidate.appliedDate || new Date().toISOString(),
                            jobTitle: candidate.jobTitle,
                            jobId: candidate.jobId,
                        });
                    }
                });

                setStages(INITIAL_STAGES.map(stage => ({
                    ...stage,
                    candidates: stageMap[stage.id] || [],
                })));
            }
        } catch (error) {
            console.error('Failed to fetch pipeline data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    const totalCandidates = stages.reduce((sum, stage) => sum + stage.candidates.length, 0);

    return (
        <div className="recruiter-pipeline">
            {/* Header Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Pipeline Management
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            {totalCandidates} candidates in pipeline
                        </p>
                    </div>
                    <button
                        onClick={fetchPipelineData}
                        disabled={loading}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Loading...
                            </>
                        ) : (
                            <>
                                🔄 Refresh
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Pipeline Statistics */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pipeline Overview</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {stages.map((stage) => (
                        <div
                            key={stage.id}
                            className={`${stage.color} rounded-lg p-4 border border-gray-200 dark:border-gray-600 min-h-[120px] transition-all hover:shadow-md`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl flex-shrink-0">{stage.icon}</span>
                                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {stage.candidates.length}
                                </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-tight break-words">
                                {stage.title}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Kanban Board */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Candidate Pipeline</h3>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        Click on candidates to view details and update status
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    {stages.map((stage) => (
                        <div
                            key={stage.id}
                            className="min-w-0 max-w-full" // Prevent overflow
                        >
                            {/* Table Header Style */}
                            <div className={`${stage.color} rounded-lg mb-4 border border-gray-300 dark:border-gray-600 shadow-sm overflow-hidden`}>
                                <div className="px-4 py-3">
                                    <div className="flex items-center justify-center gap-2 mb-2">
                                        <span className="text-lg text-white">{stage.icon}</span>
                                        <span className="bg-white text-gray-800 px-2 py-1 rounded-full text-sm font-bold min-w-[24px] text-center">
                                            {stage.candidates.length}
                                        </span>
                                    </div>
                                    <h3 className="text-white font-semibold text-sm text-center truncate">
                                        {stage.title}
                                    </h3>
                                </div>
                            </div>

                            {/* Candidates List */}
                            <div className="space-y-3 min-h-[400px]">
                                {stage.candidates.map((candidate, index) => (
                                    <div
                                        key={candidate.id}
                                        onClick={() => {
                                            setSelectedCandidate(candidate);
                                            setShowDetails(true);
                                        }}
                                        className="bg-white dark:bg-gray-700 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-gray-600 cursor-pointer hover:shadow-md hover:border-blue-300 dark:hover:border-blue-500 transition-all duration-200 w-full"
                                    >
                                        {/* Avatar */}
                                        <div className="flex justify-center mb-3">
                                            {candidate.photo ? (
                                                <div className="relative">
                                                    <img
                                                        src={candidate.photo}
                                                        alt={`${candidate.firstName} ${candidate.lastName}`}
                                                        className="w-14 h-14 rounded-full object-cover border-3 border-white dark:border-gray-600 shadow-lg"
                                                    />
                                                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-700 flex items-center justify-center">
                                                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative">
                                                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white flex items-center justify-center font-bold text-lg shadow-lg border-3 border-white dark:border-gray-600">
                                                        {getInitials(candidate.firstName, candidate.lastName)}
                                                    </div>
                                                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-700 flex items-center justify-center">
                                                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Candidate Info */}
                                        <div className="text-center mb-3">
                                            <h4 className="font-bold text-gray-900 dark:text-white text-sm leading-tight mb-1 truncate">
                                                {candidate.firstName} {candidate.lastName}
                                            </h4>
                                            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                                {candidate.trade || 'Trade Professional'}
                                            </p>
                                        </div>

                                        {/* Match Score */}
                                        {candidate.matchScore && (
                                            <div className="flex justify-center mb-3">
                                                <span className="bg-gradient-to-r from-green-400 to-green-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1">
                                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                    {candidate.matchScore}% Match
                                                </span>
                                            </div>
                                        )}

                                        {/* Job Title */}
                                        {candidate.jobTitle && (
                                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2 mb-3 border border-blue-200 dark:border-blue-700">
                                                <p className="text-xs text-blue-700 dark:text-blue-300 text-center font-medium truncate">
                                                    📄 {candidate.jobTitle}
                                                </p>
                                            </div>
                                        )}

                                        {/* Date */}
                                        <div className="text-center mb-3">
                                            <div className="flex items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                {formatDate(candidate.appliedDate)}
                                            </div>
                                        </div>

                                        {/* Action Button */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleStatusUpdate(candidate, stage.id);
                                            }}
                                            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                            Update Status
                                        </button>
                                    </div>
                                ))}

                                {/* Empty State */}
                                {stage.candidates.length === 0 && (
                                    <div className="text-center py-8 text-gray-400 dark:text-gray-500 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                                        <div className="text-3xl mb-2">{stage.icon}</div>
                                        <p className="text-xs font-medium mb-1">No candidates yet</p>
                                        <p className="text-xs">Candidates will appear here</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Candidate Details Modal */}
            {showDetails && selectedCandidate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {selectedCandidate.firstName} {selectedCandidate.lastName}
                                </h3>
                                <button
                                    onClick={() => setShowDetails(false)}
                                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Trade</p>
                                    <p className="font-medium text-gray-900 dark:text-white">{selectedCandidate.trade}</p>
                                </div>

                                {selectedCandidate.jobTitle && (
                                    <div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Applied For</p>
                                        <p className="font-medium text-gray-900 dark:text-white">{selectedCandidate.jobTitle}</p>
                                    </div>
                                )}

                                {selectedCandidate.matchScore && (
                                    <div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Match Score</p>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                                                <div
                                                    className="bg-green-500 h-3 rounded-full"
                                                    style={{ width: `${selectedCandidate.matchScore}%` }}
                                                />
                                            </div>
                                            <span className="font-bold text-green-600 dark:text-green-400">
                                                {selectedCandidate.matchScore}%
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Applied Date</p>
                                    <p className="font-medium text-gray-900 dark:text-white">
                                        {new Date(selectedCandidate.appliedDate).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex gap-3">
                                <button className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                                    View Full Profile
                                </button>
                                <button className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600">
                                    Schedule Interview
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Status Update Modal */}
            {showStatusModal && candidateToUpdate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Update Status for {candidateToUpdate.candidate.firstName} {candidateToUpdate.candidate.lastName}
                        </h3>

                        <div className="mb-4">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                Current Status: <span className="font-medium">{getStatusDisplayName(candidateToUpdate.currentStage)}</span>
                            </p>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Select New Status:
                                </label>
                                {getValidNextStatuses(candidateToUpdate.currentStage).map(status => (
                                    <button
                                        key={status}
                                        onClick={() => {
                                            const validation = validateStatusChange(
                                                candidateToUpdate.candidate,
                                                candidateToUpdate.currentStage,
                                                status
                                            );

                                            if (validation.valid) {
                                                executeStatusChange(
                                                    candidateToUpdate.candidate,
                                                    candidateToUpdate.currentStage,
                                                    status
                                                );
                                            } else {
                                                alert(validation.message);
                                            }
                                        }}
                                        className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {getStatusDisplayName(status)}
                                            </span>
                                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                                {status === 'interview' && '⚠️ Requires scheduling'}
                                                {status === 'offer' && '⚠️ Requires employer approval'}
                                                {status === 'placed' && '🎉 Final placement'}
                                                {status === 'rejected' && '❌ Final rejection'}
                                            </span>
                                        </div>
                                    </button>
                                ))}

                                {getValidNextStatuses(candidateToUpdate.currentStage).length === 0 && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                                        No further status changes available for this stage.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowStatusModal(false);
                                    setCandidateToUpdate(null);
                                }}
                                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

