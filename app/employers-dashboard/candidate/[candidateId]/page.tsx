'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import RoleGuard from '@/components/common/RoleGuard';
import MobileMenu from '@/components/header/MobileMenu';
import DashboardEmployerSidebar from '@/components/header/DashboardEmployerSidebar';
import BreadCrumb from '@/components/dashboard-pages/BreadCrumb';
import MenuToggler from '@/components/dashboard-pages/MenuToggler';
import CopyrightFooter from '@/components/dashboard-pages/CopyrightFooter';
import QuadrantRadarChart from '@/components/matching/QuadrantRadarChart';

interface CandidateDetails {
    id: string;
    name: string;
    email: string;
    joinedAt: string;
    licenseType: string;
    experienceYears: number;
    location: string;
    zipCode?: string;
    phone?: string;
    desiredSalaryMin?: number;
    desiredSalaryMax?: number;
    availabilityDate?: string;
    willingToRelocate: boolean;
    maxCommuteMiles?: number;
    preferredShifts?: string[];
    availabilityOTWeekend?: boolean;
    certifications?: string[];
    softSkills?: string[];
    technicalSkills?: string[];
    qIntrinsic?: number;
    qGrowth?: number;
    qStability?: number;
    qSwitching?: number;
    assessmentCompleted: boolean;
    assessmentCompletedAt?: string;
    documents: Array<{
        id: string;
        fileName: string;
        documentType: string;
        fileUrl?: string;
        fileSize?: number;
    }>;
    applications: Array<{
        id: string;
        status: string;
        appliedAt: string;
        reviewedAt?: string;
        job: {
            id: string;
            title: string;
            location: string;
            salaryMin?: number;
            salaryMax?: number;
            payType: string;
        };
    }>;
    matchScores: Array<{
        jobId: string;
        jobTitle: string;
        overallScore: number;
        motivationAlignment: number;
        wageAlignment: number;
        commuteCompatibility: number;
        shiftCompatibility: number;
        certificationsBonus: number;
        urgencyBonus: number;
        calculatedAt: string;
    }>;
}

