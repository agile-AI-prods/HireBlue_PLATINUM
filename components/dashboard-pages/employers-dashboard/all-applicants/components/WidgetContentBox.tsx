"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import Link from "next/link";
import Image from "next/image";

interface Candidate {
  id: string;
  name: string;
  email: string;
  licenseType: string;
  experienceYears: number;
  location: string;
  desiredSalaryMin?: number;
  desiredSalaryMax?: number;
  availabilityDate?: string;
  willingToRelocate: boolean;
  qIntrinsic?: number;
  qGrowth?: number;
  qStability?: number;
  qSwitching?: number;
  assessmentCompleted: boolean;
}

interface Job {
  id: string;
  title: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  payType: string;
}

interface Application {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedAt: string;
  candidate: Candidate;
  job: Job;
  matchScore?: number; // Real match score from backend
}

interface ApplicationSummary {
  total: number;
  approved: number;
  rejected: number;
  pending: number;
}

const WidgetContentBox = () => {
  const { data: session } = useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [summary, setSummary] = useState<ApplicationSummary>({
    total: 0,
    approved: 0,
    rejected: 0,
    pending: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<string>('all');

  useEffect(() => {
    if (session?.user) {
      fetchApplications();
    }
  }, [session?.user, selectedJob]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (selectedJob !== 'all') {
        params.append('jobId', selectedJob);
      }

      const response = await fetch(`/api/employers/applicants?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }

      const data = await response.json();
      setApplications(data.applications);
      setSummary(data.summary);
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
        // Refresh applications
        fetchApplications();
      }
    } catch (err) {
      console.error('Error updating application status:', err);
    }
  };

  const formatSalary = (min?: number, max?: number, payType?: string) => {
    if (!min && !max) return 'Salary not specified';

    const prefix = payType === 'hourly' ? '$' : '$';
    const suffix = payType === 'hourly' ? '/hr' : '/year';

    if (min && max) {
      return `${prefix}${min.toLocaleString()}-${max.toLocaleString()}${suffix}`;
    }
    return `${prefix}${(min || max)?.toLocaleString()}${suffix}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="widget-content">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading applicants...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="widget-content">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <h3 className="text-red-800 dark:text-red-200 font-semibold mb-2">Error Loading Applicants</h3>
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={fetchApplications}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Group applications by job for the job selector
  const jobGroups = applications.reduce((acc, app) => {
    if (!acc[app.job.id]) {
      acc[app.job.id] = {
        job: app.job,
        count: 0
      };
    }
    acc[app.job.id].count++;
    return acc;
  }, {} as Record<string, { job: Job; count: number }>);

  const renderCandidateCard = (application: Application) => {
    const { candidate, job, matchScore } = application;

    return (
      <div
        className="candidate-block-three col-lg-6 col-md-12 col-sm-12"
        key={application.id}
      >
        <div className="inner-box border rounded-lg p-4 dark:border-gray-600">
          <div className="content">
            <figure className="image mb-3">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                {candidate.name?.charAt(0).toUpperCase() || 'C'}
              </div>
            </figure>

            <h4 className="name mb-2">
              <Link
                href={`/employers-dashboard/candidate/${candidate.id}`}
                className="dark:text-white text-lg font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                {candidate.name}
              </Link>
              <div className="text-xs text-gray-500 mt-1">
                {candidate.email}
              </div>
            </h4>

            <ul className="candidate-info mb-3 text-sm text-gray-600 dark:text-gray-400">
              <li className="designation mb-1">
                <strong>{candidate.licenseType}</strong>
              </li>
              <li className="location mb-1">
                📍 {candidate.location}
              </li>
              <li className="experience mb-1">
                🔧 {candidate.experienceYears} years experience
              </li>
              <li className="salary mb-1">
                💰 {formatSalary(candidate.desiredSalaryMin, candidate.desiredSalaryMax, 'salary')}
              </li>
              <li className="applied mb-1">
                📅 Applied: {formatDate(application.appliedAt)}
              </li>
            </ul>

            {/* Match Score */}
            {matchScore && (
              <div className="mb-3">
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${matchScore >= 85 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                  matchScore >= 70 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}>
                  {Math.round(matchScore)}% Match
                </div>
              </div>
            )}

            {/* Status Badge */}
            <div className="mb-3">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${application.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                application.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                  'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                }`}>
                {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
              </span>
            </div>

            {/* Action Buttons */}
            {application.status === 'pending' && (
              <div className="btn-box flex gap-2">
                <button
                  onClick={() => handleStatusUpdate(application.id, 'approved')}
                  className="theme-btn btn-style-three px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleStatusUpdate(application.id, 'rejected')}
                  className="theme-btn btn-style-four px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="widget-content">
      <div className="tabs-box dark:bg-[var(--bg-color)] dark:text-white">
        <Tabs>
          <div className="aplicants-upper-bar dark:bg-[var(--card-bg)] dark:text-white p-4 border-b">
            {/* Job Selector */}
            <div className="mb-4">
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className="form-select w-full max-w-md px-3 py-2 border border-gray-300 rounded-md dark:border-gray-600 dark:bg-gray-700"
              >
                <option value="all">All Jobs</option>
                {Object.values(jobGroups).map(({ job, count }) => (
                  <option key={job.id} value={job.id}>
                    {job.title} ({count} applicants)
                  </option>
                ))}
              </select>
            </div>

            <h6 className="text-lg font-semibold mb-3">
              {selectedJob === 'all' ? 'All Applications' :
                jobGroups[selectedJob]?.job.title || 'Job Applications'}
            </h6>

            <TabList className="aplicantion-status tab-buttons clearfix flex gap-2">
              <Tab className="tab-btn totals cursor-pointer px-4 py-2 rounded">
                Total: {summary.total}
              </Tab>
              <Tab className="tab-btn approved cursor-pointer px-4 py-2 rounded">
                Approved: {summary.approved}
              </Tab>
              <Tab className="tab-btn rejected cursor-pointer px-4 py-2 rounded">
                Rejected: {summary.rejected}
              </Tab>
              <Tab className="tab-btn pending cursor-pointer px-4 py-2 rounded">
                Pending: {summary.pending}
              </Tab>
            </TabList>
          </div>

          <div className="tabs-content p-4">
            {/* All Applications */}
            <TabPanel>
              <div className="row">
                {applications.length > 0 ? (
                  applications.map((application) => renderCandidateCard(application))
                ) : (
                  <div className="col-12 text-center py-8">
                    <p className="text-gray-500 dark:text-gray-400">No applications found.</p>
                  </div>
                )}
              </div>
            </TabPanel>

            {/* Approved Applications */}
            <TabPanel>
              <div className="row">
                {applications.filter(app => app.status === 'approved').length > 0 ? (
                  applications
                    .filter(app => app.status === 'approved')
                    .map((application) => renderCandidateCard(application))
                ) : (
                  <div className="col-12 text-center py-8">
                    <p className="text-gray-500 dark:text-gray-400">No approved applications.</p>
                  </div>
                )}
              </div>
            </TabPanel>

            {/* Rejected Applications */}
            <TabPanel>
              <div className="row">
                {applications.filter(app => app.status === 'rejected').length > 0 ? (
                  applications
                    .filter(app => app.status === 'rejected')
                    .map((application) => renderCandidateCard(application))
                ) : (
                  <div className="col-12 text-center py-8">
                    <p className="text-gray-500 dark:text-gray-400">No rejected applications.</p>
                  </div>
                )}
              </div>
            </TabPanel>

            {/* Pending Applications */}
            <TabPanel>
              <div className="row">
                {applications.filter(app => app.status === 'pending').length > 0 ? (
                  applications
                    .filter(app => app.status === 'pending')
                    .map((application) => renderCandidateCard(application))
                ) : (
                  <div className="col-12 text-center py-8">
                    <p className="text-gray-500 dark:text-gray-400">No pending applications.</p>
                  </div>
                )}
              </div>
            </TabPanel>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default WidgetContentBox;