'use client';

import { useState } from 'react';

interface FillPipelineProps {
    onFillComplete?: (success: boolean, message: string, stats?: any) => void;
    className?: string;
}

export default function FillPipelineAutomation({
    onFillComplete,
    className = ''
}: FillPipelineProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [settings, setSettings] = useState({
        minScore: 70,
        maxMatches: 3,
        trade: '',
        overwriteExisting: false,
        excludeIntroduced: true,
    });

    const handleFillPipeline = async () => {
        try {
            setIsProcessing(true);

            const response = await fetch('/api/recruiters/fill-pipeline', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(settings),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Fill pipeline failed');
            }

            onFillComplete?.(true, data.message, data.stats);

        } catch (error) {
            console.error('Fill pipeline error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Fill pipeline failed';
            onFillComplete?.(false, errorMessage);
        } finally {
            setIsProcessing(false);
        }
    };

    const getButtonText = () => {
        if (isProcessing) {
            return 'Filling Pipeline...';
        }
        return `Fill Pipeline (Top ${settings.maxMatches})`;
    };

    const getButtonIcon = () => {
        if (isProcessing) {
            return (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            );
        }

        return (
            <svg className="-ml-1 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        );
    };

    return (
        <div className={`fill-pipeline-automation ${className}`}>
            <div className="d-flex align-items-center gap-2">
                <button
                    onClick={handleFillPipeline}
                    disabled={isProcessing}
                    className="btn btn-success btn-sm d-flex align-items-center"
                    title="Automatically create introductions for top candidate matches per employer (Excel Fill Pipeline macro)"
                >
                    {getButtonIcon()}
                    {getButtonText()}
                </button>

                <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="btn btn-outline-secondary btn-sm"
                    title="Advanced settings"
                >
                    <i className="la la-cog"></i>
                </button>
            </div>

            {/* Advanced Settings Panel */}
            {showAdvanced && (
                <div className="mt-3 p-3 border rounded bg-light">
                    <h6 className="mb-3">Fill Pipeline Settings</h6>

                    <div className="row g-3">
                        <div className="col-md-3">
                            <label className="form-label text-sm">Min Match Score</label>
                            <select
                                className="form-select form-select-sm"
                                value={settings.minScore}
                                onChange={(e) => setSettings(prev => ({ ...prev, minScore: parseInt(e.target.value) }))}
                            >
                                <option value={50}>50%+</option>
                                <option value={60}>60%+</option>
                                <option value={70}>70%+</option>
                                <option value={80}>80%+</option>
                                <option value={90}>90%+</option>
                            </select>
                        </div>

                        <div className="col-md-3">
                            <label className="form-label text-sm">Max per Employer</label>
                            <select
                                className="form-select form-select-sm"
                                value={settings.maxMatches}
                                onChange={(e) => setSettings(prev => ({ ...prev, maxMatches: parseInt(e.target.value) }))}
                            >
                                <option value={1}>Top 1</option>
                                <option value={2}>Top 2</option>
                                <option value={3}>Top 3</option>
                                <option value={5}>Top 5</option>
                                <option value={10}>Top 10</option>
                            </select>
                        </div>

                        <div className="col-md-3">
                            <label className="form-label text-sm">Trade Filter</label>
                            <select
                                className="form-select form-select-sm"
                                value={settings.trade}
                                onChange={(e) => setSettings(prev => ({ ...prev, trade: e.target.value }))}
                            >
                                <option value="">All Trades</option>
                                <option value="CDL">CDL</option>
                                <option value="Electrician">Electrician</option>
                                <option value="HVAC">HVAC</option>
                                <option value="Plumber">Plumber</option>
                                <option value="Welder">Welder</option>
                            </select>
                        </div>

                        <div className="col-md-3">
                            <div className="form-check mt-4">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    checked={settings.excludeIntroduced}
                                    onChange={(e) => setSettings(prev => ({ ...prev, excludeIntroduced: e.target.checked }))}
                                    id="excludeIntroduced"
                                />
                                <label className="form-check-label text-sm" htmlFor="excludeIntroduced">
                                    Skip introduced
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="row g-3 mt-2">
                        <div className="col-md-3">
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    checked={settings.overwriteExisting}
                                    onChange={(e) => setSettings(prev => ({ ...prev, overwriteExisting: e.target.checked }))}
                                    id="overwriteExisting"
                                />
                                <label className="form-check-label text-sm" htmlFor="overwriteExisting">
                                    Overwrite existing
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="mt-3 p-2 bg-info bg-opacity-10 rounded">
                        <small className="text-muted">
                            <i className="la la-info-circle me-1"></i>
                            <strong>Excel Fill Pipeline:</strong> This automation replicates the Excel macro that automatically
                            creates introductions for the top-scoring candidates for each employer. Candidates are ranked by
                            match score and filtered based on your settings above.
                        </small>
                    </div>
                </div>
            )}
        </div>
    );
}
