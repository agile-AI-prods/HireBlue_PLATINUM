"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardRecruiterSidebar from "../../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../../BreadCrumb";
import MenuToggler from "../../../MenuToggler";
import MobileMenu from "../../../../header/MobileMenu";
import RoleGuard from "../../../../common/RoleGuard";

interface Introduction {
    id: string;
    candidateName: string;
    candidateTitle: string;
    companyName: string;
    candidateId: string;
    employerId: string;
    jobId?: string;
}

const CreatePlacementPage = () => {
    const { data: session } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [introduction, setIntroduction] = useState<Introduction | null>(null);
    const [formData, setFormData] = useState({
        startDate: '',
        annualCompensation: '',
        feeAmount: '',
        feePercentage: '20',
        notes: ''
    });

    const introductionId = searchParams.get('introductionId');

    useEffect(() => {
        if (introductionId) {
            fetchIntroductionDetails();
        }
    }, [introductionId]);

    const fetchIntroductionDetails = async () => {
        try {
            const response = await fetch(`/api/recruiters/introductions/${introductionId}`);
            if (response.ok) {
                const result = await response.json();
                const introData = result.data;

                // Check if introduction is accepted
                if (introData.status !== 'accepted') {
                    alert(`Cannot create placement for ${introData.status} introduction. The employer must accept the introduction first.`);
                    router.push('/recruiters-dashboard/introductions');
                    return;
                }

                setIntroduction(introData);
            } else {
                const error = await response.json();
                alert('Error: ' + error.error);
                router.push('/recruiters-dashboard/introductions');
            }
        } catch (error) {
            console.error('Error fetching introduction:', error);
            alert('Error loading introduction details');
            router.push('/recruiters-dashboard/introductions');
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Auto-calculate fee amount when compensation or percentage changes
        if (name === 'annualCompensation' || name === 'feePercentage') {
            const compensation = name === 'annualCompensation' ? parseFloat(value) : parseFloat(formData.annualCompensation);
            const percentage = name === 'feePercentage' ? parseFloat(value) : parseFloat(formData.feePercentage);

            if (compensation && percentage) {
                const calculatedFee = (compensation * percentage / 100).toFixed(0);
                setFormData(prev => ({
                    ...prev,
                    feeAmount: calculatedFee
                }));
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!introduction) return;

        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/placements', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    candidateId: introduction.candidateId,
                    employerId: introduction.employerId,
                    jobId: introduction.jobId,
                    introductionId: introduction.id,
                    startDate: formData.startDate,
                    annualCompensation: parseFloat(formData.annualCompensation),
                    feeAmount: parseFloat(formData.feeAmount),
                    msaSnapshot: {
                        feePercentage: parseFloat(formData.feePercentage),
                        terms: 'Standard placement terms',
                        guaranteePeriod: 90
                    }
                })
            });

            if (response.ok) {
                router.push('/recruiters-dashboard/placements?success=true');
            } else {
                const error = await response.json();
                alert('Error creating placement: ' + error.error);
            }
        } catch (error) {
            console.error('Error creating placement:', error);
            alert('Error creating placement');
        } finally {
            setLoading(false);
        }
    };

    if (!introduction && introductionId) {
        return (
            <RoleGuard allowedRoles={['recruiter', 'admin']}>
                <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                    <MobileMenu />
                    <DashboardRecruiterSidebar />
                    <section className="user-dashboard">
                        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                            <BreadCrumb title="Create Placement" />
                            <MenuToggler />
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="mt-3 text-muted">Loading introduction details...</p>
                            </div>
                        </div>
                    </section>
                </div>
            </RoleGuard>
        );
    }

    return (
        <RoleGuard allowedRoles={['recruiter', 'admin']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <MobileMenu />
                <DashboardRecruiterSidebar />

                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Create Placement" />
                        <MenuToggler />

                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-title">
                                        <h4 className="dark:text-white">Record New Placement</h4>
                                        {introduction && (
                                            <p className="text-muted dark:text-gray-400">
                                                Recording placement for <strong>{introduction.candidateName}</strong> at <strong>{introduction.companyName}</strong>
                                            </p>
                                        )}
                                    </div>

                                    <div className="widget-content">
                                        <form onSubmit={handleSubmit}>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <div className="form-group mb-3">
                                                        <label className="form-label dark:text-white">Start Date *</label>
                                                        <input
                                                            type="date"
                                                            name="startDate"
                                                            className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                            value={formData.startDate}
                                                            onChange={handleInputChange}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="form-group mb-3">
                                                        <label className="form-label dark:text-white">Annual Compensation ($) *</label>
                                                        <input
                                                            type="number"
                                                            name="annualCompensation"
                                                            className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                            value={formData.annualCompensation}
                                                            onChange={handleInputChange}
                                                            placeholder="75000"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-4">
                                                    <div className="form-group mb-3">
                                                        <label className="form-label dark:text-white">Fee Percentage (%)</label>
                                                        <input
                                                            type="number"
                                                            name="feePercentage"
                                                            className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                            value={formData.feePercentage}
                                                            onChange={handleInputChange}
                                                            min="1"
                                                            max="50"
                                                            step="0.1"
                                                            placeholder="20"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="col-md-8">
                                                    <div className="form-group mb-3">
                                                        <label className="form-label dark:text-white">Fee Amount ($) *</label>
                                                        <input
                                                            type="number"
                                                            name="feeAmount"
                                                            className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                            value={formData.feeAmount}
                                                            onChange={handleInputChange}
                                                            placeholder="15000"
                                                            required
                                                        />
                                                        <small className="text-muted dark:text-gray-400">
                                                            Auto-calculated based on compensation and percentage
                                                        </small>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="form-group mb-4">
                                                <label className="form-label dark:text-white">Notes (Optional)</label>
                                                <textarea
                                                    name="notes"
                                                    className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                    rows={3}
                                                    value={formData.notes}
                                                    onChange={handleInputChange}
                                                    placeholder="Additional notes about this placement..."
                                                />
                                            </div>

                                            <div className="form-group">
                                                <button
                                                    type="submit"
                                                    className="btn btn-primary me-3"
                                                    disabled={loading}
                                                >
                                                    {loading ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                            Creating Placement...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="la la-trophy me-2"></i>
                                                            Create Placement
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() => router.back()}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </RoleGuard>
    );
};

export default CreatePlacementPage;
