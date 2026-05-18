"use client";

interface IntroductionStatsProps {
    summary: {
        total: number;
        pending: number;
        accepted: number;
        rejected: number;
        contacted: number;
        offered: number;
        hired: number;
    };
}

const IntroductionStats = ({ summary }: IntroductionStatsProps) => {
    const stats = [
        {
            label: 'Total Introductions',
            value: summary.total,
            icon: 'la-handshake',
            color: 'bg-blue-500',
            textColor: 'text-blue-600',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
        {
            label: 'Pending Review',
            value: summary.pending,
            icon: 'la-clock',
            color: 'bg-yellow-500',
            textColor: 'text-yellow-600',
            bgColor: 'bg-yellow-50 dark:bg-yellow-900/20'
        },
        {
            label: 'Accepted',
            value: summary.accepted,
            icon: 'la-check-circle',
            color: 'bg-green-500',
            textColor: 'text-green-600',
            bgColor: 'bg-green-50 dark:bg-green-900/20'
        },
        {
            label: 'Offered',
            value: summary.offered,
            icon: 'la-file-contract',
            color: 'bg-purple-500',
            textColor: 'text-purple-600',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        },
        {
            label: 'Hired',
            value: summary.hired,
            icon: 'la-trophy',
            color: 'bg-emerald-500',
            textColor: 'text-emerald-600',
            bgColor: 'bg-emerald-50 dark:bg-emerald-900/20'
        },
        {
            label: 'Contacted',
            value: summary.contacted,
            icon: 'la-comment',
            color: 'bg-blue-500',
            textColor: 'text-blue-600',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
        {
            label: 'Passed',
            value: summary.rejected,
            icon: 'la-times-circle',
            color: 'bg-red-500',
            textColor: 'text-red-600',
            bgColor: 'bg-red-50 dark:bg-red-900/20'
        }
    ];

    return (
        <div className="row">
            {stats.map((stat, index) => (
                <div key={index} className="col-xl col-lg-4 col-md-6 col-sm-6">
                    <div className={`ls-widget p-4 rounded-lg ${stat.bgColor}`}>
                        <div className="flex items-center">
                            <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center mr-4`}>
                                <i className={`la ${stat.icon} text-white text-xl`}></i>
                            </div>
                            <div>
                                <h3 className={`text-2xl font-bold ${stat.textColor} dark:text-gray-100`}>
                                    {stat.value}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {stat.label}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default IntroductionStats;
