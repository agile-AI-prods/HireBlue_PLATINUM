"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { INDUSTRIES, TRADES } from '@/data/trade-specific-data';

interface JobData {
    id?: string;
    title: string;
    trade: string;
    industry: string;
    location: string;
    description: string;
    salaryMin: number;
    salaryMax: number;
    payType: 'hourly' | 'salary';
    urgencyLevel: 'low' | 'medium' | 'high';
    workEnvironment: 'indoor' | 'outdoor' | 'mixed';
    workSchedule: 'full-time' | 'part-time' | 'contract' | 'temp';
    experienceLevel: string;
    backgroundCheckRequired: boolean;
    drugTestRequired: boolean;
    drivingRecordCheck: boolean;
    overtimeRequired: boolean;
    weekendWork: boolean;
    holidayWork: boolean;
    onCallRequirements: boolean;
    commuteRadius: number;
    travelPercentage: number;
    overnightTravel: boolean;
    maxTravelDistance: number;
    toolsProvided: boolean;
    safetyRating: 'OSHA Gold' | 'OSHA Silver' | 'OSHA Bronze' | '';
    interviewLength: number;
    responseSLA: number;
    skillsTestRequired: boolean;
    practicalTestRequired: boolean;
    referenceCount: number;
    decisionTimeline: number;
    status: string;
}

interface JobEditFormProps {
    initialJobData: JobData;
    onJobUpdate?: (jobData: JobData) => void;
}

