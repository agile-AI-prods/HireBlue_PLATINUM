import dynamic from "next/dynamic";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'Pipeline Management - Recruiter Dashboard',
    description: 'Unified pipeline management for recruiters - candidates, introductions, interviews, and employer matches',
};

const UnifiedPipeline = dynamic(
    () => import('@/components/dashboard-pages/recruiters-dashboard/unified-pipeline'),
    {
        loading: () => (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading pipeline management...</p>
                </div>
            </div>
        ),
    }
);

export default function UnifiedPipelinePage() {
    return <UnifiedPipeline />;
}
