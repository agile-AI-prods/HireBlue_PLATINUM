"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import MobileMenu from "../../../header/MobileMenu";
import LoginPopup from "../../../common/form/login/LoginPopup";
import DashboardCandidatesSidebar from "../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../BreadCrumb";
import TopCardBlock from "./components/TopCardBlock";
import ProfileChart from "./components/ProfileChart";
import Notification from "./components/Notification";
import CopyrightFooter from "../../CopyrightFooter";
import JobApplied from "./components/JobApplied";
import MenuToggler from "../../MenuToggler";
import AssessmentBanner from "./components/AssessmentBanner";
import SmartJobRecommendations from "@/components/candidates-dashboard/SmartJobRecommendations";

const Index = () => {
  const { data: session } = useSession();

  // Get candidate name from session (first name or full name)
  const candidateName = session?.user?.name?.split(' ')[0] || session?.user?.email?.split('@')[0] || "User";
  return (
    <div className=" dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* <!-- Header Span for hight --> */}
      <DashboardCandidatesSidebar />
      {/* <!-- End Candidates Sidebar Menu --> */}

      {/* <!-- Dashboard --> */}
      <section className="user-dashboard">
        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
          <BreadCrumb title={`Hi, ${candidateName}!`} />
          {/* breadCrumb */}

          <MenuToggler />
          {/* Collapsible sidebar button */}

          <div className="row">
            <div className="col-lg-12">
              <AssessmentBanner />
            </div>
          </div>
          {/* End .row assessment banner */}

          <div className="row">
            <TopCardBlock />
          </div>
          {/* End .row top card block */}

          {/* Smart Job Recommendations */}
          <div className="row mb-4">
            <div className="col-lg-12">
              <SmartJobRecommendations />
            </div>
          </div>
          {/* End smart recommendations */}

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
                  <h4 className="dark:text-white">Jobs Applied Recently</h4>
                </div>
                <div className="widget-content">
                  <div className="row">
                    {/* <!-- Candidate block three --> */}

                    <JobApplied />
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

      {/* <CopyrightFooter /> */}
      {/* <!-- End Copyright --> */}
    </div>
    // End page-wrapper
  );
};

export default Index;
