"use client";
import dynamic from 'next/dynamic';
import RoleGuard from '@/components/common/RoleGuard';

// Dynamically import the core profile wizard to ensure it's client-side only
const CoreProfileWizard = dynamic(
    () => import('@/components/employers-dashboard/onboarding/CoreProfileWizard'),
    {
        ssr: false,
        loading: () => (
            <div className="text-center py-5">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                    <span className="sr-only">Loading onboarding wizard...</span>
                </div>
                <p className="mt-3 text-gray-600 dark:text-gray-300">Preparing your onboarding experience...</p>
            </div>
        )
    }
);

export default function EmployerOnboardingPage() {
    return (
        <RoleGuard allowedRoles={['employer']}>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10">
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            Welcome to HireBlue
                        </h1>
                        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                            Lightning-fast setup to get you started. You'll be active in just 3 steps!
                        </p>
                        <div className="mt-4 inline-flex items-center px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Streamlined onboarding - just the essentials
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8 lg:p-12">
                        <CoreProfileWizard key="core-profile-wizard" />
                    </div>
                </div>
            </div>
        </RoleGuard>
    );
}
