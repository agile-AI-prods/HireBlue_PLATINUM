"use client";
import { useState, useEffect } from "react";
import { TRADE_SPECIFIC_DATA, getTradeSpecificData } from "../../../data/trade-specific-data";

interface TradeSpecificFormProps {
    trade: string;
    data: Record<string, any>;
    onChange: (data: Record<string, any>) => void;
}

export default function TradeSpecificForm({ trade, data, onChange }: TradeSpecificFormProps) {
    const [formData, setFormData] = useState<Record<string, any>>(data);
    const [tradeData, setTradeData] = useState<any>(null);

    useEffect(() => {
        const specificData = getTradeSpecificData(trade);
        setTradeData(specificData);
    }, [trade]);

    useEffect(() => {
        onChange(formData);
    }, [formData, onChange]);

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleArrayChange = (field: string, value: string, checked: boolean) => {
        setFormData(prev => {
            const currentArray = prev[field] || [];
            if (checked) {
                return { ...prev, [field]: [...currentArray, value] };
            } else {
                return { ...prev, [field]: currentArray.filter((item: string) => item !== value) };
            }
        });
    };

    if (!tradeData) {
        return (
            <div className="text-center py-8">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Loading trade-specific information...</p>
            </div>
        );
    }

    return (
        <div className="trade-specific-form">
            <div className="row">
                <div className="col-md-6">
                    {/* Specializations */}
                    {tradeData.specializations && (
                        <div className="mb-4">
                            <label className="form-label fw-semibold">
                                Specializations <span className="text-danger">*</span>
                            </label>
                            <div className="row">
                                {tradeData.specializations.map((specialization: string) => (
                                    <div key={specialization} className="col-md-6 mb-2">
                                        <div className="form-check">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id={`specialization-${specialization}`}
                                                checked={(formData.specializations || []).includes(specialization)}
                                                onChange={(e) => handleArrayChange('specializations', specialization, e.target.checked)}
                                            />
                                            <label className="form-check-label" htmlFor={`specialization-${specialization}`}>
                                                {specialization}
                                            </label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Work Types */}
                    {tradeData.workTypes && (
                        <div className="mb-4">
                            <label className="form-label fw-semibold">
                                Work Types <span className="text-danger">*</span>
                            </label>
                            <div className="row">
                                {tradeData.workTypes.map((workType: string) => (
                                    <div key={workType} className="col-md-6 mb-2">
                                        <div className="form-check">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id={`workType-${workType}`}
                                                checked={(formData.workTypes || []).includes(workType)}
                                                onChange={(e) => handleArrayChange('workTypes', workType, e.target.checked)}
                                            />
                                            <label className="form-check-label" htmlFor={`workType-${workType}`}>
                                                {workType}
                                            </label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* CDL Specific Fields */}
                    {trade === 'CDL' && (
                        <>
                            {tradeData.preferredRuns && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Preferred Runs <span className="text-danger">*</span>
                                    </label>
                                    <div className="row">
                                        {tradeData.preferredRuns.map((run: string) => (
                                            <div key={run} className="col-md-6 mb-2">
                                                <div className="form-check">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        id={`preferredRun-${run}`}
                                                        checked={(formData.preferredRuns || []).includes(run)}
                                                        onChange={(e) => handleArrayChange('preferredRuns', run, e.target.checked)}
                                                    />
                                                    <label className="form-check-label" htmlFor={`preferredRun-${run}`}>
                                                        {run}
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {tradeData.travelPreferences && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Travel Preferences <span className="text-danger">*</span>
                                    </label>
                                    <select
                                        className="form-select"
                                        value={formData.travelPreference || ''}
                                        onChange={(e) => handleInputChange('travelPreference', e.target.value)}
                                    >
                                        <option value="">Select travel preference</option>
                                        {tradeData.travelPreferences.map((preference: string) => (
                                            <option key={preference} value={preference}>
                                                {preference}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </>
                    )}

                    {/* Electrician Specific Fields */}
                    {trade === 'Electrician' && (
                        <>
                            {tradeData.voltageSystems && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Voltage Systems Experience <span className="text-danger">*</span>
                                    </label>
                                    <div className="row">
                                        {tradeData.voltageSystems.map((voltage: string) => (
                                            <div key={voltage} className="col-md-6 mb-2">
                                                <div className="form-check">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        id={`voltage-${voltage}`}
                                                        checked={(formData.voltageSystems || []).includes(voltage)}
                                                        onChange={(e) => handleArrayChange('voltageSystems', voltage, e.target.checked)}
                                                    />
                                                    <label className="form-check-label" htmlFor={`voltage-${voltage}`}>
                                                        {voltage}
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {tradeData.toolsEquipment && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Tools & Equipment Experience
                                    </label>
                                    <div className="row">
                                        {tradeData.toolsEquipment.map((tool: string) => (
                                            <div key={tool} className="col-md-6 mb-2">
                                                <div className="form-check">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        id={`tool-${tool}`}
                                                        checked={(formData.toolsEquipment || []).includes(tool)}
                                                        onChange={(e) => handleArrayChange('toolsEquipment', tool, e.target.checked)}
                                                    />
                                                    <label className="form-check-label" htmlFor={`tool-${tool}`}>
                                                        {tool}
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* HVAC Specific Fields */}
                    {trade === 'HVAC' && (
                        <>
                            {tradeData.hvacSystems && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        HVAC Systems Experience <span className="text-danger">*</span>
                                    </label>
                                    <div className="row">
                                        {tradeData.hvacSystems.map((system: string) => (
                                            <div key={system} className="col-md-6 mb-2">
                                                <div className="form-check">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        id={`hvacSystem-${system}`}
                                                        checked={(formData.hvacSystems || []).includes(system)}
                                                        onChange={(e) => handleArrayChange('hvacSystems', system, e.target.checked)}
                                                    />
                                                    <label className="form-check-label" htmlFor={`hvacSystem-${system}`}>
                                                        {system}
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Plumber Specific Fields */}
                    {trade === 'Plumber' && (
                        <>
                            {tradeData.plumbingTypes && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Plumbing Types Experience <span className="text-danger">*</span>
                                    </label>
                                    <div className="row">
                                        {tradeData.plumbingTypes.map((type: string) => (
                                            <div key={type} className="col-md-6 mb-2">
                                                <div className="form-check">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        id={`plumbingType-${type}`}
                                                        checked={(formData.plumbingTypes || []).includes(type)}
                                                        onChange={(e) => handleArrayChange('plumbingTypes', type, e.target.checked)}
                                                    />
                                                    <label className="form-check-label" htmlFor={`plumbingType-${type}`}>
                                                        {type}
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Welder Specific Fields */}
                    {trade === 'Welder' && (
                        <>
                            {tradeData.weldingTypes && (
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Welding Processes <span className="text-danger">*</span>
                                    </label>
                                    <div className="row">
                                        {tradeData.weldingTypes.map((type: string) => (
                                            <div key={type} className="col-md-6 mb-2">
                                                <div className="form-check">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        id={`weldingType-${type}`}
                                                        checked={(formData.weldingTypes || []).includes(type)}
                                                        onChange={(e) => handleArrayChange('weldingTypes', type, e.target.checked)}
                                                    />
                                                    <label className="form-check-label" htmlFor={`weldingType-${type}`}>
                                                        {type}
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="col-md-6">
                    {/* Certifications */}
                    {tradeData.certifications && (
                        <div className="mb-4">
                            <label className="form-label fw-semibold">
                                Certifications
                            </label>
                            <div className="row">
                                {tradeData.certifications.map((cert: string) => (
                                    <div key={cert} className="col-md-6 mb-2">
                                        <div className="form-check">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id={`cert-${cert}`}
                                                checked={(formData.certifications || []).includes(cert)}
                                                onChange={(e) => handleArrayChange('certifications', cert, e.target.checked)}
                                            />
                                            <label className="form-check-label" htmlFor={`cert-${cert}`}>
                                                {cert}
                                            </label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Endorsements (for CDL) */}
                    {trade === 'CDL' && tradeData.endorsements && (
                        <div className="mb-4">
                            <label className="form-label fw-semibold">
                                Endorsements
                            </label>
                            <div className="row">
                                {tradeData.endorsements.map((endorsement: string) => (
                                    <div key={endorsement} className="col-md-6 mb-2">
                                        <div className="form-check">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id={`endorsement-${endorsement}`}
                                                checked={(formData.endorsements || []).includes(endorsement)}
                                                onChange={(e) => handleArrayChange('endorsements', endorsement, e.target.checked)}
                                            />
                                            <label className="form-check-label" htmlFor={`endorsement-${endorsement}`}>
                                                {endorsement}
                                            </label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Additional Trade-Specific Questions */}
                    <div className="mb-4">
                        <label className="form-label fw-semibold">
                            Years of Experience in {trade}
                        </label>
                        <input
                            type="number"
                            className="form-control"
                            min="0"
                            max="50"
                            value={formData.yearsExperience || ''}
                            onChange={(e) => handleInputChange('yearsExperience', parseInt(e.target.value) || 0)}
                            placeholder="Enter years of experience"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label fw-semibold">
                            Additional Notes
                        </label>
                        <textarea
                            className="form-control"
                            rows={4}
                            value={formData.additionalNotes || ''}
                            onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
                            placeholder="Any additional information about your experience or preferences..."
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}