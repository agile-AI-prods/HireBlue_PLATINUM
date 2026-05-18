/**
 * Excel Import/Export Dashboard
 * UI for bulk Excel operations matching HireBlue Excel vision
 */

'use client';

import { useState } from 'react';
import { notification } from 'antd';

interface ImportResult {
    totalRows: number;
    successfulImports: number;
    errors: Array<{
        row: number;
        field: string;
        error: string;
        severity: 'error' | 'warning';
    }>;
    warnings: string[];
    processingTimeMs: number;
}

export default function ExcelImportExportDashboard() {
    const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
    const [importLoading, setImportLoading] = useState(false);
    const [exportLoading, setExportLoading] = useState(false);
    const [importResult, setImportResult] = useState<ImportResult | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // Import settings
    const [importSettings, setImportSettings] = useState({
        sheetType: 'candidates',
        validateOnly: false,
        overwriteExisting: false,
        skipFirstRow: true,
    });

    // Export settings
    const [exportSettings, setExportSettings] = useState({
        type: 'all',
        trade: '',
        industry: '',
        location: '',
        includeInactive: false,
        startDate: '',
        endDate: '',
    });

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.name.match(/\.(xlsx|xls)$/)) {
                notification.error({
                    message: 'Invalid File Type',
                    description: 'Please select an Excel file (.xlsx or .xls)',
                });
                return;
            }
            setSelectedFile(file);
            setImportResult(null);
        }
    };

    const handleImport = async () => {
        if (!selectedFile) {
            notification.error({
                message: 'No File Selected',
                description: 'Please select an Excel file to import',
            });
            return;
        }

        setImportLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            formData.append('sheetType', importSettings.sheetType);
            formData.append('validateOnly', importSettings.validateOnly.toString());
            formData.append('overwriteExisting', importSettings.overwriteExisting.toString());
            formData.append('skipFirstRow', importSettings.skipFirstRow.toString());

            const response = await fetch('/api/excel/import', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (response.ok) {
                setImportResult(data.result);
                notification.success({
                    message: 'Import Completed',
                    description: `Processed ${data.result.totalRows} rows, ${data.result.successfulImports} successful imports`,
                });
            } else {
                throw new Error(data.error || 'Import failed');
            }
        } catch (error) {
            notification.error({
                message: 'Import Failed',
                description: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        } finally {
            setImportLoading(false);
        }
    };

    const handleExport = async () => {
        setExportLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(exportSettings).forEach(([key, value]) => {
                if (value) params.append(key, value.toString());
            });

            const response = await fetch(`/api/excel/export?${params}`);

            if (response.ok) {
                // Get filename from headers
                const contentDisposition = response.headers.get('Content-Disposition');
                const filename = contentDisposition?.match(/filename="(.+)"/)?.[1] || 'HireBlue_Export.xlsx';

                // Download file
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                notification.success({
                    message: 'Export Completed',
                    description: `Downloaded ${filename}`,
                });
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Export failed');
            }
        } catch (error) {
            notification.error({
                message: 'Export Failed',
                description: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        } finally {
            setExportLoading(false);
        }
    };

    return (
        <div className="p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Excel Import/Export</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                    Bulk data operations with Excel files matching HireBlue vision structure
                </p>
            </div>

            {/* Tabs */}
            <div className="mb-6">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8">
                        {(['import', 'export'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${activeTab === tab
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300'
                                    }`}
                            >
                                {tab === 'import' ? '📥' : '📤'} {tab}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Import Tab */}
            {activeTab === 'import' && (
                <div className="space-y-6">
                    {/* File Upload */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 border-2 border-dashed border-gray-300 dark:border-gray-600">
                        <div className="text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <div className="mt-4">
                                <label htmlFor="file-upload" className="cursor-pointer">
                                    <span className="mt-2 block text-sm font-medium text-gray-900 dark:text-white">
                                        {selectedFile ? selectedFile.name : 'Select Excel file to import'}
                                    </span>
                                    <input
                                        id="file-upload"
                                        type="file"
                                        className="sr-only"
                                        accept=".xlsx,.xls"
                                        onChange={handleFileSelect}
                                    />
                                    <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                                        Supports .xlsx and .xls files up to 10MB
                                    </span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Import Settings */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold mb-4">Import Settings</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Sheet Type
                                </label>
                                <select
                                    value={importSettings.sheetType}
                                    onChange={(e) => setImportSettings(prev => ({ ...prev, sheetType: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                    <option value="candidates">Candidates</option>
                                    <option value="employers">Employers</option>
                                    <option value="jobs">Jobs</option>
                                    <option value="matchScores">Match Scores</option>
                                </select>
                            </div>

                            <div className="space-y-3">
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={importSettings.validateOnly}
                                        onChange={(e) => setImportSettings(prev => ({ ...prev, validateOnly: e.target.checked }))}
                                        className="rounded border-gray-300 dark:border-gray-600"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Validate only (don't import)</span>
                                </label>

                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={importSettings.overwriteExisting}
                                        onChange={(e) => setImportSettings(prev => ({ ...prev, overwriteExisting: e.target.checked }))}
                                        className="rounded border-gray-300 dark:border-gray-600"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Overwrite existing records</span>
                                </label>

                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={importSettings.skipFirstRow}
                                        onChange={(e) => setImportSettings(prev => ({ ...prev, skipFirstRow: e.target.checked }))}
                                        className="rounded border-gray-300 dark:border-gray-600"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Skip first row (headers)</span>
                                </label>
                            </div>
                        </div>

                        <div className="mt-6">
                            <button
                                onClick={handleImport}
                                disabled={!selectedFile || importLoading}
                                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {importLoading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></div>
                                        {importSettings.validateOnly ? 'Validating...' : 'Importing...'}
                                    </>
                                ) : (
                                    <>📥 {importSettings.validateOnly ? 'Validate Data' : 'Import Data'}</>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Import Results */}
                    {importResult && (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-semibold mb-4">Import Results</h3>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{importResult.totalRows}</div>
                                    <div className="text-sm text-blue-600 dark:text-blue-400">Total Rows</div>
                                </div>
                                <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">{importResult.successfulImports}</div>
                                    <div className="text-sm text-green-600 dark:text-green-400">Successful</div>
                                </div>
                                <div className="bg-red-50 dark:bg-red-900/30 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">{importResult.errors.length}</div>
                                    <div className="text-sm text-red-600 dark:text-red-400">Errors</div>
                                </div>
                                <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{importResult.warnings.length}</div>
                                    <div className="text-sm text-yellow-600 dark:text-yellow-400">Warnings</div>
                                </div>
                            </div>

                            {/* Errors */}
                            {importResult.errors.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="font-medium text-red-600 dark:text-red-400 mb-2">Errors ({importResult.errors.length})</h4>
                                    <div className="max-h-40 overflow-y-auto space-y-1">
                                        {importResult.errors.slice(0, 10).map((error, index) => (
                                            <div key={index} className="text-sm bg-red-50 dark:bg-red-900/20 p-2 rounded">
                                                <span className="font-medium">Row {error.row}:</span> {error.error}
                                                {error.field && <span className="text-gray-500"> (field: {error.field})</span>}
                                            </div>
                                        ))}
                                        {importResult.errors.length > 10 && (
                                            <div className="text-sm text-gray-500">... and {importResult.errors.length - 10} more errors</div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Warnings */}
                            {importResult.warnings.length > 0 && (
                                <div>
                                    <h4 className="font-medium text-yellow-600 dark:text-yellow-400 mb-2">Warnings ({importResult.warnings.length})</h4>
                                    <div className="max-h-40 overflow-y-auto space-y-1">
                                        {importResult.warnings.map((warning, index) => (
                                            <div key={index} className="text-sm bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded">
                                                {warning}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                Processing time: {importResult.processingTimeMs}ms
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Export Tab */}
            {activeTab === 'export' && (
                <div className="space-y-6">
                    {/* Export Settings */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold mb-4">Export Settings</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Export Type
                                    </label>
                                    <select
                                        value={exportSettings.type}
                                        onChange={(e) => setExportSettings(prev => ({ ...prev, type: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    >
                                        <option value="all">All Data (Multiple Sheets)</option>
                                        <option value="candidates">Candidates Only</option>
                                        <option value="employers">Employers Only</option>
                                        <option value="jobs">Jobs Only</option>
                                        <option value="matchScores">Match Scores Only</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Trade Filter
                                    </label>
                                    <input
                                        type="text"
                                        value={exportSettings.trade}
                                        onChange={(e) => setExportSettings(prev => ({ ...prev, trade: e.target.value }))}
                                        placeholder="e.g., Electrician, CDL, HVAC"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Industry Filter
                                    </label>
                                    <input
                                        type="text"
                                        value={exportSettings.industry}
                                        onChange={(e) => setExportSettings(prev => ({ ...prev, industry: e.target.value }))}
                                        placeholder="e.g., Construction, Manufacturing"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Location Filter
                                    </label>
                                    <input
                                        type="text"
                                        value={exportSettings.location}
                                        onChange={(e) => setExportSettings(prev => ({ ...prev, location: e.target.value }))}
                                        placeholder="e.g., Texas, California"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Date Range
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="date"
                                            value={exportSettings.startDate}
                                            onChange={(e) => setExportSettings(prev => ({ ...prev, startDate: e.target.value }))}
                                            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                        <input
                                            type="date"
                                            value={exportSettings.endDate}
                                            onChange={(e) => setExportSettings(prev => ({ ...prev, endDate: e.target.value }))}
                                            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                </div>

                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={exportSettings.includeInactive}
                                        onChange={(e) => setExportSettings(prev => ({ ...prev, includeInactive: e.target.checked }))}
                                        className="rounded border-gray-300 dark:border-gray-600"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Include inactive records</span>
                                </label>
                            </div>
                        </div>

                        <div className="mt-6">
                            <button
                                onClick={handleExport}
                                disabled={exportLoading}
                                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {exportLoading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></div>
                                        Exporting...
                                    </>
                                ) : (
                                    <>📤 Export to Excel</>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Export Templates */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold mb-4">Excel Templates</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            Download template files to see the expected column structure for imports
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {['candidates', 'employers', 'jobs', 'matchScores'].map((template) => (
                                <button
                                    key={template}
                                    onClick={() => handleExport()}
                                    className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    <div className="text-2xl mb-2">📋</div>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                                        {template} Template
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        Excel template
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
