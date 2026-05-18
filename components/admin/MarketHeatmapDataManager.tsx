'use client';

import { useEffect, useState } from 'react';
import { notification } from 'antd';

interface MarketHeatmapData {
    id: string;
    candidateId?: string;
    employerId?: string;
    trade: string;
    industry: string;
    location: string;
    supplyDemandRatio: number;
    avgMatchScore: number;
    competitiveness: string;
    salaryBenchmark?: any;
    createdAt: string;
    updatedAt: string;
}

interface MarketDataResponse {
    data: MarketHeatmapData[];
    totalCount: number;
    totalPages: number;
    currentPage: number;
    filters: {
        trades: string[];
        industries: string[];
        locations: string[];
    };
}

export default function MarketHeatmapDataManager() {
    const [data, setData] = useState<MarketDataResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingData, setEditingData] = useState<MarketHeatmapData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<MarketHeatmapData>>({});
    const [actionLoading, setActionLoading] = useState(false);

    // Filters
    const [currentPage, setCurrentPage] = useState(1);
    const [tradeFilter, setTradeFilter] = useState('');
    const [industryFilter, setIndustryFilter] = useState('');
    const [locationFilter, setLocationFilter] = useState('');

    useEffect(() => {
        fetchData();
    }, [currentPage, tradeFilter, industryFilter, locationFilter]);

    const fetchData = async () => {
        try {
            const params = new URLSearchParams({
                page: currentPage.toString(),
                limit: '50'
            });

            if (tradeFilter) params.append('trade', tradeFilter);
            if (industryFilter) params.append('industry', industryFilter);
            if (locationFilter) params.append('location', locationFilter);

            const response = await fetch(`/api/admin/market-data?${params}`);
            const result = await response.json();
            setData(result);
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to fetch market data'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item: MarketHeatmapData) => {
        setEditingData(item);
        setFormData({
            ...item,
            salaryBenchmark: item.salaryBenchmark ? JSON.stringify(item.salaryBenchmark, null, 2) : ''
        });
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingData(null);
        setFormData({
            trade: '',
            industry: '',
            location: '',
            supplyDemandRatio: 1.0,
            avgMatchScore: 0,
            competitiveness: 'Medium',
            salaryBenchmark: JSON.stringify({ min: 45000, max: 85000, median: 65000 }, null, 2)
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        setActionLoading(true);
        try {
            const method = editingData ? 'PUT' : 'POST';

            // Parse salary benchmark JSON
            let salaryBenchmark = null;
            if (formData.salaryBenchmark && typeof formData.salaryBenchmark === 'string') {
                try {
                    salaryBenchmark = JSON.parse(formData.salaryBenchmark);
                } catch (e) {
                    notification.error({
                        message: 'Error',
                        description: 'Invalid JSON format for salary benchmark'
                    });
                    setActionLoading(false);
                    return;
                }
            }

            const body = editingData
                ? { id: editingData.id, ...formData, salaryBenchmark }
                : { ...formData, salaryBenchmark };

            const response = await fetch('/api/admin/market-data', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (response.ok) {
                notification.success({
                    message: 'Success',
                    description: `Market data ${editingData ? 'updated' : 'created'} successfully`
                });
                setIsModalOpen(false);
                fetchData();
            } else {
                const error = await response.json();
                notification.error({
                    message: 'Error',
                    description: error.error || 'Failed to save market data'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to save market data'
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this market data entry?')) return;

        setActionLoading(true);
        try {
            const response = await fetch(`/api/admin/market-data?id=${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                notification.success({
                    message: 'Success',
                    description: 'Market data deleted successfully'
                });
                fetchData();
            } else {
                notification.error({
                    message: 'Error',
                    description: 'Failed to delete market data'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to delete market data'
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handlePopulateFromMatches = async () => {
        setActionLoading(true);
        try {
            const response = await fetch('/api/market-analytics', {
                method: 'POST'
            });

            if (response.ok) {
                const result = await response.json();
                notification.success({
                    message: 'Success',
                    description: `Populated ${result.summary.totalSegments || 0} market segments from real match data`
                });
                fetchData();
            } else {
                notification.error({
                    message: 'Error',
                    description: 'Failed to populate market data from matches'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to populate market data from matches'
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleImportExcel = async () => {
        setActionLoading(true);
        try {
            const response = await fetch('/api/admin/import-excel-data', {
                method: 'POST'
            });

            if (response.ok) {
                const result = await response.json();
                notification.success({
                    message: 'Success',
                    description: `Imported ${result.results.heatmapData || 0} market data entries from Excel`
                });
                fetchData();
            } else {
                notification.error({
                    message: 'Error',
                    description: 'Failed to import Excel data'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to import Excel data'
            });
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2">Loading market data...</span>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Market Heatmap Data Manager</h1>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">Manage market analytics data for heatmap visualization</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={handlePopulateFromMatches}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center"
                        disabled={actionLoading}
                    >
                        <span className="mr-2">🔄</span>
                        Populate from Matches
                    </button>
                    <button
                        onClick={handleImportExcel}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
                        disabled={actionLoading}
                    >
                        <span className="mr-2">📊</span>
                        Import Excel Data
                    </button>
                    <button
                        onClick={handleCreate}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                    >
                        <span className="mr-2">+</span>
                        Add Market Data
                    </button>
                </div>
            </div>

            {/* Statistics */}
            {data && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-blue-600">{data.totalCount}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Total Data Points</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-green-600">{data.filters.trades.length}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Trades Covered</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-orange-600">{data.filters.industries.length}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Industries</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-purple-600">{data.filters.locations.length}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Locations</div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Trade</label>
                        <select
                            value={tradeFilter}
                            onChange={(e) => setTradeFilter(e.target.value)}
                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="">All Trades</option>
                            {data?.filters.trades.map(trade => (
                                <option key={trade} value={trade}>{trade}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Industry</label>
                        <select
                            value={industryFilter}
                            onChange={(e) => setIndustryFilter(e.target.value)}
                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="">All Industries</option>
                            {data?.filters.industries.map(industry => (
                                <option key={industry} value={industry}>{industry}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                        <select
                            value={locationFilter}
                            onChange={(e) => setLocationFilter(e.target.value)}
                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="">All Locations</option>
                            {data?.filters.locations.map(location => (
                                <option key={location} value={location}>{location}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={() => {
                                setTradeFilter('');
                                setIndustryFilter('');
                                setLocationFilter('');
                                setCurrentPage(1);
                            }}
                            className="w-full bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Market Segment</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Supply/Demand</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Avg Match Score</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Competitiveness</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Salary Range</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                            {data?.data.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="px-4 py-4">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{item.trade}</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-300">{item.industry}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{item.location}</div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="text-sm text-gray-900 dark:text-white">{item.supplyDemandRatio.toFixed(2)}</div>
                                        <div className={`text-xs ${item.supplyDemandRatio > 1.5 ? 'text-red-600' :
                                            item.supplyDemandRatio > 1 ? 'text-yellow-600' : 'text-green-600'
                                            }`}>
                                            {item.supplyDemandRatio > 1.5 ? 'High Demand' :
                                                item.supplyDemandRatio > 1 ? 'Moderate' : 'Candidate Surplus'}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="text-sm text-gray-900 dark:text-white">{item.avgMatchScore.toFixed(1)}%</div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-1">
                                            <div
                                                className="bg-blue-600 h-2 rounded-full"
                                                style={{ width: `${item.avgMatchScore}%` }}
                                            ></div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.competitiveness === 'High'
                                            ? 'bg-red-100 text-red-800'
                                            : item.competitiveness === 'Medium'
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : 'bg-green-100 text-green-800'
                                            }`}>
                                            {item.competitiveness}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        {item.salaryBenchmark && typeof item.salaryBenchmark === 'object' ? (
                                            <div className="text-sm text-gray-900">
                                                ${item.salaryBenchmark.min?.toLocaleString()} - ${item.salaryBenchmark.max?.toLocaleString()}
                                                <div className="text-xs text-gray-600">
                                                    Median: ${item.salaryBenchmark.median?.toLocaleString()}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-sm text-gray-500">No data</div>
                                        )}
                                    </td>
                                    <td className="px-4 py-4 text-sm">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleEdit(item)}
                                                className="text-blue-600 hover:text-blue-800"
                                                disabled={actionLoading}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="text-red-600 hover:text-red-800"
                                                disabled={actionLoading}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {data?.data.length === 0 && (
                    <div className="text-center py-8">
                        <div className="text-gray-500">No market data found</div>
                        <div className="mt-2 space-x-2">
                            <button
                                onClick={handleCreate}
                                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                                Create your first entry
                            </button>
                            <span className="text-gray-400">or</span>
                            <button
                                onClick={handlePopulateFromMatches}
                                className="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300"
                            >
                                Populate from real matches
                            </button>
                            <span className="text-gray-400">or</span>
                            <button
                                onClick={handleImportExcel}
                                className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                            >
                                Import from Excel
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {data && data.totalPages > 1 && (
                <div className="flex justify-between items-center mt-6">
                    <div className="text-sm text-gray-600">
                        Showing {((currentPage - 1) * 50) + 1} to {Math.min(currentPage * 50, data.totalCount)} of {data.totalCount} entries
                    </div>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="px-3 py-1 bg-blue-600 text-white rounded">
                            {currentPage} of {data.totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(data.totalPages, prev + 1))}
                            disabled={currentPage === data.totalPages}
                            className="px-3 py-1 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                            {editingData ? 'Edit' : 'Create'} Market Data
                        </h2>

                        <div className="space-y-4">
                            {/* Basic Info */}
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Trade *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.trade || ''}
                                        onChange={(e) => setFormData(prev => ({ ...prev, trade: e.target.value }))}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="e.g., Electrician"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Industry *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.industry || ''}
                                        onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="e.g., Construction"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Location *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.location || ''}
                                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="e.g., Austin, TX"
                                    />
                                </div>
                            </div>

                            {/* Metrics */}
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Supply/Demand Ratio
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={formData.supplyDemandRatio || 0}
                                        onChange={(e) => setFormData(prev => ({ ...prev, supplyDemandRatio: parseFloat(e.target.value) || 0 }))}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="1.0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Avg Match Score (%)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={formData.avgMatchScore || 0}
                                        onChange={(e) => setFormData(prev => ({ ...prev, avgMatchScore: parseFloat(e.target.value) || 0 }))}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="75"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Competitiveness
                                    </label>
                                    <select
                                        value={formData.competitiveness || ''}
                                        onChange={(e) => setFormData(prev => ({ ...prev, competitiveness: e.target.value }))}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>
                            </div>

                            {/* Salary Benchmark */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Salary Benchmark (JSON)
                                </label>
                                <textarea
                                    value={formData.salaryBenchmark || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, salaryBenchmark: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    rows={4}
                                    placeholder='{"min": 45000, "max": 85000, "median": 65000}'
                                />
                                <div className="text-xs text-gray-500 mt-1">
                                    JSON format with min, max, and median salary values
                                </div>
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div className="flex justify-end space-x-3 mt-6">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                disabled={actionLoading || !formData.trade || !formData.industry || !formData.location}
                            >
                                {actionLoading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
