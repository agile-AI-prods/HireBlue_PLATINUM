'use client';

import { useEffect, useState } from 'react';
import { notification } from 'antd';

interface ProviderLicense {
    id: string;
    provider: string;
    licenseType: string;
    licenseNumber: string;
    status: string;
    state: string;
    county?: string;
    issueDate?: string;
    expirationDate?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    email?: string;
    dateOfBirth?: string;
    city?: string;
    stateFull?: string;
    zipcode?: string;
    source?: string;
    importedAt: string;
}

interface ProviderLicenseResponse {
    licenses: ProviderLicense[];
    totalCount: number;
    totalPages: number;
    currentPage: number;
    filters: {
        states: string[];
        statuses: string[];
    };
}

export default function ProviderLicenseManager() {
    const [data, setData] = useState<ProviderLicenseResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingLicense, setEditingLicense] = useState<ProviderLicense | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<ProviderLicense>>({});
    const [actionLoading, setActionLoading] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [uploadResult, setUploadResult] = useState<any>(null);

    // Filters
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [stateFilter, setStateFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchLicenses();
    }, [currentPage, searchTerm, stateFilter, statusFilter]);

    const fetchLicenses = async () => {
        try {
            const params = new URLSearchParams({
                page: currentPage.toString(),
                limit: '50'
            });

            if (searchTerm) params.append('search', searchTerm);
            if (stateFilter) params.append('state', stateFilter);
            if (statusFilter) params.append('status', statusFilter);

            const response = await fetch(`/api/admin/provider-licenses?${params}`);
            const result = await response.json();
            setData(result);
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to fetch provider licenses'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (license: ProviderLicense) => {
        setEditingLicense(license);
        setFormData({
            ...license,
            issueDate: license.issueDate ? license.issueDate.split('T')[0] : '',
            expirationDate: license.expirationDate ? license.expirationDate.split('T')[0] : '',
            dateOfBirth: license.dateOfBirth ? license.dateOfBirth.split('T')[0] : ''
        });
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingLicense(null);
        setFormData({
            provider: 'MANUAL',
            licenseType: '',
            licenseNumber: '',
            status: 'Active',
            state: '',
            county: '',
            firstName: '',
            lastName: '',
            phone: '',
            email: '',
            city: '',
            zipcode: '',
            source: 'manual'
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        setActionLoading(true);
        try {
            const method = editingLicense ? 'PUT' : 'POST';
            const body = editingLicense
                ? { id: editingLicense.id, ...formData }
                : formData;

            const response = await fetch('/api/admin/provider-licenses', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (response.ok) {
                notification.success({
                    message: 'Success',
                    description: `Provider license ${editingLicense ? 'updated' : 'created'} successfully`
                });
                setIsModalOpen(false);
                fetchLicenses();
            } else {
                const error = await response.json();
                notification.error({
                    message: 'Error',
                    description: error.error || 'Failed to save license'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to save license'
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this provider license?')) return;

        setActionLoading(true);
        try {
            const response = await fetch(`/api/admin/provider-licenses?id=${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                notification.success({
                    message: 'Success',
                    description: 'Provider license deleted successfully'
                });
                fetchLicenses();
            } else {
                notification.error({
                    message: 'Error',
                    description: 'Failed to delete license'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to delete license'
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleBulkUpload = () => {
        setIsUploadModalOpen(true);
        setUploadFile(null);
        setUploadResult(null);
    };

    const handleUploadFile = async () => {
        if (!uploadFile) {
            notification.error({
                message: 'Error',
                description: 'Please select a CSV file to upload'
            });
            return;
        }

        setUploadLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', uploadFile);
            formData.append('source', uploadFile.name);

            const response = await fetch('/api/admin/provider-licenses/upload', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                setUploadResult(result);
                notification.success({
                    message: 'Success',
                    description: `Upload completed! Inserted: ${result.inserted}, Updated: ${result.updated}, Errors: ${result.errors}`
                });
                fetchLicenses(); // Refresh the data
            } else {
                notification.error({
                    message: 'Error',
                    description: result.error || 'Failed to upload CSV file'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to upload CSV file'
            });
        } finally {
            setUploadLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2">Loading provider licenses...</span>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Provider License Manager</h1>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">Manage professional licenses from various providers</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={handleBulkUpload}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
                    >
                        <span className="mr-2">📁</span>
                        Bulk Upload CSV
                    </button>
                    <button
                        onClick={handleCreate}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                    >
                        <span className="mr-2">+</span>
                        Add License
                    </button>
                </div>
            </div>

            {/* Statistics */}
            {data && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-blue-600">{data.totalCount}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Total Licenses</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-green-600">
                            {data.licenses.filter(l => l.status.toLowerCase().includes('active')).length}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Active Licenses</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-orange-600">
                            {data.licenses.filter(l => l.expirationDate && new Date(l.expirationDate) < new Date()).length}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Expired Licenses</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-purple-600">{data.filters.states.length}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">States Covered</div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search</label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="License number, name, type..."
                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                        <select
                            value={stateFilter}
                            onChange={(e) => setStateFilter(e.target.value)}
                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="">All States</option>
                            {data?.filters.states.map(state => (
                                <option key={state} value={state}>{state}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="">All Statuses</option>
                            {data?.filters.statuses.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setStateFilter('');
                                setStatusFilter('');
                                setCurrentPage(1);
                            }}
                            className="w-full bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Licenses Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">License Info</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Holder</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Location</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Dates</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                            {data?.licenses.map((license) => (
                                <tr key={license.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="px-4 py-4">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{license.licenseNumber}</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-300">{license.licenseType}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{license.provider}</div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="text-sm text-gray-900 dark:text-white">
                                            {license.firstName} {license.lastName}
                                        </div>
                                        {license.email && (
                                            <div className="text-sm text-gray-600 dark:text-gray-300">{license.email}</div>
                                        )}
                                        {license.phone && (
                                            <div className="text-sm text-gray-600 dark:text-gray-300">{license.phone}</div>
                                        )}
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="text-sm text-gray-900 dark:text-white">{license.state}</div>
                                        {license.city && (
                                            <div className="text-sm text-gray-600 dark:text-gray-300">{license.city}</div>
                                        )}
                                        {license.zipcode && (
                                            <div className="text-sm text-gray-600 dark:text-gray-300">{license.zipcode}</div>
                                        )}
                                    </td>
                                    <td className="px-4 py-4">
                                        {license.issueDate && (
                                            <div className="text-sm text-gray-600 dark:text-gray-300">
                                                Issued: {new Date(license.issueDate).toLocaleDateString()}
                                            </div>
                                        )}
                                        {license.expirationDate && (
                                            <div className="text-sm text-gray-600 dark:text-gray-300">
                                                Expires: {new Date(license.expirationDate).toLocaleDateString()}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${license.status.toLowerCase().includes('active')
                                            ? 'bg-green-100 text-green-800'
                                            : license.status.toLowerCase().includes('expired')
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {license.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-sm">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleEdit(license)}
                                                className="text-blue-600 hover:text-blue-800"
                                                disabled={actionLoading}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(license.id)}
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

                {data?.licenses.length === 0 && (
                    <div className="text-center py-8">
                        <div className="text-gray-500">No provider licenses found</div>
                        <div className="mt-2 space-x-2">
                            <button
                                onClick={handleCreate}
                                className="text-blue-600 hover:text-blue-800"
                            >
                                Create your first license
                            </button>
                            <span className="text-gray-400">or</span>
                            <button
                                onClick={handleBulkUpload}
                                className="text-green-600 hover:text-green-800"
                            >
                                Upload CSV file
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {data && data.totalPages > 1 && (
                <div className="flex justify-between items-center mt-6">
                    <div className="text-sm text-gray-600">
                        Showing {((currentPage - 1) * 50) + 1} to {Math.min(currentPage * 50, data.totalCount)} of {data.totalCount} licenses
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
                    <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">
                            {editingLicense ? 'Edit' : 'Create'} Provider License
                        </h2>

                        <div className="grid grid-cols-2 gap-4">
                            {/* License Info */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    License Number *
                                </label>
                                <input
                                    type="text"
                                    value={formData.licenseNumber || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, licenseNumber: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    placeholder="License number"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    License Type
                                </label>
                                <input
                                    type="text"
                                    value={formData.licenseType || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, licenseType: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    placeholder="e.g., Electrician"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    State *
                                </label>
                                <input
                                    type="text"
                                    value={formData.state || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    placeholder="e.g., TX"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status
                                </label>
                                <select
                                    value={formData.status || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Expired">Expired</option>
                                    <option value="Suspended">Suspended</option>
                                    <option value="Pending">Pending</option>
                                </select>
                            </div>

                            {/* Personal Info */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    First Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.firstName || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Last Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.lastName || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={formData.email || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>

                            {/* Location */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    City
                                </label>
                                <input
                                    type="text"
                                    value={formData.city || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    ZIP Code
                                </label>
                                <input
                                    type="text"
                                    value={formData.zipcode || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, zipcode: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>

                            {/* Dates */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Issue Date
                                </label>
                                <input
                                    type="date"
                                    value={formData.issueDate || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, issueDate: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Expiration Date
                                </label>
                                <input
                                    type="date"
                                    value={formData.expirationDate || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, expirationDate: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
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
                                disabled={actionLoading || !formData.licenseNumber || !formData.state}
                            >
                                {actionLoading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CSV Upload Modal */}
            {isUploadModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                            Upload CSV File
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Select CSV File
                                </label>
                                <input
                                    type="file"
                                    accept=".csv"
                                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                            </div>

                            {uploadResult && (
                                <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white mb-2">Upload Results:</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-300">
                                        <div>✅ Inserted: {uploadResult.inserted}</div>
                                        <div>🔄 Updated: {uploadResult.updated}</div>
                                        <div>❌ Errors: {uploadResult.errors}</div>
                                    </div>
                                </div>
                            )}

                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                <p>CSV should contain columns:</p>
                                <p>license_number, license_type, state, status, first_name, last_name, etc.</p>
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div className="flex justify-end space-x-3 mt-6">
                            <button
                                onClick={() => {
                                    setIsUploadModalOpen(false);
                                    setUploadFile(null);
                                    setUploadResult(null);
                                }}
                                className="bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg"
                                disabled={uploadLoading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUploadFile}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                disabled={uploadLoading || !uploadFile}
                            >
                                {uploadLoading ? 'Uploading...' : 'Upload'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
