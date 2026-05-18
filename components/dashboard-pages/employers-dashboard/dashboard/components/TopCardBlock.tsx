"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface EmployerStats {
  profileCompletion: number;
  onboardingComplete: boolean;
  msaStatus: string;
  postedJobs: number;
  applications: number;
  messages: number;
  shortlist: number;
  matchingCandidates: number;
  avgMatchScore: number;
}

const TopCardBlock = () => {
  const { data: session } = useSession();
  const [stats, setStats] = useState<EmployerStats>({
    profileCompletion: 0,
    onboardingComplete: false,
    msaStatus: 'pending',
    postedJobs: 0,
    applications: 0,
    messages: 0,
    shortlist: 0,
    matchingCandidates: 0,
    avgMatchScore: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetchEmployerStats();
    }
  }, [session?.user?.id]);

  const fetchEmployerStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/employers', {
        credentials: 'include'
      });
      if (response.ok) {
        const result = await response.json();
        const employer = result.data;
        if (employer) {
          setStats({
            profileCompletion: employer.profileCompletion || 0,
            onboardingComplete: employer.onboardingComplete || false,
            msaStatus: employer.msaStatus || 'pending',
            postedJobs: 0, // TODO: Count from jobs table
            applications: 0, // TODO: Count from applications
            messages: 0, // TODO: Count from messages
            shortlist: 0, // TODO: Count from shortlisted candidates
            matchingCandidates: 0, // TODO: Count available candidates for employer
            avgMatchScore: 0 // TODO: Calculate average match score for employer
          });

          // Fetch additional matching statistics
          fetchMatchingStats(employer.id);
        }
      }
    } catch (error) {
      console.error('Error fetching employer stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatchingStats = async (employerId: string) => {
    try {
      const response = await fetch(`/api/market/insights?employerId=${employerId}&industry=General&location=All`);

      // Alternative approach using POST if needed
      // const response = await fetch(`/api/market/insights`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     employerId: employerId,
      //     trade: 'All',
      //     industry: 'General',
      //     location: 'All'
      //   })
      // });

      if (response.ok) {
        const insights = await response.json();
        setStats(prev => ({
          ...prev,
          matchingCandidates: insights.candidatePoolSize || 0,
          avgMatchScore: insights.marketData?.avgMatchScore || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching matching stats:', error);
    }
  };

  const getOnboardingStatusClass = () => {
    if (stats.onboardingComplete) return 'ui-green';
    if (stats.profileCompletion >= 50) return 'ui-yellow';
    return 'ui-red';
  };

  const getOnboardingStatusLabel = () => {
    if (stats.onboardingComplete) return 'Complete';
    if (stats.profileCompletion >= 50) return 'In Progress';
    return 'Not Started';
  };

  const getMSAStatusClass = () => {
    if (stats.msaStatus === 'signed') return 'ui-green';
    if (stats.msaStatus === 'sent') return 'ui-yellow';
    return 'ui-red';
  };

  const getMSAStatusLabel = () => {
    switch (stats.msaStatus) {
      case 'signed': return 'Active';
      case 'sent': return 'Pending';
      default: return 'Required';
    }
  };

  const cardContent = [
    {
      id: 1,
      icon: "flaticon-briefcase",
      countNumber: loading ? "..." : (stats.postedJobs || 0).toString(),
      metaName: "Posted Jobs",
      uiClass: "ui-blue",
      link: "/employers-dashboard/manage-jobs"
    },
    {
      id: 2,
      icon: "la-users",
      countNumber: loading ? "..." : (stats.matchingCandidates || 0).toString(),
      metaName: "Available Candidates",
      uiClass: "ui-green",
      link: "/candidates"
    },
    {
      id: 3,
      icon: "la-chart-line",
      countNumber: loading ? "..." : `${stats.avgMatchScore || 0}%`,
      metaName: "Avg Match Score",
      uiClass: "ui-purple",
      link: "#"
    },
    {
      id: 4,
      icon: "la-file-invoice",
      countNumber: loading ? "..." : (stats.applications || 0).toString(),
      metaName: "Applications",
      uiClass: "ui-red",
      link: "/employers-dashboard/applicants"
    },
  ];

  return (
    <>
      {/* Onboarding Status Card */}
      <div className="ui-block col-xl-3 col-lg-6 col-md-6 col-sm-12">
        <Link
          href={stats.onboardingComplete ? "/employers-dashboard/company-profile" : "/employers-dashboard/onboarding"}
          className="text-decoration-none text-inherit"
        >
          <div className={`ui-item ${getOnboardingStatusClass()} dark:bg-gray-800 dark:text-white cursor-pointer`}>
            <div className="left">
              <i className="icon la la-check-circle"></i>
            </div>
            <div className="right">
              <h4 className="dark:text-white">
                {loading ? "..." : `${stats.profileCompletion || 0}%`}
              </h4>
              <p className="dark:text-white">
                {loading ? "Loading..." : getOnboardingStatusLabel()}
              </p>
              {!loading && !stats.onboardingComplete && (
                <small className="text-white-50">Click to complete</small>
              )}
              {!loading && stats.onboardingComplete && (
                <small className="text-white-50">Click to view profile</small>
              )}
            </div>
          </div>
        </Link>
      </div>

      {/* MSA Status Card */}
      <div className="ui-block col-xl-3 col-lg-6 col-md-6 col-sm-12">
        <Link
          href={stats.msaStatus === 'signed' ? '#' : '/employers-dashboard/onboarding'}
          className={`text-decoration-none text-inherit ${stats.msaStatus === 'signed' ? 'cursor-default' : 'cursor-pointer'}`}
        >
          <div className={`ui-item ${getMSAStatusClass()} dark:bg-gray-800 dark:text-white`}>
            <div className="left">
              <i className="icon la la-file-contract"></i>
            </div>
            <div className="right">
              <h4 className="dark:text-white">MSA</h4>
              <p className="dark:text-white">
                {loading ? "Loading..." : getMSAStatusLabel()}
              </p>
              {!loading && stats.msaStatus !== 'signed' && (
                <small className="text-white-50">Required to hire</small>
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

      {/* Welcome Message & Quick Actions */}
      {stats.onboardingComplete && (
        <div className="ui-block col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="quick-actions-panel bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 p-4 rounded-lg border border-blue-200 dark:border-slate-600 shadow-sm dark:shadow-slate-900/20">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="text-blue-900 dark:text-slate-100 mb-1 font-semibold">
                  🎉 Welcome to HireBlue! Your profile is ready.
                </h5>
                <p className="text-blue-700 dark:text-slate-300 mb-0">
                  Post your first job with our Smart Wizard - get market insights and find top candidates
                </p>
              </div>
              <div className="d-flex gap-2">
                <Link href="/employers-dashboard/post-job/wizard" className="theme-btn btn-style-one dark:bg-blue-600 dark:hover:bg-blue-700 dark:border-blue-600">
                  🚀 Smart Job Wizard
                </Link>
                <Link href="/employers-dashboard/post-jobs" className="theme-btn btn-style-three dark:bg-slate-600 dark:hover:bg-slate-700 dark:border-slate-600 dark:text-slate-100">
                  Quick Post
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Completion Prompt */}
      {!stats.onboardingComplete && stats.profileCompletion < 100 && (
        <div className="ui-block col-xl-12 col-lg-12 col-md-12 col-sm-12">
          <div className="profile-completion-prompt bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="dark:text-white text-yellow-900 dark:text-yellow-100 mb-1">
                  ⚡ Complete your profile setup
                </h5>
                <p className="text-yellow-700 dark:text-yellow-300 mb-0">
                  Quick 3-step setup to start posting jobs and receiving candidate introductions
                </p>
                <div className="mt-2">
                  <div className="w-full bg-yellow-200 dark:bg-yellow-800 rounded-full h-2">
                    <div
                      className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${stats.profileCompletion || 0}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                    {stats.profileCompletion || 0}% complete
                  </span>
                </div>
              </div>
              <div className="d-flex gap-2">
                <Link href="/employers-dashboard/onboarding" className="theme-btn btn-style-one">
                  Complete Setup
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
