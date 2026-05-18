/**
 * Work History Utilities
 * Extract and format work history data for display in one-pagers and profiles
 */

export interface Experience {
    id: string;
    companyName: string;
    position: string;
    startDate: Date;
    endDate: Date | null;
    description?: string;
    isCurrentJob: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface FormattedEmployer {
    companyName: string;
    position: string;
    startDate: Date;
    endDate: Date | null;
    duration: string;
    isCurrentJob: boolean;
}

/**
 * Get the last 2 employers from experience array
 * Sorted by most recent first
 */
export function getLastTwoEmployers(experiences: Experience[]): FormattedEmployer[] {
    if (!experiences || experiences.length === 0) {
        return [];
    }

    // Sort by end date (most recent first), then by start date
    const sortedExperiences = [...experiences].sort((a, b) => {
        // Current jobs (no end date) should come first
        if (a.isCurrentJob && !b.isCurrentJob) return -1;
        if (!a.isCurrentJob && b.isCurrentJob) return 1;

        // If both have end dates, sort by end date (most recent first)
        if (a.endDate && b.endDate) {
            return new Date(b.endDate).getTime() - new Date(a.endDate).getTime();
        }

        // If one has end date and other doesn't, current job comes first
        if (!a.endDate && b.endDate) return -1;
        if (a.endDate && !b.endDate) return 1;

        // If neither has end date, sort by start date (most recent first)
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
    });

    // Take the first 2 (most recent)
    return sortedExperiences.slice(0, 2).map(exp => ({
        companyName: exp.companyName,
        position: exp.position,
        startDate: exp.startDate,
        endDate: exp.endDate,
        duration: formatDuration(exp.startDate, exp.endDate, exp.isCurrentJob),
        isCurrentJob: exp.isCurrentJob
    }));
}

/**
 * Format work history for Excel-style display
 * Example: "ABC Plumbing (2021-2023, Plumber), XYZ Construction (2019-2021, Apprentice)"
 */
export function formatWorkHistoryForExcel(experiences: Experience[]): string {
    const lastTwo = getLastTwoEmployers(experiences);

    if (lastTwo.length === 0) {
        return 'No work history available';
    }

    return lastTwo.map(emp => {
        const dateRange = emp.isCurrentJob
            ? `${formatYear(emp.startDate)}-Present`
            : `${formatYear(emp.startDate)}-${formatYear(emp.endDate)}`;

        return `${emp.companyName} (${dateRange}, ${emp.position})`;
    }).join(', ');
}

/**
 * Format work history for one-pager display
 * More detailed format with duration
 */
export function formatWorkHistoryForOnePager(experiences: Experience[]): Array<{
    company: string;
    position: string;
    period: string;
    duration: string;
}> {
    const lastTwo = getLastTwoEmployers(experiences);

    return lastTwo.map(emp => ({
        company: emp.companyName,
        position: emp.position,
        period: emp.isCurrentJob
            ? `${formatMonthYear(emp.startDate)} - Present`
            : `${formatMonthYear(emp.startDate)} - ${formatMonthYear(emp.endDate)}`,
        duration: emp.duration
    }));
}

/**
 * Calculate and format duration between two dates
 */
function formatDuration(startDate: Date, endDate: Date | null, isCurrentJob: boolean): string {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);

    if (years > 0 && months > 0) {
        return `${years} year${years > 1 ? 's' : ''}, ${months} month${months > 1 ? 's' : ''}`;
    } else if (years > 0) {
        return `${years} year${years > 1 ? 's' : ''}`;
    } else if (months > 0) {
        return `${months} month${months > 1 ? 's' : ''}`;
    } else {
        return 'Less than 1 month';
    }
}

/**
 * Format date to year only (e.g., "2023")
 */
function formatYear(date: Date | null): string {
    if (!date) return '';
    return new Date(date).getFullYear().toString();
}

/**
 * Format date to month/year (e.g., "Jan 2023")
 */
function formatMonthYear(date: Date | null): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
    });
}

/**
 * Calculate total years of experience from all jobs
 */
export function calculateTotalExperience(experiences: Experience[]): string {
    if (!experiences || experiences.length === 0) {
        return '0 years';
    }

    let totalDays = 0;

    experiences.forEach(exp => {
        const start = new Date(exp.startDate);
        const end = exp.endDate ? new Date(exp.endDate) : new Date();
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        totalDays += diffDays;
    });

    const totalYears = Math.floor(totalDays / 365);
    const remainingMonths = Math.floor((totalDays % 365) / 30);

    if (totalYears > 0 && remainingMonths > 0) {
        return `${totalYears} year${totalYears > 1 ? 's' : ''}, ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`;
    } else if (totalYears > 0) {
        return `${totalYears} year${totalYears > 1 ? 's' : ''}`;
    } else if (remainingMonths > 0) {
        return `${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`;
    } else {
        return 'Less than 1 month';
    }
}
