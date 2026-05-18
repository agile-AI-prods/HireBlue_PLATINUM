"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import FilterSidebar from "./job-list-v3/FilterSidebar";
import JobCardWithMatch from "./components/JobCardWithMatch";
import { useDispatch, useSelector } from "react-redux";
import {
    addCategory,
    addDatePosted,
    addDestination,
    addKeyword,
    addLocation,
    addPerPage,
    addSalary,
    addSort,
    addTag,
    clearExperience,
    clearJobType,
} from "../../features/filter/filterSlice";
import {
    clearDatePostToggle,
    clearExperienceToggle,
    clearJobTypeToggle,
} from "../../features/job/jobSlice";

interface Job {
    id: string;
    title: string;
    trade: string;
    industry: string;
    location: string;
    description: string;
    salaryMin: number;
    salaryMax: number;
    payType: 'hourly' | 'salary';
    companyName: string;
    companyLogo?: string;
    postedAt: string;
    matchScore: number;
    isUrgent: boolean;
    isFeatured: boolean;
    jobType: string;
    experienceLevel: string;
}

export default function CandidateJobSearchView() {
    const { data: session } = useSession();
    const dispatch = useDispatch();
    const { jobList, jobSort } = useSelector((state: any) => state.filter);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [totalJobs, setTotalJobs] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const {
        keyword,
        location,
        destination,
        category,
        jobType,
        datePosted,
        experience,
        salary,
        tag,
    } = jobList || {};

    const { sort, perPage } = jobSort;

    useEffect(() => {
        fetchJobs();
    }, [keyword, location, category, jobType, datePosted, experience, salary, tag, sort, currentPage]);

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();

            if (keyword) params.append('keyword', keyword);
            if (location) params.append('location', location);
            if (category) params.append('category', category);
            if (jobType) params.append('jobType', jobType);
            if (datePosted) params.append('datePosted', datePosted);
            if (experience) params.append('experience', experience);
            if (salary) params.append('salary', salary);
            if (tag) params.append('tag', tag);
            if (sort) params.append('sort', sort);
            if (perPage) params.append('perPage', perPage);

            // Add pagination parameters
            params.append('page', currentPage.toString());
            params.append('perPage', '10'); // Default to 10 jobs per page

            const response = await fetch(`/api/jobs/search?${params.toString()}`);
            if (response.ok) {
                const data = await response.json();
                setJobs(data.jobs || []);
                setTotalJobs(data.total || data.jobs?.length || 0);
                setTotalPages(Math.ceil((data.total || data.jobs?.length || 0) / 10));
            } else {
                throw new Error('Failed to fetch jobs');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleClearFilters = () => {
        dispatch(clearExperience());
        dispatch(clearJobType());
        dispatch(clearDatePostToggle());
        dispatch(clearExperienceToggle());
        dispatch(clearJobTypeToggle());
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
        return `${Math.ceil(diffDays / 30)} months ago`;
    };

    const formatSalary = (min: number, max: number, payType: string) => {
        if (payType === 'hourly') {
            return `$${min}-${max}/hr`;
        }
        return `$${min.toLocaleString()}-${max.toLocaleString()}`;
    };

    const getMatchScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600 dark:text-green-400';
        if (score >= 60) return 'text-blue-600 dark:text-blue-400';
        if (score >= 40) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-gray-600 dark:text-gray-400';
    };

    const getMatchScoreBg = (score: number) => {
        if (score >= 80) return 'bg-green-100 dark:bg-green-900';
        if (score >= 60) return 'bg-blue-100 dark:bg-blue-900';
        if (score >= 40) return 'bg-yellow-100 dark:bg-yellow-900';
        return 'bg-gray-100 dark:bg-gray-800';
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="flex min-h-screen">
                {/* Filters Sidebar - Fixed to left */}
                <div className={`w-80 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'} lg:relative absolute lg:translate-x-0 ${showFilters ? 'translate-x-0' : '-translate-x-full'} z-50 lg:z-auto transition-transform duration-300 ease-in-out`}>
                    <div className="h-screen lg:h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-6 px-10 overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Filters
                            </h3>
                            <button
                                onClick={handleClearFilters}
                                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                            >
                                Clear All
                            </button>
                        </div>
                        <FilterSidebar />
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 min-w-0">
                    <div className="px-4 sm:px-6 lg:px-8 py-8">
                        {/* Mobile Filter Toggle */}
                        <div className="lg:hidden mb-6">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                            >
                                {showFilters ? 'Hide Filters' : 'Show Filters'}
                            </button>
                        </div>

                        {/* Jobs List */}
                        {/* Results Header */}
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {loading ? 'Searching...' : `Show ${jobs.length} jobs`}
                                </h2>
                            </div>
                            <div className="flex items-center gap-4">
                                <select
                                    value={sort || 'relevance'}
                                    onChange={(e) => dispatch(addSort(e.target.value))}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="relevance">Sort by (default)</option>
                                    <option value="date">Newest First</option>
                                    <option value="salary">Highest Salary</option>
                                    <option value="match">Best Match</option>
                                </select>
                                <select className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                                    <option value="all">All</option>
                                    <option value="featured">Featured</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                        </div>

                        {/* Loading State */}
                        {loading && (
                            <div className="flex justify-center items-center py-12">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                    <p className="text-gray-600 dark:text-gray-400">Searching for jobs...</p>
                                </div>
                            </div>
                        )}

                        {/* Error State */}
                        {error && (
                            <div className="text-center py-12">
                                <div className="text-red-600 dark:text-red-400 mb-4">⚠️ {error}</div>
                                <button
                                    onClick={fetchJobs}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                >
                                    Try Again
                                </button>
                            </div>
                        )}

                        {/* No Results */}
                        {!loading && !error && jobs.length === 0 && (
                            <div className="text-center py-12">
                                <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No jobs found</h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    Try adjusting your search criteria or clearing some filters.
                                </p>
                                <button
                                    onClick={handleClearFilters}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}

                        {/* Jobs List */}
                        {!loading && !error && jobs.length > 0 && (
                            <div className="grid grid-cols-1 gap-6">
                                {jobs.map((job) => (
                                    <JobCardWithMatch
                                        key={job.id}
                                        job={{
                                            id: job.id,
                                            title: job.title,
                                            employer: {
                                                companyName: job.companyName,
                                            },
                                            trade: job.trade,
                                            location: job.location,
                                            salaryMin: job.salaryMin,
                                            salaryMax: job.salaryMax,
                                            payType: job.payType,
                                            description: job.description,
                                            postedAt: new Date(job.postedAt),
                                            urgencyLevel: job.isUrgent ? 'immediate' : 'pipeline',
                                        }}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Show More Section */}
                        {!loading && !error && jobs.length > 0 && (
                            <div className="ls-show-more">
                                <p>Show {jobs.length} of {totalJobs} Jobs</p>
                                <div className="bar">
                                    <span
                                        className="bar-inner"
                                        style={{ width: `${Math.min(100, (jobs.length / totalJobs) * 100)}%` }}
                                    ></span>
                                </div>
                                {currentPage < totalPages && (
                                    <button
                                        className="show-more"
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                    >
                                        Show More
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
