"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface QuadrantScoreDisplayProps {
    candidateId: string;
    candidate: any;
}

interface QuadrantData {
    intrinsicDriveScore: number;
    socialFulfillmentScore: number;
    stabilityScore: number;
    growthValuesScore: number;
    switchingIntentScore: number;
    fitAnswers?: Record<string, string>;
}

export default function QuadrantScoreDisplay({ candidateId, candidate }: QuadrantScoreDisplayProps) {
    const { data: session } = useSession();
    const [quadrantData, setQuadrantData] = useState<QuadrantData | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (session?.user?.role === 'employer' || session?.user?.role === 'recruiter') {
            fetchQuadrantData();
        }
    }, [session, candidateId]);

    const fetchQuadrantData = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/candidates/${candidateId}`);
            if (response.ok) {
                const candidateData = await response.json();
                setQuadrantData({
                    intrinsicDriveScore: candidateData.intrinsicDriveScore || 0,
                    socialFulfillmentScore: candidateData.socialFulfillmentScore || 0,
                    stabilityScore: candidateData.stabilityScore || 0,
                    growthValuesScore: candidateData.growthValuesScore || 0,
                    switchingIntentScore: candidateData.switchingIntentScore || 0,
                    fitAnswers: candidateData.fitAnswers
                });
            }
        } catch (error) {
            console.error('Failed to fetch quadrant data:', error);
        }
        setIsLoading(false);
    };

    if (session?.user?.role !== 'employer' && session?.user?.role !== 'recruiter') {
        return null;
    }

    if (isLoading) {
        return (
            <div className="sidebar-widget quadrant-widget">
                <h4 className="widget-title">Quadrant Analysis</h4>
                <div className="widget-content">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading quadrant analysis...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!quadrantData || quadrantData.intrinsicDriveScore === 0) {
        return (
            <div className="sidebar-widget quadrant-widget">
                <h4 className="widget-title">📊 Quadrant Analysis</h4>
                <div className="widget-content">
                    <div className="no-assessment">
                        <p>Candidate has not completed the quadrant assessment.</p>
                        <small>Assessment provides insights into motivation and work preferences.</small>
                    </div>
                </div>
            </div>
        );
    }

    const getQuadrantColor = (score: number) => {
        if (score >= 80) return '#28a745';
        if (score >= 60) return '#ffc107';
        if (score >= 40) return '#fd7e14';
        return '#dc3545';
    };

    const getQuadrantInterpretation = (type: string, score: number) => {
        const interpretations: Record<string, Record<string, string>> = {
            intrinsicDrive: {
                high: "Self-motivated, enjoys autonomy and problem-solving",
                medium: "Balanced approach to motivation and direction",
                low: "Prefers clear direction and structured environments"
            },
            socialFulfillment: {
                high: "Team-oriented, values collaboration and relationships",
                medium: "Adaptable to both team and individual work",
                low: "Independent worker, prefers individual contributions"
            },
            stability: {
                high: "Values job security and long-term stability",
                medium: "Balanced view of stability and growth",
                low: "Comfortable with change and new challenges"
            },
            growth: {
                high: "Career-focused, seeks advancement opportunities",
                medium: "Interested in development with realistic expectations",
                low: "Content with current role and responsibilities"
            }
        };

        const level = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';
        return interpretations[type]?.[level] || '';
    };

    const getSwitchingLikelihood = (score: number) => {
        if (score >= 80) return { level: 'Very High', description: 'Actively seeking new opportunities', color: '#dc3545' };
        if (score >= 60) return { level: 'High', description: 'Open to better opportunities', color: '#fd7e14' };
        if (score >= 40) return { level: 'Moderate', description: 'May consider the right opportunity', color: '#ffc107' };
        return { level: 'Low', description: 'Happy in current situation', color: '#28a745' };
    };

    const switching = getSwitchingLikelihood(quadrantData.switchingIntentScore);

    return (
        <div className="sidebar-widget quadrant-widget">
            <h4 className="widget-title">📊 Quadrant Analysis</h4>
            <div className="widget-content">

                <div className="quadrant-scores">

                    <div className="quadrant-item">
                        <div className="quadrant-header">
                            <h6>🎯 Intrinsic Drive</h6>
                            <span
                                className="score-badge"
                                style={{ backgroundColor: getQuadrantColor(quadrantData.intrinsicDriveScore) }}
                            >
                                {quadrantData.intrinsicDriveScore}%
                            </span>
                        </div>
                        <div className="score-bar">
                            <div
                                className="score-fill"
                                style={{
                                    width: `${quadrantData.intrinsicDriveScore}%`,
                                    backgroundColor: getQuadrantColor(quadrantData.intrinsicDriveScore)
                                }}
                            ></div>
                        </div>
                        <p className="interpretation">
                            {getQuadrantInterpretation('intrinsicDrive', quadrantData.intrinsicDriveScore)}
                        </p>
                    </div>

                    <div className="quadrant-item">
                        <div className="quadrant-header">
                            <h6>👥 Social Fulfillment</h6>
                            <span
                                className="score-badge"
                                style={{ backgroundColor: getQuadrantColor(quadrantData.socialFulfillmentScore) }}
                            >
                                {quadrantData.socialFulfillmentScore}%
                            </span>
                        </div>
                        <div className="score-bar">
                            <div
                                className="score-fill"
                                style={{
                                    width: `${quadrantData.socialFulfillmentScore}%`,
                                    backgroundColor: getQuadrantColor(quadrantData.socialFulfillmentScore)
                                }}
                            ></div>
                        </div>
                        <p className="interpretation">
                            {getQuadrantInterpretation('socialFulfillment', quadrantData.socialFulfillmentScore)}
                        </p>
                    </div>

                    <div className="quadrant-item">
                        <div className="quadrant-header">
                            <h6>🛡️ Stability Values</h6>
                            <span
                                className="score-badge"
                                style={{ backgroundColor: getQuadrantColor(quadrantData.stabilityScore) }}
                            >
                                {quadrantData.stabilityScore}%
                            </span>
                        </div>
                        <div className="score-bar">
                            <div
                                className="score-fill"
                                style={{
                                    width: `${quadrantData.stabilityScore}%`,
                                    backgroundColor: getQuadrantColor(quadrantData.stabilityScore)
                                }}
                            ></div>
                        </div>
                        <p className="interpretation">
                            {getQuadrantInterpretation('stability', quadrantData.stabilityScore)}
                        </p>
                    </div>

                    <div className="quadrant-item">
                        <div className="quadrant-header">
                            <h6>📈 Growth Values</h6>
                            <span
                                className="score-badge"
                                style={{ backgroundColor: getQuadrantColor(quadrantData.growthValuesScore) }}
                            >
                                {quadrantData.growthValuesScore}%
                            </span>
                        </div>
                        <div className="score-bar">
                            <div
                                className="score-fill"
                                style={{
                                    width: `${quadrantData.growthValuesScore}%`,
                                    backgroundColor: getQuadrantColor(quadrantData.growthValuesScore)
                                }}
                            ></div>
                        </div>
                        <p className="interpretation">
                            {getQuadrantInterpretation('growth', quadrantData.growthValuesScore)}
                        </p>
                    </div>

                </div>

                <div className="switching-analysis">
                    <h6>🔄 Job Switch Likelihood</h6>
                    <div className="switching-display">
                        <div className="switching-level">
                            <span
                                className="level-badge"
                                style={{ backgroundColor: switching.color }}
                            >
                                {switching.level}
                            </span>
                            <span className="percentage">{quadrantData.switchingIntentScore}%</span>
                        </div>
                        <p className="switching-description">{switching.description}</p>
                    </div>
                </div>

                <div className="assessment-summary">
                    <h6>💡 Key Insights</h6>
                    <div className="insights-grid">
                        {quadrantData.intrinsicDriveScore >= 70 && (
                            <span className="insight-tag">Self-Motivated</span>
                        )}
                        {quadrantData.socialFulfillmentScore >= 70 && (
                            <span className="insight-tag">Team Player</span>
                        )}
                        {quadrantData.stabilityScore >= 70 && (
                            <span className="insight-tag">Stability Focused</span>
                        )}
                        {quadrantData.growthValuesScore >= 70 && (
                            <span className="insight-tag">Growth Oriented</span>
                        )}
                        {quadrantData.switchingIntentScore >= 70 && (
                            <span className="insight-tag high-priority">Ready to Move</span>
                        )}
                    </div>
                </div>

                <div className="assessment-note">
                    <small>
                        <strong>Note:</strong> Quadrant scores are based on candidate's self-assessment
                        and provide insights into work motivations and preferences.
                    </small>
                </div>

            </div>
        </div>
    );
}
