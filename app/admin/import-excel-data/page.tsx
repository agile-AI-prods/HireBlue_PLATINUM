'use client'

import { useState } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'

export default function ImportExcelDataPage() {
    const [isImporting, setIsImporting] = useState(false)
    const [importResults, setImportResults] = useState<any>(null)
    const [error, setError] = useState<string | null>(null)
    const [fileStatus, setFileStatus] = useState<any>(null)
    const [isCheckingFiles, setIsCheckingFiles] = useState(false)

    const checkFiles = async () => {
        setIsCheckingFiles(true)
        setError(null)

        try {
            const response = await fetch('/api/admin/import-excel-data', {
                method: 'GET',
                credentials: 'include',
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'File check failed')
            }

            setFileStatus(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'File check failed')
        } finally {
            setIsCheckingFiles(false)
        }
    }

    const handleImport = async () => {
        setIsImporting(true)
        setError(null)
        setImportResults(null)

        try {
            const response = await fetch('/api/admin/import-excel-data', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Import failed')
            }

            setImportResults(data)
            // Refresh file status after import
            await checkFiles()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Import failed')
        } finally {
            setIsImporting(false)
        }
    }

    return (
        <AdminLayout>
            <div className="py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                Import Excel Data
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                Import business logic and mock data from Excel workbooks into the database.
                                This will replace existing data with fresh imports from CSV files.
                            </p>
                        </div>

                        {/* File Status Check */}
                        <div className="mb-6">
                            <div className="flex gap-3">
                                <button
                                    onClick={checkFiles}
                                    disabled={isCheckingFiles}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${isCheckingFiles
                                        ? 'bg-gray-400 cursor-not-allowed text-white'
                                        : 'bg-gray-600 hover:bg-gray-700 text-white'
                                        }`}
                                >
                                    {isCheckingFiles ? (
                                        <div className="flex items-center gap-2">
                                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                            Checking...
                                        </div>
                                    ) : (
                                        'Check Files'
                                    )}
                                </button>

                                <button
                                    onClick={handleImport}
                                    disabled={isImporting || (fileStatus && !fileStatus.allFilesExist)}
                                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${isImporting || (fileStatus && !fileStatus.allFilesExist)
                                        ? 'bg-gray-400 cursor-not-allowed text-white'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                                        }`}
                                >
                                    {isImporting ? (
                                        <div className="flex items-center gap-2">
                                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                            Importing Data...
                                        </div>
                                    ) : (
                                        'Import Excel Data'
                                    )}
                                </button>
                            </div>

                            {fileStatus && !fileStatus.allFilesExist && (
                                <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                                    ⚠️ Some CSV files are missing. Please check file status before importing.
                                </div>
                            )}
                        </div>

                        {/* File Status Display */}
                        {fileStatus && (
                            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                                    CSV File Status
                                </h3>
                                <div className="space-y-2">
                                    {fileStatus.files.map((file: any, index: number) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${file.exists ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                            <span className="text-sm text-gray-700 dark:text-gray-300 font-mono">
                                                {file.file}
                                            </span>
                                            <span className={`text-xs px-2 py-1 rounded ${file.exists
                                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                                                }`}>
                                                {file.exists ? 'Found' : 'Missing'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                                    <div className={`flex items-center gap-2 ${fileStatus.allFilesExist
                                        ? 'text-green-700 dark:text-green-300'
                                        : 'text-red-700 dark:text-red-300'
                                        }`}>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            {fileStatus.allFilesExist ? (
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            ) : (
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            )}
                                        </svg>
                                        <span className="font-medium">
                                            {fileStatus.allFilesExist
                                                ? 'All files ready for import'
                                                : 'Some files missing - import may fail'
                                            }
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Error Display */}
                        {error && (
                            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-red-800 dark:text-red-200 font-medium">Import Failed</span>
                                </div>
                                <p className="text-red-700 dark:text-red-300 mt-1">{error}</p>
                            </div>
                        )}

                        {/* Success Results */}
                        {importResults && (
                            <div className="space-y-4">
                                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="text-green-800 dark:text-green-200 font-medium">Import Successful!</span>
                                    </div>
                                    <p className="text-green-700 dark:text-green-300 mt-1">{importResults.message}</p>
                                </div>

                                {/* Import Statistics */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                            {importResults.results?.matchConfiguration || 0}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Match Configurations</div>
                                    </div>

                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                            {importResults.results?.tradeWeights || 0}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Trade Weight Overrides</div>
                                    </div>

                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                            {importResults.results?.mockCandidates || 0}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Mock Candidates</div>
                                    </div>

                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                            {importResults.results?.mockEmployers || 0}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Mock Employers</div>
                                    </div>

                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                            {importResults.results?.heatmapData || 0}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Heatmap Data Points</div>
                                    </div>

                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-pink-600 dark:text-pink-400">
                                            {importResults.results?.salaryBenchmarks || 0}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Salary Benchmarks</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Data Sources Info */}
                        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <h3 className="text-lg font-medium text-blue-900 dark:text-blue-100 mb-3">
                                Data Sources
                            </h3>
                            <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                                <div>• <strong>Match Configuration:</strong> HireBlue_AllInOne_v14_PIVOT_HEATMAP_Config_Match_Weights.csv</div>
                                <div>• <strong>Trade Weights:</strong> HireBlue_AllInOne_v14_PIVOT_HEATMAP_Trade_Weight_Overrides_V2.csv</div>
                                <div>• <strong>Mock Candidates:</strong> HireBlue_AllInOne_v14_PIVOT_HEATMAP_Candidates_Table.csv</div>
                                <div>• <strong>Mock Employers:</strong> HireBlue_AllInOne_v14_PIVOT_HEATMAP_Employers_Table.csv</div>
                                <div>• <strong>Heatmap Data:</strong> HireBlue_AllInOne_v14_PIVOT_HEATMAP_Heatmap.csv</div>
                                <div>• <strong>Salary Benchmarks:</strong> HireBlue_AllInOne_v14_PIVOT_HEATMAP_Summary_By_Trade.csv</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}
