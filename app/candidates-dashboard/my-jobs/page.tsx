import dynamic from "next/dynamic";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'My Jobs - Candidate Dashboard',
    description: 'View and manage all your job applications and offers in one place',
};

const MyJobsPage = dynamic(
    () => import('@/components/dashboard-pages/candidates-dashboard/my-jobs'),
    {
        loading: () => (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading your jobs...</p>
                </div>
            </div>
        ),
    }
);

export default function CandidateMyJobsPage() {
    return <MyJobsPage />;
}
