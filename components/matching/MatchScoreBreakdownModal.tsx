'use client';

import { useState } from 'react';
import QuadrantRadarChart from './QuadrantRadarChart';
import MatchScoreBadge from './MatchScoreBadge';
import WarningFlagsDisplay from '@/components/common/WarningFlagsDisplay';
import SoftSkillsMatchDisplay from '@/components/common/SoftSkillsMatchDisplay';
import { calculateMatchWarnings } from '@/lib/matching/warningFlags';
import { calculateSoftSkillsMatch } from '@/lib/utils/softSkillsMatching';

interface MatchScoreBreakdownModalProps {
    isOpen: boolean;
    onClose: () => void;
    matchData: {
        overallScore: number;
        motivationAlignment: number;
        wageAlignment: number;
        commuteCompatibility: number;
        shiftCompatibility: number;
        certificationsBonus?: number;
        urgencyBonus?: number;
        softSkillsBonus?: number;
        experienceBonus?: number;
        distance?: number;
        strengths: string[];
        gaps: string[];
        recommendations: string[];
    };
    candidateScores?: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
    jobScores?: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
    candidateName?: string;
    jobTitle?: string;
    // New fields for enhanced features
    candidateData?: {
        expectedSalaryMin?: number;
        expectedSalaryMax?: number;
        latitude?: number;
        longitude?: number;
        maxCommuteMiles?: number;
        licenseExpiry?: Date;
        yearsExperience?: number;
        availabilityOTWeekend?: boolean;
        softSkills?: string[];
    };
    jobData?: {
        salaryMin?: number;
        salaryMax?: number;
        latitude?: number;
        longitude?: number;
        maxCommuteMiles?: number;
        minYearsExperience?: number;
        overtimeRequired?: boolean;
        desiredSoftSkills?: string[];
    };
}

