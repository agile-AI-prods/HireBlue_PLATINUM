"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SoftSkillsSelection from '@/components/common/SoftSkillsSelection';

interface JobData {
    title: string;
    trade: string;
    industry: string;
    location: string;
    salaryMin: number;
    salaryMax: number;
    experienceLevel: string;
    shiftPatterns: string[];
    urgencyLevel: string;
    description: string;
    requirements: string[];
    benefits: string[];
    // Enhanced fields from old onboarding
    licenseRequirements: string[];
    certifications: string[];
    payType: 'hourly' | 'salary';
    commuteRadius: number;
    interviewStages: string[];
    interviewLength: number;
    responseSLA: number;
    remotePolicy: 'onsite' | 'hybrid' | 'remote';
    // Quadrant scores for matching
    qIntrinsic: number;
    qGrowth: number;
    qStability: number;
    qSwitching: number;
    useCompanyCulture: boolean; // Whether to inherit from employer culture
    // Excel Vision - New Fields
    benefitsOffered: string[];
    hiringUrgency: 'immediate' | '30days' | 'pipeline';
    companySize: string;
    avgTenure: string;
    cultureNotes: string;
    // Soft Skills
    desiredSoftSkills: string[];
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
}

export function JobPostingWizard() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [jobData, setJobData] = useState<JobData>({
        title: '',
        trade: '',
        industry: '',
        location: '',
        salaryMin: 0,
        salaryMax: 0,
        experienceLevel: '',
        shiftPatterns: [],
        urgencyLevel: 'normal',
        description: '',
        requirements: [],
        benefits: [],
        // Enhanced fields defaults
        licenseRequirements: [],
        certifications: [],
        payType: 'hourly',
        commuteRadius: 25,
        interviewStages: ['phone', 'in-person'],
        interviewLength: 60,
        responseSLA: 24,
        remotePolicy: 'onsite',
        // Quadrant defaults
        qIntrinsic: 3.0,
        qGrowth: 3.0,
        qStability: 3.0,
        qSwitching: 3.0,
        useCompanyCulture: true,
        // Excel Vision - New Fields
        benefitsOffered: [],
        hiringUrgency: 'pipeline',
        companySize: '',
        avgTenure: '',
        cultureNotes: '',
        // Soft Skills
        desiredSoftSkills: []
    });
    const [marketInsights, setMarketInsights] = useState<MarketInsights | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const steps = [
        { number: 1, title: 'Job Basics', description: 'Title, trade, and location' },
        { number: 2, title: 'Requirements & Licenses', description: 'Skills, experience, and certifications' },
        { number: 3, title: 'Market Analysis', description: 'Salary and competition insights' },
        { number: 4, title: 'Work Arrangement', description: 'Compensation, schedule, and remote policy' },
        { number: 5, title: 'Job Culture Profile', description: 'Define work environment and values' },
        { number: 6, title: 'Interview Process', description: 'Hiring workflow and timeline' },
        { number: 7, title: 'Review & Post', description: 'Final optimization and publish' }
    ];

    const trades = ['Electrician', 'Plumber', 'HVAC', 'Welder', 'CDL Driver'];
    const industries = ['Construction', 'Energy', 'Manufacturing', 'Facilities', 'Logistics'];
    const experienceLevels = ['Entry Level', 'Journeyman', 'Senior', 'Master'];
    const shiftOptions = ['Day (6AM-2PM)', 'Swing (2PM-10PM)', 'Night (10PM-6AM)', 'Weekend'];

    useEffect(() => {
        if (currentStep >= 3 && jobData.trade && jobData.industry && jobData.location) {
            fetchMarketInsights();
        }
    }, [currentStep, jobData.trade, jobData.industry, jobData.location]);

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
                    salaryRange: { min: jobData.salaryMin, max: jobData.salaryMax }
                })
            });

            if (response.ok) {
                const insights = await response.json();
                setMarketInsights(insights);
            }
        } catch (error) {
            console.error('Failed to fetch market insights:', error);
        }
        setIsLoading(false);
    };

    const handleNext = () => {
        if (currentStep < steps.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleJobDataChange = (field: keyof JobData, value: any) => {
        setJobData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(jobData)
            });

            if (response.ok) {
                router.push('/employers-dashboard/jobs');
            }
        } catch (error) {
            console.error('Failed to create job:', error);
        }
        setIsLoading(false);
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return renderJobBasics();
            case 2:
                return renderRequirements();
            case 3:
                return renderMarketAnalysis();
            case 4:
                return renderCandidatePool();
            case 5:
                return renderCultureProfile();
            case 6:
                return renderOptimization();
            case 7:
                return renderReviewAndPost();
            default:
                return null;
        }
    };

    const renderJobBasics = () => (
        <div className="default-form">
            <div className="row">
                <div className="form-group col-lg-6 col-md-12">
                    <label>Job Title *</label>
                    <input
                        type="text"
                        name="title"
                        placeholder="e.g., Senior Electrician"
                        value={jobData.title}
                        onChange={(e) => handleJobDataChange('title', e.target.value)}
                        required
                    />
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Trade *</label>
                    <select
                        name="trade"
                        value={jobData.trade}
                        onChange={(e) => handleJobDataChange('trade', e.target.value)}
                        required
                    >
                        <option value="">Select Trade</option>
                        {trades.map(trade => (
                            <option key={trade} value={trade}>{trade}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Industry *</label>
                    <select
                        name="industry"
                        value={jobData.industry}
                        onChange={(e) => handleJobDataChange('industry', e.target.value)}
                        required
                    >
                        <option value="">Select Industry</option>
                        {industries.map(industry => (
                            <option key={industry} value={industry}>{industry}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Location *</label>
                    <input
                        type="text"
                        name="location"
                        placeholder="City, State"
                        value={jobData.location}
                        onChange={(e) => handleJobDataChange('location', e.target.value)}
                        required
                    />
                </div>

                <div className="form-group col-lg-12">
                    <label>Job Description</label>
                    <textarea
                        name="description"
                        placeholder="Describe the role, responsibilities, and what makes this opportunity great..."
                        rows={6}
                        value={jobData.description}
                        onChange={(e) => handleJobDataChange('description', e.target.value)}
                    />
                </div>
            </div>
        </div>
    );

    const renderRequirements = () => (
        <div className="default-form">
            <div className="row">
                <div className="form-group col-lg-6 col-md-12">
                    <label>Experience Level Required *</label>
                    <select
                        name="experienceLevel"
                        value={jobData.experienceLevel}
                        onChange={(e) => handleJobDataChange('experienceLevel', e.target.value)}
                        required
                    >
                        <option value="">Select Experience Level</option>
                        {experienceLevels.map(level => (
                            <option key={level} value={level}>{level}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Urgency Level *</label>
                    <select
                        name="urgencyLevel"
                        value={jobData.urgencyLevel}
                        onChange={(e) => handleJobDataChange('urgencyLevel', e.target.value)}
                    >
                        <option value="low">Low - 30+ days</option>
                        <option value="normal">Normal - 2-4 weeks</option>
                        <option value="high">High - Within 2 weeks</option>
                        <option value="urgent">Urgent - ASAP</option>
                    </select>
                </div>

                <div className="form-group col-lg-12">
                    <label>Shift Patterns *</label>
                    <div className="checkboxes">
                        {shiftOptions.map(shift => (
                            <label key={shift} className="checkbox">
                                <input
                                    type="checkbox"
                                    checked={jobData.shiftPatterns.includes(shift)}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            handleJobDataChange('shiftPatterns', [...jobData.shiftPatterns, shift]);
                                        } else {
                                            handleJobDataChange('shiftPatterns', jobData.shiftPatterns.filter(s => s !== shift));
                                        }
                                    }}
                                />
                                <span className="checkmark"></span>
                                {shift}
                            </label>
                        ))}
                    </div>
                </div>

                <div className="form-group col-lg-12">
                    <label>Desired Soft Skills</label>
                    <p className="form-text">Select the soft skills that are most important for this position. These will be used to match candidates.</p>
                    <div className="mt-3">
                        <SoftSkillsSelection
                            selectedSkills={jobData.desiredSoftSkills || []}
                            onSkillsChange={(skills) => handleJobDataChange('desiredSoftSkills', skills)}
                            maxSkills={5}
                            required={false}
                            showCategories={true}
                        />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderMarketAnalysis = () => (
        <div className="default-form">
            <div className="row">
                <div className="form-group col-lg-6 col-md-12">
                    <label>Minimum Salary ($)</label>
                    <input
                        type="number"
                        name="salaryMin"
                        placeholder="45000"
                        value={jobData.salaryMin || ''}
                        onChange={(e) => handleJobDataChange('salaryMin', parseInt(e.target.value) || 0)}
                    />
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Maximum Salary ($)</label>
                    <input
                        type="number"
                        name="salaryMax"
                        placeholder="75000"
                        value={jobData.salaryMax || ''}
                        onChange={(e) => handleJobDataChange('salaryMax', parseInt(e.target.value) || 0)}
                    />
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Hiring Urgency *</label>
                    <select
                        name="hiringUrgency"
                        value={jobData.hiringUrgency}
                        onChange={(e) => handleJobDataChange('hiringUrgency', e.target.value as any)}
                        className="form-select"
                    >
                        <option value="immediate">Immediate (Need now)</option>
                        <option value="30days">30 Days (Need within a month)</option>
                        <option value="pipeline">Pipeline (Building talent pool)</option>
                    </select>
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Company Size</label>
                    <select
                        name="companySize"
                        value={jobData.companySize}
                        onChange={(e) => handleJobDataChange('companySize', e.target.value)}
                        className="form-select"
                    >
                        <option value="">Select size...</option>
                        <option value="small">Small (1-50 employees)</option>
                        <option value="medium">Medium (51-500 employees)</option>
                        <option value="large">Large (501-5000 employees)</option>
                        <option value="enterprise">Enterprise (5000+ employees)</option>
                    </select>
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Average Employee Tenure</label>
                    <select
                        name="avgTenure"
                        value={jobData.avgTenure}
                        onChange={(e) => handleJobDataChange('avgTenure', e.target.value)}
                        className="form-select"
                    >
                        <option value="">Select tenure...</option>
                        <option value="< 1 year">Less than 1 year</option>
                        <option value="1-2 years">1-2 years</option>
                        <option value="2-3 years">2-3 years</option>
                        <option value="3-5 years">3-5 years</option>
                        <option value="5+ years">5+ years</option>
                    </select>
                </div>

                <div className="form-group col-lg-6 col-md-12">
                    <label>Benefits Offered *</label>
                    <div className="checkboxes">
                        {['Health Insurance', '401(k)', 'PTO', 'Bonus', 'Dental', 'Vision', 'Life Insurance', 'Tuition Reimbursement'].map(benefit => (
                            <label key={benefit} className="checkbox">
                                <input
                                    type="checkbox"
                                    checked={jobData.benefitsOffered.includes(benefit)}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            handleJobDataChange('benefitsOffered', [...jobData.benefitsOffered, benefit]);
                                        } else {
                                            handleJobDataChange('benefitsOffered', jobData.benefitsOffered.filter(b => b !== benefit));
                                        }
                                    }}
                                />
                                <span className="checkmark"></span>
                                {benefit}
                            </label>
                        ))}
                    </div>
                </div>

                <div className="form-group col-lg-12">
                    <label>Company Culture Notes (Optional)</label>
                    <textarea
                        name="cultureNotes"
                        rows={4}
                        placeholder="Describe your company culture, work environment, team dynamics..."
                        value={jobData.cultureNotes}
                        onChange={(e) => handleJobDataChange('cultureNotes', e.target.value)}
                        className="form-control"
                    />
                </div>
            </div>

            {marketInsights && (
                <div className="market-insights">
                    <h4>📊 Market Intelligence</h4>

                    <div className="insight-cards">
                        <div className="insight-card">
                            <h5>Candidate Pool</h5>
                            <div className="metric">{marketInsights.candidatePoolSize}</div>
                            <div className="label">Available Candidates</div>
                        </div>

                        <div className="insight-card">
                            <h5>Competition</h5>
                            <div className={`metric ${marketInsights.competitiveness.toLowerCase()}`}>
                                {marketInsights.competitiveness}
                            </div>
                            <div className="label">Market Competition</div>
                        </div>

                        <div className="insight-card">
                            <h5>Salary Benchmark</h5>
                            <div className="metric">
                                ${marketInsights.salaryBenchmark.min.toLocaleString()}-
                                ${marketInsights.salaryBenchmark.max.toLocaleString()}
                            </div>
                            <div className="label">Market Range</div>
                        </div>

                        <div className="insight-card">
                            <h5>Response Rate</h5>
                            <div className="metric">{marketInsights.expectedResponseRate}%</div>
                            <div className="label">Expected Applications</div>
                        </div>
                    </div>

                    {marketInsights.recommendedAdjustments.length > 0 && (
                        <div className="recommendations">
                            <h5>💡 Recommendations</h5>
                            <ul>
                                {marketInsights.recommendedAdjustments.map((rec, index) => (
                                    <li key={index}>{rec}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );

    const renderCandidatePool = () => (
        <div className="candidate-pool-preview">
            <h4>🎯 Candidate Pool Preview</h4>
            <p>Here's a preview of candidates who might be a good fit for this role:</p>

            <div className="pool-stats">
                <div className="stat">
                    <span className="number">23</span>
                    <span className="label">Excellent Matches (85%+)</span>
                </div>
                <div className="stat">
                    <span className="number">47</span>
                    <span className="label">Good Matches (70-84%)</span>
                </div>
                <div className="stat">
                    <span className="number">112</span>
                    <span className="label">Total Potential Candidates</span>
                </div>
            </div>

            <div className="candidate-samples">
                <h5>Top Match Candidates</h5>
                <div className="sample-cards">
                    {/* Sample candidate cards would be rendered here */}
                    <div className="sample-card">
                        <div className="match-score">94%</div>
                        <div className="candidate-info">
                            <h6>John S.</h6>
                            <div>Master Electrician, 8 years</div>
                            <div>Dallas, TX</div>
                            <div className="tags">
                                <span>Available Now</span>
                                <span>Licensed</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderCultureProfile = () => (
        <div className="default-form">
            <div className="culture-profile-section">
                <div className="section-header mb-4">
                    <h4 className="text-xl font-semibold mb-2">🎯 Job Culture Profile</h4>
                    <p className="text-gray-600 dark:text-gray-400">
                        Define the work environment and values for this position. This helps match candidates whose motivations align with the role.
                    </p>
                </div>

                {/* Option to use company culture */}
                <div className="form-group col-lg-12 mb-4">
                    <label className="checkbox-label flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                        <input
                            type="checkbox"
                            checked={jobData.useCompanyCulture}
                            onChange={(e) => handleJobDataChange('useCompanyCulture', e.target.checked)}
                            className="w-5 h-5"
                        />
                        <div>
                            <div className="font-semibold">Use Company Culture Profile</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Inherit quadrant scores from your company's overall culture assessment
                            </div>
                        </div>
                    </label>
                </div>

                {!jobData.useCompanyCulture && (
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                                <h5 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                                    Rate each factor on a scale of 1-5
                                </h5>
                                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                                    <li>• <strong>1-2:</strong> Low importance or rare occurrence</li>
                                    <li>• <strong>3:</strong> Moderate - balanced mix</li>
                                    <li>• <strong>4-5:</strong> High importance or frequent occurrence</li>
                                </ul>
                            </div>
                        </div>

                        {/* Intrinsic Drive */}
                        <div className="col-lg-12 mb-4">
                            <div className="quadrant-card p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h5 className="font-semibold text-purple-900 dark:text-purple-100">
                                            💡 Intrinsic Drive & Problem Solving
                                        </h5>
                                        <p className="text-sm text-purple-700 dark:text-purple-300 mt-1">
                                            How much does this role involve independent thinking, creative problem-solving, and intellectual challenge?
                                        </p>
                                    </div>
                                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                                        {jobData.qIntrinsic.toFixed(1)}
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="5"
                                    step="0.1"
                                    value={jobData.qIntrinsic}
                                    onChange={(e) => handleJobDataChange('qIntrinsic', parseFloat(e.target.value))}
                                    className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer dark:bg-purple-700"
                                />
                                <div className="flex justify-between text-xs text-purple-600 dark:text-purple-400 mt-2">
                                    <span>Routine tasks</span>
                                    <span>Complex problem-solving</span>
                                </div>
                            </div>
                        </div>

                        {/* Growth Values */}
                        <div className="col-lg-12 mb-4">
                            <div className="quadrant-card p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h5 className="font-semibold text-green-900 dark:text-green-100">
                                            📈 Growth & Learning Opportunities
                                        </h5>
                                        <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                                            Does this role offer skill development, career advancement, and continuous learning?
                                        </p>
                                    </div>
                                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                                        {jobData.qGrowth.toFixed(1)}
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="5"
                                    step="0.1"
                                    value={jobData.qGrowth}
                                    onChange={(e) => handleJobDataChange('qGrowth', parseFloat(e.target.value))}
                                    className="w-full h-2 bg-green-200 rounded-lg appearance-none cursor-pointer dark:bg-green-700"
                                />
                                <div className="flex justify-between text-xs text-green-600 dark:text-green-400 mt-2">
                                    <span>Limited advancement</span>
                                    <span>Strong growth path</span>
                                </div>
                            </div>
                        </div>

                        {/* Stability */}
                        <div className="col-lg-12 mb-4">
                            <div className="quadrant-card p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h5 className="font-semibold text-yellow-900 dark:text-yellow-100">
                                            🏛️ Stability & Predictability
                                        </h5>
                                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                                            How stable and predictable is the work schedule, environment, and job security?
                                        </p>
                                    </div>
                                    <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                                        {jobData.qStability.toFixed(1)}
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="5"
                                    step="0.1"
                                    value={jobData.qStability}
                                    onChange={(e) => handleJobDataChange('qStability', parseFloat(e.target.value))}
                                    className="w-full h-2 bg-yellow-200 rounded-lg appearance-none cursor-pointer dark:bg-yellow-700"
                                />
                                <div className="flex justify-between text-xs text-yellow-600 dark:text-yellow-400 mt-2">
                                    <span>Variable schedule</span>
                                    <span>Very stable routine</span>
                                </div>
                            </div>
                        </div>

                        {/* Social/Switching */}
                        <div className="col-lg-12 mb-4">
                            <div className="quadrant-card p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h5 className="font-semibold text-red-900 dark:text-red-100">
                                            🔄 Variety & Dynamic Environment
                                        </h5>
                                        <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                                            Does this role involve diverse tasks, changing environments, or frequent new challenges?
                                        </p>
                                    </div>
                                    <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                                        {jobData.qSwitching.toFixed(1)}
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="5"
                                    step="0.1"
                                    value={jobData.qSwitching}
                                    onChange={(e) => handleJobDataChange('qSwitching', parseFloat(e.target.value))}
                                    className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer dark:bg-red-700"
                                />
                                <div className="flex justify-between text-xs text-red-600 dark:text-red-400 mt-2">
                                    <span>Repetitive work</span>
                                    <span>Highly varied tasks</span>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-12">
                            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                <h6 className="font-semibold mb-2">💡 Tips for Setting Quadrant Scores</h6>
                                <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                                    <li>• Be honest about the role - better matches lead to better retention</li>
                                    <li>• Higher scores attract candidates who thrive in those conditions</li>
                                    <li>• Consider what makes someone successful in this specific position</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {jobData.useCompanyCulture && (
                    <div className="col-lg-12">
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <div>
                                    <h5 className="font-semibold text-green-900 dark:text-green-100">
                                        Using Company Culture Profile
                                    </h5>
                                    <p className="text-sm text-green-700 dark:text-green-300">
                                        This job will inherit your company's overall culture assessment scores for candidate matching.
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-4 gap-4 mt-4">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-purple-600">3.0</div>
                                    <div className="text-xs text-purple-800 dark:text-purple-300">Intrinsic</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-green-600">3.0</div>
                                    <div className="text-xs text-green-800 dark:text-green-300">Growth</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-yellow-600">3.0</div>
                                    <div className="text-xs text-yellow-800 dark:text-yellow-300">Stability</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-red-600">3.0</div>
                                    <div className="text-xs text-red-800 dark:text-red-300">Variety</div>
                                </div>
                            </div>
                            <p className="text-xs text-green-600 dark:text-green-400 mt-4 italic">
                                Note: If you haven't completed your company culture assessment, default values (3.0) will be used.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const renderOptimization = () => (
        <div className="optimization-panel">
            <h4>⚡ Optimization Suggestions</h4>

            <div className="optimization-cards">
                <div className="opt-card">
                    <h5>📈 Increase Visibility</h5>
                    <p>Add these keywords to attract 23% more qualified candidates:</p>
                    <div className="keywords">
                        <span className="keyword">Industrial electrical</span>
                        <span className="keyword">PLC programming</span>
                        <span className="keyword">Motor controls</span>
                    </div>
                </div>

                <div className="opt-card">
                    <h5>💰 Competitive Edge</h5>
                    <p>Your salary range is competitive. Consider highlighting these benefits:</p>
                    <ul>
                        <li>Health insurance</li>
                        <li>Tool allowance</li>
                        <li>Professional development</li>
                    </ul>
                </div>

                <div className="opt-card">
                    <h5>🎯 Better Targeting</h5>
                    <p>Expand your reach by including nearby areas:</p>
                    <div className="locations">
                        <span className="location">Fort Worth (+15 candidates)</span>
                        <span className="location">Arlington (+8 candidates)</span>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderReviewAndPost = () => (
        <div className="review-panel">
            <h4>📋 Review Your Job Posting</h4>

            <div className="job-preview">
                <div className="preview-section">
                    <h5>{jobData.title}</h5>
                    <div className="job-meta">
                        {jobData.trade} • {jobData.industry} • {jobData.location}
                    </div>

                    <div className="salary-range">
                        ${jobData.salaryMin?.toLocaleString()} - ${jobData.salaryMax?.toLocaleString()} annually
                    </div>

                    <div className="description">
                        {jobData.description}
                    </div>

                    <div className="requirements">
                        <h6>Requirements:</h6>
                        <ul>
                            <li>Experience Level: {jobData.experienceLevel}</li>
                            <li>Shifts: {jobData.shiftPatterns.join(', ')}</li>
                            <li>Urgency: {jobData.urgencyLevel}</li>
                        </ul>
                    </div>
                </div>

                <div className="posting-stats">
                    <h6>Expected Performance:</h6>
                    <div className="stat">Views: 150-200 in first week</div>
                    <div className="stat">Applications: 15-25 qualified candidates</div>
                    <div className="stat">Interview Ready: 3-5 top matches</div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="job-posting-wizard">
            {/* Progress Steps */}
            <div className="wizard-steps">
                {steps.map((step) => (
                    <div
                        key={step.number}
                        className={`step ${currentStep === step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''
                            }`}
                    >
                        <div className="step-number">{step.number}</div>
                        <div className="step-content">
                            <div className="step-title">{step.title}</div>
                            <div className="step-description">{step.description}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Step Content */}
            <div className="wizard-content">
                <div className="step-header">
                    <h3>{steps[currentStep - 1].title}</h3>
                    <p>{steps[currentStep - 1].description}</p>
                </div>

                <div className="step-body">
                    {renderStep()}
                </div>
            </div>

            {/* Navigation */}
            <div className="wizard-navigation">
                <button
                    type="button"
                    className="theme-btn btn-style-three"
                    onClick={handleBack}
                    disabled={currentStep === 1}
                >
                    ← Back
                </button>

                <div className="step-indicator">
                    Step {currentStep} of {steps.length}
                </div>

                {currentStep < steps.length ? (
                    <button
                        type="button"
                        className="theme-btn btn-style-one"
                        onClick={handleNext}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Loading...' : 'Next →'}
                    </button>
                ) : (
                    <button
                        type="button"
                        className="theme-btn btn-style-one"
                        onClick={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Posting...' : 'Post Job'}
                    </button>
                )}
            </div>
        </div>
    );
}
