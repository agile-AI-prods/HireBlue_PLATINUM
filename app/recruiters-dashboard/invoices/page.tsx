'use client';

import dynamic from 'next/dynamic';

const InvoicesPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/invoices'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading invoices...</span>
                </div>
                <p className="mt-3 text-muted">Loading your invoices...</p>
            </div>
        )
    }
);

export default function RecruiterInvoicesPage() {
    return <InvoicesPage />;
}
