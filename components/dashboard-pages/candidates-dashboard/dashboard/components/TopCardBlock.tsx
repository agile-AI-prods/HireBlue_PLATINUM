"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface DashboardStats {
  profile: {
    firstName: string;
    lastName: string;
    profileCompletion: number;
    profileCompletionStatus: string;
    missingFields?: string[];
    overallFitScore?: number;
    licenseType?: string;
  };
  appliedJobs: number;
  jobAlerts: number;
  messages: number;
  shortlistedJobs: number;
  matchingJobs: number;
  avgMatchScore: number;
}

const TopCardBlock = () => {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats>({
    profile: {
      firstName: '',
      lastName: '',
      profileCompletion: 0,
      profileCompletionStatus: 'incomplete',
      overallFitScore: 0,
      licenseType: ''
    },
    appliedJobs: 0,
    jobAlerts: 0,
    messages: 0,
    shortlistedJobs: 0,
    matchingJobs: 0,
    avgMatchScore: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetchDashboardStats();
    }
  }, [session?.user?.id]);

  const fetchDashboardStats = async () => {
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
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const cardContent = [
    {
      id: 1,
      icon: "flaticon-briefcase",
      countNumber: loading ? "..." : (stats.appliedJobs || 0).toString(),
      metaName: "Applied Jobs",
      uiClass: "ui-blue",
      link: "/candidates-dashboard/applied-jobs"
    },
    {
      id: 2,
      icon: "la-search",
      countNumber: loading ? "..." : (stats.matchingJobs || 0).toString(),
      metaName: "Matching Jobs",
      uiClass: "ui-green",
      link: "/jobs"
    },
    {
      id: 3,
      icon: "la-chart-line",
      countNumber: loading ? "..." : `${stats.avgMatchScore || 0}%`,
      metaName: "Avg Match Score",
      uiClass: "ui-purple",
      link: "/candidates-dashboard/assessment/results"
    },
    {
      id: 4,
      icon: "la-trophy",
      countNumber: loading ? "..." : `${(stats.profile?.overallFitScore || 0)}%`,
      metaName: "Fit Score",
      uiClass: "ui-orange",
      link: "/candidates-dashboard/my-profile"
    },
  ];

  const getCompletionUIClass = () => {
    const completion = stats.profile?.profileCompletion || 0;
    if (completion >= 100) return 'ui-green';
    if (completion >= 45) return 'ui-orange';
    return 'ui-red';
  };

  const getCompletionStatusLabel = () => {
    const status = stats.profile?.profileCompletionStatus;
    if (status === 'basic') return 'Basic Profile';
    if (status === 'application_ready') return 'Application Ready';
    return 'Incomplete';
  };

  return (
    <>
      {/* Profile Completion Status Card */}
      <div className="ui-block col-xl-3 col-lg-6 col-md-6 col-sm-12">
        <Link href="/candidates-dashboard/onboarding" className="text-decoration-none text-inherit">
          <div className={`ui-item ${getCompletionUIClass()} dark:bg-gray-800 dark:text-white cursor-pointer`}>
            <div className="left">
              <i className="icon la la-user-check"></i>
            </div>
            <div className="right">
              <h4 className="dark:text-white">
                {loading ? "..." : `${stats.profile?.profileCompletion || 0}%`}
              </h4>
              <p className="dark:text-white">{loading ? "Loading..." : getCompletionStatusLabel()}</p>
              {!loading && (stats.profile?.profileCompletionStatus !== 'application_ready') && (
                <small className="text-black dark:text-secondary-300 ">
                  Click to complete
                  {stats.profile?.missingFields && stats.profile.missingFields.length > 0 && (
                    <span className="d-block" style={{ fontSize: '10px', marginTop: '2px' }}>
                      Missing: {stats.profile.missingFields.slice(0, 2).join(', ')}
                      {stats.profile.missingFields.length > 2 && ` +${stats.profile.missingFields.length - 2} more`}
                    </span>
                  )}
                </small>
              )}
            </div>
          </div>
        </Link>
      </div>

      {cardContent.map((item) => (
        <div
          className="ui-block col-xl-3 col-lg-6 col-md-6 col-sm-12"
          key={item.id}
        >
          {item.link !== "#" ? (
            <Link href={item.link} className="text-decoration-none text-inherit">
              <div className={`ui-item ${item.uiClass} dark:bg-gray-800 dark:text-white cursor-pointer`}>
                <div className="left">
                  <i className={`icon la ${item.icon}`}></i>
                </div>
                <div className="right">
                  <h4 className="dark:text-white">{item.countNumber}</h4>
                  <p className="dark:text-white">{item.metaName}</p>
                </div>
              </div>
            </Link>
          ) : (
            <div className={`ui-item ${item.uiClass} dark:bg-gray-800 dark:text-white`}>
              <div className="left">
                <i className={`icon la ${item.icon}`}></i>
              </div>
              <div className="right">
                <h4 className="dark:text-white">{item.countNumber}</h4>
                <p className="dark:text-white">{item.metaName}</p>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Smart Job Recommendations */}
      {stats.profile.profileCompletionStatus === 'application_ready' && (
        <div className="ui-block col-xl-12 col-lg-12 col-md-12 col-sm-12 mt-3">
          <div className="smart-recommendations-panel">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="dark:text-white">🎯 Smart Job Recommendations</h5>
                <p className="text-muted mb-0">
                  {stats.matchingJobs > 0
                    ? `We found ${stats.matchingJobs} jobs matching your ${stats.profile.licenseType} profile`
                    : "Complete your profile assessment to get personalized job matches"
                  }
                </p>
              </div>
              <div className="d-flex gap-2">
                <Link href="/jobs" className="theme-btn btn-style-one">
                  View Matches
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TopCardBlock;
