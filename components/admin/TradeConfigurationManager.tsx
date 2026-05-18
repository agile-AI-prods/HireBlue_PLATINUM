'use client';

import { useState, useEffect } from 'react';
import { notification } from 'antd';

interface TradeConfig {
    id: string;
    trade: string;
    displayName: string;
    description: string;
    requiredLicenses: string[];
    preferredCertifications: string[];
    averageSalaryMin: number;
    averageSalaryMax: number;
    physicalDemands: string[];
    workEnvironments: string[];
    careerProgression: string[];
    requiredSkills: string[];
    softSkillsImportance: Record<string, number>;
}

export default function TradeConfigurationManager() {
    const [trades, setTrades] = useState<TradeConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTrade, setSelectedTrade] = useState<TradeConfig | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [populating, setPopulating] = useState(false);

    useEffect(() => {
        fetchTrades();
    }, []);

    const fetchTrades = async () => {
        try {
            const response = await fetch('/api/admin/trade-configuration');
            if (response.ok) {
                const data = await response.json();
                setTrades(data.trades || []);
            }
        } catch (error) {
            console.error('Failed to fetch trades:', error);
        } finally {
            setLoading(false);
        }
    };

    const populateTradeData = async (scope: string = 'all') => {
        setPopulating(true);
        try {
            const response = await fetch('/api/admin/populate-trade-data-comprehensive', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tradeScope: scope,
                    includeQuestions: true,
                    includeLicenses: true,
                    includeCertifications: true,
                    includeWeights: true,
                    clearExisting: scope === 'all'
                })
            });

            if (response.ok) {
                const result = await response.json();
                notification.success({
                    message: 'Success',
                    description: `Trade data populated: ${result.results.tradesProcessed} trades processed`
                });
                fetchTrades();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to populate trade data');
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: error instanceof Error ? error.message : 'Failed to populate trade data'
            });
        } finally {
            setPopulating(false);
        }
    };

    const saveTrade = async (tradeData: Partial<TradeConfig>) => {
        try {
            const response = await fetch('/api/admin/trade-configuration', {
                method: selectedTrade ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...tradeData,
                    id: selectedTrade?.id
                })
            });

            if (response.ok) {
                notification.success({
                    message: 'Success',
                    description: `Trade configuration ${selectedTrade ? 'updated' : 'created'} successfully`
                });
                fetchTrades();
                setIsEditing(false);
                setSelectedTrade(null);
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to save trade configuration');
            }
        } catch (error) {
            notification.error({
                message: 'Error',
                description: error instanceof Error ? error.message : 'Failed to save trade configuration'
            });
        }
    };

    if (loading) {
        return (
            <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
                <div className="flex items-center justify-center h-64">
                    <div className="text-lg">Loading trade configurations...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trade Configuration Manager</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Manage trade-specific requirements, weights, and assessment questions
                </p>
            </div>

            {/* Actions */}
            <div className="mb-6 flex flex-wrap gap-4">
                <button
                    onClick={() => populateTradeData('all')}
                    disabled={populating}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-300"
                >
                    {populating ? 'Populating...' : 'Populate All Trade Data'}
                </button>

                <button
                    onClick={() => {
                        setSelectedTrade({
                            id: '',
                            trade: '',
                            displayName: '',
                            description: '',
                            requiredLicenses: [],
                            preferredCertifications: [],
                            averageSalaryMin: 40000,
                            averageSalaryMax: 80000,
                            physicalDemands: [],
                            workEnvironments: [],
                            careerProgression: [],
                            requiredSkills: [],
                            softSkillsImportance: {}
                        });
                        setIsEditing(true);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                >
                    Add New Trade
                </button>
            </div>

            {/* Trade List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {trades.map((trade) => (
                    <div
                        key={trade.id}
                        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                        onClick={() => {
                            setSelectedTrade(trade);
                            setIsEditing(false);
                        }}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {trade.displayName}
                            </h3>
                            <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                                {trade.trade}
                            </span>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                            {trade.description}
                        </p>

                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Salary Range:</span>
                                <span className="text-gray-900 dark:text-white">
                                    ${trade.averageSalaryMin?.toLocaleString()} - ${trade.averageSalaryMax?.toLocaleString()}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Licenses:</span>
                                <span className="text-gray-900 dark:text-white">
                                    {trade.requiredLicenses?.length || 0}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Certifications:</span>
                                <span className="text-gray-900 dark:text-white">
                                    {trade.preferredCertifications?.length || 0}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {trades.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-500 dark:text-gray-400 mb-4">
                        No trade configurations found
                    </div>
                    <button
                        onClick={() => populateTradeData('all')}
                        disabled={populating}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg disabled:bg-gray-300"
                    >
                        {populating ? 'Populating...' : 'Populate Trade Data from Excel'}
                    </button>
                </div>
            )}

            {/* Trade Detail Modal */}
            {selectedTrade && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {isEditing ? (selectedTrade.id ? 'Edit Trade' : 'Add Trade') : selectedTrade.displayName}
                                </h2>
                                <div className="flex gap-2">
                                    {!isEditing && (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                                        >
                                            Edit
                                        </button>
                                    )}
                                    <button
                                        onClick={() => {
                                            setSelectedTrade(null);
                                            setIsEditing(false);
                                        }}
                                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>

                            {isEditing ? (
                                <TradeEditForm
                                    trade={selectedTrade}
                                    onSave={saveTrade}
                                    onCancel={() => setIsEditing(false)}
                                />
                            ) : (
                                <TradeDetailView trade={selectedTrade} />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function TradeDetailView({ trade }: { trade: TradeConfig }) {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
                <p className="text-gray-600 dark:text-gray-300">{trade.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Required Licenses</h3>
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        {trade.requiredLicenses?.map((license, index) => (
                            <li key={index}>{license}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Preferred Certifications</h3>
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        {trade.preferredCertifications?.map((cert, index) => (
                            <li key={index}>{cert}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Physical Demands</h3>
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        {trade.physicalDemands?.map((demand, index) => (
                            <li key={index}>{demand}</li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Work Environments</h3>
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        {trade.workEnvironments?.map((env, index) => (
                            <li key={index}>{env}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Salary Range</h3>
                <p className="text-gray-600 dark:text-gray-300">
                    ${trade.averageSalaryMin?.toLocaleString()} - ${trade.averageSalaryMax?.toLocaleString()}
                </p>
            </div>

            {trade.softSkillsImportance && Object.keys(trade.softSkillsImportance).length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Soft Skills Importance</h3>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(trade.softSkillsImportance).map(([skill, importance]) => (
                            <div key={skill} className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-300">{skill}:</span>
                                <span className="text-gray-900 dark:text-white">{importance}/10</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function TradeEditForm({
    trade,
    onSave,
    onCancel
}: {
    trade: TradeConfig;
    onSave: (data: Partial<TradeConfig>) => void;
    onCancel: () => void;
}) {
    const [formData, setFormData] = useState(trade);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Trade Code
                    </label>
                    <input
                        type="text"
                        value={formData.trade}
                        onChange={(e) => setFormData(prev => ({ ...prev, trade: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Display Name
                    </label>
                    <input
                        type="text"
                        value={formData.displayName}
                        onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                </label>
                <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    required
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Average Salary Min
                    </label>
                    <input
                        type="number"
                        value={formData.averageSalaryMin}
                        onChange={(e) => setFormData(prev => ({ ...prev, averageSalaryMin: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Average Salary Max
                    </label>
                    <input
                        type="number"
                        value={formData.averageSalaryMax}
                        onChange={(e) => setFormData(prev => ({ ...prev, averageSalaryMax: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                    />
                </div>
            </div>

            <div className="flex justify-end gap-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                    Save Trade
                </button>
            </div>
        </form>
    );
}