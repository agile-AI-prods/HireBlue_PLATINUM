// Trade-specific data structures based on referential documents
// HireBlue_Trade_Scoring_and_Quad_Resumes_v2.xls

export interface TradeSpecificData {
  trade: string;
  licenseTypes: string[];
  licenseLevels: string[];
  certifications: string[];
  specializations: string[];
  workTypes: string[];
  preferredRuns?: string[]; // For CDL
  endorsements?: string[]; // For CDL
  travelPreferences?: string[]; // For CDL
  voltageSystems?: string[]; // For Electrician
  toolsEquipment?: string[]; // For Electrician
  hvacSystems?: string[]; // For HVAC
  plumbingTypes?: string[]; // For Plumber
  weldingTypes?: string[]; // For Welder
}

export interface IndustryTradeMapping {
  industry: string;
  trades: Array<{
    trade: string;
    compatibilityScore: number; // 0-100 from referential docs
    demandLevel: 'high' | 'medium' | 'low';
    avgSalary: number;
  }>;
}

export interface TradeApplicationQuestions {
  trade: string;
  questions: Array<{
    id: string;
    question: string;
    type: 'multiple_choice' | 'yes_no' | 'text' | 'number';
    options?: string[];
    required: boolean;
    category: 'experience' | 'availability' | 'preferences' | 'safety';
  }>;
}

// Trade-specific data from referential documents
export const TRADE_SPECIFIC_DATA: Record<string, TradeSpecificData> = {
  'CDL': {
    trade: 'CDL',
    licenseTypes: ['Class A', 'Class B', 'Class C'],
    licenseLevels: ['Apprentice', 'Journeyman', 'Master'],
    certifications: ['HazMat Endorsement', 'Tanker Endorsement', 'Passenger Endorsement', 'TWIC Holder'],
    specializations: ['Local Delivery', 'Regional Hauling', 'OTR', 'Specialized Cargo'],
    workTypes: ['Local Day', 'Regional', 'OTR', 'Dedicated'],
    preferredRuns: ['Local Day', 'Regional', 'OTR'],
    endorsements: ['HazMat', 'Tanker', 'Passenger', 'School Bus'],
    travelPreferences: ['Under 10 miles', '10-25 miles', '25-50 miles', 'Open to relocation']
  },
  'Electrician': {
    trade: 'Electrician',
    licenseTypes: ['Journeyman License', 'Master License', 'Electrical Contractor License'],
    licenseLevels: ['Apprentice', 'Journeyman', 'Master'],
    certifications: ['OSHA 10', 'OSHA 30', 'Arc Flash Training', 'NEC Certification'],
    specializations: ['Residential', 'Commercial', 'Industrial', 'Maintenance'],
    workTypes: ['New Construction', 'Maintenance', 'Repair', 'Service Calls'],
    voltageSystems: ['120V', '240V', '480V', 'High Voltage'],
    toolsEquipment: ['Multimeter', 'Wire Strippers', 'Conduit Bender', 'Cable Puller']
  },
  'HVAC': {
    trade: 'HVAC',
    licenseTypes: ['HVAC License', 'Refrigeration License', 'HVAC Contractor License'],
    licenseLevels: ['Apprentice', 'Journeyman', 'Master'],
    certifications: ['EPA Certification', 'NATE Certification', 'OSHA 10', 'OSHA 30'],
    specializations: ['Residential', 'Commercial', 'Industrial', 'Refrigeration'],
    workTypes: ['Installation', 'Maintenance', 'Repair', 'Service'],
    hvacSystems: ['Split Systems', 'Packaged Units', 'Heat Pumps', 'Boilers', 'Chillers']
  },
  'Plumber': {
    trade: 'Plumber',
    licenseTypes: ['Journeyman Plumber', 'Master Plumber', 'Plumbing Contractor License'],
    licenseLevels: ['Apprentice', 'Journeyman', 'Master'],
    certifications: ['OSHA 10', 'OSHA 30', 'Backflow Prevention', 'Medical Gas'],
    specializations: ['Residential', 'Commercial', 'Industrial', 'Service'],
    workTypes: ['New Construction', 'Maintenance', 'Repair', 'Service Calls'],
    plumbingTypes: ['Water Supply', 'Drainage', 'Gas Lines', 'Medical Gas']
  },
  'Welder': {
    trade: 'Welder',
    licenseTypes: ['AWS Certification', 'ASME Certification', 'API Certification'],
    licenseLevels: ['Apprentice', 'Journeyman', 'Master'],
    certifications: ['AWS D1.1', 'AWS D1.5', 'ASME IX', 'API 1104'],
    specializations: ['Structural', 'Pipe', 'Sheet Metal', 'Aerospace'],
    workTypes: ['Fabrication', 'Repair', 'Installation', 'Maintenance'],
    weldingTypes: ['MIG', 'TIG', 'Stick', 'Flux Core', 'Submerged Arc']
  }
};

