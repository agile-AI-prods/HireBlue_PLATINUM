import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'Performance Analytics - Recruiter Dashboard',
    description: 'View your recruitment performance metrics and analytics',
};

const PerformancePage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/performance'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading analytics...</span>
                </div>
                <p className="mt-3 text-muted">Loading performance analytics...</p>
            </div>
        )
    }
);

export default function RecruiterPerformancePage() {
    return <PerformancePage />;
}