const CandidateProfilePage = () => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const params = useParams();
    const candidateId = params.candidateId as string;

    const [candidate, setCandidate] = useState<CandidateDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        } else if (status === 'authenticated' && candidateId) {
            fetchCandidateDetails();
        }
    }, [status, candidateId]);

    const fetchCandidateDetails = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`/api/employers/candidates/${candidateId}`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to fetch candidate details');
            }

            const data = await response.json();
            setCandidate(data.candidate);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (applicationId: string, newStatus: 'approved' | 'rejected') => {
        try {
            const response = await fetch(`/api/employers/applicants/${applicationId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                // Refresh candidate details
                fetchCandidateDetails();
            }
        } catch (err) {
            console.error('Error updating application status:', err);
        }
    };

    const handleDocumentDownload = async (documentId: string, fileName: string) => {
        try {
            const response = await fetch(`/api/employers/documents/${documentId}/download`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to download document');
            }

            // Create blob from response
            const blob = await response.blob();

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;

            // Trigger download
            document.body.appendChild(link);
            link.click();

            // Cleanup
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

        } catch (err: any) {
            console.error('Error downloading document:', err);
            alert(`Failed to download document: ${err.message}`);
        }
    };

    const formatSalary = (min?: number, max?: number, payType?: string) => {
        if (!min && !max) return 'Not specified';

        const prefix = '$';
        const suffix = payType === 'hourly' ? '/hr' : '/year';

        if (min && max) {
            return `${prefix}${min.toLocaleString()}-${max.toLocaleString()}${suffix}`;
        }
        return `${prefix}${(min || max)?.toLocaleString()}${suffix}`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const truncateFileName = (fileName: string, maxLength: number = 40) => {
        if (fileName.length <= maxLength) return fileName;

        const extension = fileName.split('.').pop();
        const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));

        if (!extension) {
            return fileName.substring(0, maxLength - 3) + '...';
        }

        const availableLength = maxLength - extension.length - 4; // 4 for "..." and "."
        if (availableLength <= 0) {
            return '...' + fileName.substring(fileName.length - maxLength + 3);
        }

        return nameWithoutExt.substring(0, availableLength) + '...' + '.' + extension;
    };

    if (loading || status === 'loading') {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                    <DashboardEmployerSidebar />
                    <section className="user-dashboard">
                        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                            <BreadCrumb title="Candidate Profile" />
                            <MenuToggler />
                            <div className="flex items-center justify-center min-h-screen">
                                <div className="text-center">
                                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading candidate profile...</p>
                                </div>
                            </div>
                            <CopyrightFooter />
                        </div>
                    </section>
                </div>
            </RoleGuard>
        );
    }

    if (error) {
        return (
            <RoleGuard allowedRoles={['employer']}>
                <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                    <DashboardEmployerSidebar />
                    <section className="user-dashboard">
                        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                            <BreadCrumb title="Candidate Profile" />
                            <MenuToggler />
                            <div className="row">
                                <div className="col-lg-12">
                                    <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                        <div className="widget-content dark:bg-gray-800">
                                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
                                                <h3 className="text-red-800 dark:text-red-200 font-semibold mb-2">Error Loading Profile</h3>
                                                <p className="text-red-600 dark:text-red-400">{error}</p>
                                                <div className="mt-4 flex gap-3">
                                                    <button
                                                        onClick={fetchCandidateDetails}
                                                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                                    >
                                                        Try Again
                                                    </button>
                                                    <Link
                                                        href="/employers-dashboard/all-applicants"
                                                        className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                                                    >
                                                        Back to Applicants
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <CopyrightFooter />
                        </div>
                    </section>
                </div>
            </RoleGuard>
        );
    }

    if (!candidate) {
        return null;
    }

    return (
        <RoleGuard allowedRoles={['employer']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardEmployerSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title={`${candidate.name} - Profile`} />
                        <MenuToggler />

                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content dark:bg-gray-800">
                                        <div className="py-8 px-4 sm:px-6 lg:px-8">

                                            {/* Header Section */}
                                            <div className="max-w-6xl mx-auto mb-8">
                                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                    <div className="flex items-start gap-6">
                                                        <div className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                                                            {candidate.name?.charAt(0).toUpperCase() || 'C'}
                                                        </div>
                                                        <div className="flex-1">
                                                            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                                                                {candidate.name}
                                                            </h1>
                                                            <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
                                                                {candidate.licenseType} • {candidate.experienceYears} years experience
                                                            </p>
                                                            <p className="text-gray-500 dark:text-gray-400 mb-4">
                                                                📍 {candidate.location} • 📧 {candidate.email}
                                                            </p>
                                                            <div className="flex gap-2">
                                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${candidate.assessmentCompleted
                                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                                                                    }`}>
                                                                    {candidate.assessmentCompleted ? '✅ Assessment Complete' : '⏳ Assessment Pending'}
                                                                </span>
                                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                                                    📅 Joined {formatDate(candidate.joinedAt)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <Link
                                                            href="/employers-dashboard/all-applicants"
                                                            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                                                        >
                                                            ← Back to Applicants
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Main Content */}
                                            <div className="max-w-6xl mx-auto">
                                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                                                    {/* Left Column - Details */}
                                                    <div className="lg:col-span-2 space-y-6">

                                                        {/* Employment Preferences */}
                                                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                Employment Preferences
                                                            </h3>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Desired Salary</label>
                                                                    <p className="text-gray-900 dark:text-gray-100">
                                                                        {formatSalary(candidate.desiredSalaryMin, candidate.desiredSalaryMax, 'salary')}
                                                                    </p>
                                                                </div>
                                                                <div>
                                                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Availability</label>
                                                                    <p className="text-gray-900 dark:text-gray-100">
                                                                        {candidate.availabilityDate ? formatDate(candidate.availabilityDate) : 'Immediate'}
                                                                    </p>
                                                                </div>
                                                                <div>
                                                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Willing to Relocate</label>
                                                                    <p className="text-gray-900 dark:text-gray-100">
                                                                        {candidate.willingToRelocate ? '✅ Yes' : '❌ No'}
                                                                    </p>
                                                                </div>
                                                                <div>
                                                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Max Commute</label>
                                                                    <p className="text-gray-900 dark:text-gray-100">
                                                                        {candidate.maxCommuteMiles ? `${candidate.maxCommuteMiles} miles` : 'Not specified'}
                                                                    </p>
                                                                </div>
                                                                <div>
                                                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Overtime/Weekend</label>
                                                                    <p className="text-gray-900 dark:text-gray-100">
                                                                        {candidate.availabilityOTWeekend ? '✅ Available' : '❌ Not available'}
                                                                    </p>
                                                                </div>
                                                                <div>
                                                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Preferred Shifts</label>
                                                                    <p className="text-gray-900 dark:text-gray-100">
                                                                        {candidate.preferredShifts?.join(', ') || 'Not specified'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Skills & Certifications */}
                                                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                Skills & Certifications
                                                            </h3>
                                                            <div className="space-y-4">
                                                                {candidate.certifications && candidate.certifications.length > 0 && (
                                                                    <div>
                                                                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-2">Certifications</label>
                                                                        <div className="flex flex-wrap gap-2">
                                                                            {candidate.certifications.map((cert, index) => (
                                                                                <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                                                                    🏆 {cert}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.technicalSkills && candidate.technicalSkills.length > 0 && (
                                                                    <div>
                                                                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-2">Technical Skills</label>
                                                                        <div className="flex flex-wrap gap-2">
                                                                            {candidate.technicalSkills.map((skill, index) => (
                                                                                <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                                                                    🔧 {skill}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.softSkills && candidate.softSkills.length > 0 && (
                                                                    <div>
                                                                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 block mb-2">Soft Skills</label>
                                                                        <div className="flex flex-wrap gap-2">
                                                                            {candidate.softSkills.map((skill, index) => (
                                                                                <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400">
                                                                                    💡 {skill}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Applications */}
                                                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                Applications to Your Jobs
                                                            </h3>
                                                            <div className="space-y-4">
                                                                {candidate.applications.map((application) => (
                                                                    <div key={application.id} className="border rounded-lg p-4 dark:border-gray-600">
                                                                        <div className="flex items-start justify-between">
                                                                            <div className="flex-1">
                                                                                <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                                                                                    {application.job.title}
                                                                                </h4>
                                                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                                                    📍 {application.job.location} • 💰 {formatSalary(application.job.salaryMin, application.job.salaryMax, application.job.payType)}
                                                                                </p>
                                                                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                                                                    Applied: {formatDate(application.appliedAt)}
                                                                                    {application.reviewedAt && ` • Reviewed: ${formatDate(application.reviewedAt)}`}
                                                                                </p>
                                                                            </div>
                                                                            <div className="flex items-center gap-3">
                                                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${application.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                                                                                    application.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                                                                                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                                                                                    }`}>
                                                                                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                                                                </span>

                                                                                {application.status === 'pending' && (
                                                                                    <div className="flex gap-2">
                                                                                        <button
                                                                                            onClick={() => handleStatusUpdate(application.id, 'approved')}
                                                                                            className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                                                                                        >
                                                                                            Approve
                                                                                        </button>
                                                                                        <button
                                                                                            onClick={() => handleStatusUpdate(application.id, 'rejected')}
                                                                                            className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                                                                                        >
                                                                                            Reject
                                                                                        </button>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Right Column - Assessment & Match */}
                                                    <div className="space-y-6">

                                                        {/* Motivation Profile */}
                                                        {candidate.assessmentCompleted && candidate.qIntrinsic && (
                                                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                    Motivation Profile
                                                                </h3>
                                                                <div className="h-80 mb-4">
                                                                    <QuadrantRadarChart
                                                                        candidateScores={{
                                                                            qIntrinsic: candidate.qIntrinsic,
                                                                            qGrowth: candidate.qGrowth || 0,
                                                                            qStability: candidate.qStability || 0,
                                                                            qSwitching: candidate.qSwitching || 0,
                                                                        }}
                                                                        size={300}
                                                                    />
                                                                </div>
                                                                <div className="space-y-2 text-sm">
                                                                    <div className="flex justify-between">
                                                                        <span>🎯 Purpose & Meaning:</span>
                                                                        <span className="font-semibold">{candidate.qIntrinsic?.toFixed(1)}/5</span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>📈 Growth & Development:</span>
                                                                        <span className="font-semibold">{candidate.qGrowth?.toFixed(1) || '0.0'}/5</span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>🛡️ Stability & Security:</span>
                                                                        <span className="font-semibold">{candidate.qStability?.toFixed(1) || '0.0'}/5</span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>🔄 Change & Innovation:</span>
                                                                        <span className="font-semibold">{candidate.qSwitching?.toFixed(1) || '0.0'}/5</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Match Scores */}
                                                        {candidate.matchScores.length > 0 && (
                                                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                    Job Match Scores
                                                                </h3>
                                                                <div className="space-y-3">
                                                                    {candidate.matchScores.map((match) => (
                                                                        <div key={match.jobId} className="border rounded-lg p-3 dark:border-gray-600">
                                                                            <div className="flex items-center justify-between mb-2">
                                                                                <h4 className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                                                                                    {match.jobTitle}
                                                                                </h4>
                                                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${match.overallScore >= 85 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                                                                                    match.overallScore >= 70 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                                                                                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                                                                    }`}>
                                                                                    {Math.round(match.overallScore)}%
                                                                                </span>
                                                                            </div>
                                                                            <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                                                                <div className="flex justify-between">
                                                                                    <span>Motivation:</span>
                                                                                    <span>{Math.round(match.motivationAlignment)}%</span>
                                                                                </div>
                                                                                <div className="flex justify-between">
                                                                                    <span>Salary:</span>
                                                                                    <span>{Math.round(match.wageAlignment)}%</span>
                                                                                </div>
                                                                                <div className="flex justify-between">
                                                                                    <span>Commute:</span>
                                                                                    <span>{Math.round(match.commuteCompatibility)}%</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Documents */}
                                                        {candidate.documents.length > 0 && (
                                                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                                                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                                                    Documents
                                                                </h3>
                                                                <div className="space-y-2">
                                                                    {candidate.documents.map((doc) => (
                                                                        <div key={doc.id} className="flex items-start justify-between p-3 border rounded-lg dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50 gap-3">
                                                                            <div className="flex items-start gap-3 min-w-0 flex-1">
                                                                                <span className="text-blue-600 dark:text-blue-400 text-lg flex-shrink-0 mt-0.5">📄</span>
                                                                                <div className="min-w-0 flex-1">
                                                                                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 break-words">
                                                                                        <span
                                                                                            className="block"
                                                                                            title={doc.fileName}
                                                                                        >
                                                                                            <span className="sm:hidden">
                                                                                                {truncateFileName(doc.fileName, 25)}
                                                                                            </span>
                                                                                            <span className="hidden sm:inline md:hidden">
                                                                                                {truncateFileName(doc.fileName, 35)}
                                                                                            </span>
                                                                                            <span className="hidden md:inline lg:hidden">
                                                                                                {truncateFileName(doc.fileName, 45)}
                                                                                            </span>
                                                                                            <span className="hidden lg:inline">
                                                                                                {truncateFileName(doc.fileName, 60)}
                                                                                            </span>
                                                                                        </span>
                                                                                    </div>
                                                                                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                                                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded flex-shrink-0">
                                                                                            {doc.documentType}
                                                                                        </span>
                                                                                        {doc.fileSize && (
                                                                                            <span className="flex-shrink-0">
                                                                                                {Math.round(doc.fileSize / 1024)} KB
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <button
                                                                                onClick={() => handleDocumentDownload(doc.id, doc.fileName)}
                                                                                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex-shrink-0"
                                                                                title={`Download ${doc.fileName}`}
                                                                            >
                                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                                                </svg>
                                                                                <span className="hidden sm:inline">Download</span>
                                                                                <span className="sm:hidden">⬇️</span>
                                                                            </button>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <CopyrightFooter />
                    </div>
                </section>
            </div>
        </RoleGuard>
    );
};

export default CandidateProfilePage;
