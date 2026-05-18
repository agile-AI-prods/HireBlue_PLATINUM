'use client';

import { useState } from 'react';
import { getEmployerCultureQuestions, calculateQuadrantScores } from '@/lib/assessmentQuestions';

interface CultureAssessmentProps {
    onComplete: (scores: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    }) => void;
    initialAnswers?: Record<string, string>;
}

export default function CultureAssessment({ onComplete, initialAnswers = {} }: CultureAssessmentProps) {
    const questions = getEmployerCultureQuestions();
    const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
    const [currentPage, setCurrentPage] = useState(0);
    const questionsPerPage = 4;

    const totalPages = Math.ceil(questions.length / questionsPerPage);
    const currentQuestions = questions.slice(
        currentPage * questionsPerPage,
        (currentPage + 1) * questionsPerPage
    );

    const handleAnswer = (questionId: string, answer: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: answer }));
    };

    const canProceed = currentQuestions.every(q => answers[q.id]);
    const progress = Math.round((Object.keys(answers).length / questions.length) * 100);

    const handleNext = () => {
        if (currentPage < totalPages - 1) {
            setCurrentPage(prev => prev + 1);
        } else {
            // Calculate scores and complete
            const scores = calculateQuadrantScores(answers);
            onComplete(scores);
        }
    };

    const handlePrev = () => {
        if (currentPage > 0) {
            setCurrentPage(prev => prev - 1);
        }
    };

    return (
        <div className="culture-assessment">
            <div className="mb-4">
                <h5 className="dark:text-white">Company Culture Assessment</h5>
                <p className="text-muted small mb-3 dark:text-gray-400">
                    Help us understand your company's values and work environment. This will help us match you with candidates who align with your culture.
                </p>

                {/* Progress Bar */}
                <div className="progress mb-2" style={{ height: '8px' }}>
                    <div
                        className="progress-bar"
                        role="progressbar"
                        style={{ width: `${progress}%` }}
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    />
                </div>
                <div className="d-flex justify-content-between small text-muted dark:text-gray-400">
                    <span>Question {currentPage * questionsPerPage + 1}-{Math.min((currentPage + 1) * questionsPerPage, questions.length)} of {questions.length}</span>
                    <span>{progress}% Complete</span>
                </div>
            </div>

            <div className="questions-container">
                {currentQuestions.map((question) => (
                    <div key={question.id} className="question-card mb-4 p-3 border rounded dark:border-gray-600">
                        <h6 className="mb-3 dark:text-white">{question.question}</h6>
                        <div className="options">
                            {question.options?.map((option) => (
                                <div key={option.value} className="form-check mb-2">
                                    <input
                                        className="form-check-input"
                                        type="radio"
                                        name={question.id}
                                        id={`${question.id}-${option.value}`}
                                        value={option.label}
                                        checked={answers[question.id] === option.label}
                                        onChange={(e) => handleAnswer(question.id, e.target.value)}
                                    />
                                    <label
                                        className="form-check-label dark:text-white"
                                        htmlFor={`${question.id}-${option.value}`}
                                    >
                                        {option.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Navigation */}
            <div className="d-flex justify-content-between mt-4">
                <button
                    className="btn btn-outline-secondary"
                    onClick={handlePrev}
                    disabled={currentPage === 0}
                >
                    ← Previous
                </button>

                <button
                    className="btn btn-primary"
                    onClick={handleNext}
                    disabled={!canProceed}
                >
                    {currentPage === totalPages - 1 ? 'Complete Assessment' : 'Next →'}
                </button>
            </div>
        </div>
    );
}
