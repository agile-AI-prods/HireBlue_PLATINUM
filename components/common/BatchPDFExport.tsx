'use client';

import { useState } from 'react';

interface BatchPDFExportProps {
    type: 'candidates' | 'employers';
    selectedIds?: string[];
    filters?: Record<string, any>;
    onExportStart?: () => void;
    onExportComplete?: (success: boolean, message: string) => void;
    className?: string;
}

export default function BatchPDFExport({
    type,
    selectedIds = [],
    filters = {},
    onExportStart,
    onExportComplete,
    className = ''
}: BatchPDFExportProps) {
    const [isExporting, setIsExporting] = useState(false);
    const [progress, setProgress] = useState<string>('');

    const handleBatchExport = async () => {
        try {
            setIsExporting(true);
            setProgress('Preparing export...');
            onExportStart?.();

            const exportData = {
                type,
                ids: selectedIds,
                filters,
                includeMatches: true,
                matchLimit: 5
            };

            setProgress('Generating PDFs...');

            const response = await fetch('/api/pdf/batch-export', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(exportData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Export failed');
            }

            setProgress('Creating ZIP file...');

            // Get export summary from headers
            const summaryHeader = response.headers.get('X-Export-Summary');
            const summary = summaryHeader ? JSON.parse(summaryHeader) : null;

            // Download the ZIP file
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;

            // Get filename from Content-Disposition header or use default
            const contentDisposition = response.headers.get('Content-Disposition');
            const filename = contentDisposition
                ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
                : `${type}_one_pagers_${new Date().toISOString().split('T')[0]}.zip`;

            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            const successMessage = summary
                ? `Successfully exported ${summary.success} PDF${summary.success !== 1 ? 's' : ''}${summary.errors > 0 ? ` (${summary.errors} errors)` : ''}`
                : 'Export completed successfully';

            setProgress('');
            onExportComplete?.(true, successMessage);

        } catch (error) {
            console.error('Batch export error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Export failed';
            setProgress('');
            onExportComplete?.(false, errorMessage);
        } finally {
            setIsExporting(false);
        }
    };

    const getButtonText = () => {
        if (isExporting) {
            return progress || 'Exporting...';
        }

        const itemType = type === 'candidates' ? 'Candidate' : 'Employer';
        const count = selectedIds.length > 0 ? selectedIds.length : 'All';
        return `Export ${count} ${itemType} PDF${count !== 1 && count !== 'All' ? 's' : ''}`;
    };

    const getButtonIcon = () => {
        if (isExporting) {
            return (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            );
        }

        return (
            <svg className="-ml-1 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        );
    };

    return (
        <button
            onClick={handleBatchExport}
            disabled={isExporting}
            className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
            title={`Export ${type === 'candidates' ? 'candidate' : 'employer'} one-pagers as PDF files in a ZIP archive`}
        >
            {getButtonIcon()}
            {getButtonText()}
        </button>
    );
}
