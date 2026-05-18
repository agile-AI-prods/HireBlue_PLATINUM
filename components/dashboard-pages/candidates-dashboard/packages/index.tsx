import MobileMenu from "../../../header/MobileMenu";
import LoginPopup from "../../../common/form/login/LoginPopup";
import DashboardCandidatesSidebar from "../../../header/DashboardCandidatesSidebar";
import BreadCrumb from "../../BreadCrumb";
import CopyrightFooter from "../../CopyrightFooter";
import PackageDataTable from "./components/PackageDataTable";
import MenuToggler from "../../MenuToggler";

const index = () => {
  return (
    <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* <!-- Header Span for hight --> */}
      <DashboardCandidatesSidebar />
      {/* <!-- End Candidates Sidebar Menu --> */}

      {/* <!-- Dashboard --> */}
      <section className="user-dashboard">
        <div className="dashboard-outer">
          <BreadCrumb title="Packages!" />
          {/* breadCrumb */}

          <MenuToggler />
          {/* Collapsible sidebar button */}

          <div className="row">
            <div className="col-lg-12">
              <div className="ls-widget dark:bg-[var(--card-bg)] dark:text-white">
                <div className="tabs-box">
                  <div className="widget-title">
                    <h4 className="dark:text-white">My Packages</h4>
                  </div>
                  {/* End widget-title */}

                  <div className="widget-content">
                    <div className="table-outer">
                      <PackageDataTable />
                    </div>
                  </div>
                  {/* End widget-content */}
                </div>
              </div>
              {/* <!-- Ls widget --> */}
            </div>
          </div>
          {/* End .row */}
        </div>
        {/* End dashboard-outer */}
      </section>
      {/* <!-- End Dashboard --> */}

      <CopyrightFooter />
      {/* <!-- End Copyright --> */}
    </div>
    // End page-wrapper
  );
};

export default index;
