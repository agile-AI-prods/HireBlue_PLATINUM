'use client';

import { useState, useEffect } from 'react';
import { notification } from 'antd';

interface ComplianceItem {
    id: string;
    type: 'license' | 'certification' | 'background_check' | 'insurance' | 'contract';
    entity: 'candidate' | 'employer' | 'recruiter';
    entityId: string;
    entityName: string;
    status: 'compliant' | 'expired' | 'expiring_soon' | 'missing' | 'under_review';
    description: string;
    expirationDate?: string;
    lastChecked: string;
    priority: 'high' | 'medium' | 'low';
    actions: string[];
}

interface ComplianceStats {
    total: number;
    compliant: number;
    expired: number;
    expiringSoon: number;
    missing: number;
    underReview: number;
}

export default function ComplianceDashboard() {
    const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([]);
    const [stats, setStats] = useState<ComplianceStats>({
        total: 0,
        compliant: 0,
        expired: 0,
        expiringSoon: 0,
        missing: 0,
        underReview: 0
    });
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [darkMode, setDarkMode] = useState(false);
    const [filter, setFilter] = useState<{
        status: string;
        type: string;
        entity: string;
        search: string;
    }>({
        status: 'all',
        type: 'all',
        entity: 'all',
        search: ''
    });

    // Initialize dark mode from localStorage
    useEffect(() => {
        const savedDarkMode = localStorage.getItem('complianceDarkMode');
        if (savedDarkMode) {
            setDarkMode(JSON.parse(savedDarkMode));
        } else {
            // Check system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setDarkMode(prefersDark);
        }
    }, []);

    // Toggle dark mode
    const toggleDarkMode = () => {
        const newDarkMode = !darkMode;
        setDarkMode(newDarkMode);
        localStorage.setItem('complianceDarkMode', JSON.stringify(newDarkMode));
    };

    // Fetch real compliance data
    const fetchComplianceData = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                status: filter.status,
                type: filter.type,
                entity: filter.entity,
                search: filter.search
            });

            const response = await fetch(`/api/admin/compliance?${params}`);
            if (!response.ok) {
                throw new Error('Failed to fetch compliance data');
            }

            const data = await response.json();
            setComplianceItems(data.items || []);
            setStats(data.stats || {
                total: 0,
                compliant: 0,
                expired: 0,
                expiringSoon: 0,
                missing: 0,
                underReview: 0
            });

            // Show warning if using mock data
            if (data.warning) {
                notification.warning({
                    message: 'Database Connection Issue',
                    description: data.warning,
                    placement: 'topRight',
                    duration: 8,
                });
            }
        } catch (error) {
            console.error('Error fetching compliance data:', error);
            notification.error({
                message: 'Failed to Load Compliance Data',
                description: 'Unable to fetch compliance information. Please try again.',
                placement: 'topRight',
                duration: 5,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComplianceData();
    }, [filter]);

    // Run compliance check
    const runComplianceCheck = async () => {
        try {
            setActionLoading('compliance_check');
            const response = await fetch('/api/admin/compliance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'run_check' })
            });

            if (!response.ok) {
                throw new Error('Failed to run compliance check');
            }

            const result = await response.json();
            notification.success({
                message: 'Compliance Check Completed',
                description: `Checked ${result.results.candidatesChecked} candidates, ${result.results.employersChecked} employers, ${result.results.recruitersChecked} recruiters. Found ${result.results.issuesFound} issues.`,
                placement: 'topRight',
                duration: 6,
            });

            // Refresh data after check
            await fetchComplianceData();
        } catch (error) {
            console.error('Error running compliance check:', error);
            notification.error({
                message: 'Compliance Check Failed',
                description: 'Unable to run compliance check. Please try again.',
                placement: 'topRight',
                duration: 5,
            });
        } finally {
            setActionLoading(null);
        }
    };

    // Export compliance data
    const exportData = async (format: 'pdf' | 'excel') => {
        try {
            setActionLoading(`export_${format}`);
            const response = await fetch('/api/admin/compliance/export', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    format,
                    filters: filter
                })
            });

            if (!response.ok) {
                throw new Error(`Failed to export ${format.toUpperCase()}`);
            }

            // Download the file
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `compliance-report-${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            notification.success({
                message: 'Export Successful',
                description: `${format.toUpperCase()} report has been downloaded successfully.`,
                placement: 'topRight',
                duration: 4,
            });
        } catch (error) {
            console.error(`Error exporting ${format}:`, error);
            notification.error({
                message: 'Export Failed',
                description: `Failed to export ${format.toUpperCase()} report. Please try again.`,
                placement: 'topRight',
                duration: 5,
            });
        } finally {
            setActionLoading(null);
        }
    };

    // Schedule report
    const scheduleReport = async () => {
        try {
            setActionLoading('schedule');
            const response = await fetch('/api/admin/compliance/export', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    frequency: 'weekly',
                    email: 'admin@hireblue.com',
                    format: 'pdf',
                    filters: filter
                })
            });

            if (!response.ok) {
                throw new Error('Failed to schedule report');
            }

            const result = await response.json();
            notification.success({
                message: 'Report Scheduled Successfully',
                description: `Weekly compliance report has been scheduled. Next run: ${new Date(result.schedule.nextRun).toLocaleDateString()}`,
                placement: 'topRight',
                duration: 6,
            });
        } catch (error) {
            console.error('Error scheduling report:', error);
            notification.error({
                message: 'Scheduling Failed',
                description: 'Failed to schedule the compliance report. Please try again.',
                placement: 'topRight',
                duration: 5,
            });
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            compliant: 'bg-green-100 text-green-800',
            expired: 'bg-red-100 text-red-800',
            expiring_soon: 'bg-yellow-100 text-yellow-800',
            missing: 'bg-gray-100 text-gray-800',
            under_review: 'bg-blue-100 text-blue-800'
        };

        const labels = {
            compliant: 'Compliant',
            expired: 'Expired',
            expiring_soon: 'Expiring Soon',
            missing: 'Missing',
            under_review: 'Under Review'
        };

        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[status as keyof typeof variants]}`}>
                {labels[status as keyof typeof labels]}
            </span>
        );
    };

    const getPriorityBadge = (priority: string) => {
        const variants = {
            high: 'bg-red-100 text-red-800',
            medium: 'bg-yellow-100 text-yellow-800',
            low: 'bg-green-100 text-green-800'
        };

        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[priority as keyof typeof variants]}`}>
                {priority.toUpperCase()}
            </span>
        );
    };

    const filteredItems = complianceItems;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-200 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
            <div className={`p-6 space-y-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Compliance Dashboard</h1>
                        <p className={`mt-1 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Monitor and manage compliance across all entities</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        {/* Dark Mode Toggle */}
                        <button
                            onClick={toggleDarkMode}
                            className={`p-2 rounded-lg transition-colors ${darkMode
                                ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400'
                                : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-300'
                                }`}
                            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            <i className={`la ${darkMode ? 'la-sun' : 'la-moon'} text-xl`}></i>
                        </button>

                        {/* Run Compliance Check Button */}
                        <button
                            onClick={runComplianceCheck}
                            disabled={actionLoading === 'compliance_check'}
                            className={`px-4 py-2 rounded-lg flex items-center transition-colors ${darkMode
                                ? 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white'
                                }`}
                        >
                            {actionLoading === 'compliance_check' ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Running Check...
                                </>
                            ) : (
                                <>
                                    <i className="la la-search mr-2"></i>
                                    Run Compliance Check
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                    <div className={`rounded-lg shadow p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stats.total}</div>
                        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Items</div>
                    </div>
                    <div className={`rounded-lg shadow p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="text-2xl font-bold text-green-600">{stats.compliant}</div>
                        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Compliant</div>
                    </div>
                    <div className={`rounded-lg shadow p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="text-2xl font-bold text-red-600">{stats.expired}</div>
                        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Expired</div>
                    </div>
                    <div className={`rounded-lg shadow p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="text-2xl font-bold text-yellow-600">{stats.expiringSoon}</div>
                        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Expiring Soon</div>
                    </div>
                    <div className={`rounded-lg shadow p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className={`text-2xl font-bold ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{stats.missing}</div>
                        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Missing</div>
                    </div>
                    <div className={`rounded-lg shadow p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="text-2xl font-bold text-blue-600">{stats.underReview}</div>
                        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Under Review</div>
                    </div>
                </div>

                {/* Alerts for Critical Issues */}
                {stats.expired > 0 && (
                    <div className={`rounded-lg p-4 ${darkMode ? 'bg-red-900 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
                        <div className="flex items-center">
                            <i className={`la la-exclamation-triangle mr-2 ${darkMode ? 'text-red-400' : 'text-red-600'}`}></i>
                            <div className={darkMode ? 'text-red-300' : 'text-red-800'}>
                                <strong>{stats.expired} expired compliance items</strong> require immediate attention.
                                These may affect platform access and job matching.
                            </div>
                        </div>
                    </div>
                )}

                {stats.expiringSoon > 0 && (
                    <div className={`rounded-lg p-4 ${darkMode ? 'bg-yellow-900 border border-yellow-700' : 'bg-yellow-50 border border-yellow-200'}`}>
                        <div className="flex items-center">
                            <i className={`la la-clock mr-2 ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}></i>
                            <div className={darkMode ? 'text-yellow-300' : 'text-yellow-800'}>
                                <strong>{stats.expiringSoon} compliance items</strong> are expiring within 30 days.
                                Consider sending renewal notifications.
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className={`rounded-lg shadow p-6 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                    <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Filters</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Search</label>
                            <input
                                type="text"
                                placeholder="Search by name or description..."
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode
                                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                    }`}
                                value={filter.search}
                                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Status</label>
                            <select
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode
                                    ? 'bg-gray-700 border-gray-600 text-white'
                                    : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                value={filter.status}
                                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                            >
                                <option value="all">All Statuses</option>
                                <option value="compliant">Compliant</option>
                                <option value="expired">Expired</option>
                                <option value="expiring_soon">Expiring Soon</option>
                                <option value="missing">Missing</option>
                                <option value="under_review">Under Review</option>
                            </select>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Type</label>
                            <select
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode
                                    ? 'bg-gray-700 border-gray-600 text-white'
                                    : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                value={filter.type}
                                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                            >
                                <option value="all">All Types</option>
                                <option value="license">License</option>
                                <option value="certification">Certification</option>
                                <option value="background_check">Background Check</option>
                                <option value="insurance">Insurance</option>
                                <option value="contract">Contract</option>
                            </select>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Entity</label>
                            <select
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode
                                    ? 'bg-gray-700 border-gray-600 text-white'
                                    : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                value={filter.entity}
                                onChange={(e) => setFilter({ ...filter, entity: e.target.value })}
                            >
                                <option value="all">All Entities</option>
                                <option value="candidate">Candidates</option>
                                <option value="employer">Employers</option>
                                <option value="recruiter">Recruiters</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Compliance Items Table */}
                <div className={`rounded-lg shadow ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                    <div className={`px-6 py-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Compliance Items ({filteredItems.length})</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className={darkMode ? 'bg-gray-700' : 'bg-gray-50'}>
                                <tr>
                                    <th className={`text-left px-6 py-3 text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>Entity</th>
                                    <th className={`text-left px-6 py-3 text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>Type</th>
                                    <th className={`text-left px-6 py-3 text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>Description</th>
                                    <th className={`text-left px-6 py-3 text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>Status</th>
                                    <th className={`text-left px-6 py-3 text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>Priority</th>
                                    <th className={`text-left px-6 py-3 text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>Expiration</th>
                                    <th className={`text-left px-6 py-3 text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-300' : 'text-gray-500'}`}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${darkMode ? 'bg-gray-800 divide-gray-700' : 'bg-white divide-gray-200'}`}>
                                {filteredItems.map((item) => (
                                    <tr key={item.id} className={`transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{item.entityName}</div>
                                                <div className={`text-sm capitalize ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{item.entity}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`text-sm capitalize ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                                                {item.type.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>{item.description}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(item.status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getPriorityBadge(item.priority)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {item.expirationDate ? (
                                                <div>
                                                    <div className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{item.expirationDate}</div>
                                                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                        {new Date(item.expirationDate) < new Date() ?
                                                            'Expired' :
                                                            `${Math.ceil((new Date(item.expirationDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days`
                                                        }
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>N/A</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex space-x-2">
                                                {item.actions.slice(0, 2).map((action, index) => (
                                                    <button
                                                        key={index}
                                                        className={`text-xs border rounded px-2 py-1 transition-colors ${darkMode
                                                            ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                                                            }`}
                                                        onClick={() => {
                                                            notification.success({
                                                                message: 'Action Initiated',
                                                                description: `Action "${action}" has been initiated for ${item.entityName}`,
                                                                placement: 'topRight',
                                                                duration: 4,
                                                            });
                                                        }}
                                                    >
                                                        {action}
                                                    </button>
                                                ))}
                                                {item.actions.length > 2 && (
                                                    <button className={`text-xs border rounded px-2 py-1 transition-colors ${darkMode
                                                        ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                                                        }`}>
                                                        +{item.actions.length - 2} more
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredItems.length === 0 && (
                        <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {loading ? 'Loading compliance data...' : 'No compliance items found. This means all entities are compliant or no data is available.'}
                        </div>
                    )}
                </div>

                {/* Compliance Reports */}
                <div className={`rounded-lg shadow p-6 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                    <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Compliance Reports</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                            onClick={() => exportData('pdf')}
                            disabled={actionLoading === 'export_pdf'}
                            className={`border rounded-lg p-4 flex flex-col items-center justify-center h-20 transition-colors ${darkMode
                                ? 'border-gray-600 hover:bg-gray-700 disabled:bg-gray-800'
                                : 'border-gray-300 hover:bg-gray-50 disabled:bg-gray-100'
                                }`}
                        >
                            {actionLoading === 'export_pdf' ? (
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <i className="la la-file-pdf text-2xl mb-2 text-red-600"></i>
                                    <span className={`text-sm font-semibold ${darkMode ? 'text-red-400' : 'text-red-600'}`}>Generating PDF...</span>
                                </div>
                            ) : (
                                <>
                                    <i className="la la-file-pdf text-2xl mb-2 text-red-600"></i>
                                    <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Export PDF Report</span>
                                </>
                            )}
                        </button>
                        <button
                            onClick={() => exportData('excel')}
                            disabled={actionLoading === 'export_excel'}
                            className={`border rounded-lg p-4 flex flex-col items-center justify-center h-20 transition-colors ${darkMode
                                ? 'border-gray-600 hover:bg-gray-700 disabled:bg-gray-800'
                                : 'border-gray-300 hover:bg-gray-50 disabled:bg-gray-100'
                                }`}
                        >
                            {actionLoading === 'export_excel' ? (
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <i className="la la-file-excel text-2xl mb-2 text-green-600"></i>
                                    <span className={`text-sm font-semibold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>Generating Excel...</span>
                                </div>
                            ) : (
                                <>
                                    <i className="la la-file-excel text-2xl mb-2 text-green-600"></i>
                                    <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Export Excel Report</span>
                                </>
                            )}
                        </button>
                        <button
                            onClick={scheduleReport}
                            disabled={actionLoading === 'schedule'}
                            className={`border rounded-lg p-4 flex flex-col items-center justify-center h-20 transition-colors ${darkMode
                                ? 'border-gray-600 hover:bg-gray-700 disabled:bg-gray-800'
                                : 'border-gray-300 hover:bg-gray-50 disabled:bg-gray-100'
                                }`}
                        >
                            {actionLoading === 'schedule' ? (
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <i className="la la-calendar text-2xl mb-2 text-blue-600"></i>
                                    <span className={`text-sm font-semibold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>Scheduling...</span>
                                </div>
                            ) : (
                                <>
                                    <i className="la la-calendar text-2xl mb-2 text-blue-600"></i>
                                    <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Schedule Report</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}