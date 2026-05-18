"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ProfileStats {
  profile: {
    profileCompletion: number;
    profileCompletionStatus: string;
  };
  completionBreakdown: {
    basicInfo: boolean;
    license: boolean;
    education: boolean;
    experience: boolean;
    skills: boolean;
    documents: boolean;
  };
  detailedBreakdown: {
    basicInfo: {
      weight: number;
      completed: boolean;
      score: number;
      contribution: number;
      fields: Record<string, boolean>;
    };
    license: {
      weight: number;
      completed: boolean;
      score: number;
      contribution: number;
      fields: Record<string, boolean>;
    };
    experience: {
      weight: number;
      completed: boolean;
      score: number;
      contribution: number;
      fields: Record<string, boolean>;
    };
    salary: {
      weight: number;
      completed: boolean;
      score: number;
      contribution: number;
      fields: Record<string, boolean>;
    };
    professional: {
      weight: number;
      completed: boolean;
      score: number;
      contribution: number;
      fields: Record<string, boolean>;
    };
  };
  skillsCount: number;
  educationCount: number;
  experienceCount: number;
  documentsCount: number;
}

const ProfileChart = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Function to handle section clicks
  const handleSectionClick = (sectionKey: string) => {
    const sectionRoutes: Record<string, string> = {
      basicInfo: '/candidates-dashboard/my-profile',
      license: '/candidates-dashboard/my-profile',
      experience: '/candidates-dashboard/my-profile#experience',
      salary: '/candidates-dashboard/my-profile',
      professional: '/candidates-dashboard/my-profile',
      education: '/candidates-dashboard/my-profile',
      skills: '/candidates-dashboard/my-profile#skills',
      documents: '/candidates-dashboard/my-profile'
    };

    const route = sectionRoutes[sectionKey];
    if (route) {
      router.push(route);
    }
  };

  useEffect(() => {
    if (session?.user?.id) {
      fetchStats();
    }
  }, [session?.user?.id]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/candidates/dashboard-stats', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching profile stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCompletionColor = (completed: boolean) => {
    return completed ? 'bg-success' : 'bg-light';
  };

  const getCompletionIcon = (completed: boolean) => {
    return completed ? 'la-check-circle text-success' : 'la-circle text-muted';
  };

  if (loading) {
    return (
      <div className="tabs-box dark:text-white">
        <div className="widget-title">
          <h4 className="dark:text-white">Profile Completion</h4>
        </div>
        <div className="widget-content text-center py-4">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading profile stats...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="tabs-box dark:text-white">
        <div className="widget-title">
          <h4 className="dark:text-white">Profile Completion</h4>
        </div>
        <div className="widget-content text-center py-4">
          <p className="text-muted">Unable to load profile data</p>
        </div>
      </div>
    );
  }

  const sections = [
    {
      key: 'basicInfo',
      label: 'Basic Information',
      completed: stats.completionBreakdown.basicInfo,
      weight: stats.detailedBreakdown?.basicInfo?.weight || 30,
      score: stats.detailedBreakdown?.basicInfo?.score || 0,
      contribution: stats.detailedBreakdown?.basicInfo?.contribution || 0,
      fields: stats.detailedBreakdown?.basicInfo?.fields || {}
    },
    {
      key: 'license',
      label: 'License Information',
      completed: stats.completionBreakdown.license,
      weight: stats.detailedBreakdown?.license?.weight || 25,
      score: stats.detailedBreakdown?.license?.score || 0,
      contribution: stats.detailedBreakdown?.license?.contribution || 0,
      fields: stats.detailedBreakdown?.license?.fields || {}
    },
    {
      key: 'experience',
      label: 'Experience Level & Years',
      completed: stats.completionBreakdown.experience,
      weight: stats.detailedBreakdown?.experience?.weight || 20,
      score: stats.detailedBreakdown?.experience?.score || 0,
      contribution: stats.detailedBreakdown?.experience?.contribution || 0,
      fields: stats.detailedBreakdown?.experience?.fields || {},
      description: 'Your experience level (fresh/junior/senior) and years of experience'
    },
    {
      key: 'salary',
      label: 'Salary & Availability',
      completed: stats.detailedBreakdown?.salary?.completed || false,
      weight: stats.detailedBreakdown?.salary?.weight || 15,
      score: stats.detailedBreakdown?.salary?.score || 0,
      contribution: stats.detailedBreakdown?.salary?.contribution || 0,
      fields: stats.detailedBreakdown?.salary?.fields || {}
    },
    {
      key: 'professional',
      label: 'Professional Profile',
      completed: stats.detailedBreakdown?.professional?.completed || false,
      weight: stats.detailedBreakdown?.professional?.weight || 10,
      score: stats.detailedBreakdown?.professional?.score || 0,
      contribution: stats.detailedBreakdown?.professional?.contribution || 0,
      fields: stats.detailedBreakdown?.professional?.fields || {},
      description: 'Professional summary, availability start date, and readiness tier'
    },
    {
      key: 'education',
      label: `Education (${stats.educationCount})`,
      completed: stats.completionBreakdown.education,
      weight: 0, // Supplementary - helps with job matching
      score: stats.completionBreakdown.education ? 100 : 0,
      contribution: 0,
      fields: {},
      isSupplementary: true
    },
    {
      key: 'skills',
      label: `Skills List (${stats.skillsCount})`,
      completed: stats.completionBreakdown.skills,
      weight: 0, // Supplementary - helps with job matching
      score: stats.completionBreakdown.skills ? 100 : 0,
      contribution: 0,
      fields: {},
      isSupplementary: true,
      description: 'Specific skills you can perform (separate from experience level)'
    },
    {
      key: 'documents',
      label: `Documents (${stats.documentsCount})`,
      completed: stats.completionBreakdown.documents,
      weight: 0, // Supplementary - required for applications
      score: stats.completionBreakdown.documents ? 100 : 0,
      contribution: 0,
      fields: {},
      isSupplementary: true
    }
  ];

  const completedSections = sections.filter(s => s.completed).length;
  const completionPercentage = Math.round((completedSections / sections.length) * 100);

  return (
    <div className="tabs-box dark:text-white">
      <div className="widget-title">
        <h4 className="dark:text-white">Profile Completion</h4>
        <div className="text-muted">
          {stats.profile.profileCompletion}% Complete
        </div>
      </div>

      <div className="widget-content dark:text-white">
        {/* Overall Progress Bar */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="fw-bold">Overall Progress</span>
            <span className="badge bg-primary">{stats.profile.profileCompletion}%</span>
          </div>
          <div className="progress" style={{ height: '10px' }}>
            <div
              className="progress-bar bg-primary"
              role="progressbar"
              style={{ width: `${stats.profile.profileCompletion}%` }}
            ></div>
          </div>
          <small className="text-muted mt-1">
            Status: {stats.profile.profileCompletionStatus === 'basic' ? 'Basic Profile' :
              stats.profile.profileCompletionStatus === 'application_ready' ? 'Application Ready' : 'Incomplete'}
          </small>
        </div>

        {/* Section Breakdown with Scores */}
        <div className="profile-sections">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0">Profile Section Breakdown</h6>
            <small className="text-muted">
              <i className="la la-mouse-pointer me-1"></i>
              Click any section to edit
            </small>
          </div>
          {sections.map((section) => (
            <div
              key={section.key}
              className="mb-3 profile-section-card cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded p-2"
              onClick={() => handleSectionClick(section.key)}
              style={{ cursor: 'pointer' }}
            >
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="d-flex align-items-center">
                  <i className={`la ${getCompletionIcon(section.completed)} me-2`}></i>
                  <span className="fw-medium">{section.label}</span>
                  {section.weight > 0 && (
                    <span className="badge bg-secondary ms-2 small">{section.weight}% weight</span>
                  )}
                  {section.isSupplementary && (
                    <span className="badge bg-info ms-2 small">Supplementary</span>
                  )}
                </div>
                <div className="text-end d-flex align-items-center">
                  <span className={`badge ${section.completed ? 'bg-success' : 'bg-warning'} me-2`}>
                    {section.score}%
                  </span>
                  {section.weight > 0 && (
                    <div className="small text-muted me-2">
                      +{section.contribution} pts
                    </div>
                  )}
                  <i className="la la-edit text-primary" title="Click to edit"></i>
                </div>
              </div>

              {/* Progress bar for each section */}
              <div className="progress mb-2" style={{ height: '6px' }}>
                <div
                  className={`progress-bar ${section.completed ? 'bg-success' : 'bg-warning'}`}
                  style={{ width: `${section.score}%` }}
                ></div>
              </div>

              {/* Show missing fields for incomplete sections */}
              {!section.completed && section.weight > 0 && Object.keys(section.fields).length > 0 && (
                <div className="small text-muted">
                  Missing: {Object.entries(section.fields)
                    .filter(([, completed]) => !completed)
                    .map(([field]) => field.replace(/([A-Z])/g, ' $1').toLowerCase())
                    .join(', ')}
                </div>
              )}

              {/* Show description for sections that have one */}
              {section.description && (
                <div className="small text-info mt-1">
                  <i className="la la-info-circle me-1"></i>
                  {section.description}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Score Calculation Explanation */}
        <div className="mt-4 p-3 bg-light rounded dark:bg-gray-700">
          <h6 className="text-primary mb-2">
            <i className="la la-calculator me-2"></i>
            How Your Score is Calculated
          </h6>
          <div className="small">
            <div className="mb-2">
              <strong>Your {stats.profile.profileCompletion}% comes from these weighted sections:</strong>
            </div>
            {sections.filter(s => s.weight > 0).map((section) => (
              <div key={section.key} className="d-flex justify-content-between mb-1">
                <span>{section.label}: {section.score}% × {section.weight}%</span>
                <span className="fw-bold">= {section.contribution} points</span>
              </div>
            ))}
            <hr className="my-2" />
            <div className="d-flex justify-content-between fw-bold">
              <span>Total Score:</span>
              <span>{stats.profile.profileCompletion}%</span>
            </div>
            <div className="mt-3 p-2 bg-info bg-opacity-10 rounded">
              <small className="text-info">
                <i className="la la-info-circle me-1"></i>
                <strong>Understanding the Different Sections:</strong><br />
                • <strong>Experience Level & Years:</strong> Your overall experience level (fresh/junior/senior) and total years working<br />
                • <strong>Skills List:</strong> Specific technical skills you can perform (e.g., "Welding", "Electrical", "Plumbing")<br />
                • <strong>Professional Profile:</strong> Your professional summary, when you can start work, and job readiness tier<br />
                • <strong>Education & Documents:</strong> Used for job matching and applications, but not part of core profile completion
              </small>
            </div>
          </div>
        </div>

        {/* Action Items */}
        {stats.profile.profileCompletion < 100 && (
          <div className="mt-4 p-3 bg-light rounded dark:bg-gray-700">
            <h6 className="text-primary mb-2">
              <i className="la la-lightbulb me-2"></i>
              Quick Actions
            </h6>
            <div className="row">
              <div className="col-md-6">
                <ul className="list-unstyled mb-0 small">
                  {!stats.completionBreakdown.license && (
                    <li className="mb-2">
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleSectionClick('license')}
                      >
                        <i className="la la-certificate me-1"></i>
                        Add License Info
                      </button>
                    </li>
                  )}
                  {!stats.completionBreakdown.experience && (
                    <li className="mb-2">
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleSectionClick('experience')}
                      >
                        <i className="la la-briefcase me-1"></i>
                        Add Experience
                      </button>
                    </li>
                  )}
                </ul>
              </div>
              <div className="col-md-6">
                <ul className="list-unstyled mb-0 small">
                  {!stats.completionBreakdown.skills && (
                    <li className="mb-2">
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleSectionClick('skills')}
                      >
                        <i className="la la-tools me-1"></i>
                        Add Skills
                      </button>
                    </li>
                  )}
                  {!stats.completionBreakdown.documents && (
                    <li className="mb-2">
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleSectionClick('documents')}
                      >
                        <i className="la la-upload me-1"></i>
                        Upload Resume
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Completion Achievement */}
        {stats.profile.profileCompletion >= 100 && (
          <div className="mt-4 p-3 bg-success bg-opacity-10 rounded border border-success">
            <div className="text-center">
              <i className="la la-trophy fs-1 text-success mb-2"></i>
              <h6 className="text-success">Profile Complete!</h6>
              <small className="text-success">
                Your profile is ready for job applications and employer searches.
              </small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileChart;
