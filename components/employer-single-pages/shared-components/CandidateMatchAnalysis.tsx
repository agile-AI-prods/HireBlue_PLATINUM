"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface CandidateMatchAnalysisProps {
    employerId: string;
    employer: any;
}

interface MatchAnalysis {
    overallMatch: number;
    compatibility: string;
    quadrantAlignment: {
        intrinsicDrive: number;
        socialFulfillment: number;
        stability: number;
        growth: number;
    };
    considerations: string[];
    jobOpportunities: number;
}

export default function CandidateMatchAnalysis({ employerId, employer }: CandidateMatchAnalysisProps) {
    const { data: session } = useSession();
    const [matchAnalysis, setMatchAnalysis] = useState<MatchAnalysis | null>(null);
    const [candidateProfile, setCandidateProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (session?.user?.role === 'candidate') {
            fetchCandidateMatch();
        }
    }, [session, employerId]);

    const fetchCandidateMatch = async () => {
        setIsLoading(true);
        try {
            // Get candidate profile
            const profileResponse = await fetch('/api/candidates/profile');
            if (profileResponse.ok) {
                const profile = await profileResponse.json();
                setCandidateProfile(profile);

                // Calculate match with this employer
                const matchResponse = await fetch('/api/matching/calculate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        candidateId: profile.id,
                        employerId: employerId
                    })
                });

                if (matchResponse.ok) {
                    const matchData = await matchResponse.json();
                    setMatchAnalysis({
                        overallMatch: matchData.overallScore || 0,
                        compatibility: matchData.recommendation || 'Unknown',
                        quadrantAlignment: {
                            intrinsicDrive: matchData.breakdown?.motivationAlignment || 0,
                            socialFulfillment: matchData.breakdown?.socialAlignment || 0,
                            stability: matchData.breakdown?.stabilityAlignment || 0,
                            growth: matchData.breakdown?.growthAlignment || 0
                        },
                        considerations: matchData.insights || [],
                        jobOpportunities: matchData.availableJobs || 0
                    });
                } else {
                    // Mock data for demo
                    setMatchAnalysis({
                        overallMatch: 78,
                        compatibility: 'Good Fit',
                        quadrantAlignment: {
                            intrinsicDrive: 85,
                            socialFulfillment: 72,
                            stability: 68,
                            growth: 82
                        },
                        considerations: [
                            'Strong alignment with company growth culture',
                            'High intrinsic motivation matches autonomous work style',
                            'Consider highlighting career development opportunities'
                        ],
                        jobOpportunities: 3
                    });
                }
            }
        } catch (error) {
            console.error('Failed to fetch candidate match:', error);
        }
        setIsLoading(false);
    };

    if (session?.user?.role !== 'candidate' || !candidateProfile) {
        return null;
    }

    if (isLoading) {
        return (
            <div className="sidebar-widget match-analysis-widget">
                <h4 className="widget-title">🎯 Your Compatibility</h4>
                <div className="widget-content">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Analyzing your fit...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!matchAnalysis) {
        return (
            <div className="sidebar-widget match-analysis-widget">
                <h4 className="widget-title">🎯 Your Compatibility</h4>
                <div className="widget-content">
                    <div className="incomplete-analysis">
                        <p>Complete your profile assessment to see your compatibility with this employer.</p>
                        <button className="theme-btn btn-style-three">
                            Complete Assessment
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const getMatchClass = (score: number) => {
        if (score >= 85) return 'excellent';
        if (score >= 70) return 'good';
        if (score >= 55) return 'moderate';
        return 'poor';
    };

    const getQuadrantColor = (score: number) => {
        if (score >= 80) return '#28a745';
        if (score >= 60) return '#ffc107';
        if (score >= 40) return '#fd7e14';
        return '#dc3545';
    };

    return (
        <div className="sidebar-widget match-analysis-widget">
            <h4 className="widget-title">🎯 Your Compatibility</h4>
            <div className="widget-content">

                <div className="compatibility-score">
                    <div className={`score-circle ${getMatchClass(matchAnalysis.overallMatch)}`}>
                        <span className="score">{matchAnalysis.overallMatch}%</span>
                        <span className="label">Match Score</span>
                    </div>
                    <div className="compatibility-summary">
                        <h6>{matchAnalysis.compatibility}</h6>
                        <p className="opportunities-count">
                            {matchAnalysis.jobOpportunities} {matchAnalysis.jobOpportunities === 1 ? 'opportunity' : 'opportunities'} available
                        </p>
                    </div>
                </div>

                <div className="quadrant-alignment">
                    <h6>🎭 Cultural Alignment</h6>
                    <div className="alignment-items">

                        <div className="alignment-item">
                            <span className="alignment-label">Drive</span>
                            <div className="alignment-bar">
                                <div
                                    className="alignment-fill"
                                    style={{
                                        width: `${matchAnalysis.quadrantAlignment.intrinsicDrive}%`,
                                        backgroundColor: getQuadrantColor(matchAnalysis.quadrantAlignment.intrinsicDrive)
                                    }}
                                ></div>
                            </div>
                            <span className="alignment-value">{matchAnalysis.quadrantAlignment.intrinsicDrive}%</span>
                        </div>

                        <div className="alignment-item">
                            <span className="alignment-label">Social</span>
                            <div className="alignment-bar">
                                <div
                                    className="alignment-fill"
                                    style={{
                                        width: `${matchAnalysis.quadrantAlignment.socialFulfillment}%`,
                                        backgroundColor: getQuadrantColor(matchAnalysis.quadrantAlignment.socialFulfillment)
                                    }}
                                ></div>
                            </div>
                            <span className="alignment-value">{matchAnalysis.quadrantAlignment.socialFulfillment}%</span>
                        </div>

                        <div className="alignment-item">
                            <span className="alignment-label">Stability</span>
                            <div className="alignment-bar">
                                <div
                                    className="alignment-fill"
                                    style={{
                                        width: `${matchAnalysis.quadrantAlignment.stability}%`,
                                        backgroundColor: getQuadrantColor(matchAnalysis.quadrantAlignment.stability)
                                    }}
                                ></div>
                            </div>
                            <span className="alignment-value">{matchAnalysis.quadrantAlignment.stability}%</span>
                        </div>

                        <div className="alignment-item">
                            <span className="alignment-label">Growth</span>
                            <div className="alignment-bar">
                                <div
                                    className="alignment-fill"
                                    style={{
                                        width: `${matchAnalysis.quadrantAlignment.growth}%`,
                                        backgroundColor: getQuadrantColor(matchAnalysis.quadrantAlignment.growth)
                                    }}
                                ></div>
                            </div>
                            <span className="alignment-value">{matchAnalysis.quadrantAlignment.growth}%</span>
                        </div>

                    </div>
                </div>

                {matchAnalysis.considerations.length > 0 && (
                    <div className="match-considerations">
                        <h6>💡 Key Insights</h6>
                        <ul className="considerations-list">
                            {matchAnalysis.considerations.map((consideration, index) => (
                                <li key={index}>{consideration}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="action-buttons">
                    {matchAnalysis.jobOpportunities > 0 && (
                        <button className="theme-btn btn-style-one w-100 mb-2">
                            View Open Positions ({matchAnalysis.jobOpportunities})
                        </button>
                    )}

                    <button className="theme-btn btn-style-three w-100 mb-2">
                        💬 Message Employer
                    </button>

                    <button className="theme-btn btn-style-three w-100">
                        ⭐ Follow Company
                    </button>
                </div>

                <div className="match-tip">
                    <small>
                        <strong>💡 Tip:</strong> {matchAnalysis.overallMatch >= 80
                            ? "Excellent fit! Apply to their open positions."
                            : matchAnalysis.overallMatch >= 60
                                ? "Good potential. Consider reaching out directly."
                                : "Consider what you could improve to better align with their culture."
                        }
                    </small>
                </div>

            </div>
        </div>
    );
}
