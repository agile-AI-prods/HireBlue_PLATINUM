'use client';

import EnhancedRadarChart from './EnhancedRadarChart';

interface MatchScoreRadarChartProps {
    matchScoreData: {
        // Core Quadrants (from assessment)
        candidateQuadrants: {
            qIntrinsic: number;
            qGrowth: number;
            qStability: number;
            qSwitching: number;
        };
        jobQuadrants?: {
            qIntrinsic: number;
            qGrowth: number;
            qStability: number;
            qSwitching: number;
        };

        // Calculated match scores (0-5 scale)
        wageAlignment?: number;
        commuteScore?: number;
        shiftCompatibility?: number;
        certificationMatch?: number;
        experienceLevel?: number;
        softSkills?: number;
    };
    size?: number;
    showComparison?: boolean;
    title?: string;
}

/**
 * Complete Match Score Visualization
 * Shows all 8+ factors that contribute to the HireBlue matching algorithm
 */
export default function MatchScoreRadarChart({
    matchScoreData,
    size = 450,
    showComparison = true,
    title = "Complete Compatibility Analysis"
}: MatchScoreRadarChartProps) {
    // Convert match score data to enhanced radar chart format
    const candidateScores = {
        ...matchScoreData.candidateQuadrants,
        wageAlignment: matchScoreData.wageAlignment,
        commuteScore: matchScoreData.commuteScore,
        shiftCompatibility: matchScoreData.shiftCompatibility,
        certificationMatch: matchScoreData.certificationMatch,
        experienceLevel: matchScoreData.experienceLevel,
        softSkills: matchScoreData.softSkills
    };

    const jobScores = matchScoreData.jobQuadrants ? {
        ...matchScoreData.jobQuadrants,
        wageAlignment: matchScoreData.wageAlignment, // Same for both (it's the alignment score)
        commuteScore: matchScoreData.commuteScore,
        shiftCompatibility: matchScoreData.shiftCompatibility,
        certificationMatch: matchScoreData.certificationMatch,
        experienceLevel: matchScoreData.experienceLevel,
        softSkills: matchScoreData.softSkills
    } : undefined;

    return (
        <div className="match-score-radar-chart">
            <EnhancedRadarChart
                candidateScores={candidateScores}
                jobScores={jobScores}
                size={size}
                showComparison={showComparison}
                showLegend={true}
                title={title}
            />

            {/* Additional Match Insights */}
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    📊 Match Score Breakdown
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-blue-800 dark:text-blue-200">
                    <div>
                        <strong>High Impact Factors:</strong>
                        <ul className="ml-2 mt-1 space-y-1">
                            <li>• Motivation (45%)</li>
                            <li>• Wage Fit (20%)</li>
                            <li>• Commute (15%)</li>
                        </ul>
                    </div>
                    <div>
                        <strong>Supporting Factors:</strong>
                        <ul className="ml-2 mt-1 space-y-1">
                            <li>• Shift Match (10%)</li>
                            <li>• Certifications (5%)</li>
                            <li>• Skills & Experience (5%)</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
