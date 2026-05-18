"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface SavedJob {
  id: string;
  savedAt: string;
  notes?: string;
  job: {
    id: string;
    title: string;
    trade?: string;
    location?: string;
    status: string;
    postedAt: Date;
    salaryMin?: number;
    salaryMax?: number;
    payType?: string;
    employer: {
      companyName: string;
      location?: string;
      industry?: string;
    };
  };
}

const JobFavouriteTable = () => {
  const { data: session } = useSession();
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFrame, setTimeFrame] = useState('all');

  useEffect(() => {
    if (session?.user?.id) {
      fetchSavedJobs();
    }
  }, [session?.user?.id]);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/candidates/saved-jobs', {
        credentials: 'include'
      });
      if (response.ok) {
        const result = await response.json();
        setSavedJobs(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveJob = async (jobId: string) => {
    if (!confirm('Remove this job from your saved list?')) return;

    try {
      const response = await fetch('/api/candidates/saved-jobs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
        credentials: 'include'
      });

      if (response.ok) {
        setSavedJobs(prev => prev.filter(saved => saved.job.id !== jobId));
      }
    } catch (error) {
      console.error('Error removing saved job:', error);
      alert('Failed to remove job. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatSalary = (min?: number, max?: number, payType?: string) => {
    if (!min && !max) return 'Not specified';
    const minStr = min ? `$${(min / 1000).toFixed(0)}k` : '';
    const maxStr = max ? `$${(max / 1000).toFixed(0)}k` : '';
    const range = min && max ? `${minStr} - ${maxStr}` : minStr || maxStr;
    const type = payType === 'hourly' ? '/hr' : '/yr';
    return `${range}${type}`;
  };

  // Filter by time frame
  const filteredJobs = savedJobs.filter(saved => {
    if (timeFrame === 'all') return true;
    const savedDate = new Date(saved.savedAt);
    const now = new Date();
    const monthsAgo = parseInt(timeFrame);
    const cutoffDate = new Date(now.setMonth(now.getMonth() - monthsAgo));
    return savedDate >= cutoffDate;
  });

  if (loading) {
    return (
      <div className="tabs-box">
        <div className="widget-title">
          <h4 className="dark:text-white">My Saved Jobs</h4>
        </div>
        <div className="widget-content text-center py-5">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading saved jobs...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tabs-box">
      <div className="widget-title">
        <h4 className="dark:text-white">My Saved Jobs</h4>

        <div className="chosen-outer">
          <select
            className="chosen-single form-select"
            value={timeFrame}
            onChange={(e) => setTimeFrame(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="6">Last 6 Months</option>
            <option value="12">Last 12 Months</option>
            <option value="24">Last 24 Months</option>
          </select>
        </div>
      </div>
      {/* End filter top bar */}

      {/* Start table widget content */}
      <div className="widget-content dark:bg-[var(--card-bg)] dark:text-white">
        {filteredJobs.length === 0 ? (
          <div className="text-center py-5">
            <div className="mb-3">
              <i className="flaticon-bookmark text-gray-400" style={{ fontSize: '48px' }}></i>
            </div>
            <h5 className="text-gray-600 dark:text-gray-400">No Saved Jobs Yet</h5>
            <p className="text-gray-500 dark:text-gray-500 mb-4">
              Start saving jobs you're interested in to review them later.
            </p>
            <Link
              href="/job-list-v1"
              className="theme-btn btn-style-one"
            >
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="table-outer">
            <table className="default-table manage-job-table">
              <thead className="dark:bg-[var(--card-bg)] dark:text-white">
                <tr>
                  <th>Job Title</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Salary</th>
                  <th>Saved Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody className="dark:bg-[var(--card-bg)] dark:text-white">
                {filteredJobs.map((saved) => (
                  <tr key={saved.id}>
                    <td>
                      <div className="job-block dark:bg-[var(--card-bg)] dark:text-white">
                        <div className="content">
                          <h4 className="dark:text-white">
                            <Link href={`/jobs/${saved.job.id}`}>
                              {saved.job.title}
                            </Link>
                          </h4>
                          {saved.job.trade && (
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {saved.job.trade}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{saved.job.employer.companyName}</td>
                    <td>{saved.job.location || saved.job.employer.location || 'N/A'}</td>
                    <td>{formatSalary(saved.job.salaryMin, saved.job.salaryMax, saved.job.payType)}</td>
                    <td>{formatDate(saved.savedAt)}</td>
                    <td>
                      <span className={`badge ${saved.job.status === 'active'
                        ? 'bg-success text-white'
                        : 'bg-secondary text-white'
                        }`}>
                        {saved.job.status === 'active' ? 'Active' : 'Closed'}
                      </span>
                    </td>
                    <td>
                      <div className="option-box">
                        <ul className="option-list">
                          <li>
                            <Link
                              href={`/jobs/${saved.job.id}`}
                              data-text="View Job"
                            >
                              <span className="la la-eye"></span>
                            </Link>
                          </li>
                          <li>
                            <button
                              onClick={() => handleRemoveJob(saved.job.id)}
                              data-text="Remove"
                            >
                              <span className="la la-trash"></span>
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* End table widget content */}
    </div>
  );
};

export default JobFavouriteTable;
