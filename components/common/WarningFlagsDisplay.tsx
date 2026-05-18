'use client';

import { MatchFlagsResult, MatchWarning } from '@/lib/matching/warningFlags';

interface WarningFlagsDisplayProps {
    flags: MatchFlagsResult;
    compact?: boolean;
    showCount?: boolean;
}

export default function WarningFlagsDisplay({
    flags,
    compact = false,
    showCount = true
}: WarningFlagsDisplayProps) {
    if (!flags.hasWarnings) {
        return compact ? (
            <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="text-sm">✅ No Issues</span>
            </div>
        ) : (
            <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                <div className="flex items-center">
                    <span className="text-green-600 dark:text-green-400 text-lg mr-2">✅</span>
                    <span className="text-sm font-medium text-green-700 dark:text-green-300">
                        No compatibility issues detected
                    </span>
                </div>
            </div>
        );
    }

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'critical': return '🚨';
            case 'high': return '⚠️';
            case 'medium': return '⚡';
            case 'low': return 'ℹ️';
            default: return '⚠️';
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return 'text-red-600 dark:text-red-400';
            case 'high': return 'text-orange-600 dark:text-orange-400';
            case 'medium': return 'text-yellow-600 dark:text-yellow-400';
            case 'low': return 'text-blue-600 dark:text-blue-400';
            default: return 'text-gray-600 dark:text-gray-400';
        }
    };

    if (compact) {
        return (
            <div className="flex items-center space-x-2">
                {flags.criticalCount > 0 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                        🚨 {flags.criticalCount}
                    </span>
                )}
                {flags.highCount > 0 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                        ⚠️ {flags.highCount}
                    </span>
                )}
                {flags.mediumCount > 0 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                        ⚡ {flags.mediumCount}
                    </span>
                )}
                {showCount && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                        {flags.warnings.length} issue{flags.warnings.length !== 1 ? 's' : ''}
                    </span>
                )}
            </div>
        );
    }

    return (
        <div className="warning-flags-display space-y-3">
            {/* Summary Header */}
            {showCount && (
                <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Compatibility Issues
                    </h4>
                    <div className="flex items-center space-x-2">
                        {flags.criticalCount > 0 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                Critical: {flags.criticalCount}
                            </span>
                        )}
                        {flags.highCount > 0 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                                High: {flags.highCount}
                            </span>
                        )}
                        {flags.mediumCount > 0 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                Medium: {flags.mediumCount}
                            </span>
                        )}
                    </div>
                </div>
            )}

            {/* Warning List */}
            <div className="space-y-2">
                {flags.warnings.map((warning, index) => (
                    <WarningItem key={index} warning={warning} />
                ))}
            </div>

            {/* Recommendations */}
            {flags.criticalCount > 0 && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                    <h5 className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
                        💡 Recommendations
                    </h5>
                    <div className="text-sm text-blue-600 dark:text-blue-400 space-y-1">
                        {flags.criticalCount > 0 && (
                            <div>• Address critical issues before proceeding with introduction</div>
                        )}
                        {flags.warnings.some(w => w.type === 'salary') && (
                            <div>• Discuss salary expectations and negotiate if possible</div>
                        )}
                        {flags.warnings.some(w => w.type === 'commute') && (
                            <div>• Consider remote work options or relocation assistance</div>
                        )}
                        {flags.warnings.some(w => w.type === 'license') && (
                            <div>• Verify license renewal plans before job start date</div>
                        )}
                        {flags.warnings.some(w => w.type === 'culture') && (
                            <div>• Schedule culture fit interview to discuss work style preferences</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

interface WarningItemProps {
    warning: MatchWarning;
}

function WarningItem({ warning }: WarningItemProps) {
    return (
        <div className={`p-3 border rounded-md ${warning.bgColor}`}>
            <div className="flex items-start space-x-3">
                <span className="text-lg flex-shrink-0">{warning.icon}</span>
                <div className="flex-1">
                    <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${warning.color}`}>
                            {warning.type.charAt(0).toUpperCase() + warning.type.slice(1)} Issue
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${warning.severity === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200' :
                                warning.severity === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200' :
                                    warning.severity === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200' :
                                        'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                            }`}>
                            {warning.severity.toUpperCase()}
                        </span>
                    </div>
                    <p className={`text-sm mt-1 ${warning.color}`}>
                        {warning.message}
                    </p>
                </div>
            </div>
        </div>
    );
}
