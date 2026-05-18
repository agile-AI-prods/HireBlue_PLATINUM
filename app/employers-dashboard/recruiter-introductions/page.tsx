'use client';

import dynamic from 'next/dynamic';

const RecruiterIntroductionsPage = dynamic(
    () => import('@/components/dashboard-pages/employers-dashboard/recruiter-introductions'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading introductions...</span>
                </div>
                <p className="mt-3 text-muted">Loading recruiter introductions...</p>
            </div>
        )
    }
);

export default function EmployerRecruiterIntroductionsPage() {
    return <RecruiterIntroductionsPage />;
}