// Industry-Trade compatibility matrix from referential documents
export const INDUSTRY_TRADE_MAPPINGS: IndustryTradeMapping[] = [
  {
    industry: 'Construction',
    trades: [
      { trade: 'Electrician', compatibilityScore: 95, demandLevel: 'high', avgSalary: 65000 },
      { trade: 'Plumber', compatibilityScore: 90, demandLevel: 'high', avgSalary: 60000 },
      { trade: 'HVAC', compatibilityScore: 85, demandLevel: 'high', avgSalary: 62000 },
      { trade: 'Welder', compatibilityScore: 80, demandLevel: 'medium', avgSalary: 58000 },
      { trade: 'CDL', compatibilityScore: 70, demandLevel: 'medium', avgSalary: 55000 }
    ]
  },
  {
    industry: 'Energy & Utilities',
    trades: [
      { trade: 'Electrician', compatibilityScore: 98, demandLevel: 'high', avgSalary: 75000 },
      { trade: 'HVAC', compatibilityScore: 85, demandLevel: 'high', avgSalary: 68000 },
      { trade: 'Welder', compatibilityScore: 90, demandLevel: 'high', avgSalary: 70000 },
      { trade: 'Plumber', compatibilityScore: 75, demandLevel: 'medium', avgSalary: 62000 },
      { trade: 'CDL', compatibilityScore: 60, demandLevel: 'low', avgSalary: 52000 }
    ]
  },
  {
    industry: 'Manufacturing',
    trades: [
      { trade: 'Welder', compatibilityScore: 95, demandLevel: 'high', avgSalary: 65000 },
      { trade: 'Electrician', compatibilityScore: 90, demandLevel: 'high', avgSalary: 68000 },
      { trade: 'HVAC', compatibilityScore: 80, demandLevel: 'medium', avgSalary: 60000 },
      { trade: 'Plumber', compatibilityScore: 70, demandLevel: 'medium', avgSalary: 58000 },
      { trade: 'CDL', compatibilityScore: 65, demandLevel: 'medium', avgSalary: 55000 }
    ]
  },
  {
    industry: 'Transportation',
    trades: [
      { trade: 'CDL', compatibilityScore: 98, demandLevel: 'high', avgSalary: 60000 },
      { trade: 'Welder', compatibilityScore: 85, demandLevel: 'high', avgSalary: 62000 },
      { trade: 'Electrician', compatibilityScore: 80, demandLevel: 'medium', avgSalary: 65000 },
      { trade: 'HVAC', compatibilityScore: 60, demandLevel: 'low', avgSalary: 55000 },
      { trade: 'Plumber', compatibilityScore: 55, demandLevel: 'low', avgSalary: 52000 }
    ]
  },
  {
    industry: 'Healthcare Facilities',
    trades: [
      { trade: 'HVAC', compatibilityScore: 90, demandLevel: 'high', avgSalary: 65000 },
      { trade: 'Electrician', compatibilityScore: 85, demandLevel: 'high', avgSalary: 68000 },
      { trade: 'Plumber', compatibilityScore: 80, demandLevel: 'high', avgSalary: 62000 },
      { trade: 'Welder', compatibilityScore: 60, demandLevel: 'low', avgSalary: 55000 },
      { trade: 'CDL', compatibilityScore: 50, demandLevel: 'low', avgSalary: 50000 }
    ]
  }
];

