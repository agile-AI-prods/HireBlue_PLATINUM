"use client";
import { useState, useEffect } from "react";
import { QUADRANT_QUESTIONS, calculateQuadrantScores } from "../../../data/quadrant-assessment-questions";

interface QuadrantAssessmentProps {
    data: Record<string, any>;
    onChange: (field: string, value: any) => void;
}

export default function QuadrantAssessment({ data, onChange }: QuadrantAssessmentProps) {
    const [answers, setAnswers] = useState<Record<string, number>>(data.quadrantAnswers || {});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    useEffect(() => {
        onChange('quadrantAnswers', answers);

        // Calculate scores when all questions are answered
        if (Object.keys(answers).length === 16) {
            const scores = calculateQuadrantScores(answers);
            onChange('quadrantScores', scores);
        }
    }, [answers, onChange]);

    const handleAnswerChange = (questionId: string, value: number) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: value
        }));
    };

    const nextQuestion = () => {
        if (currentQuestionIndex < QUADRANT_QUESTIONS.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const prevQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const currentQuestion = QUADRANT_QUESTIONS[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / QUADRANT_QUESTIONS.length) * 100;

    return (
        <div className="quadrant-assessment">
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Quadrant Assessment
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                    This assessment helps us understand your work preferences and motivations.
                    Your answers will be used to match you with compatible employers.
                </p>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
                    <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>

                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Question {currentQuestionIndex + 1} of {QUADRANT_QUESTIONS.length}</span>
                    <span>{Math.round(progress)}% Complete</span>
                </div>
            </div>

            {/* Question */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="mb-6">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        {currentQuestion.question}
                    </h4>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        Category: <span className="capitalize font-medium">{currentQuestion.category}</span>
                    </div>
                </div>

                {/* Answer Options */}
                <div className="space-y-3">
                    {currentQuestion.options.map((option) => (
                        <label
                            key={option.value}
                            className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${answers[currentQuestion.id] === option.value
                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                                }`}
                        >
                            <input
                                type="radio"
                                name={currentQuestion.id}
                                value={option.value}
                                checked={answers[currentQuestion.id] === option.value}
                                onChange={(e) => handleAnswerChange(currentQuestion.id, parseInt(e.target.value))}
                                className="sr-only"
                            />
                            <div className="flex items-center">
                                <div className={`w-4 h-4 rounded-full border-2 mr-3 ${answers[currentQuestion.id] === option.value
                                        ? 'border-blue-500 bg-blue-500'
                                        : 'border-gray-300 dark:border-gray-600'
                                    }`}>
                                    {answers[currentQuestion.id] === option.value && (
                                        <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                                    )}
                                </div>
                                <span className="text-gray-900 dark:text-white">{option.text}</span>
                            </div>
                        </label>
                    ))}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-6">
                <button
                    onClick={prevQuestion}
                    disabled={currentQuestionIndex === 0}
                    className={`px-4 py-2 rounded-md font-medium ${currentQuestionIndex === 0
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
                        }`}
                >
                    Previous
                </button>

                <button
                    onClick={nextQuestion}
                    disabled={currentQuestionIndex === QUADRANT_QUESTIONS.length - 1}
                    className={`px-4 py-2 rounded-md font-medium ${currentQuestionIndex === QUADRANT_QUESTIONS.length - 1
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                >
                    Next
                </button>
            </div>

            {/* Quadrant Scores Display */}
            {Object.keys(answers).length === 16 && (
                <div className="mt-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <h5 className="font-medium text-green-900 dark:text-green-100 mb-3">
                        🎯 Your Quadrant Profile
                    </h5>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-green-800 dark:text-green-200">Intrinsic Drive:</span>
                            <span className="ml-2 font-medium text-green-900 dark:text-green-100">
                                {data.quadrantScores?.intrinsic?.toFixed(1) || '0.0'}
                            </span>
                        </div>
                        <div>
                            <span className="text-green-800 dark:text-green-200">Growth & Values:</span>
                            <span className="ml-2 font-medium text-green-900 dark:text-green-100">
                                {data.quadrantScores?.growth?.toFixed(1) || '0.0'}
                            </span>
                        </div>
                        <div>
                            <span className="text-green-800 dark:text-green-200">Stability & Predictability:</span>
                            <span className="ml-2 font-medium text-green-900 dark:text-green-100">
                                {data.quadrantScores?.stability?.toFixed(1) || '0.0'}
                            </span>
                        </div>
                        <div>
                            <span className="text-green-800 dark:text-green-200">Switching Intent:</span>
                            <span className="ml-2 font-medium text-green-900 dark:text-green-100">
                                {data.quadrantScores?.switching?.toFixed(1) || '0.0'}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
