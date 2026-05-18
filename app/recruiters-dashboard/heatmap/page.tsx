"use client";
import RoleGuard from "@/components/common/RoleGuard";
import MobileMenu from "@/components/header/MobileMenu";
import DashboardRecruiterSidebar from "@/components/header/DashboardRecruiterSidebar";
import BreadCrumb from "@/components/dashboard-pages/BreadCrumb";
import MenuToggler from "@/components/dashboard-pages/MenuToggler";
import InteractiveHeatmap from "@/components/dashboard-pages/recruiters-dashboard/heatmap/InteractiveHeatmap";

export default function HeatmapPage() {
    return (
        <RoleGuard allowedRoles={['recruiter', 'admin']}>
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <MobileMenu />
                <DashboardRecruiterSidebar />

                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Market Heatmap" />
                        <MenuToggler />

                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content">
                                        <InteractiveHeatmap />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </RoleGuard>
    );
}

