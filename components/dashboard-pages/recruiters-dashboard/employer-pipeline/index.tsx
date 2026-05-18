'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import FillPipelineAutomation from '../../../common/FillPipelineAutomation';

interface Candidate {
    id: string;
    firstName: string;
    lastName: string;
    licenseType: string;
    yearsExperience: number;
    location: string;
    expectedSalaryMin: number;
    expectedSalaryMax: number;
    contactReadiness: string;
}

interface TopMatch {
    candidate: Candidate;
    matchScore: number;
    distanceMiles?: number;
    commuteOverLimit: boolean;
    isIntroduced: boolean;
    motivationAlignment: number;
    wageAlignment: number;
    commuteCompatibility: number;
    shiftCompatibility: number;
    certificationsBonus: number;
    urgencyBonus: number;
    strengths: string[];
    gaps: string[];
    recommendations: string[];
    createdAt: string;
}

interface Job {
    id: string;
    title: string;
    trade: string;
    salaryMin: number;
    salaryMax: number;
    hiringUrgency: string;
    topMatches: TopMatch[];
    introductionsByStatus: Record<string, number>;
    totalIntroductions: number;
}

interface Employer {
    id: string;
    companyName: string;
    industry: string;
    city: string;
    completeAddress: string;
}

interface EmployerPipelineItem {
    employer: Employer;
    jobs: Job[];
    totalTopMatches: number;
    totalIntroductions: number;
    introductionsByStatus: Record<string, number>;
}

interface PipelineData {
    data: EmployerPipelineItem[];
    summary: {
        totalEmployers: number;
        totalJobs: number;
        totalTopMatches: number;
        totalIntroductions: number;
        averageMatchesPerEmployer: string;
        filters: {
            limit: number;
            minScore: number;
            trade?: string;
            status?: string;
        };
    };
}

