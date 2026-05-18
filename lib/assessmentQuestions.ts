/**
 * Quadrant Assessment Questions
 * Based on HireBlue_Trade_Scoring_and_Quad_Resumes_v2.xls
 * 
 * Questions are designed to measure 4 quadrants:
 * - Intrinsic Drive: Passion, purpose, autonomy
 * - Growth Values: Learning, advancement, development
 * - Stability: Job security, consistency, predictability
 * - Switching: Adaptability, change tolerance, variety
 */

export interface AssessmentQuestion {
  id: string;
  question: string;
  quadrant: 'Intrinsic' | 'Growth' | 'Stability' | 'Switching';
  type: 'scale' | 'multipleChoice' | 'boolean';
  options?: AssessmentOption[];
  trade?: string; // If trade-specific, otherwise applies to all
}

export interface AssessmentOption {
  value: string;
  label: string;
  score: number; // 1-5 scale
}

/**
 * Universal Quadrant Questions (Apply to all trades)
 */
export const UNIVERSAL_QUESTIONS: AssessmentQuestion[] = [
  // Intrinsic Drive Questions
  {
    id: 'Q_INT_1',
    question: 'How important is hands-on problem-solving in your ideal job?',
    quadrant: 'Intrinsic',
    type: 'scale',
    options: [
      { value: '1', label: 'Not important', score: 1 },
      { value: '2', label: 'Slightly important', score: 2 },
      { value: '3', label: 'Moderately important', score: 3 },
      { value: '4', label: 'Very important', score: 4 },
      { value: '5', label: 'Extremely important', score: 5 },
    ],
  },
  {
    id: 'Q_INT_2',
    question: 'Do you prefer jobs where you can work independently without close supervision?',
    quadrant: 'Intrinsic',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'Q_INT_3',
    question: 'How much do you value having a sense of purpose and impact in your work?',
    quadrant: 'Intrinsic',
    type: 'scale',
    options: [
      { value: '1', label: 'Not at all', score: 1 },
      { value: '2', label: 'Slightly', score: 2 },
      { value: '3', label: 'Moderately', score: 3 },
      { value: '4', label: 'Very much', score: 4 },
      { value: '5', label: 'Extremely', score: 5 },
    ],
  },
  {
    id: 'Q_INT_4',
    question: 'I am motivated by mastering new skills and techniques',
    quadrant: 'Intrinsic',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },

  // Growth Values Questions
  {
    id: 'Q_GRO_1',
    question: 'How important are training and professional development opportunities to you?',
    quadrant: 'Growth',
    type: 'scale',
    options: [
      { value: '1', label: 'Not important', score: 1 },
      { value: '2', label: 'Slightly important', score: 2 },
      { value: '3', label: 'Moderately important', score: 3 },
      { value: '4', label: 'Very important', score: 4 },
      { value: '5', label: 'Extremely important', score: 5 },
    ],
  },
  {
    id: 'Q_GRO_2',
    question: 'Do you actively seek opportunities for career advancement?',
    quadrant: 'Growth',
    type: 'scale',
    options: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Always', score: 5 },
    ],
  },
  {
    id: 'Q_GRO_3',
    question: 'I prefer jobs with clear paths for promotion and advancement',
    quadrant: 'Growth',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'Q_GRO_4',
    question: 'Learning new technologies and methods excites me',
    quadrant: 'Growth',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },

  // Stability Questions
  {
    id: 'Q_STA_1',
    question: 'How important is job security and stability to you?',
    quadrant: 'Stability',
    type: 'scale',
    options: [
      { value: '1', label: 'Not important', score: 1 },
      { value: '2', label: 'Slightly important', score: 2 },
      { value: '3', label: 'Moderately important', score: 3 },
      { value: '4', label: 'Very important', score: 4 },
      { value: '5', label: 'Extremely important', score: 5 },
    ],
  },
  {
    id: 'Q_STA_2',
    question: 'Do you prefer a predictable work schedule and routine?',
    quadrant: 'Stability',
    type: 'scale',
    options: [
      { value: '1', label: 'Not at all', score: 1 },
      { value: '2', label: 'Slightly', score: 2 },
      { value: '3', label: 'Moderately', score: 3 },
      { value: '4', label: 'Very much', score: 4 },
      { value: '5', label: 'Extremely', score: 5 },
    ],
  },
  {
    id: 'Q_STA_3',
    question: 'I value working for established companies with long track records',
    quadrant: 'Stability',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'Q_STA_4',
    question: 'Benefits and retirement plans are critical factors in my job choice',
    quadrant: 'Stability',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },

  // Switching/Adaptability Questions
  {
    id: 'Q_SWI_1',
    question: 'How comfortable are you with frequent job changes or project variety?',
    quadrant: 'Switching',
    type: 'scale',
    options: [
      { value: '1', label: 'Very uncomfortable', score: 1 },
      { value: '2', label: 'Uncomfortable', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Comfortable', score: 4 },
      { value: '5', label: 'Very comfortable', score: 5 },
    ],
  },
  {
    id: 'Q_SWI_2',
    question: 'Do you enjoy adapting to new work environments and teams?',
    quadrant: 'Switching',
    type: 'scale',
    options: [
      { value: '1', label: 'Not at all', score: 1 },
      { value: '2', label: 'Slightly', score: 2 },
      { value: '3', label: 'Moderately', score: 3 },
      { value: '4', label: 'Very much', score: 4 },
      { value: '5', label: 'Extremely', score: 5 },
    ],
  },
  {
    id: 'Q_SWI_3',
    question: 'I thrive in dynamic environments where priorities change frequently',
    quadrant: 'Switching',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'Q_SWI_4',
    question: 'How willing are you to relocate for the right opportunity?',
    quadrant: 'Switching',
    type: 'scale',
    options: [
      { value: '1', label: 'Not willing', score: 1 },
      { value: '2', label: 'Slightly willing', score: 2 },
      { value: '3', label: 'Moderately willing', score: 3 },
      { value: '4', label: 'Very willing', score: 4 },
      { value: '5', label: 'Extremely willing', score: 5 },
    ],
  },
];

