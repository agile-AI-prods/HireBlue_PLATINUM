/**
 * Enhanced Trade-Specific Certification Matcher
 * Based on Excel data from HireBlue_Trade_Scoring_and_Quad_Resumes_v2.xls
 * Implements hierarchical matching with license level progression
 */

// License level hierarchy (from Excel vision)
export const LICENSE_HIERARCHY = {
    entry: 1,      // Apprentice level
    required: 2,   // Journeyman level  
    advanced: 3,   // Master level
    preferred: 1.5, // Bonus certifications
    optional: 0.5   // Nice-to-have
};

// Trade-specific certifications with enhanced hierarchy
export const TRADE_CERTIFICATIONS = {
    CDL: [
        { name: 'Class A CDL', level: 'required', points: 100, category: 'core', prerequisites: [] },
        { name: 'Class B CDL', level: 'required', points: 90, category: 'core', prerequisites: [] },
        { name: 'Class C CDL', level: 'entry', points: 60, category: 'core', prerequisites: [] },
        { name: 'Hazmat Endorsement', level: 'preferred', points: 20, category: 'endorsement', prerequisites: ['Class A CDL', 'Class B CDL'] },
        { name: 'Tanker Endorsement', level: 'preferred', points: 15, category: 'endorsement', prerequisites: ['Class A CDL'] },
        { name: 'Doubles/Triples Endorsement', level: 'preferred', points: 15, category: 'endorsement', prerequisites: ['Class A CDL'] },
        { name: 'Passenger Endorsement', level: 'optional', points: 10, category: 'endorsement', prerequisites: ['Class B CDL'] },
        { name: 'School Bus Endorsement', level: 'optional', points: 12, category: 'endorsement', prerequisites: ['Class B CDL', 'Passenger Endorsement'] },
        { name: 'TWIC Card', level: 'preferred', points: 10, category: 'security', prerequisites: [] },
        { name: 'DOT Medical Card', level: 'required', points: 50, category: 'medical', prerequisites: [] },
        { name: 'OSHA 10-Hour', level: 'preferred', points: 8, category: 'safety', prerequisites: [] },
    ],
    Electrician: [
        { name: 'Master Electrician License', level: 'advanced', points: 100, category: 'license', prerequisites: ['Journeyman Electrician License'] },
        { name: 'Journeyman Electrician License', level: 'required', points: 80, category: 'license', prerequisites: ['Apprentice Electrician License'] },
        { name: 'Apprentice Electrician License', level: 'entry', points: 40, category: 'license', prerequisites: [] },
        { name: 'Electrical Contractor License', level: 'advanced', points: 90, category: 'business', prerequisites: ['Master Electrician License'] },
        { name: 'OSHA 30-Hour', level: 'preferred', points: 15, category: 'safety', prerequisites: ['OSHA 10-Hour'] },
        { name: 'OSHA 10-Hour', level: 'preferred', points: 10, category: 'safety', prerequisites: [] },
        { name: 'NFPA 70E Certification', level: 'preferred', points: 20, category: 'safety', prerequisites: [] },
        { name: 'Arc Flash Training', level: 'preferred', points: 18, category: 'safety', prerequisites: ['NFPA 70E Certification'] },
        { name: 'Low Voltage License', level: 'optional', points: 15, category: 'specialty', prerequisites: [] },
        { name: 'Solar PV Installation', level: 'optional', points: 15, category: 'specialty', prerequisites: [] },
        { name: 'Industrial Electrician', level: 'optional', points: 20, category: 'specialty', prerequisites: ['Journeyman Electrician License'] },
        { name: 'Motor Control Specialist', level: 'optional', points: 18, category: 'specialty', prerequisites: ['Journeyman Electrician License'] },
    ],
    HVAC: [
        { name: 'EPA 608 Universal Certification', level: 'required', points: 100, category: 'core', prerequisites: ['EPA 608 Type I', 'EPA 608 Type II'] },
        { name: 'EPA 608 Type II', level: 'required', points: 70, category: 'core', prerequisites: [] },
        { name: 'EPA 608 Type I', level: 'entry', points: 40, category: 'core', prerequisites: [] },
        { name: 'EPA 608 Type III', level: 'preferred', points: 60, category: 'core', prerequisites: [] },
        { name: 'NATE Certification', level: 'preferred', points: 30, category: 'professional', prerequisites: [] },
        { name: 'HVAC Excellence Certification', level: 'preferred', points: 25, category: 'professional', prerequisites: [] },
        { name: 'R-410A Certification', level: 'preferred', points: 15, category: 'refrigerant', prerequisites: [] },
        { name: 'R-22 Recovery Certification', level: 'optional', points: 12, category: 'refrigerant', prerequisites: [] },
        { name: 'OSHA 10-Hour', level: 'preferred', points: 10, category: 'safety', prerequisites: [] },
        { name: 'Commercial HVAC License', level: 'advanced', points: 40, category: 'license', prerequisites: ['EPA 608 Universal Certification'] },
        { name: 'Gas Furnace Certification', level: 'optional', points: 15, category: 'specialty', prerequisites: [] },
        { name: 'Boiler Operator License', level: 'optional', points: 25, category: 'specialty', prerequisites: [] },
    ],
    Plumber: [
        { name: 'Master Plumber License', level: 'advanced', points: 100, category: 'license', prerequisites: ['Journeyman Plumber License'] },
        { name: 'Journeyman Plumber License', level: 'required', points: 80, category: 'license', prerequisites: ['Apprentice Plumber License'] },
        { name: 'Apprentice Plumber License', level: 'entry', points: 40, category: 'license', prerequisites: [] },
        { name: 'Plumbing Contractor License', level: 'advanced', points: 90, category: 'business', prerequisites: ['Master Plumber License'] },
        { name: 'Backflow Prevention Certification', level: 'preferred', points: 25, category: 'specialty', prerequisites: [] },
        { name: 'Cross Connection Control', level: 'preferred', points: 22, category: 'specialty', prerequisites: ['Backflow Prevention Certification'] },
        { name: 'Medical Gas Installer', level: 'optional', points: 30, category: 'specialty', prerequisites: ['Journeyman Plumber License'] },
        { name: 'Welding Certification', level: 'optional', points: 20, category: 'skill', prerequisites: [] },
        { name: 'Pipe Welding Certification', level: 'optional', points: 25, category: 'skill', prerequisites: ['Welding Certification'] },
        { name: 'OSHA 10-Hour', level: 'preferred', points: 10, category: 'safety', prerequisites: [] },
        { name: 'Green Plumber Certification', level: 'optional', points: 15, category: 'specialty', prerequisites: [] },
        { name: 'Gas Line Certification', level: 'preferred', points: 20, category: 'specialty', prerequisites: [] },
        { name: 'Steamfitter License', level: 'optional', points: 35, category: 'specialty', prerequisites: ['Journeyman Plumber License'] },
    ],
    Welder: [
        { name: 'AWS D1.1 Structural Steel', level: 'required', points: 100, category: 'core', prerequisites: [] },
        { name: 'AWS D1.3 Sheet Steel', level: 'preferred', points: 80, category: 'core', prerequisites: [] },
        { name: 'AWS D1.5 Bridge Welding', level: 'advanced', points: 120, category: 'specialty', prerequisites: ['AWS D1.1 Structural Steel'] },
        { name: 'ASME Section IX', level: 'advanced', points: 110, category: 'pressure', prerequisites: [] },
        { name: 'API 1104 Pipeline', level: 'advanced', points: 115, category: 'specialty', prerequisites: [] },
        { name: '6G Pipe Welding', level: 'advanced', points: 100, category: 'position', prerequisites: ['3G Pipe Welding'] },
        { name: '5G Pipe Welding', level: 'required', points: 80, category: 'position', prerequisites: ['2G Pipe Welding'] },
        { name: '3G Pipe Welding', level: 'required', points: 60, category: 'position', prerequisites: ['1G Pipe Welding'] },
        { name: '2G Pipe Welding', level: 'required', points: 50, category: 'position', prerequisites: ['1G Pipe Welding'] },
        { name: '1G Pipe Welding', level: 'entry', points: 40, category: 'position', prerequisites: [] },
        { name: 'TIG Welding Certification', level: 'preferred', points: 30, category: 'process', prerequisites: [] },
        { name: 'MIG Welding Certification', level: 'preferred', points: 25, category: 'process', prerequisites: [] },
        { name: 'Stick Welding Certification', level: 'entry', points: 20, category: 'process', prerequisites: [] },
        { name: 'Flux Core Welding', level: 'optional', points: 18, category: 'process', prerequisites: [] },
        { name: 'Underwater Welding', level: 'advanced', points: 150, category: 'specialty', prerequisites: ['6G Pipe Welding', 'Commercial Diving'] },
        { name: 'OSHA 10-Hour', level: 'preferred', points: 10, category: 'safety', prerequisites: [] },
        { name: 'Welding Inspector Certification', level: 'advanced', points: 90, category: 'quality', prerequisites: ['AWS D1.1 Structural Steel'] },
    ],
};

