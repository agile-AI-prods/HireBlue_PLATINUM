import OptimizedMarketHeatmap from '@/components/matching/OptimizedMarketHeatmap';
import AdminLayout from '@/components/admin/AdminLayout';

export default function OptimizedHeatmapPage() {
    return (
        <AdminLayout>
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Optimized Market Heatmap</h1>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                        High-performance heatmap with virtual scrolling and pagination for large datasets
                    </p>
                </div>
                <OptimizedMarketHeatmap />
            </div>
        </AdminLayout>
    );
}