/**
 * Trade-Specific Questions (CDL)
 */
export const CDL_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'CDL_INT_1',
    question: 'How important is the independence of driving alone versus team settings?',
    quadrant: 'Intrinsic',
    type: 'scale',
    trade: 'CDL',
    options: [
      { value: '1', label: 'Prefer team settings', score: 1 },
      { value: '2', label: 'Slightly prefer independence', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Prefer independence', score: 4 },
      { value: '5', label: 'Strongly prefer independence', score: 5 },
    ],
  },
  {
    id: 'CDL_GRO_1',
    question: 'Are you interested in advancing to specialized hauling (hazmat, tanker, etc.)?',
    quadrant: 'Growth',
    type: 'scale',
    trade: 'CDL',
    options: [
      { value: '1', label: 'Not interested', score: 1 },
      { value: '2', label: 'Slightly interested', score: 2 },
      { value: '3', label: 'Moderately interested', score: 3 },
      { value: '4', label: 'Very interested', score: 4 },
      { value: '5', label: 'Extremely interested', score: 5 },
    ],
  },
  {
    id: 'CDL_STA_1',
    question: 'How important is a consistent home time schedule (daily/weekly home)?',
    quadrant: 'Stability',
    type: 'scale',
    trade: 'CDL',
    options: [
      { value: '1', label: 'Not important', score: 1 },
      { value: '2', label: 'Slightly important', score: 2 },
      { value: '3', label: 'Moderately important', score: 3 },
      { value: '4', label: 'Very important', score: 4 },
      { value: '5', label: 'Extremely important', score: 5 },
    ],
  },
  {
    id: 'CDL_SWI_1',
    question: 'Are you comfortable with varying routes and delivery locations?',
    quadrant: 'Switching',
    type: 'scale',
    trade: 'CDL',
    options: [
      { value: '1', label: 'Not comfortable', score: 1 },
      { value: '2', label: 'Slightly comfortable', score: 2 },
      { value: '3', label: 'Moderately comfortable', score: 3 },
      { value: '4', label: 'Very comfortable', score: 4 },
      { value: '5', label: 'Extremely comfortable', score: 5 },
    ],
  },
];

/**
 * Trade-Specific Questions (Electrician)
 */
