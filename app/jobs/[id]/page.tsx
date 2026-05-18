"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import CompnayInfo from "@/components/job-single-pages/shared-components/CompanyInfo";
import SocialTwo from "@/components/job-single-pages/social/SocialTwo";
import Contact from "@/components/job-single-pages/shared-components/Contact";
import JobDetailsDescriptions from "@/components/job-single-pages/shared-components/JobDetailsDescriptions";
import RelatedJobs2 from "@/components/job-single-pages/related-jobs/RelatedJobs2";
import JobOverView2 from "@/components/job-single-pages/job-overview/JobOverView2";
import ApplyJobModalContent from "@/components/job-single-pages/shared-components/ApplyJobModalContent";
import JobMatchAnalysis from "@/components/job-single-pages/shared-components/JobMatchAnalysis";
import EmployerMarketInsights from "@/components/employer-single-pages/shared-components/EmployerMarketInsights";
import EmployerJobAnalytics from "@/components/employer-single-pages/shared-components/EmployerJobAnalytics";
import { ApplicationChoicePanel } from "@/components/jobs/DynamicApplicationRouter";
import Image from "next/image";
import Link from "next/link";
import "../../../public/css/job-details.css";

// Metadata removed - cannot export metadata from client components

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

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
  jobType?: string;
  experienceLevel?: string;
  workArrangement?: string;
  requiredSkills?: string[];
  requiredCertifications?: string[];
  educationRequirements?: string;
  benefits?: string[];
  perks?: string[];
  applicationDeadline?: string;
  expectedStartDate?: string;
  positionsAvailable?: number;
  travelRequirements?: string;
  employer: {
    companyName: string;
    companyLogo?: string;
    industry?: string;
    location?: string;
    companySize?: string;
    website?: string;
    description?: string;
  };
}

