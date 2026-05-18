"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface QuickApplicationFlowProps {
    job: any;
}

interface QuickApplicationData {
    availability: string;
    additionalInfo: string;
    urgentNeed: boolean;
}

export function QuickApplicationFlow({ job }: QuickApplicationFlowProps) {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [applicationData, setApplicationData] = useState<QuickApplicationData>({
        availability: '',
        additionalInfo: '',
        urgentNeed: false
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    const steps = [
        { number: 1, title: 'Express Interest', description: 'Quick availability check' },
        { number: 2, title: 'Submit', description: 'Send your interest' }
    ];

    const validateStep = (step: number): boolean => {
        const newErrors: string[] = [];

        switch (step) {
            case 1:
                if (!applicationData.availability) {
                    newErrors.push('Please indicate your availability');
                }
                break;
            case 2:
                // Review step is always valid if we got here
                break;
        }

        setErrors(newErrors);
        return newErrors.length === 0;
    };

    const handleNext = () => {
        if (validateStep(currentStep) && currentStep < steps.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleSubmit = async () => {
        if (!validateStep(currentStep)) return;

        setIsSubmitting(true);
        try {
            const response = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jobId: job.id,
                    applicationType: 'quick',
                    ...applicationData
                })
            });

            if (response.ok) {
                router.push(`/candidates-dashboard/applied-jobs?applied=${job.id}`);
            } else {
                throw new Error('Failed to submit application');
            }
        } catch (error) {
            setErrors(['Failed to submit application. Please try again.']);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderProgressBar = () => (
        <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        ⚡ Quick Apply
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Express your interest in 2 quick steps
                    </p>
                </div>
                <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                    ⏱️ ~2 minutes
                </span>
            </div>

            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
                <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(currentStep / steps.length) * 100}%` }}
                ></div>
            </div>

            <div className="flex justify-between">
                {steps.map((step, index) => (
                    <div key={step.number} className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep > index + 1 ? 'bg-green-500 text-white' :
                                currentStep === index + 1 ? 'bg-green-600 text-white' :
                                    'bg-gray-200 dark:bg-gray-700 text-gray-500'
                            }`}>
                            {currentStep > index + 1 ? '✓' : index + 1}
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">
                            {step.title}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderErrors = () => {
        if (errors.length === 0) return null;

        return (
            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                <ul className="list-disc list-inside text-red-600 dark:text-red-400">
                    {errors.map((error, index) => (
                        <li key={index}>{error}</li>
                    ))}
                </ul>
            </div>
        );
    };

    const renderStep1 = () => (
        <div>
            <h4 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Express Your Interest
            </h4>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Let the employer know you're interested and when you can start.
            </p>

            <div className="space-y-6">
                {/* Availability */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        When can you start? *
                    </label>
                    <div className="space-y-2">
                        {[
                            'Immediately',
                            'Within 1 week',
                            'Within 2 weeks',
                            'Within 1 month',
                            'Other (specify below)'
                        ].map((option) => (
                            <label key={option} className="flex items-center">
                                <input
                                    type="radio"
                                    name="availability"
                                    value={option}
                                    checked={applicationData.availability === option}
                                    onChange={(e) => setApplicationData(prev => ({ ...prev, availability: e.target.value }))}
                                    className="mr-3"
                                />
                                <span className="text-gray-700 dark:text-gray-300">{option}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Urgent Need Toggle */}
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg">
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            checked={applicationData.urgentNeed}
                            onChange={(e) => setApplicationData(prev => ({ ...prev, urgentNeed: e.target.checked }))}
                            className="mr-3"
                        />
                        <div>
                            <span className="font-medium text-yellow-900 dark:text-yellow-100">
                                I'm looking for work urgently
                            </span>
                            <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                This helps employers prioritize your application
                            </p>
                        </div>
                    </label>
                </div>

                {/* Additional Info */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Anything else you'd like to mention? (Optional)
                    </label>
                    <textarea
                        value={applicationData.additionalInfo}
                        onChange={(e) => setApplicationData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
                        placeholder="e.g., I have my own tools, available for overtime, etc."
                    />
                </div>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div>
            <h4 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Ready to Submit!
            </h4>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Review your quick application and submit your interest.
            </p>

            {/* Application Summary */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
                <h5 className="font-medium text-gray-900 dark:text-white mb-3">Your Application Summary:</h5>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Position:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{job.title}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Company:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{job.employer?.companyName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Availability:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{applicationData.availability}</span>
                    </div>
                    {applicationData.urgentNeed && (
                        <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-400">Priority:</span>
                            <span className="font-medium text-yellow-600 dark:text-yellow-400">🔥 Urgent need</span>
                        </div>
                    )}
                    {applicationData.additionalInfo && (
                        <div>
                            <span className="text-gray-600 dark:text-gray-400">Additional info:</span>
                            <p className="font-medium text-gray-900 dark:text-white mt-1">{applicationData.additionalInfo}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* What happens next */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
                <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-2">🎯 What happens next?</h5>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• Your interest will be sent to the employer immediately</li>
                    <li>• They'll see your basic profile and availability</li>
                    <li>• If interested, they'll contact you for next steps</li>
                    <li>• You'll get notifications about any updates</li>
                </ul>
            </div>
        </div>
    );

    return (
        <div className="quick-application-flow max-w-2xl mx-auto">
            {renderProgressBar()}

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                {renderErrors()}

                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={handleBack}
                        disabled={currentStep === 1}
                        className={`px-6 py-2 rounded-md font-medium ${currentStep === 1
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        Previous
                    </button>

                    {currentStep < steps.length ? (
                        <button
                            onClick={handleNext}
                            disabled={!validateStep(currentStep)}
                            className={`px-6 py-2 rounded-md font-medium ${!validateStep(currentStep)
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-green-600 text-white hover:bg-green-700'
                                }`}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting || !validateStep(currentStep)}
                            className={`px-6 py-2 rounded-md font-medium ${isSubmitting || !validateStep(currentStep)
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-green-600 text-white hover:bg-green-700'
                                }`}
                        >
                            {isSubmitting ? 'Submitting...' : '⚡ Submit Quick Application'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
