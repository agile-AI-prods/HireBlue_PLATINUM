"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import DashboardEmployerSidebar from "../../../header/DashboardEmployerSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import IntroductionCard from "./components/IntroductionCard";
import IntroductionFilters from "./components/IntroductionFilters";
import IntroductionStats from "./components/IntroductionStats";

interface Introduction {
    id: string;
    status: string;
    introducedAt: string;
    ownershipExpiresAt: string;
    method: string;
    message?: string;
    response?: string;
    respondedAt?: string;
    matchScore?: number;
    candidate: {
        id: string;
        name: string;
        email: string;
        licenseType: string;
        experienceYears: number;
        location: string;
        desiredSalaryMin?: number;
        desiredSalaryMax?: number;
        qIntrinsic?: number;
        qGrowth?: number;
        qStability?: number;
        qSwitching?: number;
        assessmentCompleted: boolean;
    };
    recruiter?: {
        id: string;
        name: string;
        email: string;
        title?: string;
        territory?: string;
        totalPlacements: number;
    };
    job?: {
        id: string;
        title: string;
        location: string;
        salaryMin?: number;
        salaryMax?: number;
        payType: string;
    };
}

interface IntroductionSummary {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
    contacted: number;
    offered: number;
    hired: number;
}

const RecruiterIntroductionsPage = () => {
    const { data: session } = useSession();
    const [introductions, setIntroductions] = useState<Introduction[]>([]);
    const [summary, setSummary] = useState<IntroductionSummary>({
        total: 0,
        pending: 0,
        accepted: 0,
        rejected: 0,
        contacted: 0,
        offered: 0,
        hired: 0
    });
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [statusFilter, setStatusFilter] = useState('all');
    const [updating, setUpdating] = useState<string | null>(null);

    useEffect(() => {
        if (session?.user) {
            fetchIntroductions();
        }
    }, [session?.user, currentPage, statusFilter]);

    const fetchIntroductions = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                page: currentPage.toString(),
                limit: '12',
                ...(statusFilter !== 'all' && { status: statusFilter })
            });

            const response = await fetch(`/api/employers/introductions?${queryParams}`);

            if (response.ok) {
                const result = await response.json();
                setIntroductions(result.data.introductions);
                setSummary(result.data.summary);
                setTotalPages(result.data.pagination.totalPages);
            } else {
                console.error('Failed to fetch introductions');
                setIntroductions([]);
            }
        } catch (error) {
            console.error('Error fetching introductions:', error);
            setIntroductions([]);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (introductionId: string, status: string, response?: string) => {
        try {
            setUpdating(introductionId);

            const apiResponse = await fetch(`/api/employers/introductions/${introductionId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status, response })
            });

            if (apiResponse.ok) {
                const result = await apiResponse.json();

                // Show success message for job offers
                if (status === 'offered' && result.message) {
                    alert(result.message);

                    // Show offer details if created
                    if (result.data.offer) {
                        const offer = result.data.offer;
                        alert(`Job Offer Details:\n• Position: ${offer.jobTitle}\n• Salary: $${offer.salary.toLocaleString()}/year\n• Location: ${offer.location}\n• Start Date: ${new Date(offer.startDate).toLocaleDateString()}\n• Offer Expires: ${new Date(offer.offerExpiresAt).toLocaleDateString()}\n\nThe candidate will be notified and has 7 days to respond.`);
                    }
                }

                // Refresh the list to show updated status
                await fetchIntroductions();
            } else {
                const errorData = await apiResponse.json();
                alert(`Failed to update introduction: ${errorData.error}`);
            }
        } catch (error) {
            console.error('Error updating introduction:', error);
            alert('Failed to update introduction');
        } finally {
            setUpdating(null);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
            <DashboardEmployerSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Recruiter Introductions" />
                    <MenuToggler />

                    {/* Stats Overview */}
                    <div className="row mb-4">
                        <div className="col-lg-12">
                            <IntroductionStats summary={summary} />
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="row mb-4">
                        <div className="col-lg-12">
                            <IntroductionFilters
                                statusFilter={statusFilter}
                                onStatusFilterChange={setStatusFilter}
                                onRefresh={fetchIntroductions}
                            />
                        </div>
                    </div>

                    {/* Introductions List */}
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">
                                        Candidate Introductions
                                        {statusFilter !== 'all' && (
                                            <span className="ml-2 text-sm font-normal text-gray-500 capitalize">
                                                • {statusFilter}
                                            </span>
                                        )}
                                    </h4>
                                </div>
                                <div className="widget-content">
                                    {loading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                            <p className="mt-3 text-muted">Loading introductions...</p>
                                        </div>
                                    ) : introductions.length === 0 ? (
                                        <div className="text-center py-5">
                                            <i className="la la-handshake text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                            <h5 className="dark:text-white">
                                                {statusFilter === 'all' ? 'No Introductions Yet' : `No ${statusFilter} Introductions`}
                                            </h5>
                                            <p className="text-muted dark:text-gray-400 mb-4">
                                                {statusFilter === 'all'
                                                    ? "Recruiters haven't introduced any candidates to your jobs yet."
                                                    : `No introductions with status "${statusFilter}" found.`
                                                }
                                            </p>
                                            {statusFilter !== 'all' && (
                                                <button
                                                    onClick={() => setStatusFilter('all')}
                                                    className="btn btn-primary"
                                                >
                                                    View All Introductions
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="row">
                                            {introductions.map((introduction) => (
                                                <div key={introduction.id} className="col-lg-6 col-md-12 mb-4">
                                                    <IntroductionCard
                                                        introduction={introduction}
                                                        onStatusUpdate={handleStatusUpdate}
                                                        isUpdating={updating === introduction.id}
                                                        formatDate={formatDate}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Pagination */}
                                    {totalPages > 1 && (
                                        <div className="ls-pagination-outer text-center pt-4">
                                            <nav aria-label="Page navigation">
                                                <ul className="pagination justify-content-center">
                                                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                                        <button
                                                            className="page-link"
                                                            onClick={() => setCurrentPage(currentPage - 1)}
                                                            disabled={currentPage === 1}
                                                        >
                                                            Previous
                                                        </button>
                                                    </li>
                                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                                        <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                                                            <button
                                                                className="page-link"
                                                                onClick={() => setCurrentPage(page)}
                                                            >
                                                                {page}
                                                            </button>
                                                        </li>
                                                    ))}
                                                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                                        <button
                                                            className="page-link"
                                                            onClick={() => setCurrentPage(currentPage + 1)}
                                                            disabled={currentPage === totalPages}
                                                        >
                                                            Next
                                                        </button>
                                                    </li>
                                                </ul>
                                            </nav>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default RecruiterIntroductionsPage;
