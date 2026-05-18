"use client";
import { useMemo } from 'react';
import { QuickApplicationFlow } from './QuickApplicationFlow';
import { SmartApplicationFlow } from './SmartApplicationFlow';
import { ApplicationWizard } from './ApplicationWizard'; // Comprehensive flow (existing)
import { JobPostingTier } from '../employers-dashboard/TierSelector';

interface DynamicApplicationRouterProps {
    job: any;
}

export function DynamicApplicationRouter({ job }: DynamicApplicationRouterProps) {
    const applicationComponent = useMemo(() => {
        // Determine application flow based on job posting tier
        const postingTier = job.postingTier || 'standard'; // Default to standard if not specified

        switch (postingTier) {
            case 'quick':
                return <QuickApplicationFlow job={job} />;
            case 'standard':
                return <SmartApplicationFlow job={job} />;
            case 'premium':
                return <ApplicationWizard job={job} />; // Use existing comprehensive flow
            default:
                return <SmartApplicationFlow job={job} />; // Default to smart flow
        }
    }, [job.postingTier, job.id]);

    const getApplicationTypeInfo = () => {
        const postingTier = job.postingTier || 'standard';

        const tierInfo = {
            quick: {
                title: 'Quick Apply',
                description: 'Express your interest quickly',
                estimatedTime: '2-3 minutes',
                icon: '⚡',
                color: 'green'
            },
            standard: {
                title: 'Smart Apply',
                description: 'Optimized application with insights',
                estimatedTime: '8-12 minutes',
                icon: '🎯',
                color: 'blue'
            },
            premium: {
                title: 'Comprehensive Apply',
                description: 'Full application with coaching',
                estimatedTime: '15-20 minutes',
                icon: '👑',
                color: 'purple'
            }
        };

        return tierInfo[postingTier as keyof typeof tierInfo] || tierInfo.standard;
    };

    const applicationInfo = getApplicationTypeInfo();

    return (
        <div className="dynamic-application-router">
            {/* Application Type Header */}
            <div className="application-type-header mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <span className="text-2xl mr-3">{applicationInfo.icon}</span>
                        <div>
                            <h3 className={`text-lg font-semibold text-${applicationInfo.color}-600 dark:text-${applicationInfo.color}-400`}>
                                {applicationInfo.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {applicationInfo.description}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className={`inline-block px-3 py-1 bg-${applicationInfo.color}-100 dark:bg-${applicationInfo.color}-900/30 text-${applicationInfo.color}-800 dark:text-${applicationInfo.color}-200 text-sm rounded-full font-medium`}>
                            ⏱️ {applicationInfo.estimatedTime}
                        </span>
                    </div>
                </div>

                {/* Employer Investment Indicator */}
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        This employer used <strong>{job.postingTier || 'standard'} posting</strong> -
                        they've invested {getEmployerEffortDescription()} in this job posting.
                    </p>
                </div>
            </div>

            {/* Dynamic Application Component */}
            {applicationComponent}
        </div>
    );

    function getEmployerEffortDescription() {
        const postingTier = job.postingTier || 'standard';

        switch (postingTier) {
            case 'quick':
                return 'minimal time for fast hiring';
            case 'standard':
                return 'moderate effort with market insights';
            case 'premium':
                return 'significant effort with comprehensive analysis';
            default:
                return 'standard effort';
        }
    }
}

// Alternative Application Choice Component (for job detail pages)
export function ApplicationChoicePanel({ job }: { job: any }) {
    const postingTier = job.postingTier || 'standard';

    // If job was posted with quick/standard tier, only show the matching application type
    if (postingTier === 'quick') {
        return (
            <div className="application-choice-panel">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <span className="text-2xl mr-3">⚡</span>
                            <div>
                                <h4 className="font-semibold text-green-900 dark:text-green-100">Quick Apply</h4>
                                <p className="text-sm text-green-700 dark:text-green-300">
                                    Express interest in 2-3 minutes
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => window.location.href = `/jobs/${job.id}/apply/wizard`}
                            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 font-medium"
                        >
                            Apply Now
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // For standard/premium jobs, show only the application method chosen by the employer
    if (postingTier === 'standard') {
        return (
            <div className="application-choice-panel">
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <span className="text-2xl mr-3">🎯</span>
                            <div>
                                <h4 className="font-semibold text-blue-900 dark:text-blue-100">Smart Apply</h4>
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                    AI insights & optimization • 8-12 minutes
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => {
                                console.log('job', job.postingTier)
                                window.location.href = `/jobs/${job.id}/apply/wizard`
                            }}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
                        >
                            Smart Apply
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // For premium jobs
    if (postingTier === 'premium') {
        return (
            <div className="application-choice-panel">
                <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <span className="text-2xl mr-3">👑</span>
                            <div>
                                <h4 className="font-semibold text-purple-900 dark:text-purple-100">Comprehensive Apply</h4>
                                <p className="text-sm text-purple-700 dark:text-purple-300">
                                    Full coaching & optimization • 15-20 minutes
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => window.location.href = `/jobs/${job.id}/apply/wizard`}
                            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 font-medium"
                        >
                            Comprehensive Apply
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Default fallback
    return (
        <div className="application-choice-panel">
            <div className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <span className="text-2xl mr-3">📝</span>
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100">Apply for this job</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Submit your application
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => window.location.href = `/jobs/${job.id}/apply/wizard`}
                        className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 font-medium"
                    >
                        Apply Now
                    </button>
                </div>
            </div>
        </div>
    );
}
