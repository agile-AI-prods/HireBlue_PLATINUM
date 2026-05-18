'use client';

import { useState } from 'react';
import { onePagerGenerator } from '@/lib/pdf/onePagerGenerator';

interface DownloadOnePagerButtonProps {
    type: 'candidate' | 'job';
    id: string;
    buttonText?: string;
    className?: string;
}

export default function DownloadOnePagerButton({
    type,
    id,
    buttonText,
    className = ''
}: DownloadOnePagerButtonProps) {
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        setLoading(true);
        try {
            // Fetch PDF data from API
            const response = await fetch('/api/pdf/generate-one-pager', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, id }),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch PDF data');
            }

            const { data, type: pdfType } = await response.json();

            // Generate PDF
            let pdf;
            let filename;

            if (pdfType === 'candidate') {
                pdf = onePagerGenerator.generateCandidateOnePager(data);
                filename = `${data.name.replace(/\s+/g, '_')}_Profile.pdf`;
            } else {
                pdf = onePagerGenerator.generateEmployerOnePager(data);
                filename = `${data.jobTitle.replace(/\s+/g, '_')}_Job.pdf`;
            }

            // Download PDF
            onePagerGenerator.downloadPDF(pdf, filename);

        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleDownload}
            disabled={loading}
            className={`inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${className}`}
        >
            {loading ? (
                <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                </>
            ) : (
                <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {buttonText || 'Download One-Pager'}
                </>
            )}
        </button>
    );
}