export interface CertificationMatch {
    candidateCert: string;
    requiredCert: string;
    matchType: 'exact' | 'equivalent' | 'upgrade' | 'downgrade' | 'partial' | 'none';
    matchScore: number; // 0-100
    levelDifference: number; // Positive = candidate exceeds, negative = candidate below
    explanation: string;
}

export interface EnhancedCertificationResult {
    overallScore: number; // 0-100
    coreRequirementsMet: boolean;
    matches: CertificationMatch[];
    missingCritical: string[];
    bonusCertifications: string[];
    upgradeOpportunities: string[];
    hierarchyBonus: number; // Bonus for having higher-level certs
    categoryScores: Record<string, number>; // Scores by category
    recommendations: string[];
}

/**
 * Enhanced certification matching with hierarchical logic
 */
export function matchCertifications(
    candidateCerts: string[],
    requiredCerts: string[],
    trade: string
): EnhancedCertificationResult {
    const tradeCerts = TRADE_CERTIFICATIONS[trade as keyof typeof TRADE_CERTIFICATIONS] || [];

    if (tradeCerts.length === 0) {
        // Fallback to basic matching for unknown trades
        return basicCertificationMatch(candidateCerts, requiredCerts);
    }

    const result: EnhancedCertificationResult = {
        overallScore: 0,
        coreRequirementsMet: false,
        matches: [],
        missingCritical: [],
        bonusCertifications: [],
        upgradeOpportunities: [],
        hierarchyBonus: 0,
        categoryScores: {},
        recommendations: [],
    };

    // Create lookup maps
    const candidateCertMap = new Map(candidateCerts.map(cert => [cert.toLowerCase(), cert]));
    const requiredCertMap = new Map(requiredCerts.map(cert => [cert.toLowerCase(), cert]));
    const tradeCertMap = new Map(tradeCerts.map(cert => [cert.name.toLowerCase(), cert]));

    // Process each required certification
    for (const requiredCert of requiredCerts) {
        const requiredCertLower = requiredCert.toLowerCase();
        const tradeCertInfo = tradeCertMap.get(requiredCertLower);

        if (!tradeCertInfo) {
            // Unknown certification, do basic string matching
            const basicMatch = findBasicMatch(candidateCerts, requiredCert);
            result.matches.push({
                candidateCert: basicMatch || '',
                requiredCert,
                matchType: basicMatch ? 'exact' : 'none',
                matchScore: basicMatch ? 100 : 0,
                levelDifference: 0,
                explanation: basicMatch ? 'Exact match found' : 'No matching certification found'
            });
            continue;
        }

        // Find best match among candidate certifications
        let bestMatch: CertificationMatch | null = null;
        let bestScore = 0;

        for (const candidateCert of candidateCerts) {
            const match = evaluateCertificationMatch(candidateCert, requiredCert, tradeCerts);
            if (match.matchScore > bestScore) {
                bestMatch = match;
                bestScore = match.matchScore;
            }
        }

        if (bestMatch) {
            result.matches.push(bestMatch);
        } else {
            // No match found
            result.matches.push({
                candidateCert: '',
                requiredCert,
                matchType: 'none',
                matchScore: 0,
                levelDifference: -LICENSE_HIERARCHY[tradeCertInfo.level as keyof typeof LICENSE_HIERARCHY],
                explanation: `Missing required ${tradeCertInfo.level} level certification`
            });

            if (tradeCertInfo.level === 'required' || tradeCertInfo.level === 'advanced') {
                result.missingCritical.push(requiredCert);
            }
        }
    }

    // Find bonus certifications (candidate has but not required)
    for (const candidateCert of candidateCerts) {
        const candidateCertLower = candidateCert.toLowerCase();
        const tradeCertInfo = tradeCertMap.get(candidateCertLower);

        if (tradeCertInfo && !requiredCerts.some(req => req.toLowerCase() === candidateCertLower)) {
            result.bonusCertifications.push(candidateCert);
        }
    }

    // Calculate category scores
    const categories = Array.from(new Set(tradeCerts.map(cert => cert.category)));
    for (const category of categories) {
        const categoryMatches = result.matches.filter(match => {
            const tradeCert = tradeCertMap.get(match.requiredCert.toLowerCase());
            return tradeCert?.category === category;
        });

        if (categoryMatches.length > 0) {
            result.categoryScores[category] =
                categoryMatches.reduce((sum, match) => sum + match.matchScore, 0) / categoryMatches.length;
        }
    }

    // Calculate hierarchy bonus
    result.hierarchyBonus = calculateHierarchyBonus(result.matches, tradeCerts);

    // Calculate overall score
    const baseScore = result.matches.length > 0
        ? result.matches.reduce((sum, match) => sum + match.matchScore, 0) / result.matches.length
        : 0;

    const bonusScore = (result.bonusCertifications.length * 5) + result.hierarchyBonus;
    result.overallScore = Math.min(100, baseScore + bonusScore);

    // Check if core requirements are met
    result.coreRequirementsMet = result.missingCritical.length === 0;

    // Generate recommendations
    result.recommendations = generateCertificationRecommendations(result, tradeCerts);

    return result;
}

