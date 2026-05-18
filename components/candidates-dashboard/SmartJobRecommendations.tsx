'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import MatchScoreBadge from '@/components/matching/MatchScoreBadge';

interface JobRecommendation {
    matchScore: {
        id: string;
        overallScore: number;
        motivationAlignment: number;
        wageAlignment: number;
        commuteCompatibility: number;
        distance?: number;
        strengths: string[];
    };
    job: {
        id: string;
        title: string;
        companyName: string;
        location: string;
        salaryMin?: number;
        salaryMax?: number;
        jobCategory: string;
        postedDate: string;
    };
}

interface SmartJobRecommendationsProps {
    limit?: number;
    minScore?: number;
    showDetails?: boolean;
}

export default function SmartJobRecommendations({
    limit = 6,
    minScore = 60,
    showDetails = true
}: SmartJobRecommendationsProps) {
    const { data: session } = useSession();
    const [recommendations, setRecommendations] = useState<JobRecommendation[]>([]);
    const [loading, setLoading] = useState(true);
    const [assessmentComplete, setAssessmentComplete] = useState<boolean | null>(null);

    useEffect(() => {
        if (session?.user?.id) {
            fetchRecommendations();
        }
    }, [session]);

    const fetchRecommendations = async () => {
        try {
            setLoading(true);

            // Check if candidate has completed assessment
            const candidateResponse = await fetch('/api/candidates');
            if (candidateResponse.ok) {
                const { data: candidate } = await candidateResponse.json();
                setAssessmentComplete(candidate?.assessmentCompleted || false);

                if (!candidate?.assessmentCompleted) {
                    setLoading(false);
                    return;
                }
            }

            // Fetch personalized job recommendations based on match scores
            const response = await fetch(
                `/api/matching/candidate/me?minScore=${minScore}&limit=${limit}`
            );

            if (response.ok) {
                const data = await response.json();
                setRecommendations(data.matches || []);
            }
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="ls-widget dark:bg-gray-800">
                <div className="widget-title dark:text-white">
                    <h4>Smart Job Recommendations</h4>
                </div>
                <div className="widget-content p-4">
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Show assessment prompt if not completed
    if (assessmentComplete === false) {
        return (
            <div className="ls-widget dark:bg-gray-800">
                <div className="widget-title dark:text-white">
                    <h4>Smart Job Recommendations</h4>
                </div>
                <div className="widget-content p-4">
                    <div className="alert alert-info dark:bg-blue-900 dark:border-blue-700">
                        <h6 className="mb-2 dark:text-white">🎯 Complete Your Assessment</h6>
                        <p className="mb-3 dark:text-gray-300">
                            Unlock personalized job recommendations by completing your motivation assessment.
                            We'll match you with jobs that align with your values, preferences, and career goals.
                        </p>
                        <Link
                            href="/candidates-dashboard/assessment"
                            className="theme-btn btn-style-one"
                        >
                            Start Assessment (5 min)
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (recommendations.length === 0) {
        return (
            <div className="ls-widget dark:bg-gray-800">
                <div className="widget-title dark:text-white">
                    <h4>Smart Job Recommendations</h4>
                </div>
                <div className="widget-content p-4">
                    <div className="alert alert-warning dark:bg-yellow-900 dark:border-yellow-700">
                        <p className="mb-0 dark:text-gray-200">
                            No high-match jobs available right now. We'll notify you when new opportunities arise!
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="ls-widget dark:bg-gray-800">
            <div className="widget-title d-flex justify-content-between align-items-center dark:text-white">
                <h4 className="text-lg font-semibold dark:text-white">🎯 Top Matches For You</h4>
                <Link href="/candidates-dashboard/job-listings" className="text-primary small">
                    View All →
                </Link>
            </div>
            <div className="widget-content">
                <div className="job-recommendations">
                    {recommendations.map((rec) => (
                        <div key={rec.job.id} className="job-block">
                            <div className="inner-box">
                                <div className="content">
                                    {/* Company Logo */}
                                    <span className="company-logo">
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex items-center justify-center text-white font-bold text-lg">
                                            {rec.job.companyName.charAt(0)}
                                        </div>
                                    </span>

                                    {/* Match Score Badge - Top Right */}
                                    <div className="absolute top-4 right-4">
                                        <MatchScoreBadge score={rec.matchScore.overallScore} size="lg" />
                                    </div>

                                    {/* Job Title */}
                                    <h4>
                                        <Link
                                            href={`/jobs/${rec.job.id}`}
                                            className="text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
                                        >
                                            {rec.job.title}
                                        </Link>
                                    </h4>

                                    {/* Job Info */}
                                    <ul className="job-info">
                                        <li>
                                            <span className="icon flaticon-briefcase"></span>
                                            {rec.job.companyName}
                                        </li>
                                        <li>
                                            <span className="icon flaticon-map-locator"></span>
                                            {rec.job.location}
                                        </li>
                                        {rec.job.salaryMin && rec.job.salaryMax && (
                                            <li>
                                                <span className="icon flaticon-money"></span>
                                                ${(rec.job.salaryMin / 1000).toFixed(0)}k - $
                                                {(rec.job.salaryMax / 1000).toFixed(0)}k
                                            </li>
                                        )}
                                        <li>
                                            <span className="icon flaticon-clock-3"></span>
                                            {new Date(rec.job.postedDate).toLocaleDateString()}
                                        </li>
                                    </ul>

                                    {/* Job Tags */}
                                    <ul className="job-other-info">
                                        <li className="time">{rec.job.jobCategory}</li>
                                        {rec.matchScore.overallScore >= 80 && (
                                            <li className="featured">Top Match</li>
                                        )}
                                        {rec.matchScore.distance && (
                                            <li className="location">{rec.matchScore.distance} mi</li>
                                        )}
                                    </ul>

                                    {showDetails && (
                                        <>
                                            {/* Why We Matched */}
                                            {rec.matchScore.strengths && rec.matchScore.strengths.length > 0 && (
                                                <div className="match-reasons mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800">
                                                    <div className="text-sm text-green-700 dark:text-green-300 font-medium mb-2">
                                                        Why it's a great match:
                                                    </div>
                                                    <ul className="list-unstyled mb-0 text-sm">
                                                        {rec.matchScore.strengths.slice(0, 2).map((strength, idx) => (
                                                            <li key={idx} className="text-green-600 dark:text-green-400 mb-1">
                                                                ✓ {strength}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Match Breakdown */}
                                            <div className="match-breakdown mt-3 flex gap-2 flex-wrap">
                                                <span className="badge bg-primary bg-opacity-10 text-white dark:bg-primary dark:bg-opacity-20 dark:text-blue-300 text-xs px-2 py-1 rounded">
                                                    {rec.matchScore.motivationAlignment}% Motivation
                                                </span>
                                                <span className="badge bg-success bg-opacity-10 text-success dark:bg-success dark:bg-opacity-20 dark:text-green-300 text-xs px-2 py-1 rounded">
                                                    {rec.matchScore.wageAlignment}% Salary
                                                </span>
                                                <span className="badge bg-info bg-opacity-10 text-info dark:bg-info dark:bg-opacity-20 dark:text-cyan-300 text-xs px-2 py-1 rounded">
                                                    {rec.matchScore.commuteCompatibility}% Location
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {recommendations.length === limit && (
                    <div className="text-center p-3">
                        <Link
                            href="/candidates-dashboard/job-listings"
                            className="theme-btn btn-style-three btn-sm"
                        >
                            See {recommendations.length > 0 ? 'More' : 'All'} Matches
                        </Link>
                    </div>
                )}
            </div>

            <style jsx>{`
        .job-block .inner-box {
          position: relative;
        }
        .match-breakdown .badge {
          font-weight: 500;
        }
      `}</style>
        </div>
    );
}
