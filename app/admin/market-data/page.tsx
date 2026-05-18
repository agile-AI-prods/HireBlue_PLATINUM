'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import MarketHeatmapDataManager from '@/components/admin/MarketHeatmapDataManager';

export default function MarketDataPage() {
    return (
        <AdminLayout>
            <MarketHeatmapDataManager />
        </AdminLayout>
    );
}
