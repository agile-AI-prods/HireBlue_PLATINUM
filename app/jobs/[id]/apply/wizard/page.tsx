"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { SmartApplicationFlow } from '@/components/jobs/SmartApplicationFlow';
import { QuickApplicationFlow } from '@/components/jobs/QuickApplicationFlow';
import { ApplicationWizard } from '@/components/jobs/ApplicationWizard';
import RoleGuard from '@/components/common/RoleGuard';

export default function ApplicationWizardPage() {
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
                                <h3>Loading...</h3>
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
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <RoleGuard allowedRoles={['candidate']}>
            <div>
                <div className="container-fluid py-6">
                    <div className="row justify-content-center">
                        <div className="col-xl-10 col-lg-12">
                            <div className="application-wizard-container">
                                <div className="wizard-header">
                                    <h2>Apply for {job.title}</h2>
                                    <p className="text-muted">
                                        Intelligent application process tailored to this job posting
                                    </p>
                                    <div className="company-info">
                                        <strong>{job.employer?.companyName}</strong> • {job.location}
                                        {job.salaryMin && job.salaryMax && (
                                            <span className="text-success ms-3">
                                                ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Render the appropriate application flow based on job posting tier */}
                                {(() => {
                                    const postingTier = job.postingTier || 'standard';
                                    console.log('postingTier', postingTier)
                                    switch (postingTier) {
                                        case 'quick':
                                            return <QuickApplicationFlow job={job} />;
                                        case 'standard':
                                            return <SmartApplicationFlow job={job} />;
                                        case 'premium':
                                            return <ApplicationWizard job={job} />;
                                        default:
                                        // return <SmartApplicationFlow job={job} />;
                                    }
                                })()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </RoleGuard>
    );
}
