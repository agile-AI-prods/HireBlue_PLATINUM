import { SoftSkillsMatchResult } from '@/lib/softSkills';

/**
 * Calculate soft skills matching score and details
 */
export function calculateSoftSkillsMatch(
    candidateSkills: string[] = [],
    desiredSkills: string[] = []
): SoftSkillsMatchResult {
    // Handle empty arrays
    if (desiredSkills.length === 0) {
        return {
            matchedSkills: [],
            candidateSkills,
            desiredSkills,
            matchPercentage: candidateSkills.length > 0 ? 50 : 0, // Neutral score if no requirements
            missingSkills: [],
            extraSkills: candidateSkills
        };
    }

    // Calculate matches
    const matchedSkills = candidateSkills.filter(skill =>
        desiredSkills.some(desired =>
            skill.toLowerCase().trim() === desired.toLowerCase().trim()
        )
    );

    const missingSkills = desiredSkills.filter(skill =>
        !candidateSkills.some(candidate =>
            candidate.toLowerCase().trim() === skill.toLowerCase().trim()
        )
    );

    const extraSkills = candidateSkills.filter(skill =>
        !desiredSkills.some(desired =>
            skill.toLowerCase().trim() === desired.toLowerCase().trim()
        )
    );

    // Calculate percentage (matched / desired * 100)
    const matchPercentage = Math.round((matchedSkills.length / desiredSkills.length) * 100);

    return {
        matchedSkills,
        candidateSkills,
        desiredSkills,
        matchPercentage,
        missingSkills,
        extraSkills
    };
}
