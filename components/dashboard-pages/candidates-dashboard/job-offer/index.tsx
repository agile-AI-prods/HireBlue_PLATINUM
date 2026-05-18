"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import DashboardCandidatesSidebar from "../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import MobileMenu from "../../../header/MobileMenu";
import RoleGuard from "../../../common/RoleGuard";

interface JobOffer {
    id: string;
    employer: {
        name: string;
        location: string;
        industry: string;
        size: string;
    };
    job: {
        title: string;
        salary: number;
        location: string;
        shiftPatterns: string[];
        benefits: string[];
        description?: string;
    };
    recruiter?: {
        name: string;
        email: string;
    };
    offerDetails: {
        introducedAt: string;
        expiresAt: string;
        startDate: string;
    };
}

const JobOfferPage = () => {
    const { data: session } = useSession();
    const params = useParams();
    const router = useRouter();
    const [offer, setOffer] = useState<JobOffer | null>(null);
    const [loading, setLoading] = useState(true);
    const [responding, setResponding] = useState(false);
    const [showResponseModal, setShowResponseModal] = useState(false);
    const [responseType, setResponseType] = useState<'accept' | 'reject' | null>(null);
    const [responseMessage, setResponseMessage] = useState('');

    const introductionId = params.introductionId as string;

    useEffect(() => {
        if (session?.user && introductionId) {
            fetchOfferDetails();
        }
    }, [session?.user, introductionId]);

    const fetchOfferDetails = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/candidates/offers/${introductionId}`);

            if (response.ok) {
                const result = await response.json();
                setOffer(result.data);
            } else {
                const error = await response.json();
                alert('Error: ' + error.error);
                router.push('/candidates-dashboard/dashboard');
            }
        } catch (error) {
            console.error('Error fetching offer details:', error);
            alert('Error loading offer details');
            router.push('/candidates-dashboard/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleResponse = (type: 'accept' | 'reject') => {
        setResponseType(type);
        setResponseMessage('');
        setShowResponseModal(true);
    };

    const submitResponse = async () => {
        if (!responseType) return;

        try {
            setResponding(true);
            const response = await fetch(`/api/candidates/offers/${introductionId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: responseType,
                    response: responseMessage
                })
            });

            if (response.ok) {
                const result = await response.json();
                alert(result.message);
                router.push('/candidates-dashboard/dashboard');
            } else {
                const error = await response.json();
                alert('Error: ' + error.error);
            }
        } catch (error) {
            console.error('Error responding to offer:', error);
            alert('Error submitting response');
        } finally {
            setResponding(false);
            setShowResponseModal(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const isOfferExpired = () => {
        if (!offer) return false;
        return new Date(offer.offerDetails.expiresAt) < new Date();
    };

    const getDaysUntilExpiry = () => {
        if (!offer) return 0;
        const now = new Date();
        const expiry = new Date(offer.offerDetails.expiresAt);
        const diffTime = expiry.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return Math.max(0, diffDays);
    };

    if (loading) {
        return (
            <RoleGuard allowedRoles={['candidate']}>
                <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                    <MobileMenu />
                    <DashboardCandidatesSidebar />
                    <section className="user-dashboard">
                        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                            <BreadCrumb title="Job Offer" />
                            <MenuToggler />
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="mt-3 text-muted">Loading job offer...</p>
                            </div>
                        </div>
                    </section>
                </div>
            </RoleGuard>
        );
    }

    if (!offer) {
        return (
            <RoleGuard allowedRoles={['candidate']}>
                <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                    <MobileMenu />
                    <DashboardCandidatesSidebar />
                    <section className="user-dashboard">
                        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                            <BreadCrumb title="Job Offer" />
                            <MenuToggler />
                            <div className="text-center py-5">
                                <h3 className="dark:text-white">Job Offer Not Found</h3>
                                <p className="text-muted dark:text-gray-400">
                                    This job offer may have expired or been withdrawn.
                                </p>
                                <button
                                    onClick={() => router.push('/candidates-dashboard/dashboard')}
                                    className="btn btn-primary mt-3"
                                >
                                    Back to Dashboard
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </RoleGuard>
        );
    }

    const expired = isOfferExpired();
    const daysLeft = getDaysUntilExpiry();

    return (
        <RoleGuard allowedRoles={['candidate']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <MobileMenu />
                <DashboardCandidatesSidebar />

                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Job Offer" />
                        <MenuToggler />

                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    {/* Header */}
                                    <div className="widget-title border-b pb-4 mb-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                                    🎉 Job Offer from {offer.employer.name}
                                                </h2>
                                                <p className="text-lg text-gray-600 dark:text-gray-300">
                                                    {offer.job.title}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                {expired ? (
                                                    <span className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 px-3 py-1 rounded-full text-sm font-medium">
                                                        ⏰ Expired
                                                    </span>
                                                ) : (
                                                    <span className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 px-3 py-1 rounded-full text-sm font-medium">
                                                        ⏳ {daysLeft} days left
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="widget-content">
                                        <div className="row">
                                            {/* Job Details */}
                                            <div className="col-lg-8">
                                                <div className="job-offer-details">
                                                    {/* Salary */}
                                                    <div className="detail-section mb-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                                                        <h4 className="text-lg font-semibold text-green-800 dark:text-green-300 mb-2">
                                                            💰 Compensation Package
                                                        </h4>
                                                        <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                                                            ${offer.job.salary.toLocaleString()}/year
                                                        </p>
                                                    </div>

                                                    {/* Job Info */}
                                                    <div className="detail-section mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                                                        <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-300 mb-3">
                                                            📋 Position Details
                                                        </h4>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <div>
                                                                <strong className="text-blue-700 dark:text-blue-400">Location:</strong>
                                                                <p className="text-blue-600 dark:text-blue-300">{offer.job.location}</p>
                                                            </div>
                                                            <div>
                                                                <strong className="text-blue-700 dark:text-blue-400">Start Date:</strong>
                                                                <p className="text-blue-600 dark:text-blue-300">{formatDate(offer.offerDetails.startDate)}</p>
                                                            </div>
                                                        </div>

                                                        {offer.job.shiftPatterns.length > 0 && (
                                                            <div className="mt-3">
                                                                <strong className="text-blue-700 dark:text-blue-400">Shift Patterns:</strong>
                                                                <div className="flex flex-wrap gap-2 mt-1">
                                                                    {offer.job.shiftPatterns.map((shift, index) => (
                                                                        <span key={index} className="bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-300 px-2 py-1 rounded text-sm">
                                                                            {shift}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {offer.job.benefits.length > 0 && (
                                                            <div className="mt-3">
                                                                <strong className="text-blue-700 dark:text-blue-400">Benefits & Requirements:</strong>
                                                                <ul className="list-disc list-inside mt-1 text-blue-600 dark:text-blue-300">
                                                                    {offer.job.benefits.map((benefit, index) => (
                                                                        <li key={index}>{benefit}</li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}

                                                        {offer.job.description && (
                                                            <div className="mt-3">
                                                                <strong className="text-blue-700 dark:text-blue-400">Job Description:</strong>
                                                                <p className="text-blue-600 dark:text-blue-300 mt-1">{offer.job.description}</p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Offer Timeline */}
                                                    <div className="detail-section mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-700">
                                                        <h4 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300 mb-3">
                                                            ⏰ Important Dates
                                                        </h4>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <div>
                                                                <strong className="text-yellow-700 dark:text-yellow-400">Offer Made:</strong>
                                                                <p className="text-yellow-600 dark:text-yellow-300">{formatDate(offer.offerDetails.introducedAt)}</p>
                                                            </div>
                                                            <div>
                                                                <strong className="text-yellow-700 dark:text-yellow-400">Response Deadline:</strong>
                                                                <p className="text-yellow-600 dark:text-yellow-300">{formatDate(offer.offerDetails.expiresAt)}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Company & Recruiter Info */}
                                            <div className="col-lg-4">
                                                {/* Company Info */}
                                                <div className="company-info mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                    <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                                                        🏢 About the Company
                                                    </h4>
                                                    <div className="space-y-2">
                                                        <div>
                                                            <strong className="text-gray-700 dark:text-gray-300">Company:</strong>
                                                            <p className="text-gray-600 dark:text-gray-400">{offer.employer.name}</p>
                                                        </div>
                                                        <div>
                                                            <strong className="text-gray-700 dark:text-gray-300">Industry:</strong>
                                                            <p className="text-gray-600 dark:text-gray-400">{offer.employer.industry}</p>
                                                        </div>
                                                        <div>
                                                            <strong className="text-gray-700 dark:text-gray-300">Location:</strong>
                                                            <p className="text-gray-600 dark:text-gray-400">{offer.employer.location}</p>
                                                        </div>
                                                        <div>
                                                            <strong className="text-gray-700 dark:text-gray-300">Size:</strong>
                                                            <p className="text-gray-600 dark:text-gray-400">{offer.employer.size}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Recruiter Info */}
                                                {offer.recruiter && (
                                                    <div className="recruiter-info mb-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                                        <h4 className="text-lg font-semibold text-purple-800 dark:text-purple-300 mb-3">
                                                            👤 Your Recruiter
                                                        </h4>
                                                        <div className="space-y-2">
                                                            <div>
                                                                <strong className="text-purple-700 dark:text-purple-400">Name:</strong>
                                                                <p className="text-purple-600 dark:text-purple-300">{offer.recruiter.name}</p>
                                                            </div>
                                                            <div>
                                                                <strong className="text-purple-700 dark:text-purple-400">Contact:</strong>
                                                                <p className="text-purple-600 dark:text-purple-300">{offer.recruiter.email}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Action Buttons */}
                                                {!expired && (
                                                    <div className="action-buttons">
                                                        <button
                                                            onClick={() => handleResponse('accept')}
                                                            disabled={responding}
                                                            className="btn btn-success w-full mb-3 py-3 text-lg font-semibold"
                                                        >
                                                            🎉 Accept Offer
                                                        </button>
                                                        <button
                                                            onClick={() => handleResponse('reject')}
                                                            disabled={responding}
                                                            className="btn btn-outline-danger w-full py-3 text-lg font-semibold"
                                                        >
                                                            ❌ Decline Offer
                                                        </button>
                                                    </div>
                                                )}

                                                {expired && (
                                                    <div className="expired-notice p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-700 text-center">
                                                        <p className="text-red-700 dark:text-red-400 font-semibold">
                                                            This offer has expired
                                                        </p>
                                                        <p className="text-red-600 dark:text-red-300 text-sm mt-1">
                                                            Contact the recruiter if you're still interested
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Response Modal */}
                {showResponseModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                {responseType === 'accept' ? '🎉 Accept Job Offer' : '❌ Decline Job Offer'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                {responseType === 'accept'
                                    ? 'Congratulations! You\'re about to accept this job offer. Add any message you\'d like to include:'
                                    : 'You\'re declining this job offer. Please provide a reason (optional):'
                                }
                            </p>
                            <textarea
                                value={responseMessage}
                                onChange={(e) => setResponseMessage(e.target.value)}
                                placeholder={responseType === 'accept'
                                    ? "e.g., Thank you for this opportunity! I'm excited to join the team..."
                                    : "e.g., Thank you for the offer, but I've decided to pursue other opportunities..."
                                }
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                rows={4}
                            />
                            <div className="flex gap-3 mt-4">
                                <button
                                    onClick={submitResponse}
                                    disabled={responding}
                                    className={`flex-1 px-4 py-2 rounded font-medium disabled:opacity-50 ${responseType === 'accept'
                                        ? 'bg-green-600 hover:bg-green-700 text-white'
                                        : 'bg-red-600 hover:bg-red-700 text-white'
                                        }`}
                                >
                                    {responding ? 'Submitting...' : `Confirm ${responseType === 'accept' ? 'Accept' : 'Decline'}`}
                                </button>
                                <button
                                    onClick={() => {
                                        setShowResponseModal(false);
                                        setResponseMessage('');
                                        setResponseType(null);
                                    }}
                                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded font-medium"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </RoleGuard>
    );
};

export default JobOfferPage;
