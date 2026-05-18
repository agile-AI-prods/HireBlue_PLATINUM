'use client';

import EnhancedRadarChart from './EnhancedRadarChart';

interface QuadrantRadarChartProps {
    candidateScores: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
    jobScores?: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
    size?: number;
    showComparison?: boolean;
}

/**
 * Legacy wrapper for QuadrantRadarChart
 * Now uses EnhancedRadarChart with backward compatibility
 */
export default function QuadrantRadarChart({
    candidateScores,
    jobScores,
    size = 300,
    showComparison = false
}: QuadrantRadarChartProps) {
    return (
        <EnhancedRadarChart
            candidateScores={candidateScores}
            jobScores={jobScores}
            size={size}
            showComparison={showComparison}
            showLegend={true}
            title="Work Motivation Profile"
        />
    );
}
