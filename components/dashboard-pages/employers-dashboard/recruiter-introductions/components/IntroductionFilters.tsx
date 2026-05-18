"use client";

interface IntroductionFiltersProps {
    statusFilter: string;
    onStatusFilterChange: (status: string) => void;
    onRefresh: () => void;
}

const IntroductionFilters = ({ statusFilter, onStatusFilterChange, onRefresh }: IntroductionFiltersProps) => {
    const statusOptions = [
        { value: 'all', label: 'All Introductions', icon: 'la-list' },
        { value: 'pending', label: 'Pending Review', icon: 'la-clock' },
        { value: 'accepted', label: 'Accepted', icon: 'la-check-circle' },
        { value: 'offered', label: 'Offered', icon: 'la-file-contract' },
        { value: 'hired', label: 'Hired', icon: 'la-trophy' },
        { value: 'contacted', label: 'Contacted', icon: 'la-comment' },
        { value: 'rejected', label: 'Passed', icon: 'la-times-circle' }
    ];

    return (
        <div className="ls-widget dark:bg-gray-800 dark:text-white">
            <div className="widget-content p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    {/* Status Filter Buttons */}
                    <div className="flex flex-wrap gap-2">
                        {statusOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => onStatusFilterChange(option.value)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === option.value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                            >
                                <i className={`la ${option.icon}`}></i>
                                {option.label}
                            </button>
                        ))}
                    </div>

                    {/* Refresh Button */}
                    <button
                        onClick={onRefresh}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
                        title="Refresh introductions"
                    >
                        <i className="la la-sync-alt"></i>
                        Refresh
                    </button>
                </div>
            </div>
        </div>
    );
};

export default IntroductionFilters;
