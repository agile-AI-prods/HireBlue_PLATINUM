"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface JobMatchScoreProps {
    jobId: string | number;
}

interface MatchScore {
    score: number;
    category: string;
    competitiveness: string;
}

export default function JobMatchScore({ jobId }: JobMatchScoreProps) {
    const { data: session } = useSession();
    const [matchScore, setMatchScore] = useState<MatchScore | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (session?.user?.role === 'candidate') {
            calculateMatchScore();
        }
    }, [session, jobId]);

    const calculateMatchScore = async () => {
        setIsLoading(true);
        try {
            // Get candidate profile first
            const profileResponse = await fetch('/api/candidates/profile');
            if (profileResponse.ok) {
                const candidateProfile = await profileResponse.json();

                // Calculate match score for this job
                const matchResponse = await fetch('/api/scoring/fit-score', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        candidate: {
                            licenseType: candidateProfile.licenseType,
                            experienceLevel: candidateProfile.experienceLevel,
                            skills: candidateProfile.skills?.map((s: any) => s.name) || [],
                            location: candidateProfile.location,
                            expectedSalaryRange: candidateProfile.expectedSalaryRange,
                            quadrantScores: {
                                intrinsicDrive: candidateProfile.intrinsicDriveScore || 50,
                                socialFulfillment: candidateProfile.socialFulfillmentScore || 50,
                                stability: candidateProfile.stabilityScore || 50,
                                growth: candidateProfile.growthValuesScore || 50,
                                switching: candidateProfile.switchingIntentScore || 50
                            }
                        },
                        targetIndustry: 'General',
                        jobRequirements: {
                            requiredSkills: ['General'],
                            locationPreference: 'Any',
                            budgetRange: { min: 40000, max: 120000 }
                        }
                    })
                });

                if (matchResponse.ok) {
                    const result = await matchResponse.json();
                    setMatchScore({
                        score: result.fitScore?.percentage || 0,
                        category: result.fitScore?.category || 'Unknown',
                        competitiveness: result.competitiveness || 'Medium'
                    });
                }
            }
        } catch (error) {
            console.error('Failed to calculate match score:', error);
        }
        setIsLoading(false);
    };

    if (session?.user?.role !== 'candidate' || !session) {
        return null;
    }

    if (isLoading) {
        return (
            <div className="match-score-badge loading">
                <div className="spinner-mini"></div>
            </div>
        );
    }

    if (!matchScore) {
        return (
            <div className="match-score-badge incomplete">
                <span className="score">?</span>
                <span className="label">Complete Profile</span>
            </div>
        );
    }

    const getScoreClass = (score: number) => {
        if (score >= 85) return 'excellent';
        if (score >= 70) return 'good';
        if (score >= 55) return 'moderate';
        return 'poor';
    };

    const getCompetitivenessIcon = (competition: string) => {
        switch (competition.toLowerCase()) {
            case 'low': return '🟢';
            case 'medium': return '🟡';
            case 'high': return '🔴';
            default: return '⚪';
        }
    };

    return (
        <div className={`match-score-badge ${getScoreClass(matchScore.score)}`}>
            <div className="score-display">
                <span className="score">{matchScore.score}%</span>
                <span className="label">Match</span>
            </div>
            <div className="match-details">
                <span className="category">{matchScore.category}</span>
                <span className="competition">
                    {getCompetitivenessIcon(matchScore.competitiveness)} {matchScore.competitiveness}
                </span>
            </div>
        </div>
    );
}
