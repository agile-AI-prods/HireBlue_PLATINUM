'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface SmartJobWizardRouterProps {
    children?: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export default function SmartJobWizardRouter({ children, className, onClick }: SmartJobWizardRouterProps) {
    const { data: session } = useSession();
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(false);

    const handleClick = async (e: React.MouseEvent) => {
        e.preventDefault();

        if (onClick) {
            onClick();
        }

        if (!session?.user) {
            router.push('/login');
            return;
        }

        setIsChecking(true);

        try {
            // Check employer's setup status
            const [employerRes, cultureRes] = await Promise.all([
                fetch('/api/employers'),
                fetch('/api/employers/culture-assessment')
            ]);

            const employerData = employerRes.ok ? await employerRes.json() : null;
            const cultureData = cultureRes.ok ? await cultureRes.json() : null;

            const employer = employerData?.data;
            const cultureCompleted = cultureData?.completed || false;

            // Check prerequisites in order of importance
            if (!cultureCompleted) {
                // Route to culture assessment with job posting context
                router.push('/employers-dashboard/culture-assessment?context=job-posting&next=wizard');
                return;
            }

            // Check if basic company profile is complete
            if (!employer?.companyName || !employer?.industry || !employer?.location) {
                // Route to company profile with context
                router.push('/employers-dashboard/company-profile?context=job-posting&next=wizard');
                return;
            }

            // All prerequisites met - go to job wizard
            router.push('/employers-dashboard/post-job/wizard');

        } catch (error) {
            console.error('Error checking prerequisites:', error);
            // Fallback to direct wizard access
            router.push('/employers-dashboard/post-job/wizard');
        } finally {
            setIsChecking(false);
        }
    };

    return (
        <button
            onClick={handleClick}
            className={className}
            disabled={isChecking}
        >
            {isChecking ? (
                <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="#696969" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="#696969" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Checking...
                </span>
            ) : (
                children || 'Smart Job Wizard'
            )}
        </button>
    );
}
