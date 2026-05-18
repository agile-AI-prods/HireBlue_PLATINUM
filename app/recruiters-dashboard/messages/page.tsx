import { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
    title: 'Messages - Recruiter Dashboard',
    description: 'Communicate with candidates and employers',
};

const MessagesPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/messages'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading messages...</span>
                </div>
                <p className="mt-3 text-muted">Loading your messages...</p>
            </div>
        )
    }
);

export default function RecruiterMessagesPage() {
    return <MessagesPage />;
}
