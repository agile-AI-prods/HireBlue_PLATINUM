'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import UnifiedAnalyticsDashboard from '@/components/admin/UnifiedAnalyticsDashboard';

export default function AnalyticsPage() {
    return (
        <AdminLayout>
            <UnifiedAnalyticsDashboard />
        </AdminLayout>
    );
}