// Trade-specific application questions
export const TRADE_APPLICATION_QUESTIONS: Record<string, TradeApplicationQuestions> = {
  'CDL': {
    trade: 'CDL',
    questions: [
      {
        id: 'cdl_clean_record',
        question: 'Do you have a clean driving record (no major violations in the last 3 years)?',
        type: 'yes_no',
        required: true,
        category: 'safety'
      },
      {
        id: 'cdl_nights_weekends',
        question: 'Are you willing to work nights and weekends?',
        type: 'yes_no',
        required: true,
        category: 'availability'
      },
      {
        id: 'cdl_cargo_experience',
        question: 'What types of cargo do you have experience with?',
        type: 'multiple_choice',
        options: ['Dry Van', 'Refrigerated', 'Flatbed', 'Tanker', 'HazMat', 'Auto Transport'],
        required: false,
        category: 'experience'
      },
      {
        id: 'cdl_travel_preference',
        question: 'What is your preferred travel distance?',
        type: 'multiple_choice',
        options: ['Local (under 100 miles)', 'Regional (100-500 miles)', 'OTR (500+ miles)'],
        required: true,
        category: 'preferences'
      }
    ]
  },
  'Electrician': {
    trade: 'Electrician',
    questions: [
      {
        id: 'elec_voltage_experience',
        question: 'What voltage systems do you have experience with?',
        type: 'multiple_choice',
        options: ['120V/240V Residential', '480V Commercial', 'High Voltage Industrial', 'All of the above'],
        required: true,
        category: 'experience'
      },
      {
        id: 'elec_confined_spaces',
        question: 'Are you comfortable working in confined spaces?',
        type: 'yes_no',
        required: true,
        category: 'safety'
      },
      {
        id: 'elec_emergency_calls',
        question: 'Are you available for emergency service calls?',
        type: 'yes_no',
        required: false,
        category: 'availability'
      },
      {
        id: 'elec_work_type_preference',
        question: 'What type of electrical work do you prefer?',
        type: 'multiple_choice',
        options: ['New Construction', 'Maintenance', 'Repair', 'Service Calls'],
        required: false,
        category: 'preferences'
      }
    ]
  },
  'HVAC': {
    trade: 'HVAC',
    questions: [
      {
        id: 'hvac_system_experience',
        question: 'What HVAC systems do you have experience with?',
        type: 'multiple_choice',
        options: ['Split Systems', 'Packaged Units', 'Heat Pumps', 'Boilers', 'Chillers'],
        required: true,
        category: 'experience'
      },
      {
        id: 'hvac_epa_certification',
        question: 'Do you have EPA 608 certification?',
        type: 'yes_no',
        required: true,
        category: 'safety'
      },
      {
        id: 'hvac_emergency_availability',
        question: 'Are you available for emergency HVAC calls?',
        type: 'yes_no',
        required: false,
        category: 'availability'
      },
      {
        id: 'hvac_work_environment',
        question: 'What work environments are you comfortable with?',
        type: 'multiple_choice',
        options: ['Residential', 'Commercial', 'Industrial', 'All of the above'],
        required: false,
        category: 'preferences'
      }
    ]
  },
  'Plumber': {
    trade: 'Plumber',
    questions: [
      {
        id: 'plumb_work_types',
        question: 'What types of plumbing work do you have experience with?',
        type: 'multiple_choice',
        options: ['Water Supply', 'Drainage', 'Gas Lines', 'Medical Gas', 'All of the above'],
        required: true,
        category: 'experience'
      },
      {
        id: 'plumb_backflow_certification',
        question: 'Do you have backflow prevention certification?',
        type: 'yes_no',
        required: false,
        category: 'safety'
      },
      {
        id: 'plumb_emergency_calls',
        question: 'Are you available for emergency plumbing calls?',
        type: 'yes_no',
        required: false,
        category: 'availability'
      },
      {
        id: 'plumb_work_preference',
        question: 'What type of plumbing work do you prefer?',
        type: 'multiple_choice',
        options: ['New Construction', 'Maintenance', 'Repair', 'Service Calls'],
        required: false,
        category: 'preferences'
      }
    ]
  },
  'Welder': {
    trade: 'Welder',
    questions: [
      {
        id: 'weld_certifications',
        question: 'What welding certifications do you have?',
        type: 'multiple_choice',
        options: ['AWS D1.1', 'AWS D1.5', 'ASME IX', 'API 1104', 'None'],
        required: true,
        category: 'experience'
      },
      {
        id: 'weld_processes',
        question: 'What welding processes are you proficient with?',
        type: 'multiple_choice',
        options: ['MIG', 'TIG', 'Stick', 'Flux Core', 'Submerged Arc'],
        required: true,
        category: 'experience'
      },
      {
        id: 'weld_materials',
        question: 'What materials do you have experience welding?',
        type: 'multiple_choice',
        options: ['Steel', 'Stainless Steel', 'Aluminum', 'Titanium', 'All of the above'],
        required: false,
        category: 'experience'
      },
      {
        id: 'weld_work_environment',
        question: 'What work environments are you comfortable with?',
        type: 'multiple_choice',
        options: ['Shop', 'Field', 'Confined Spaces', 'Heights', 'All of the above'],
        required: false,
        category: 'preferences'
      }
    ]
  }
};

// Market intelligence data from referential documents
export interface MarketIntelligence {
  trade: string;
  industry: string;
  candidatePoolSize: number;
  avgSalary: number;
  demandLevel: 'high' | 'medium' | 'low';
  competitionLevel: 'high' | 'medium' | 'low';
  timeToHire: number; // days
  successRate: number; // percentage
}

