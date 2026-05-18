import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'Create Placement - Recruiter Dashboard',
    description: 'Record a new candidate placement',
};

const CreatePlacementPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/placements/create'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading placement form...</span>
                </div>
                <p className="mt-3 text-muted">Loading placement creation form...</p>
            </div>
        )
    }
);

export default function RecruiterCreatePlacementPage() {
    return <CreatePlacementPage />;
}
