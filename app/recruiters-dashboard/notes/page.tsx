'use client';

import dynamic from 'next/dynamic';

const NotesPage = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/notes'),
    {
        loading: () => (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading notes...</span>
                </div>
                <p className="mt-3 text-muted">Loading your notes...</p>
            </div>
        )
    }
);

export default function RecruiterNotesPage() {
    return <NotesPage />;
}
