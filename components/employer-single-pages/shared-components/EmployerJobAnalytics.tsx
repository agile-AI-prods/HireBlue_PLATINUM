"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface EmployerJobAnalyticsProps {
    employerId: string;
    employer: any;
}

interface JobAnalytics {
    totalJobs: number;
    activeJobs: number;
    totalApplications: number;
    applicationsThisMonth: number;
    avgMatchScore: number;
    topPerformingJobs: Array<{
        id: string;
        title: string;
        applications: number;
        trade: string;
        industry: string;
    }>;
    marketIntelligence: {
        candidatePoolSize: number;
        avgSalary: number;
        demandLevel: string;
        competitionLevel: string;
        timeToHire: number;
        successRate: number;
    };
    recentActivity: {
        jobsPostedThisMonth: number;
        avgApplicationsPerJob: number;
    };
}

export default function EmployerJobAnalytics({ employerId, employer }: EmployerJobAnalyticsProps) {
    const { data: session } = useSession();
    const [analytics, setAnalytics] = useState<JobAnalytics | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchJobAnalytics();
    }, [employerId]);

    const fetchJobAnalytics = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/employers/${employerId}/analytics`);
            if (response.ok) {
                const data = await response.json();
                setAnalytics(data);
            } else {
                console.error('Failed to fetch analytics:', response.statusText);
                // Fallback to null to show no data state
                setAnalytics(null);
            }
        } catch (error) {
            console.error('Failed to fetch job analytics:', error);
            setAnalytics(null);
        }
        setIsLoading(false);
    };

    if (isLoading) {
        return (
            <div className="sidebar-widget job-analytics-widget">
                <h4 className="widget-title">📈 Hiring Performance</h4>
                <div className="widget-content">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading analytics...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="sidebar-widget job-analytics-widget">
                <h4 className="widget-title">📈 Hiring Performance</h4>
                <div className="widget-content">
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                        <p>No analytics data available</p>
                    </div>
                </div>
            </div>
        );
    }

    const getPerformanceClass = (score: number) => {
        if (score >= 80) return 'excellent';
        if (score >= 70) return 'good';
        if (score >= 60) return 'moderate';
        return 'poor';
    };

    return (
        <div className="sidebar-widget job-analytics-widget">
            <h4 className="widget-title">📈 Hiring Performance</h4>
            <div className="widget-content">

                {/* Real Data Section */}
                <div className="analytics-overview">
                    <h6 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">📊 Your Performance</h6>
                    <div className="analytics-grid">
                        <div className="analytics-item">
                            <div className="analytics-value">{analytics.activeJobs}</div>
                            <div className="analytics-label">Active Jobs</div>
                            <div className="analytics-sublabel">of {analytics.totalJobs} total</div>
                        </div>

                        <div className="analytics-item">
                            <div className="analytics-value">{analytics.applicationsThisMonth}</div>
                            <div className="analytics-label">Applications</div>
                            <div className="analytics-sublabel">this month</div>
                        </div>

                        <div className="analytics-item">
                            <div className="analytics-value">{analytics.recentActivity.avgApplicationsPerJob}</div>
                            <div className="analytics-label">Avg per Job</div>
                            <div className="analytics-sublabel">applications</div>
                        </div>
                    </div>
                </div>

                {/* Market Intelligence Section */}
                <div className="market-intelligence">
                    <h6 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">🌐 Market Intelligence</h6>
                    <div className="market-grid">
                        <div className="market-item">
                            <div className="market-value">{analytics.marketIntelligence.candidatePoolSize.toLocaleString()}</div>
                            <div className="market-label">Available Candidates</div>
                        </div>

                        <div className="market-item">
                            <div className="market-value">${analytics.marketIntelligence.avgSalary.toLocaleString()}</div>
                            <div className="market-label">Market Avg Salary</div>
                        </div>

                        <div className="market-item">
                            <div className="market-value">{analytics.marketIntelligence.timeToHire} days</div>
                            <div className="market-label">Market Time to Hire</div>
                        </div>

                        <div className="market-item">
                            <div className="market-value">{analytics.marketIntelligence.successRate}%</div>
                            <div className="market-label">Market Success Rate</div>
                        </div>
                    </div>
                </div>

                {/* Demand & Competition */}
                <div className="demand-competition">
                    <h6 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">📈 Market Conditions</h6>
                    <div className="demand-grid">
                        <div className="demand-item">
                            <span className="demand-icon">📊</span>
                            <div className="demand-content">
                                <span className="demand-label">Demand Level</span>
                                <span className={`demand-value ${analytics.marketIntelligence.demandLevel}`}>
                                    {analytics.marketIntelligence.demandLevel.toUpperCase()}
                                </span>
                            </div>
                        </div>

                        <div className="demand-item">
                            <span className="demand-icon">🏆</span>
                            <div className="demand-content">
                                <span className="demand-label">Competition</span>
                                <span className={`demand-value ${analytics.marketIntelligence.competitionLevel}`}>
                                    {analytics.marketIntelligence.competitionLevel.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="top-performing-jobs">
                    <h6 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">🏆 Your Top Jobs</h6>
                    <div className="jobs-list">
                        {analytics.topPerformingJobs.length > 0 ? (
                            analytics.topPerformingJobs.map((job, index) => (
                                <div key={job.id} className="job-performance-item">
                                    <div className="job-rank">#{index + 1}</div>
                                    <div className="job-details">
                                        <div className="job-title">{job.title}</div>
                                        <div className="job-stats">
                                            <span className="applications-count">{job.applications} applications</span>
                                            <span className="job-trade">{job.trade} - {job.industry}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-2 text-gray-500 dark:text-gray-400 text-sm">
                                No jobs posted yet
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons for Employers */}
                {(session?.user?.role === 'employer' || session?.user?.role === 'recruiter') && (
                    <div className="professional-actions">
                        <button className="theme-btn btn-style-one w-100 mb-2">
                            📊 View Full Analytics
                        </button>
                        <button className="theme-btn btn-style-three w-100">
                            🎯 Optimize Job Postings
                        </button>
                    </div>
                )}

                {/* Candidate Insights */}
                {session?.user?.role === 'candidate' && (
                    <div className="candidate-insights">
                        <h6 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">💡 Market Insights</h6>
                        <div className="insight-box">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                This industry typically hires within <strong>{analytics.marketIntelligence.timeToHire} days</strong>
                                with a <strong>{analytics.marketIntelligence.successRate}%</strong> success rate.
                            </p>
                            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                💰 Market salary: ${analytics.marketIntelligence.avgSalary.toLocaleString()}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
