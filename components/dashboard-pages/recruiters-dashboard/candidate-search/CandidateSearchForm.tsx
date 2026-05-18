"use client";
import { useState } from "react";

interface SearchFilters {
    keywords: string;
    location: string;
    licenseType: string;
    licenseState: string;
    experienceLevel: string;
    languages: string[];
    skills: string[];
    salaryMin: number;
    salaryMax: number;
    ageRange: string;
    gender: string;
    availability: string;
    verified: boolean;
    targetIndustry?: string;
    useIndustryFit?: boolean;
}

interface CandidateSearchFormProps {
    onSearch: (filters: SearchFilters) => void;
    loading: boolean;
}

const CandidateSearchForm = ({ onSearch, loading }: CandidateSearchFormProps) => {
    const [filters, setFilters] = useState<SearchFilters>({
        keywords: '',
        location: '',
        licenseType: '',
        licenseState: '',
        experienceLevel: '',
        languages: [],
        skills: [],
        salaryMin: 0,
        salaryMax: 200000,
        ageRange: '',
        gender: '',
        availability: '',
        verified: false,
        targetIndustry: '',
        useIndustryFit: false
    });

    const [showAdvanced, setShowAdvanced] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch(filters);
    };

    const resetFilters = () => {
        setFilters({
            keywords: '',
            location: '',
            licenseType: '',
            licenseState: '',
            experienceLevel: '',
            languages: [],
            skills: [],
            salaryMin: 0,
            salaryMax: 200000,
            ageRange: '',
            gender: '',
            availability: '',
            verified: false,
            targetIndustry: '',
            useIndustryFit: false
        });
    };

    const licenseTypes = [
        'Electrician', 'Plumber', 'HVAC', 'Welder', 'General Contractor',
        'Nurse', 'CDL', 'Cosmetologist', 'Real Estate', 'None Required'
    ];

    const states = [
        'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
        'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
        'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
        'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
        'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
    ];

    const experienceLevels = ['fresh', 'junior', 'senior', 'expert'];
    const ageRanges = ['18-25', '26-35', '36-45', '46-55', '55+'];
    const availabilityOptions = ['immediate', '2weeks', '1month', '3months'];
    const industries = ['Construction', 'Energy', 'Facilities', 'Logistics', 'Manufacturing'];

    return (
        <div className="ls-widget dark:bg-gray-800 dark:text-white">
            <div className="widget-title">
                <h4 className="dark:text-white">Search Candidates</h4>
            </div>
            <div className="widget-content">
                <form onSubmit={handleSubmit}>
                    {/* Basic Search */}
                    <div className="row">
                        <div className="form-group col-lg-4 col-md-12">
                            <label className="dark:text-white">Keywords</label>
                            <input
                                type="text"
                                value={filters.keywords}
                                onChange={(e) => setFilters(prev => ({ ...prev, keywords: e.target.value }))}
                                placeholder="Job title, skills, company..."
                            />
                        </div>
                        <div className="form-group col-lg-4 col-md-12">
                            <label className="dark:text-white">Location</label>
                            <input
                                type="text"
                                value={filters.location}
                                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                                placeholder="City, State"
                            />
                        </div>
                        <div className="form-group col-lg-4 col-md-12">
                            <label className="dark:text-white">License Type</label>
                            <select
                                value={filters.licenseType}
                                onChange={(e) => setFilters(prev => ({ ...prev, licenseType: e.target.value }))}
                                className="form-select"
                            >
                                <option value="">Any License</option>
                                {licenseTypes.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Advanced Filters Toggle */}
                    <div className="row">
                        <div className="col-12 mb-3">
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                onClick={() => setShowAdvanced(!showAdvanced)}
                            >
                                <i className={`la la-${showAdvanced ? 'minus' : 'plus'} me-2`}></i>
                                {showAdvanced ? 'Hide' : 'Show'} Advanced Filters
                            </button>
                        </div>
                    </div>

                    {/* Advanced Filters */}
                    {showAdvanced && (
                        <div className="advanced-filters border-top pt-3 dark:border-gray-600">
                            <div className="row">
                                <div className="form-group col-lg-3 col-md-6">
                                    <label className="dark:text-white">License State</label>
                                    <select
                                        value={filters.licenseState}
                                        onChange={(e) => setFilters(prev => ({ ...prev, licenseState: e.target.value }))}
                                        className="form-select"
                                    >
                                        <option value="">Any State</option>
                                        {states.map(state => (
                                            <option key={state} value={state}>{state}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group col-lg-3 col-md-6">
                                    <label className="dark:text-white">Experience Level</label>
                                    <select
                                        value={filters.experienceLevel}
                                        onChange={(e) => setFilters(prev => ({ ...prev, experienceLevel: e.target.value }))}
                                        className="form-select"
                                    >
                                        <option value="">Any Experience</option>
                                        {experienceLevels.map(level => (
                                            <option key={level} value={level}>
                                                {level.charAt(0).toUpperCase() + level.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group col-lg-3 col-md-6">
                                    <label className="dark:text-white">Age Range</label>
                                    <select
                                        value={filters.ageRange}
                                        onChange={(e) => setFilters(prev => ({ ...prev, ageRange: e.target.value }))}
                                        className="form-select"
                                    >
                                        <option value="">Any Age</option>
                                        {ageRanges.map(range => (
                                            <option key={range} value={range}>{range}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group col-lg-3 col-md-6">
                                    <label className="dark:text-white">Availability</label>
                                    <select
                                        value={filters.availability}
                                        onChange={(e) => setFilters(prev => ({ ...prev, availability: e.target.value }))}
                                        className="form-select"
                                    >
                                        <option value="">Any Availability</option>
                                        <option value="immediate">Immediate</option>
                                        <option value="2weeks">2 Weeks</option>
                                        <option value="1month">1 Month</option>
                                        <option value="3months">3+ Months</option>
                                    </select>
                                </div>
                            </div>

                            <div className="row">
                                <div className="form-group col-lg-4 col-md-6">
                                    <label className="dark:text-white">Target Industry</label>
                                    <select
                                        value={filters.targetIndustry}
                                        onChange={(e) => setFilters(prev => ({ ...prev, targetIndustry: e.target.value }))}
                                        className="form-select"
                                    >
                                        <option value="">Any Industry</option>
                                        {industries.map(industry => (
                                            <option key={industry} value={industry}>{industry}</option>
                                        ))}
                                    </select>
                                    <small className="text-muted dark:text-gray-400">
                                        Select an industry to prioritize candidates with better market fit scores
                                    </small>
                                </div>
                            </div>

                            <div className="row">
                                <div className="form-group col-lg-6 col-md-12">
                                    <label className="dark:text-white">Salary Range</label>
                                    <div className="row">
                                        <div className="col-6">
                                            <input
                                                type="number"
                                                value={filters.salaryMin}
                                                onChange={(e) => setFilters(prev => ({ ...prev, salaryMin: parseInt(e.target.value) || 0 }))}
                                                placeholder="Min Salary"
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-6">
                                            <input
                                                type="number"
                                                value={filters.salaryMax}
                                                onChange={(e) => setFilters(prev => ({ ...prev, salaryMax: parseInt(e.target.value) || 200000 }))}
                                                placeholder="Max Salary"
                                                min="0"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="form-group col-lg-6 col-md-12">
                                    <label className="dark:text-white">Filters</label>
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="verified"
                                            checked={filters.verified}
                                            onChange={(e) => setFilters(prev => ({ ...prev, verified: e.target.checked }))}
                                        />
                                        <label className="form-check-label dark:text-white" htmlFor="verified">
                                            Verified Candidates Only
                                        </label>
                                    </div>
                                    <div className="form-check mt-2">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="useIndustryFit"
                                            checked={filters.useIndustryFit}
                                            onChange={(e) => setFilters(prev => ({ ...prev, useIndustryFit: e.target.checked }))}
                                        />
                                        <label className="form-check-label dark:text-white" htmlFor="useIndustryFit">
                                            Boost by Industry Fit
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="row">
                        <div className="form-group col-12">
                            <div className="d-flex gap-2">
                                <button type="submit" className="theme-btn btn-style-one" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Searching...
                                        </>
                                    ) : (
                                        <>
                                            <i className="la la-search me-2"></i>
                                            Search Candidates
                                        </>
                                    )}
                                </button>
                                <button type="button" className="btn btn-outline-secondary" onClick={resetFilters}>
                                    <i className="la la-refresh me-2"></i>
                                    Reset Filters
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CandidateSearchForm;