export const MARKET_INTELLIGENCE_DATA: MarketIntelligence[] = [
  // Construction Industry
  { trade: 'Electrician', industry: 'Construction', candidatePoolSize: 1250, avgSalary: 65000, demandLevel: 'high', competitionLevel: 'medium', timeToHire: 14, successRate: 85 },
  { trade: 'Plumber', industry: 'Construction', candidatePoolSize: 980, avgSalary: 60000, demandLevel: 'high', competitionLevel: 'high', timeToHire: 18, successRate: 78 },
  { trade: 'HVAC', industry: 'Construction', candidatePoolSize: 1100, avgSalary: 62000, demandLevel: 'high', competitionLevel: 'medium', timeToHire: 16, successRate: 82 },
  { trade: 'Welder', industry: 'Construction', candidatePoolSize: 850, avgSalary: 58000, demandLevel: 'medium', competitionLevel: 'low', timeToHire: 12, successRate: 88 },
  { trade: 'CDL', industry: 'Construction', candidatePoolSize: 2000, avgSalary: 55000, demandLevel: 'medium', competitionLevel: 'low', timeToHire: 10, successRate: 92 },
  
  // Energy & Utilities
  { trade: 'Electrician', industry: 'Energy & Utilities', candidatePoolSize: 800, avgSalary: 75000, demandLevel: 'high', competitionLevel: 'high', timeToHire: 21, successRate: 75 },
  { trade: 'HVAC', industry: 'Energy & Utilities', candidatePoolSize: 600, avgSalary: 68000, demandLevel: 'high', competitionLevel: 'high', timeToHire: 20, successRate: 80 },
  { trade: 'Welder', industry: 'Energy & Utilities', candidatePoolSize: 500, avgSalary: 70000, demandLevel: 'high', competitionLevel: 'high', timeToHire: 22, successRate: 78 },
  
  // Manufacturing
  { trade: 'Welder', industry: 'Manufacturing', candidatePoolSize: 1200, avgSalary: 65000, demandLevel: 'high', competitionLevel: 'medium', timeToHire: 15, successRate: 85 },
  { trade: 'Electrician', industry: 'Manufacturing', candidatePoolSize: 900, avgSalary: 68000, demandLevel: 'high', competitionLevel: 'medium', timeToHire: 17, successRate: 82 },
  
  // Transportation
  { trade: 'CDL', industry: 'Transportation', candidatePoolSize: 3500, avgSalary: 60000, demandLevel: 'high', competitionLevel: 'low', timeToHire: 8, successRate: 95 },
  { trade: 'Welder', industry: 'Transportation', candidatePoolSize: 700, avgSalary: 62000, demandLevel: 'high', competitionLevel: 'medium', timeToHire: 14, successRate: 87 },
  
  // Healthcare Facilities
  { trade: 'HVAC', industry: 'Healthcare Facilities', candidatePoolSize: 400, avgSalary: 65000, demandLevel: 'high', competitionLevel: 'high', timeToHire: 25, successRate: 70 },
  { trade: 'Electrician', industry: 'Healthcare Facilities', candidatePoolSize: 350, avgSalary: 68000, demandLevel: 'high', competitionLevel: 'high', timeToHire: 24, successRate: 72 },
  { trade: 'Plumber', industry: 'Healthcare Facilities', candidatePoolSize: 300, avgSalary: 62000, demandLevel: 'high', competitionLevel: 'high', timeToHire: 26, successRate: 68 }
];

// Helper functions
export function getTradeSpecificData(trade: string): TradeSpecificData | null {
  return TRADE_SPECIFIC_DATA[trade] || null;
}

export function getIndustryTradeMappings(industry: string): IndustryTradeMapping | null {
  return INDUSTRY_TRADE_MAPPINGS.find(mapping => mapping.industry === industry) || null;
}

export function getTradeApplicationQuestions(trade: string): TradeApplicationQuestions | null {
  return TRADE_APPLICATION_QUESTIONS[trade] || null;
}

export function getMarketIntelligence(trade: string, industry: string): MarketIntelligence | null {
  return MARKET_INTELLIGENCE_DATA.find(data => data.trade === trade && data.industry === industry) || null;
}

export function getCompatibleTradesForIndustry(industry: string): Array<{ trade: string; compatibilityScore: number; demandLevel: string; avgSalary: number }> {
  const mapping = getIndustryTradeMappings(industry);
  return mapping ? mapping.trades : [];
}

export function getCompatibleIndustriesForTrade(trade: string): Array<{ industry: string; compatibilityScore: number; demandLevel: string; avgSalary: number }> {
  const compatibleIndustries: Array<{ industry: string; compatibilityScore: number; demandLevel: string; avgSalary: number }> = [];
  
  INDUSTRY_TRADE_MAPPINGS.forEach(mapping => {
    const tradeData = mapping.trades.find(t => t.trade === trade);
    if (tradeData) {
      compatibleIndustries.push({
        industry: mapping.industry,
        compatibilityScore: tradeData.compatibilityScore,
        demandLevel: tradeData.demandLevel,
        avgSalary: tradeData.avgSalary
      });
    }
  });
  
  return compatibleIndustries.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}

// Export arrays for easy access in forms
export const TRADES = Object.keys(TRADE_SPECIFIC_DATA);
export const INDUSTRIES = INDUSTRY_TRADE_MAPPINGS.map(mapping => mapping.industry);