export default function EmployerPipelineComponent() {
    const [pipelineData, setPipelineData] = useState<PipelineData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filters
    const [limit, setLimit] = useState(5);
    const [minScore, setMinScore] = useState(70);
    const [tradeFilter, setTradeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [fillPipelineMessage, setFillPipelineMessage] = useState<{ type: 'success' | 'error'; text: string; stats?: any } | null>(null);

    const fetchPipelineData = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                limit: limit.toString(),
                minScore: minScore.toString(),
                ...(tradeFilter && { trade: tradeFilter }),
                ...(statusFilter && { status: statusFilter }),
            });

            const response = await fetch(`/api/recruiters/employer-pipeline?${params}`);
            if (!response.ok) throw new Error('Failed to fetch pipeline data');

            const data = await response.json();
            setPipelineData(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPipelineData();
    }, [limit, minScore, tradeFilter, statusFilter]);

    const handleFillPipelineComplete = (success: boolean, message: string, stats?: any) => {
        setFillPipelineMessage({ type: success ? 'success' : 'error', text: message, stats });
        setTimeout(() => setFillPipelineMessage(null), 10000);

        // Refresh data if successful
        if (success) {
            setTimeout(() => fetchPipelineData(), 1000);
        }
    };

    const getMatchScoreBadgeClass = (score: number) => {
        if (score >= 85) return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800';
        if (score >= 70) return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-800';
    };

    const getUrgencyBadgeClass = (urgency: string) => {
        switch (urgency?.toLowerCase()) {
            case 'immediate': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800';
            case '30days': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
            default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700';
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div>
                <span className="ml-2 text-gray-600 dark:text-gray-400">Loading employer pipeline...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400 dark:text-red-500" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800 dark:text-red-200">Error loading pipeline</h3>
                        <p className="text-sm text-red-700 dark:text-red-300 mt-1">{error}</p>
                        <button
                            onClick={fetchPipelineData}
                            className="mt-2 text-sm text-red-600 dark:text-red-400 hover:text-red-500 dark:hover:text-red-300 underline"
                        >
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Employer-Centric Pipeline</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        View each employer with their top candidate matches - Excel Vision Implementation
                    </p>
                </div>

                <div className="flex space-x-3">
                    <FillPipelineAutomation
                        onFillComplete={handleFillPipelineComplete}
                        className=""
                    />
                    <Link
                        href="/recruiters-dashboard/pipeline"
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        Candidate Pipeline
                    </Link>
                    <button
                        onClick={fetchPipelineData}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 border border-transparent rounded-md hover:bg-blue-700 dark:hover:bg-blue-600"
                    >
                        Refresh Data
                    </button>
                </div>
            </div>

            {/* Fill Pipeline Message */}
            {fillPipelineMessage && (
                <div className={`p-4 rounded-lg border ${fillPipelineMessage.type === 'success'
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                    }`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center">
                                <svg className={`w-5 h-5 mr-2 ${fillPipelineMessage.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} fill="currentColor" viewBox="0 0 20 20">
                                    {fillPipelineMessage.type === 'success' ? (
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    ) : (
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    )}
                                </svg>
                                <span className="font-medium">
                                    {fillPipelineMessage.type === 'success' ? 'Pipeline Filled Successfully!' : 'Fill Pipeline Error'}
                                </span>
                            </div>
                            <p className="mt-1 text-sm">{fillPipelineMessage.text}</p>
                            {fillPipelineMessage.stats && (
                                <div className="mt-2 text-xs">
                                    <span className="font-medium">Stats:</span> {fillPipelineMessage.stats.totalIntroductions} introductions • {fillPipelineMessage.stats.totalEmployers} employers • {fillPipelineMessage.stats.successRate} success rate
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => setFillPipelineMessage(null)}
                            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Top Matches per Employer
                        </label>
                        <select
                            value={limit}
                            onChange={(e) => setLimit(parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                            <option value={3}>Top 3</option>
                            <option value={5}>Top 5</option>
                            <option value={10}>Top 10</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Minimum Match Score
                        </label>
                        <select
                            value={minScore}
                            onChange={(e) => setMinScore(parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                            <option value={50}>50%+</option>
                            <option value={60}>60%+</option>
                            <option value={70}>70%+</option>
                            <option value={80}>80%+</option>
                            <option value={90}>90%+</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Trade Filter
                        </label>
                        <select
                            value={tradeFilter}
                            onChange={(e) => setTradeFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                            <option value="">All Trades</option>
                            <option value="CDL">CDL</option>
                            <option value="Electrician">Electrician</option>
                            <option value="HVAC">HVAC</option>
                            <option value="Plumber">Plumber</option>
                            <option value="Welder">Welder</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Introduction Status
                        </label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                            <option value="">All Statuses</option>
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="screening">Screening</option>
                            <option value="interviewing">Interviewing</option>
                            <option value="offer">Offer</option>
                            <option value="placed">Placed</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            {pipelineData && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{pipelineData.summary.totalEmployers}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Employers</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{pipelineData.summary.totalJobs}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Active Jobs</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{pipelineData.summary.totalTopMatches}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Top Matches</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{pipelineData.summary.totalIntroductions}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Introductions</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{pipelineData.summary.averageMatchesPerEmployer}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Avg per Employer</div>
                    </div>
                </div>
            )}

            {/* Employer Pipeline */}
            {pipelineData && (
                <div className="space-y-6">
                    {pipelineData.data.map((employerItem) => (
                        <div key={employerItem.employer.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                            {/* Employer Header */}
                            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                            {employerItem.employer.companyName}
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            {employerItem.employer.industry} • {employerItem.employer.city}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                            {employerItem.jobs.length} job{employerItem.jobs.length !== 1 ? 's' : ''} •
                                            {employerItem.totalTopMatches} top matches
                                        </div>
                                        {employerItem.totalIntroductions > 0 && (
                                            <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                                {employerItem.totalIntroductions} introduction{employerItem.totalIntroductions !== 1 ? 's' : ''}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Jobs with Top Matches */}
                            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                                {employerItem.jobs.map((job) => (
                                    <div key={job.id} className="p-6">
                                        {/* Job Header */}
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 className="text-md font-medium text-gray-900 dark:text-gray-100">{job.title}</h4>
                                                <div className="flex items-center space-x-3 mt-1">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                                                        {job.trade}
                                                    </span>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getUrgencyBadgeClass(job.hiringUrgency)}`}>
                                                        {job.hiringUrgency}
                                                    </span>
                                                    {job.salaryMin && job.salaryMax && (
                                                        <span className="text-xs text-gray-600 dark:text-gray-400">
                                                            ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-right text-xs text-gray-600 dark:text-gray-400">
                                                {job.topMatches.length} top match{job.topMatches.length !== 1 ? 'es' : ''}
                                                {job.totalIntroductions > 0 && (
                                                    <div className="text-blue-600 dark:text-blue-400 mt-1">
                                                        {job.totalIntroductions} introduction{job.totalIntroductions !== 1 ? 's' : ''}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Top Matches */}
                                        {job.topMatches.length > 0 ? (
                                            <div className="space-y-3">
                                                {job.topMatches.map((match, index) => (
                                                    <div
                                                        key={match.candidate.id}
                                                        className={`flex justify-between items-center p-3 rounded-lg border ${match.isIntroduced ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                                            }`}
                                                    >
                                                        <div className="flex items-center space-x-4">
                                                            <div className="flex-shrink-0">
                                                                <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center text-sm font-medium text-gray-700 dark:text-gray-300">
                                                                    #{index + 1}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div className="font-medium text-gray-900 dark:text-gray-100">
                                                                    {match.candidate.firstName} {match.candidate.lastName}
                                                                    {match.isIntroduced && (
                                                                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                                                                            Introduced
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                                                    {match.candidate.licenseType} • {match.candidate.yearsExperience}+ years • {match.candidate.location}
                                                                </div>
                                                                {match.candidate.expectedSalaryMin && match.candidate.expectedSalaryMax && (
                                                                    <div className="text-xs text-gray-500 dark:text-gray-500">
                                                                        Expects: ${match.candidate.expectedSalaryMin.toLocaleString()} - ${match.candidate.expectedSalaryMax.toLocaleString()}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="text-right">
                                                            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getMatchScoreBadgeClass(match.matchScore)}`}>
                                                                {match.matchScore.toFixed(1)}%
                                                            </div>
                                                            {match.distanceMiles && (
                                                                <div className={`text-xs mt-1 ${match.commuteOverLimit ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>
                                                                    {match.distanceMiles.toFixed(1)} miles
                                                                    {match.commuteOverLimit && ' (over limit)'}
                                                                </div>
                                                            )}
                                                            <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                                                {match.candidate.contactReadiness}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                                <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                                </svg>
                                                <p className="mt-2">No matches found above {minScore}% threshold</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    {pipelineData.data.length === 0 && (
                        <div className="text-center py-12">
                            <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No employers found</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Try adjusting your filters or check if there are active jobs in the system.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
