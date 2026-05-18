/**
 * Match Score Breakdown Component
 * Shows detailed breakdown of match score factors
 */

'use client';

interface MatchScoreBreakdownProps {
    match: {
        overallScore: number;
        candidateId: string;
        jobId: string;
        strengths?: string[];
        gaps?: string[];
        recommendations?: string[];
    };
    candidate?: {
        id: string;
        name: string;
        location?: string;
    };
    job?: {
        id: string;
        title: string;
        companyName?: string;
    };
    onClose: () => void;
}

export default function MatchScoreBreakdown({
    match,
    candidate,
    job,
    onClose
}: MatchScoreBreakdownProps) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Match Score Breakdown
                        </h3>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Match Overview */}
                    <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <h4 className="font-semibold text-gray-900 dark:text-white">
                                    {candidate?.name || 'Candidate'} → {job?.title || 'Job'}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {job?.companyName && `${job.companyName} • `}
                                    {candidate?.location}
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                                    {Math.round(match.overallScore)}%
                                </div>
                                <div className="text-sm text-gray-500">Overall Match</div>
                            </div>
                        </div>
                    </div>

                    {/* Strengths */}
                    {match.strengths && match.strengths.length > 0 && (
                        <div className="mb-6">
                            <h4 className="font-semibold text-green-600 dark:text-green-400 mb-3 flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Strengths
                            </h4>
                            <div className="space-y-2">
                                {match.strengths.map((strength, index) => (
                                    <div key={index} className="flex items-start">
                                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                                        <p className="text-gray-700 dark:text-gray-300">{strength}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Gaps */}
                    {match.gaps && match.gaps.length > 0 && (
                        <div className="mb-6">
                            <h4 className="font-semibold text-orange-600 dark:text-orange-400 mb-3 flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                Areas for Improvement
                            </h4>
                            <div className="space-y-2">
                                {match.gaps.map((gap, index) => (
                                    <div key={index} className="flex items-start">
                                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                                        <p className="text-gray-700 dark:text-gray-300">{gap}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recommendations */}
                    {match.recommendations && match.recommendations.length > 0 && (
                        <div className="mb-6">
                            <h4 className="font-semibold text-blue-600 dark:text-blue-400 mb-3 flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                Recommendations
                            </h4>
                            <div className="space-y-2">
                                {match.recommendations.map((recommendation, index) => (
                                    <div key={index} className="flex items-start">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                                        <p className="text-gray-700 dark:text-gray-300">{recommendation}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                        <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                            View Full Details
                        </button>
                        <button className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                            Add to Pipeline
                        </button>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}