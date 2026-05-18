"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface CandidateFitAnalysisProps {
    candidateId: string;
    candidate: any;
}

interface FitData {
    overallFitScore: number;
    intrinsicDriveScore: number;
    socialFulfillmentScore: number;
    stabilityScore: number;
    growthValuesScore: number;
    switchingIntentScore: number;
    readinessTier: string;
    licenseVerified: boolean;
}

export default function CandidateFitAnalysis({ candidateId, candidate }: CandidateFitAnalysisProps) {
    const { data: session } = useSession();
    const [fitData, setFitData] = useState<FitData | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (session?.user?.role === 'employer' || session?.user?.role === 'recruiter') {
            fetchCandidateFitData();
        }
    }, [session, candidateId]);

    const fetchCandidateFitData = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/candidates/${candidateId}`);
            if (response.ok) {
                const candidateData = await response.json();
                setFitData({
                    overallFitScore: candidateData.overallFitScore || 0,
                    intrinsicDriveScore: candidateData.intrinsicDriveScore || 0,
                    socialFulfillmentScore: candidateData.socialFulfillmentScore || 0,
                    stabilityScore: candidateData.stabilityScore || 0,
                    growthValuesScore: candidateData.growthValuesScore || 0,
                    switchingIntentScore: candidateData.switchingIntentScore || 0,
                    readinessTier: candidateData.readinessTier || 'quarter',
                    licenseVerified: !!candidateData.licenseNumber
                });
            }
        } catch (error) {
            console.error('Failed to fetch candidate fit data:', error);
        }
        setIsLoading(false);
    };

    if (session?.user?.role !== 'employer' && session?.user?.role !== 'recruiter') {
        return null;
    }

    if (isLoading) {
        return (
            <div className="sidebar-widget fit-analysis-widget">
                <h4 className="widget-title">Fit Analysis</h4>
                <div className="widget-content">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading fit analysis...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!fitData) {
        return (
            <div className="sidebar-widget fit-analysis-widget">
                <h4 className="widget-title">Fit Analysis</h4>
                <div className="widget-content">
                    <p>Fit assessment not completed</p>
                </div>
            </div>
        );
    }

    const getFitScoreClass = (score: number) => {
        if (score >= 80) return 'excellent';
        if (score >= 65) return 'good';
        if (score >= 50) return 'moderate';
        return 'poor';
    };

    const getReadinessColor = (tier: string) => {
        switch (tier) {
            case 'now': return '#28a745';
            case '30d': return '#ffc107';
            case 'quarter': return '#fd7e14';
            case 'year': return '#6c757d';
            default: return '#6c757d';
        }
    };

    const getReadinessLabel = (tier: string) => {
        switch (tier) {
            case 'now': return 'Available Now';
            case '30d': return 'Available in 30 days';
            case 'quarter': return 'Available in 3 months';
            case 'year': return 'Available in 1 year';
            default: return 'Unknown';
        }
    };

    return (
        <div className="sidebar-widget fit-analysis-widget">
            <h4 className="widget-title">🎯 Fit Analysis</h4>
            <div className="widget-content">

                <div className="overall-fit-display">
                    <div className={`fit-score-circle ${getFitScoreClass(fitData.overallFitScore)}`}>
                        <span className="score">{fitData.overallFitScore}%</span>
                        <span className="label">Overall Fit</span>
                    </div>

                    <div className="fit-summary">
                        <div className="readiness-indicator">
                            <span
                                className="readiness-dot"
                                style={{ backgroundColor: getReadinessColor(fitData.readinessTier) }}
                            ></span>
                            <span className="readiness-text">{getReadinessLabel(fitData.readinessTier)}</span>
                        </div>

                        <div className="license-status">
                            {fitData.licenseVerified ? (
                                <span className="verified">✅ License Verified</span>
                            ) : (
                                <span className="unverified">❌ License Not Verified</span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="quadrant-overview">
                    <h6>Motivation Profile:</h6>
                    <div className="quadrant-grid">
                        <div className="quadrant-item">
                            <span className="quadrant-label">Drive</span>
                            <div className="quadrant-bar">
                                <div
                                    className="quadrant-fill"
                                    style={{ width: `${fitData.intrinsicDriveScore}%` }}
                                ></div>
                            </div>
                            <span className="quadrant-value">{fitData.intrinsicDriveScore}%</span>
                        </div>

                        <div className="quadrant-item">
                            <span className="quadrant-label">Social</span>
                            <div className="quadrant-bar">
                                <div
                                    className="quadrant-fill"
                                    style={{ width: `${fitData.socialFulfillmentScore}%` }}
                                ></div>
                            </div>
                            <span className="quadrant-value">{fitData.socialFulfillmentScore}%</span>
                        </div>

                        <div className="quadrant-item">
                            <span className="quadrant-label">Stability</span>
                            <div className="quadrant-bar">
                                <div
                                    className="quadrant-fill"
                                    style={{ width: `${fitData.stabilityScore}%` }}
                                ></div>
                            </div>
                            <span className="quadrant-value">{fitData.stabilityScore}%</span>
                        </div>

                        <div className="quadrant-item">
                            <span className="quadrant-label">Growth</span>
                            <div className="quadrant-bar">
                                <div
                                    className="quadrant-fill"
                                    style={{ width: `${fitData.growthValuesScore}%` }}
                                ></div>
                            </div>
                            <span className="quadrant-value">{fitData.growthValuesScore}%</span>
                        </div>
                    </div>
                </div>

                <div className="switching-intent">
                    <h6>Job Switch Likelihood:</h6>
                    <div className="intent-display">
                        <div className="intent-bar">
                            <div
                                className="intent-fill"
                                style={{ width: `${fitData.switchingIntentScore}%` }}
                            ></div>
                        </div>
                        <span className="intent-value">{fitData.switchingIntentScore}%</span>
                    </div>
                    <p className="intent-description">
                        {fitData.switchingIntentScore >= 70
                            ? "High likelihood to consider new opportunities"
                            : fitData.switchingIntentScore >= 40
                                ? "Moderate openness to new opportunities"
                                : "Low likelihood to switch jobs"
                        }
                    </p>
                </div>

                <div className="fit-recommendations">
                    <h6>💡 Key Insights:</h6>
                    <ul className="insights-list">
                        {fitData.intrinsicDriveScore >= 80 && (
                            <li>Strong intrinsic motivation - likely self-directed</li>
                        )}
                        {fitData.stabilityScore >= 80 && (
                            <li>Values stability - good for long-term roles</li>
                        )}
                        {fitData.growthValuesScore >= 80 && (
                            <li>Growth-oriented - ideal for development opportunities</li>
                        )}
                        {fitData.socialFulfillmentScore >= 80 && (
                            <li>Team-oriented - thrives in collaborative environments</li>
                        )}
                        {fitData.switchingIntentScore >= 70 && (
                            <li>Open to new opportunities - act quickly</li>
                        )}
                    </ul>
                </div>

            </div>
        </div>
    );
}
