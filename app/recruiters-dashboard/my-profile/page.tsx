import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'My Profile - Recruiter Dashboard',
    description: 'Manage your recruiter profile and settings',
};

const MyProfilePage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/my-profile'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading profile...</span>
                </div>
                <p className="mt-3 text-muted">Loading your profile...</p>
            </div>
        )
    }
);

export default function RecruiterMyProfilePage() {
    return <MyProfilePage />;
}