const index = ({ params }: PageProps) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);
  const [checkingApplication, setCheckingApplication] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const resolvedParams = await params;
        const response = await fetch(`/api/jobs/${resolvedParams.id}`);

        if (!response.ok) {
          throw new Error('Job not found');
        }

        const jobData = await response.json();
        setJob(jobData);

        // Check if user has applied to this job
        if (session?.user?.id) {
          checkApplicationStatus(jobData.id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching job:', err);
      } finally {
        setLoading(false);
      }
    };

    const checkApplicationStatus = async (jobId: string) => {
      if (!session?.user?.id) return;

      try {
        setCheckingApplication(true);
        const response = await fetch(`/api/applications?jobId=${jobId}`);

        if (response.ok) {
          const data = await response.json();
          if (data.applications && data.applications.length > 0) {
            setApplicationStatus(data.applications[0].status);
          }
        }
      } catch (err) {
        console.error('Error checking application status:', err);
      } finally {
        setCheckingApplication(false);
      }
    };

    fetchJob();
  }, [params, session]);

  if (loading) {
    return (
      <div className="job-detail-section">
        <div className="job-detail-outer">
          <div className="auto-container">
            <div className="text-center py-8">
              <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                <span className="sr-only">Loading...</span>
              </div>
              <p className="mt-3 text-gray-600 dark:text-gray-300">Loading job details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-detail-section">
        <div className="job-detail-outer">
          <div className="auto-container">
            <div className="text-center py-8">
              <p className="text-red-600 dark:text-red-400">Error: {error || 'Job not found'}</p>
              <Link href="/" className="mt-3 inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isEmployer = session?.user?.role === 'employer';
  const isCandidate = session?.user?.role === 'candidate';

  return (
    <>
      {/* <!-- Job Detail Section --> */}
      <section className="job-detail-section dark:bg-gray-900">
        <div className="job-detail-outer dark:bg-gray-900">
          <div className="auto-container">
            <div className="row">
              <div className="content-column col-lg-8 col-md-12 col-sm-12">
                <div className="">
                  <div className="job-block-seven style-two ">

                    <div className="content">
                      <h4 className="dark:text-white">{job.title}</h4>

                      <ul className="job-info dark:text-gray-300">
                        <li>
                          <span className="icon flaticon-briefcase dark:text-gray-400"></span>
                          {job.trade} - {job.industry}
                        </li>
                        <li>
                          <span className="icon flaticon-map-locator dark:text-gray-400"></span>
                          {job.location}
                        </li>
                        <li>
                          <span className="icon flaticon-clock-3 dark:text-gray-400"></span>
                          Posted {formatDate(job.postedAt)}
                        </li>
                        <li>
                          <span className="icon flaticon-money dark:text-gray-400"></span>
                          {formatSalary(job.salaryMin, job.salaryMax, job.payType)}
                        </li>
                      </ul>

                      <ul className="job-other-info">
                        <li className="status">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${job.status === 'active'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                            }`}>
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                          </span>
                        </li>
                      </ul>
                    </div>

                  </div>
                </div>

                <div className="p-4">
                  <h4 className="dark:text-white">Job Description</h4>
                  <div className="text dark:text-gray-300">
                    {job.description || 'No description provided.'}
                  </div>
                </div>

                {/* Job Requirements Section */}
                <div className="job-requirements ">
                  <h4 className="dark:text-white">Requirements & Qualifications</h4>
                  <div className="requirements-grid">
                    <div className="requirement-category">
                      <h5 className="dark:text-gray-200">Experience Level</h5>
                      <p className="dark:text-gray-300">{job.experienceLevel || 'Not specified'}</p>
                    </div>

                    <div className="requirement-category">
                      <h5 className="dark:text-gray-200">Job Type</h5>
                      <p className="dark:text-gray-300">{job.jobType || 'Not specified'}</p>
                    </div>

                    <div className="requirement-category">
                      <h5 className="dark:text-gray-200">Work Arrangement</h5>
                      <p className="dark:text-gray-300">{job.workArrangement || 'Not specified'}</p>
                    </div>

                    <div className="requirement-category">
                      <h5 className="dark:text-gray-200">Education Requirements</h5>
                      <p className="dark:text-gray-300">{job.educationRequirements || 'Not specified'}</p>
                    </div>

                    {Array.isArray(job.requiredSkills) && job.requiredSkills.length > 0 && (
                      <div className="requirement-category full-width">
                        <h5 className="dark:text-gray-200">Required Skills</h5>
                        <div className="skills-list">
                          {job.requiredSkills.map((skill, index) => (
                            <span key={index} className="skill-tag bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded text-sm mr-2 mb-2 inline-block">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(job.requiredCertifications) && job.requiredCertifications.length > 0 && (
                      <div className="requirement-category full-width">
                        <h5 className="dark:text-gray-200">Required Certifications</h5>
                        <div className="certifications-list">
                          {job.requiredCertifications.map((cert, index) => (
                            <span key={index} className="cert-tag bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded text-sm mr-2 mb-2 inline-block">
                              {cert}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {job.travelRequirements && (
                      <div className="requirement-category">
                        <h5 className="dark:text-gray-200">Travel Requirements</h5>
                        <p className="dark:text-gray-300">{job.travelRequirements}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Benefits & Perks Section */}
                {((Array.isArray(job.benefits) && job.benefits.length > 0) || (Array.isArray(job.perks) && job.perks.length > 0)) && (
                  <div className="job-benefits ">
                    <h4 className="dark:text-white">Benefits & Perks</h4>
                    <div className="benefits-grid">
                      {Array.isArray(job.benefits) && job.benefits.length > 0 && (
                        <div className="benefits-category">
                          <h5 className="dark:text-gray-200">Benefits</h5>
                          <ul className="benefits-list dark:text-gray-300">
                            {job.benefits.map((benefit, index) => (
                              <li key={index} className="flex items-center">
                                <span className="icon-check text-green-500 mr-2">✓</span>
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {Array.isArray(job.perks) && job.perks.length > 0 && (
                        <div className="benefits-category">
                          <h5 className="dark:text-gray-200">Perks</h5>
                          <ul className="perks-list dark:text-gray-300">
                            {job.perks.map((perk, index) => (
                              <li key={index} className="flex items-center">
                                <span className="icon-star text-yellow-500 mr-2">★</span>
                                {perk}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Application Timeline Section */}
                <div className="application-timeline ">
                  <h4 className="dark:text-white">Application Information</h4>
                  <div className="timeline-grid">
                    <div className="timeline-item">
                      <h5 className="dark:text-gray-200">Positions Available</h5>
                      <p className="dark:text-gray-300">{job.positionsAvailable || 1} position(s)</p>
                    </div>

                    {job.applicationDeadline && (
                      <div className="timeline-item">
                        <h5 className="dark:text-gray-200">Application Deadline</h5>
                        <p className="dark:text-gray-300">{formatDate(job.applicationDeadline)}</p>
                      </div>
                    )}

                    {job.expectedStartDate && (
                      <div className="timeline-item">
                        <h5 className="dark:text-gray-200">Expected Start Date</h5>
                        <p className="dark:text-gray-300">{formatDate(job.expectedStartDate)}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="other-options">
                  <div className="job-link-share">
                    <h5 className="dark:text-white mb-3">Share this job</h5>
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={`${typeof window !== 'undefined' ? window.location.origin : ''}/jobs/${job.id}`}
                        readOnly
                        className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => {
                          const jobLink = `${window.location.origin}/jobs/${job.id}`;
                          navigator.clipboard.writeText(jobLink).then(() => {
                            // You could add a toast notification here
                            alert('Job link copied to clipboard!');
                          });
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Copy Link
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      Share this job with your network
                    </p>
                  </div>
                </div>
              </div>

              <div className="sidebar-column col-lg-4 col-md-12 col-sm-12">
                <aside className="sidebar ">
                  {/* Role-based content */}
                  {isEmployer ? (
                    <>
                      {/* Employer View - Job Management */}
                      <div className="sidebar-widget dark:bg-gray-700">
                        <div className="widget-content">
                          <h4 className="widget-title dark:text-white">Job Management</h4>
                          <div className="space-y-3">
                            <Link
                              href={`/employers-dashboard/manage-jobs/${job.id}/applications`}
                              className="block w-full px-4 py-2 bg-blue-600 text-white text-center rounded-md hover:bg-blue-700"
                            >
                              View Applications
                            </Link>
                            <Link
                              href={`/employers-dashboard/manage-jobs/${job.id}/edit`}
                              className="block w-full px-4 py-2 bg-gray-600 text-white text-center rounded-md hover:bg-gray-700"
                            >
                              Edit Job
                            </Link>
                            <button
                              onClick={() => {
                                if (confirm('Are you sure you want to delete this job?')) {
                                  // TODO: Implement delete functionality
                                  console.log('Delete job:', job.id);
                                }
                              }}
                              className="block w-full px-4 py-2 bg-red-600 text-white text-center rounded-md hover:bg-red-700"
                            >
                              Delete Job
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Job Performance Analytics for Employers */}
                      <EmployerJobAnalytics employerId={job.id} employer={{ name: job.employer.companyName }} />

                      {/* Market Intelligence for Employers */}
                      <EmployerMarketInsights employerId={job.employer.companyName} employer={{ name: job.employer.companyName }} />
                    </>
                  ) : isCandidate ? (
                    <>
                      {/* Candidate View - Application Options */}
                      {checkingApplication ? (
                        <div className="ls-widget">
                          <div className="widget-content">
                            <div className="flex items-center justify-center py-8">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                              <span className="ml-2 text-gray-600 dark:text-gray-400">Checking application status...</span>
                            </div>
                          </div>
                        </div>
                      ) : applicationStatus ? (
                        <div className="ls-widget">
                          <div >
                            <div className="application-status-card bg-green-50 dark:bg-gray-800 border border-green-200 dark:border-gray-700 rounded-lg p-6">
                              <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mr-4">
                                  <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                </div>
                                <div>
                                  <h3 className="text-lg font-semibold text-green-800 dark:text-white">
                                    Application Submitted
                                  </h3>
                                  <p className="text-sm text-green-600 dark:text-gray-300">
                                    Status: {applicationStatus.charAt(0).toUpperCase() + applicationStatus.slice(1)}
                                  </p>
                                </div>
                              </div>
                              <p className="text-green-700 dark:text-gray-300 mb-4">
                                You have successfully applied for this position. The employer will review your application and contact you if you're selected for the next steps.
                              </p>
                              <div className="flex space-x-3">
                                <Link
                                  href="/candidates-dashboard/applied-jobs"
                                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
                                >
                                  View All Applications
                                </Link>
                                <button
                                  onClick={() => window.location.reload()}
                                  className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                                >
                                  Refresh Status
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <ApplicationChoicePanel job={job} />
                      )}
                      <span className="p-4"></span>
                      <JobMatchAnalysis jobId={job.id} job={job} />

                      {/* Application Modal for Candidates */}
                      <div
                        className="modal fade"
                        id="applyJobModal"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                          <div className="apply-modal-content modal-content">
                            <div className="text-center">
                              <h3 className="title">Apply for this job</h3>
                              <button
                                type="button"
                                className="closed-modal"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                              ></button>
                            </div>
                            <ApplyJobModalContent jobId={job.id} />
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Public View - Basic Info */}
                      <div className="sidebar-widget dark:bg-gray-700">
                        <div className="widget-content">
                          <h4 className="widget-title dark:text-white">Job Information</h4>
                          <div className="space-y-2 text-sm dark:text-gray-300">
                            <p><strong>Trade:</strong> {job.trade}</p>
                            <p><strong>Industry:</strong> {job.industry}</p>
                            <p><strong>Location:</strong> {job.location}</p>
                            <p><strong>Salary:</strong> {formatSalary(job.salaryMin, job.salaryMax, job.payType)}</p>
                            <p><strong>Status:</strong> {job.status}</p>
                          </div>
                          <div className="mt-4">
                            <Link
                              href="/auth/signin"
                              className="block w-full px-4 py-2 bg-blue-600 text-white text-center rounded-md hover:bg-blue-700"
                            >
                              Sign In to Apply
                            </Link>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="sidebar-widget company-widget dark:bg-gray-800">
                    <div className="widget-content">
                      <div className="company-title">
                        <div className="company-logo">
                          {job.employer.companyLogo ? (
                            <img
                              src={job.employer.companyLogo}
                              alt={job.employer.companyName}
                              width={48}
                              height={48}
                              className="w-12 h-12 rounded-lg object-contain"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                              <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">
                                {job.employer.companyName.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        <h5 className="company-name dark:text-white">{job.employer.companyName}</h5>
                        <a href="#" className="profile-link dark:text-blue-400">
                          View company profile
                        </a>
                      </div>

                      <div className="company-info dark:text-gray-300">
                        {job.employer.industry && (
                          <p><strong>Industry:</strong> {job.employer.industry}</p>
                        )}
                        {job.employer.location && (
                          <p><strong>Location:</strong> {job.employer.location}</p>
                        )}
                        {job.employer.companySize && (
                          <p><strong>Company Size:</strong> {job.employer.companySize}</p>
                        )}
                        {job.employer.website && (
                          <p>
                            <strong>Website:</strong>
                            <a href={job.employer.website} target="_blank" rel="noopener noreferrer" className="dark:text-blue-400 hover:underline ml-1">
                              Visit Website
                            </a>
                          </p>
                        )}
                      </div>

                      {job.employer.description && (
                        <div className="company-description mt-4">
                          <h6 className="dark:text-gray-200 text-sm font-medium mb-2">About {job.employer.companyName}</h6>
                          <p className="dark:text-gray-300 text-sm leading-relaxed">
                            {job.employer.description.length > 150
                              ? `${job.employer.description.substring(0, 150)}...`
                              : job.employer.description}
                          </p>
                        </div>
                      )}

                      {/* Bookmark Button */}
                      <div className="bookmark-section mt-4 pt-4 border-t border-gray-200 ">
                        <button className="bookmark-btn w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors">
                          <i className="flaticon-bookmark"></i>
                          <span>Save Job</span>
                        </button>
                      </div>

                      {isEmployer && (
                        <div className="btn-box">
                          <Link
                            href="/employers-dashboard/company-profile"
                            className="theme-btn btn-style-three"
                          >
                            Manage Company Profile
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isEmployer && (
                    <div className="sidebar-widget contact-widget dark:bg-gray-800">
                      <h4 className="widget-title dark:text-white">Contact Us</h4>
                      <div className="widget-content">
                        <div className="default-form">
                          <Contact />
                        </div>
                      </div>
                    </div>
                  )}
                </aside>
                {/* End .sidebar */}
              </div>
              {/* End .sidebar-column */}
            </div>
            {/* End .row  */}

            <div className="related-jobs dark:bg-gray-900">
              <div className="title-box">
                <h3 className="dark:text-white">Related Jobs</h3>
                <div className="text dark:text-gray-300">2020 jobs live - 293 added today.</div>
              </div>

              <div className="row">
                <RelatedJobs2 />
              </div>
            </div>
          </div>
          {/* End auto-container */}
        </div>
        {/* <!-- job-detail-outer--> */}
      </section>
      {/* <!-- End Job Detail Section --> */}
    </>
  );
};

export default index;
