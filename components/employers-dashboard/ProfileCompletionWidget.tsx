"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface ProfileSection {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    optional: boolean;
    route: string;
    icon: string;
    value?: string;
}

interface ProfileCompletionData {
    coreProfileComplete: boolean;
    overallCompletion: number;
    sections: ProfileSection[];
    recommendedNextSteps: string[];
}

export function ProfileCompletionWidget() {
    const [completionData, setCompletionData] = useState<ProfileCompletionData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        fetchCompletionData();
    }, []);

    const fetchCompletionData = async () => {
        try {
            const response = await fetch('/api/employers/profile-completion', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setCompletionData(data);
            }
        } catch (error) {
            console.error('Error fetching profile completion:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getCompletionColor = (percentage: number) => {
        if (percentage >= 80) return 'text-green-600 dark:text-green-400';
        if (percentage >= 60) return 'text-blue-600 dark:text-blue-400';
        if (percentage >= 40) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-red-600 dark:text-red-400';
    };

    const getCompletionBgColor = (percentage: number) => {
        if (percentage >= 80) return 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800';
        if (percentage >= 60) return 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800';
        if (percentage >= 40) return 'from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800';
        return 'from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border-red-200 dark:border-red-800';
    };

    if (isLoading) {
        return (
            <div className="profile-completion-widget bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
                <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                </div>
            </div>
        );
    }

    if (!completionData) return null;

    const requiredSections = completionData.sections.filter(s => !s.optional);
    const optionalSections = completionData.sections.filter(s => s.optional);
    const requiredCompletion = (requiredSections.filter(s => s.completed).length / requiredSections.length) * 100;

    return (
        <div className={`profile-completion-widget bg-gradient-to-r ${getCompletionBgColor(completionData.overallCompletion)} rounded-lg border p-4 mb-4`}>
            {/* Header */}
            <div className="flex justify-between items-center mb-3">
                <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                        {completionData.coreProfileComplete ? '🎯 Optimize Your Profile' : '🚀 Complete Your Setup'}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {completionData.coreProfileComplete
                            ? 'Add optional details to attract better candidates'
                            : 'Finish setup to start posting jobs'
                        }
                    </p>
                </div>
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                    {expanded ? '▼' : '▶'}
                </button>
            </div>

            {/* Progress Bar */}
            <div className="mb-3">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
                    <span className={`text-sm font-bold ${getCompletionColor(completionData.overallCompletion)}`}>
                        {Math.round(completionData.overallCompletion)}%
                    </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                        className={`h-2 rounded-full transition-all duration-300 ${completionData.overallCompletion >= 80 ? 'bg-green-600' :
                                completionData.overallCompletion >= 60 ? 'bg-blue-600' :
                                    completionData.overallCompletion >= 40 ? 'bg-yellow-600' :
                                        'bg-red-600'
                            }`}
                        style={{ width: `${completionData.overallCompletion}%` }}
                    ></div>
                </div>
            </div>

            {/* Expanded View */}
            {expanded && (
                <div className="space-y-4">
                    {/* Required Sections */}
                    {requiredSections.length > 0 && (
                        <div>
                            <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Essential ({Math.round(requiredCompletion)}% complete)</h5>
                            <div className="space-y-2">
                                {requiredSections.map((section) => (
                                    <div key={section.id} className="flex justify-between items-center p-2 bg-white/50 dark:bg-gray-800/50 rounded">
                                        <div className="flex items-center">
                                            <span className="text-lg mr-2">{section.icon}</span>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{section.title}</p>
                                                <p className="text-xs text-gray-600 dark:text-gray-400">{section.description}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            {section.completed ? (
                                                <span className="text-green-600 dark:text-green-400 font-bold">✓</span>
                                            ) : (
                                                <Link
                                                    href={section.route}
                                                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                                                >
                                                    Complete
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Optional Sections */}
                    {optionalSections.length > 0 && completionData.coreProfileComplete && (
                        <div>
                            <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Boost Your Profile</h5>
                            <div className="space-y-2">
                                {optionalSections.slice(0, 3).map((section) => (
                                    <div key={section.id} className="flex justify-between items-center p-2 bg-white/50 dark:bg-gray-800/50 rounded">
                                        <div className="flex items-center">
                                            <span className="text-lg mr-2">{section.icon}</span>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{section.title}</p>
                                                <p className="text-xs text-gray-600 dark:text-gray-400">{section.description}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            {section.completed ? (
                                                <span className="text-green-600 dark:text-green-400 font-bold">✓</span>
                                            ) : (
                                                <Link
                                                    href={section.route}
                                                    className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                                                >
                                                    Add
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recommendations */}
                    {completionData.recommendedNextSteps.length > 0 && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded border border-blue-200 dark:border-blue-800">
                            <h5 className="font-medium text-blue-900 dark:text-blue-300 mb-2">💡 Recommended Next Steps</h5>
                            <ul className="space-y-1">
                                {completionData.recommendedNextSteps.map((step, index) => (
                                    <li key={index} className="text-sm text-blue-800 dark:text-blue-200 flex items-start">
                                        <span className="text-blue-600 dark:text-blue-400 mr-2">•</span>
                                        {step}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {/* Quick Actions */}
            {!expanded && (
                <div className="flex space-x-2">
                    {!completionData.coreProfileComplete ? (
                        <Link
                            href="/employers-dashboard/onboarding"
                            className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                        >
                            Complete Setup
                        </Link>
                    ) : (
                        <Link
                            href="/employers-dashboard/post-job/wizard"
                            className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                        >
                            Post Your First Job
                        </Link>
                    )}
                    <button
                        onClick={() => setExpanded(true)}
                        className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
                    >
                        View Details
                    </button>
                </div>
            )}
        </div>
    );
}
