"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import MobileMenu from "../../../header/MobileMenu";
import LoginPopup from "../../../common/form/login/LoginPopup";
import DashboardCandidatesSidebar from "../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../BreadCrumb";
import MyProfile from "./components/my-profile";
import CopyrightFooter from "../../CopyrightFooter";
import MenuToggler from "../../MenuToggler";

const index = () => {
  const { data: session } = useSession();

  // Get candidate name from session (first name or full name)
  const candidateName = session?.user?.name?.split(' ')[0] || session?.user?.email?.split('@')[0] || "User";
  return (
    <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">

      <DashboardCandidatesSidebar />
      {/* <!-- End Candidates Sidebar Menu --> */}

      {/* <!-- Dashboard --> */}
      <section className="user-dashboard">
        <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
          <BreadCrumb title={`${candidateName}'s Profile`} />
          {/* breadCrumb */}

          <MenuToggler />
          {/* Collapsible sidebar button */}

          <div className="row">
            <div className="col-lg-12">
              <div className="ls-widget dark:bg-gray-800 dark:text-white">
                <div className="tabs-box">
                  <div className="widget-title">
                    <h4 className="dark:text-white">Complete Profile</h4>
                    <p className="text-muted dark:text-gray-400 small mb-0">Manage all your profile information in one place</p>
                  </div>
                  <MyProfile />
                </div>
              </div>
              {/* <!-- Ls widget --> */}
            </div>
          </div>
          {/* End .row */}
        </div>
        {/* End dashboard-outer */}
      </section>
    </div>
    // End page-wrapper
  );
};

export default index;
