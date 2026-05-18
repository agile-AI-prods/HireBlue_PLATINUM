"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import { ChartWrapper, transformRevenueData, transformPipelineData, transformLicenseData } from "../../../common/ChartComponents";
import ExportButton from "../../../common/ExportButton";
import { exportPerformanceReport } from "../../../../lib/exportUtils";

interface PerformanceMetrics {
    totalIntroductions: number;
    totalPlacements: number;
    conversionRate: number;
    avgTimeToPlacement: number;
    totalRevenue: number;
    avgFeePerPlacement: number;
    monthlyGrowth: number;
    yearlyGrowth: number;
    topLicenseTypes: Array<{ name: string; count: number; percentage: number }>;
    monthlyStats: Array<{
        month: string;
        introductions: number;
        placements: number;
        revenue: number;
    }>;
    recentPerformance: {
        thisMonth: { introductions: number; placements: number; revenue: number };
        lastMonth: { introductions: number; placements: number; revenue: number };
    };
}

const PerformancePage = () => {
    const { data: session } = useSession();
    const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeFrame, setTimeFrame] = useState<'3months' | '6months' | '1year'>('6months');

    // Get recruiter name from session
    const recruiterName = session?.user?.name || session?.user?.email?.split('@')[0] || 'Recruiter';

    useEffect(() => {
        if (session?.user?.id) {
            fetchPerformanceMetrics();
        }
    }, [session?.user?.id, timeFrame]);

    const fetchPerformanceMetrics = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/recruiters/performance?timeFrame=${timeFrame}`, {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setMetrics(result.data || null);
            }

            // Recruiter name is now obtained from session
        } catch (error) {
            console.error('Error fetching performance metrics:', error);
            // Initialize with empty/zero metrics
            setMetrics({
                totalIntroductions: 0,
                totalPlacements: 0,
                conversionRate: 0,
                avgTimeToPlacement: 0,
                totalRevenue: 0,
                avgFeePerPlacement: 0,
                monthlyGrowth: 0,
                yearlyGrowth: 0,
                topLicenseTypes: [],
                monthlyStats: [],
                recentPerformance: {
                    thisMonth: { introductions: 0, placements: 0, revenue: 0 },
                    lastMonth: { introductions: 0, placements: 0, revenue: 0 }
                }
            });
        } finally {
            setLoading(false);
        }
    };

    const getGrowthIcon = (growth: number) => {
        if (growth > 0) return { icon: 'la-arrow-up', class: 'text-success' };
        if (growth < 0) return { icon: 'la-arrow-down', class: 'text-danger' };
        return { icon: 'la-minus', class: 'text-muted' };
    };

    const calculatePercentageChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return Math.round(((current - previous) / previous) * 100);
    };

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Performance Analytics" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Loading performance data...</p>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    if (!metrics) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Performance Analytics" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <i className="la la-chart-line text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                            <h5 className="text-muted dark:text-gray-400">No performance data available</h5>
                            <p className="text-muted dark:text-gray-400">
                                Start making introductions and placements to see your performance analytics.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    const introGrowth = calculatePercentageChange(
        metrics.recentPerformance.thisMonth.introductions,
        metrics.recentPerformance.lastMonth.introductions
    );
    const placementGrowth = calculatePercentageChange(
        metrics.recentPerformance.thisMonth.placements,
        metrics.recentPerformance.lastMonth.placements
    );
    const revenueGrowth = calculatePercentageChange(
        metrics.recentPerformance.thisMonth.revenue,
        metrics.recentPerformance.lastMonth.revenue
    );

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">

            <DashboardRecruiterSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Performance Analytics" />
                    <MenuToggler />

                    {/* Time Frame Selector */}
                    <div className="row mb-4">
                        <div className="col-lg-12">
                            <div className="d-flex justify-content-between align-items-center">
                                <h4 className="dark:text-white mb-0">Performance Overview</h4>
                                <div className="d-flex gap-3 align-items-center">
                                    <ExportButton
                                        data={metrics ? [metrics] : []}
                                        reportType="performance"
                                        label="Export Report"
                                        className="me-2"
                                    />
                                    <button
                                        className="btn btn-success btn-sm me-3"
                                        onClick={() => metrics && exportPerformanceReport(metrics, recruiterName)}
                                    >
                                        <i className="la la-file-pdf-o me-1"></i>
                                        Full Report
                                    </button>
                                    <div className="btn-group">
                                        <button
                                            type="button"
                                            className={`btn ${timeFrame === '3months' ? 'btn-primary' : 'btn-outline-primary'}`}
                                            onClick={() => setTimeFrame('3months')}
                                        >
                                            3 Months
                                        </button>
                                        <button
                                            type="button"
                                            className={`btn ${timeFrame === '6months' ? 'btn-primary' : 'btn-outline-primary'}`}
                                            onClick={() => setTimeFrame('6months')}
                                        >
                                            6 Months
                                        </button>
                                        <button
                                            type="button"
                                            className={`btn ${timeFrame === '1year' ? 'btn-primary' : 'btn-outline-primary'}`}
                                            onClick={() => setTimeFrame('1year')}
                                        >
                                            1 Year
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Key Performance Metrics */}
                    <div className="row mb-4">
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-blue dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-handshake"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{metrics.totalIntroductions}</h4>
                                        <p className="dark:text-white">Total Introductions</p>
                                        <div className="growth-indicator">
                                            <i className={`la ${getGrowthIcon(introGrowth).icon} ${getGrowthIcon(introGrowth).class}`}></i>
                                            <span className={`${getGrowthIcon(introGrowth).class} small`}>
                                                {Math.abs(introGrowth)}% vs last month
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-green dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-trophy"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{metrics.totalPlacements}</h4>
                                        <p className="dark:text-white">Total Placements</p>
                                        <div className="growth-indicator">
                                            <i className={`la ${getGrowthIcon(placementGrowth).icon} ${getGrowthIcon(placementGrowth).class}`}></i>
                                            <span className={`${getGrowthIcon(placementGrowth).class} small`}>
                                                {Math.abs(placementGrowth)}% vs last month
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-yellow dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-percentage"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{metrics.conversionRate}%</h4>
                                        <p className="dark:text-white">Conversion Rate</p>
                                        <div className="growth-indicator">
                                            <span className="small text-muted dark:text-gray-400">
                                                Industry avg: 22%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-purple dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-dollar-sign"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">${metrics.totalRevenue.toLocaleString()}</h4>
                                        <p className="dark:text-white">Total Revenue</p>
                                        <div className="growth-indicator">
                                            <i className={`la ${getGrowthIcon(revenueGrowth).icon} ${getGrowthIcon(revenueGrowth).class}`}></i>
                                            <span className={`${getGrowthIcon(revenueGrowth).class} small`}>
                                                {Math.abs(revenueGrowth)}% vs last month
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Performance Charts and Details */}
                    <div className="row">
                        <div className="col-xl-12 col-lg-12 mb-4">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content">
                                    <ChartWrapper
                                        title="Revenue Trends"
                                        type="line"
                                        data={transformRevenueData(metrics.monthlyStats)}
                                        height={300}
                                        exportFileName={`revenue-trends-${recruiterName.toLowerCase().replace(/\s+/g, '-')}`}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-xl-6 col-lg-12 mb-4">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content">
                                    <ChartWrapper
                                        title="License Type Distribution"
                                        type="doughnut"
                                        data={transformLicenseData(metrics.topLicenseTypes)}
                                        height={300}
                                        exportFileName={`license-distribution-${recruiterName.toLowerCase().replace(/\s+/g, '-')}`}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-6 col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content">
                                    <ChartWrapper
                                        title="Monthly Activity"
                                        type="bar"
                                        data={{
                                            labels: metrics.monthlyStats.map(stat => stat.month),
                                            datasets: [
                                                {
                                                    label: 'Introductions',
                                                    data: metrics.monthlyStats.map(stat => stat.introductions),
                                                    backgroundColor: 'rgba(59, 130, 246, 0.6)',
                                                    borderColor: 'rgba(59, 130, 246, 1)',
                                                    borderWidth: 1
                                                },
                                                {
                                                    label: 'Placements',
                                                    data: metrics.monthlyStats.map(stat => stat.placements),
                                                    backgroundColor: 'rgba(16, 185, 129, 0.6)',
                                                    borderColor: 'rgba(16, 185, 129, 1)',
                                                    borderWidth: 1
                                                }
                                            ]
                                        }}
                                        height={300}
                                        exportFileName={`monthly-activity-${recruiterName.toLowerCase().replace(/\s+/g, '-')}`}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-4 col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">Key Metrics</h4>
                                </div>
                                <div className="widget-content">
                                    <div className="metrics-list">
                                        <div className="metric-item d-flex justify-content-between align-items-center mb-3">
                                            <div>
                                                <span className="metric-label">Avg Time to Placement</span>
                                                <div className="metric-value h5 mb-0 dark:text-white">{metrics.avgTimeToPlacement} days</div>
                                            </div>
                                            <i className="la la-clock text-primary" style={{ fontSize: '1.5rem' }}></i>
                                        </div>

                                        <div className="metric-item d-flex justify-content-between align-items-center mb-3">
                                            <div>
                                                <span className="metric-label">Avg Fee per Placement</span>
                                                <div className="metric-value h5 mb-0 dark:text-white">${metrics.avgFeePerPlacement.toLocaleString()}</div>
                                            </div>
                                            <i className="la la-dollar-sign text-success" style={{ fontSize: '1.5rem' }}></i>
                                        </div>

                                        <div className="metric-item d-flex justify-content-between align-items-center mb-3">
                                            <div>
                                                <span className="metric-label">Monthly Growth</span>
                                                <div className="metric-value h5 mb-0 text-success">+{metrics.monthlyGrowth}%</div>
                                            </div>
                                            <i className="la la-trending-up text-success" style={{ fontSize: '1.5rem' }}></i>
                                        </div>

                                        <div className="metric-item d-flex justify-content-between align-items-center">
                                            <div>
                                                <span className="metric-label">Yearly Growth</span>
                                                <div className="metric-value h5 mb-0 text-info">+{metrics.yearlyGrowth}%</div>
                                            </div>
                                            <i className="la la-chart-line text-info" style={{ fontSize: '1.5rem' }}></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Top License Types */}
                    <div className="row">
                        <div className="col-xl-6 col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">Top License Types</h4>
                                </div>
                                <div className="widget-content">
                                    <div className="license-stats">
                                        {metrics.topLicenseTypes.map((license, index) => (
                                            <div key={index} className="license-item mb-3">
                                                <div className="d-flex justify-content-between align-items-center mb-1">
                                                    <span className="dark:text-white">{license.name}</span>
                                                    <span className="badge bg-primary">{license.count} placements</span>
                                                </div>
                                                <div className="progress" style={{ height: '8px' }}>
                                                    <div
                                                        className="progress-bar bg-primary"
                                                        style={{ width: `${license.percentage}%` }}
                                                    ></div>
                                                </div>
                                                <small className="text-muted dark:text-gray-400">{license.percentage}% of total</small>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-6 col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">Performance Insights</h4>
                                </div>
                                <div className="widget-content">
                                    <div className="insights-list">
                                        <div className="insight-item mb-3 p-3 bg-light dark:bg-gray-700 rounded">
                                            <div className="d-flex align-items-start">
                                                <i className="la la-lightbulb text-warning me-2 mt-1"></i>
                                                <div>
                                                    <h6 className="dark:text-white mb-1">Strong Conversion Rate</h6>
                                                    <p className="text-muted dark:text-gray-400 mb-0 small">
                                                        Your {metrics.conversionRate}% conversion rate is above industry average of 22%.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="insight-item mb-3 p-3 bg-light dark:bg-gray-700 rounded">
                                            <div className="d-flex align-items-start">
                                                <i className="la la-chart-line text-success me-2 mt-1"></i>
                                                <div>
                                                    <h6 className="dark:text-white mb-1">Excellent Growth</h6>
                                                    <p className="text-muted dark:text-gray-400 mb-0 small">
                                                        Your revenue has grown {metrics.yearlyGrowth}% this year. Keep up the great work!
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="insight-item mb-3 p-3 bg-light dark:bg-gray-700 rounded">
                                            <div className="d-flex align-items-start">
                                                <i className="la la-target text-info me-2 mt-1"></i>
                                                <div>
                                                    <h6 className="dark:text-white mb-1">Focus Area</h6>
                                                    <p className="text-muted dark:text-gray-400 mb-0 small">
                                                        Consider expanding into HVAC roles - they typically have higher fee potential.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default PerformancePage;
