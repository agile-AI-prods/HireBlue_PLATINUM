"use client";
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface Recruiter {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    title?: string;
    territory?: string;
    commission: number;
    totalPlacements: number;
    totalRevenue: number;
    avgTimeToPlacement?: number;
    monthlySubmittals: number;
    isActive: boolean;
    createdAt: string;
}

interface Invite {
    id: string;
    email: string;
    territory?: string;
    commission?: number;
    expiresAt: string;
    isUsed: boolean;
    createdAt: string;
    inviter: {
        name: string;
        email: string;
    };
}

const AdminRecruitersPage = () => {
    const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
    const [invites, setInvites] = useState<Invite[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'recruiters' | 'invites'>('recruiters');
    const [showInviteForm, setShowInviteForm] = useState(false);
    const [newInvite, setNewInvite] = useState({
        email: '',
        territory: '',
        commission: 0.5
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [recruitersResponse, invitesResponse] = await Promise.all([
                fetch('/api/admin/recruiters'),
                fetch('/api/recruiter-invites')
            ]);

            if (recruitersResponse.ok) {
                const recruitersData = await recruitersResponse.json();
                setRecruiters(recruitersData.recruiters || []);
            }

            if (invitesResponse.ok) {
                const invitesData = await invitesResponse.json();
                setInvites(invitesData.invites || []);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch('/api/recruiter-invites', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newInvite),
            });

            if (response.ok) {
                const result = await response.json();
                alert(`Invite sent successfully to ${newInvite.email}!`);
                setShowInviteForm(false);
                setNewInvite({
                    email: '',
                    territory: '',
                    commission: 0.5
                });
                fetchData();
            } else {
                const error = await response.json();
                alert(`Error: ${error.error}`);
            }
        } catch (error) {
            console.error('Error sending invite:', error);
            alert('Error sending invite');
        }
    };

    const toggleRecruiterStatus = async (recruiterId: string, isActive: boolean) => {
        try {
            const response = await fetch(`/api/admin/recruiters/${recruiterId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ isActive: !isActive }),
            });

            if (response.ok) {
                fetchData();
            }
        } catch (error) {
            console.error('Error updating recruiter status:', error);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="py-8 px-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            👥 Recruiter Management
                        </h1>
                        <button
                            onClick={() => setShowInviteForm(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                            📧 Send Recruiter Invite
                        </button>
                    </div>

                    {/* Tab Navigation */}
                    <div className="mb-6">
                        <div className="border-b border-gray-200 dark:border-gray-700">
                            <nav className="-mb-px flex space-x-8">
                                <button
                                    onClick={() => setActiveTab('recruiters')}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'recruiters'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Active Recruiters ({recruiters.length})
                                </button>
                                <button
                                    onClick={() => setActiveTab('invites')}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'invites'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Pending Invites ({invites.filter(i => !i.isUsed).length})
                                </button>
                            </nav>
                        </div>
                    </div>

                    {/* Send Invite Form */}
                    {showInviteForm && (
                        <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                                Send Recruiter Invite
                            </h2>
                            <form onSubmit={handleSendInvite} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={newInvite.email}
                                        onChange={(e) => setNewInvite({ ...newInvite, email: e.target.value })}
                                        placeholder="recruiter@example.com"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Territory
                                    </label>
                                    <input
                                        type="text"
                                        value={newInvite.territory}
                                        onChange={(e) => setNewInvite({ ...newInvite, territory: e.target.value })}
                                        placeholder="e.g., Houston Metro, Texas"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Commission Rate
                                    </label>
                                    <select
                                        value={newInvite.commission}
                                        onChange={(e) => setNewInvite({ ...newInvite, commission: parseFloat(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                                    >
                                        <option value={0.3}>30%</option>
                                        <option value={0.4}>40%</option>
                                        <option value={0.5}>50%</option>
                                        <option value={0.6}>60%</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-md p-4">
                                        <p className="text-sm text-blue-800 dark:text-blue-200">
                                            <strong>How it works:</strong> An invite link will be sent to the email address.
                                            The recruiter will use this link to complete their registration with their own details.
                                        </p>
                                    </div>
                                </div>
                                <div className="md:col-span-2 flex space-x-3">
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                                    >
                                        📧 Send Invite
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowInviteForm(false)}
                                        className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                                    >
                                        ❌ Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Recruiters Tab */}
                    {activeTab === 'recruiters' && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Recruiter
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Contact
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Territory
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Commission
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Performance
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {recruiters.map((recruiter) => (
                                        <tr key={recruiter.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {recruiter.firstName} {recruiter.lastName}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        {recruiter.title || 'Recruiter'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900 dark:text-white">
                                                    {recruiter.email}
                                                </div>
                                                {recruiter.phone && (
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        {recruiter.phone}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {recruiter.territory || 'Not assigned'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {(recruiter.commission * 100).toFixed(0)}%
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900 dark:text-white">
                                                    {recruiter.totalPlacements} placements
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    ${recruiter.totalRevenue.toLocaleString()} revenue
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${recruiter.isActive
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                                                    : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                                                    }`}>
                                                    {recruiter.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => toggleRecruiterStatus(recruiter.id, recruiter.isActive)}
                                                    className={`mr-2 px-3 py-1 rounded-md text-xs font-medium ${recruiter.isActive
                                                        ? 'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-800 dark:text-red-100 dark:hover:bg-red-700'
                                                        : 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-800 dark:text-green-100 dark:hover:bg-green-700'
                                                        }`}
                                                >
                                                    {recruiter.isActive ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {recruiters.length === 0 && (
                                <div className="text-center py-8">
                                    <p className="text-gray-500 dark:text-gray-400">
                                        No recruiters found. Send your first invite to get started.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Invites Tab */}
                    {activeTab === 'invites' && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Email
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Territory
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Commission
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Sent By
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Expires
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {invites.map((invite) => (
                                        <tr key={invite.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {invite.email}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {invite.territory || 'Not assigned'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {invite.commission ? `${(invite.commission * 100).toFixed(0)}%` : 'Not set'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${invite.isUsed
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                                                    : new Date() > new Date(invite.expiresAt)
                                                        ? 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                                                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100'
                                                    }`}>
                                                    {invite.isUsed ? 'Used' : new Date() > new Date(invite.expiresAt) ? 'Expired' : 'Pending'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {invite.inviter.name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {new Date(invite.expiresAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {invites.length === 0 && (
                                <div className="text-center py-8">
                                    <p className="text-gray-500 dark:text-gray-400">
                                        No invites found. Send your first invite to get started.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminRecruitersPage;