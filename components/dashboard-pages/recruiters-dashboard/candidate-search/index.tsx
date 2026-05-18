"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import CandidateSearchForm from "./CandidateSearchForm";
import CandidateSearchResults from "./CandidateSearchResults";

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

interface Candidate {
    id: string;
    firstName: string;
    lastName: string;
    title: string;
    location: string;
    about: string;
    licenseType: string;
    licenseState: string;
    experienceLevel: string;
    expectedSalaryRange: string;
    languages: string[];
    profileImage?: string;
    isVerified: boolean;
    fitScore?: number;
    overallFitScore?: number;
    profileCompletion: number;
    phone?: string;
    email?: string;
    ageRange?: string;
    skills: { name: string }[];
}

const CandidateSearchPage = () => {
    const { data: session } = useSession();
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (filters: SearchFilters) => {
        try {
            setLoading(true);
            setHasSearched(true);
            setCurrentPage(1);

            const queryParams = new URLSearchParams();

            // Add filters to query params
            if (filters.keywords) queryParams.append('keywords', filters.keywords);
            if (filters.location) queryParams.append('location', filters.location);
            if (filters.licenseType) queryParams.append('licenseType', filters.licenseType);
            if (filters.licenseState) queryParams.append('licenseState', filters.licenseState);
            if (filters.experienceLevel) queryParams.append('experienceLevel', filters.experienceLevel);
            if (filters.salaryMin > 0) queryParams.append('salaryMin', filters.salaryMin.toString());
            if (filters.salaryMax < 200000) queryParams.append('salaryMax', filters.salaryMax.toString());
            if (filters.ageRange) queryParams.append('ageRange', filters.ageRange);
            if (filters.verified) queryParams.append('verified', 'true');
            if (filters.targetIndustry) queryParams.append('targetIndustry', filters.targetIndustry);
            if (filters.useIndustryFit) queryParams.append('useIndustryFit', 'true');
            queryParams.append('page', '1');
            queryParams.append('limit', '12');

            const response = await fetch(`/api/recruiters/candidate-search?${queryParams.toString()}`, {
                credentials: 'include'
            });

            if (response.ok) {
                const result = await response.json();
                setCandidates(result.data.candidates || []);
                setTotalCount(result.data.totalCount || 0);
            } else {
                console.error('Search failed:', response.statusText);
                setCandidates([]);
                setTotalCount(0);
            }
        } catch (error) {
            console.error('Error searching candidates:', error);
            setCandidates([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = async (page: number) => {
        setCurrentPage(page);
        // Re-run search with new page
        // This would need to preserve the last search filters
        // For now, we'll just update the page
    };

    const handleIntroduce = (candidateId: string) => {
        // Navigate to introduction creation page
        window.location.href = `/recruiters-dashboard/introductions/create?candidateId=${candidateId}`;
    };

    const handleViewProfile = (candidateId: string) => {
        // Navigate to candidate profile view
        window.location.href = `/candidates/${candidateId}`;
    };

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
            <DashboardRecruiterSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Search Candidates" />
                    <MenuToggler />

                    <div className="row">
                        <div className="col-lg-12">
                            <CandidateSearchForm onSearch={handleSearch} loading={loading} />
                        </div>
                    </div>

                    {hasSearched && (
                        <div className="row">
                            <div className="col-lg-12">
                                <CandidateSearchResults
                                    candidates={candidates}
                                    loading={loading}
                                    totalCount={totalCount}
                                    currentPage={currentPage}
                                    onPageChange={handlePageChange}
                                    onIntroduce={handleIntroduce}
                                    onViewProfile={handleViewProfile}
                                />
                            </div>
                        </div>
                    )}

                    {!hasSearched && (
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content text-center py-5">
                                        <i className="la la-search text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                        <h5 className="dark:text-white">Find Your Perfect Candidates</h5>
                                        <p className="text-muted dark:text-gray-400 mb-4">
                                            Use the search form above to find qualified candidates for your open positions.
                                            Search by skills, location, license type, and more.
                                        </p>
                                        <div className="search-tips">
                                            <h6 className="dark:text-white mb-3">Search Tips:</h6>
                                            <div className="row">
                                                <div className="col-md-4">
                                                    <div className="tip-item">
                                                        <i className="la la-lightbulb text-warning mb-2" style={{ fontSize: '2rem' }}></i>
                                                        <h6 className="dark:text-white">Use Keywords</h6>
                                                        <p className="small text-muted dark:text-gray-400">
                                                            Search by job titles, skills, or company names
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <div className="tip-item">
                                                        <i className="la la-filter text-info mb-2" style={{ fontSize: '2rem' }}></i>
                                                        <h6 className="dark:text-white">Apply Filters</h6>
                                                        <p className="small text-muted dark:text-gray-400">
                                                            Narrow down results with license type, location, and experience
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <div className="tip-item">
                                                        <i className="la la-star text-success mb-2" style={{ fontSize: '2rem' }}></i>
                                                        <h6 className="dark:text-white">Check Fit Scores</h6>
                                                        <p className="small text-muted dark:text-gray-400">
                                                            Look for candidates with high fit scores for better matches
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default CandidateSearchPage;
