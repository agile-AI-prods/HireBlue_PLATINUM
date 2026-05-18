"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardRecruiterSidebar from "../../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../../BreadCrumb";
import MenuToggler from "../../../MenuToggler";
import IntroductionWizard from "@/components/recruiters-dashboard/IntroductionWizard";

const CreateIntroductionPage = () => {
    const { data: session } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [showWizard, setShowWizard] = useState(false);

    const candidateId = searchParams.get('candidateId');

    useEffect(() => {
        if (session?.user && candidateId) {
            // Auto-open wizard if candidate is pre-selected
            setShowWizard(true);
        }
    }, [session?.user, candidateId]);

    const handleSuccess = () => {
        // Navigate back to introductions list
        router.push('/recruiters-dashboard/introductions');
    };

    const handleClose = () => {
        // Navigate back to candidate search or introductions
        router.push('/recruiters-dashboard/candidate-search');
    };

    if (!session?.user) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Create Introduction" />
                        <MenuToggler />
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="text-center py-5">
                                    <p>Please log in to create an introduction.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
            <DashboardRecruiterSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Create Introduction" />
                    <MenuToggler />

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">Create Candidate Introduction</h4>
                                </div>
                                <div className="widget-content">
                                    <p className="text-muted dark:text-gray-400 mb-4">
                                        Introduce a qualified candidate to an employer for their open position.
                                        This will create a 365-day ownership period for this candidate-employer relationship.
                                    </p>

                                    {candidateId && (
                                        <div className="alert alert-info mb-4">
                                            <i className="la la-info-circle mr-2"></i>
                                            Pre-selected candidate ID: <strong>{candidateId}</strong>
                                        </div>
                                    )}

                                    <div className="text-center">
                                        <button
                                            onClick={() => setShowWizard(true)}
                                            className="btn btn-primary btn-lg"
                                        >
                                            <i className="la la-handshake mr-2"></i>
                                            Start Introduction Process
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Introduction Wizard Modal */}
            <IntroductionWizard
                isOpen={showWizard}
                onClose={handleClose}
                onSuccess={handleSuccess}
                candidateId={candidateId || undefined}
            />
        </div>
    );
};

export default CreateIntroductionPage;
