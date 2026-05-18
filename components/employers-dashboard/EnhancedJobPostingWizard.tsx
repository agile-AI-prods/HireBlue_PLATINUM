"use client";
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { SmartTradeSuggestions } from './SmartTradeSuggestions';
import JobQuadrantRequirements from './job-posting/JobQuadrantRequirements';

interface JobData {
    // Job ID (for edit mode)
    id?: string;
    // Step 1: Job Basics
    title: string;
    trade: string;
    industry: string;
    location: string;
    urgencyLevel: 'low' | 'medium' | 'high';
    description: string;
    workEnvironment: 'indoor' | 'outdoor' | 'mixed';
    workSchedule: 'full-time' | 'part-time' | 'contract' | 'temp';

    // Step 2: Requirements & Licenses
    experienceLevel: string;
    licenseRequirements: string[];
    certifications: string[];
    safetyRequirements: string[];
    physicalDemands: string[];
    additionalRequirements: string[];
    backgroundCheckRequired: boolean;
    drugTestRequired: boolean;
    drivingRecordCheck: boolean;

    // Step 3: Work Details & Schedule
    salaryMin: number;
    salaryMax: number;
    payType: 'hourly' | 'salary';
    shiftPatterns: string[];
    workScheduleRequirements: string[];
    overtimeRequired: boolean;
    weekendWork: boolean;
    holidayWork: boolean;
    onCallRequirements: boolean;
    commuteRadius: number;
    travelPercentage: number;
    overnightTravel: boolean;
    maxTravelDistance: number;

    // Step 4: Equipment & Environment
    toolsProvided: boolean;
    equipmentList: string[];
    benefits: string[];
    weatherConditions: string[];
    safetyRating: 'OSHA Gold' | 'OSHA Silver' | 'OSHA Bronze' | '';

    // Step 5: Interview & Screening
    interviewStages: string[];
    interviewLength: number;
    responseSLA: number;
    skillsTestRequired: boolean;
    practicalTestRequired: boolean;
    referenceCount: number;
    decisionTimeline: number;

    // Step 6: Ideal Candidate Profile (Quadrants)
    qIntrinsic?: number;
    qGrowth?: number;
    qStability?: number;
    qSwitching?: number;

    // Step 7: Review & Post
    optimizationApplied: boolean;
}

interface MarketInsights {
    candidatePoolSize: number;
    competitiveness: string;
    salaryBenchmark: {
        min: number;
        max: number;
        median: number;
    };
    recommendedAdjustments: string[];
    expectedResponseRate: number;
    avgMatchScore: number;
    topCandidates: Array<{
        id: string;
        name: string;
        matchScore: number;
        experience: string;
        location: string;
    }>;
}

interface EnhancedJobPostingWizardProps {
    initialJobData?: JobData;
    onJobUpdate?: (jobData: JobData) => void;
    isEditMode?: boolean;
}

