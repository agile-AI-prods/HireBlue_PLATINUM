"use client";
import { useState } from 'react';

export type JobPostingTier = 'quick' | 'standard' | 'premium';

interface TierOption {
    tier: JobPostingTier;
    title: string;
    subtitle: string;
    description: string;
    applicationTime: string;
    expectedApplications: string;
    features: string[];
    recommendedFor: string[];
    icon: string;
    price?: string;
}

interface TierSelectorProps {
    selected: JobPostingTier;
    onChange: (tier: JobPostingTier) => void;
    onNext?: () => void;
}

export function TierSelector({ selected, onChange, onNext }: TierSelectorProps) {
    const tierOptions: TierOption[] = [
        {
            tier: 'quick',
            title: 'Quick Post',
            subtitle: 'Fast & Simple',
            description: 'Perfect for urgent hiring needs and high-volume positions',
            applicationTime: '2-3 minutes',
            expectedApplications: 'High volume, quick interest signals',
            features: [
                'Basic job information',
                'Essential requirements only',
                'Quick candidate screening',
                'Fast application process',
                'Same-day responses'
            ],
            recommendedFor: [
                'Entry-level positions',
                'Urgent hiring needs',
                'High-volume recruitment',
                'Seasonal work',
                'Contract positions'
            ],
            icon: '⚡',
            price: 'Standard rate'
        },
        {
            tier: 'standard',
            title: 'Smart Post',
            subtitle: 'Balanced & Intelligent',
            description: 'Optimal balance of detail and efficiency with AI-powered matching',
            applicationTime: '8-12 minutes',
            expectedApplications: 'Quality applications with detailed fit analysis',
            features: [
                'Detailed job requirements',
                'Company culture insights',
                'Basic market intelligence',
                'Fit scoring and analysis',
                'Enhanced candidate profiles',
                'Interview coordination'
            ],
            recommendedFor: [
                'Professional positions',
                'Skilled trades',
                'Mid-level roles',
                'Full-time positions',
                'Long-term hires'
            ],
            icon: '🎯',
            price: 'Standard rate'
        },
        {
            tier: 'premium',
            title: 'Premium Post',
            subtitle: 'Comprehensive & Strategic',
            description: 'Full-service posting with maximum insights and candidate assessment',
            applicationTime: '15-20 minutes',
            expectedApplications: 'Comprehensive assessments with coaching and optimization',
            features: [
                'Complete market intelligence',
                'Competitor analysis',
                'Salary benchmarking',
                'Candidate pool preview',
                'Psychological fit assessment',
                'Application coaching',
                'Interview preparation',
                'Hiring process optimization'
            ],
            recommendedFor: [
                'Senior positions',
                'Specialized roles',
                'High-value hires',
                'Leadership positions',
                'Critical positions'
            ],
            icon: '👑',
            price: 'Premium rate (+25%)'
        }
    ];

    return (
        <div className="tier-selector">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Choose Your Job Posting Style
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Select the level of detail and candidate assessment that matches your hiring needs.
                    Your choice determines how candidates will apply to your position.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {tierOptions.map((option) => (
                    <div
                        key={option.tier}
                        onClick={() => onChange(option.tier)}
                        className={`tier-card relative cursor-pointer rounded-xl border-2 p-6 transition-all duration-200 hover:shadow-lg ${selected === option.tier
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg'
                                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                            }`}
                    >
                        {/* Selection Indicator */}
                        {selected === option.tier && (
                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                        )}

                        {/* Header */}
                        <div className="text-center mb-4">
                            <div className="text-3xl mb-2">{option.icon}</div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{option.title}</h3>
                            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{option.subtitle}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{option.price}</p>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 text-center">
                            {option.description}
                        </p>

                        {/* Application Info */}
                        <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <div className="text-center">
                                <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Candidate Application Time
                                </p>
                                <p className="text-sm font-bold text-gray-900 dark:text-white">
                                    {option.applicationTime}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {option.expectedApplications}
                                </p>
                            </div>
                        </div>

                        {/* Features */}
                        <div className="mb-4">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Features:</h4>
                            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                {option.features.slice(0, 4).map((feature, index) => (
                                    <li key={index} className="flex items-start">
                                        <span className="text-green-500 mr-2">•</span>
                                        {feature}
                                    </li>
                                ))}
                                {option.features.length > 4 && (
                                    <li className="text-blue-600 dark:text-blue-400 font-medium">
                                        +{option.features.length - 4} more features
                                    </li>
                                )}
                            </ul>
                        </div>

                        {/* Recommended For */}
                        <div>
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Best for:</h4>
                            <div className="flex flex-wrap gap-1">
                                {option.recommendedFor.slice(0, 3).map((item, index) => (
                                    <span
                                        key={index}
                                        className="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-600 text-xs text-gray-700 dark:text-gray-300 rounded"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Selection Summary */}
            {selected && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                        <div className="text-2xl mr-3">
                            {tierOptions.find(t => t.tier === selected)?.icon}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-medium text-blue-900 dark:text-blue-100">
                                You've selected: {tierOptions.find(t => t.tier === selected)?.title}
                            </h4>
                            <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                                Candidates will spend {tierOptions.find(t => t.tier === selected)?.applicationTime} applying to your position.
                                You'll receive {tierOptions.find(t => t.tier === selected)?.expectedApplications.toLowerCase()}.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Next Button */}
            {onNext && (
                <div className="text-center">
                    <button
                        onClick={onNext}
                        disabled={!selected}
                        className={`px-8 py-3 rounded-lg font-medium transition-all duration-200 ${selected
                                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        Continue with {tierOptions.find(t => t.tier === selected)?.title || 'Selected Tier'}
                    </button>
                </div>
            )}

            {/* Comparison Table Toggle */}
            <div className="mt-8 text-center">
                <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                    📊 View Detailed Comparison Table
                </button>
            </div>
        </div>
    );
}
