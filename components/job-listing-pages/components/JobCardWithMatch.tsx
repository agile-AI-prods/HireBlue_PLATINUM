'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import MatchScoreBadge from '@/components/matching/MatchScoreBadge';

/**
 * Job Card Component with Match Score
 * 
 * Enhanced job card that displays match score for authenticated candidates.
 * Falls back to regular job card for non-authenticated users.
 */

interface JobCardWithMatchProps {
    job: {
        id: string;
        title: string;
        employer: {
            companyName: string;
            city?: string;
            state?: string;
        };
        trade: string;
        location: string;
        salaryMin?: number;
        salaryMax?: number;
        payType: string;
        description?: string;
        postedAt: Date;
        urgencyLevel?: string;
    };
    className?: string;
}

export default function JobCardWithMatch({ job, className = '' }: JobCardWithMatchProps) {
    const { data: session, status } = useSession();
    const [matchScore, setMatchScore] = useState<number | null>(null);
    const [loadingMatch, setLoadingMatch] = useState(false);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'candidate') {
            fetchMatchScore();
        }
    }, [session, status, job.id]);

    const fetchMatchScore = async () => {
        try {
            setLoadingMatch(true);
            console.log('🔍 Fetching match score for job:', job.id);

            // Get candidate profile
            const profileRes = await fetch('/api/candidates/profile');
            if (!profileRes.ok) {
                console.error('❌ Failed to fetch candidate profile:', profileRes.status);
                return;
            }

            const profileData = await profileRes.json();
            const candidate = profileData.data || profileData;
            console.log('👤 Candidate profile:', { id: candidate?.id, assessmentCompleted: candidate?.assessmentCompleted });

            // Validate candidate has ID
            if (!candidate?.id) {
                console.error('❌ Candidate ID not found in profile response');
                return;
            }

            // Check if candidate has completed assessment
            if (!candidate.assessmentCompleted) {
                console.log('⚠️ Candidate has not completed assessment - cannot calculate match score');
                return;
            }

            // Check if match score exists
            console.log('🎯 Requesting match score from API...');
            const matchRes = await fetch(`/api/matching/score/${candidate.id}/${job.id}`);
            console.log('📊 Match API response status:', matchRes.status);

            if (matchRes.ok) {
                const matchData = await matchRes.json();
                console.log('✅ Match data received:', matchData);

                // Handle different property names in the response
                const score = matchData.score || matchData.matchScore || matchData.overallScore;
                console.log('🎯 Extracted score:', score);

                if (score) {
                    const roundedScore = Math.round(Number(score));
                    console.log('✅ Setting match score:', roundedScore);
                    setMatchScore(roundedScore);
                } else {
                    console.log('⚠️ No score found in response');
                }
            } else {
                const errorData = await matchRes.json().catch(() => ({}));
                console.error('❌ Match API error:', matchRes.status, errorData);
            }
        } catch (error) {
            console.error('💥 Error fetching match score:', error);
        } finally {
            setLoadingMatch(false);
        }
    };

    const formatSalary = () => {
        if (!job.salaryMin && !job.salaryMax) return 'Competitive';

        const format = (val: number) => {
            if (job.payType === 'salary') {
                return `$${(val / 1000).toFixed(0)}k`;
            }
            return `$${val}`;
        };

        if (job.salaryMin && job.salaryMax) {
            return `${format(job.salaryMin)} - ${format(job.salaryMax)}${job.payType === 'hourly' ? '/hr' : '/yr'}`;
        }
        if (job.salaryMin) return `From ${format(job.salaryMin)}${job.payType === 'hourly' ? '/hr' : '/yr'}`;
        if (job.salaryMax) return `Up to ${format(job.salaryMax)}${job.payType === 'hourly' ? '/hr' : '/yr'}`;
        return 'Competitive';
    };

    const getTimeSincePosted = () => {
        const posted = new Date(job.postedAt);
        const now = new Date();
        const diffInDays = Math.floor((now.getTime() - posted.getTime()) / (1000 * 60 * 60 * 24));

        if (diffInDays === 0) return 'Today';
        if (diffInDays === 1) return '1 day ago';
        if (diffInDays < 7) return `${diffInDays} days ago`;
        if (diffInDays < 30) return `${Math.floor(diffInDays / 7)}w ago`;
        return `${Math.floor(diffInDays / 30)}mo ago`;
    };

    const getUrgencyBadge = () => {
        if (!job.urgencyLevel || job.urgencyLevel === 'pipeline') return null;

        return job.urgencyLevel === 'immediate' ? (
            <span className="text-xs px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 rounded-full font-semibold">
                🔥 Urgent
            </span>
        ) : (
            <span className="text-xs px-2 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 rounded-full font-semibold">
                ⚡ Hiring Soon
            </span>
        );
    };

    return (
        <div className={`job-block ${className} relative`}>
            {/* Match Score Badge - Top Right */}
            {status === 'authenticated' && session?.user?.role === 'candidate' && (
                <div className="absolute top-4 right-4 z-10">
                    {loadingMatch ? (
                        <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                    ) : matchScore !== null ? (
                        <div className="relative group">
                            <MatchScoreBadge score={matchScore} size="lg" />
                            <div className="absolute top-full right-0 mt-2 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                AI Match Score based on your profile, location, and preferences
                            </div>
                        </div>
                    ) : (
                        <button
                            onClick={fetchMatchScore}
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Check Match
                        </button>
                    )}
                </div>
            )}

            <div className="inner-box">
                <div className="content">
                    <span className="company-logo">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex items-center justify-center text-white font-bold text-lg">
                            {job.employer.companyName.charAt(0)}
                        </div>
                    </span>

                    <h4 className="text-lg font-bold mb-2">
                        <Link
                            href={`/jobs/${job.id}`}
                            className="text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                            {job.title}
                        </Link>
                    </h4>

                    <ul className="job-info space-y-1">
                        <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="icon flaticon-briefcase"></span>
                            {job.employer.companyName}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="icon flaticon-map-locator"></span>
                            {job.location}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="icon flaticon-money"></span>
                            {formatSalary()}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="icon flaticon-clock"></span>
                            {getTimeSincePosted()}
                        </li>
                    </ul>

                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                        <span className="text-xs px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded-full font-semibold">
                            {job.trade}
                        </span>
                        {getUrgencyBadge()}
                        {matchScore !== null && matchScore >= 80 && (
                            <span className="text-xs px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-full font-semibold">
                                ⭐ Top Match
                            </span>
                        )}
                    </div>

                    {/* Match Score Preview for Candidates */}
                    {matchScore !== null && matchScore >= 70 && (
                        <div className="mt-3 p-3 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg border border-green-200 dark:border-green-800">
                            <p className="text-xs text-gray-700 dark:text-gray-300 font-medium">
                                💡 <strong>Great fit for you!</strong> This role matches your skills, location, and career goals.
                            </p>
                        </div>
                    )}

                    {job.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 line-clamp-2">
                            {job.description}
                        </p>
                    )}
                </div>

                <div className="btn-box mt-4">
                    <Link
                        href={`/jobs/${job.id}`}
                        className="theme-btn btn-style-one px-6 py-2 inline-block"
                    >
                        {matchScore !== null && matchScore >= 80 ? 'View & Apply Now' : 'View Details'}
                    </Link>
                    <button className="bookmark-btn ml-2">
                        <span className="flaticon-bookmark"></span>
                    </button>
                </div>
            </div>
        </div>
    );
}

