import dynamic from "next/dynamic";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'Job Offers - Candidate Dashboard',
    description: 'View and manage your job offers',
};

const JobOffersPage = dynamic(
    () => import('@/components/dashboard-pages/candidates-dashboard/job-offers'),
    {
        loading: () => (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading job offers...</p>
                </div>
            </div>
        ),
    }
);

export default function CandidateJobOffersPage() {
    return <JobOffersPage />;
}