export default function MatchScoreBreakdownModal({
    isOpen,
    onClose,
    matchData,
    candidateScores,
    jobScores,
    candidateName = 'Candidate',
    jobTitle = 'Job',
    candidateData,
    jobData
}: MatchScoreBreakdownModalProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'factors' | 'insights' | 'warnings' | 'soft-skills'>('overview');

    if (!isOpen) return null;

    const factors = [
        {
            name: 'Motivation Alignment',
            score: matchData.motivationAlignment,
            weight: 45,
            icon: '🎯',
            description: 'How well your work values and motivations align',
            details: candidateScores && jobScores ?
                `Based on 4 motivation quadrants: Intrinsic Drive, Growth Values, Stability, and Switching Intent` :
                'Complete your assessment to see detailed motivation alignment'
        },
        {
            name: 'Salary Compatibility',
            score: matchData.wageAlignment,
            weight: 20,
            icon: '💰',
            description: 'How well salary expectations match the offer',
            details: 'Considers salary ranges, negotiation flexibility, and market rates'
        },
        {
            name: 'Commute Distance',
            score: matchData.commuteCompatibility,
            weight: 15,
            icon: '📍',
            description: 'Location and commute feasibility',
            details: matchData.distance ?
                `${matchData.distance} miles from your location` :
                'Distance calculated from your ZIP code'
        },
        {
            name: 'Shift Compatibility',
            score: matchData.shiftCompatibility,
            weight: 10,
            icon: '🕐',
            description: 'Your schedule preferences vs job requirements',
            details: 'Considers Day, Night, Rotating, and Weekend shifts'
        }
    ];

    const bonuses = [];
    if (matchData.certificationsBonus !== undefined && matchData.certificationsBonus > 0) {
        bonuses.push({
            name: 'Certifications',
            score: matchData.certificationsBonus,
            weight: 5,
            icon: '📜',
            description: 'Your certifications match job requirements'
        });
    }
    if (matchData.urgencyBonus !== undefined && matchData.urgencyBonus > 0) {
        bonuses.push({
            name: 'Hiring Urgency',
            score: matchData.urgencyBonus,
            weight: 5,
            icon: '⚡',
            description: 'Employer is actively hiring'
        });
    }
    if (matchData.softSkillsBonus !== undefined && matchData.softSkillsBonus > 0) {
        bonuses.push({
            name: 'Soft Skills',
            score: matchData.softSkillsBonus,
            weight: 3,
            icon: '🤝',
            description: 'Your soft skills align with company culture'
        });
    }
    if (matchData.experienceBonus !== undefined && matchData.experienceBonus > 0) {
        bonuses.push({
            name: 'Experience',
            score: matchData.experienceBonus,
            weight: 2,
            icon: '⭐',
            description: 'Your experience level exceeds requirements'
        });
    }

    return (
        <>
            {/* Modal Backdrop */}
            <div
                className="modal-backdrop fade show"
                onClick={onClose}
                style={{ zIndex: 1050 }}
            />

            {/* Modal */}
            <div
                className="modal fade show d-block"
                tabIndex={-1}
                style={{ zIndex: 1055 }}
            >
                <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                    <div className="modal-content dark:bg-gray-800 dark:text-white">
                        {/* Header */}
                        <div className="modal-header border-bottom dark:border-gray-700">
                            <div className="flex-grow-1">
                                <h5 className="modal-title mb-1">Match Score Breakdown</h5>
                                <p className="text-muted small mb-0 dark:text-gray-400">
                                    {candidateName} • {jobTitle}
                                </p>
                            </div>
                            <div className="text-end me-3">
                                <MatchScoreBadge score={matchData.overallScore} size="lg" />
                            </div>
                            <button
                                type="button"
                                className="btn-close dark:invert"
                                onClick={onClose}
                                aria-label="Close"
                            />
                        </div>

                        {/* Tabs */}
                        <ul className="nav nav-tabs px-3 pt-3 dark:border-gray-700">
                            <li className="nav-item">
                                <button
                                    className={`nav-link ${activeTab === 'overview' ? 'active' : ''} dark:text-white`}
                                    onClick={() => setActiveTab('overview')}
                                >
                                    Overview
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link ${activeTab === 'factors' ? 'active' : ''} dark:text-white`}
                                    onClick={() => setActiveTab('factors')}
                                >
                                    Score Factors
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link ${activeTab === 'insights' ? 'active' : ''} dark:text-white`}
                                    onClick={() => setActiveTab('insights')}
                                >
                                    Insights
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link ${activeTab === 'warnings' ? 'active' : ''} dark:text-white`}
                                    onClick={() => setActiveTab('warnings')}
                                >
                                    ⚠️ Issues
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link ${activeTab === 'soft-skills' ? 'active' : ''} dark:text-white`}
                                    onClick={() => setActiveTab('soft-skills')}
                                >
                                    🤝 Soft Skills
                                </button>
                            </li>
                        </ul>

                        {/* Body */}
                        <div className="modal-body">
                            {/* Overview Tab */}
                            {activeTab === 'overview' && (
                                <div className="overview-tab">
                                    {candidateScores && jobScores && (
                                        <div className="mb-4">
                                            <h6 className="mb-3 dark:text-white">Motivation Profile Comparison</h6>
                                            <QuadrantRadarChart
                                                candidateScores={candidateScores}
                                                jobScores={jobScores}
                                                size={280}
                                                showComparison={true}
                                            />
                                        </div>
                                    )}

                                    <div className="row g-3">
                                        {factors.map((factor, idx) => (
                                            <div key={idx} className="col-md-6">
                                                <div className="factor-card p-3 border rounded dark:border-gray-700">
                                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                                        <div>
                                                            <span className="factor-icon me-2">{factor.icon}</span>
                                                            <strong>{factor.name}</strong>
                                                        </div>
                                                        <span className="badge bg-primary">{Math.round(factor.score)}%</span>
                                                    </div>
                                                    <div className="progress mb-2" style={{ height: 6 }}>
                                                        <div
                                                            className="progress-bar"
                                                            style={{ width: `${factor.score}%` }}
                                                        />
                                                    </div>
                                                    <small className="text-muted dark:text-gray-400">{factor.description}</small>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {bonuses.length > 0 && (
                                        <div className="mt-4">
                                            <h6 className="mb-3 dark:text-white">Bonus Factors</h6>
                                            <div className="row g-2">
                                                {bonuses.map((bonus, idx) => (
                                                    <div key={idx} className="col-6 col-md-3">
                                                        <div className="text-center p-2 border rounded dark:border-gray-700">
                                                            <div className="h4 mb-0">{bonus.icon}</div>
                                                            <div className="small text-muted dark:text-gray-400">{bonus.name}</div>
                                                            <div className="fw-bold text-success">+{Math.round(bonus.score)}%</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Factors Tab */}
                            {activeTab === 'factors' && (
                                <div className="factors-tab">
                                    {factors.map((factor, idx) => (
                                        <div key={idx} className="mb-4 pb-3 border-bottom dark:border-gray-700">
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <h6 className="mb-0 dark:text-white">
                                                    <span className="me-2">{factor.icon}</span>
                                                    {factor.name}
                                                </h6>
                                                <div className="d-flex align-items-center gap-2">
                                                    <span className="badge bg-secondary">{factor.weight}% weight</span>
                                                    <span className="badge bg-primary">{Math.round(factor.score)}%</span>
                                                </div>
                                            </div>
                                            <div className="progress mb-2" style={{ height: 8 }}>
                                                <div
                                                    className="progress-bar"
                                                    style={{ width: `${factor.score}%` }}
                                                />
                                            </div>
                                            <p className="mb-1 small dark:text-gray-300">{factor.description}</p>
                                            <p className="mb-0 small text-muted dark:text-gray-400">{factor.details}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Insights Tab */}
                            {activeTab === 'insights' && (
                                <div className="insights-tab">
                                    {matchData.strengths && matchData.strengths.length > 0 && (
                                        <div className="mb-4">
                                            <h6 className="mb-3 text-success">✓ Strengths</h6>
                                            <ul className="list-unstyled">
                                                {matchData.strengths.map((strength, idx) => (
                                                    <li key={idx} className="mb-2 d-flex align-items-start">
                                                        <span className="text-success me-2">•</span>
                                                        <span className="dark:text-gray-300">{strength}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {matchData.gaps && matchData.gaps.length > 0 && (
                                        <div className="mb-4">
                                            <h6 className="mb-3 text-warning">⚠ Considerations</h6>
                                            <ul className="list-unstyled">
                                                {matchData.gaps.map((gap, idx) => (
                                                    <li key={idx} className="mb-2 d-flex align-items-start">
                                                        <span className="text-warning me-2">•</span>
                                                        <span className="dark:text-gray-300">{gap}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {matchData.recommendations && matchData.recommendations.length > 0 && (
                                        <div className="mb-4">
                                            <h6 className="mb-3 text-info">💡 Recommendations</h6>
                                            <ul className="list-unstyled">
                                                {matchData.recommendations.map((rec, idx) => (
                                                    <li key={idx} className="mb-2 d-flex align-items-start">
                                                        <span className="text-info me-2">•</span>
                                                        <span className="dark:text-gray-300">{rec}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {(!matchData.strengths || matchData.strengths.length === 0) &&
                                        (!matchData.gaps || matchData.gaps.length === 0) &&
                                        (!matchData.recommendations || matchData.recommendations.length === 0) && (
                                            <div className="alert alert-info">
                                                <p className="mb-0">Complete your profile assessment to see personalized insights.</p>
                                            </div>
                                        )}
                                </div>
                            )}

                            {/* Warning Flags Tab */}
                            {activeTab === 'warnings' && (
                                <div className="warnings-tab">
                                    {candidateData && jobData && candidateScores && jobScores ? (
                                        <WarningFlagsDisplay
                                            flags={calculateMatchWarnings(
                                                {
                                                    ...candidateData,
                                                    quadrants: candidateScores
                                                },
                                                {
                                                    ...jobData,
                                                    quadrants: jobScores
                                                },
                                                matchData.distance,
                                                matchData.overallScore
                                            )}
                                            compact={false}
                                            showCount={true}
                                        />
                                    ) : (
                                        <div className="alert alert-info">
                                            <p className="mb-0">Additional candidate and job data needed to show compatibility warnings.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Soft Skills Tab */}
                            {activeTab === 'soft-skills' && (
                                <div className="soft-skills-tab">
                                    {candidateData?.softSkills && jobData?.desiredSoftSkills ? (
                                        <SoftSkillsMatchDisplay
                                            matchResult={calculateSoftSkillsMatch(
                                                candidateData.softSkills,
                                                jobData.desiredSoftSkills
                                            )}
                                            showDetails={true}
                                            compact={false}
                                        />
                                    ) : (
                                        <div className="alert alert-info">
                                            <p className="mb-0">
                                                {!candidateData?.softSkills && !jobData?.desiredSoftSkills
                                                    ? 'Both candidate and job soft skills data needed for comparison.'
                                                    : !candidateData?.softSkills
                                                        ? 'Candidate soft skills data needed for comparison.'
                                                        : 'Job desired soft skills data needed for comparison.'
                                                }
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="modal-footer border-top dark:border-gray-700">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

