"use client";
import { useEffect, useState } from 'react';
import { EnhancedJobPostingWizard } from '@/components/employers-dashboard/EnhancedJobPostingWizard';
import RoleGuard from '@/components/common/RoleGuard';

export default function JobPostingWizardPage() {
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);

    useEffect(() => {
        // Check if coming from culture assessment
        const urlParams = new URLSearchParams(window.location.search);
        const fromCultureAssessment = urlParams.get('from') === 'culture-assessment';

        if (fromCultureAssessment) {
            setShowSuccessMessage(true);
            // Hide the message after 5 seconds
            const timer = setTimeout(() => {
                setShowSuccessMessage(false);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, []);

    return (
        <RoleGuard allowedRoles={['employer']}>
            {showSuccessMessage && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
                    <div className="flex items-center">
                        <span>✅ Culture assessment complete! Now create your job posting.</span>
                        <button
                            onClick={() => setShowSuccessMessage(false)}
                            className="ml-4 text-white hover:text-gray-200"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            <div>
                <div>
                    <div className="row">
                        <div className="col-lg-12">
                            <div>
                                <EnhancedJobPostingWizard />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </RoleGuard>
    );
}
