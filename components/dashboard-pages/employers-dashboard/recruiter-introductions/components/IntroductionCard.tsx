"use client";
import { useState } from "react";
import Link from "next/link";

interface IntroductionCardProps {
    introduction: {
        id: string;
        status: string;
        introducedAt: string;
        ownershipExpiresAt: string;
        method: string;
        message?: string;
        response?: string;
        respondedAt?: string;
        matchScore?: number;
        candidate: {
            id: string;
            name: string;
            email: string;
            licenseType: string;
            experienceYears: number;
            location: string;
            desiredSalaryMin?: number;
            desiredSalaryMax?: number;
            assessmentCompleted: boolean;
        };
        recruiter?: {
            id: string;
            name: string;
            email: string;
            title?: string;
            territory?: string;
            totalPlacements: number;
        };
        job?: {
            id: string;
            title: string;
            location: string;
            salaryMin?: number;
            salaryMax?: number;
            payType: string;
        };
    };
    onStatusUpdate: (introductionId: string, status: string, response?: string) => Promise<void>;
    isUpdating: boolean;
    formatDate: (date: string) => string;
}

const IntroductionCard = ({ introduction, onStatusUpdate, isUpdating, formatDate }: IntroductionCardProps) => {
    const [showResponseModal, setShowResponseModal] = useState(false);
    const [responseText, setResponseText] = useState('');
    const [pendingStatus, setPendingStatus] = useState<string | null>(null);

    const getStatusBadge = (status: string) => {
        const badges = {
            pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
            accepted: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
            rejected: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
            contacted: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
            offered: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
            hired: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400'
        };
        return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    };

    const getMatchScoreBadge = (score?: number) => {
        if (!score) return null;

        if (score >= 85) return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
        if (score >= 70) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    };

    const formatSalary = (min?: number, max?: number, payType?: string) => {
        const prefix = payType === 'hourly' ? '$' : '$';
        const suffix = payType === 'hourly' ? '/hr' : '/year';

        if (min && max) {
            return `${prefix}${min.toLocaleString()}-${max.toLocaleString()}${suffix}`;
        }
        return `${prefix}${(min || max)?.toLocaleString()}${suffix}`;
    };

    const handleQuickAction = async (status: string) => {
        if (status === 'contacted') {
            setPendingStatus(status);
            setShowResponseModal(true);
        } else {
            await onStatusUpdate(introduction.id, status);
        }
    };

    const handleResponseSubmit = async () => {
        if (pendingStatus) {
            await onStatusUpdate(introduction.id, pendingStatus, responseText);
            setShowResponseModal(false);
            setResponseText('');
            setPendingStatus(null);
        }
    };

    const isOwnershipExpired = new Date(introduction.ownershipExpiresAt) < new Date();
    const daysUntilExpiry = Math.ceil((new Date(introduction.ownershipExpiresAt).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

    return (
        <>
            <div className="candidate-block-three">
                <div className="inner-box border rounded-lg p-4 dark:border-gray-600">
                    {/* Header with Status */}
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(introduction.status)}`}>
                                {introduction.status.toUpperCase()}
                            </span>
                            {introduction.matchScore && (
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getMatchScoreBadge(introduction.matchScore)}`}>
                                    {Math.round(introduction.matchScore)}% Match
                                </span>
                            )}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDate(introduction.introducedAt)}
                        </div>
                    </div>

                    {/* Candidate Info */}
                    <div className="content">
                        <figure className="image mb-3">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold">
                                {introduction.candidate.name?.charAt(0).toUpperCase() || 'C'}
                            </div>
                        </figure>

                        <h4 className="name mb-2">
                            <Link
                                href={`/employers-dashboard/candidate/${introduction.candidate.id}`}
                                className="dark:text-white text-lg font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                            >
                                {introduction.candidate.name}
                            </Link>
                            <div className="text-xs text-gray-500 mt-1">
                                {introduction.candidate.email}
                            </div>
                        </h4>

                        <ul className="candidate-info mb-3 text-sm text-gray-600 dark:text-gray-400">
                            <li className="designation mb-1">
                                <strong>{introduction.candidate.licenseType}</strong>
                            </li>
                            <li className="location mb-1">
                                📍 {introduction.candidate.location}
                            </li>
                            <li className="experience mb-1">
                                🔧 {introduction.candidate.experienceYears} years experience
                            </li>
                            <li className="salary mb-1">
                                💰 {formatSalary(introduction.candidate.desiredSalaryMin, introduction.candidate.desiredSalaryMax, 'salary')}
                            </li>
                        </ul>

                        {/* Job Info */}
                        {introduction.job && (
                            <div className="job-info mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded">
                                <h6 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    For Job: {introduction.job.title}
                                </h6>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                    📍 {introduction.job.location} • {formatSalary(introduction.job.salaryMin, introduction.job.salaryMax, introduction.job.payType)}
                                </p>
                            </div>
                        )}

                        {/* Recruiter Info */}
                        {introduction.recruiter && (
                            <div className="recruiter-info mb-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h6 className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                                            Introduced by: {introduction.recruiter.name}
                                        </h6>
                                        <p className="text-xs text-blue-700 dark:text-blue-300">
                                            {introduction.recruiter.title} • {introduction.recruiter.totalPlacements} placements
                                        </p>
                                        {introduction.recruiter.territory && (
                                            <p className="text-xs text-blue-600 dark:text-blue-400">
                                                Territory: {introduction.recruiter.territory}
                                            </p>
                                        )}
                                    </div>
                                    <Link
                                        href={`/employers-dashboard/messages?recruiterId=${introduction.recruiter.id}`}
                                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition-colors"
                                        title="Message recruiter"
                                    >
                                        💬 Message
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Introduction Message */}
                        {introduction.message && (
                            <div className="message mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded">
                                <h6 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                                    Introduction Message:
                                </h6>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    "{introduction.message}"
                                </p>
                            </div>
                        )}

                        {/* Response */}
                        {introduction.response && (
                            <div className="response mb-3 p-3 bg-green-50 dark:bg-green-900/20 rounded">
                                <h6 className="text-sm font-semibold text-green-900 dark:text-green-100 mb-1">
                                    Your Response:
                                </h6>
                                <p className="text-sm text-green-700 dark:text-green-300">
                                    "{introduction.response}"
                                </p>
                                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                    Responded on {formatDate(introduction.respondedAt!)}
                                </p>
                            </div>
                        )}

                        {/* Ownership Info */}
                        <div className="ownership-info mb-3 text-xs text-gray-500 dark:text-gray-400">
                            {isOwnershipExpired ? (
                                <span className="text-red-500">⚠️ Ownership expired</span>
                            ) : (
                                <span>🔒 Recruiter ownership: {daysUntilExpiry} days remaining</span>
                            )}
                        </div>

                        {/* Action Buttons */}
                        {introduction.status === 'pending' && (
                            <div className="btn-box flex gap-2">
                                <button
                                    onClick={() => handleQuickAction('accepted')}
                                    disabled={isUpdating}
                                    className="theme-btn btn-style-one bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
                                >
                                    {isUpdating ? 'Updating...' : 'Accept'}
                                </button>
                                <button
                                    onClick={() => handleQuickAction('contacted')}
                                    disabled={isUpdating}
                                    className="theme-btn btn-style-one bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
                                >
                                    Contact
                                </button>
                                <button
                                    onClick={() => handleQuickAction('rejected')}
                                    disabled={isUpdating}
                                    className="theme-btn btn-style-one bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
                                >
                                    Pass
                                </button>
                            </div>
                        )}

                        {/* Hire Action for Accepted Introductions */}
                        {introduction.status === 'accepted' && (
                            <div className="btn-box flex gap-2">
                                <button
                                    onClick={() => handleQuickAction('offered')}
                                    disabled={isUpdating}
                                    className="theme-btn btn-style-one bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isUpdating ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                            Sending Offer...
                                        </>
                                    ) : (
                                        <>
                                            📋 Make Job Offer
                                        </>
                                    )}
                                </button>
                                <Link
                                    href={`/employers-dashboard/messages?recruiterId=${introduction.recruiter?.id}`}
                                    className="theme-btn btn-style-one bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2"
                                >
                                    💬 Message Recruiter
                                </Link>
                            </div>
                        )}

                        {/* Show status for other statuses */}
                        {['contacted', 'rejected', 'offered', 'hired'].includes(introduction.status) && (
                            <div className="status-info text-center py-3">
                                {introduction.status === 'offered' && (
                                    <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg p-3">
                                        <div className="flex items-center justify-center gap-2 text-purple-700 dark:text-purple-300">
                                            <span className="text-lg">📋</span>
                                            <span className="font-semibold">Job Offer Sent</span>
                                        </div>
                                        <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
                                            Waiting for candidate to accept or decline the offer.
                                        </p>
                                    </div>
                                )}
                                {introduction.status === 'hired' && (
                                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-3">
                                        <div className="flex items-center justify-center gap-2 text-green-700 dark:text-green-300">
                                            <span className="text-lg">🎉</span>
                                            <span className="font-semibold">Successfully Hired!</span>
                                        </div>
                                        <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                                            Candidate accepted the offer. Placement record has been created.
                                        </p>
                                    </div>
                                )}
                                {introduction.status === 'contacted' && (
                                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-3">
                                        <div className="flex items-center justify-center gap-2 text-blue-700 dark:text-blue-300">
                                            <span className="text-lg">💬</span>
                                            <span className="font-semibold">Awaiting Response</span>
                                        </div>
                                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                                            You've expressed interest. The recruiter will coordinate next steps.
                                        </p>
                                    </div>
                                )}
                                {introduction.status === 'rejected' && (
                                    <div className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3">
                                        <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400">
                                            <span className="text-lg">👋</span>
                                            <span className="font-semibold">Passed</span>
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            This introduction was declined.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Response Modal */}
            {showResponseModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                            Contact Candidate
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            Add a message to send to the recruiter about your interest in this candidate:
                        </p>
                        <textarea
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            placeholder="e.g., Please schedule an interview for next week..."
                            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                            rows={4}
                        />
                        <div className="flex gap-3 mt-4">
                            <button
                                onClick={handleResponseSubmit}
                                disabled={isUpdating || !responseText.trim()}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium disabled:opacity-50"
                            >
                                {isUpdating ? 'Sending...' : 'Send Message'}
                            </button>
                            <button
                                onClick={() => {
                                    setShowResponseModal(false);
                                    setResponseText('');
                                    setPendingStatus(null);
                                }}
                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded font-medium"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default IntroductionCard;
