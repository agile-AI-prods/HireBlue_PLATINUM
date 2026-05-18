'use client';

import { useEffect, useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface EnhancedRadarChartProps {
    candidateScores: {
        // Core Quadrants (45% total weight)
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;

        // Additional Matching Factors
        wageAlignment?: number;      // 20% weight
        commuteScore?: number;       // 15% weight
        shiftCompatibility?: number; // 10% weight
        certificationMatch?: number; // 5% weight
        experienceLevel?: number;    // 2% weight
        softSkills?: number;         // 3% weight
    };
    jobScores?: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
        wageAlignment?: number;
        commuteScore?: number;
        shiftCompatibility?: number;
        certificationMatch?: number;
        experienceLevel?: number;
        softSkills?: number;
    };
    size?: number;
    showComparison?: boolean;
    showLegend?: boolean;
    title?: string;
}

interface RadarDataPoint {
    factor: string;
    candidate: number;
    job?: number;
    weight: string;
    fullName: string;
}

export default function EnhancedRadarChart({
    candidateScores,
    jobScores,
    size = 400,
    showComparison = false,
    showLegend = true,
    title = "Compatibility Profile"
}: EnhancedRadarChartProps) {
    const [isDarkMode, setIsDarkMode] = useState(false);

    // Detect dark mode
    useEffect(() => {
        const checkDarkMode = () => {
            const isDark = document.documentElement.classList.contains('dark') ||
                document.body.classList.contains('dark') ||
                window.getComputedStyle(document.body).backgroundColor === 'rgb(17, 24, 39)';
            setIsDarkMode(isDark);
        };

        checkDarkMode();

        // Listen for theme changes
        const observer = new MutationObserver(checkDarkMode);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        return () => observer.disconnect();
    }, []);

    // Prepare radar chart data with all factors (filter out 0 values)
    const allData: RadarDataPoint[] = [
        {
            factor: 'Intrinsic',
            candidate: candidateScores.qIntrinsic,
            job: jobScores?.qIntrinsic,
            weight: '13.5%',
            fullName: 'Intrinsic Drive'
        },
        {
            factor: 'Growth',
            candidate: candidateScores.qGrowth,
            job: jobScores?.qGrowth,
            weight: '11.25%',
            fullName: 'Growth & Values'
        },
        {
            factor: 'Stability',
            candidate: candidateScores.qStability,
            job: jobScores?.qStability,
            weight: '13.5%',
            fullName: 'Stability & Predictability'
        },
        {
            factor: 'Switching',
            candidate: candidateScores.qSwitching,
            job: jobScores?.qSwitching,
            weight: '6.75%',
            fullName: 'Switching Intent'
        },
        {
            factor: 'Wage',
            candidate: candidateScores.wageAlignment || 0, // Don't show if not provided
            job: jobScores?.wageAlignment,
            weight: '20%',
            fullName: 'Wage Alignment'
        },
        {
            factor: 'Commute',
            candidate: candidateScores.commuteScore || 0, // Don't show if not provided
            job: jobScores?.commuteScore,
            weight: '15%',
            fullName: 'Commute Compatibility'
        },
        {
            factor: 'Shifts',
            candidate: candidateScores.shiftCompatibility || 0, // Don't show if not provided
            job: jobScores?.shiftCompatibility,
            weight: '10%',
            fullName: 'Shift Compatibility'
        },
        {
            factor: 'Certs',
            candidate: candidateScores.certificationMatch || 0, // Don't show if not provided
            job: jobScores?.certificationMatch,
            weight: '5%',
            fullName: 'Certification Match'
        },
        {
            factor: 'Experience',
            candidate: candidateScores.experienceLevel || 0, // Don't show if not provided
            job: jobScores?.experienceLevel,
            weight: '2%',
            fullName: 'Experience Level'
        },
        {
            factor: 'Soft Skills',
            candidate: candidateScores.softSkills || 0, // Don't show if not provided
            job: jobScores?.softSkills,
            weight: '3%',
            fullName: 'Soft Skills'
        }
    ];

    // Filter out factors with 0 values (not assessed/calculated yet)
    const data = allData.filter(item => item.candidate > 0);

    // Theme-aware colors
    const colors = {
        candidate: isDarkMode ? '#60a5fa' : '#3b82f6',      // Blue
        job: isDarkMode ? '#9ca3af' : '#6b7280',            // Gray
        grid: isDarkMode ? '#4b5563' : '#e5e7eb',           // Grid lines
        text: isDarkMode ? '#ffffff' : '#374151',           // Text - more explicit
        background: isDarkMode ? '#1f2937' : '#ffffff'      // Background
    };

    // Custom tick component for labels
    const CustomTick = (props: any) => {
        const { payload, x, y, textAnchor, stroke } = props;
        return (
            <g className="recharts-layer recharts-polar-angle-axis-tick">
                <text
                    x={x}
                    y={y}
                    textAnchor={textAnchor}
                    fill={colors.text}
                    fontSize="12"
                    fontWeight="600"
                    className={isDarkMode ? 'fill-white' : 'fill-gray-900'}
                >
                    {payload.value}
                </text>
            </g>
        );
    };

    // Custom tooltip
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className={`p-3 rounded-lg shadow-lg border ${isDarkMode
                    ? 'bg-gray-800 border-gray-600 text-white'
                    : 'bg-white border-gray-200 text-gray-900'
                    }`}>
                    <p className="font-semibold">{data.fullName}</p>
                    <p className="text-sm opacity-75">Weight: {data.weight}</p>
                    <div className="mt-2 space-y-1">
                        <p className="flex items-center gap-2">
                            <span
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: colors.candidate }}
                            ></span>
                            Candidate: {data.candidate.toFixed(1)}/5
                        </p>
                        {showComparison && data.job !== undefined && (
                            <p className="flex items-center gap-2">
                                <span
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: colors.job }}
                                ></span>
                                Job: {data.job.toFixed(1)}/5
                            </p>
                        )}
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="enhanced-radar-chart w-full">
            {title && (
                <h3 className={`text-lg font-semibold text-center mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                    {title}
                </h3>
            )}

            <ResponsiveContainer width="100%" height={size}>
                <RadarChart data={data} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                    <PolarGrid
                        stroke={colors.grid}
                        strokeWidth={1}
                    />
                    <PolarAngleAxis
                        dataKey="factor"
                        tick={<CustomTick />}
                        tickFormatter={(value) => value}
                    />
                    <PolarRadiusAxis
                        angle={90}
                        domain={[0, 5]}
                        tick={{
                            fill: colors.text,
                            fontSize: 10
                        }}
                        tickCount={6}
                    />

                    <Radar
                        name="Candidate"
                        dataKey="candidate"
                        stroke={colors.candidate}
                        fill={colors.candidate}
                        fillOpacity={0.2}
                        strokeWidth={2}
                        dot={{ fill: colors.candidate, strokeWidth: 2, r: 4 }}
                    />

                    {showComparison && jobScores && (
                        <Radar
                            name="Job Requirements"
                            dataKey="job"
                            stroke={colors.job}
                            fill={colors.job}
                            fillOpacity={0.1}
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={{ fill: colors.job, strokeWidth: 2, r: 3 }}
                        />
                    )}

                    <Tooltip content={<CustomTooltip />} />

                    {showLegend && (
                        <Legend
                            wrapperStyle={{
                                color: colors.text,
                                fontSize: '14px',
                                paddingTop: '20px'
                            }}
                        />
                    )}
                </RadarChart>
            </ResponsiveContainer>

            {/* Factor Weights Legend */}
            <div className={`mt-4 p-3 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
                }`}>
                <h4 className={`text-sm font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                    Matching Factor Weights
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                    {data.map((item) => (
                        <div key={item.factor} className={`flex justify-between ${isDarkMode ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                            <span>{item.factor}:</span>
                            <span className="font-medium">{item.weight}</span>
                        </div>
                    ))}
                </div>
                <div className={`mt-2 pt-2 border-t text-xs ${isDarkMode
                    ? 'border-gray-600 text-gray-400'
                    : 'border-gray-200 text-gray-500'
                    }`}>
                    {data.length === 4 ?
                        '* Quadrants combine for 45% total weight (Motivation Alignment)' :
                        '* Showing all available matching factors. Missing factors will be calculated when profile is complete.'
                    }
                </div>
            </div>

            <style jsx>{`
                .enhanced-radar-chart {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }
                .enhanced-radar-chart .recharts-polar-angle-axis-tick text {
                    fill: ${colors.text} !important;
                    font-weight: 600 !important;
                    font-size: 12px !important;
                }
                .enhanced-radar-chart .recharts-polar-radius-axis-tick text {
                    fill: ${colors.text} !important;
                    font-size: 10px !important;
                }
            `}</style>
        </div>
    );
}
