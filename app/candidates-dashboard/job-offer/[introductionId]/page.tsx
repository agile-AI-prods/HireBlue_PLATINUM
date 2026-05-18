import dynamic from "next/dynamic";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'Job Offer - Candidate Dashboard',
    description: 'Review and respond to your job offer',
};

const JobOfferPage = dynamic(
    () => import('@/components/dashboard-pages/candidates-dashboard/job-offer'),
    {
        loading: () => (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading job offer...</p>
                </div>
            </div>
        ),
    }
);

export default function CandidateJobOfferPage() {
    return <JobOfferPage />;
}
