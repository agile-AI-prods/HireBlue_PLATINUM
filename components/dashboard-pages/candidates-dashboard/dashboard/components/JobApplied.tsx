"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";

interface RecentApplication {
  id: string;
  jobTitle: string;
  companyName: string;
  location: string;
  appliedAt: string;
  status: string;
  salaryMin: number;
  salaryMax: number;
  jobType: string;
}

const JobApplied = () => {
  const { data: session } = useSession();
  const [applications, setApplications] = useState<RecentApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetchApplications();
    }
  }, [session?.user?.id]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/candidates/dashboard-stats', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setApplications(data.data.recentApplications || []);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatSalary = (min: number, max: number) => {
    if (!min && !max) return "Salary not disclosed";
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    if (min) return `$${min.toLocaleString()}+`;
    return `Up to $${max.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-warning';
      case 'reviewed': return 'bg-info';
      case 'interviewed': return 'bg-primary';
      case 'hired': return 'bg-success';
      case 'rejected': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border" role="status">
          <span className="sr-only">Loading applications...</span>
        </div>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-4">
        <div className="mb-3">
          <i className="la la-briefcase fs-1 text-muted"></i>
        </div>
        <h5 className="text-muted">No Applications Yet</h5>
        <p className="text-muted small">Start applying to jobs to see them here!</p>
        <Link href="/jobs" className="btn btn-primary btn-sm">
          Browse Jobs
        </Link>
      </div>
    );
  }

  return (
    <>
      {applications.map((app) => (
        <div className="job-block col-lg-6 col-md-12 col-sm-12" key={app.id}>
          <div className="dark:bg-[var(--card-bg)] dark:text-white border rounded p-3">
            <div className="content">
              <span className="company-logo">
                <div className="d-flex align-items-center justify-content-center bg-primary text-white rounded"
                  style={{ width: 50, height: 49, fontSize: '20px', fontWeight: 'bold' }}>
                  {app.companyName?.charAt(0) || 'C'}
                </div>
              </span>
              <h4 className="dark:text-white mb-2">
                <Link className="dark:text-white text-decoration-none" href={`/jobs/${app.id}`}>
                  {app.jobTitle || 'Job Title'}
                </Link>
              </h4>

              <ul className="job-info list-unstyled">
                <li className="mb-1">
                  <span className="icon flaticon-briefcase me-2"></span>
                  {app.companyName || 'Company Name'}
                </li>
                <li className="mb-1">
                  <span className="icon flaticon-map-locator me-2"></span>
                  {app.location || 'Location not specified'}
                </li>
                <li className="mb-1">
                  <span className="icon flaticon-clock-3 me-2"></span>
                  Applied {formatDate(app.appliedAt)}
                </li>
                <li className="mb-1">
                  <span className="icon flaticon-money me-2"></span>
                  {formatSalary(app.salaryMin, app.salaryMax)}
                </li>
              </ul>

              <ul className="job-other-info list-unstyled d-flex gap-2 mt-2">
                <li>
                  <span className={`badge ${getStatusColor(app.status)} text-white`}>
                    {app.status || 'Pending'}
                  </span>
                </li>
                {app.jobType && (
                  <li>
                    <span className="badge bg-light text-dark">
                      {app.jobType}
                    </span>
                  </li>
                )}
              </ul>

              <button className="bookmark-btn">
                <span className="flaticon-bookmark"></span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default JobApplied;