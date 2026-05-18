"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface CandidateFitScoreProps {
    candidateId: string | number;
}

interface FitScore {
    score: number;
    category: string;
    readiness: string;
    licenseVerified: boolean;
    quadrantHighlight: string;
}

export default function CandidateFitScore({ candidateId }: CandidateFitScoreProps) {
    const { data: session } = useSession();
    const [fitScore, setFitScore] = useState<FitScore | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (session?.user?.role === 'employer' || session?.user?.role === 'recruiter') {
            calculateFitScore();
        }
    }, [session, candidateId]);

    const calculateFitScore = async () => {
        setIsLoading(true);
        try {
            // Get candidate data
            const response = await fetch(`/api/candidates/${candidateId}`);
            if (response.ok) {
                const candidateData = await response.json();

                // Calculate overall fit score
                const overallFit = candidateData.overallFitScore || calculateBasicFit(candidateData);

                // Determine dominant quadrant
                const quadrantScores = {
                    'Drive': candidateData.intrinsicDriveScore || 0,
                    'Social': candidateData.socialFulfillmentScore || 0,
                    'Stability': candidateData.stabilityScore || 0,
                    'Growth': candidateData.growthValuesScore || 0
                };

                const dominantQuadrant = Object.entries(quadrantScores)
                    .sort(([, a], [, b]) => b - a)[0][0];

                setFitScore({
                    score: overallFit,
                    category: getFitCategory(overallFit),
                    readiness: getReadinessLabel(candidateData.readinessTier || 'quarter'),
                    licenseVerified: !!candidateData.licenseNumber,
                    quadrantHighlight: dominantQuadrant
                });
            }
        } catch (error) {
            console.error('Failed to calculate fit score:', error);
        }
        setIsLoading(false);
    };

    const calculateBasicFit = (candidateData: any) => {
        // Basic fit calculation based on profile completion and license
        let score = 50; // Base score

        if (candidateData.licenseNumber) score += 20;
        if (candidateData.profileCompletion > 80) score += 15;
        if (candidateData.intrinsicDriveScore) score += 10;
        if (candidateData.experience) score += 5;

        return Math.min(score, 100);
    };

    const getFitCategory = (score: number) => {
        if (score >= 85) return 'Excellent Fit';
        if (score >= 70) return 'Good Fit';
        if (score >= 55) return 'Moderate Fit';
        return 'Needs Assessment';
    };

    const getReadinessLabel = (tier: string) => {
        switch (tier) {
            case 'now': return 'Available Now';
            case '30d': return '30 Days';
            case 'quarter': return '3 Months';
            case 'year': return '1 Year';
            default: return 'Unknown';
        }
    };

    if (session?.user?.role !== 'employer' && session?.user?.role !== 'recruiter') {
        return null;
    }

    if (isLoading) {
        return (
            <div className="fit-score-badge loading">
                <div className="spinner-mini"></div>
            </div>
        );
    }

    if (!fitScore) {
        return (
            <div className="fit-score-badge incomplete">
                <span className="score">?</span>
                <span className="label">No Assessment</span>
            </div>
        );
    }

    const getScoreClass = (score: number) => {
        if (score >= 85) return 'excellent';
        if (score >= 70) return 'good';
        if (score >= 55) return 'moderate';
        return 'poor';
    };

    const getReadinessColor = (readiness: string) => {
        if (readiness.includes('Now')) return '#28a745';
        if (readiness.includes('30')) return '#ffc107';
        if (readiness.includes('3')) return '#fd7e14';
        return '#6c757d';
    };

    const getQuadrantIcon = (quadrant: string) => {
        switch (quadrant) {
            case 'Drive': return '🎯';
            case 'Social': return '👥';
            case 'Stability': return '🛡️';
            case 'Growth': return '📈';
            default: return '📊';
        }
    };

    return (
        <div className={`fit-score-badge ${getScoreClass(fitScore.score)}`}>
            <div className="score-display">
                <span className="score">{fitScore.score}%</span>
                <span className="label">Fit Score</span>
            </div>

            <div className="fit-details">
                <div className="fit-category">{fitScore.category}</div>

                <div className="candidate-highlights">
                    <div className="readiness-indicator">
                        <span
                            className="readiness-dot"
                            style={{ backgroundColor: getReadinessColor(fitScore.readiness) }}
                        ></span>
                        <span className="readiness-text">{fitScore.readiness}</span>
                    </div>

                    <div className="quadrant-highlight">
                        <span className="quadrant-icon">{getQuadrantIcon(fitScore.quadrantHighlight)}</span>
                        <span className="quadrant-text">{fitScore.quadrantHighlight}</span>
                    </div>
                </div>

                <div className="verification-status">
                    {fitScore.licenseVerified ? (
                        <span className="verified">✅ Licensed</span>
                    ) : (
                        <span className="unverified">❌ License Pending</span>
                    )}
                </div>
            </div>
        </div>
    );
}
