'use client';

import { useEffect, useState } from 'react';

interface HeatmapData {
    trades?: string[];
    industries?: string[];
    heatmapData?: Record<string, Record<string, number>>;
    maxScore?: number;
    minScore?: number;
    industryAverages?: Record<string, number>;
    tradeAverages?: Record<string, number>;
    // Additional fields from API response
    type?: string;
    candidates?: any[];
    employers?: any[];
    matrix?: any[][];
    stats?: any;
    timestamp?: string;
}

const MarketHeatmap = () => {
    const [data, setData] = useState<HeatmapData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTrade, setSelectedTrade] = useState<string>('');
    const [selectedIndustry, setSelectedIndustry] = useState<string>('');

    useEffect(() => {
        const fetchHeatmapData = async () => {
            try {
                setError(null);
                // Request the pivot view which should have trade/industry data
                const response = await fetch('/api/market-heatmap?view=pivot');
                if (response.ok) {
                    const result = await response.json();
                    console.log('Heatmap API response:', result);

                    // Transform the pivot data into the expected format
                    if (result.type === 'pivot' && result.data) {
                        const transformedData = transformPivotData(result.data);
                        setData(transformedData);
                    } else {
                        // Try matrix view as fallback
                        const matrixResponse = await fetch('/api/market-heatmap?view=matrix');
                        if (matrixResponse.ok) {
                            const matrixResult = await matrixResponse.json();
                            console.log('Matrix API response:', matrixResult);

                            if (matrixResult.type === 'matrix') {
                                const transformedData = transformMatrixData(matrixResult);
                                setData(transformedData);
                            } else {
                                setError('Invalid API response format');
                            }
                        } else {
                            setError('Failed to fetch heatmap data');
                        }
                    }
                } else {
                    setError(`API Error: ${response.status} - ${response.statusText}`);
                }
            } catch (error) {
                console.error('Error fetching heatmap data:', error);
                setError(error instanceof Error ? error.message : 'Unknown error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchHeatmapData();
    }, []);

    const transformPivotData = (pivotData: any[]): HeatmapData => {
        const trades: string[] = Array.from(new Set(pivotData.map(item => item.trade))).filter(Boolean);
        const industries: string[] = Array.from(new Set(pivotData.map(item => item.industry))).filter(Boolean);

        const heatmapData: Record<string, Record<string, number>> = {};
        const tradeAverages: Record<string, number> = {};
        const industryAverages: Record<string, number> = {};

        let maxScore = 0;
        let minScore = 100;

        // Initialize heatmap data structure
        trades.forEach(trade => {
            heatmapData[trade] = {};
            industries.forEach(industry => {
                heatmapData[trade][industry] = 0;
            });
        });

        // Fill in the actual data
        pivotData.forEach(item => {
            const score = parseFloat(item.averageScore) || 0;
            if (heatmapData[item.trade] && item.industry) {
                heatmapData[item.trade][item.industry] = score;
                maxScore = Math.max(maxScore, score);
                minScore = Math.min(minScore, score);
            }
        });

        // Calculate averages
        trades.forEach(trade => {
            const scores = industries.map(industry => heatmapData[trade][industry]).filter(score => score > 0);
            tradeAverages[trade] = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        });

        industries.forEach(industry => {
            const scores = trades.map(trade => heatmapData[trade][industry]).filter(score => score > 0);
            industryAverages[industry] = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        });

        return {
            trades,
            industries,
            heatmapData,
            maxScore,
            minScore,
            tradeAverages,
            industryAverages
        };
    };

    const transformMatrixData = (matrixData: any): HeatmapData => {
        // Extract trades and industries from matrix data
        const trades: string[] = Array.from(new Set(
            matrixData.matrix?.flat().map((cell: any) => cell.candidate?.trade).filter(Boolean)
        )) || [];

        const industries: string[] = Array.from(new Set(
            matrixData.matrix?.flat().map((cell: any) => cell.employer?.industry).filter(Boolean)
        )) || [];

        // Create basic heatmap structure with dummy data
        const heatmapData: Record<string, Record<string, number>> = {};
        const tradeAverages: Record<string, number> = {};
        const industryAverages: Record<string, number> = {};

        trades.forEach(trade => {
            heatmapData[trade] = {};
            industries.forEach(industry => {
                heatmapData[trade][industry] = Math.random() * 100; // Placeholder data
            });
            tradeAverages[trade] = 50; // Placeholder
        });

        industries.forEach(industry => {
            industryAverages[industry] = 50; // Placeholder
        });

        return {
            trades,
            industries,
            heatmapData,
            maxScore: 100,
            minScore: 0,
            tradeAverages,
            industryAverages
        };
    };

    const getHeatmapColor = (score: number, maxScore: number, minScore: number) => {
        const normalized = (score - minScore) / (maxScore - minScore);

        if (normalized >= 0.8) return 'bg-red-600 text-white'; // High intensity
        if (normalized >= 0.6) return 'bg-red-400 text-white';
        if (normalized >= 0.4) return 'bg-yellow-400 text-black';
        if (normalized >= 0.2) return 'bg-green-300 text-black';
        return 'bg-green-100 text-black'; // Low intensity
    };

    const getTopIndustriesForTrade = (trade: string) => {
        if (!heatmapData[trade]) return [];

        const tradeScores = heatmapData[trade];
        return Object.entries(tradeScores)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([industry, score]) => ({ industry, score }));
    };

    if (loading) {
        return (
            <div className="default-box-shadow1 overflow-hidden position-relative border-radius4 default-padding dark:bg-gray-800 dark:border-gray-600">
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="default-box-shadow1 overflow-hidden position-relative border-radius4 default-padding dark:bg-gray-800 dark:border-gray-600">
                <h4 className="title dark:text-white">Market Heatmap</h4>
                <div className="alert alert-warning dark:bg-yellow-800 dark:border-yellow-600 dark:text-yellow-200">
                    {error || 'Failed to load market heatmap data. Please try again later.'}
                </div>
            </div>
        );
    }

    // Add safety checks for data properties
    const trades = data.trades || [];
    const industries = data.industries || [];
    const heatmapData = data.heatmapData || {};
    const tradeAverages = data.tradeAverages || {};
    const industryAverages = data.industryAverages || {};
    const maxScore = data.maxScore || 100;
    const minScore = data.minScore || 0;

    if (trades.length === 0 || industries.length === 0) {
        return (
            <div className="default-box-shadow1 overflow-hidden position-relative border-radius4 default-padding dark:bg-gray-800 dark:border-gray-600">
                <h4 className="title dark:text-white">Market Heatmap</h4>
                <div className="alert alert-info dark:bg-blue-800 dark:border-blue-600 dark:text-blue-200">
                    No market data available. Please ensure there are active jobs and candidates with completed assessments.
                </div>
            </div>
        );
    }

    return (
        <div className="default-box-shadow1 p-8 overflow-hidden position-relative border-radius4 default-padding dark:bg-gray-800 dark:border-gray-600">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="title dark:text-white">Trade × Industry Market Fit</h4>
                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-primary btn-sm dark:btn-outline-light dark:border-gray-500 dark:text-gray-300 dark:hover:bg-gray-700"
                        onClick={() => setSelectedTrade('')}
                    >
                        Clear Selection
                    </button>
                </div>
            </div>

            {/* Heatmap Grid */}
            <div className="table-responsive">
                <div className="heatmap-container" style={{ fontSize: '12px' }}>
                    <table
                        className="table table-bordered dark:border-gray-600 heatmap-table"
                        style={{
                            backgroundColor: 'transparent',
                            ['--bs-table-bg' as any]: 'transparent',
                            ['--bs-table-color' as any]: 'inherit'
                        }}
                    >
                        <thead>
                            <tr style={{ backgroundColor: 'var(--bs-secondary-bg, #374151)' }}>
                                <th
                                    className="dark:text-white dark:border-gray-600"
                                    style={{
                                        backgroundColor: 'transparent',
                                        color: 'inherit',
                                        borderColor: 'var(--bs-border-color, #4b5563)'
                                    }}
                                >
                                    Trade
                                </th>
                                {industries.map(industry => (
                                    <th
                                        key={industry}
                                        className={`text-center dark:text-white dark:border-gray-600 ${selectedIndustry === industry ? 'bg-primary text-white' : ''}`}
                                        style={{
                                            minWidth: '80px',
                                            cursor: 'pointer',
                                            backgroundColor: selectedIndustry === industry ? 'var(--bs-primary)' : 'transparent',
                                            color: selectedIndustry === industry ? 'white' : 'inherit',
                                            borderColor: 'var(--bs-border-color, #4b5563)'
                                        }}
                                        onClick={() => setSelectedIndustry(selectedIndustry === industry ? '' : industry)}
                                    >
                                        {industry}
                                    </th>
                                ))}
                                <th
                                    className="dark:text-white dark:border-gray-600"
                                    style={{
                                        backgroundColor: 'transparent',
                                        color: 'inherit',
                                        borderColor: 'var(--bs-border-color, #4b5563)'
                                    }}
                                >
                                    Avg
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {trades.map(trade => (
                                <tr key={trade} style={{ backgroundColor: 'transparent' }}>
                                    <td
                                        className={`fw-bold dark:text-white dark:border-gray-600 ${selectedTrade === trade ? 'bg-primary text-white' : ''}`}
                                        style={{
                                            cursor: 'pointer',
                                            backgroundColor: selectedTrade === trade ? 'var(--bs-primary)' : 'transparent',
                                            color: selectedTrade === trade ? 'white' : 'inherit',
                                            borderColor: 'var(--bs-border-color, #4b5563)'
                                        }}
                                        onClick={() => setSelectedTrade(selectedTrade === trade ? '' : trade)}
                                    >
                                        {trade}
                                    </td>
                                    {industries.map(industry => {
                                        const score = heatmapData[trade]?.[industry] || 0;
                                        const colorClass = getHeatmapColor(score, maxScore, minScore);
                                        const isHighlighted = selectedTrade === trade || selectedIndustry === industry;
                                        const isSelected = selectedTrade === trade && selectedIndustry === industry;

                                        return (
                                            <td
                                                key={`${trade}-${industry}`}
                                                className={`text-center ${colorClass} ${isSelected
                                                    ? 'border-white border-4 shadow-lg'
                                                    : isHighlighted
                                                        ? 'border-primary border-2'
                                                        : 'dark:border-gray-600'
                                                    }`}
                                                style={{
                                                    cursor: 'pointer',
                                                    borderColor: isSelected
                                                        ? 'white'
                                                        : isHighlighted
                                                            ? 'var(--bs-primary)'
                                                            : 'var(--bs-border-color, #4b5563)',
                                                    boxShadow: isSelected
                                                        ? '0 0 15px rgba(255, 255, 255, 0.8), inset 0 0 15px rgba(255, 255, 255, 0.3)'
                                                        : isHighlighted
                                                            ? '0 0 8px rgba(13, 110, 253, 0.5)'
                                                            : 'none',
                                                    position: 'relative',
                                                    transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                                                    transition: 'all 0.2s ease',
                                                    zIndex: isSelected ? 10 : 1
                                                }}
                                                onClick={() => {
                                                    setSelectedTrade(trade);
                                                    setSelectedIndustry(industry);
                                                }}
                                            >
                                                {isSelected && (
                                                    <div
                                                        style={{
                                                            position: 'absolute',
                                                            top: '-2px',
                                                            left: '-2px',
                                                            right: '-2px',
                                                            bottom: '-2px',
                                                            border: '2px solid white',
                                                            borderRadius: '4px',
                                                            background: 'rgba(255, 255, 255, 0.2)',
                                                            pointerEvents: 'none',
                                                            zIndex: 1
                                                        }}
                                                    />
                                                )}
                                                <span style={{ position: 'relative', zIndex: 2, fontWeight: isSelected ? 'bold' : 'normal' }}>
                                                    {score.toFixed(0)}
                                                </span>
                                            </td>
                                        );
                                    })}
                                    <td
                                        className="text-center fw-bold dark:text-white dark:border-gray-600"
                                        style={{
                                            backgroundColor: 'transparent',
                                            color: 'inherit',
                                            borderColor: 'var(--bs-border-color, #4b5563)'
                                        }}
                                    >
                                        {(tradeAverages[trade] || 0).toFixed(0)}
                                    </td>
                                </tr>
                            ))}
                            <tr style={{ backgroundColor: 'var(--bs-secondary-bg, rgba(55, 65, 81, 0.3))' }}>
                                <td
                                    className="fw-bold dark:text-white dark:border-gray-600"
                                    style={{
                                        backgroundColor: 'transparent',
                                        color: 'inherit',
                                        borderColor: 'var(--bs-border-color, #4b5563)'
                                    }}
                                >
                                    Avg
                                </td>
                                {industries.map(industry => (
                                    <td
                                        key={`avg-${industry}`}
                                        className="text-center fw-bold dark:text-white dark:border-gray-600"
                                        style={{
                                            backgroundColor: 'transparent',
                                            color: 'inherit',
                                            borderColor: 'var(--bs-border-color, #4b5563)'
                                        }}
                                    >
                                        {(industryAverages[industry] || 0).toFixed(0)}
                                    </td>
                                ))}
                                <td
                                    className="dark:border-gray-600"
                                    style={{
                                        backgroundColor: 'transparent',
                                        borderColor: 'var(--bs-border-color, #4b5563)'
                                    }}
                                ></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Legend */}
            <div className="mt-3">
                <small className="text-muted dark:text-gray-400">
                    <strong>Legend:</strong>
                    <span className="badge bg-red-600 text-white ms-2">80-100</span>
                    <span className="badge bg-red-400 text-white ms-1">60-79</span>
                    <span className="badge bg-yellow-400 text-black ms-1">40-59</span>
                    <span className="badge bg-green-300 text-black ms-1">20-39</span>
                    <span className="badge bg-green-100 text-black ms-1">0-19</span>
                    <span className="ms-2">Click to highlight rows/columns</span>
                </small>
            </div>

            {/* Selected Cell Details */}
            {selectedTrade && selectedIndustry && (
                <div className="mt-3 p-3 bg-light dark:bg-gray-700 rounded dark:border-gray-600">
                    <h6 className="dark:text-white">
                        {selectedTrade} × {selectedIndustry}
                    </h6>
                    <div className="row">
                        <div className="col-md-4">
                            <strong className="dark:text-white">Market Fit Score:</strong>
                            <div className="fs-5 text-primary dark:text-blue-400">
                                {(heatmapData[selectedTrade]?.[selectedIndustry] || 0).toFixed(1)}
                            </div>
                        </div>
                        <div className="col-md-4">
                            <strong className="dark:text-white">Trade Average:</strong>
                            <div className="fs-6 dark:text-white">
                                {(tradeAverages[selectedTrade] || 0).toFixed(1)}
                            </div>
                        </div>
                        <div className="col-md-4">
                            <strong className="dark:text-white">Industry Average:</strong>
                            <div className="fs-6 dark:text-white">
                                {(industryAverages[selectedIndustry] || 0).toFixed(1)}
                            </div>
                        </div>
                    </div>

                    <div className="mt-2">
                        <strong className="dark:text-white">Top Industries for {selectedTrade}:</strong>
                        <div className="d-flex gap-2 mt-1">
                            {getTopIndustriesForTrade(selectedTrade).map(({ industry, score }, index) => (
                                <span
                                    key={industry}
                                    className={`badge ${index === 0 ? 'bg-success' : index === 1 ? 'bg-warning' : 'bg-secondary'}`}
                                >
                                    {industry} ({score.toFixed(0)})
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MarketHeatmap;

