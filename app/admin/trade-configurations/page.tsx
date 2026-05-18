'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import TradeConfigurationManager from '@/components/admin/TradeConfigurationManager';

export default function TradeConfigurationPage() {
    return (
        <AdminLayout>
            <TradeConfigurationManager />
        </AdminLayout>
    );
}
