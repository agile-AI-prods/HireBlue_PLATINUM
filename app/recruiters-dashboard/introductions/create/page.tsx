import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'Create Introduction - Recruiter Dashboard',
    description: 'Create a new candidate introduction for an employer',
};

const CreateIntroductionPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/introductions/create'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading introduction wizard...</span>
                </div>
                <p className="mt-3 text-muted">Loading introduction creation form...</p>
            </div>
        )
    }
);

export default function RecruiterCreateIntroductionPage() {
    return <CreateIntroductionPage />;
}
