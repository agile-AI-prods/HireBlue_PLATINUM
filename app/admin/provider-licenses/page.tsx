'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import ProviderLicenseManager from '@/components/admin/ProviderLicenseManager';

export default function ProviderLicensePage() {
    return (
        <AdminLayout>
            <ProviderLicenseManager />
        </AdminLayout>
    );
}
