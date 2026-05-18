'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import ComplianceDashboard from '@/components/admin/ComplianceDashboard';

export default function CompliancePage() {
    return (
        <AdminLayout>
            <ComplianceDashboard />
        </AdminLayout>
    );
}
