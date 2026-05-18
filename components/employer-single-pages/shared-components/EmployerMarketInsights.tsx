"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface EmployerMarketInsightsProps {
    employerId: string;
    employer: any;
}

interface MarketData {
    candidatePoolSize: number;
    avgMatchScore: number;
    competitiveness: string;
    salaryBenchmark: {
        min: number;
        max: number;
        median: number;
    };
    marketTrends: {
        demandGrowth: number;
        supplyGrowth: number;
        salaryTrend: number;
    };
    recommendations: string[];
}

export default function EmployerMarketInsights({ employerId, employer }: EmployerMarketInsightsProps) {
    const { data: session } = useSession();
    const [marketData, setMarketData] = useState<MarketData | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchMarketInsights();
    }, [employerId]);

    const fetchMarketInsights = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/market/insights?employerId=${employerId}&industry=${employer?.jobType}&location=${employer?.location}`);
            if (response.ok) {
                const data = await response.json();
                setMarketData({
                    candidatePoolSize: data.candidatePoolSize || 0,
                    avgMatchScore: data.avgMatchScore || 0,
                    competitiveness: data.competitiveness || 'Medium',
                    salaryBenchmark: data.salaryBenchmark || { min: 0, max: 0, median: 0 },
                    marketTrends: data.marketTrends || { demandGrowth: 0, supplyGrowth: 0, salaryTrend: 0 },
                    recommendations: data.recommendations || []
                });
            }
        } catch (error) {
            console.error('Failed to fetch market insights:', error);
            // Set mock data for demo
            setMarketData({
                candidatePoolSize: 247,
                avgMatchScore: 73,
                competitiveness: 'Medium',
                salaryBenchmark: { min: 65000, max: 95000, median: 78000 },
                marketTrends: { demandGrowth: 15, supplyGrowth: 8, salaryTrend: 5 },
                recommendations: [
                    'Consider increasing salary range by 8% to attract top talent',
                    'Highlight remote work options to expand candidate pool',
                    'Emphasize growth opportunities in job descriptions'
                ]
            });
        }
        setIsLoading(false);
    };

    if (isLoading) {
        return (
            <div className="sidebar-widget market-insights-widget">
                <h4 className="widget-title">📊 Market Insights</h4>
                <div className="widget-content">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading market data...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!marketData) {
        return null;
    }

    const getCompetitivenessColor = (level: string) => {
        switch (level.toLowerCase()) {
            case 'low': return '#28a745';
            case 'medium': return '#ffc107';
            case 'high': return '#dc3545';
            default: return '#6c757d';
        }
    };

    const getTrendIcon = (trend: number) => {
        if (trend > 0) return '📈';
        if (trend < 0) return '📉';
        return '➡️';
    };

    const getTrendColor = (trend: number) => {
        if (trend > 0) return '#28a745';
        if (trend < 0) return '#dc3545';
        return '#6c757d';
    };

    return (
        <div className="sidebar-widget market-insights-widget">
            <h4 className="widget-title">📊 Market Insights</h4>
            <div className="widget-content">

                <div className="market-overview">
                    <div className="metric-grid">
                        <div className="metric-item">
                            <div className="metric-value">{marketData.candidatePoolSize.toLocaleString()}</div>
                            <div className="metric-label">Available Candidates</div>
                        </div>

                        <div className="metric-item">
                            <div className="metric-value">{marketData.avgMatchScore}%</div>
                            <div className="metric-label">Avg Match Score</div>
                        </div>

                        <div className="metric-item">
                            <div
                                className="metric-value competition-badge"
                                style={{ backgroundColor: getCompetitivenessColor(marketData.competitiveness) }}
                            >
                                {marketData.competitiveness}
                            </div>
                            <div className="metric-label">Competition Level</div>
                        </div>
                    </div>
                </div>

                <div className="salary-benchmark">
                    <h6>💰 Salary Benchmark</h6>
                    <div className="salary-range">
                        <div className="range-display">
                            <span className="range-min">${(marketData.salaryBenchmark.min / 1000).toFixed(0)}k</span>
                            <div className="range-bar">
                                <div className="range-fill"></div>
                                <div className="median-marker" style={{ left: '50%' }}>
                                    <span className="median-value">${(marketData.salaryBenchmark.median / 1000).toFixed(0)}k</span>
                                </div>
                            </div>
                            <span className="range-max">${(marketData.salaryBenchmark.max / 1000).toFixed(0)}k</span>
                        </div>
                        <div className="range-labels">
                            <span>Min</span>
                            <span>Median</span>
                            <span>Max</span>
                        </div>
                    </div>
                </div>

                <div className="market-trends">
                    <h6>📈 Market Trends</h6>
                    <div className="trend-items">
                        <div className="trend-item">
                            <span className="trend-icon">{getTrendIcon(marketData.marketTrends.demandGrowth)}</span>
                            <span className="trend-label">Job Demand</span>
                            <span
                                className="trend-value"
                                style={{ color: getTrendColor(marketData.marketTrends.demandGrowth) }}
                            >
                                {marketData.marketTrends.demandGrowth > 0 ? '+' : ''}{marketData.marketTrends.demandGrowth}%
                            </span>
                        </div>

                        <div className="trend-item">
                            <span className="trend-icon">{getTrendIcon(marketData.marketTrends.supplyGrowth)}</span>
                            <span className="trend-label">Candidate Supply</span>
                            <span
                                className="trend-value"
                                style={{ color: getTrendColor(marketData.marketTrends.supplyGrowth) }}
                            >
                                {marketData.marketTrends.supplyGrowth > 0 ? '+' : ''}{marketData.marketTrends.supplyGrowth}%
                            </span>
                        </div>

                        <div className="trend-item">
                            <span className="trend-icon">{getTrendIcon(marketData.marketTrends.salaryTrend)}</span>
                            <span className="trend-label">Salary Growth</span>
                            <span
                                className="trend-value"
                                style={{ color: getTrendColor(marketData.marketTrends.salaryTrend) }}
                            >
                                {marketData.marketTrends.salaryTrend > 0 ? '+' : ''}{marketData.marketTrends.salaryTrend}%
                            </span>
                        </div>
                    </div>
                </div>

                {marketData.recommendations.length > 0 && (
                    <div className="market-recommendations">
                        <h6>💡 Strategic Recommendations</h6>
                        <ul className="recommendations-list">
                            {marketData.recommendations.map((recommendation, index) => (
                                <li key={index}>{recommendation}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {session?.user?.role === 'candidate' && (
                    <div className="candidate-action">
                        <div className="interest-indicator">
                            <h6>Your Interest Level</h6>
                            <p>Express interest to get priority consideration for future openings.</p>
                            <button className="theme-btn btn-style-one w-100">
                                ⭐ Express Interest
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
