"use client";
import { useEffect, useRef } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Bar, Line, Doughnut, Pie } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface ChartProps {
    data: any;
    options?: any;
    className?: string;
    height?: number;
}

// Revenue Chart Component
export const RevenueChart = ({ data, options = {}, className = '', height = 300 }: ChartProps) => {
    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: 'Revenue Trends',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function (value: any) {
                        return '$' + value.toLocaleString();
                    }
                }
            }
        },
        ...options
    };

    return (
        <div className={`chart-container ${className}`} style={{ height: `${height}px` }}>
            <Line data={data} options={defaultOptions} />
        </div>
    );
};

// Pipeline Conversion Chart
export const PipelineChart = ({ data, options = {}, className = '', height = 300 }: ChartProps) => {
    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: 'Pipeline Conversion',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            }
        },
        ...options
    };

    return (
        <div className={`chart-container ${className}`} style={{ height: `${height}px` }}>
            <Bar data={data} options={defaultOptions} />
        </div>
    );
};

// Performance Metrics Chart
export const PerformanceChart = ({ data, options = {}, className = '', height = 300 }: ChartProps) => {
    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: 'Performance Metrics',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            }
        },
        elements: {
            line: {
                tension: 0.4
            }
        },
        ...options
    };

    return (
        <div className={`chart-container ${className}`} style={{ height: `${height}px` }}>
            <Line data={data} options={defaultOptions} />
        </div>
    );
};

// License Type Distribution Chart
export const LicenseDistributionChart = ({ data, options = {}, className = '', height = 300 }: ChartProps) => {
    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right' as const,
            },
            title: {
                display: true,
                text: 'License Type Distribution',
            },
        },
        ...options
    };

    return (
        <div className={`chart-container ${className}`} style={{ height: `${height}px` }}>
            <Doughnut data={data} options={defaultOptions} />
        </div>
    );
};

// Monthly Activity Chart
export const MonthlyActivityChart = ({ data, options = {}, className = '', height = 300 }: ChartProps) => {
    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: 'Monthly Activity',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            }
        },
        ...options
    };

    return (
        <div className={`chart-container ${className}`} style={{ height: `${height}px` }}>
            <Bar data={data} options={defaultOptions} />
        </div>
    );
};

// Conversion Funnel Chart
export const ConversionFunnelChart = ({ data, options = {}, className = '', height = 300 }: ChartProps) => {
    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            title: {
                display: true,
                text: 'Conversion Funnel',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            }
        },
        ...options
    };

    return (
        <div className={`chart-container ${className}`} style={{ height: `${height}px` }}>
            <Bar data={data} options={defaultOptions} />
        </div>
    );
};

// Generic Chart Wrapper with Export Functionality
interface ChartWrapperProps extends ChartProps {
    title: string;
    type: 'line' | 'bar' | 'doughnut' | 'pie';
    exportFileName?: string;
}

export const ChartWrapper = ({
    title,
    type,
    data,
    options = {},
    className = '',
    height = 300,
    exportFileName
}: ChartWrapperProps) => {
    const chartRef = useRef<any>(null);

    const exportChart = () => {
        if (chartRef.current) {
            const chart = chartRef.current;
            const url = chart.toBase64Image();
            const link = document.createElement('a');
            link.download = exportFileName || `${title.toLowerCase().replace(/\s+/g, '-')}-chart.png`;
            link.href = url;
            link.click();
        }
    };

    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: type === 'doughnut' || type === 'pie' ? 'right' as const : 'top' as const,
            },
            title: {
                display: true,
                text: title,
            },
        },
        scales: type !== 'doughnut' && type !== 'pie' ? {
            y: {
                beginAtZero: true,
            }
        } : undefined,
        ...options
    };

    const renderChart = () => {
        const commonProps = { ref: chartRef, data, options: defaultOptions };

        switch (type) {
            case 'line':
                return <Line {...commonProps} />;
            case 'bar':
                return <Bar {...commonProps} />;
            case 'doughnut':
                return <Doughnut {...commonProps} />;
            case 'pie':
                return <Pie {...commonProps} />;
            default:
                return <Bar {...commonProps} />;
        }
    };

    return (
        <div className={`chart-wrapper ${className}`}>
            <div className="chart-header d-flex justify-content-between align-items-center mb-3">
                <h5 className="chart-title mb-0">{title}</h5>
                <div className="chart-actions">
                    <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={exportChart}
                        title="Export Chart"
                    >
                        <i className="la la-download me-1"></i>
                        Export
                    </button>
                </div>
            </div>
            <div className="chart-container" style={{ height: `${height}px` }}>
                {renderChart()}
            </div>
        </div>
    );
};

// Utility function to generate chart colors
export const generateChartColors = (count: number) => {
    const colors = [
        '#3b82f6', // blue
        '#10b981', // emerald
        '#f59e0b', // amber
        '#ef4444', // red
        '#8b5cf6', // violet
        '#06b6d4', // cyan
        '#84cc16', // lime
        '#f97316', // orange
        '#ec4899', // pink
        '#6b7280', // gray
    ];

    return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
};

// Data transformation utilities
export const transformRevenueData = (monthlyStats: any[]) => {
    return {
        labels: monthlyStats.map(stat => stat.month),
        datasets: [
            {
                label: 'Revenue',
                data: monthlyStats.map(stat => stat.revenue),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4
            }
        ]
    };
};

export const transformPipelineData = (pipelineStats: any) => {
    const stages = ['Submitted', 'Reviewing', 'Interviewing', 'Offer', 'Hired'];
    const counts = [
        pipelineStats.submitted || 0,
        pipelineStats.reviewing || 0,
        pipelineStats.interviewing || 0,
        pipelineStats.offer || 0,
        pipelineStats.hired || 0
    ];

    return {
        labels: stages,
        datasets: [
            {
                label: 'Candidates',
                data: counts,
                backgroundColor: generateChartColors(stages.length),
                borderWidth: 1
            }
        ]
    };
};

export const transformLicenseData = (licenseStats: any[]) => {
    return {
        labels: licenseStats.map(stat => stat.name),
        datasets: [
            {
                label: 'Placements',
                data: licenseStats.map(stat => stat.count),
                backgroundColor: generateChartColors(licenseStats.length),
                borderWidth: 1
            }
        ]
    };
};
