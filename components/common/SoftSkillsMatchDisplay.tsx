'use client';

import { SoftSkillsMatchResult } from '@/lib/softSkills';

interface SoftSkillsMatchDisplayProps {
    matchResult: SoftSkillsMatchResult;
    showDetails?: boolean;
    compact?: boolean;
}

export default function SoftSkillsMatchDisplay({
    matchResult,
    showDetails = true,
    compact = false
}: SoftSkillsMatchDisplayProps) {
    const getMatchColor = (percentage: number) => {
        if (percentage >= 80) return 'text-green-600 dark:text-green-400';
        if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-red-600 dark:text-red-400';
    };

    const getMatchBadgeColor = (percentage: number) => {
        if (percentage >= 80) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
        if (percentage >= 60) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    };

    const getSkillBadgeColor = (skill: string, isMatched: boolean) => {
        if (isMatched) {
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200 dark:border-green-800';
        } else {
            return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700';
        }
    };

    if (compact) {
        return (
            <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">Soft Skills:</span>
                <span className={`text-sm font-medium ${getMatchColor(matchResult.matchPercentage)}`}>
                    {matchResult.matchPercentage}%
                </span>
                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getMatchBadgeColor(matchResult.matchPercentage)}`}>
                    {matchResult.matchedSkills.length}/{matchResult.desiredSkills.length} match
                </span>
            </div>
        );
    }

    return (
        <div className="soft-skills-match-display">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Soft Skills Match
                </h4>
                <div className="flex items-center space-x-2">
                    <span className={`text-2xl font-bold ${getMatchColor(matchResult.matchPercentage)}`}>
                        {matchResult.matchPercentage}%
                    </span>
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getMatchBadgeColor(matchResult.matchPercentage)}`}>
                        {matchResult.matchedSkills.length} of {matchResult.desiredSkills.length} skills
                    </span>
                </div>
            </div>

            {showDetails && (
                <>
                    {/* Matched Skills */}
                    {matchResult.matchedSkills.length > 0 && (
                        <div className="mb-4">
                            <h5 className="text-sm font-medium text-green-700 dark:text-green-300 mb-2">
                                ✓ Matching Skills ({matchResult.matchedSkills.length})
                            </h5>
                            <div className="flex flex-wrap gap-2">
                                {matchResult.matchedSkills.map(skill => (
                                    <span
                                        key={skill}
                                        className={`inline-flex px-2 py-1 rounded-md text-xs font-medium border ${getSkillBadgeColor(skill, true)}`}
                                    >
                                        ✓ {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Missing Skills */}
                    {matchResult.missingSkills.length > 0 && (
                        <div className="mb-4">
                            <h5 className="text-sm font-medium text-red-700 dark:text-red-300 mb-2">
                                ✗ Missing Skills ({matchResult.missingSkills.length})
                            </h5>
                            <div className="flex flex-wrap gap-2">
                                {matchResult.missingSkills.map(skill => (
                                    <span
                                        key={skill}
                                        className="inline-flex px-2 py-1 rounded-md text-xs font-medium border
                               bg-red-50 text-red-700 border-red-200 
                               dark:bg-red-900/20 dark:text-red-300 dark:border-red-800"
                                    >
                                        ✗ {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Extra Skills (Candidate has but job doesn't require) */}
                    {matchResult.extraSkills.length > 0 && (
                        <div className="mb-4">
                            <h5 className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
                                + Additional Skills ({matchResult.extraSkills.length})
                            </h5>
                            <div className="flex flex-wrap gap-2">
                                {matchResult.extraSkills.map(skill => (
                                    <span
                                        key={skill}
                                        className="inline-flex px-2 py-1 rounded-md text-xs font-medium border
                               bg-blue-50 text-blue-700 border-blue-200 
                               dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800"
                                    >
                                        + {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Match Analysis */}
                    <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                        <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Match Analysis
                        </h5>
                        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                            <div>• Candidate has {matchResult.candidateSkills.length} soft skills total</div>
                            <div>• Job requires {matchResult.desiredSkills.length} specific soft skills</div>
                            <div>• {matchResult.matchedSkills.length} skills match exactly</div>
                            {matchResult.extraSkills.length > 0 && (
                                <div>• {matchResult.extraSkills.length} additional skills that could be valuable</div>
                            )}
                            {matchResult.missingSkills.length > 0 && (
                                <div>• {matchResult.missingSkills.length} required skills not demonstrated</div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
