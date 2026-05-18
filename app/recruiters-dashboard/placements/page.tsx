import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'Placements - Recruiter Dashboard',
    description: 'Track successful placements and manage fees',
};

const PlacementsPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/placements'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading placements...</span>
                </div>
                <p className="mt-3 text-muted">Loading placement tracking...</p>
            </div>
        )
    }
);

export default function RecruiterPlacementsPage() {
    return <PlacementsPage />;
}