export function JobEditForm({ initialJobData, onJobUpdate }: JobEditFormProps) {
    const router = useRouter();
    const [jobData, setJobData] = useState<JobData>(initialJobData);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    // Dropdown states
    const [industryDropdownOpen, setIndustryDropdownOpen] = useState(false);
    const [tradeDropdownOpen, setTradeDropdownOpen] = useState(false);
    const [industryInputValue, setIndustryInputValue] = useState(initialJobData.industry);
    const [tradeInputValue, setTradeInputValue] = useState(initialJobData.trade);

    // Handle click outside to close dropdowns
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Element;
            if (!target.closest('.dropdown-container')) {
                setIndustryDropdownOpen(false);
                setTradeDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputChange = (field: keyof JobData, value: any) => {
        setJobData(prev => ({ ...prev, [field]: value }));
    };

    const handleArrayChange = (field: keyof JobData, value: string[]) => {
        setJobData(prev => ({ ...prev, [field]: value }));
    };

    // Industry dropdown handlers
    const handleIndustrySelect = (industry: string) => {
        setJobData(prev => ({ ...prev, industry }));
        setIndustryInputValue('');
        setIndustryDropdownOpen(false);
    };

    const handleIndustryKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const customIndustry = industryInputValue.trim();
            if (customIndustry) {
                setJobData(prev => ({ ...prev, industry: customIndustry }));
                setIndustryInputValue('');
                setIndustryDropdownOpen(false);
            }
        }
    };

    // Trade dropdown handlers
    const handleTradeSelect = (trade: string) => {
        setJobData(prev => ({ ...prev, trade }));
        setTradeInputValue('');
        setTradeDropdownOpen(false);
    };

    const handleTradeKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const customTrade = tradeInputValue.trim();
            if (customTrade) {
                setJobData(prev => ({ ...prev, trade: customTrade }));
                setTradeInputValue('');
                setTradeDropdownOpen(false);
            }
        }
    };

    const validateForm = (): boolean => {
        const newErrors: string[] = [];

        if (!jobData.title.trim()) newErrors.push('Job title is required');
        if (!jobData.trade.trim()) newErrors.push('Trade is required');
        if (!jobData.industry.trim()) newErrors.push('Industry is required');
        if (!jobData.location.trim()) newErrors.push('Location is required');
        if (!jobData.description.trim()) newErrors.push('Description is required');
        if (jobData.salaryMin <= 0) newErrors.push('Minimum salary must be greater than 0');
        if (jobData.salaryMax <= jobData.salaryMin) newErrors.push('Maximum salary must be greater than minimum salary');

        setErrors(newErrors);
        return newErrors.length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setSaving(true);
        try {
            const response = await fetch(`/api/jobs/${jobData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(jobData)
            });

            if (response.ok) {
                const result = await response.json();
                if (onJobUpdate) {
                    onJobUpdate(result);
                } else {
                    router.push('/employers-dashboard/manage-jobs?updated=true');
                }
            } else {
                throw new Error('Failed to update job');
            }
        } catch (error) {
            setErrors(['Failed to update job. Please try again.']);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Error Messages */}
                {errors.length > 0 && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
                        <ul className="list-disc list-inside text-red-600 dark:text-red-400">
                            {errors.map((error, index) => (
                                <li key={index}>{error}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Basic Information */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Basic Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Job Title *
                            </label>
                            <input
                                type="text"
                                value={jobData.title}
                                onChange={(e) => handleInputChange('title', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                placeholder="e.g., Senior Electrician"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Trade *
                            </label>
                            <div className="dropdown-container relative">
                                <input
                                    type="text"
                                    value={tradeInputValue}
                                    onChange={(e) => setTradeInputValue(e.target.value)}
                                    onFocus={() => setTradeDropdownOpen(true)}
                                    onClick={() => setTradeDropdownOpen(true)}
                                    onKeyDown={handleTradeKeyDown}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Search or type trade..."
                                />

                                {tradeDropdownOpen && (
                                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                        {TRADES.filter(trade =>
                                            trade.toLowerCase().includes(tradeInputValue.toLowerCase())
                                        ).map((trade) => (
                                            <div
                                                key={trade}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleTradeSelect(trade);
                                                }}
                                                className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                            >
                                                {trade}
                                            </div>
                                        ))}
                                        {tradeInputValue && !TRADES.some(trade =>
                                            trade.toLowerCase() === tradeInputValue.toLowerCase()
                                        ) && (
                                                <div
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleTradeSelect(tradeInputValue);
                                                    }}
                                                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-blue-600 dark:text-blue-400 border-t border-gray-200 dark:border-gray-600"
                                                >
                                                    Add "{tradeInputValue}"
                                                </div>
                                            )}
                                    </div>
                                )}

                                {jobData.trade && (
                                    <div className="mt-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                            {jobData.trade}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Industry *
                            </label>
                            <div className="dropdown-container relative">
                                <input
                                    type="text"
                                    value={industryInputValue}
                                    onChange={(e) => setIndustryInputValue(e.target.value)}
                                    onFocus={() => setIndustryDropdownOpen(true)}
                                    onClick={() => setIndustryDropdownOpen(true)}
                                    onKeyDown={handleIndustryKeyDown}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Search or type industry..."
                                />

                                {industryDropdownOpen && (
                                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                        {INDUSTRIES.filter(industry =>
                                            industry.toLowerCase().includes(industryInputValue.toLowerCase())
                                        ).map((industry) => (
                                            <div
                                                key={industry}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleIndustrySelect(industry);
                                                }}
                                                className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-gray-900 dark:text-white"
                                            >
                                                {industry}
                                            </div>
                                        ))}
                                        {industryInputValue && !INDUSTRIES.some(industry =>
                                            industry.toLowerCase() === industryInputValue.toLowerCase()
                                        ) && (
                                                <div
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleIndustrySelect(industryInputValue);
                                                    }}
                                                    className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-blue-600 dark:text-blue-400 border-t border-gray-200 dark:border-gray-600"
                                                >
                                                    Add "{industryInputValue}"
                                                </div>
                                            )}
                                    </div>
                                )}

                                {jobData.industry && (
                                    <div className="mt-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                            {jobData.industry}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Location *
                            </label>
                            <input
                                type="text"
                                value={jobData.location}
                                onChange={(e) => handleInputChange('location', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                placeholder="e.g., New York, NY"
                            />
                        </div>
                    </div>

                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Job Description *
                        </label>
                        <textarea
                            value={jobData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Describe the job responsibilities and requirements..."
                        />
                    </div>
                </div>

                {/* Work Details */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Work Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Work Environment
                            </label>
                            <select
                                value={jobData.workEnvironment}
                                onChange={(e) => handleInputChange('workEnvironment', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="indoor">Indoor</option>
                                <option value="outdoor">Outdoor</option>
                                <option value="mixed">Mixed</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Work Schedule
                            </label>
                            <select
                                value={jobData.workSchedule}
                                onChange={(e) => handleInputChange('workSchedule', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="full-time">Full-time</option>
                                <option value="part-time">Part-time</option>
                                <option value="contract">Contract</option>
                                <option value="temp">Temporary</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Experience Level
                            </label>
                            <select
                                value={jobData.experienceLevel}
                                onChange={(e) => handleInputChange('experienceLevel', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="entry">Entry Level</option>
                                <option value="mid">Mid Level</option>
                                <option value="senior">Senior Level</option>
                                <option value="lead">Lead Level</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Urgency Level
                            </label>
                            <select
                                value={jobData.urgencyLevel}
                                onChange={(e) => handleInputChange('urgencyLevel', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Salary Information */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Salary Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Pay Type
                            </label>
                            <select
                                value={jobData.payType}
                                onChange={(e) => handleInputChange('payType', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="hourly">Hourly</option>
                                <option value="salary">Salary</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Minimum Salary *
                            </label>
                            <input
                                type="number"
                                value={jobData.salaryMin}
                                onChange={(e) => handleInputChange('salaryMin', parseFloat(e.target.value) || 0)}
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
                                onChange={(e) => handleInputChange('salaryMax', parseFloat(e.target.value) || 0)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                placeholder="70000"
                            />
                        </div>
                    </div>
                </div>

                {/* Work Requirements */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Work Requirements</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.overtimeRequired}
                                onChange={(e) => handleInputChange('overtimeRequired', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Overtime Required</span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.weekendWork}
                                onChange={(e) => handleInputChange('weekendWork', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Weekend Work</span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.holidayWork}
                                onChange={(e) => handleInputChange('holidayWork', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Holiday Work</span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.onCallRequirements}
                                onChange={(e) => handleInputChange('onCallRequirements', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">On-Call Required</span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.backgroundCheckRequired}
                                onChange={(e) => handleInputChange('backgroundCheckRequired', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Background Check</span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.drugTestRequired}
                                onChange={(e) => handleInputChange('drugTestRequired', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Drug Test</span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.drivingRecordCheck}
                                onChange={(e) => handleInputChange('drivingRecordCheck', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Driving Record</span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={jobData.toolsProvided}
                                onChange={(e) => handleInputChange('toolsProvided', e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Tools Provided</span>
                        </label>
                    </div>
                </div>

                {/* Additional Details */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Additional Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Commute Radius (miles)
                            </label>
                            <input
                                type="number"
                                value={jobData.commuteRadius}
                                onChange={(e) => handleInputChange('commuteRadius', parseInt(e.target.value) || 0)}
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
                                value={jobData.travelPercentage}
                                onChange={(e) => handleInputChange('travelPercentage', parseInt(e.target.value) || 0)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                placeholder="0"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Interview Length (minutes)
                            </label>
                            <input
                                type="number"
                                value={jobData.interviewLength}
                                onChange={(e) => handleInputChange('interviewLength', parseInt(e.target.value) || 0)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                placeholder="60"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Response SLA (hours)
                            </label>
                            <input
                                type="number"
                                value={jobData.responseSLA}
                                onChange={(e) => handleInputChange('responseSLA', parseInt(e.target.value) || 0)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                placeholder="24"
                            />
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4">
                    <button
                        type="button"
                        onClick={() => router.push('/employers-dashboard/manage-jobs')}
                        className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Updating...' : 'Update Job'}
                    </button>
                </div>
            </form>
        </div>
    );
}
