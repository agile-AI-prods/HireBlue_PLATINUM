"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import DashboardEmployerSidebar from "../../../header/DashboardEmployerSidebar";
import BreadCrumb from "../../BreadCrumb";
import TopCardBlock from "./components/TopCardBlock";
import ProfileChart from "./components/ProfileChart";
import Notification from "./components/Notification";
import Applicants from "./components/Applicants";
import MenuToggler from "../../MenuToggler";

const Index = () => {
  const { data: session } = useSession();
  const [companyName, setCompanyName] = useState("Your Company");
  const [cultureAssessmentCompleted, setCultureAssessmentCompleted] = useState(true);
  const [pendingIntroductions, setPendingIntroductions] = useState(0);

  useEffect(() => {
    if (session?.user?.id) {
      fetchEmployerData();
      checkCultureAssessment();
      fetchPendingIntroductions();
    }
  }, [session?.user?.id]);

  const fetchEmployerData = async () => {
    try {
      const response = await fetch('/api/employers', {
        credentials: 'include'
      });
      if (response.ok) {
        const result = await response.json();
        if (result.data?.companyName) {
          setCompanyName(result.data.companyName);
        }
        if (result.data?.cultureAssessmentCompleted !== undefined) {
          setCultureAssessmentCompleted(result.data.cultureAssessmentCompleted);
        }
      }
    } catch (error) {
      console.error('Error fetching employer data:', error);
    }
  };

  const checkCultureAssessment = async () => {
    try {
      const response = await fetch('/api/employers/culture-assessment');
      if (response.ok) {
        const result = await response.json();
        setCultureAssessmentCompleted(result.completed || false);
      }
    } catch (error) {
      console.error('Error checking culture assessment:', error);
    }
  };

  const fetchPendingIntroductions = async () => {
    try {
      const response = await fetch('/api/employers/introductions?status=pending&limit=1');
      if (response.ok) {
        const result = await response.json();
        setPendingIntroductions(result.data.summary.pending || 0);
      }
    } catch (error) {
      console.error('Error fetching pending introductions:', error);
    }
  };

  return (
    <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* <!-- Header Span for hight --> */}

      <DashboardEmployerSidebar />
      {/* <!-- End User Sidebar Menu --> */}

      {/* <!-- Dashboard --> */}
      <section className="user-dashboard">
        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
          <BreadCrumb title={`${companyName} Dashboard`} />
          {/* breadCrumb */}

          <MenuToggler />
          {/* Collapsible sidebar button */}

          {/* Culture Assessment Banner */}
          {!cultureAssessmentCompleted ? (
            <div className="row mb-4">
              <div className="col-lg-12">
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-6 border-2 border-purple-300 dark:border-purple-700 shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className="text-5xl">📊</div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        Complete Your Company Culture Assessment
                      </h3>
                      <p className="text-gray-700 dark:text-gray-300 mb-4">
                        Help us find candidates who will thrive in your company culture.
                        This 5-minute assessment improves match accuracy by <strong>45%</strong>.
                      </p>
                      <Link
                        href="/employers-dashboard/culture-assessment"
                        className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold transition-colors"
                      >
                        Start Assessment (5 mins) →
                      </Link>
                    </div>
                    <button
                      onClick={() => setCultureAssessmentCompleted(true)}
                      className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                      aria-label="Dismiss"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="row mb-4">
              <div className="col-lg-12">
                <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-4 border border-green-300 dark:border-green-700">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">✅</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                        Culture Assessment Complete
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Your company culture profile is helping us find better matches.
                      </p>
                    </div>
                    <Link
                      href="/employers-dashboard/culture-assessment/results"
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors"
                    >
                      View Results
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pending Introductions Banner */}
          {pendingIntroductions > 0 && (
            <div className="row mb-4">
              <div className="col-lg-12">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 border border-blue-300 dark:border-blue-700">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🤝</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                        New Candidate Introductions
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        You have {pendingIntroductions} pending candidate introduction{pendingIntroductions !== 1 ? 's' : ''} from recruiters waiting for your review.
                      </p>
                    </div>
                    <Link
                      href="/employers-dashboard/recruiter-introductions?status=pending"
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors"
                    >
                      Review {pendingIntroductions} Introduction{pendingIntroductions !== 1 ? 's' : ''}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="row">
            <TopCardBlock />
          </div>
          {/* End .row top card block */}

          <div className="row">
            <div className="col-xl-7 col-lg-12">
              {/* <!-- Graph widget --> */}
              <div className="graph-widget ls-widget dark:bg-gray-800 dark:text-white">
                <ProfileChart />
              </div>
              {/* End profile chart */}
            </div>
            {/* End .col */}

            <div className="col-xl-5 col-lg-12">
              {/* <!-- Notification Widget --> */}
              <div className="notification-widget ls-widget dark:bg-gray-800 dark:text-white">
                <div className="widget-title">
                  <h4 className="dark:text-white">Notifications</h4>
                </div>
                <div className="widget-content">
                  <Notification />
                </div>
              </div>
            </div>
            {/* End .col */}

            <div className="col-lg-12">
              {/* <!-- applicants Widget --> */}
              <div className="applicants-widget ls-widget dark:bg-gray-800 dark:text-white">
                <div className="widget-title">
                  <h4 className="dark:text-white">Recent Applicants</h4>
                </div>
                <div className="widget-content">
                  <div className="row dark:bg-gray-800 dark:text-white">
                    {/* <!-- Candidate block three --> */}

                    <Applicants />
                  </div>
                </div>
              </div>
            </div>
            {/* End .col */}
          </div>
          {/* End .row profile and notificatins */}
        </div>
        {/* End dashboard-outer */}
      </section>
      {/* <!-- End Dashboard --> */}
    </div>
    // End page-wrapper
  );
};

export default Index;
