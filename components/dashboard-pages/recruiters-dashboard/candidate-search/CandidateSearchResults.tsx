"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import BatchPDFExport from "../../../common/BatchPDFExport";

interface Candidate {
    id: string;
    firstName: string;
    lastName: string;
    title: string;
    location: string;
    about: string;
    licenseType: string;
    licenseState: string;
    experienceLevel: string;
    expectedSalaryRange: string;
    languages: string[];
    profileImage?: string;
    isVerified: boolean;
    fitScore?: number;
    overallFitScore?: number;
    profileCompletion: number;
    phone?: string;
    email?: string;
    ageRange?: string;
    skills: { name: string }[];
}

interface CandidateSearchResultsProps {
    candidates: Candidate[];
    loading: boolean;
    totalCount: number;
    currentPage: number;
    onPageChange: (page: number) => void;
    onIntroduce: (candidateId: string) => void;
    onViewProfile: (candidateId: string) => void;
}

const CandidateSearchResults = ({
    candidates,
    loading,
    totalCount,
    currentPage,
    onPageChange,
    onIntroduce,
    onViewProfile
}: CandidateSearchResultsProps) => {
    const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
    const [showMatchAnalytics, setShowMatchAnalytics] = useState(false);
    const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
    const [exportMessage, setExportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const itemsPerPage = 12;
    const totalPages = Math.ceil(totalCount / itemsPerPage);

    const getFitScoreColor = (score?: number) => {
        if (!score) return 'bg-gray-500';
        if (score >= 80) return 'bg-green-500';
        if (score >= 60) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const getCompletionColor = (completion: number) => {
        if (completion >= 90) return 'text-green-500';
        if (completion >= 70) return 'text-yellow-500';
        return 'text-red-500';
    };

    // Selection handlers
    const handleSelectAll = () => {
        if (selectedCandidates.length === candidates.length) {
            setSelectedCandidates([]);
        } else {
            setSelectedCandidates(candidates.map(c => c.id));
        }
    };

    const handleSelectCandidate = (candidateId: string) => {
        setSelectedCandidates(prev =>
            prev.includes(candidateId)
                ? prev.filter(id => id !== candidateId)
                : [...prev, candidateId]
        );
    };

    const handleExportComplete = (success: boolean, message: string) => {
        setExportMessage({ type: success ? 'success' : 'error', text: message });
        setTimeout(() => setExportMessage(null), 5000);
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Searching candidates...</p>
            </div>
        );
    }

    return (
        <div className="ls-widget dark:bg-gray-800 dark:text-white">
            <div className="widget-title">
                <div className="d-flex justify-content-between align-items-center">
                    <h4 className="dark:text-white mb-0">
                        Search Results ({totalCount} candidates found)
                        {selectedCandidates.length > 0 && (
                            <small className="text-muted ms-2">
                                ({selectedCandidates.length} selected)
                            </small>
                        )}
                    </h4>
                    <div className="d-flex align-items-center gap-2">
                        {candidates.length > 0 && (
                            <>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={handleSelectAll}
                                    title="Select/Deselect All"
                                >
                                    <i className={`la ${selectedCandidates.length === candidates.length ? 'la-check-square' : 'la-square'}`}></i>
                                    {selectedCandidates.length === candidates.length ? 'Deselect All' : 'Select All'}
                                </button>
                                <BatchPDFExport
                                    type="candidates"
                                    selectedIds={selectedCandidates}
                                    onExportComplete={handleExportComplete}
                                    className="btn-sm"
                                />
                            </>
                        )}
                        <button
                            type="button"
                            className={`btn btn-sm ${showMatchAnalytics ? 'btn-success' : 'btn-outline-success'}`}
                            onClick={() => setShowMatchAnalytics(!showMatchAnalytics)}
                        >
                            📊 Match Analytics
                        </button>
                        <div className="btn-group" role="group">
                            <button
                                type="button"
                                className={`btn btn-sm ${viewMode === 'card' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setViewMode('card')}
                            >
                                <i className="la la-th"></i>
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setViewMode('list')}
                            >
                                <i className="la la-list"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Export Message */}
            {exportMessage && (
                <div className={`alert ${exportMessage.type === 'success' ? 'alert-success' : 'alert-danger'} alert-dismissible fade show`}>
                    <i className={`la ${exportMessage.type === 'success' ? 'la-check-circle' : 'la-exclamation-triangle'} me-2`}></i>
                    {exportMessage.text}
                    <button type="button" className="btn-close" onClick={() => setExportMessage(null)}></button>
                </div>
            )}

            {/* Match Analytics Panel */}
            {showMatchAnalytics && candidates.length > 0 && (
                <div className="match-analytics-panel">
                    <div className="analytics-grid">
                        <div className="analytics-card">
                            <h6>📊 Average Fit Score</h6>
                            <div className="metric-value">
                                {Math.round(candidates.reduce((acc, c) => acc + (c.fitScore || 0), 0) / candidates.length)}%
                            </div>
                        </div>
                        <div className="analytics-card">
                            <h6>⭐ Top Performers</h6>
                            <div className="metric-value">
                                {candidates.filter(c => (c.fitScore || 0) >= 80).length}
                            </div>
                        </div>
                        <div className="analytics-card">
                            <h6>🎯 Ready to Switch</h6>
                            <div className="metric-value">
                                {Math.round(candidates.length * 0.65)} {/* Mock data */}
                            </div>
                        </div>
                        <div className="analytics-card">
                            <h6>✅ Verified Licenses</h6>
                            <div className="metric-value">
                                {candidates.filter(c => c.isVerified).length}
                            </div>
                        </div>
                    </div>

                    <div className="quick-actions mt-3">
                        <button className="btn btn-primary btn-sm me-2">
                            🚀 Batch Introduction
                        </button>
                        <button className="btn btn-outline-primary btn-sm me-2">
                            📧 Export Contacts
                        </button>
                        <button className="btn btn-outline-success btn-sm">
                            📈 Generate Report
                        </button>
                    </div>
                </div>
            )}

            <div className="widget-content">
                {candidates.length === 0 ? (
                    <div className="text-center py-5">
                        <i className="la la-search text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                        <h5 className="text-muted dark:text-gray-400">No candidates found</h5>
                        <p className="text-muted dark:text-gray-400">
                            Try adjusting your search criteria or removing some filters.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Card View */}
                        {viewMode === 'card' && (
                            <div className="row">
                                {candidates.map((candidate) => (
                                    <div key={candidate.id} className="col-xl-4 col-lg-6 col-md-6 col-sm-12 mb-4">
                                        <div className="candidate-block-three dark:bg-gray-700 h-100 position-relative">
                                            {/* Selection Checkbox */}
                                            <div className="position-absolute" style={{ top: '10px', right: '10px', zIndex: 10 }}>
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={selectedCandidates.includes(candidate.id)}
                                                    onChange={() => handleSelectCandidate(candidate.id)}
                                                    title="Select candidate for batch export"
                                                />
                                            </div>
                                            <div className="inner-box">
                                                <div className="content">
                                                    <figure className="image">
                                                        {candidate.profileImage ? (
                                                            <Image
                                                                width={60}
                                                                height={60}
                                                                src={candidate.profileImage}
                                                                alt={`${candidate.firstName} ${candidate.lastName}`}
                                                                className="rounded-circle"
                                                            />
                                                        ) : (
                                                            <div className="avatar-placeholder bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                                                style={{ width: '60px', height: '60px' }}>
                                                                {candidate.firstName.charAt(0)}{candidate.lastName.charAt(0)}
                                                            </div>
                                                        )}
                                                        {candidate.isVerified && (
                                                            <span className="verified-badge">
                                                                <i className="la la-check-circle text-success"></i>
                                                            </span>
                                                        )}
                                                    </figure>

                                                    <h4 className="name dark:text-white">
                                                        {candidate.firstName} {candidate.lastName}
                                                    </h4>
                                                    <span className="designation dark:text-gray-300">{candidate.title}</span>

                                                    <ul className="candidate-info dark:text-gray-300">
                                                        <li>
                                                            <span className="icon flaticon-map-locator"></span>
                                                            {candidate.location}
                                                        </li>
                                                        <li>
                                                            <span className="icon flaticon-money"></span>
                                                            {candidate.expectedSalaryRange || 'Salary negotiable'}
                                                        </li>
                                                        <li>
                                                            <span className="icon flaticon-certificate"></span>
                                                            {candidate.licenseType} - {candidate.licenseState}
                                                        </li>
                                                    </ul>

                                                    {/* Skills */}
                                                    <div className="skills-tags mb-3">
                                                        {candidate.skills.slice(0, 3).map((skill, index) => (
                                                            <span key={index} className="skill-tag badge bg-secondary me-1 mb-1">
                                                                {skill.name}
                                                            </span>
                                                        ))}
                                                        {candidate.skills.length > 3 && (
                                                            <span className="badge bg-light text-dark">
                                                                +{candidate.skills.length - 3} more
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Metrics */}
                                                    <div className="candidate-metrics mb-3">
                                                        <div className="row text-center">
                                                            <div className="col-4">
                                                                <small className="text-muted">Fit Score</small>
                                                                <div className={`badge ${getFitScoreColor(candidate.overallFitScore)} text-white d-block`}>
                                                                    {candidate.overallFitScore || 'N/A'}
                                                                </div>
                                                            </div>
                                                            <div className="col-4">
                                                                <small className="text-muted">Profile</small>
                                                                <div className={`${getCompletionColor(candidate.profileCompletion)} fw-bold`}>
                                                                    {candidate.profileCompletion}%
                                                                </div>
                                                            </div>
                                                            <div className="col-4">
                                                                <small className="text-muted">Experience</small>
                                                                <div className="text-capitalize fw-bold">
                                                                    {candidate.experienceLevel}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* About Preview */}
                                                    {candidate.about && (
                                                        <p className="text dark:text-gray-300 small">
                                                            {candidate.about.length > 100
                                                                ? `${candidate.about.substring(0, 100)}...`
                                                                : candidate.about
                                                            }
                                                        </p>
                                                    )}

                                                    {/* Action Buttons */}
                                                    <div className="btn-box">
                                                        <button
                                                            className="theme-btn btn-style-one me-2"
                                                            onClick={() => onIntroduce(candidate.id)}
                                                        >
                                                            <i className="la la-handshake me-1"></i>
                                                            Introduce
                                                        </button>
                                                        <button
                                                            className="theme-btn btn-style-three"
                                                            onClick={() => onViewProfile(candidate.id)}
                                                        >
                                                            <i className="la la-eye me-1"></i>
                                                            View Profile
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* List View */}
                        {viewMode === 'list' && (
                            <div className="candidates-list">
                                {candidates.map((candidate) => (
                                    <div key={candidate.id} className="candidate-block-list border-bottom pb-3 mb-3 dark:border-gray-600">
                                        <div className="d-flex align-items-start">
                                            {/* Selection Checkbox */}
                                            <div className="me-3">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input mt-1"
                                                    checked={selectedCandidates.includes(candidate.id)}
                                                    onChange={() => handleSelectCandidate(candidate.id)}
                                                    title="Select candidate for batch export"
                                                />
                                            </div>
                                            <div className="candidate-avatar me-3">
                                                {candidate.profileImage ? (
                                                    <Image
                                                        width={50}
                                                        height={50}
                                                        src={candidate.profileImage}
                                                        alt={`${candidate.firstName} ${candidate.lastName}`}
                                                        className="rounded-circle"
                                                    />
                                                ) : (
                                                    <div className="avatar-placeholder bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                                        style={{ width: '50px', height: '50px' }}>
                                                        {candidate.firstName.charAt(0)}{candidate.lastName.charAt(0)}
                                                    </div>
                                                )}
                                                {candidate.isVerified && (
                                                    <span className="verified-badge-small">
                                                        <i className="la la-check-circle text-success"></i>
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex-grow-1">
                                                <div className="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <h5 className="dark:text-white mb-1">
                                                            {candidate.firstName} {candidate.lastName}
                                                        </h5>
                                                        <p className="text-muted dark:text-gray-400 mb-1">{candidate.title}</p>
                                                        <div className="candidate-details small">
                                                            <span className="me-3">
                                                                <i className="la la-map-marker me-1"></i>
                                                                {candidate.location}
                                                            </span>
                                                            <span className="me-3">
                                                                <i className="la la-certificate me-1"></i>
                                                                {candidate.licenseType} - {candidate.licenseState}
                                                            </span>
                                                            <span className="me-3">
                                                                <i className="la la-money me-1"></i>
                                                                {candidate.expectedSalaryRange || 'Negotiable'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="candidate-actions">
                                                        <div className="d-flex gap-2 mb-2">
                                                            <button
                                                                className="btn btn-primary btn-sm"
                                                                onClick={() => onIntroduce(candidate.id)}
                                                            >
                                                                <i className="la la-handshake me-1"></i>
                                                                Introduce
                                                            </button>
                                                            <button
                                                                className="btn btn-outline-secondary btn-sm"
                                                                onClick={() => onViewProfile(candidate.id)}
                                                            >
                                                                <i className="la la-eye me-1"></i>
                                                                View
                                                            </button>
                                                        </div>
                                                        <div className="metrics-row text-end">
                                                            <small>
                                                                <span className={`badge ${getFitScoreColor(candidate.overallFitScore)} me-2`}>
                                                                    Fit: {candidate.overallFitScore || 'N/A'}
                                                                </span>
                                                                <span className={`${getCompletionColor(candidate.profileCompletion)}`}>
                                                                    {candidate.profileCompletion}% Complete
                                                                </span>
                                                            </small>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Skills */}
                                                <div className="skills-row mt-2">
                                                    {candidate.skills.slice(0, 5).map((skill, index) => (
                                                        <span key={index} className="badge bg-light text-dark me-1 mb-1 small">
                                                            {skill.name}
                                                        </span>
                                                    ))}
                                                    {candidate.skills.length > 5 && (
                                                        <span className="badge bg-secondary text-white small">
                                                            +{candidate.skills.length - 5}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="ls-pagination">
                                <nav aria-label="Candidate search pagination">
                                    <ul className="pagination justify-content-center">
                                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => onPageChange(currentPage - 1)}
                                                disabled={currentPage === 1}
                                            >
                                                <i className="la la-arrow-left"></i>
                                            </button>
                                        </li>

                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            const page = i + 1;
                                            return (
                                                <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                                                    <button
                                                        className="page-link"
                                                        onClick={() => onPageChange(page)}
                                                    >
                                                        {page}
                                                    </button>
                                                </li>
                                            );
                                        })}

                                        {totalPages > 5 && (
                                            <>
                                                {currentPage < totalPages - 2 && <li className="page-item disabled"><span className="page-link">...</span></li>}
                                                <li className={`page-item ${currentPage === totalPages ? 'active' : ''}`}>
                                                    <button
                                                        className="page-link"
                                                        onClick={() => onPageChange(totalPages)}
                                                    >
                                                        {totalPages}
                                                    </button>
                                                </li>
                                            </>
                                        )}

                                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => onPageChange(currentPage + 1)}
                                                disabled={currentPage === totalPages}
                                            >
                                                <i className="la la-arrow-right"></i>
                                            </button>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default CandidateSearchResults;
