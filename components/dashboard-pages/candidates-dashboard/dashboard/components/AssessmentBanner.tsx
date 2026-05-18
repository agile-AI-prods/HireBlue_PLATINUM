'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function AssessmentBanner() {
    const { data: session } = useSession();
    const [candidate, setCandidate] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        fetchCandidateProfile();
        // Check if user has dismissed the banner in this session
        const isDismissed = sessionStorage.getItem('assessment-banner-dismissed');
        if (isDismissed) {
            setDismissed(true);
        }
    }, []);

    const fetchCandidateProfile = async () => {
        try {
            const res = await fetch('/api/candidates');
            if (res.ok) {
                const data = await res.json();
                setCandidate(data);
            }
        } catch (error) {
            console.error('Error fetching candidate profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDismiss = () => {
        setDismissed(true);
        sessionStorage.setItem('assessment-banner-dismissed', 'true');
    };

    // Check if assessment is completed (either flag is true OR we have quadrant scores)
    // Access the actual candidate data from the wrapper object
    const candidateData = candidate?.data || candidate;
    const hasQuadrantScores = candidateData?.qIntrinsic && candidateData?.qGrowth &&
        candidateData?.qStability && candidateData?.qSwitching;
    const isAssessmentCompleted = candidateData?.assessmentCompleted || hasQuadrantScores;

    // Remove debug logs for production

    // Don't show if loading, dismissed, or assessment already completed
    if (loading || dismissed || isAssessmentCompleted) {
        return null;
    }

    return (
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-6 mb-6 relative overflow-hidden">
            {/* Decorative background pattern */}
            <div className="absolute top-0 right-0 opacity-10">
                <svg className="w-64 h-64" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#FFFFFF" d="M45.7,-57.8C59.3,-48.9,71,-35.2,75.6,-19.3C80.2,-3.4,77.7,14.7,70.3,29.7C62.9,44.7,50.6,56.6,36.2,62.9C21.8,69.2,5.3,70,-10.7,68.5C-26.7,67,-42.2,63.2,-54.8,54.2C-67.4,45.2,-77.1,31,-80.5,15.5C-83.9,0,-81,-16.8,-72.9,-30.6C-64.8,-44.4,-51.5,-55.2,-37.3,-63.9C-23.1,-72.6,-8,-79.2,4.6,-85C17.2,-90.8,32.1,-66.7,45.7,-57.8Z" transform="translate(100 100)" />
                </svg>
            </div>

            {/* Close button */}
            <button
                onClick={handleDismiss}
                className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
                aria-label="Dismiss"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>

            <div className="relative z-10">
                <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2">
                            🎯 Unlock Your Perfect Job Matches!
                        </h3>
                        <p className="text-white text-opacity-90 mb-4 max-w-2xl">
                            Take our 5-minute Career Fit Assessment to see personalized match scores for every job.
                            We'll analyze your work motivation, preferences, and values to find opportunities where you'll truly thrive.
                        </p>

                        {/* Benefits */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                            <div className="flex items-start gap-2">
                                <svg className="w-5 h-5 text-white flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-sm text-white">See 0-100% match scores</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <svg className="w-5 h-5 text-white flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-sm text-white">Find cultural fit</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <svg className="w-5 h-5 text-white flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-sm text-white">Apply with confidence</span>
                            </div>
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/candidates-dashboard/assessment"
                                className="inline-flex items-center px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors shadow-md"
                            >
                                Start Assessment
                                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </Link>
                            <button
                                onClick={handleDismiss}
                                className="px-6 py-3 text-white border-2 border-white border-opacity-50 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors font-medium"
                            >
                                Maybe Later
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