/**
 * Evaluate match between candidate cert and required cert
 */
function evaluateCertificationMatch(
    candidateCert: string,
    requiredCert: string,
    tradeCerts: any[]
): CertificationMatch {
    const candidateCertInfo = tradeCerts.find(cert =>
        cert.name.toLowerCase() === candidateCert.toLowerCase()
    );
    const requiredCertInfo = tradeCerts.find(cert =>
        cert.name.toLowerCase() === requiredCert.toLowerCase()
    );

    // Exact match
    if (candidateCert.toLowerCase() === requiredCert.toLowerCase()) {
        return {
            candidateCert,
            requiredCert,
            matchType: 'exact',
            matchScore: 100,
            levelDifference: 0,
            explanation: 'Exact certification match'
        };
    }

    // Both certs are in trade list
    if (candidateCertInfo && requiredCertInfo) {
        const candidateLevel = LICENSE_HIERARCHY[candidateCertInfo.level as keyof typeof LICENSE_HIERARCHY];
        const requiredLevel = LICENSE_HIERARCHY[requiredCertInfo.level as keyof typeof LICENSE_HIERARCHY];
        const levelDifference = candidateLevel - requiredLevel;

        // Same category, different levels
        if (candidateCertInfo.category === requiredCertInfo.category) {
            if (levelDifference >= 0) {
                // Candidate has higher or equal level
                const score = Math.min(100, 85 + (levelDifference * 10));
                return {
                    candidateCert,
                    requiredCert,
                    matchType: levelDifference > 0 ? 'upgrade' : 'equivalent',
                    matchScore: score,
                    levelDifference,
                    explanation: levelDifference > 0
                        ? `Candidate has higher level certification (${candidateCertInfo.level} vs ${requiredCertInfo.level})`
                        : 'Equivalent level certification'
                };
            } else {
                // Candidate has lower level
                const score = Math.max(30, 70 + (levelDifference * 20));
                return {
                    candidateCert,
                    requiredCert,
                    matchType: 'downgrade',
                    matchScore: score,
                    levelDifference,
                    explanation: `Candidate has lower level certification (${candidateCertInfo.level} vs ${requiredCertInfo.level})`
                };
            }
        }

        // Different categories but related
        if (areRelatedCertifications(candidateCertInfo, requiredCertInfo)) {
            return {
                candidateCert,
                requiredCert,
                matchType: 'partial',
                matchScore: 60,
                levelDifference,
                explanation: 'Related certification in different category'
            };
        }
    }

    // String similarity matching
    const similarity = calculateStringSimilarity(candidateCert, requiredCert);
    if (similarity > 0.7) {
        return {
            candidateCert,
            requiredCert,
            matchType: 'partial',
            matchScore: Math.round(similarity * 80),
            levelDifference: 0,
            explanation: 'Similar certification name'
        };
    }

    return {
        candidateCert,
        requiredCert,
        matchType: 'none',
        matchScore: 0,
        levelDifference: requiredCertInfo ? -LICENSE_HIERARCHY[requiredCertInfo.level as keyof typeof LICENSE_HIERARCHY] : -1,
        explanation: 'No matching certification found'
    };
}

