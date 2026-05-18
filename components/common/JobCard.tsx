'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import MatchScoreBadge from '@/components/matching/MatchScoreBadge';
import MatchScoreBreakdown from '@/components/matching/MatchScoreBreakdown';

interface Job {
    id: string;
    title: string;
    trade: string;
    industry: string;
    location: string;
    description: string;
    salaryMin: number;
    salaryMax: number;
    payType: 'hourly' | 'salary';
    companyName: string;
    companyLogo?: string;
    postedAt: string;
    matchScore: number;
    isUrgent: boolean;
    isFeatured: boolean;
    jobType: string;
    experienceLevel: string;
}

interface JobCardProps {
    job: Job;
    showMatchScore?: boolean;
    showSignupPrompt?: boolean;
    formatDate: (dateString: string) => string;
    formatSalary: (min: number, max: number, payType: string) => string;
}

const JobCard = ({
    job,
    showMatchScore = true,
    showSignupPrompt = false,
    formatDate,
    formatSalary
}: JobCardProps) => {
    const { data: session } = useSession();
    const [matchData, setMatchData] = useState<any>(null);
    const [loadingMatch, setLoadingMatch] = useState(false);
    const [showBreakdown, setShowBreakdown] = useState(false);
    const isCandidate = session?.user?.role === 'candidate';

    // Fetch match score if user is a candidate
    useEffect(() => {
        if (isCandidate && showMatchScore) {
            fetchMatchScore();
        }
    }, [isCandidate, showMatchScore, job.id]);

    const fetchMatchScore = async () => {
        try {
            setLoadingMatch(true);
            // Get candidate ID from session or profile
            const profileRes = await fetch('/api/candidates');
            if (!profileRes.ok) return;

            const profileResData = await profileRes.json();
            const profileData = profileResData.data;
            if (!profileData?.id) return;
            // Check if candidate has completed assessment
            // Check both the flag and if we have actual quadrant scores
            const hasQuadrantScores = profileData.qIntrinsic && profileData.qGrowth &&
                profileData.qStability && profileData.qSwitching;

            if (!profileData.assessmentCompleted && !hasQuadrantScores) {
                return;
            }

            // Fetch match score with retry logic
            let matchRes;
            let retries = 3;

            while (retries > 0) {
                try {
                    matchRes = await fetch(`/api/matching/candidate/${profileData.id}?limit=100`);
                    if (matchRes.ok) break;

                    // If it's a 503 (service unavailable), retry
                    if (matchRes.status === 503 && retries > 1) {
                        await new Promise(resolve => setTimeout(resolve, 1000));
                        retries--;
                        continue;
                    }

                    // For other errors, don't retry
                    return;
                } catch (fetchError) {
                    if (retries > 1) {
                        await new Promise(resolve => setTimeout(resolve, 1000));
                        retries--;
                        continue;
                    }
                    return;
                }
            }

            if (!matchRes?.ok) return;

            const matchesData = await matchRes.json();
            const jobMatch = matchesData.matches?.find((m: any) => m.job.id === job.id);

            if (jobMatch) {
                setMatchData(jobMatch);
            }
        } catch (error) {
            console.error('Error fetching match score:', error);
        } finally {
            setLoadingMatch(false);
        }
    };

    const handleViewDetails = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setShowBreakdown(true);
    };

    return (
        <div className="job-block bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
            <div className="content">
                <div className="flex items-center justify-between ">
                    <span className="company-logo">
                        {job.companyLogo ? (
                            <img
                                src={job.companyLogo}
                                alt={job.companyName}
                                width={50}
                                height={49}
                                className="rounded-lg"
                            />
                        ) : (
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                <span className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                                    {job.companyName.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                    </span>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        <Link href={`/jobs/${job.id}`} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                            {job.title}
                        </Link>
                    </h4>
                    <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                    </button>
                </div>



                <ul className="job-info space-y-1 mb-4">
                    <li className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <span className="icon flaticon-briefcase mr-2"></span>
                        {job.companyName}
                    </li>
                    <li className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <span className="icon flaticon-map-locator mr-2"></span>
                        {job.location}
                    </li>
                    <li className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <span className="icon flaticon-clock-3 mr-2"></span>
                        {formatDate(job.postedAt)}
                    </li>
                    <li className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <span className="icon flaticon-money mr-2"></span>
                        {formatSalary(job.salaryMin, job.salaryMax, job.payType)}
                    </li>
                </ul>

                <ul className="job-other-info flex flex-wrap gap-2 mt-3">
                    <li className="time px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
                        {job.jobType}
                    </li>
                    {job.isUrgent && (
                        <li className="urgent px-2 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 text-xs font-medium rounded-full">
                            Urgent
                        </li>
                    )}
                    {job.isFeatured && (
                        <li className="featured px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-medium rounded-full">
                            {showSignupPrompt ? 'Featured' : 'Private'}
                        </li>
                    )}
                </ul>

                {/* Match Score Section */}
                {isCandidate && showMatchScore && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        {loadingMatch ? (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
                                <span>Calculating match...</span>
                            </div>
                        ) : matchData ? (
                            <div className="flex items-center justify-between">
                                <MatchScoreBadge score={matchData.scores.overall} size="md" />
                                <button
                                    onClick={handleViewDetails}
                                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                                >
                                    View Match Details →
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/candidates-dashboard/assessment"
                                className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                            >
                                Complete assessment to see your match score →
                            </Link>
                        )}
                    </div>
                )}

                {showSignupPrompt && !isCandidate && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <Link
                            href="/register?role=candidate"
                            className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                            Sign up to see your match score →
                        </Link>
                    </div>
                )}
            </div>

            {/* Match Score Breakdown Modal */}
            {showBreakdown && matchData && (
                <MatchScoreBreakdown
                    match={{
                        overallScore: matchData.scores.overall,
                        candidateId: session?.user?.id || '',
                        jobId: job.id,
                        strengths: matchData.insights?.strengths || [],
                        gaps: matchData.insights?.gaps || [],
                        recommendations: matchData.insights?.recommendations || [],
                    }}
                    candidate={{
                        id: session?.user?.id || '',
                        name: session?.user?.name || 'Current User',
                        location: undefined,
                    }}
                    job={{
                        id: job.id,
                        title: job.title,
                        companyName: job.companyName,
                    }}
                    onClose={() => setShowBreakdown(false)}
                />
            )}
        </div>
    );
};

export default JobCard;
