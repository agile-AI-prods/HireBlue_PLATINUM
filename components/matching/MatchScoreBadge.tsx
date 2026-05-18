/**
 * Match Score Badge Component
 * Displays match score with color coding
 */

interface MatchScoreBadgeProps {
    score: number;
    size?: 'sm' | 'md' | 'lg';
}

export default function MatchScoreBadge({ score, size = 'md' }: MatchScoreBadgeProps) {
    const getScoreColor = (score: number) => {
        if (score >= 90) return 'bg-green-500 text-white';
        if (score >= 80) return 'bg-green-400 text-white';
        if (score >= 70) return 'bg-yellow-400 text-gray-900';
        if (score >= 60) return 'bg-orange-400 text-white';
        return 'bg-red-400 text-white';
    };

    const getSizeClasses = (size: string) => {
        switch (size) {
            case 'sm': return 'px-2 py-1 text-xs';
            case 'lg': return 'px-4 py-2 text-lg';
            default: return 'px-3 py-1 text-sm';
        }
    };

    return (
        <span className={`inline-flex items-center rounded-full font-medium ${getScoreColor(score)} ${getSizeClasses(size)}`}>
            {Math.round(score)}%
        </span>
    );
}