export function EnhancedJobPostingWizard({
    initialJobData,
    onJobUpdate,
    isEditMode = false
}: EnhancedJobPostingWizardProps = {}) {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1); // Start with job basics
    const [jobData, setJobData] = useState<JobData>(initialJobData || {
        title: '',
        trade: '',
        industry: '',
        location: '',
        urgencyLevel: 'medium',
        description: '',
        workEnvironment: 'mixed',
        workSchedule: 'full-time',
        experienceLevel: '',
        licenseRequirements: [],
        certifications: [],
        safetyRequirements: [],
        physicalDemands: [],
        additionalRequirements: [],
        backgroundCheckRequired: true,
        drugTestRequired: true,
        drivingRecordCheck: false,
        salaryMin: 0,
        salaryMax: 0,
        payType: 'hourly',
        shiftPatterns: [],
        workScheduleRequirements: [],
        overtimeRequired: false,
        weekendWork: false,
        holidayWork: false,
        onCallRequirements: false,
        commuteRadius: 25,
        travelPercentage: 0,
        overnightTravel: false,
        maxTravelDistance: 50,
        toolsProvided: true,
        equipmentList: [],
        benefits: [],
        weatherConditions: [],
        safetyRating: '',
        interviewStages: ['Phone Screening', 'In-Person Interview'],
        interviewLength: 60,
        responseSLA: 24,
        skillsTestRequired: false,
        practicalTestRequired: false,
        referenceCount: 2,
        decisionTimeline: 7,
        optimizationApplied: false
    });

    const [marketInsights, setMarketInsights] = useState<MarketInsights | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);
    const [hasFetchedInsights, setHasFetchedInsights] = useState(false);
    const [industryDropdownOpen, setIndustryDropdownOpen] = useState(false);
    const [tradeDropdownOpen, setTradeDropdownOpen] = useState(false);
    const [industrySelectedIndex, setIndustrySelectedIndex] = useState(-1);
    const [tradeSelectedIndex, setTradeSelectedIndex] = useState(-1);
    const [industryInputValue, setIndustryInputValue] = useState('');
    const [tradeInputValue, setTradeInputValue] = useState('');
    const [licenseDropdownOpen, setLicenseDropdownOpen] = useState(false);
    const [certificationDropdownOpen, setCertificationDropdownOpen] = useState(false);
    const [safetyDropdownOpen, setSafetyDropdownOpen] = useState(false);
    const [physicalDropdownOpen, setPhysicalDropdownOpen] = useState(false);
    const [shiftDropdownOpen, setShiftDropdownOpen] = useState(false);
    const [scheduleDropdownOpen, setScheduleDropdownOpen] = useState(false);
    const [backgroundCheckDropdownOpen, setBackgroundCheckDropdownOpen] = useState(false);
    const [equipmentDropdownOpen, setEquipmentDropdownOpen] = useState(false);
    const [benefitsDropdownOpen, setBenefitsDropdownOpen] = useState(false);
    const [weatherDropdownOpen, setWeatherDropdownOpen] = useState(false);
    const [interviewStagesDropdownOpen, setInterviewStagesDropdownOpen] = useState(false);
    const [skillsTestDropdownOpen, setSkillsTestDropdownOpen] = useState(false);
    const [companyInfo, setCompanyInfo] = useState<{
        industry: string;
        companySize: string;
        foundedYear: number;
        companyDescription: string;
        socialLinkedIn: string;
        socialTwitter: string;
        socialFacebook: string;
        socialInstagram: string;
        socialYouTube: string;
    } | null>(null);

    const steps = [
        { number: 1, title: 'Job Basics', description: 'Title, trade, and location' },
        { number: 2, title: 'Requirements & Licenses', description: 'Skills and certifications' },
        { number: 3, title: 'Work Details & Schedule', description: 'Compensation and schedule' },
        { number: 4, title: 'Equipment & Environment', description: 'Tools and work conditions' },
        { number: 5, title: 'Interview & Screening', description: 'Hiring process details' },
        { number: 6, title: 'Ideal Candidate Profile', description: 'Define your perfect match' },
        { number: 7, title: 'Review & Post', description: 'Final review and launch' }
    ];

    const trades = ['Electrician', 'Plumber', 'HVAC', 'Welder', 'CDL Driver', 'Carpenter', 'Mechanic'];
    const industries = ['Construction', 'Energy & Utilities', 'Manufacturing', 'Transportation', 'Healthcare Facilities', 'Commercial Buildings'];
    const experienceLevels = ['Entry Level (0-2 years)', 'Apprentice (1-3 years)', 'Journeyman (3-7 years)', 'Senior (7-15 years)', 'Master (15+ years)'];
    const shiftOptions = ['Day Shift (6AM-2PM)', 'Swing Shift (2PM-10PM)', 'Night Shift (10PM-6AM)', 'Weekend', 'On-Call', 'Rotating'];

    const licensesByTrade = {
        'Electrician': ['Apprentice License', 'Journeyman License', 'Master Electrician', 'Electrical Contractor'],
        'Plumber': ['Apprentice License', 'Journeyman Plumber', 'Master Plumber', 'Plumbing Contractor'],
        'HVAC': ['EPA 608 Certification', 'NATE Certification', 'HVAC License', 'Refrigeration License'],
        'Welder': ['AWS D1.1', 'AWS D1.5', 'ASME IX', '6G Pipe Certification'],
        'CDL Driver': ['CDL Class A', 'CDL Class B', 'Hazmat Endorsement', 'Passenger Endorsement'],
        'Carpenter': ['Journeyman Carpenter', 'Master Carpenter', 'Contractor License'],
        'Mechanic': ['ASE Certification', 'Diesel Mechanic License', 'Heavy Equipment License']
    };

    const certificationsByTrade = {
        'Electrician': ['OSHA 10', 'OSHA 30', 'Arc Flash Training', 'Confined Space'],
        'Plumber': ['Backflow Prevention', 'Medical Gas', 'Green Plumber', 'Drain Cleaning'],
        'HVAC': ['Universal EPA', 'NATE Core', 'Energy Efficiency', 'Indoor Air Quality'],
        'Welder': ['6G Pipe', 'Structural', 'Underwater Welding', 'Exotic Metals'],
        'CDL Driver': ['TWIC Card', 'DOT Medical', 'Defensive Driving', 'Load Securement'],
        'Carpenter': ['Scaffold Building', 'Crane Operation', 'Concrete', 'Framing'],
        'Mechanic': ['Brake Systems', 'Engine Performance', 'Electrical Systems', 'Heating/AC']
    };

    useEffect(() => {
        // Fetch company info for smart suggestions
        fetchCompanyInfo();
    }, []);

    useEffect(() => {
        if (currentStep === 6 && jobData.trade && jobData.industry && jobData.location && !hasFetchedInsights) {
            fetchMarketInsights();
            setHasFetchedInsights(true);
        }
    }, [currentStep, hasFetchedInsights]);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.dropdown-container')) {
                setShiftDropdownOpen(false);
                setScheduleDropdownOpen(false);
                setBackgroundCheckDropdownOpen(false);
                setEquipmentDropdownOpen(false);
                setBenefitsDropdownOpen(false);
                setWeatherDropdownOpen(false);
                setInterviewStagesDropdownOpen(false);
                setSkillsTestDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const fetchCompanyInfo = async () => {
        try {
            const response = await fetch('/api/employers', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                const employer = result.data;
                if (employer) {
                    setCompanyInfo({
                        industry: employer.industry || 'construction',
                        companySize: employer.companySize || 'small',
                        foundedYear: employer.foundedYear || new Date().getFullYear(),
                        companyDescription: employer.companyDescription || '',
                        socialLinkedIn: employer.socialLinkedIn || '',
                        socialTwitter: employer.socialTwitter || '',
                        socialFacebook: employer.socialFacebook || '',
                        socialInstagram: employer.socialInstagram || '',
                        socialYouTube: employer.socialYouTube || ''
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching company info:', error);
        }
    };

    const fetchMarketInsights = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/market/insights', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    trade: jobData.trade,
                    industry: jobData.industry,
                    location: jobData.location,
                    experienceLevel: jobData.experienceLevel,
                    salaryRange: jobData.salaryMin && jobData.salaryMax ? `${jobData.salaryMin}-${jobData.salaryMax}` : null
                })
            });

            if (response.ok) {
                const insights = await response.json();
                setMarketInsights(insights);

                // Note: Auto-suggest salary adjustments removed to prevent infinite loops
            }
        } catch (error) {
            console.error('Error fetching market insights:', error);
        }
        setIsLoading(false);
    };


    // Memoized validation to prevent infinite loops
    const isCurrentStepValid = useMemo(() => {
        const newErrors: string[] = [];

        switch (currentStep) {
            case 1:
                if (!jobData.title) newErrors.push('Job title is required');
                if (!jobData.trade) newErrors.push('Trade is required');
                if (!jobData.industry) newErrors.push('Industry is required');
                if (!jobData.location) newErrors.push('Location is required');
                break;
            case 2:
                if (!jobData.experienceLevel) newErrors.push('Experience level is required');
                // Additional requirements are optional, so no validation needed
                break;
            case 3:
                if (!jobData.salaryMin || !jobData.salaryMax) newErrors.push('Salary range is required');
                if (jobData.salaryMin >= jobData.salaryMax) newErrors.push('Maximum salary must be higher than minimum');
                if (jobData.shiftPatterns.length === 0) newErrors.push('At least one shift pattern is required');
                break;
            case 4:
                // Equipment & Environment step - benefits are required per referential documents
                if (jobData.benefits.length === 0) newErrors.push('At least one benefit is required');
                break;
            case 5:
                if (jobData.interviewStages.length === 0) newErrors.push('At least one interview stage is required');
                if (!jobData.responseSLA || jobData.responseSLA <= 0) newErrors.push('Response time commitment is required');
                break;
            case 6:
                // Final step - validate all previous steps
                if (!jobData.title || !jobData.trade || !jobData.industry || !jobData.location) {
                    newErrors.push('Please complete job basics');
                }
                if (!jobData.experienceLevel) {
                    newErrors.push('Please complete requirements');
                }
                if (!jobData.salaryMin || !jobData.salaryMax || jobData.salaryMin >= jobData.salaryMax || jobData.shiftPatterns.length === 0) {
                    newErrors.push('Please complete work details');
                }
                if (jobData.interviewStages.length === 0 || !jobData.responseSLA || jobData.responseSLA <= 0) {
                    newErrors.push('Please complete interview process');
                }
                break;
        }

        return newErrors.length === 0;
    }, [currentStep, jobData]);

    const handleNext = () => {
        if (isCurrentStepValid && currentStep < 6) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleJobDataChange = (field: keyof JobData, value: any) => {
        setJobData(prev => ({ ...prev, [field]: value }));
        setErrors([]); // Clear errors when user makes changes
    };


    const handleArrayAdd = (field: keyof JobData, value: string) => {
        const currentArray = jobData[field] as string[];
        // For additionalRequirements, allow empty strings for user input
        // For other fields, only add non-empty values
        if (field === 'additionalRequirements' || (!currentArray.includes(value) && value.trim())) {
            setJobData(prev => ({
                ...prev,
                [field]: [...currentArray, value]
            }));
        }
    };

    const handleArrayRemove = (field: keyof JobData, value: string) => {
        const currentArray = jobData[field] as string[];
        setJobData(prev => ({
            ...prev,
            [field]: currentArray.filter(item => item !== value)
        }));
    };

    const applyOptimizations = () => {
        if (!marketInsights) return;

        let optimized = { ...jobData };

        // Apply salary optimizations
        if (marketInsights.salaryBenchmark) {
            const { min, max, median } = marketInsights.salaryBenchmark;
            if (optimized.salaryMin < min * 0.9) {
                optimized.salaryMin = Math.round(min * 0.95);
            }
            if (optimized.salaryMax < median) {
                optimized.salaryMax = Math.round(median * 1.1);
            }
        }

        // Apply urgency optimizations
        if (marketInsights.competitiveness === 'High' && optimized.urgencyLevel === 'low') {
            optimized.urgencyLevel = 'medium';
        }

        // Apply requirement optimizations
        if (marketInsights.expectedResponseRate < 0.3 && optimized.additionalRequirements.length > 5) {
            // Suggest reducing additional requirements for better response rate
            optimized.additionalRequirements = optimized.additionalRequirements.slice(0, 5);
        }

        setJobData(prev => ({ ...prev, ...optimized, optimizationApplied: true }));
    };

    const handleSubmit = async () => {
        if (!isCurrentStepValid) return;

        setSaving(true);
        try {
            if (isEditMode && initialJobData?.id) {
                // Update existing job
                const response = await fetch(`/api/jobs/${initialJobData.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...jobData,
                        marketInsights: marketInsights
                    })
                });

                if (response.ok) {
                    const result = await response.json();
                    if (onJobUpdate) {
                        onJobUpdate(result);
                    } else {
                        router.push(`/employers-dashboard/manage-jobs?updated=${result.id}`);
                    }
                } else {
                    throw new Error('Failed to update job');
                }
            } else {
                // Create new job
                const response = await fetch('/api/jobs', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...jobData,
                        marketInsights: marketInsights
                    })
                });

                if (response.ok) {
                    const result = await response.json();
                    router.push(`/employers-dashboard/manage-jobs?posted=${result.id}`);
                } else {
                    throw new Error('Failed to post job');
                }
            }
        } catch (error) {
            setErrors([`Failed to ${isEditMode ? 'update' : 'post'} job. Please try again.`]);
        } finally {
            setSaving(false);
        }
    };

    const renderProgressBar = () => (
        <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {isEditMode ? 'Edit Job Posting' : 'Smart Job Posting Wizard'}
                </h2>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    Step {currentStep} of {steps.length}
                </span>
            </div>

            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-6">
                <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(currentStep / steps.length) * 100}%` }}
                ></div>
            </div>

            <div className="flex justify-between">
                {steps.map((step, index) => (
                    <div key={step.number} className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep > index + 1 ? 'bg-green-500 text-white' :
                            currentStep === index + 1 ? 'bg-blue-600 text-white' :
                                'bg-gray-200 dark:bg-gray-700 text-gray-500'
                            }`}>
                            {currentStep > index + 1 ? '✓' : index + 1}
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center max-w-20">
                            {step.title}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderErrors = () => {
        if (errors.length === 0) return null;

        return (
            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                <ul className="list-disc list-inside text-red-600 dark:text-red-400">
                    {errors.map((error, index) => (
                        <li key={index}>{error}</li>
                    ))}
                </ul>
            </div>
        );
    };

    const renderStep1 = () => (
        <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Job Basics</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start with the fundamentals. We'll use this to find the best candidates for you.
            </p>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Job Title *
                    </label>
                    <input
                        type="text"
                        value={jobData.title}
                        onChange={(e) => handleJobDataChange('title', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="e.g., Senior Electrician, Licensed Plumber"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Industry *
                        </label>
                        <div className="relative dropdown-container">
                            <input
                                type="text"
                                value={industryInputValue}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setIndustryInputValue(value);
                                    handleJobDataChange('industry', value);
                                    setIndustryDropdownOpen(true);
                                    setIndustrySelectedIndex(-1);
                                }}
                                onFocus={() => {
                                    setIndustryDropdownOpen(true);
                                    // If there's a custom value stored, show it in the input
                                    if (jobData.industry && !industries.includes(jobData.industry)) {
                                        setIndustryInputValue(jobData.industry);
                                    }
                                }}
                                onClick={() => {
                                    setIndustryDropdownOpen(true);
                                    // If there's a custom value stored, show it in the input
                                    console.log('Industry click - jobData.industry:', jobData.industry, 'isCustom:', jobData.industry && !industries.includes(jobData.industry));
                                    if (jobData.industry && !industries.includes(jobData.industry)) {
                                        setIndustryInputValue(jobData.industry);
                                    }
                                }}
                                onBlur={() => {
                                    // Delay closing to allow clicking on dropdown items
                                    setTimeout(() => setIndustryDropdownOpen(false), 200);
                                }}
                                onKeyDown={(e) => {
                                    const filteredIndustries = industries.filter(industry =>
                                        industry.toLowerCase().includes(industryInputValue.toLowerCase())
                                    );
                                    const hasCustomOption = industryInputValue && !industries.includes(industryInputValue);
                                    const totalOptions = filteredIndustries.length + (hasCustomOption ? 1 : 0);

                                    if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        setIndustrySelectedIndex(prev =>
                                            prev < totalOptions - 1 ? prev + 1 : 0
                                        );
                                    } else if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        setIndustrySelectedIndex(prev =>
                                            prev > 0 ? prev - 1 : totalOptions - 1
                                        );
                                    } else if (e.key === 'Enter') {
                                        e.preventDefault();
                                        if (industrySelectedIndex >= 0 && industrySelectedIndex < filteredIndustries.length) {
                                            handleJobDataChange('industry', filteredIndustries[industrySelectedIndex]);
                                            setIndustryDropdownOpen(false);
                                            setIndustrySelectedIndex(-1);
                                            setIndustryInputValue(''); // Clear the input field
                                        } else if (hasCustomOption && industrySelectedIndex === filteredIndustries.length) {
                                            setIndustryDropdownOpen(false);
                                            setIndustrySelectedIndex(-1);
                                            setIndustryInputValue(''); // Clear the input field
                                        } else if (filteredIndustries.length === 1) {
                                            // If only one option matches, select it
                                            handleJobDataChange('industry', filteredIndustries[0]);
                                            setIndustryDropdownOpen(false);
                                            setIndustrySelectedIndex(-1);
                                            setIndustryInputValue(''); // Clear the input field
                                        } else if (filteredIndustries.length === 0 && industryInputValue.trim()) {
                                            // If no matches but user typed something, keep the custom value
                                            handleJobDataChange('industry', industryInputValue);
                                            setIndustryDropdownOpen(false);
                                            setIndustrySelectedIndex(-1);
                                            setIndustryInputValue(''); // Clear the input field
                                        }
                                    } else if (e.key === 'Escape') {
                                        setIndustryDropdownOpen(false);
                                    }
                                }}
                                placeholder="Type or select industry..."
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            />
                            {industryDropdownOpen && (
                                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {industries
                                        .filter(industry =>
                                            industry.toLowerCase().includes(industryInputValue.toLowerCase())
                                        )
                                        .map((industry, index) => (
                                            <div
                                                key={industry}
                                                className={`px-3 py-2 cursor-pointer text-gray-900 dark:text-white ${index === industrySelectedIndex
                                                    ? 'bg-blue-100 dark:bg-blue-800'
                                                    : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                                                    }`}
                                                onClick={() => {
                                                    handleJobDataChange('industry', industry);
                                                    setIndustryDropdownOpen(false);
                                                    setIndustrySelectedIndex(-1);
                                                    setIndustryInputValue(''); // Clear the input field
                                                }}
                                            >
                                                {industry}
                                            </div>
                                        ))}
                                    {industryInputValue && !industries.includes(industryInputValue) && (
                                        <div
                                            className={`px-3 py-2 cursor-pointer text-blue-600 dark:text-blue-400 border-t border-gray-200 dark:border-gray-600 ${industrySelectedIndex === industries.filter(industry =>
                                                industry.toLowerCase().includes(industryInputValue.toLowerCase())
                                            ).length
                                                ? 'bg-blue-100 dark:bg-blue-800'
                                                : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                                                }`}
                                            onClick={() => {
                                                setIndustryDropdownOpen(false);
                                                setIndustrySelectedIndex(-1);
                                                setIndustryInputValue(''); // Clear the input field
                                            }}
                                        >
                                            + Add "{industryInputValue}"
                                        </div>
                                    )}
                                </div>
                            )}
                            {jobData.industry && (
                                <div className="mt-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                                    <div className="flex items-center">
                                        <svg className="w-4 h-4 text-green-600 dark:text-green-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm text-green-800 dark:text-green-200">
                                            Selected: <strong>{jobData.industry}</strong>
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Trade *
                        </label>
                        <div className="relative dropdown-container">
                            <input
                                type="text"
                                value={tradeInputValue}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setTradeInputValue(value);
                                    handleJobDataChange('trade', value);
                                    setTradeDropdownOpen(true);
                                    setTradeSelectedIndex(-1);
                                }}
                                onFocus={() => {
                                    setTradeDropdownOpen(true);
                                    // If there's a custom value stored, show it in the input
                                    if (jobData.trade && !trades.includes(jobData.trade)) {
                                        setTradeInputValue(jobData.trade);
                                    }
                                }}
                                onClick={() => {
                                    setTradeDropdownOpen(true);
                                    // If there's a custom value stored, show it in the input
                                    if (jobData.trade && !trades.includes(jobData.trade)) {
                                        setTradeInputValue(jobData.trade);
                                    }
                                }}
                                onBlur={() => {
                                    // Delay closing to allow clicking on dropdown items
                                    setTimeout(() => setTradeDropdownOpen(false), 200);
                                }}
                                onKeyDown={(e) => {
                                    const filteredTrades = trades.filter(trade =>
                                        trade.toLowerCase().includes(tradeInputValue.toLowerCase())
                                    );
                                    const hasCustomOption = tradeInputValue && !trades.includes(tradeInputValue);
                                    const totalOptions = filteredTrades.length + (hasCustomOption ? 1 : 0);

                                    if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        setTradeSelectedIndex(prev =>
                                            prev < totalOptions - 1 ? prev + 1 : 0
                                        );
                                    } else if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        setTradeSelectedIndex(prev =>
                                            prev > 0 ? prev - 1 : totalOptions - 1
                                        );
                                    } else if (e.key === 'Enter') {
                                        e.preventDefault();
                                        if (tradeSelectedIndex >= 0 && tradeSelectedIndex < filteredTrades.length) {
                                            handleJobDataChange('trade', filteredTrades[tradeSelectedIndex]);
                                            setTradeDropdownOpen(false);
                                            setTradeSelectedIndex(-1);
                                            setTradeInputValue(''); // Clear the input field
                                        } else if (hasCustomOption && tradeSelectedIndex === filteredTrades.length) {
                                            setTradeDropdownOpen(false);
                                            setTradeSelectedIndex(-1);
                                            setTradeInputValue(''); // Clear the input field
                                        } else if (filteredTrades.length === 1) {
                                            // If only one option matches, select it
                                            handleJobDataChange('trade', filteredTrades[0]);
                                            setTradeDropdownOpen(false);
                                            setTradeSelectedIndex(-1);
                                            setTradeInputValue(''); // Clear the input field
                                        } else if (filteredTrades.length === 0 && tradeInputValue.trim()) {
                                            // If no matches but user typed something, keep the custom value
                                            handleJobDataChange('trade', tradeInputValue);
                                            setTradeDropdownOpen(false);
                                            setTradeSelectedIndex(-1);
                                            setTradeInputValue(''); // Clear the input field
                                        }
                                    } else if (e.key === 'Escape') {
                                        setTradeDropdownOpen(false);
                                    }
                                }}
                                placeholder="Type or select trade..."
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            />
                            {tradeDropdownOpen && (
                                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {trades
                                        .filter(trade =>
                                            trade.toLowerCase().includes(tradeInputValue.toLowerCase())
                                        )
                                        .map((trade, index) => (
                                            <div
                                                key={trade}
                                                className={`px-3 py-2 cursor-pointer text-gray-900 dark:text-white ${index === tradeSelectedIndex
                                                    ? 'bg-blue-100 dark:bg-blue-800'
                                                    : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                                                    }`}
                                                onClick={() => {
                                                    handleJobDataChange('trade', trade);
                                                    setTradeDropdownOpen(false);
                                                    setTradeSelectedIndex(-1);
                                                    setTradeInputValue(''); // Clear the input field
                                                }}
                                            >
                                                {trade}
                                            </div>
                                        ))}
                                    {tradeInputValue && !trades.includes(tradeInputValue) && (
                                        <div
                                            className={`px-3 py-2 cursor-pointer text-blue-600 dark:text-blue-400 border-t border-gray-200 dark:border-gray-600 ${tradeSelectedIndex === trades.filter(trade =>
                                                trade.toLowerCase().includes(tradeInputValue.toLowerCase())
                                            ).length
                                                ? 'bg-blue-100 dark:bg-blue-800'
                                                : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                                                }`}
                                            onClick={() => {
                                                setTradeDropdownOpen(false);
                                                setTradeSelectedIndex(-1);
                                                setTradeInputValue(''); // Clear the input field
                                            }}
                                        >
                                            + Add "{tradeInputValue}"
                                        </div>
                                    )}
                                </div>
                            )}
                            {jobData.trade && (
                                <div className="mt-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                                    <div className="flex items-center">
                                        <svg className="w-4 h-4 text-green-600 dark:text-green-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm text-green-800 dark:text-green-200">
                                            Selected: <strong>{jobData.trade}</strong>
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                </div>

                {/* Smart Trade Suggestions - Moved below form fields */}
                {companyInfo && jobData.industry && (
                    <div className="mt-6">
                        <SmartTradeSuggestions
                            industry={jobData.industry}
                            companySize={companyInfo.companySize}
                            selectedTrade={jobData.trade}
                            onTradeChange={(trade) => handleJobDataChange('trade', trade)}
                            showSuggestions={!jobData.trade} // Only show when no trade selected
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Job Location *
                    </label>
                    <input
                        type="text"
                        value={jobData.location}
                        onChange={(e) => handleJobDataChange('location', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="City, State (e.g., Dallas, TX)"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Work Environment *
                        </label>
                        <select
                            value={jobData.workEnvironment}
                            onChange={(e) => handleJobDataChange('workEnvironment', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="indoor">Indoor</option>
                            <option value="outdoor">Outdoor</option>
                            <option value="mixed">Mixed (Indoor/Outdoor)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Work Schedule *
                        </label>
                        <select
                            value={jobData.workSchedule}
                            onChange={(e) => handleJobDataChange('workSchedule', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="full-time">Full-time</option>
                            <option value="part-time">Part-time</option>
                            <option value="contract">Contract</option>
                            <option value="temp">Temporary</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Urgency Level
                    </label>
                    <div className="space-y-2">
                        {[
                            { value: 'low', label: 'Low - Can wait for the right candidate', color: 'text-green-600' },
                            { value: 'medium', label: 'Medium - Need to fill within 2-4 weeks', color: 'text-yellow-600' },
                            { value: 'high', label: 'High - Urgent hiring need, ASAP', color: 'text-red-600' }
                        ].map((option) => (
                            <label key={option.value} className="flex items-center">
                                <input
                                    type="radio"
                                    name="urgencyLevel"
                                    value={option.value}
                                    checked={jobData.urgencyLevel === option.value}
                                    onChange={(e) => handleJobDataChange('urgencyLevel', e.target.value)}
                                    className="mr-3 text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                                />
                                <span className={`${option.color} dark:text-gray-300 font-medium`}>{option.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Job Description
                    </label>
                    <textarea
                        value={jobData.description}
                        onChange={(e) => handleJobDataChange('description', e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                        placeholder="Describe the role, responsibilities, and work environment..."
                    />
                </div>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Requirements & Licenses</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Define the qualifications and experience needed. Be specific but not overly restrictive.
            </p>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Experience Level *
                    </label>
                    <select
                        value={jobData.experienceLevel}
                        onChange={(e) => handleJobDataChange('experienceLevel', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Select experience level</option>
                        {experienceLevels.map(level => (
                            <option key={level} value={level}>{level}</option>
                        ))}
                    </select>
                </div>

                {/* License Requirements */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Required Licenses
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={jobData.licenseRequirements.join(', ')}
                            onChange={() => { }} // Read-only display
                            onFocus={() => setLicenseDropdownOpen(true)}
                            onBlur={() => {
                                setTimeout(() => setLicenseDropdownOpen(false), 200);
                            }}
                            placeholder="Select required licenses..."
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            readOnly
                        />
                        {licenseDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                {(licensesByTrade[jobData.trade as keyof typeof licensesByTrade] || []).map((license) => (
                                    <div
                                        key={license}
                                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (jobData.licenseRequirements.includes(license)) {
                                                handleArrayRemove('licenseRequirements', license);
                                            } else {
                                                handleArrayAdd('licenseRequirements', license);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.licenseRequirements.includes(license)
                                                ? 'bg-blue-600 border-blue-600 text-white'
                                                : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {jobData.licenseRequirements.includes(license) && '✓'}
                                            </div>
                                            <span className="text-sm">{license}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {jobData.licenseRequirements.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.licenseRequirements.map((license) => (
                                <span
                                    key={license}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200"
                                >
                                    {license}
                                    <button
                                        onClick={() => handleArrayRemove('licenseRequirements', license)}
                                        className="ml-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Certifications */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Preferred Certifications
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={jobData.certifications.join(', ')}
                            onChange={() => { }} // Read-only display
                            onFocus={() => setCertificationDropdownOpen(true)}
                            onBlur={() => {
                                setTimeout(() => setCertificationDropdownOpen(false), 200);
                            }}
                            placeholder="Select preferred certifications..."
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            readOnly
                        />
                        {certificationDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                {(certificationsByTrade[jobData.trade as keyof typeof certificationsByTrade] || []).map((cert) => (
                                    <div
                                        key={cert}
                                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (jobData.certifications.includes(cert)) {
                                                handleArrayRemove('certifications', cert);
                                            } else {
                                                handleArrayAdd('certifications', cert);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.certifications.includes(cert)
                                                ? 'bg-green-600 border-green-600 text-white'
                                                : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {jobData.certifications.includes(cert) && '✓'}
                                            </div>
                                            <span className="text-sm">{cert}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {jobData.certifications.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.certifications.map((cert) => (
                                <span
                                    key={cert}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
                                >
                                    {cert}
                                    <button
                                        onClick={() => handleArrayRemove('certifications', cert)}
                                        className="ml-1 text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Safety Requirements */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Safety Requirements
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={jobData.safetyRequirements.join(', ')}
                            onChange={() => { }} // Read-only display
                            onFocus={() => setSafetyDropdownOpen(true)}
                            onBlur={() => {
                                setTimeout(() => setSafetyDropdownOpen(false), 200);
                            }}
                            placeholder="Select safety requirements..."
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            readOnly
                        />
                        {safetyDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                {['OSHA 10', 'OSHA 30', 'Safety Training', 'First Aid/CPR', 'Confined Space', 'Fall Protection', 'Hazmat', 'Lockout/Tagout'].map((safety) => (
                                    <div
                                        key={safety}
                                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (jobData.safetyRequirements.includes(safety)) {
                                                handleArrayRemove('safetyRequirements', safety);
                                            } else {
                                                handleArrayAdd('safetyRequirements', safety);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.safetyRequirements.includes(safety)
                                                ? 'bg-yellow-600 border-yellow-600 text-white'
                                                : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {jobData.safetyRequirements.includes(safety) && '✓'}
                                            </div>
                                            <span className="text-sm">{safety}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {jobData.safetyRequirements.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.safetyRequirements.map((safety) => (
                                <span
                                    key={safety}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200"
                                >
                                    {safety}
                                    <button
                                        onClick={() => handleArrayRemove('safetyRequirements', safety)}
                                        className="ml-1 text-yellow-600 dark:text-yellow-400 hover:text-yellow-800 dark:hover:text-yellow-200"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Physical Demands */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Physical Demands
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={jobData.physicalDemands.join(', ')}
                            onChange={() => { }} // Read-only display
                            onFocus={() => setPhysicalDropdownOpen(true)}
                            onBlur={() => {
                                setTimeout(() => setPhysicalDropdownOpen(false), 200);
                            }}
                            placeholder="Select physical demands..."
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            readOnly
                        />
                        {physicalDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                {['Heavy Lifting (50+ lbs)', 'Standing for long periods', 'Climbing ladders', 'Working at heights', 'Kneeling/Crouching', 'Working in tight spaces', 'Driving', 'Manual dexterity'].map((demand) => (
                                    <div
                                        key={demand}
                                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (jobData.physicalDemands.includes(demand)) {
                                                handleArrayRemove('physicalDemands', demand);
                                            } else {
                                                handleArrayAdd('physicalDemands', demand);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.physicalDemands.includes(demand)
                                                ? 'bg-purple-600 border-purple-600 text-white'
                                                : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {jobData.physicalDemands.includes(demand) && '✓'}
                                            </div>
                                            <span className="text-sm">{demand}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {jobData.physicalDemands.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.physicalDemands.map((demand) => (
                                <span
                                    key={demand}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200"
                                >
                                    {demand}
                                    <button
                                        onClick={() => handleArrayRemove('physicalDemands', demand)}
                                        className="ml-1 text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Background Checks */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Background Checks & Screening
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={(() => {
                                const checks = [];
                                if (jobData.backgroundCheckRequired) checks.push('Background Check');
                                if (jobData.drugTestRequired) checks.push('Drug Test');
                                if (jobData.drivingRecordCheck) checks.push('Driving Record Check');
                                return checks.join(', ');
                            })()}
                            readOnly
                            onClick={() => setBackgroundCheckDropdownOpen(!backgroundCheckDropdownOpen)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            placeholder="Select background checks..."
                        />
                        {backgroundCheckDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                <div
                                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleJobDataChange('backgroundCheckRequired', !jobData.backgroundCheckRequired);
                                    }}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.backgroundCheckRequired
                                            ? 'bg-blue-600 border-blue-600 text-white'
                                            : 'border-gray-300 dark:border-gray-500'
                                            }`}>
                                            {jobData.backgroundCheckRequired && '✓'}
                                        </div>
                                        <span className="text-sm">Background Check Required</span>
                                    </div>
                                </div>
                                <div
                                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleJobDataChange('drugTestRequired', !jobData.drugTestRequired);
                                    }}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.drugTestRequired
                                            ? 'bg-blue-600 border-blue-600 text-white'
                                            : 'border-gray-300 dark:border-gray-500'
                                            }`}>
                                            {jobData.drugTestRequired && '✓'}
                                        </div>
                                        <span className="text-sm">Drug Test Required</span>
                                    </div>
                                </div>
                                <div
                                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleJobDataChange('drivingRecordCheck', !jobData.drivingRecordCheck);
                                    }}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.drivingRecordCheck
                                            ? 'bg-blue-600 border-blue-600 text-white'
                                            : 'border-gray-300 dark:border-gray-500'
                                            }`}>
                                            {jobData.drivingRecordCheck && '✓'}
                                        </div>
                                        <span className="text-sm">Driving Record Check Required</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    {(() => {
                        const checks = [];
                        if (jobData.backgroundCheckRequired) checks.push('Background Check');
                        if (jobData.drugTestRequired) checks.push('Drug Test');
                        if (jobData.drivingRecordCheck) checks.push('Driving Record Check');
                        return checks.length > 0;
                    })() && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {jobData.backgroundCheckRequired && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                        Background Check
                                        <button
                                            type="button"
                                            onClick={() => handleJobDataChange('backgroundCheckRequired', false)}
                                            className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                )}
                                {jobData.drugTestRequired && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                        Drug Test
                                        <button
                                            type="button"
                                            onClick={() => handleJobDataChange('drugTestRequired', false)}
                                            className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                )}
                                {jobData.drivingRecordCheck && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                        Driving Record Check
                                        <button
                                            type="button"
                                            onClick={() => handleJobDataChange('drivingRecordCheck', false)}
                                            className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                )}
                            </div>
                        )}
                </div>

                {/* Custom Requirements */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Additional Requirements
                    </label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                        Add any other specific requirements not covered above (e.g., specific tools, software, languages, etc.)
                    </p>
                    <div className="space-y-2">
                        {jobData.additionalRequirements.map((req, index) => (
                            <div key={index} className="flex items-center">
                                <input
                                    type="text"
                                    value={req}
                                    onChange={(e) => {
                                        const newReqs = [...jobData.additionalRequirements];
                                        newReqs[index] = e.target.value;
                                        handleJobDataChange('additionalRequirements', newReqs);
                                    }}
                                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="e.g., Specific software, tools, languages..."
                                />
                                <button
                                    onClick={() => handleArrayRemove('additionalRequirements', req)}
                                    className="ml-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-md"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                        <button
                            onClick={() => handleArrayAdd('additionalRequirements', '')}
                            className="w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md text-gray-500 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500"
                        >
                            + Add Additional Requirement
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Work Details & Schedule</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Define compensation, schedule, and work arrangements for this position.
            </p>

            <div className="space-y-6">
                {/* Salary Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Minimum Salary *
                        </label>
                        <input
                            type="number"
                            value={jobData.salaryMin}
                            onChange={(e) => handleJobDataChange('salaryMin', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="50000"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Maximum Salary *
                        </label>
                        <input
                            type="number"
                            value={jobData.salaryMax}
                            onChange={(e) => handleJobDataChange('salaryMax', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="75000"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Pay Type
                    </label>
                    <div className="space-y-2">
                        {[
                            { value: 'hourly', label: 'Hourly' },
                            { value: 'salary', label: 'Salary' }
                        ].map((option) => (
                            <label key={option.value} className="flex items-center">
                                <input
                                    type="radio"
                                    name="payType"
                                    value={option.value}
                                    checked={jobData.payType === option.value}
                                    onChange={(e) => handleJobDataChange('payType', e.target.value)}
                                    className="mr-2 text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                                />
                                <span className="text-gray-700 dark:text-gray-300">{option.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Shift Patterns */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Shift Patterns *
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={jobData.shiftPatterns.join(', ')}
                            readOnly
                            onClick={() => setShiftDropdownOpen(!shiftDropdownOpen)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            placeholder="Select shift patterns..."
                        />
                        {shiftDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                {shiftOptions.map((shift) => (
                                    <div
                                        key={shift}
                                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (jobData.shiftPatterns.includes(shift)) {
                                                handleArrayRemove('shiftPatterns', shift);
                                            } else {
                                                handleArrayAdd('shiftPatterns', shift);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.shiftPatterns.includes(shift)
                                                ? 'bg-blue-600 border-blue-600 text-white'
                                                : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {jobData.shiftPatterns.includes(shift) && '✓'}
                                            </div>
                                            <span className="text-sm">{shift}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {jobData.shiftPatterns.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.shiftPatterns.map((shift) => (
                                <span
                                    key={shift}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                >
                                    {shift}
                                    <button
                                        type="button"
                                        onClick={() => handleArrayRemove('shiftPatterns', shift)}
                                        className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Work Schedule Details */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Work Schedule Requirements
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={jobData.workScheduleRequirements.join(', ')}
                            readOnly
                            onClick={() => setScheduleDropdownOpen(!scheduleDropdownOpen)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            placeholder="Select work schedule requirements..."
                        />
                        {scheduleDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                {['Overtime required', 'Weekend work required', 'Holiday work required', 'On-call requirements'].map((requirement) => (
                                    <div
                                        key={requirement}
                                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (jobData.workScheduleRequirements.includes(requirement)) {
                                                handleArrayRemove('workScheduleRequirements', requirement);
                                            } else {
                                                handleArrayAdd('workScheduleRequirements', requirement);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.workScheduleRequirements.includes(requirement)
                                                ? 'bg-green-600 border-green-600 text-white'
                                                : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {jobData.workScheduleRequirements.includes(requirement) && '✓'}
                                            </div>
                                            <span className="text-sm">{requirement}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {jobData.workScheduleRequirements.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.workScheduleRequirements.map((requirement) => (
                                <span
                                    key={requirement}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                >
                                    {requirement}
                                    <button
                                        type="button"
                                        onClick={() => handleArrayRemove('workScheduleRequirements', requirement)}
                                        className="ml-1 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Travel & Commute */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Commute Radius (miles)
                        </label>
                        <input
                            type="number"
                            value={jobData.commuteRadius}
                            onChange={(e) => handleJobDataChange('commuteRadius', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="25"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Travel Percentage
                        </label>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={jobData.travelPercentage}
                            onChange={(e) => handleJobDataChange('travelPercentage', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="0"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Max Travel Distance (miles)
                        </label>
                        <input
                            type="number"
                            value={jobData.maxTravelDistance}
                            onChange={(e) => handleJobDataChange('maxTravelDistance', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="50"
                        />
                    </div>
                    <div>
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.overnightTravel}
                                onChange={(e) => handleJobDataChange('overnightTravel', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-gray-700 dark:text-gray-300">Overnight travel required</span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderStep4 = () => {
        // Get trade-specific equipment from referential documents
        const getTradeSpecificEquipment = (trade: string): string[] => {
            const tradeData = {
                'Electrician': ['Multimeter', 'Wire Strippers', 'Conduit Bender', 'Cable Puller', 'Voltage Tester', 'Insulation Stripper'],
                'HVAC': ['Refrigerant Gauges', 'Manifold Set', 'Leak Detector', 'Thermometer', 'Pressure Gauge', 'Vacuum Pump'],
                'Plumber': ['Pipe Wrench', 'Plunger', 'Snake', 'Pipe Cutter', 'Torch', 'Flux'],
                'Welder': ['Welding Helmet', 'Welding Gloves', 'Chipping Hammer', 'Wire Brush', 'Clamps', 'Grinder'],
                'CDL': ['Logbook', 'GPS', 'Tire Gauge', 'Flashlight', 'Emergency Kit', 'Load Straps']
            };
            return tradeData[trade as keyof typeof tradeData] || [];
        };

        const tradeEquipment = getTradeSpecificEquipment(jobData.trade);

        return (
            <div>
                <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Equipment & Environment</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Specify equipment, tools, and work environment details based on referential documents.
                </p>

                <div className="space-y-6">
                    {/* Tools Provided - Simplified */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            Tools & Equipment
                        </label>
                        <div className="space-y-3">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={jobData.toolsProvided}
                                    onChange={(e) => handleJobDataChange('toolsProvided', e.target.checked)}
                                    className="mr-2"
                                />
                                <span className="text-gray-700 dark:text-gray-300">Tools provided by company</span>
                            </label>
                        </div>
                    </div>

                    {/* Trade-Specific Equipment List */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Required Equipment & Tools
                        </label>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Select equipment specific to {jobData.trade || 'this trade'} based on industry standards
                        </p>
                        <div className="relative dropdown-container">
                            <input
                                type="text"
                                value={jobData.equipmentList.join(', ')}
                                readOnly
                                onClick={() => setEquipmentDropdownOpen(!equipmentDropdownOpen)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                                placeholder="Select equipment..."
                            />
                            {equipmentDropdownOpen && (
                                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {tradeEquipment.map((equipment) => (
                                        <div
                                            key={equipment}
                                            className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                if (jobData.equipmentList.includes(equipment)) {
                                                    handleArrayRemove('equipmentList', equipment);
                                                } else {
                                                    handleArrayAdd('equipmentList', equipment);
                                                }
                                            }}
                                        >
                                            <div className="flex items-center">
                                                <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.equipmentList.includes(equipment)
                                                    ? 'bg-blue-600 border-blue-600 text-white'
                                                    : 'border-gray-300 dark:border-gray-500'
                                                    }`}>
                                                    {jobData.equipmentList.includes(equipment) && '✓'}
                                                </div>
                                                <span className="text-sm">{equipment}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {jobData.equipmentList.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {jobData.equipmentList.map((equipment) => (
                                    <span
                                        key={equipment}
                                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                    >
                                        {equipment}
                                        <button
                                            type="button"
                                            onClick={() => handleArrayRemove('equipmentList', equipment)}
                                            className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Benefits - Updated to match referential documents */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Benefits Offered *
                        </label>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Select benefits as they appear in the referential documents (e.g., "Health, 401(k), Bonus")
                        </p>
                        <div className="relative dropdown-container">
                            <input
                                type="text"
                                value={jobData.benefits.join(', ')}
                                readOnly
                                onClick={() => setBenefitsDropdownOpen(!benefitsDropdownOpen)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                                placeholder="Select benefits..."
                            />
                            {benefitsDropdownOpen && (
                                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {['Health', '401(k)', 'PTO', 'Bonus', 'Dental', 'Vision', 'Holiday Pay', 'Overtime Pay', 'Tool Allowance', 'Gas Card', 'Phone Allowance', 'Training/Education', 'Career Advancement'].map((benefit) => (
                                        <div
                                            key={benefit}
                                            className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                if (jobData.benefits.includes(benefit)) {
                                                    handleArrayRemove('benefits', benefit);
                                                } else {
                                                    handleArrayAdd('benefits', benefit);
                                                }
                                            }}
                                        >
                                            <div className="flex items-center">
                                                <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.benefits.includes(benefit)
                                                    ? 'bg-green-600 border-green-600 text-white'
                                                    : 'border-gray-300 dark:border-gray-500'
                                                    }`}>
                                                    {jobData.benefits.includes(benefit) && '✓'}
                                                </div>
                                                <span className="text-sm">{benefit}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {jobData.benefits.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {jobData.benefits.map((benefit) => (
                                    <span
                                        key={benefit}
                                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                    >
                                        {benefit}
                                        <button
                                            type="button"
                                            onClick={() => handleArrayRemove('benefits', benefit)}
                                            className="ml-1 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Safety Rating - New field from referential documents */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Safety Rating
                        </label>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Company safety rating as defined in referential documents
                        </p>
                        <select
                            value={jobData.safetyRating}
                            onChange={(e) => handleJobDataChange('safetyRating', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Select safety rating</option>
                            <option value="OSHA Gold">OSHA Gold</option>
                            <option value="OSHA Silver">OSHA Silver</option>
                            <option value="OSHA Bronze">OSHA Bronze</option>
                        </select>
                    </div>

                    {/* Weather Conditions */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Weather Conditions
                        </label>
                        <div className="relative dropdown-container">
                            <input
                                type="text"
                                value={jobData.weatherConditions.join(', ')}
                                readOnly
                                onClick={() => setWeatherDropdownOpen(!weatherDropdownOpen)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                                placeholder="Select weather conditions..."
                            />
                            {weatherDropdownOpen && (
                                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                    {['Hot Weather', 'Cold Weather', 'Rain', 'Snow', 'Wind', 'Humidity', 'Indoor Climate Controlled', 'Outdoor Exposure'].map((condition) => (
                                        <div
                                            key={condition}
                                            className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                if (jobData.weatherConditions.includes(condition)) {
                                                    handleArrayRemove('weatherConditions', condition);
                                                } else {
                                                    handleArrayAdd('weatherConditions', condition);
                                                }
                                            }}
                                        >
                                            <div className="flex items-center">
                                                <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.weatherConditions.includes(condition)
                                                    ? 'bg-yellow-600 border-yellow-600 text-white'
                                                    : 'border-gray-300 dark:border-gray-500'
                                                    }`}>
                                                    {jobData.weatherConditions.includes(condition) && '✓'}
                                                </div>
                                                <span className="text-sm">{condition}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {jobData.weatherConditions.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {jobData.weatherConditions.map((condition) => (
                                    <span
                                        key={condition}
                                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                    >
                                        {condition}
                                        <button
                                            type="button"
                                            onClick={() => handleArrayRemove('weatherConditions', condition)}
                                            className="ml-1 text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderStep5 = () => (
        <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Interview & Screening</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Define the interview process and screening requirements.
            </p>

            <div className="space-y-6">
                {/* Interview Stages */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Interview Stages *
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={jobData.interviewStages.join(', ')}
                            readOnly
                            onClick={() => setInterviewStagesDropdownOpen(!interviewStagesDropdownOpen)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            placeholder="Select interview stages..."
                        />
                        {interviewStagesDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                {['Phone Screening', 'Video Interview', 'In-Person Interview', 'Panel Interview', 'Technical Test', 'Practical Test', 'Reference Check', 'Final Interview'].map((stage) => (
                                    <div
                                        key={stage}
                                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (jobData.interviewStages.includes(stage)) {
                                                handleArrayRemove('interviewStages', stage);
                                            } else {
                                                handleArrayAdd('interviewStages', stage);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.interviewStages.includes(stage)
                                                ? 'bg-purple-600 border-purple-600 text-white'
                                                : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {jobData.interviewStages.includes(stage) && '✓'}
                                            </div>
                                            <span className="text-sm">{stage}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {jobData.interviewStages.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {jobData.interviewStages.map((stage) => (
                                <span
                                    key={stage}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                                >
                                    {stage}
                                    <button
                                        type="button"
                                        onClick={() => handleArrayRemove('interviewStages', stage)}
                                        className="ml-1 text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Interview Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Interview Length (minutes)
                        </label>
                        <input
                            type="number"
                            value={jobData.interviewLength}
                            onChange={(e) => handleJobDataChange('interviewLength', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="60"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Response SLA (hours) *
                        </label>
                        <input
                            type="number"
                            value={jobData.responseSLA}
                            onChange={(e) => handleJobDataChange('responseSLA', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="24"
                        />
                    </div>
                </div>

                {/* Skills Testing */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Skills Testing Requirements
                    </label>
                    <div className="relative dropdown-container">
                        <input
                            type="text"
                            value={(() => {
                                const tests = [];
                                if (jobData.skillsTestRequired) tests.push('Skills Test');
                                if (jobData.practicalTestRequired) tests.push('Practical Test');
                                return tests.join(', ');
                            })()}
                            readOnly
                            onClick={() => setSkillsTestDropdownOpen(!skillsTestDropdownOpen)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white cursor-pointer"
                            placeholder="Select test requirements..."
                        />
                        {skillsTestDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                <div
                                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleJobDataChange('skillsTestRequired', !jobData.skillsTestRequired);
                                    }}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.skillsTestRequired
                                            ? 'bg-blue-600 border-blue-600 text-white'
                                            : 'border-gray-300 dark:border-gray-500'
                                            }`}>
                                            {jobData.skillsTestRequired && '✓'}
                                        </div>
                                        <span className="text-sm">Skills Test Required</span>
                                    </div>
                                </div>
                                <div
                                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleJobDataChange('practicalTestRequired', !jobData.practicalTestRequired);
                                    }}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center text-xs font-bold ${jobData.practicalTestRequired
                                            ? 'bg-blue-600 border-blue-600 text-white'
                                            : 'border-gray-300 dark:border-gray-500'
                                            }`}>
                                            {jobData.practicalTestRequired && '✓'}
                                        </div>
                                        <span className="text-sm">Practical/Hands-on Test Required</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    {(() => {
                        const tests = [];
                        if (jobData.skillsTestRequired) tests.push('Skills Test');
                        if (jobData.practicalTestRequired) tests.push('Practical Test');
                        return tests.length > 0;
                    })() && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {jobData.skillsTestRequired && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                        Skills Test
                                        <button
                                            type="button"
                                            onClick={() => handleJobDataChange('skillsTestRequired', false)}
                                            className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                )}
                                {jobData.practicalTestRequired && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                        Practical Test
                                        <button
                                            type="button"
                                            onClick={() => handleJobDataChange('practicalTestRequired', false)}
                                            className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                        >
                                            ×
                                        </button>
                                    </span>
                                )}
                            </div>
                        )}
                </div>

                {/* Reference Requirements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Number of References Required
                        </label>
                        <input
                            type="number"
                            min="0"
                            max="5"
                            value={jobData.referenceCount}
                            onChange={(e) => handleJobDataChange('referenceCount', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Decision Timeline (days)
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="30"
                            value={jobData.decisionTimeline}
                            onChange={(e) => handleJobDataChange('decisionTimeline', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="7"
                        />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderStep6 = () => (
        <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Review & Post</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Review your job posting and apply AI optimizations before publishing.
            </p>

            {isLoading ? (
                <div className="text-center py-8">
                    <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                        <span className="sr-only">Loading...</span>
                    </div>
                    <p className="mt-3 text-gray-600 dark:text-gray-300">Analyzing market data...</p>
                </div>
            ) : marketInsights ? (
                <div className="space-y-6">
                    {/* Market Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                            <h4 className="font-medium text-blue-900 dark:text-blue-300">Candidate Pool</h4>
                            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{marketInsights.candidatePoolSize}</p>
                            <p className="text-sm text-blue-700 dark:text-blue-300">Available candidates</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                            <h4 className="font-medium text-green-900 dark:text-green-300">Avg Match Score</h4>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{marketInsights.avgMatchScore}%</p>
                            <p className="text-sm text-green-700 dark:text-green-300">Expected compatibility</p>
                        </div>
                        <div className={`p-4 rounded-lg ${marketInsights.competitiveness === 'High' ? 'bg-red-50 dark:bg-red-900/20' :
                            marketInsights.competitiveness === 'Medium' ? 'bg-yellow-50 dark:bg-yellow-900/20' :
                                'bg-green-50 dark:bg-green-900/20'
                            }`}>
                            <h4 className={`font-medium ${marketInsights.competitiveness === 'High' ? 'text-red-900 dark:text-red-300' :
                                marketInsights.competitiveness === 'Medium' ? 'text-yellow-900 dark:text-yellow-300' :
                                    'text-green-900 dark:text-green-300'
                                }`}>Competition</h4>
                            <p className={`text-2xl font-bold ${marketInsights.competitiveness === 'High' ? 'text-red-600 dark:text-red-400' :
                                marketInsights.competitiveness === 'Medium' ? 'text-yellow-600 dark:text-yellow-400' :
                                    'text-green-600 dark:text-green-400'
                                }`}>{marketInsights.competitiveness}</p>
                            <p className={`text-sm ${marketInsights.competitiveness === 'High' ? 'text-red-700 dark:text-red-300' :
                                marketInsights.competitiveness === 'Medium' ? 'text-yellow-700 dark:text-yellow-300' :
                                    'text-green-700 dark:text-green-300'
                                }`}>Market competition</p>
                        </div>
                    </div>

                    {/* Job Summary */}
                    <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                        <h4 className="font-medium text-gray-900 dark:text-white mb-4">Job Posting Summary</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-600 dark:text-gray-400">Position:</span>
                                <span className="ml-2 font-medium text-gray-900 dark:text-white">{jobData.title}</span>
                            </div>
                            <div>
                                <span className="text-gray-600 dark:text-gray-400">Trade:</span>
                                <span className="ml-2 font-medium text-gray-900 dark:text-white">{jobData.trade}</span>
                            </div>
                            <div>
                                <span className="text-gray-600 dark:text-gray-400">Location:</span>
                                <span className="ml-2 font-medium text-gray-900 dark:text-white">{jobData.location}</span>
                            </div>
                            <div>
                                <span className="text-gray-600 dark:text-gray-400">Salary Range:</span>
                                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                                    ${jobData.salaryMin?.toLocaleString()} - ${jobData.salaryMax?.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* AI Optimizations */}
                    {!jobData.optimizationApplied && (
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg">
                            <h4 className="font-medium text-yellow-900 dark:text-yellow-300 mb-3">💡 AI Optimization Available</h4>
                            <p className="text-yellow-800 dark:text-yellow-200 mb-4">
                                Apply AI-powered optimizations to improve your job posting performance.
                            </p>
                            <button
                                onClick={applyOptimizations}
                                className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors"
                            >
                                Apply Optimizations
                            </button>
                        </div>
                    )}

                    {jobData.optimizationApplied && (
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-lg">
                            <h4 className="font-medium text-green-900 dark:text-green-300 mb-2">✅ Optimizations Applied</h4>
                            <p className="text-green-800 dark:text-green-200">
                                Your job posting has been optimized for better candidate attraction and matching.
                            </p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <p>Complete the previous steps to see market insights</p>
                </div>
            )}
        </div>
    );

    return (
        <div className="enhanced-job-posting-wizard max-w-7xl mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen p-6">
            {renderProgressBar()}

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                {renderErrors()}

                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}
                {currentStep === 3 && renderStep3()}
                {currentStep === 4 && renderStep4()}
                {currentStep === 5 && renderStep5()}
                {currentStep === 6 && (
                    <div>
                        <JobQuadrantRequirements
                            data={{
                                qIntrinsic: jobData.qIntrinsic,
                                qGrowth: jobData.qGrowth,
                                qStability: jobData.qStability,
                                qSwitching: jobData.qSwitching,
                            }}
                            onChange={(field, value) => setJobData({ ...jobData, [field]: value })}
                        />
                    </div>
                )}
                {currentStep === 7 && renderStep6()}

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={handleBack}
                        disabled={currentStep === 1}
                        className={`px-6 py-2 rounded-md font-medium ${currentStep === 1
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                            : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500'
                            }`}
                    >
                        Previous
                    </button>

                    {currentStep < 7 ? (
                        <button
                            onClick={handleNext}
                            disabled={!isCurrentStepValid}
                            className={`px-6 py-2 rounded-md font-medium ${!isCurrentStepValid
                                ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                : 'bg-blue-600 dark:bg-blue-700 text-white hover:bg-blue-700 dark:hover:bg-blue-600'
                                }`}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={saving || !isCurrentStepValid}
                            className={`px-6 py-2 rounded-md font-medium ${saving || !isCurrentStepValid
                                ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                : 'bg-green-600 dark:bg-green-700 text-white hover:bg-green-700 dark:hover:bg-green-600'
                                }`}
                        >
                            {saving
                                ? (isEditMode ? 'Updating...' : 'Publishing...')
                                : (isEditMode ? 'Update Job' : 'Publish Job')
                            }
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