export const ELECTRICIAN_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'ELEC_INT_1',
    question: 'How important is troubleshooting and diagnostic work to you?',
    quadrant: 'Intrinsic',
    type: 'scale',
    trade: 'Electrician',
    options: [
      { value: '1', label: 'Not important', score: 1 },
      { value: '2', label: 'Slightly important', score: 2 },
      { value: '3', label: 'Moderately important', score: 3 },
      { value: '4', label: 'Very important', score: 4 },
      { value: '5', label: 'Extremely important', score: 5 },
    ],
  },
  {
    id: 'ELEC_GRO_1',
    question: 'Are you interested in pursuing a Master Electrician license?',
    quadrant: 'Growth',
    type: 'scale',
    trade: 'Electrician',
    options: [
      { value: '1', label: 'Not interested', score: 1 },
      { value: '2', label: 'Slightly interested', score: 2 },
      { value: '3', label: 'Moderately interested', score: 3 },
      { value: '4', label: 'Very interested', score: 4 },
      { value: '5', label: 'Extremely interested', score: 5 },
    ],
  },
  {
    id: 'ELEC_STA_1',
    question: 'Do you prefer commercial projects with longer timelines over quick residential jobs?',
    quadrant: 'Stability',
    type: 'scale',
    trade: 'Electrician',
    options: [
      { value: '1', label: 'Strongly prefer residential', score: 1 },
      { value: '2', label: 'Prefer residential', score: 2 },
      { value: '3', label: 'No preference', score: 3 },
      { value: '4', label: 'Prefer commercial', score: 4 },
      { value: '5', label: 'Strongly prefer commercial', score: 5 },
    ],
  },
  {
    id: 'ELEC_SWI_1',
    question: 'How comfortable are you working on different types of electrical systems?',
    quadrant: 'Switching',
    type: 'scale',
    trade: 'Electrician',
    options: [
      { value: '1', label: 'Not comfortable', score: 1 },
      { value: '2', label: 'Slightly comfortable', score: 2 },
      { value: '3', label: 'Moderately comfortable', score: 3 },
      { value: '4', label: 'Very comfortable', score: 4 },
      { value: '5', label: 'Extremely comfortable', score: 5 },
    ],
  },
];

/**
 * Trade-Specific Questions (HVAC)
 */
export const HVAC_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'HVAC_INT_1',
    question: 'How much do you enjoy diagnosing complex HVAC system issues?',
    quadrant: 'Intrinsic',
    type: 'scale',
    trade: 'HVAC',
    options: [
      { value: '1', label: 'Not at all', score: 1 },
      { value: '2', label: 'Slightly', score: 2 },
      { value: '3', label: 'Moderately', score: 3 },
      { value: '4', label: 'Very much', score: 4 },
      { value: '5', label: 'Extremely', score: 5 },
    ],
  },
  {
    id: 'HVAC_GRO_1',
    question: 'Are you interested in learning about green/energy-efficient HVAC technologies?',
    quadrant: 'Growth',
    type: 'scale',
    trade: 'HVAC',
    options: [
      { value: '1', label: 'Not interested', score: 1 },
      { value: '2', label: 'Slightly interested', score: 2 },
      { value: '3', label: 'Moderately interested', score: 3 },
      { value: '4', label: 'Very interested', score: 4 },
      { value: '5', label: 'Extremely interested', score: 5 },
    ],
  },
  {
    id: 'HVAC_STA_1',
    question: 'Do you prefer maintenance contracts with recurring visits over emergency service calls?',
    quadrant: 'Stability',
    type: 'scale',
    trade: 'HVAC',
    options: [
      { value: '1', label: 'Prefer emergency calls', score: 1 },
      { value: '2', label: 'Slightly prefer maintenance', score: 2 },
      { value: '3', label: 'No preference', score: 3 },
      { value: '4', label: 'Prefer maintenance', score: 4 },
      { value: '5', label: 'Strongly prefer maintenance', score: 5 },
    ],
  },
  {
    id: 'HVAC_SWI_1',
    question: 'How comfortable are you switching between residential, commercial, and industrial HVAC work?',
    quadrant: 'Switching',
    type: 'scale',
    trade: 'HVAC',
    options: [
      { value: '1', label: 'Not comfortable', score: 1 },
      { value: '2', label: 'Slightly comfortable', score: 2 },
      { value: '3', label: 'Moderately comfortable', score: 3 },
      { value: '4', label: 'Very comfortable', score: 4 },
      { value: '5', label: 'Extremely comfortable', score: 5 },
    ],
  },
];

/**
 * Trade-Specific Questions (Plumber)
 */
