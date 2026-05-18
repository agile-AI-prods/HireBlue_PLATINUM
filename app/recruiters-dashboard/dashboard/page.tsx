"use client";
import dynamic from 'next/dynamic';
import RoleGuard from '@/components/common/RoleGuard';

// Dynamically import the dashboard to ensure it's client-side only
const RecruiterDashboard = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/dashboard'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading dashboard...</span>
                </div>
                <p className="mt-3 text-muted">Loading your recruitment dashboard...</p>
            </div>
        )
    }
);

export default function RecruiterDashboardPage() {
    return (
        <RoleGuard allowedRoles={['recruiter']}>
            <RecruiterDashboard />
        </RoleGuard>
    );
}
