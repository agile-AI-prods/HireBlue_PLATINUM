/**
 * Soft Skills Configuration
 * Based on Excel specification and industry standards for skilled trades
 */

export const SOFT_SKILLS_OPTIONS = [
    // Core Interpersonal Skills
    'Team Player',
    'Communication',
    'Leadership',
    'Customer Service',
    'Conflict Resolution',

    // Work Ethic & Reliability
    'Punctuality',
    'Reliability',
    'Work Ethic',
    'Time Management',
    'Self-Motivated',

    // Technical & Problem-Solving
    'Problem Solver',
    'Detail-Oriented',
    'Technical Skills',
    'Analytical Thinking',
    'Troubleshooting',

    // Safety & Quality
    'Safety-Focused',
    'Quality Control',
    'Safety Compliance',
    'Risk Assessment',
    'Attention to Detail',

    // Adaptability & Learning
    'Adaptability',
    'Learning Agility',
    'Flexibility',
    'Innovation',
    'Continuous Improvement',

    // Physical & Practical
    'Physical Stamina',
    'Manual Dexterity',
    'Hand-Eye Coordination',
    'Spatial Awareness',
    'Equipment Operation',

    // Independence & Initiative
    'Independent Worker',
    'Initiative',
    'Decision Making',
    'Self-Direction',
    'Accountability'
];

export const SOFT_SKILLS_CATEGORIES = {
    'Interpersonal': ['Team Player', 'Communication', 'Leadership', 'Customer Service', 'Conflict Resolution'],
    'Work Ethic': ['Punctuality', 'Reliability', 'Work Ethic', 'Time Management', 'Self-Motivated'],
    'Technical': ['Problem Solver', 'Detail-Oriented', 'Technical Skills', 'Analytical Thinking', 'Troubleshooting'],
    'Safety': ['Safety-Focused', 'Quality Control', 'Safety Compliance', 'Risk Assessment', 'Attention to Detail'],
    'Adaptability': ['Adaptability', 'Learning Agility', 'Flexibility', 'Innovation', 'Continuous Improvement'],
    'Physical': ['Physical Stamina', 'Manual Dexterity', 'Hand-Eye Coordination', 'Spatial Awareness', 'Equipment Operation'],
    'Independence': ['Independent Worker', 'Initiative', 'Decision Making', 'Self-Direction', 'Accountability']
};

export interface SoftSkillsSelectionProps {
    selectedSkills: string[];
    onSkillsChange: (skills: string[]) => void;
    maxSkills?: number;
    required?: boolean;
    showCategories?: boolean;
}

export interface SoftSkillsMatchResult {
    matchedSkills: string[];
    candidateSkills: string[];
    desiredSkills: string[];
    matchPercentage: number;
    missingSkills: string[];
    extraSkills: string[];
}
