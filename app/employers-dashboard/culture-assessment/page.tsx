'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import RoleGuard from '@/components/common/RoleGuard';
import AssessmentWizard from '@/components/assessment/AssessmentWizard';
import MobileMenu from '@/components/header/MobileMenu';
import DashboardEmployerSidebar from '@/components/header/DashboardEmployerSidebar';
import BreadCrumb from '@/components/dashboard-pages/BreadCrumb';
import MenuToggler from '@/components/dashboard-pages/MenuToggler';
import CopyrightFooter from '@/components/dashboard-pages/CopyrightFooter';

export default function CultureAssessmentPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [employer, setEmployer] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [context, setContext] = useState<string | null>(null);
    const [nextRoute, setNextRoute] = useState<string | null>(null);

    useEffect(() => {
        // Get URL parameters for context
        const urlParams = new URLSearchParams(window.location.search);
        const contextParam = urlParams.get('context');
        const nextParam = urlParams.get('next');

        setContext(contextParam);
        setNextRoute(nextParam);

        if (status === 'unauthenticated') {
            router.push('/login');
        } else if (status === 'authenticated') {
            fetchEmployerProfile();
        }
    }, [status]);

    const fetchEmployerProfile = async () => {
        try {
            const res = await fetch('/api/employers');
            if (res.ok) {
                const dataRes = await res.json();
                const data = dataRes.data;
                setEmployer(data);

                // If already completed, redirect based on context
                if (data.cultureAssessmentCompleted) {
                    if (context === 'job-posting' && nextRoute === 'wizard') {
                        router.push('/employers-dashboard/post-job/wizard');
                    } else {
                        router.push('/employers-dashboard/culture-assessment/results');
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching employer profile:', error);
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
                            <BreadCrumb title="Culture Assessment" />
                            <MenuToggler />
                            <div className="flex items-center justify-center min-h-screen">
                                <div className="text-center">
                                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
                                </div>
                            </div>
                            <CopyrightFooter />
                        </div>
                    </section>
                </div>
            </RoleGuard>
        );
    }

    return (
        <RoleGuard allowedRoles={['employer']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardEmployerSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Company Culture Assessment" />
                        <MenuToggler />

                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="tabs-box">
                                        <div className="widget-title">
                                            <h4 className="dark:text-white">Company Culture Assessment</h4>
                                        </div>
                                        <div className="widget-content dark:bg-gray-800">
                                            <div className="py-8 px-4 sm:px-6 lg:px-8">
                                                {/* Header */}
                                                <div className="max-w-3xl mx-auto mb-8">
                                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                                                        {context === 'job-posting' ? 'Complete Culture Assessment First' : 'Company Culture Assessment'}
                                                    </h1>
                                                    <p className="text-lg text-gray-600 dark:text-gray-300">
                                                        {context === 'job-posting'
                                                            ? 'To create better job postings with ideal candidate profiles, we need to understand your company culture first.'
                                                            : 'Define your company culture to find candidates who will thrive in your environment.'
                                                        }
                                                    </p>
                                                    <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                                        <div className="flex items-start gap-3">
                                                            <svg
                                                                className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
                                                                fill="currentColor"
                                                                viewBox="0 0 20 20"
                                                            >
                                                                <path
                                                                    fillRule="evenodd"
                                                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                                                    clipRule="evenodd"
                                                                />
                                                            </svg>
                                                            <div className="flex-1">
                                                                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                                                                    {context === 'job-posting' ? 'Why do this before posting jobs?' : 'Why complete this assessment?'}
                                                                </h3>
                                                                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                                                                    {context === 'job-posting' ? (
                                                                        <>
                                                                            <li>• Define ideal candidate profiles for each job</li>
                                                                            <li>• Attract candidates who fit your work environment</li>
                                                                            <li>• Reduce hiring mistakes and improve retention</li>
                                                                            <li>• Takes 5-7 minutes, then continue to job wizard</li>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <li>• Define your company's work environment and values</li>
                                                                            <li>• Attract candidates who align with your culture</li>
                                                                            <li>• Improve hiring success and employee retention</li>
                                                                            <li>• Takes about 5-7 minutes to complete</li>
                                                                        </>
                                                                    )}
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Assessment Wizard */}
                                                <AssessmentWizard trade="" userType="employer" />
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
}