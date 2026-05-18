'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import MobileMenu from "../../../header/MobileMenu";
import DashboardCandidatesSidebar from "../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import CopyrightFooter from "../../CopyrightFooter";
import AssessmentWizard from '@/components/assessment/AssessmentWizard';

const CandidateAssessment = () => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [candidate, setCandidate] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        } else if (status === 'authenticated') {
            fetchCandidateProfile();
        }
    }, [status]);

    const fetchCandidateProfile = async () => {
        try {
            const res = await fetch('/api/candidates');
            if (res.ok) {
                const dataRes = await res.json();
                const data = dataRes.data;
                setCandidate(data);

                // If already completed, redirect to results
                if (data.assessmentCompleted) {
                    router.push('/candidates-dashboard/assessment/results');
                }
            }
        } catch (error) {
            console.error('Error fetching candidate profile:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || status === 'loading') {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardCandidatesSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Career Assessment" />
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
        );
    }

    const trade = candidate?.licenseType || 'Electrician'; // Default to Electrician if not set

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
            <DashboardCandidatesSidebar />
            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Career Fit Assessment" />
                    <MenuToggler />

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="tabs-box">
                                    <div className="widget-title">
                                        <h4 className="dark:text-white">Career Fit Assessment</h4>
                                    </div>
                                    <div className="widget-content dark:bg-gray-800">
                                        <div className="py-8 px-4 sm:px-6 lg:px-8">
                                            {/* Header */}
                                            <div className="max-w-3xl mx-auto mb-8">
                                                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                                                    Career Fit Assessment
                                                </h1>
                                                <p className="text-lg text-gray-600 dark:text-gray-300">
                                                    Help us understand your work preferences and motivations to find your perfect match.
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
                                                                Why take this assessment?
                                                            </h3>
                                                            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                                                                <li>• Get matched with jobs that align with your values and work style</li>
                                                                <li>• See personalized compatibility scores for every job</li>
                                                                <li>• Understand what makes you a great fit for each opportunity</li>
                                                                <li>• Takes about 5-7 minutes to complete</li>
                                                            </ul>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Assessment Wizard */}
                                            <AssessmentWizard trade={trade} userType="candidate" />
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
    );
};

export default CandidateAssessment;
