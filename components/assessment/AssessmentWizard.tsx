'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AssessmentQuestion } from '@/lib/assessmentQuestions';

interface AssessmentWizardProps {
    trade: string;
    userType?: 'candidate' | 'employer';
}

export default function AssessmentWizard({ trade, userType = 'candidate' }: AssessmentWizardProps) {
    const router = useRouter();
    const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [responses, setResponses] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchQuestions();
    }, [trade, userType]);

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                userType,
                ...(userType === 'candidate' && { trade }),
            });

            const res = await fetch(`/api/assessment/questions?${params}`);
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to load questions');
            }

            setQuestions(data.questions);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (questionId: string, answer: string) => {
        setResponses(prev => ({
            ...prev,
            [questionId]: answer,
        }));
    };

    const handleNext = () => {
        if (currentStep < questions.length - 1) {
            setCurrentStep(prev => prev + 1);
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleSubmit = async () => {
        try {
            setSubmitting(true);
            setError('');

            const endpoint = userType === 'employer'
                ? '/api/assessment/employer/submit'
                : '/api/assessment/submit';

            // Format responses to match API expectations (questionId: answer text)
            const formattedResponses: Record<string, string> = {};
            for (const [questionId, value] of Object.entries(responses)) {
                const question = questions.find(q => q.id === questionId);
                const option = question?.options?.find(o => o.value === value);
                if (option) {
                    formattedResponses[questionId] = option.label; // Send the label, not the value
                }
            }

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    answers: formattedResponses,
                    trade: userType === 'candidate' ? trade : undefined,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to submit assessment');
            }

            // Trigger batch matching for candidate
            if (userType === 'candidate') {
                // Get candidate ID from profile
                const profileRes = await fetch('/api/candidates');
                if (profileRes.ok) {
                    const profileData = await profileRes.json();
                    if (profileData.id) {
                        await fetch('/api/matching/batch', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                candidateId: profileData.id,
                                mode: 'candidate',
                            }),
                        });
                    }
                }
            }

            // Small delay to ensure database is updated before redirect
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Redirect to success page or dashboard
            if (userType === 'candidate') {
                router.push('/candidates-dashboard/assessment/results?success=true');
            } else {
                // Check if we're in job-posting context
                const urlParams = new URLSearchParams(window.location.search);
                const context = urlParams.get('context');
                const nextRoute = urlParams.get('next');

                if (context === 'job-posting' && nextRoute === 'wizard') {
                    // Redirect to job wizard after successful culture assessment
                    router.push('/employers-dashboard/post-job/wizard?from=culture-assessment');
                } else {
                    router.push('/employers-dashboard/culture-assessment/results?success=true');
                }
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading assessment...</p>
                </div>
            </div>
        );
    }

    if (error && questions.length === 0) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
                <h3 className="text-red-800 dark:text-red-200 font-semibold mb-2">Error Loading Assessment</h3>
                <p className="text-red-600 dark:text-red-400">{error}</p>
                <button
                    onClick={fetchQuestions}
                    className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
                <p className="text-yellow-800 dark:text-yellow-200">No questions available for this assessment.</p>
            </div>
        );
    }

    const currentQuestion = questions[currentStep];
    const progress = ((currentStep + 1) / questions.length) * 100;
    const isAnswered = currentQuestion && responses[currentQuestion.id];
    const isLastQuestion = currentStep === questions.length - 1;

    return (
        <div className="max-w-3xl mx-auto">
            {/* Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <span>Question {currentStep + 1} of {questions.length}</span>
                    <span>{Math.round(progress)}% Complete</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                        className="bg-blue-600 dark:bg-blue-500 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-6">
                <div className="mb-6">
                    <span className="inline-block px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium mb-4">
                        {currentQuestion.quadrant}
                    </span>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                        {currentQuestion.question}
                    </h2>
                </div>

                {/* Answer Options */}
                <div className="space-y-3">
                    {currentQuestion.options?.map((option) => (
                        <label
                            key={option.value}
                            className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${responses[currentQuestion.id] === option.value
                                ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-500'
                                : 'border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                                }`}
                        >
                            <input
                                type="radio"
                                name={currentQuestion.id}
                                value={option.value}
                                checked={responses[currentQuestion.id] === option.value}
                                onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                                className="w-5 h-5 text-blue-600"
                            />
                            <span className="ml-4 text-gray-900 dark:text-gray-100 font-medium">{option.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <p className="text-red-600 dark:text-red-400">{error}</p>
                </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center">
                <button
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                    className={`px-6 py-3 rounded-lg font-medium ${currentStep === 0
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
                        }`}
                >
                    Previous
                </button>

                <div className="flex gap-3">
                    {!isLastQuestion ? (
                        <button
                            onClick={handleNext}
                            disabled={!isAnswered}
                            className={`px-8 py-3 rounded-lg font-medium ${isAnswered
                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                                }`}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={!isAnswered || submitting}
                            className={`px-8 py-3 rounded-lg font-medium ${isAnswered && !submitting
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                                }`}
                        >
                            {submitting ? (
                                <span className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Submitting...
                                </span>
                            ) : (
                                'Complete Assessment'
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* Help Text */}
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
                Your responses help us find the best matches for you based on motivation and cultural fit.
            </p>
        </div>
    );
}

