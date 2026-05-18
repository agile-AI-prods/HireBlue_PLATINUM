"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

interface JobMatchAnalysisProps {
    jobId: string;
    job: any;
}

interface MatchData {
    overallScore: number;
    breakdown: {
        motivationAlignment: number;
        wageAlignment: number;
        commuteCompatibility: number;
        shiftCompatibility: number;
        certificationBonus: number;
        urgencyBonus: number;
    };
    insights: string[];
    recommendation: string;
    competitiveness: string;
}

export default function JobMatchAnalysis({ jobId, job }: JobMatchAnalysisProps) {
    const { data: session } = useSession();
    const [matchData, setMatchData] = useState<MatchData | null>(null);
    const [candidateProfile, setCandidateProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (session?.user?.role === 'candidate') {
            fetchCandidateProfile();
        }
    }, [session]);

    useEffect(() => {
        if (candidateProfile && job) {
            calculateMatchScore();
        }
    }, [candidateProfile, job]);

    const fetchCandidateProfile = async () => {
        try {
            const response = await fetch('/api/candidates/profile');
            if (response.ok) {
                const profile = await response.json();
                setCandidateProfile(profile);
            }
        } catch (error) {
            console.error('Failed to fetch candidate profile:', error);
        }
    };

    const calculateMatchScore = async () => {
        if (!candidateProfile || !job) return;

        setIsLoading(true);
        try {
            const response = await fetch('/api/scoring/fit-score', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    candidateId: candidateProfile.id,
                    employerId: job.employerId,
                    candidate: {
                        licenseType: candidateProfile.licenseType,
                        experienceLevel: candidateProfile.experienceLevel,
                        skills: candidateProfile.skills?.map((s: any) => s.name) || [],
                        location: candidateProfile.location,
                        expectedSalaryRange: candidateProfile.expectedSalaryRange,
                        quadrantScores: {
                            intrinsicDrive: candidateProfile.intrinsicDriveScore,
                            socialFulfillment: candidateProfile.socialFulfillmentScore,
                            stability: candidateProfile.stabilityScore,
                            growth: candidateProfile.growthValuesScore,
                            switching: candidateProfile.switchingIntentScore
                        }
                    },
                    jobRequirements: {
                        requiredSkills: [job.category],
                        locationPreference: job.location,
                        budgetRange: {
                            min: parseFloat(job.salary?.split('-')[0]?.replace(/[^0-9]/g, '')) || 0,
                            max: parseFloat(job.salary?.split('-')[1]?.replace(/[^0-9]/g, '')) || 100000
                        }
                    }
                })
            });

            if (response.ok) {
                const result = await response.json();
                setMatchData({
                    overallScore: result.fitScore?.percentage || 0,
                    breakdown: result.fitScore?.breakdown || {},
                    insights: result.recommendations || [],
                    recommendation: result.fitScore?.category || 'Unknown',
                    competitiveness: result.competitiveness || 'Medium'
                });
            }
        } catch (error) {
            console.error('Failed to calculate match score:', error);
        }
        setIsLoading(false);
    };

    if (session?.user?.role !== 'candidate' || !candidateProfile) {
        return null;
    }

    if (isLoading) {
        return (
            <div className=" dark:bg-gray-800 p-8 match-analysis-widget">
                <h4 className="widget-title">Your Match Analysis</h4>
                <div className="widget-content">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Analyzing your compatibility...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!matchData) {
        return (
            <div className=" dark:bg-gray-800 p-8 match-analysis-widget">
                <h4 className="widget-title">Your Match Analysis</h4>
                <div className="widget-content">
                    <div className="incomplete-profile">
                        <p>Complete your profile to see your match score for this job.</p>
                        <Link href="/candidates-dashboard/my-profile" className="theme-btn btn-style-three">
                            Complete Profile
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const getScoreClass = (score: number) => {
        if (score >= 85) return 'excellent';
        if (score >= 70) return 'good';
        if (score >= 55) return 'moderate';
        return 'poor';
    };

    return (
        <div className=" match-analysis-widget p-8 dark:bg-gray-800">
            <h4 className="widget-title">🎯 Your Match Analysis</h4>
            <div className="widget-content">
                <div className="match-score-display">
                    <div className={`overall-score ${getScoreClass(matchData.overallScore)}`}>
                        <span className="score">{matchData.overallScore}%</span>
                        <span className="label">Match Score</span>
                    </div>
                    <div className="recommendation">
                        <h6>{matchData.recommendation}</h6>
                        <p className={`competition ${matchData.competitiveness.toLowerCase()}`}>
                            Competition: {matchData.competitiveness}
                        </p>
                    </div>
                </div>

                <div className="breakdown-summary">
                    <h6>Compatibility Breakdown:</h6>
                    <div className="breakdown-items">
                        {Object.entries(matchData.breakdown).map(([key, value]) => (
                            <div key={key} className="breakdown-item">
                                <span className="label">{formatBreakdownLabel(key)}</span>
                                <div className="score-bar">
                                    <div
                                        className="score-fill"
                                        style={{ width: `${value}%` }}
                                    ></div>
                                </div>
                                <span className="value">{value}%</span>
                            </div>
                        ))}
                    </div>
                </div>

                {matchData.insights.length > 0 && (
                    <div className="insights-summary">
                        <h6>💡 Key Insights:</h6>
                        <ul>
                            {matchData.insights.slice(0, 3).map((insight, index) => (
                                <li key={index}>{insight}</li>
                            ))}
                        </ul>
                    </div>
                )}

            </div>
        </div>
    );
}

function formatBreakdownLabel(key: string): string {
    const labels: Record<string, string> = {
        motivationAlignment: 'Cultural Fit',
        wageAlignment: 'Salary Match',
        commuteCompatibility: 'Location',
        shiftCompatibility: 'Schedule',
        certificationBonus: 'Qualifications',
        urgencyBonus: 'Availability'
    };
    return labels[key] || key;
}
