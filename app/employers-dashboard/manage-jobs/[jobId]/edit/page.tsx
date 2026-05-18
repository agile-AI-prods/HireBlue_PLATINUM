"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import RoleGuard from '@/components/common/RoleGuard';
import { JobEditForm } from '@/components/employers-dashboard/JobEditForm';

interface Job {
    id: string;
    title: string;
    trade: string;
    industry: string;
    location: string;
    description: string;
    salaryMin: number;
    salaryMax: number;
    payType: 'hourly' | 'salary';
    urgencyLevel: 'low' | 'medium' | 'high';
    workEnvironment: 'indoor' | 'outdoor' | 'mixed';
    workSchedule: 'full-time' | 'part-time' | 'contract' | 'temp';
    experienceLevel: string;
    backgroundCheckRequired: boolean;
    drugTestRequired: boolean;
    drivingRecordCheck: boolean;
    overtimeRequired: boolean;
    weekendWork: boolean;
    holidayWork: boolean;
    onCallRequirements: boolean;
    commuteRadius: number;
    travelPercentage: number;
    overnightTravel: boolean;
    maxTravelDistance: number;
    toolsProvided: boolean;
    safetyRating: 'OSHA Gold' | 'OSHA Silver' | 'OSHA Bronze' | '';
    interviewLength: number;
    responseSLA: number;
    skillsTestRequired: boolean;
    practicalTestRequired: boolean;
    referenceCount: number;
    decisionTimeline: number;
    status: string;
    postedAt: string;
}

export default function EditJobPage() {
    const router = useRouter();
    const { data: session } = useSession();
    const [job, setJob] = useState<Job | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchJob = async () => {
            try {
                // Get jobId from URL
                const pathParts = window.location.pathname.split('/');
                const jobId = pathParts[pathParts.length - 2]; // jobId is before 'edit'

                const response = await fetch(`/api/jobs/${jobId}`);

                if (!response.ok) {
                    throw new Error('Job not found');
                }

                const jobData = await response.json();
                setJob(jobData);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                console.error('Error fetching job:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, []);

    const handleJobUpdate = (updatedJobData: any) => {
        // Handle job update logic here
        console.log('Job updated:', updatedJobData);
        // Redirect back to manage jobs page
        router.push('/employers-dashboard/manage-jobs?updated=true');
    };

    if (loading) {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="auto-container layout-pt-60 layout-pb-60">
                    <div className="text-center py-8">
                        <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                            <span className="sr-only">Loading...</span>
                        </div>
                        <p className="mt-3 text-gray-600 dark:text-gray-300">Loading job details...</p>
                    </div>
                </div>
            </RoleGuard>
        );
    }

    if (error || !job) {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="auto-container layout-pt-60 layout-pb-60">
                    <div className="text-center py-8">
                        <p className="text-red-600 dark:text-red-400">Error: {error || 'Job not found'}</p>
                        <button
                            onClick={() => router.push('/employers-dashboard/manage-jobs')}
                            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                            Back to Manage Jobs
                        </button>
                    </div>
                </div>
            </RoleGuard>
        );
    }

    return (
        <RoleGuard allowedRoles={['employer']}>
            <div className="auto-container layout-pt-60 layout-pb-60">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        Edit Job: {job.title}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Update your job posting details below
                    </p>
                </div>

                <JobEditForm
                    initialJobData={job}
                    onJobUpdate={handleJobUpdate}
                />
            </div>
        </RoleGuard>
    );
}
