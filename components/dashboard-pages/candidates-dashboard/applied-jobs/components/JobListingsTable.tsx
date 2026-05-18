"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Application {
  id: string;
  appliedAt: string;
  status: string;
  job: {
    id: string;
    title: string;
    location: string;
    salaryMin: number;
    salaryMax: number;
    payType: string;
    employer: {
      companyName: string;
      companyLogo?: string;
    };
  };
}

const JobListingsTable = () => {
  const { data: session } = useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState('6');

  useEffect(() => {
    const fetchApplications = async () => {
      if (!session) return;

      try {
        setLoading(true);
        const response = await fetch('/api/applications');

        if (!response.ok) {
          throw new Error('Failed to fetch applications');
        }

        const data = await response.json();
        setApplications(data.applications || []);
        setFilteredApplications(data.applications || []);
      } catch (err) {
        console.error('Error fetching applications:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [session]);

  // Filter applications based on time period
  useEffect(() => {
    if (applications.length === 0) return;

    const months = parseInt(timeFilter);
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - months);

    const filtered = applications.filter(app => {
      const appliedDate = new Date(app.appliedAt);
      return appliedDate >= cutoffDate;
    });

    setFilteredApplications(filtered);
  }, [applications, timeFilter]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return 'text-blue-600 dark:text-blue-400';
      case 'active':
        return 'text-green-600 dark:text-green-400';
      case 'rejected':
        return 'text-red-600 dark:text-red-400';
      case 'withdrawn':
        return 'text-gray-600 dark:text-gray-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="tabs-box">
        <div className="widget-title">
          <h4 className="dark:text-white">My Applied Jobs</h4>
        </div>
        <div className="widget-content dark:bg-[var(--card-bg)] dark:text-white">
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600 dark:text-gray-400">Loading applications...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tabs-box">
        <div className="widget-title">
          <h4 className="dark:text-white">My Applied Jobs</h4>
        </div>
        <div className="widget-content dark:bg-[var(--card-bg)] dark:text-white">
          <div className="flex justify-center items-center py-8">
            <div className="text-red-600 dark:text-red-400">
              <p>Error: {error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tabs-box">
      <div className="widget-title">
        <h4 className="dark:text-white">My Applied Jobs</h4>

        <div className="chosen-outer">
          {/* <!--Tabs Box--> */}
          <select
            className="chosen-single form-select"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option value="6">Last 6 Months</option>
            <option value="12">Last 12 Months</option>
            <option value="24">Last 24 Months</option>
            <option value="60">Last 5 Years</option>
            <option value="0">All Time</option>
          </select>
        </div>
      </div>
      {/* End filter top bar */}

      {/* Start table widget content */}
      <div className="widget-content dark:bg-[var(--card-bg)] dark:text-white ">
        <div className="table-outer">
          <div className="table-outer">
            <table className="default-table manage-job-table">
              <thead className="dark:bg-[var(--card-bg)] dark:text-white">
                <tr>
                  <th>Job Title</th>
                  <th>Date Applied</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody className="dark:bg-[var(--card-bg)] dark:text-white">
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8">
                      <div className="text-gray-500 dark:text-gray-400">
                        <p className="text-lg mb-2">
                          {applications.length === 0
                            ? "No applications found"
                            : "No applications in this time period"
                          }
                        </p>
                        <p className="text-sm">
                          {applications.length === 0
                            ? "You haven't applied to any jobs yet."
                            : "Try selecting a different time period or apply to more jobs."
                          }
                        </p>
                        <Link
                          href="/jobs"
                          className="inline-block mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          Browse Jobs
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((application) => (
                    <tr key={application.id}>
                      <td>
                        {/* <!-- Job Block --> */}
                        <div className="job-block dark:bg-[var(--card-bg)] dark:text-white">
                          <div className="">
                            <div className="content">
                              <span className="company-logo">
                                {application.job.employer.companyLogo ? (
                                  <Image
                                    width={50}
                                    height={49}
                                    src={application.job.employer.companyLogo}
                                    alt="company logo"
                                    className="rounded-lg"
                                  />
                                ) : (
                                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                    <span className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                                      {application.job.employer.companyName.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                )}
                              </span>
                              <h4 className="dark:text-white">
                                <Link className="dark:text-white" href={`/jobs/${application.job.id}`}>
                                  {application.job.title}
                                </Link>
                              </h4>
                              <ul className="job-info">
                                <li>
                                  <span className="icon flaticon-briefcase"></span>
                                  {application.job.employer.companyName}
                                </li>
                                <li>
                                  <span className="icon flaticon-map-locator"></span>
                                  {application.job.location}
                                </li>
                                <li>
                                  <span className="icon flaticon-money"></span>
                                  ${application.job.salaryMin?.toLocaleString()} - ${application.job.salaryMax?.toLocaleString()} {application.job.payType}
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{formatDate(application.appliedAt)}</td>
                      <td className={`status ${getStatusColor(application.status)}`}>
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </td>
                      <td>
                        <div className="option-box">
                          <ul className="option-list">
                            <li>
                              <Link
                                href={`/jobs/${application.job.id}`}
                                data-text="View Application"
                                title="View Job Details"
                              >
                                <span className="la la-eye"></span>
                              </Link>
                            </li>
                            <li>
                              <button
                                data-text="Delete Application"
                                title="Delete Application"
                                onClick={() => {
                                  if (confirm('Are you sure you want to delete this application?')) {
                                    // TODO: Implement delete functionality
                                    console.log('Delete application:', application.id);
                                  }
                                }}
                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                              >
                                <span className="la la-trash"></span>
                              </button>
                            </li>
                          </ul>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {/* End table widget content */}
    </div>
  );
};

export default JobListingsTable;
