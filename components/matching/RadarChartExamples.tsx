/**
 * Enhanced Radar Chart Usage Examples
 * 
 * This file demonstrates how to use the new enhanced radar chart components
 * that show all matching factors instead of just the 4 quadrants.
 */

import EnhancedRadarChart from './EnhancedRadarChart';
import MatchScoreRadarChart from './MatchScoreRadarChart';
import QuadrantRadarChart from './QuadrantRadarChart'; // Legacy compatibility

// Example 1: Basic Enhanced Radar Chart (shows all factors)
const BasicEnhancedExample = () => {
    const candidateData = {
        // Core quadrants (from assessment)
        qIntrinsic: 4.2,
        qGrowth: 3.8,
        qStability: 3.5,
        qSwitching: 2.1,

        // Additional matching factors (calculated scores)
        wageAlignment: 4.0,      // How well salary expectations align
        commuteScore: 3.2,       // Distance compatibility 
        shiftCompatibility: 4.5, // Shift preference match
        certificationMatch: 3.8, // Required certifications met
        experienceLevel: 4.1,    // Experience requirements met
        softSkills: 3.7          // Soft skills alignment
    };

    return (
        <EnhancedRadarChart
            candidateScores={candidateData}
            size={400}
            title="Complete Candidate Profile"
            showLegend={true}
        />
    );
};

// Example 2: Comparison Chart (Candidate vs Job Requirements)
const ComparisonExample = () => {
    const candidateData = {
        qIntrinsic: 4.2,
        qGrowth: 3.8,
        qStability: 3.5,
        qSwitching: 2.1,
        wageAlignment: 4.0,
        commuteScore: 3.2,
        shiftCompatibility: 4.5,
        certificationMatch: 3.8,
        experienceLevel: 4.1,
        softSkills: 3.7
    };

    const jobRequirements = {
        qIntrinsic: 3.8,
        qGrowth: 4.1,
        qStability: 3.9,
        qSwitching: 2.5,
        wageAlignment: 4.0, // Same alignment score
        commuteScore: 3.2,  // Same compatibility
        shiftCompatibility: 4.2,
        certificationMatch: 4.5,
        experienceLevel: 3.5,
        softSkills: 4.0
    };

    return (
        <EnhancedRadarChart
            candidateScores={candidateData}
            jobScores={jobRequirements}
            size={450}
            showComparison={true}
            title="Candidate vs Job Compatibility"
            showLegend={true}
        />
    );
};

// Example 3: Match Score Analysis (Most comprehensive)
const MatchScoreExample = () => {
    const matchData = {
        candidateQuadrants: {
            qIntrinsic: 4.2,
            qGrowth: 3.8,
            qStability: 3.5,
            qSwitching: 2.1
        },
        jobQuadrants: {
            qIntrinsic: 3.8,
            qGrowth: 4.1,
            qStability: 3.9,
            qSwitching: 2.5
        },
        // Calculated match scores (from matching algorithm)
        wageAlignment: 4.0,
        commuteScore: 3.2,
        shiftCompatibility: 4.5,
        certificationMatch: 3.8,
        experienceLevel: 4.1,
        softSkills: 3.7
    };

    return (
        <MatchScoreRadarChart
            matchScoreData={matchData}
            size={500}
            showComparison={true}
            title="Complete Match Analysis"
        />
    );
};

// Example 4: Legacy Compatibility (still works!)
const LegacyExample = () => {
    const candidateScores = {
        qIntrinsic: 4.2,
        qGrowth: 3.8,
        qStability: 3.5,
        qSwitching: 2.1
    };

    return (
        <QuadrantRadarChart
            candidateScores={candidateScores}
            size={300}
        />
    );
};

// Example 5: Integration with Match Score Data
const IntegratedExample = ({ matchScoreResult }: { matchScoreResult: any }) => {
    // Convert match score result to radar chart format
    const radarData = {
        candidateQuadrants: {
            qIntrinsic: matchScoreResult.candidate.quadrants.qIntrinsic,
            qGrowth: matchScoreResult.candidate.quadrants.qGrowth,
            qStability: matchScoreResult.candidate.quadrants.qStability,
            qSwitching: matchScoreResult.candidate.quadrants.qSwitching
        },
        jobQuadrants: {
            qIntrinsic: matchScoreResult.job.quadrants.qIntrinsic,
            qGrowth: matchScoreResult.job.quadrants.qGrowth,
            qStability: matchScoreResult.job.quadrants.qStability,
            qSwitching: matchScoreResult.job.quadrants.qSwitching
        },
        // Convert match scores to 0-5 scale for visualization
        wageAlignment: (matchScoreResult.breakdown.wageScore * 5),
        commuteScore: (matchScoreResult.breakdown.commuteScore * 5),
        shiftCompatibility: (matchScoreResult.breakdown.shiftScore * 5),
        certificationMatch: (matchScoreResult.breakdown.certScore * 5),
        experienceLevel: (matchScoreResult.breakdown.experienceScore * 5),
        softSkills: (matchScoreResult.breakdown.softSkillsScore * 5)
    };

    return (
        <MatchScoreRadarChart
            matchScoreData={radarData}
            title={`Match Analysis: ${matchScoreResult.overallScore}% Compatible`}
        />
    );
};

export {
    BasicEnhancedExample,
    ComparisonExample,
    MatchScoreExample,
    LegacyExample,
    IntegratedExample
};
