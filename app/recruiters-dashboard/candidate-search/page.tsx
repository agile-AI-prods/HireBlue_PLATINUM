import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'Candidate Search - Recruiter Dashboard',
    description: 'Search and find qualified candidates for your open positions',
};

const CandidateSearchPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/candidate-search'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading candidate search...</span>
                </div>
                <p className="mt-3 text-muted">Loading search interface...</p>
            </div>
        )
    }
);

export default function RecruiterCandidateSearchPage() {
    return <CandidateSearchPage />;
}
