'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MobileMenu from "../../../../header/MobileMenu";
import DashboardCandidatesSidebar from "../../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../../BreadCrumb";
import MenuToggler from "../../../MenuToggler";
import CopyrightFooter from "../../../CopyrightFooter";
import MatchScoreBadge from "@/components/matching/MatchScoreBadge";
import MatchScoreBreakdown from "@/components/matching/MatchScoreBreakdown";
import QuadrantRadarChart from "@/components/matching/QuadrantRadarChart";

const AssessmentResults = () => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [candidate, setCandidate] = useState<any>(null);
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        } else if (status === 'authenticated') {
            // Check if coming from successful assessment submission
            const urlParams = new URLSearchParams(window.location.search);
            const isSuccess = urlParams.get('success') === 'true';

            if (isSuccess) {
                // Add extra delay for successful submissions to ensure DB is updated
                setTimeout(() => {
                    fetchResults();
                }, 1500);
            } else {
                fetchResults();
            }
        }
    }, [status]);

    const fetchResults = async () => {
        try {
            // Fetch candidate profile
            const profileRes = await fetch('/api/candidates');
            if (profileRes.ok) {
                const profileDataRes = await profileRes.json();
                const profileData = profileDataRes.data;
                setCandidate(profileData);

                // If not completed, check if this is a success redirect (race condition)
                if (!profileData.assessmentCompleted) {
                    const urlParams = new URLSearchParams(window.location.search);
                    const isSuccess = urlParams.get('success') === 'true';

                    // Check if we have quadrant scores even if assessmentCompleted is false
                    const hasQuadrantScores = profileData.qIntrinsic && profileData.qGrowth &&
                        profileData.qStability && profileData.qSwitching;

                    if (hasQuadrantScores) {
                        // We have scores, so assessment was actually completed
                        setCandidate(profileData);
                        // Continue to fetch matches
                    } else if (isSuccess) {
                        // Coming from successful submission but DB not updated yet
                        // Try again after another delay
                        setTimeout(() => {
                            fetchResults();
                        }, 2000);
                        return;
                    } else {
                        // Genuinely not completed, redirect to assessment
                        router.push('/candidates-dashboard/assessment');
                        return;
                    }
                }

                // Fetch top matches
                const matchesRes = await fetch(`/api/matching/candidate/${profileData.id}?limit=5`);
                if (matchesRes.ok) {
                    const matchesData = await matchesRes.json();
                    setMatches(matchesData.matches || []);
                }
            }
        } catch (error) {
            console.error('Error fetching results:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || status === 'loading') {
        return (
            <div className="dashboard">
                <DashboardCandidatesSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer">
                        <BreadCrumb title="Assessment Results" />
                        <MenuToggler />
                        <div className="flex items-center justify-center min-h-screen">
                            <div className="text-center">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                <p className="mt-4 text-gray-600 dark:text-gray-400">Loading results...</p>
                            </div>
                        </div>
                        <CopyrightFooter />
                    </div>
                </section>
            </div>
        );
    }

    const quadrantScores = candidate && {
        intrinsic: candidate.qIntrinsic || 0,
        growth: candidate.qGrowth || 0,
        stability: candidate.qStability || 0,
        switching: candidate.qSwitching || 0,
    };

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
            <DashboardCandidatesSidebar />
            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Assessment Results" />
                    <MenuToggler />

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="tabs-box">
                                    <div className="widget-title">
                                        <h4 className="dark:text-white">Assessment Results</h4>
                                    </div>
                                    <div className="widget-content dark:bg-gray-800">
                                        <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
                                            {/* Success Header */}
                                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 mb-8">
                                                <div className="flex items-center gap-3">
                                                    <svg
                                                        className="w-12 h-12 text-green-600 dark:text-green-400"
                                                        fill="currentColor"
                                                        viewBox="0 0 20 20"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                    <div>
                                                        <h1 className="text-2xl font-bold text-green-900 dark:text-green-100">
                                                            Assessment Complete!
                                                        </h1>
                                                        <p className="text-green-700 dark:text-green-200 mt-1">
                                                            We've calculated your compatibility scores with all available jobs.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Quadrant Scores - Radar Chart */}
                                            {quadrantScores && (
                                                <div className="bg-white dark:bg-gray-700 rounded-lg shadow p-6 mb-8">
                                                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">
                                                        Your Complete Work Profile
                                                    </h2>
                                                    <QuadrantRadarChart
                                                        candidateScores={{
                                                            qIntrinsic: quadrantScores.intrinsic,
                                                            qGrowth: quadrantScores.growth,
                                                            qStability: quadrantScores.stability,
                                                            qSwitching: quadrantScores.switching,
                                                        }}
                                                        size={400}
                                                    />
                                                    <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                                        <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                                                            🎯 Enhanced Profile Analysis
                                                        </h4>
                                                        <p className="text-xs text-blue-800 dark:text-blue-200">
                                                            This enhanced chart now shows all factors that contribute to job matching - not just your
                                                            motivation quadrants, but also wage expectations, commute preferences, shift compatibility,
                                                            and more. Each factor is weighted according to its importance in the matching algorithm.
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Top Matches */}
                                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                                                <div className="flex items-center justify-between mb-6">
                                                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                                        Your Top Job Matches
                                                    </h2>
                                                    <Link
                                                        href="/jobs"
                                                        className="text-blue-600 hover:text-blue-700 font-medium text-sm dark:text-blue-400 dark:hover:text-blue-300"
                                                    >
                                                        View All Jobs →
                                                    </Link>
                                                </div>

                                                {matches.length === 0 ? (
                                                    <div className="text-center py-12">
                                                        <svg
                                                            className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                                            />
                                                        </svg>
                                                        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                                                            No matches found yet
                                                        </h3>
                                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                            Check back soon as employers post new jobs.
                                                        </p>
                                                        <div className="mt-6">
                                                            <Link
                                                                href="/jobs"
                                                                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                                                            >
                                                                Browse All Jobs
                                                            </Link>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-4">
                                                        {matches.map((match: any) => (
                                                            <Link
                                                                key={match.matchId}
                                                                href={`/jobs/${match.job.id}`}
                                                                className="block border rounded-lg p-4 dark:bg-secondary-700 dark:border-secondary-700 dark:hover:bg-secondary-600 hover:border-blue-500 hover:shadow-md transition-all dark:hover:border-blue-600"
                                                            >
                                                                <div className="flex items-start justify-between">
                                                                    <div className="flex-1">
                                                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                                                            {match.job.title}
                                                                        </h3>
                                                                        <p className="text-gray-600 text-sm mt-1 dark:text-gray-400">
                                                                            {match.job.company.name} • {match.job.location}
                                                                        </p>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <div className="inline-flex items-center px-3 py-1.5 bg-green-100 text-green-800 rounded-full font-semibold text-sm dark:bg-green-900/20 dark:text-green-200">
                                                                            {Math.round(match.scores.overall)}% Match
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="mt-3 flex flex-wrap gap-2">
                                                                    <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded dark:bg-purple-900/20 dark:text-purple-200">
                                                                        Motivation: {Math.round(match.scores.motivation)}%
                                                                    </span>
                                                                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded dark:bg-blue-900/20 dark:text-blue-200">
                                                                        Wage: {Math.round(match.scores.wage)}%
                                                                    </span>
                                                                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded dark:bg-green-900/20 dark:text-green-200">
                                                                        Commute: {Math.round(match.scores.commute)}%
                                                                    </span>
                                                                </div>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Next Steps */}
                                            <div className="mt-8 bg-blue-50 border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 rounded-lg p-6">
                                                <h3 className="font-semibold text-blue-900 mb-3 dark:text-blue-100">What's Next?</h3>
                                                <ul className="space-y-2 text-sm text-blue-800">
                                                    <li className="flex items-start gap-2">
                                                        <span className="text-blue-600 mt-0.5">✓</span>
                                                        <span className="text-blue-800 dark:text-blue-200">Browse jobs and see your personalized match scores</span>
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <span className="text-blue-600 mt-0.5">✓</span>
                                                        <span className="text-blue-800 dark:text-blue-200">Apply to jobs with high compatibility scores (70%+)</span>
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <span className="text-blue-600 mt-0.5">✓</span>
                                                        <span className="text-blue-800 dark:text-blue-200">View detailed match breakdowns to understand why you're a great fit</span>
                                                    </li>
                                                </ul>
                                                <div className="mt-4">
                                                    <Link
                                                        href="/jobs"
                                                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                                                    >
                                                        Start Browsing Jobs
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <CopyrightFooter />
                </div >
            </section >
        </div >
    );
};

export default AssessmentResults;
