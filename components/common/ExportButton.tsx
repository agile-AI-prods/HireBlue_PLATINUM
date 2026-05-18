"use client";
import { useState } from 'react';
import { getExportOptions } from '../../lib/exportUtils';

interface ExportButtonProps {
    data: any[];
    reportType: string;
    className?: string;
    disabled?: boolean;
    label?: string;
}

const ExportButton = ({
    data,
    reportType,
    className = '',
    disabled = false,
    label = 'Export'
}: ExportButtonProps) => {
    const [showDropdown, setShowDropdown] = useState(false);

    const exportOptions = getExportOptions(data, reportType);

    if (!exportOptions || exportOptions.length === 0) {
        return (
            <button
                className={`btn btn-outline-secondary btn-sm ${className}`}
                disabled={true}
            >
                <i className="la la-download me-1"></i>
                No Data to Export
            </button>
        );
    }

    const handleExportClick = (exportAction: () => void) => {
        exportAction();
        setShowDropdown(false);
    };

    return (
        <div className={`export-button-container position-relative ${className}`}>
            <div className="dropdown">
                <button
                    className="btn btn-outline-primary btn-sm dropdown-toggle"
                    type="button"
                    onClick={() => setShowDropdown(!showDropdown)}
                    disabled={disabled}
                >
                    <i className="la la-download me-1"></i>
                    {label}
                </button>

                {showDropdown && (
                    <div
                        className="dropdown-menu show position-absolute"
                        style={{ zIndex: 1050 }}
                    >
                        {exportOptions.map((option, index) => (
                            <button
                                key={index}
                                className="dropdown-item d-flex align-items-center"
                                onClick={() => handleExportClick(option.action)}
                            >
                                <i className={`la ${option.icon} me-2`}></i>
                                {option.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Click outside to close */}
            {showDropdown && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100"
                    style={{ zIndex: 1040 }}
                    onClick={() => setShowDropdown(false)}
                ></div>
            )}
        </div>
    );
};

export default ExportButton;
