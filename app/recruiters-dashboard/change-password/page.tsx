import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'Change Password - Recruiter Dashboard',
    description: 'Update your account password and security settings',
};

const ChangePasswordPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/change-password'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Loading security settings...</p>
            </div>
        )
    }
);

export default function RecruiterChangePasswordPage() {
    return <ChangePasswordPage />;
}
