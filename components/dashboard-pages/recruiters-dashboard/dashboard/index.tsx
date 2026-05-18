"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import TopCardBlock from "./components/TopCardBlock";
import PipelineChart from "./components/PipelineChart";
import RecentActivity from "./components/RecentActivity";
import MarketHeatmap from "./components/MarketHeatmap";
import MenuToggler from "../../MenuToggler";

const Index = () => {
    const { data: session } = useSession();

    // Get recruiter name from session (first name or full name)
    const recruiterName = session?.user?.name?.split(' ')[0] || session?.user?.email?.split('@')[0] || "Recruiter";

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">

            <DashboardRecruiterSidebar />
            {/* <!-- End User Sidebar Menu --> */}

            {/* <!-- Dashboard --> */}
            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title={`${recruiterName}'s Recruitment Dashboard`} />
                    {/* breadCrumb */}

                    <MenuToggler />
                    {/* Collapsible sidebar button */}

                    <div className="row">
                        <TopCardBlock />
                    </div>
                    {/* End .row top card block */}

                    <div className="row">
                        <div className="col-xl-8 col-lg-12">
                            {/* <!-- Pipeline widget --> */}
                            <div className="graph-widget ls-widget dark:bg-gray-800 dark:text-white">
                                <PipelineChart />
                            </div>
                            {/* End pipeline chart */}
                        </div>
                        {/* End .col */}

                        <div className="col-xl-4 col-lg-12">
                            {/* <!-- Recent Activity Widget --> */}
                            <div className="notification-widget ls-widget dark:bg-gray-800 dark:text-white">
                                <RecentActivity />
                            </div>
                        </div>
                        {/* End .col */}
                    </div>
                    {/* End .row pipeline and activity */}

                    <div className="row">
                        <div className="col-lg-12">
                            {/* <!-- Market Heatmap Widget --> */}
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <MarketHeatmap />
                            </div>
                        </div>
                        {/* End .col */}
                    </div>
                    {/* End .row market heatmap */}

                    {/* Additional Dashboard Sections */}
                    <div className="row">
                        <div className="col-lg-12">
                            {/* <!-- Quick Actions Panel --> */}
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">Quick Actions</h4>
                                </div>
                                <div className="widget-content">
                                    <div className="row">
                                        <div className="col-md-3 col-sm-6 mb-3">
                                            <a href="/recruiters-dashboard/candidate-search" className="action-card">
                                                <div className="card border-0 shadow-sm dark:bg-gray-700 h-100">
                                                    <div className="card-body text-center p-4">
                                                        <i className="la la-search text-primary mb-3" style={{ fontSize: '2.5rem' }}></i>
                                                        <h6 className="dark:text-white">Search Candidates</h6>
                                                        <p className="small text-muted dark:text-gray-400 mb-0">Find qualified candidates for your open positions</p>
                                                    </div>
                                                </div>
                                            </a>
                                        </div>
                                        <div className="col-md-3 col-sm-6 mb-3">
                                            <a href="/recruiters-dashboard/introductions" className="action-card">
                                                <div className="card border-0 shadow-sm dark:bg-gray-700 h-100">
                                                    <div className="card-body text-center p-4">
                                                        <i className="la la-handshake text-success mb-3" style={{ fontSize: '2.5rem' }}></i>
                                                        <h6 className="dark:text-white">Create Introduction</h6>
                                                        <p className="small text-muted dark:text-gray-400 mb-0">Introduce candidates to employers</p>
                                                    </div>
                                                </div>
                                            </a>
                                        </div>
                                        <div className="col-md-3 col-sm-6 mb-3">
                                            <a href="/recruiters-dashboard/interviews" className="action-card">
                                                <div className="card border-0 shadow-sm dark:bg-gray-700 h-100">
                                                    <div className="card-body text-center p-4">
                                                        <i className="la la-calendar-check text-warning mb-3" style={{ fontSize: '2.5rem' }}></i>
                                                        <h6 className="dark:text-white">Schedule Interview</h6>
                                                        <p className="small text-muted dark:text-gray-400 mb-0">Coordinate interviews between parties</p>
                                                    </div>
                                                </div>
                                            </a>
                                        </div>
                                        <div className="col-md-3 col-sm-6 mb-3">
                                            <a href="/recruiters-dashboard/placements" className="action-card">
                                                <div className="card border-0 shadow-sm dark:bg-gray-700 h-100">
                                                    <div className="card-body text-center p-4">
                                                        <i className="la la-trophy text-info mb-3" style={{ fontSize: '2.5rem' }}></i>
                                                        <h6 className="dark:text-white">Record Placement</h6>
                                                        <p className="small text-muted dark:text-gray-400 mb-0">Log successful hires and fees</p>
                                                    </div>
                                                </div>
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* End .col */}
                    </div>
                    {/* End .row quick actions */}
                </div>
                {/* End dashboard-outer */}
            </section>
            {/* <!-- End Dashboard --> */}

            <style jsx>{`
        .action-card {
          text-decoration: none;
          color: inherit;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .action-card:hover {
          text-decoration: none;
          color: inherit;
          transform: translateY(-2px);
        }
        .action-card:hover .card {
          box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
        }
      `}</style>
        </div>
    );
};

export default Index;
