"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface PipelineData {
    pipeline: {
        active: number;
        interviewing: number;
        offerStage: number;
        pending: number;
    };
    performance: {
        conversionRate: number;
        avgDaysToPlacement: number;
        thisMonthGrowth: {
            introductions: number;
            placements: number;
        };
    };
}

const PipelineChart = () => {
    const { data: session } = useSession();
    const [pipelineData, setPipelineData] = useState<PipelineData>({
        pipeline: {
            active: 0,
            interviewing: 0,
            offerStage: 0,
            pending: 0
        },
        performance: {
            conversionRate: 0,
            avgDaysToPlacement: 0,
            thisMonthGrowth: {
                introductions: 0,
                placements: 0
            }
        }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.id) {
            fetchPipelineData();
        }
    }, [session?.user?.id]);

    const fetchPipelineData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/dashboard-stats', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                if (result.data) {
                    setPipelineData(result.data);
                } else {
                    console.error('No data in pipeline API response:', result);
                }
            } else {
                const errorText = await response.text();
                console.error('Pipeline API response not ok:', response.status, errorText);
            }
        } catch (error) {
            console.error('Error fetching pipeline data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getPipelineStages = () => [
        {
            stage: 'New Submissions',
            count: pipelineData.pipeline.pending,
            color: 'bg-blue-500',
            description: 'Recent introductions (< 7 days)',
            link: '/recruiters-dashboard/unified-pipeline?view=introductions&filter=pending'
        },
        {
            stage: 'Active Pipeline',
            count: pipelineData.pipeline.active,
            color: 'bg-yellow-500',
            description: 'Candidates in process',
            link: '/recruiters-dashboard/unified-pipeline?view=kanban&filter=active'
        },
        {
            stage: 'Interviewing',
            count: pipelineData.pipeline.interviewing,
            color: 'bg-purple-500',
            description: 'Currently interviewing',
            link: '/recruiters-dashboard/unified-pipeline?view=interviews'
        },
        {
            stage: 'Offer Stage',
            count: pipelineData.pipeline.offerStage,
            color: 'bg-green-500',
            description: 'Offer pending/extended',
            link: '/recruiters-dashboard/unified-pipeline?view=kanban&filter=offers'
        }
    ];

    const getGrowthIcon = (growth: number) => {
        if (growth > 0) return { icon: 'la-arrow-up', color: 'text-green-500' };
        if (growth < 0) return { icon: 'la-arrow-down', color: 'text-red-500' };
        return { icon: 'la-minus', color: 'text-gray-500' };
    };

    if (loading) {
        return (
            <div className="text-center p-4">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2 text-muted">Loading pipeline data...</p>
            </div>
        );
    }

    return (
        <div className="tabs-box dark:text-white">
            <div className="widget-title">
                <h4 className="dark:text-white">Recruitment Pipeline</h4>
            </div>

            <div className="widget-content dark:text-white">
                {/* Pipeline Stages */}
                <div className="row mb-4">
                    {getPipelineStages().map((stage, index) => (
                        <div key={index} className="col-md-3 mb-3">
                            <Link href={stage.link} className="text-decoration-none text-inherit">
                                <div className="card border-0 shadow-sm dark:bg-gray-800 dark:text-white hover:shadow-md transition-shadow cursor-pointer">
                                    <div className="card-body text-center p-3">
                                        <div className={`${stage.color} text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-2`}
                                            style={{ width: '50px', height: '50px' }}>
                                            <h4 className="mb-0 text-white">{stage.count}</h4>
                                        </div>
                                        <h6 className="card-title dark:text-white mb-1">{stage.stage}</h6>
                                        <small className="text-muted dark:text-gray-400">{stage.description}</small>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Performance Metrics */}
                <div className="row">
                    <div className="col-md-4 mb-3">
                        <div className="card border-0 bg-light dark:bg-gray-800">
                            <div className="card-body text-center">
                                <div className="d-flex align-items-center justify-content-center mb-2">
                                    <i className="la la-percentage text-primary me-2" style={{ fontSize: '1.5rem' }}></i>
                                    <h3 className="mb-0 dark:text-white">{pipelineData.performance.conversionRate}%</h3>
                                </div>
                                <h6 className="dark:text-white">Conversion Rate</h6>
                                <small className="text-muted dark:text-gray-400">Introductions to Hires</small>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-4 mb-3">
                        <div className="card border-0 bg-light dark:bg-gray-800">
                            <div className="card-body text-center">
                                <div className="d-flex align-items-center justify-content-center mb-2">
                                    <i className="la la-clock text-warning me-2" style={{ fontSize: '1.5rem' }}></i>
                                    <h3 className="mb-0 dark:text-white">{pipelineData.performance.avgDaysToPlacement}</h3>
                                </div>
                                <h6 className="dark:text-white">Avg Days to Hire</h6>
                                <small className="text-muted dark:text-gray-400">Time to Placement</small>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-4 mb-3">
                        <div className="card border-0 bg-light dark:bg-gray-800">
                            <div className="card-body text-center">
                                <div className="d-flex align-items-center justify-content-center mb-2">
                                    <i className={`la ${getGrowthIcon(pipelineData.performance.thisMonthGrowth.introductions).icon} ${getGrowthIcon(pipelineData.performance.thisMonthGrowth.introductions).color} me-2`}
                                        style={{ fontSize: '1.5rem' }}></i>
                                    <h3 className="mb-0 dark:text-white">
                                        {Math.abs(pipelineData.performance.thisMonthGrowth.introductions)}
                                    </h3>
                                </div>
                                <h6 className="dark:text-white">Monthly Growth</h6>
                                <small className="text-muted dark:text-gray-400">Introduction Volume</small>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="border-top pt-3 mt-3 dark:border-gray-600">
                    <h6 className="dark:text-white mb-3">Quick Actions</h6>
                    <div className="d-flex flex-wrap gap-2">
                        <Link href="/recruiters-dashboard/candidate-search" className="btn btn-outline-primary btn-sm">
                            <i className="la la-search me-1"></i> Search Candidates
                        </Link>
                        <Link href="/recruiters-dashboard/unified-pipeline?view=introductions" className="btn btn-outline-success btn-sm">
                            <i className="la la-handshake me-1"></i> Create Introduction
                        </Link>
                        <Link href="/recruiters-dashboard/unified-pipeline?view=interviews" className="btn btn-outline-warning btn-sm">
                            <i className="la la-calendar me-1"></i> Schedule Interview
                        </Link>
                        <Link href="/recruiters-dashboard/placements" className="btn btn-outline-info btn-sm">
                            <i className="la la-trophy me-1"></i> Record Placement
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PipelineChart;
