"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { QuickApplicationFlow } from '@/components/jobs/QuickApplicationFlow';
import RoleGuard from '@/components/common/RoleGuard';

export default function QuickApplicationPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const jobId = params.id as string;
    const [job, setJob] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (status === 'loading') return;

        fetchJobDetails();
    }, [status, jobId]);

    const fetchJobDetails = async () => {
        try {
            const response = await fetch(`/api/jobs/${jobId}`);
            if (response.ok) {
                const jobData = await response.json();
                setJob(jobData);
            }
        } catch (error) {
            console.error('Failed to fetch job details:', error);
        }
        setIsLoading(false);
    };

    if (isLoading) {
        return (
            <div className="page-wrapper">
                <div className="container-fluid">
                    <div className="row justify-content-center">
                        <div className="col-xl-8 col-lg-10">
                            <div className="widget-content">
                                <div className="text-center py-8">
                                    <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-green-600 rounded-full" role="status">
                                        <span className="sr-only">Loading...</span>
                                    </div>
                                    <h3 className="mt-4">Loading job details...</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="page-wrapper">
                <div className="container-fluid">
                    <div className="row justify-content-center">
                        <div className="col-xl-8 col-lg-10">
                            <div className="widget-content">
                                <h3>Job not found</h3>
                                <p>The job you're looking for doesn't exist or has been removed.</p>
                                <button
                                    onClick={() => router.push('/jobs')}
                                    className="theme-btn btn-style-one"
                                >
                                    Browse Jobs
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <RoleGuard allowedRoles={['candidate']}>
            <div className="page-wrapper">
                <div className="container-fluid">
                    <div className="row justify-content-center">
                        <div className="col-xl-8 col-lg-10">
                            <div className="quick-application-container">
                                {/* Header */}
                                <div className="application-header mb-4">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <div>
                                            <h2>Quick Apply for {job.title}</h2>
                                            <p className="text-muted mb-0">
                                                Fast track your application • Express interest in minutes
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => router.back()}
                                            className="btn btn-outline-secondary"
                                        >
                                            ← Back to Job
                                        </button>
                                    </div>

                                    <div className="job-summary bg-light p-3 rounded">
                                        <div className="row">
                                            <div className="col-md-8">
                                                <strong>{job.employer?.companyName}</strong> • {job.location}
                                                {job.salaryMin && job.salaryMax && (
                                                    <span className="text-success ms-3">
                                                        ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="col-md-4 text-end">
                                                <span className="badge bg-success">
                                                    ⚡ Quick Apply Enabled
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Application Flow */}
                                <QuickApplicationFlow job={job} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </RoleGuard>
    );
}
