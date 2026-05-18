'use client';

import { useState } from 'react';
import SoftSkillsSelection from '@/components/common/SoftSkillsSelection';

interface SoftSkillsStepProps {
    data: {
        softSkills: string[];
    };
    onChange: (field: string, value: any) => void;
    onNext: () => void;
    onPrevious: () => void;
}

export default function SoftSkillsStep({ data, onChange, onNext, onPrevious }: SoftSkillsStepProps) {
    const [validationError, setValidationError] = useState('');

    const handleSkillsChange = (skills: string[]) => {
        onChange('softSkills', skills);
        setValidationError('');
    };

    const handleNext = () => {
        if (data.softSkills.length === 0) {
            setValidationError('Please select at least one soft skill to continue.');
            return;
        }
        onNext();
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                {/* Step Header */}
                <div className="mb-6">
                    <div className="flex items-center mb-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full text-sm font-semibold mr-3">
                            4
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Soft Skills & Work Style
                        </h2>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">
                        Help employers understand your work style by selecting your top soft skills.
                        These will be used to match you with jobs that value your strengths.
                    </p>
                </div>

                {/* Soft Skills Selection */}
                <SoftSkillsSelection
                    selectedSkills={data.softSkills || []}
                    onSkillsChange={handleSkillsChange}
                    maxSkills={5}
                    required={true}
                    showCategories={true}
                />

                {/* Validation Error */}
                {validationError && (
                    <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                        <p className="text-sm text-red-600 dark:text-red-400">{validationError}</p>
                    </div>
                )}

                {/* Tips Section */}
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                    <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                        💡 Tips for Selecting Soft Skills
                    </h4>
                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                        <li>• Choose skills that you genuinely possess and can demonstrate</li>
                        <li>• Consider what previous employers or colleagues have praised you for</li>
                        <li>• Think about your trade - safety skills are crucial for all trades</li>
                        <li>• Balance interpersonal and technical soft skills</li>
                        <li>• These will appear on your professional one-pager and in match results</li>
                    </ul>
                </div>

                {/* Navigation */}
                <div className="flex justify-between pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={onPrevious}
                        className="px-6 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white 
                       border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 
                       transition-colors"
                    >
                        ← Previous
                    </button>

                    <div className="flex items-center space-x-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            Step 4 of 6
                        </div>
                        <button
                            onClick={handleNext}
                            disabled={data.softSkills?.length === 0}
                            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 
                         disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            Continue →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
