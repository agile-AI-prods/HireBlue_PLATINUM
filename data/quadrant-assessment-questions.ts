export interface QuadrantQuestion {
  id: string;
  question: string;
  category: 'intrinsic' | 'growth' | 'stability' | 'switching';
  options: {
    value: number;
    text: string;
  }[];
}

export const QUADRANT_QUESTIONS: QuadrantQuestion[] = [
  // Intrinsic Drive Questions (4 questions)
  {
    id: 'intrinsic_1',
    question: 'I find deep satisfaction in mastering complex technical skills',
    category: 'intrinsic',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'intrinsic_2',
    question: 'I enjoy solving challenging problems that require creative thinking',
    category: 'intrinsic',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'intrinsic_3',
    question: 'I take pride in producing high-quality work even when no one is watching',
    category: 'intrinsic',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'intrinsic_4',
    question: 'I am motivated by the opportunity to learn new techniques and technologies',
    category: 'intrinsic',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },

  // Growth & Values Questions (4 questions)
  {
    id: 'growth_1',
    question: 'I want to advance to leadership or supervisory roles in my career',
    category: 'growth',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'growth_2',
    question: 'I value opportunities for professional development and training',
    category: 'growth',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'growth_3',
    question: 'I am interested in working on diverse projects that challenge me',
    category: 'growth',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'growth_4',
    question: 'I want to earn more money and have better benefits over time',
    category: 'growth',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },

  // Stability & Predictability Questions (4 questions)
  {
    id: 'stability_1',
    question: 'I prefer jobs with predictable schedules and routines',
    category: 'stability',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'stability_2',
    question: 'Job security and stability are very important to me',
    category: 'stability',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'stability_3',
    question: 'I work best in environments with clear rules and procedures',
    category: 'stability',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'stability_4',
    question: 'I prefer working for established companies with good reputations',
    category: 'stability',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },

  // Switching Intent Questions (4 questions)
  {
    id: 'switching_1',
    question: 'I am actively looking for new job opportunities',
    category: 'switching',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'switching_2',
    question: 'I would consider changing jobs for better pay or benefits',
    category: 'switching',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'switching_3',
    question: 'I am open to relocating for the right opportunity',
    category: 'switching',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  },
  {
    id: 'switching_4',
    question: 'I frequently think about career changes and new opportunities',
    category: 'switching',
    options: [
      { value: 1, text: 'Strongly Disagree' },
      { value: 2, text: 'Disagree' },
      { value: 3, text: 'Neutral' },
      { value: 4, text: 'Agree' },
      { value: 5, text: 'Strongly Agree' }
    ]
  }
];

export function calculateQuadrantScores(answers: Record<string, number>) {
  const scores = {
    intrinsic: 0,
    growth: 0,
    stability: 0,
    switching: 0
  };

  // Calculate average scores for each category
  Object.entries(answers).forEach(([questionId, value]) => {
    const question = QUADRANT_QUESTIONS.find(q => q.id === questionId);
    if (question) {
      scores[question.category] += value;
    }
  });

  // Calculate averages (4 questions per category)
  scores.intrinsic = scores.intrinsic / 4;
  scores.growth = scores.growth / 4;
  scores.stability = scores.stability / 4;
  scores.switching = scores.switching / 4;

  return scores;
}
