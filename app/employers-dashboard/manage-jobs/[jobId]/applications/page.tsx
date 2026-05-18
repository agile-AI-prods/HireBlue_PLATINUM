"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardEmployerSidebar from '@/components/header/DashboardEmployerSidebar';
import BreadCrumb from '@/components/dashboard-pages/BreadCrumb';
import CopyrightFooter from '@/components/dashboard-pages/CopyrightFooter';
import MenuToggler from '@/components/dashboard-pages/MenuToggler';
import RoleGuard from '@/components/common/RoleGuard';

interface Application {
    id: string;
    candidateId: string;
    jobId: string;
    status: string;
    appliedAt: string;
    coverLetter?: string;
    candidate: {
        id: string;
        firstName: string;
        lastName: string;
        phone?: string;
        location?: string;
        experienceLevel?: string;
        skills?: Array<{ name: string }>;
        profileImage?: string;
        user: {
            email: string;
        };
    };
}

export default function JobApplicationsPage() {
    const params = useParams();
    const router = useRouter();
    const jobId = params.jobId as string;

    const [applications, setApplications] = useState<Application[]>([]);
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (jobId) {
            fetchJobAndApplications();
        }
    }, [jobId]);

    const fetchJobAndApplications = async () => {
        try {
            setLoading(true);

            // Fetch job details
            const jobResponse = await fetch(`/api/jobs/${jobId}`);
            if (jobResponse.ok) {
                const jobData = await jobResponse.json();
                setJob(jobData);
            }

            // Fetch applications for this job
            const applicationsResponse = await fetch(`/api/jobs/${jobId}/applications`);
            if (applicationsResponse.ok) {
                const applicationsData = await applicationsResponse.json();
                setApplications(applicationsData.applications || []);
            } else {
                setError('Failed to fetch applications');
            }
        } catch (err) {
            setError('An error occurred while fetching data');
            console.error('Error fetching job applications:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (applicationId: string, newStatus: string) => {
        try {
            const response = await fetch(`/api/applications/${applicationId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                // Update the application status in the local state
                setApplications(prev => prev.map(app =>
                    app.id === applicationId ? { ...app, status: newStatus } : app
                ));
            } else {
                throw new Error('Failed to update application status');
            }
        } catch (err) {
            console.error('Error updating application status:', err);
            alert('Failed to update application status');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
            case 'reviewed':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
            case 'interviewed':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
            case 'accepted':
                return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
            case 'rejected':
                return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };

    if (loading) {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="page-wrapper dashboard dark:bg-gray-900 dark:text-gray-100">
                    <DashboardEmployerSidebar />
                    <section className="user-dashboard dark:bg-gray-900">
                        <div className="dashboard-outer dark:bg-gray-900" style={{ paddingBottom: '40px' }}>
                            <BreadCrumb title="Job Applications" />
                            <MenuToggler />
                            <div className="row">
                                <div className="col-lg-12">
                                    <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                        <div className="text-center py-8">
                                            <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 dark:text-blue-400 rounded-full" role="status">
                                                <span className="sr-only">Loading...</span>
                                            </div>
                                            <p className="mt-3 text-gray-600 dark:text-gray-300">Loading applications...</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                    <CopyrightFooter />
                </div>
            </RoleGuard>
        );
    }

    if (error) {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="page-wrapper dashboard dark:bg-gray-900 dark:text-gray-100">
                    <DashboardEmployerSidebar />
                    <section className="user-dashboard dark:bg-gray-900">
                        <div className="dashboard-outer dark:bg-gray-900" style={{ paddingBottom: '40px' }}>
                            <BreadCrumb title="Job Applications" />
                            <MenuToggler />
                            <div className="row">
                                <div className="col-lg-12">
                                    <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                        <div className="text-center py-8">
                                            <p className="text-red-600 dark:text-red-400">Error: {error}</p>
                                            <button
                                                onClick={fetchJobAndApplications}
                                                className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                            >
                                                Try Again
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                    <CopyrightFooter />
                </div>
            </RoleGuard>
        );
    }

    return (
        <RoleGuard allowedRoles={['employer']}>
            <div className="page-wrapper dashboard dark:bg-gray-900 dark:text-gray-100">
                <span className="header-span"></span>

                <DashboardEmployerSidebar />

                <section className="user-dashboard dark:bg-gray-900">
                    <div className="dashboard-outer dark:bg-gray-900" style={{ paddingBottom: '40px' }}>
                        <BreadCrumb title={`Applications for ${job?.title || 'Job'}`} />
                        <MenuToggler />

                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-title dark:border-gray-700">
                                        <h4 className="dark:text-white">
                                            Applications ({applications.length})
                                        </h4>
                                        <div className="flex items-center gap-3">
                                            <Link
                                                href="/employers-dashboard/manage-jobs"
                                                className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                                            >
                                                ← Back to Jobs
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="widget-content dark:bg-gray-800">
                                        {applications.length === 0 ? (
                                            <div className="text-center py-8">
                                                <div className="text-gray-500 dark:text-gray-400">
                                                    <p className="text-lg mb-2">No applications yet</p>
                                                    <p className="text-sm">Applications will appear here when candidates apply for this job.</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {applications.map((application) => (
                                                    <div key={application.id} className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-6">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div className="flex items-center space-x-4">
                                                                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                                                    {application.candidate.profileImage ? (
                                                                        <img
                                                                            src={application.candidate.profileImage}
                                                                            alt={`${application.candidate.firstName} ${application.candidate.lastName}`}
                                                                            className="w-12 h-12 rounded-full object-cover"
                                                                        />
                                                                    ) : (
                                                                        <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">
                                                                            {application.candidate.firstName.charAt(0)}{application.candidate.lastName.charAt(0)}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <h5 className="font-semibold text-gray-900 dark:text-white">
                                                                        {application.candidate.firstName} {application.candidate.lastName}
                                                                    </h5>
                                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                        {application.candidate.user.email}
                                                                    </p>
                                                                    {application.candidate.phone && (
                                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                            {application.candidate.phone}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center space-x-3">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                                                                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                                                </span>

                                                                <select
                                                                    value={application.status}
                                                                    onChange={(e) => handleStatusChange(application.id, e.target.value)}
                                                                    className="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                                                >
                                                                    <option value="pending">Pending</option>
                                                                    <option value="reviewed">Reviewed</option>
                                                                    <option value="interviewed">Interviewed</option>
                                                                    <option value="accepted">Accepted</option>
                                                                    <option value="rejected">Rejected</option>
                                                                </select>
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                            <div>
                                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                    <strong>Applied:</strong> {formatDate(application.appliedAt)}
                                                                </p>
                                                                {application.candidate.location && (
                                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                        <strong>Location:</strong> {application.candidate.location}
                                                                    </p>
                                                                )}
                                                                {application.candidate.experienceLevel && (
                                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                        <strong>Experience:</strong> {application.candidate.experienceLevel}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            {application.candidate.skills && application.candidate.skills.length > 0 && (
                                                                <div>
                                                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                                                        <strong>Skills:</strong>
                                                                    </p>
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {application.candidate.skills.map((skill, index) => (
                                                                            <span key={index} className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs px-2 py-1 rounded">
                                                                                {skill.name}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {application.coverLetter && (
                                                            <div className="mt-4">
                                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                                                    <strong>Cover Letter:</strong>
                                                                </p>
                                                                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                                                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                                                        {application.coverLetter}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )}

                                                        <div className="flex justify-end space-x-2 mt-4">
                                                            <Link
                                                                href={`/candidates/${application.candidateId}`}
                                                                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                                            >
                                                                View Profile
                                                            </Link>
                                                            <button
                                                                onClick={() => {
                                                                    // TODO: Implement message functionality
                                                                    console.log('Message candidate:', application.candidateId);
                                                                }}
                                                                className="px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700"
                                                            >
                                                                Message
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <CopyrightFooter />
            </div>
        </RoleGuard>
    );
}
