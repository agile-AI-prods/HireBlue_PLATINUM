'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import MatchScoreBadge from '@/components/matching/MatchScoreBadge';
import QuadrantRadarChart from '@/components/matching/QuadrantRadarChart';

interface IntroductionWizardProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    candidateId?: string;
    jobId?: string;
}

export default function IntroductionWizard({
    isOpen,
    onClose,
    onSuccess,
    candidateId: initialCandidateId,
    jobId: initialJobId
}: IntroductionWizardProps) {
    const { data: session } = useSession();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [candidateId, setCandidateId] = useState(initialCandidateId || '');
    const [jobId, setJobId] = useState(initialJobId || '');
    const [method, setMethod] = useState<'submitted' | 'shared' | 'presented'>('submitted');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [candidates, setCandidates] = useState<any[]>([]);
    const [jobs, setJobs] = useState<any[]>([]);
    const [matchData, setMatchData] = useState<any>(null);
    const [loadingMatch, setLoadingMatch] = useState(false);
    const [loadingCandidates, setLoadingCandidates] = useState(false);
    const [loadingJobs, setLoadingJobs] = useState(false);

    // Fetch candidates and jobs on mount
    useEffect(() => {
        if (isOpen) {
            fetchCandidates();
            fetchJobs();
        }
    }, [isOpen]);

    // Fetch match data when both candidate and job are selected
    useEffect(() => {
        if (candidateId && jobId) {
            fetchMatchData();
        }
    }, [candidateId, jobId]);

    const fetchCandidates = async () => {
        try {
            setLoadingCandidates(true);
            const response = await fetch('/api/candidates?limit=100');
            if (response.ok) {
                const data = await response.json();
                setCandidates(data.data || []);
                console.log('Loaded candidates:', data.data?.length || 0);
                console.log('Pre-selected candidate ID:', initialCandidateId);
            }
        } catch (error) {
            console.error('Error fetching candidates:', error);
        } finally {
            setLoadingCandidates(false);
        }
    };

    const fetchJobs = async () => {
        try {
            setLoadingJobs(true);
            const response = await fetch('/api/jobs?status=published&limit=100');
            if (response.ok) {
                const data = await response.json();
                setJobs(data.jobs || []);
                console.log('Loaded jobs:', data.jobs?.length || 0);
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoadingJobs(false);
        }
    };

    const fetchMatchData = async () => {
        try {
            setLoadingMatch(true);
            const response = await fetch(
                `/api/matching/candidate/${candidateId}?jobId=${jobId}&limit=1`
            );
            if (response.ok) {
                const data = await response.json();
                if (data.matches && data.matches.length > 0) {
                    setMatchData(data.matches[0]);
                }
            }
        } catch (error) {
            console.error('Error fetching match data:', error);
        } finally {
            setLoadingMatch(false);
        }
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch('/api/introductions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    candidateId,
                    jobId,
                    employerId: jobs.find(j => j.id === jobId)?.employerId,
                    method,
                    message
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to create introduction');
            }

            onSuccess?.();
            onClose();

            // Reset form
            setCandidateId('');
            setJobId('');
            setMethod('submitted');
            setMessage('');
            setStep(1);
            setMatchData(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const selectedCandidate = candidates.find(c => c.id === candidateId);
    const selectedJob = jobs.find(j => j.id === jobId);

    return (
        <>
            {/* Backdrop */}
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={onClose} />

            {/* Modal */}
            <div className="modal fade show d-block" tabIndex={-1} style={{ zIndex: 1055 }}>
                <div className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
                    <div className="modal-content dark:bg-gray-800">
                        {/* Header */}
                        <div className="modal-header border-bottom dark:border-gray-700">
                            <div>
                                <h5 className="modal-title dark:text-white">Create Introduction</h5>
                                <p className="text-muted small mb-0 dark:text-gray-400">
                                    Step {step} of 3 - {step === 1 ? 'Select Candidate & Job' : step === 2 ? 'Review Match' : 'Finalize'}
                                </p>
                            </div>
                            <button type="button" className="btn-close dark:invert" onClick={onClose} />
                        </div>

                        {/* Body */}
                        <div className="modal-body">
                            {error && (
                                <div className="alert alert-danger mb-3">
                                    {error}
                                </div>
                            )}

                            {/* Step 1: Select Candidate & Job */}
                            {step === 1 && (
                                <div className="row g-4">
                                    <div className="col-md-6">
                                        <h6 className="mb-3 dark:text-white">
                                            Select Candidate
                                            {initialCandidateId && (
                                                <span className="badge bg-info ms-2">Pre-selected</span>
                                            )}
                                        </h6>

                                        {loadingCandidates ? (
                                            <div className="text-center py-4">
                                                <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                    <span className="visually-hidden">Loading candidates...</span>
                                                </div>
                                                <p className="small text-muted mt-2 dark:text-gray-400">Loading candidates...</p>
                                            </div>
                                        ) : candidates.length === 0 ? (
                                            <div className="text-center py-4">
                                                <p className="text-muted dark:text-gray-400">No candidates found</p>
                                            </div>
                                        ) : (
                                            <div className="candidate-list" style={{ maxHeight: 400, overflowY: 'auto' }}>
                                                {candidates.map((candidate) => (
                                                    <div
                                                        key={candidate.id}
                                                        className={`candidate-card p-3 mb-2 border rounded cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${candidateId === candidate.id ? 'border-primary bg-primary bg-opacity-10' : 'dark:border-gray-700'
                                                            }`}
                                                        onClick={() => setCandidateId(candidate.id)}
                                                    >
                                                        <div className="d-flex justify-content-between">
                                                            <div>
                                                                <h6 className="mb-1 dark:text-white">
                                                                    {candidate.firstName} {candidate.lastName}
                                                                </h6>
                                                                <div className="small text-muted dark:text-gray-400">
                                                                    {candidate.licenseType} • {candidate.location}
                                                                </div>
                                                                {candidate.assessmentCompleted && (
                                                                    <span className="badge bg-success mt-1">Assessment Complete</span>
                                                                )}
                                                            </div>
                                                            {candidateId === candidate.id && (
                                                                <div className="text-primary">✓</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {candidateId && !selectedCandidate && !loadingCandidates && (
                                            <div className="alert alert-warning mt-2">
                                                <small>
                                                    <i className="la la-exclamation-triangle me-1"></i>
                                                    Selected candidate (ID: {candidateId}) not found in the current list.
                                                </small>
                                            </div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <h6 className="mb-3 dark:text-white">Select Job</h6>

                                        {loadingJobs ? (
                                            <div className="text-center py-4">
                                                <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                    <span className="visually-hidden">Loading jobs...</span>
                                                </div>
                                                <p className="small text-muted mt-2 dark:text-gray-400">Loading jobs...</p>
                                            </div>
                                        ) : jobs.length === 0 ? (
                                            <div className="text-center py-4">
                                                <p className="text-muted dark:text-gray-400">No jobs found</p>
                                            </div>
                                        ) : (
                                            <div className="job-list" style={{ maxHeight: 400, overflowY: 'auto' }}>
                                                {jobs.map((job) => (
                                                    <div
                                                        key={job.id}
                                                        className={`job-card p-3 mb-2 border rounded cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${jobId === job.id ? 'border-primary bg-primary bg-opacity-10' : 'dark:border-gray-700'
                                                            }`}
                                                        onClick={() => setJobId(job.id)}
                                                    >
                                                        <div className="d-flex justify-content-between">
                                                            <div>
                                                                <h6 className="mb-1 dark:text-white">{job.title}</h6>
                                                                <div className="small text-muted dark:text-gray-400">
                                                                    {job.companyName || 'Company'} • {job.location}
                                                                </div>
                                                                {job.salaryMin && job.salaryMax && (
                                                                    <div className="small text-success mt-1">
                                                                        ${(job.salaryMin / 1000).toFixed(0)}k-${(job.salaryMax / 1000).toFixed(0)}k
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {jobId === job.id && (
                                                                <div className="text-primary">✓</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Review Match */}
                            {step === 2 && (
                                <div>
                                    {loadingMatch ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" />
                                            <p className="mt-2 text-muted">Loading match data...</p>
                                        </div>
                                    ) : matchData ? (
                                        <div>
                                            <div className="match-summary mb-4 p-4 bg-light dark:bg-gray-700 rounded">
                                                <div className="row align-items-center">
                                                    <div className="col-md-8">
                                                        <h5 className="mb-2 dark:text-white">
                                                            {selectedCandidate?.firstName} {selectedCandidate?.lastName}
                                                            <span className="mx-2">→</span>
                                                            {selectedJob?.title}
                                                        </h5>
                                                        <p className="text-muted mb-0 dark:text-gray-400">
                                                            {selectedJob?.companyName} • {selectedJob?.location}
                                                        </p>
                                                    </div>
                                                    <div className="col-md-4 text-end">
                                                        <MatchScoreBadge score={matchData.overallScore || matchData.scores?.overall || 0} size="lg" />
                                                        <div className="small text-muted mt-1 dark:text-gray-400">Overall Match</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Match Factors */}
                                            <div className="row g-3 mb-4">
                                                <div className="col-md-3">
                                                    <div className="text-center p-3 border rounded dark:border-gray-700">
                                                        <div className="h2 mb-1 text-primary">{Math.round(matchData.scores?.motivation || 0)}%</div>
                                                        <div className="small text-muted dark:text-gray-400">Motivation</div>
                                                    </div>
                                                </div>
                                                <div className="col-md-3">
                                                    <div className="text-center p-3 border rounded dark:border-gray-700">
                                                        <div className="h2 mb-1 text-success">{Math.round(matchData.scores?.wage || 0)}%</div>
                                                        <div className="small text-muted dark:text-gray-400">Salary</div>
                                                    </div>
                                                </div>
                                                <div className="col-md-3">
                                                    <div className="text-center p-3 border rounded dark:border-gray-700">
                                                        <div className="h2 mb-1 text-info">{Math.round(matchData.scores?.commute || 0)}%</div>
                                                        <div className="small text-muted dark:text-gray-400">Location</div>
                                                    </div>
                                                </div>
                                                <div className="col-md-3">
                                                    <div className="text-center p-3 border rounded dark:border-gray-700">
                                                        <div className="h2 mb-1 text-warning">{Math.round(matchData.scores?.shift || 0)}%</div>
                                                        <div className="small text-muted dark:text-gray-400">Schedule</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Quadrant Comparison */}
                                            {selectedCandidate?.qIntrinsic && selectedJob?.qIntrinsic && (
                                                <div className="mb-4">
                                                    <h6 className="mb-3 dark:text-white">Motivation Profile</h6>
                                                    <div className="d-flex justify-content-center">
                                                        <QuadrantRadarChart
                                                            candidateScores={{
                                                                qIntrinsic: selectedCandidate.qIntrinsic,
                                                                qGrowth: selectedCandidate.qGrowth,
                                                                qStability: selectedCandidate.qStability,
                                                                qSwitching: selectedCandidate.qSwitching
                                                            }}
                                                            jobScores={{
                                                                qIntrinsic: selectedJob.qIntrinsic,
                                                                qGrowth: selectedJob.qGrowth,
                                                                qStability: selectedJob.qStability,
                                                                qSwitching: selectedJob.qSwitching
                                                            }}
                                                            size={300}
                                                            showComparison={true}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {/* Strengths */}
                                            {matchData.insights?.strengths && matchData.insights.strengths.length > 0 && (
                                                <div className="mb-3">
                                                    <h6 className="text-success mb-2 dark:text-green-400">✓ Why This Is a Great Match</h6>
                                                    <ul className="list-unstyled">
                                                        {matchData.insights.strengths.map((strength: string, idx: number) => (
                                                            <li key={idx} className="mb-1">
                                                                <span className="text-success me-2">•</span>
                                                                {strength}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="alert alert-warning">
                                            <p className="mb-0">No match data available for this candidate-job pair.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Step 3: Finalize */}
                            {step === 3 && (
                                <div>
                                    <div className="mb-4">
                                        <h6 className="mb-2 dark:text-white">Introduction Summary</h6>
                                        <div className="p-3 bg-light dark:bg-gray-700 rounded">
                                            <p className="mb-1">
                                                <strong>Candidate:</strong> {selectedCandidate?.firstName} {selectedCandidate?.lastName}
                                            </p>
                                            <p className="mb-1">
                                                <strong>Job:</strong> {selectedJob?.title} at {selectedJob?.companyName}
                                            </p>
                                            <p className="mb-0">
                                                <strong>Match Score:</strong> {matchData?.matchScore?.overallScore || 'N/A'}%
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label dark:text-white">Introduction Method *</label>
                                        <select
                                            className="form-select dark:bg-gray-700 dark:text-white dark:border-gray-600"
                                            value={method}
                                            onChange={(e) => setMethod(e.target.value as any)}
                                        >
                                            <option value="submitted">Submitted (Resume to employer)</option>
                                            <option value="shared">Shared (Profile shared, no resume)</option>
                                            <option value="presented">Presented (Full candidate package)</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label dark:text-white">Introduction Message (Optional)</label>
                                        <textarea
                                            className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                                            rows={4}
                                            placeholder="Add a personalized note highlighting why this is a great match..."
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                        />
                                    </div>

                                    <div className="alert alert-info">
                                        <small>
                                            <strong>Note:</strong> Creating this introduction will start a 365-day ownership period. You'll earn commission if this results in a placement.
                                        </small>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="modal-footer border-top dark:border-gray-700">
                            <button type="button" className="btn btn-secondary" onClick={onClose}>
                                Cancel
                            </button>
                            {step > 1 && (
                                <button
                                    type="button"
                                    className="btn btn-outline-primary"
                                    onClick={() => setStep((s) => (s - 1) as any)}
                                >
                                    ← Back
                                </button>
                            )}
                            {step < 3 ? (
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => setStep((s) => (s + 1) as any)}
                                    disabled={step === 1 && (!candidateId || !jobId)}
                                >
                                    Next →
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={handleSubmit}
                                    disabled={loading}
                                >
                                    {loading ? 'Creating...' : 'Create Introduction'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
        .cursor-pointer {
          cursor: pointer;
        }
      `}</style>
        </>
    );
}
