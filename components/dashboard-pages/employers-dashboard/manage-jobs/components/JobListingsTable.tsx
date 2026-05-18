"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

interface Job {
  id: string;
  title: string;
  trade: string;
  industry: string;
  location: string;
  description: string;
  salaryMin: number;
  salaryMax: number;
  payType: string;
  status: string;
  postedAt: string;
  createdAt: string;
  updatedAt: string;
  applicationCount: number;
  applications: any[];
}

const JobListingsTable = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/employers/jobs');

      if (!response.ok) {
        throw new Error('Failed to fetch jobs');
      }

      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatSalary = (min: number, max: number, payType: string) => {
    const formatNumber = (num: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(num);
    };

    if (payType === 'hourly') {
      return `${formatNumber(min)} - ${formatNumber(max)}/hr`;
    } else {
      return `${formatNumber(min)} - ${formatNumber(max)}`;
    }
  };

  if (loading) {
    return (
      <div className="tabs-box dark:bg-gray-800 dark:border-gray-700">
        <div className="widget-title dark:border-gray-700">
          <h4 className="dark:text-white">My Job Listings</h4>
        </div>
        <div className="widget-content dark:bg-gray-800">
          <div className="text-center py-8">
            <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 dark:text-blue-400 rounded-full" role="status">
              <span className="sr-only">Loading...</span>
            </div>
            <p className="mt-3 text-gray-600 dark:text-gray-300">Loading your job listings...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tabs-box dark:bg-gray-800 dark:border-gray-700">
        <div className="widget-title dark:border-gray-700">
          <h4 className="dark:text-white">My Job Listings</h4>
        </div>
        <div className="widget-content dark:bg-gray-800">
          <div className="text-center py-8">
            <p className="text-red-600 dark:text-red-400">Error: {error}</p>
            <button
              onClick={fetchJobs}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="tabs-box dark:bg-gray-800 dark:border-gray-700">
      <div className="widget-title dark:border-gray-700">
        <h4 className="dark:text-white">My Job Listings ({jobs.length})</h4>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchJobs}
            disabled={loading}
            className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>

          <Link
            href="/employers-dashboard/post-job/wizard"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium transition-colors"
          >
            Post New Job
          </Link>

          <div className="chosen-outer">
            <select className="chosen-single form-select dark:bg-gray-700 dark:text-white dark:border-gray-600">
              <option>All Jobs</option>
              <option>Active</option>
              <option>Inactive</option>
              <option>Last 6 Months</option>
              <option>Last 12 Months</option>
            </select>
          </div>
        </div>
      </div>
      {/* End filter top bar */}

      {/* Start table widget content */}
      <div className="widget-content dark:bg-gray-800" style={{ paddingBottom: '0' }}>
        <div className="table-outer">
          <table className="default-table manage-job-table dark:bg-gray-800">
            <thead className="dark:bg-gray-800 dark:text-white dark:border-gray-700">
              <tr>
                <th className="dark:text-white dark:border-gray-700">Title</th>
                <th className="dark:text-white dark:border-gray-700">Applications</th>
                <th className="dark:text-white dark:border-gray-700">Posted Date</th>
                <th className="dark:text-white dark:border-gray-700">Status</th>
                <th className="dark:text-white dark:border-gray-700">Action</th>
              </tr>
            </thead>

            <tbody className="dark:bg-gray-800 dark:text-white">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8">
                    <div className="text-gray-500 dark:text-gray-400">
                      <p className="text-lg mb-2">No job listings found</p>
                      <p className="text-sm">Start by creating your first job posting!</p>
                      <Link
                        href="/employers-dashboard/post-job/wizard"
                        className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Post a Job
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id} className="dark:border-gray-700 dark:hover:bg-gray-700/50">
                    <td className="dark:border-gray-700">
                      {/* <!-- Job Block --> */}
                      <div className="job-block">
                        <div className="dark:text-white">
                          <div className="content">
                            <span className="company-logo">
                              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                                <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">
                                  {job.trade.charAt(0)}
                                </span>
                              </div>
                            </span>
                            <h4 className="dark:text-white">
                              <Link href={`/jobs/${job.id}`} className="dark:text-white hover:text-blue-600 dark:hover:text-blue-400">
                                {job.title}
                              </Link>
                            </h4>
                            <ul className="job-info">
                              <li className="dark:text-gray-300">
                                <span className="icon flaticon-briefcase dark:text-gray-400"></span>
                                {job.trade} - {job.industry}
                              </li>
                              <li className="dark:text-gray-300">
                                <span className="icon flaticon-map-locator dark:text-gray-400"></span>
                                {job.location}
                              </li>
                              <li className="dark:text-gray-300">
                                <span className="icon flaticon-money dark:text-gray-400"></span>
                                {formatSalary(job.salaryMin, job.salaryMax, job.payType)}
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="applied dark:border-gray-700">
                      <Link
                        href={`/employers-dashboard/manage-jobs/${job.id}/applications`}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                      >
                        {job.applicationCount} Applied
                      </Link>
                    </td>
                    <td className="dark:border-gray-700">
                      <div className="text-sm dark:text-gray-300">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {formatDate(job.postedAt)}
                        </div>
                        <div className="text-gray-500 dark:text-gray-400 text-xs">
                          {Math.ceil((new Date().getTime() - new Date(job.postedAt).getTime()) / (1000 * 60 * 60 * 24))} days ago
                        </div>
                      </div>
                    </td>
                    <td className="dark:border-gray-700">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${job.status === 'active'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${job.status === 'active'
                          ? 'bg-green-400 dark:bg-green-500'
                          : 'bg-gray-400 dark:bg-gray-500'
                          }`}></span>
                        {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                      </span>
                    </td>
                    <td className="dark:border-gray-700">
                      <div className="option-box">
                        <ul className="option-list">
                          <li>
                            <Link
                              href={`/jobs/${job.id}`}
                              data-text="View Job"
                              className="dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                            >
                              <span className="la la-eye"></span>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href={`/employers-dashboard/manage-jobs/${job.id}/edit`}
                              data-text="Edit Job"
                              className="dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                            >
                              <span className="la la-pencil"></span>
                            </Link>
                          </li>
                          <li>
                            <button
                              data-text="Delete Job"
                              className="dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                              onClick={() => {
                                if (confirm('Are you sure you want to delete this job?')) {
                                  // TODO: Implement delete functionality
                                  console.log('Delete job:', job.id);
                                }
                              }}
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
      {/* End table widget content */}
    </div>
  );
};

export default JobListingsTable;
