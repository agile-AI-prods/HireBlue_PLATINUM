import MobileMenu from "../../../header/MobileMenu";
import LoginPopup from "../../../common/form/login/LoginPopup";
import DashboardEmployerSidebar from "../../../header/DashboardEmployerSidebar";
import BreadCrumb from "../../BreadCrumb";
import MyProfile from "./components/my-profile";
import SocialNetworkBox from "./components/SocialNetworkBox";
import ContactInfoBox from "./components/ContactInfoBox";
import CopyrightFooter from "../../CopyrightFooter";
import MenuToggler from "../../MenuToggler";

const index = () => {
    return (
        <div className="dashboard bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">

            <DashboardEmployerSidebar />
            {/* <!-- End User Sidebar Menu --> */}

            {/* <!-- Dashboard --> */}
            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <div className="upper-title-box mb-4">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            🏢 Company Profile
                        </h3>
                        <div className="text text-gray-600 dark:text-gray-300">
                            Manage your company information, branding, and social presence
                        </div>
                    </div>

                    <MenuToggler />
                    {/* Collapsible sidebar button */}

                    <div className="row">
                        <div className="col-lg-12">
                            {/* Company Information Card */}
                            <div className="ls-widget bg-white dark:bg-gray-800 shadow-lg rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
                                <div className="tabs-box">
                                    <div className="widget-title bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-t-xl border-b border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mr-3">
                                                <i className="la la-building text-blue-600 dark:text-blue-400 text-xl"></i>
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                                                    Company Information
                                                </h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    Basic company details and branding
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <MyProfile />
                                    </div>
                                </div>
                            </div>
                            {/* <!-- End Company Information Card --> */}

                            {/* Social Media Card */}
                            <div className="ls-widget bg-white dark:bg-gray-800 shadow-lg rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
                                <div className="tabs-box">
                                    <div className="widget-title bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-t-xl border-b border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mr-3">
                                                <i className="la la-share-alt text-green-600 dark:text-green-400 text-xl"></i>
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                                                    Social Media Links
                                                </h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    Connect your social media profiles
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <SocialNetworkBox />
                                    </div>
                                </div>
                            </div>
                            {/* <!-- End Social Media Card --> */}

                            {/* Contact Information Card */}
                            <div className="ls-widget bg-white dark:bg-gray-800 shadow-lg rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
                                <div className="tabs-box">
                                    <div className="widget-title bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-t-xl border-b border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mr-3">
                                                <i className="la la-map-marker text-purple-600 dark:text-purple-400 text-xl"></i>
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                                                    Contact & Location
                                                </h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    Business address and contact details
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <ContactInfoBox />
                                    </div>
                                </div>
                            </div>
                            {/* <!-- End Contact Information Card --> */}
                        </div>
                    </div>
                    {/* End .row */}
                </div>
                {/* End dashboard-outer */}
            </section>
            {/* <!-- End Dashboard --> */}
        </div>
        // End page-wrapper
    );
};

export default index;