/**
 * Calculate hierarchy bonus for having advanced certifications
 */
function calculateHierarchyBonus(matches: CertificationMatch[], tradeCerts: any[]): number {
    let bonus = 0;

    for (const match of matches) {
        if (match.matchType === 'upgrade' && match.levelDifference > 0) {
            bonus += match.levelDifference * 5; // 5 points per level upgrade
        }
    }

    return Math.min(20, bonus); // Cap at 20 points
}

/**
 * Check if two certifications are related
 */
function areRelatedCertifications(cert1: any, cert2: any): boolean {
    // Same category is always related
    if (cert1.category === cert2.category) return true;

    // Specific relationships
    const relationships = [
        ['safety', 'core'],
        ['license', 'business'],
        ['process', 'position'], // For welding
        ['refrigerant', 'core'], // For HVAC
    ];

    return relationships.some(([cat1, cat2]) =>
        (cert1.category === cat1 && cert2.category === cat2) ||
        (cert1.category === cat2 && cert2.category === cat1)
    );
}

/**
 * Calculate string similarity between two certification names
 */
function calculateStringSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase();
    const s2 = str2.toLowerCase();

    // Check for common keywords
    const keywords1 = s1.split(/\s+/);
    const keywords2 = s2.split(/\s+/);

    const commonKeywords = keywords1.filter(word =>
        keywords2.some(word2 => word.includes(word2) || word2.includes(word))
    );

    return commonKeywords.length / Math.max(keywords1.length, keywords2.length);
}