export const PLUMBER_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'PLUM_INT_1',
    question: 'How important is problem-solving in complex piping systems to you?',
    quadrant: 'Intrinsic',
    type: 'scale',
    trade: 'Plumber',
    options: [
      { value: '1', label: 'Not important', score: 1 },
      { value: '2', label: 'Slightly important', score: 2 },
      { value: '3', label: 'Moderately important', score: 3 },
      { value: '4', label: 'Very important', score: 4 },
      { value: '5', label: 'Extremely important', score: 5 },
    ],
  },
  {
    id: 'PLUM_GRO_1',
    question: 'Are you interested in specializing in areas like gas fitting or backflow prevention?',
    quadrant: 'Growth',
    type: 'scale',
    trade: 'Plumber',
    options: [
      { value: '1', label: 'Not interested', score: 1 },
      { value: '2', label: 'Slightly interested', score: 2 },
      { value: '3', label: 'Moderately interested', score: 3 },
      { value: '4', label: 'Very interested', score: 4 },
      { value: '5', label: 'Extremely interested', score: 5 },
    ],
  },
  {
    id: 'PLUM_STA_1',
    question: 'Do you prefer new construction projects over service/repair work?',
    quadrant: 'Stability',
    type: 'scale',
    trade: 'Plumber',
    options: [
      { value: '1', label: 'Strongly prefer service', score: 1 },
      { value: '2', label: 'Prefer service', score: 2 },
      { value: '3', label: 'No preference', score: 3 },
      { value: '4', label: 'Prefer new construction', score: 4 },
      { value: '5', label: 'Strongly prefer new construction', score: 5 },
    ],
  },
  {
    id: 'PLUM_SWI_1',
    question: 'How comfortable are you with emergency on-call rotation?',
    quadrant: 'Switching',
    type: 'scale',
    trade: 'Plumber',
    options: [
      { value: '1', label: 'Not comfortable', score: 1 },
      { value: '2', label: 'Slightly comfortable', score: 2 },
      { value: '3', label: 'Moderately comfortable', score: 3 },
      { value: '4', label: 'Very comfortable', score: 4 },
      { value: '5', label: 'Extremely comfortable', score: 5 },
    ],
  },
];

/**
 * Trade-Specific Questions (Welder)
 */
export const WELDER_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'WELD_INT_1',
    question: 'How important is precision and craftsmanship in your welding work?',
    quadrant: 'Intrinsic',
    type: 'scale',
    trade: 'Welder',
    options: [
      { value: '1', label: 'Not important', score: 1 },
      { value: '2', label: 'Slightly important', score: 2 },
      { value: '3', label: 'Moderately important', score: 3 },
      { value: '4', label: 'Very important', score: 4 },
      { value: '5', label: 'Extremely important', score: 5 },
    ],
  },
  {
    id: 'WELD_GRO_1',
    question: 'Are you interested in obtaining advanced certifications (AWS, ASME)?',
    quadrant: 'Growth',
    type: 'scale',
    trade: 'Welder',
    options: [
      { value: '1', label: 'Not interested', score: 1 },
      { value: '2', label: 'Slightly interested', score: 2 },
      { value: '3', label: 'Moderately interested', score: 3 },
      { value: '4', label: 'Very interested', score: 4 },
      { value: '5', label: 'Extremely interested', score: 5 },
    ],
  },
  {
    id: 'WELD_STA_1',
    question: 'Do you prefer shop work over field/on-site welding?',
    quadrant: 'Stability',
    type: 'scale',
    trade: 'Welder',
    options: [
      { value: '1', label: 'Strongly prefer field', score: 1 },
      { value: '2', label: 'Prefer field', score: 2 },
      { value: '3', label: 'No preference', score: 3 },
      { value: '4', label: 'Prefer shop', score: 4 },
      { value: '5', label: 'Strongly prefer shop', score: 5 },
    ],
  },
  {
    id: 'WELD_SWI_1',
    question: 'How comfortable are you working on different welding processes (MIG, TIG, Stick)?',
    quadrant: 'Switching',
    type: 'scale',
    trade: 'Welder',
    options: [
      { value: '1', label: 'Not comfortable', score: 1 },
      { value: '2', label: 'Slightly comfortable', score: 2 },
      { value: '3', label: 'Moderately comfortable', score: 3 },
      { value: '4', label: 'Very comfortable', score: 4 },
      { value: '5', label: 'Extremely comfortable', score: 5 },
    ],
  },
];

