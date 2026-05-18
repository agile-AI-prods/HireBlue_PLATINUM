'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import RoleGuard from '@/components/common/RoleGuard';
import MobileMenu from '@/components/header/MobileMenu';
import DashboardEmployerSidebar from '@/components/header/DashboardEmployerSidebar';
import BreadCrumb from '@/components/dashboard-pages/BreadCrumb';
import MenuToggler from '@/components/dashboard-pages/MenuToggler';
import CopyrightFooter from '@/components/dashboard-pages/CopyrightFooter';
import QuadrantRadarChart from '@/components/matching/QuadrantRadarChart';

const CultureAssessmentResults = () => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [employer, setEmployer] = useState<any>(null);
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
            const res = await fetch('/api/employers/culture-assessment');
            if (res.ok) {
                const data = await res.json();
                setEmployer(data);

                // If assessment not completed, redirect to assessment
                if (!data.completed) {
                    router.push('/employers-dashboard/culture-assessment');
                }
            }
        } catch (error) {
            console.error('Error fetching culture assessment results:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || status === 'loading') {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                    <DashboardEmployerSidebar />
                    <section className="user-dashboard">
                        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                            <BreadCrumb title="Culture Assessment Results" />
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
            </RoleGuard>
        );
    }

    if (!employer?.completed) {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                    <DashboardEmployerSidebar />
                    <section className="user-dashboard">
                        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                            <BreadCrumb title="Culture Assessment Results" />
                            <MenuToggler />
                            <div className="row">
                                <div className="col-lg-12">
                                    <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                        <div className="tabs-box">
                                            <div className="widget-content dark:bg-gray-800 text-center py-12">
                                                <h3 className="text-xl font-semibold mb-4">No Assessment Results Found</h3>
                                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                                    You haven't completed your culture assessment yet.
                                                </p>
                                                <Link
                                                    href="/employers-dashboard/culture-assessment"
                                                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                                >
                                                    Take Culture Assessment
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <CopyrightFooter />
                        </div>
                    </section>
                </div>
            </RoleGuard>
        );
    }

    const scores = employer.scores;
    const completedAt = new Date(employer.completedAt).toLocaleDateString();

    return (
        <RoleGuard allowedRoles={['employer']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardEmployerSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Culture Assessment Results" />
                        <MenuToggler />

                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="tabs-box">
                                        <div className="widget-title">
                                            <h4 className="dark:text-white">Your Company Culture Profile</h4>
                                        </div>
                                        <div className="widget-content dark:bg-gray-800">
                                            <div className="py-8 px-4 sm:px-6 lg:px-8">
                                                {/* Success Message */}
                                                <div className="max-w-4xl mx-auto mb-8">
                                                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                                                        <div className="flex items-start gap-3">
                                                            <svg className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                            </svg>
                                                            <div className="flex-1">
                                                                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                                                                    Culture Assessment Complete!
                                                                </h3>
                                                                <p className="text-sm text-green-800 dark:text-green-200">
                                                                    Completed on {completedAt}. Your culture profile is now being used to find the best candidate matches.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Culture Profile Overview */}
                                                <div className="max-w-4xl mx-auto mb-8">
                                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                        {/* Radar Chart */}
                                                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                Culture Profile Visualization
                                                            </h3>
                                                            <div className="h-80">
                                                                <QuadrantRadarChart
                                                                    candidateScores={{
                                                                        qIntrinsic: scores.qIntrinsic,
                                                                        qGrowth: scores.qGrowth,
                                                                        qStability: scores.qStability,
                                                                        qSwitching: scores.qSwitching,
                                                                    }}
                                                                    size={300}
                                                                />
                                                            </div>
                                                        </div>

                                                        {/* Quadrant Scores */}
                                                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                Culture Dimensions
                                                            </h3>
                                                            <div className="space-y-4">
                                                                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                                                    <div>
                                                                        <h4 className="font-semibold text-gray-900 dark:text-gray-100">🎯 Purpose & Meaning</h4>
                                                                        <p className="text-sm text-gray-600 dark:text-gray-400">How mission-driven is your company?</p>
                                                                    </div>
                                                                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                                                        {scores.qIntrinsic.toFixed(1)}/5
                                                                    </div>
                                                                </div>

                                                                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                                                    <div>
                                                                        <h4 className="font-semibold text-gray-900 dark:text-gray-100">📈 Growth & Development</h4>
                                                                        <p className="text-sm text-gray-600 dark:text-gray-400">Investment in employee advancement</p>
                                                                    </div>
                                                                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                                        {scores.qGrowth.toFixed(1)}/5
                                                                    </div>
                                                                </div>

                                                                <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                                                    <div>
                                                                        <h4 className="font-semibold text-gray-900 dark:text-gray-100">🛡️ Stability & Security</h4>
                                                                        <p className="text-sm text-gray-600 dark:text-gray-400">Predictable work environment</p>
                                                                    </div>
                                                                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                                                        {scores.qStability.toFixed(1)}/5
                                                                    </div>
                                                                </div>

                                                                <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                                                                    <div>
                                                                        <h4 className="font-semibold text-gray-900 dark:text-gray-100">🔄 Change & Innovation</h4>
                                                                        <p className="text-sm text-gray-600 dark:text-gray-400">Flexibility and adaptability</p>
                                                                    </div>
                                                                    <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                                                        {scores.qSwitching.toFixed(1)}/5
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* What This Means */}
                                                <div className="max-w-4xl mx-auto mb-8">
                                                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                            What This Means for Your Hiring
                                                        </h3>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                                                            <div>
                                                                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">✅ Great Matches Will Have:</h4>
                                                                <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                                                                    <li>• Similar values and work style preferences</li>
                                                                    <li>• Compatible motivation levels</li>
                                                                    <li>• Aligned expectations for growth and stability</li>
                                                                    <li>• Matching comfort with change and innovation</li>
                                                                </ul>
                                                            </div>
                                                            <div>
                                                                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">📊 How We Use This:</h4>
                                                                <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                                                                    <li>• Culture fit accounts for 45% of match scores</li>
                                                                    <li>• Candidates see how well they align with your culture</li>
                                                                    <li>• Higher culture fit = better retention rates</li>
                                                                    <li>• Attracts candidates who will thrive at your company</li>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="max-w-4xl mx-auto text-center">
                                                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                                        <Link
                                                            href="/employers-dashboard/dashboard"
                                                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                                        >
                                                            Back to Dashboard
                                                        </Link>
                                                        <Link
                                                            href="/employers-dashboard/post-jobs"
                                                            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                                        >
                                                            Post a Job
                                                        </Link>
                                                        <Link
                                                            href="/employers-dashboard/culture-assessment"
                                                            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                                        >
                                                            Retake Assessment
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
                    </div>
                </section>
            </div>
        </RoleGuard>
    );
};

export default CultureAssessmentResults;