/**
 * Find basic string match
 */
function findBasicMatch(candidateCerts: string[], requiredCert: string): string | null {
    const requiredLower = requiredCert.toLowerCase();

    // Exact match
    const exactMatch = candidateCerts.find(cert => cert.toLowerCase() === requiredLower);
    if (exactMatch) return exactMatch;

    // Partial match
    const partialMatch = candidateCerts.find(cert =>
        cert.toLowerCase().includes(requiredLower) || requiredLower.includes(cert.toLowerCase())
    );

    return partialMatch || null;
}

/**
 * Fallback basic matching for unknown trades
 */
function basicCertificationMatch(
    candidateCerts: string[],
    requiredCerts: string[]
): EnhancedCertificationResult {
    const matches: CertificationMatch[] = [];

    for (const requiredCert of requiredCerts) {
        const match = findBasicMatch(candidateCerts, requiredCert);
        matches.push({
            candidateCert: match || '',
            requiredCert,
            matchType: match ? 'exact' : 'none',
            matchScore: match ? 100 : 0,
            levelDifference: 0,
            explanation: match ? 'Basic string match' : 'No match found'
        });
    }

    const overallScore = matches.length > 0
        ? matches.reduce((sum, match) => sum + match.matchScore, 0) / matches.length
        : 0;

    return {
        overallScore,
        coreRequirementsMet: matches.every(match => match.matchScore > 0),
        matches,
        missingCritical: matches.filter(match => match.matchScore === 0).map(match => match.requiredCert),
        bonusCertifications: [],
        upgradeOpportunities: [],
        hierarchyBonus: 0,
        categoryScores: {},
        recommendations: ['Consider completing trade-specific certification assessment for better matching'],
    };
}

/**
 * Generate certification recommendations
 */
function generateCertificationRecommendations(
    result: EnhancedCertificationResult,
    tradeCerts: any[]
): string[] {
    const recommendations: string[] = [];

    // Missing critical certifications
    if (result.missingCritical.length > 0) {
        recommendations.push(`Complete these critical certifications: ${result.missingCritical.join(', ')}`);
    }

    // Upgrade opportunities
    for (const match of result.matches) {
        if (match.matchType === 'downgrade' && match.levelDifference < -0.5) {
            const requiredCert = tradeCerts.find(cert => cert.name.toLowerCase() === match.requiredCert.toLowerCase());
            if (requiredCert) {
                recommendations.push(`Consider upgrading to ${match.requiredCert} (currently have ${match.candidateCert})`);
            }
        }
    }

    // Category gaps
    const weakCategories = Object.entries(result.categoryScores)
        .filter(([category, score]) => score < 70)
        .map(([category]) => category);

    if (weakCategories.length > 0) {
        recommendations.push(`Strengthen certifications in: ${weakCategories.join(', ')}`);
    }

    // High-value additions
    if (result.overallScore > 80 && result.bonusCertifications.length < 2) {
        recommendations.push('Consider adding specialized certifications to stand out');
    }

    return recommendations;
}