/**
 * Get all questions for a specific trade
 */
export function getQuestionsForTrade(trade: string): AssessmentQuestion[] {
  const tradeQuestions: Record<string, AssessmentQuestion[]> = {
    'CDL': CDL_QUESTIONS,
    'Electrician': ELECTRICIAN_QUESTIONS,
    'HVAC': HVAC_QUESTIONS,
    'Plumber': PLUMBER_QUESTIONS,
    'Welder': WELDER_QUESTIONS,
  };

  const specificQuestions = tradeQuestions[trade] || [];
  return [...UNIVERSAL_QUESTIONS, ...specificQuestions];
}

/**
 * Calculate quadrant scores from assessment responses
 */
export function calculateQuadrantScores(responses: Record<string, string>): {
  qIntrinsic: number;
  qGrowth: number;
  qStability: number;
  qSwitching: number;
} {
  const scores = {
    Intrinsic: [] as number[],
    Growth: [] as number[],
    Stability: [] as number[],
    Switching: [] as number[],
  };

  // Collect all questions
  const allQuestions = [
    ...UNIVERSAL_QUESTIONS,
    ...CDL_QUESTIONS,
    ...ELECTRICIAN_QUESTIONS,
    ...HVAC_QUESTIONS,
    ...PLUMBER_QUESTIONS,
    ...WELDER_QUESTIONS,
  ];

  // Process each response
  for (const [questionId, answer] of Object.entries(responses)) {
    const question = allQuestions.find(q => q.id === questionId);
    if (!question) continue;

    // Try to find by label first (since wizard sends labels), then by value
    let option = question.options?.find(opt => opt.label === answer);
    if (!option) {
      option = question.options?.find(opt => opt.value === answer);
    }

    if (option) {
      scores[question.quadrant].push(option.score);
    }
  }

  // Calculate averages
  const average = (arr: number[]) =>
    arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 3.0;

  return {
    qIntrinsic: Math.round(average(scores.Intrinsic) * 100) / 100,
    qGrowth: Math.round(average(scores.Growth) * 100) / 100,
    qStability: Math.round(average(scores.Stability) * 100) / 100,
    qSwitching: Math.round(average(scores.Switching) * 100) / 100,
  };
}

/**
 * Employer/Company Culture Questions (simplified version of candidate questions)
 */
export const EMPLOYER_CULTURE_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'EMP_INT_1',
    question: 'Our company values employees who take initiative and solve problems independently',
    quadrant: 'Intrinsic',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_INT_2',
    question: 'We emphasize meaningful work and impact over routine tasks',
    quadrant: 'Intrinsic',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_INT_3',
    question: 'Our culture encourages mastery and technical excellence',
    quadrant: 'Intrinsic',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_GRO_1',
    question: 'We invest heavily in employee training and development',
    quadrant: 'Growth',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_GRO_2',
    question: 'Our company has clear career advancement paths',
    quadrant: 'Growth',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_GRO_3',
    question: 'We encourage employees to learn new skills and take on challenges',
    quadrant: 'Growth',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_STA_1',
    question: 'We prioritize long-term employment and job security',
    quadrant: 'Stability',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_STA_2',
    question: 'Our company offers comprehensive benefits and retirement plans',
    quadrant: 'Stability',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_STA_3',
    question: 'We maintain predictable schedules and consistent work processes',
    quadrant: 'Stability',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_SWI_1',
    question: 'Our company embraces change and innovation',
    quadrant: 'Switching',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_SWI_2',
    question: 'We value adaptability and flexibility in our team members',
    quadrant: 'Switching',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
  {
    id: 'EMP_SWI_3',
    question: 'Our work environment involves diverse projects and varying challenges',
    quadrant: 'Switching',
    type: 'scale',
    options: [
      { value: '1', label: 'Strongly disagree', score: 1 },
      { value: '2', label: 'Disagree', score: 2 },
      { value: '3', label: 'Neutral', score: 3 },
      { value: '4', label: 'Agree', score: 4 },
      { value: '5', label: 'Strongly agree', score: 5 },
    ],
  },
];

/**
 * Get employer culture questions for job posting
 */
export function getEmployerCultureQuestions(): AssessmentQuestion[] {
  return EMPLOYER_CULTURE_QUESTIONS;
}
