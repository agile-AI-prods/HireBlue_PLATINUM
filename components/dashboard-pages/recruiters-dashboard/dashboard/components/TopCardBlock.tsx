"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface RecruiterStats {
    profile: {
        firstName: string;
        lastName: string;
        title: string;
        totalPlacements: number;
        totalRevenue: number;
    };
    thisMonth: {
        introductions: number;
        interviews: number;
        offers: number;
        placements: number;
        revenue: number;
    };
    pipeline: {
        active: number;
        interviewing: number;
        offerStage: number;
        pending: number;
    };
    performance: {
        conversionRate: number;
        avgDaysToPlacement: number;
    };
}

const TopCardBlock = () => {
    const { data: session } = useSession();
    const [stats, setStats] = useState<RecruiterStats>({
        profile: {
            firstName: '',
            lastName: '',
            title: '',
            totalPlacements: 0,
            totalRevenue: 0
        },
        thisMonth: {
            introductions: 0,
            interviews: 0,
            offers: 0,
            placements: 0,
            revenue: 0
        },
        pipeline: {
            active: 0,
            interviewing: 0,
            offerStage: 0,
            pending: 0
        },
        performance: {
            conversionRate: 0,
            avgDaysToPlacement: 0
        }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.id) {
            fetchRecruiterStats();
        }
    }, [session?.user?.id]);

    const fetchRecruiterStats = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/dashboard-stats', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                if (result.data) {
                    setStats(result.data);
                } else {
                    console.error('No data in API response:', result);
                }
            } else {
                const errorText = await response.text();
                console.error('API response not ok:', response.status, errorText);
            }
        } catch (error) {
            console.error('Error fetching recruiter stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const cardContent = [
        {
            id: 1,
            icon: "flaticon-handshake",
            countNumber: loading ? "..." : stats.thisMonth.introductions.toString(),
            metaName: "This Month Intros",
            uiClass: "ui-blue",
            link: "/recruiters-dashboard/unified-pipeline?view=introductions"
        },
        {
            id: 2,
            icon: "la-calendar-check",
            countNumber: loading ? "..." : stats.pipeline.active.toString(),
            metaName: "Active Pipeline",
            uiClass: "ui-yellow",
            link: "/recruiters-dashboard/unified-pipeline?view=kanban"
        },
        {
            id: 3,
            icon: "la-trophy",
            countNumber: loading ? "..." : stats.thisMonth.placements.toString(),
            metaName: "This Month Hires",
            uiClass: "ui-green",
            link: "/recruiters-dashboard/placements"
        },
        {
            id: 4,
            icon: "la-dollar-sign",
            countNumber: loading ? "..." : `$${stats.thisMonth.revenue.toLocaleString()}`,
            metaName: "This Month Revenue",
            uiClass: "ui-red",
            link: "/recruiters-dashboard/performance"
        },
    ];

    const performanceCards = [
        {
            id: 5,
            icon: "la-percentage",
            countNumber: loading ? "..." : `${stats.performance.conversionRate}%`,
            metaName: "Conversion Rate",
            uiClass: "ui-purple",
            subtitle: "Intro to Hire"
        },
        {
            id: 6,
            icon: "la-clock",
            countNumber: loading ? "..." : stats.performance.avgDaysToPlacement.toString(),
            metaName: "Avg Days to Hire",
            uiClass: "ui-cyan",
            subtitle: "Time to Placement"
        }
    ];

    return (
        <>
            {/* Main Activity Cards */}
            {cardContent.map((item) => (
                <div
                    className="ui-block col-xl-3 col-lg-6 col-md-6 col-sm-12"
                    key={item.id}
                >
                    <Link href={item.link} className="text-decoration-none text-inherit">
                        <div className={`ui-item ${item.uiClass} dark:bg-gray-800 dark:text-white cursor-pointer hover:opacity-90 transition-opacity`}>
                            <div className="left">
                                <i className={`icon la ${item.icon}`}></i>
                            </div>
                            <div className="right">
                                <h4 className="dark:text-white">{item.countNumber}</h4>
                                <p className="dark:text-white">{item.metaName}</p>
                                <small className="text-white-50">Click to view details</small>
                            </div>
                        </div>
                    </Link>
                </div>
            ))}

            {/* Performance Cards */}
            {performanceCards.map((item) => (
                <div
                    className="ui-block col-xl-3 col-lg-6 col-md-6 col-sm-12"
                    key={item.id}
                >
                    <div className={`ui-item ${item.uiClass} dark:bg-gray-800 dark:text-white`}>
                        <div className="left">
                            <i className={`icon la ${item.icon}`}></i>
                        </div>
                        <div className="right">
                            <h4 className="dark:text-white">{item.countNumber}</h4>
                            <p className="dark:text-white">{item.metaName}</p>
                            <small className="text-white-50">{item.subtitle}</small>
                        </div>
                    </div>
                </div>
            ))}
        </>
    );
};

export default TopCardBlock;
