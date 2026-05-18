'use client';

import { useState, useEffect } from 'react';
import { notification } from 'antd';

interface BulkOperation {
    id: string;
    type: 'introductions' | 'email';
    status: 'pending' | 'running' | 'completed' | 'failed';
    progress: number;
    totalItems: number;
    processedItems: number;
    createdAt: string;
    completedAt?: string;
    result?: any;
    error?: string;
}

export default function BulkOperationsDashboard() {
    const [operations, setOperations] = useState<BulkOperation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
    const [emailTemplate, setEmailTemplate] = useState({
        subject: '',
        message: '',
        type: 'introduction'
    });
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showIntroModal, setShowIntroModal] = useState(false);

    useEffect(() => {
        fetchOperations();
        const interval = setInterval(fetchOperations, 5000); // Refresh every 5 seconds
        return () => clearInterval(interval);
    }, []);

    const fetchOperations = async () => {
        try {
            const response = await fetch('/api/bulk/operations');
            if (response.ok) {
                const data = await response.json();
                setOperations(data.operations || []);
            }
        } catch (error) {
            console.error('Failed to fetch operations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBulkEmail = async () => {
        if (selectedCandidates.length === 0) {
            notification.error({
                message: 'Error',
                description: 'Please select candidates first'
            });
            return;
        }

        try {
            const response = await fetch('/api/bulk/email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    recipients: selectedCandidates,
                    emailType: emailTemplate.type,
                    subject: emailTemplate.subject,
                    message: emailTemplate.message
                })
            });

            if (response.ok) {
                const result = await response.json();
                notification.success({
                    message: 'Success',
                    description: `Bulk email operation started. ${result.results.successful} emails sent.`
                });
                setShowEmailModal(false);
                fetchOperations();
            } else {
                const error = await response.json();
                notification.error({
                    message: 'Error',
                    description: error.error || 'Failed to send bulk emails'
                });
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: 'Failed to send bulk emails'
            });
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'text-green-600 dark:text-green-400';
            case 'running': return 'text-blue-600 dark:text-blue-400';
            case 'failed': return 'text-red-600 dark:text-red-400';
            default: return 'text-yellow-600 dark:text-yellow-400';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return '✅';
            case 'running': return '🔄';
            case 'failed': return '❌';
            default: return '⏳';
        }
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Operations</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Manage bulk email campaigns and introduction creation
                </p>
            </div>

            {/* Action Buttons */}
            <div className="mb-6 flex space-x-4">
                <button
                    onClick={() => setShowEmailModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                >
                    <span className="mr-2">📧</span>
                    Send Bulk Email
                </button>
                <button
                    onClick={() => setShowIntroModal(true)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
                >
                    <span className="mr-2">🤝</span>
                    Create Bulk Introductions
                </button>
            </div>

            {/* Operations List */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Recent Operations
                    </h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">Loading operations...</p>
                    </div>
                ) : operations.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        <p>No bulk operations found</p>
                        <p className="text-sm mt-1">Start a bulk operation to see it here</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200 dark:divide-gray-600">
                        {operations.map((operation) => (
                            <div key={operation.id} className="p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <span className="text-2xl">{getStatusIcon(operation.status)}</span>
                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-white">
                                                {operation.type === 'email' ? 'Bulk Email Campaign' : 'Bulk Introductions'}
                                            </h4>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                {operation.processedItems}/{operation.totalItems} items processed
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-sm font-medium ${getStatusColor(operation.status)}`}>
                                            {operation.status.toUpperCase()}
                                        </span>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {new Date(operation.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                {operation.status === 'running' && (
                                    <div className="mt-3">
                                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-300 mb-1">
                                            <span>Progress</span>
                                            <span>{operation.progress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                            <div
                                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                style={{ width: `${operation.progress}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                )}

                                {/* Results */}
                                {operation.result && operation.status === 'completed' && (
                                    <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                                        <div className="text-sm text-green-700 dark:text-green-300">
                                            <p><strong>Successful:</strong> {operation.result.successful || operation.result.sent || 0}</p>
                                            <p><strong>Failed:</strong> {operation.result.failed || 0}</p>
                                            {operation.result.successRate && (
                                                <p><strong>Success Rate:</strong> {operation.result.successRate.toFixed(1)}%</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Error */}
                                {operation.error && operation.status === 'failed' && (
                                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                                        <p className="text-sm text-red-700 dark:text-red-300">{operation.error}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Email Modal */}
            {showEmailModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Send Bulk Email
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email Type
                                </label>
                                <select
                                    value={emailTemplate.type}
                                    onChange={(e) => setEmailTemplate(prev => ({ ...prev, type: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                    <option value="introduction">Introduction</option>
                                    <option value="follow-up">Follow-up</option>
                                    <option value="opportunity">New Opportunity</option>
                                    <option value="newsletter">Newsletter</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Subject Line
                                </label>
                                <input
                                    type="text"
                                    value={emailTemplate.subject}
                                    onChange={(e) => setEmailTemplate(prev => ({ ...prev, subject: e.target.value }))}
                                    placeholder="e.g., New {trade} Opportunity at {jobCompany}"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Message Template
                                </label>
                                <textarea
                                    value={emailTemplate.message}
                                    onChange={(e) => setEmailTemplate(prev => ({ ...prev, message: e.target.value }))}
                                    rows={6}
                                    placeholder="Hi {firstName}, We have a great {trade} opportunity at {jobCompany}..."
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Use placeholders: {'{firstName}'}, {'{lastName}'}, {'{trade}'}, {'{jobTitle}'}, {'{jobCompany}'}
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3 mt-6">
                            <button
                                onClick={() => setShowEmailModal(false)}
                                className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white 
                           border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleBulkEmail}
                                disabled={!emailTemplate.subject || !emailTemplate.message}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 
                           disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                                Send Emails
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
