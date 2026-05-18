'use client';

import { useState } from 'react';

/**
 * Job Quadrant Requirements Component
 * 
 * Define the ideal candidate profile for a job using the Quadrant System.
 * This is used by the matching algorithm to find candidates who will thrive in the role.
 */

interface JobQuadrantRequirementsProps {
    data: {
        qIntrinsic?: number;
        qGrowth?: number;
        qStability?: number;
        qSwitching?: number;
    };
    onChange: (field: string, value: any) => void;
}

interface QuadrantDefinition {
    key: 'qIntrinsic' | 'qGrowth' | 'qStability' | 'qSwitching';
    label: string;
    description: string;
    lowLabel: string;
    highLabel: string;
    examples: {
        low: string;
        high: string;
    };
}

const QUADRANT_DEFINITIONS: QuadrantDefinition[] = [
    {
        key: 'qIntrinsic',
        label: 'Intrinsic Motivation',
        description: 'How important is purpose and meaning to the ideal candidate?',
        lowLabel: 'Practical Focus',
        highLabel: 'Purpose-Driven',
        examples: {
            low: 'Good for: Routine tasks, transactional work, focus on execution',
            high: 'Good for: Mission-critical roles, customer-facing, team leadership'
        }
    },
    {
        key: 'qGrowth',
        label: 'Growth Orientation',
        description: 'Does this role offer advancement and learning opportunities?',
        lowLabel: 'Stable Role',
        highLabel: 'Growth Track',
        examples: {
            low: 'Good for: Specialized expertise, consistent responsibilities',
            high: 'Good for: Developing talent, cross-training, promotion paths'
        }
    },
    {
        key: 'qStability',
        label: 'Stability Preference',
        description: 'How predictable and structured is this role?',
        lowLabel: 'Dynamic/Variable',
        highLabel: 'Predictable/Structured',
        examples: {
            low: 'Good for: Project-based, varied assignments, problem-solving',
            high: 'Good for: Routine operations, consistent schedules, clear procedures'
        }
    },
    {
        key: 'qSwitching',
        label: 'Adaptability Required',
        description: 'How much change and flexibility does this role require?',
        lowLabel: 'Consistent Methods',
        highLabel: 'Highly Adaptive',
        examples: {
            low: 'Good for: Specialized work, established processes, routine tasks',
            high: 'Good for: Multi-role, troubleshooting, rapid learning, innovation'
        }
    }
];

export default function JobQuadrantRequirements({ data, onChange }: JobQuadrantRequirementsProps) {
    const [showHelp, setShowHelp] = useState<string | null>(null);

    const handleSliderChange = (key: string, value: number) => {
        onChange(key, value);
    };

    const getScoreColor = (score: number | undefined) => {
        if (!score) return 'bg-gray-200 dark:bg-gray-700';
        if (score <= 2) return 'bg-red-500';
        if (score <= 3.5) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const getScoreLabel = (score: number | undefined) => {
        if (!score) return 'Not Set';
        if (score <= 1.5) return 'Very Low';
        if (score <= 2.5) return 'Low';
        if (score <= 3.5) return 'Moderate';
        if (score <= 4.5) return 'High';
        return 'Very High';
    };

    return (
        <div className="space-y-8">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 mb-6">
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    What is this?
                </h4>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                    Define the <strong>ideal candidate profile</strong> for this role. Our AI matching algorithm
                    uses these preferences (along with skills, location, and salary) to find candidates who will
                    thrive in this position. This improves match quality by <strong>45%</strong>.
                </p>
            </div>

            {QUADRANT_DEFINITIONS.map((quadrant) => {
                const currentValue = data[quadrant.key] || 3;

                return (
                    <div key={quadrant.key} className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                                <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                                    {quadrant.label}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                    {quadrant.description}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowHelp(showHelp === quadrant.key ? null : quadrant.key)}
                                className="ml-4 text-blue-600 hover:text-blue-700 dark:text-blue-400"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </button>
                        </div>

                        {showHelp === quadrant.key && (
                            <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm">
                                <div className="mb-2">
                                    <strong className="text-gray-900 dark:text-gray-100">Low (1-2): </strong>
                                    <span className="text-gray-700 dark:text-gray-300">{quadrant.examples.low}</span>
                                </div>
                                <div>
                                    <strong className="text-gray-900 dark:text-gray-100">High (4-5): </strong>
                                    <span className="text-gray-700 dark:text-gray-300">{quadrant.examples.high}</span>
                                </div>
                            </div>
                        )}

                        {/* Current Value Display */}
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {quadrant.lowLabel}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className={`px-3 py-1 rounded-full text-sm font-semibold text-white ${getScoreColor(currentValue)}`}>
                                    {currentValue.toFixed(1)}
                                </span>
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                    ({getScoreLabel(currentValue)})
                                </span>
                            </div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {quadrant.highLabel}
                            </span>
                        </div>

                        {/* Slider */}
                        <div className="relative">
                            <input
                                type="range"
                                min="1"
                                max="5"
                                step="0.1"
                                value={currentValue}
                                onChange={(e) => handleSliderChange(quadrant.key, parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                                style={{
                                    background: `linear-gradient(to right, #ef4444 0%, #fbbf24 50%, #10b981 100%)`
                                }}
                            />
                            {/* Tick marks */}
                            <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                                <span>1</span>
                                <span>2</span>
                                <span>3</span>
                                <span>4</span>
                                <span>5</span>
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Summary */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    📊 Ideal Candidate Profile Summary
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span className="text-gray-600 dark:text-gray-400">Intrinsic Drive:</span>
                        <span className="ml-2 font-semibold text-gray-900 dark:text-gray-100">
                            {(data.qIntrinsic || 3).toFixed(1)} / 5.0
                        </span>
                    </div>
                    <div>
                        <span className="text-gray-600 dark:text-gray-400">Growth Seeking:</span>
                        <span className="ml-2 font-semibold text-gray-900 dark:text-gray-100">
                            {(data.qGrowth || 3).toFixed(1)} / 5.0
                        </span>
                    </div>
                    <div>
                        <span className="text-gray-600 dark:text-gray-400">Stability Need:</span>
                        <span className="ml-2 font-semibold text-gray-900 dark:text-gray-100">
                            {(data.qStability || 3).toFixed(1)} / 5.0
                        </span>
                    </div>
                    <div>
                        <span className="text-gray-600 dark:text-gray-400">Adaptability:</span>
                        <span className="ml-2 font-semibold text-gray-900 dark:text-gray-100">
                            {(data.qSwitching || 3).toFixed(1)} / 5.0
                        </span>
                    </div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-4">
                    💡 Tip: These settings are used by our AI to calculate motivation alignment (45% of match score).
                    Candidates with similar profiles will score higher.
                </p>
            </div>

            <style jsx>{`
                .slider::-webkit-slider-thumb {
                    appearance: none;
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    background: #3b82f6;
                    cursor: pointer;
                    border: 3px solid white;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                }

                .slider::-moz-range-thumb {
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    background: #3b82f6;
                    cursor: pointer;
                    border: 3px solid white;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                }
            `}</style>
        </div>
    );
}

