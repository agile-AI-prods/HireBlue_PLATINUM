/**
 * Match Notification Service
 * Handles sending email notifications for new matches
 */

import { SendGridService } from '../sendgrid';
import { generateMatchNotificationHTML, generateMatchNotificationText, MatchNotificationData } from '../email-templates/matchNotification';

export interface NotificationRecipient {
    email: string;
    name: string;
    userType: 'candidate' | 'employer' | 'recruiter';
}

export interface MatchData {
    matchScore: number;
    candidateId: string;
    candidateName: string;
    jobId: string;
    jobTitle: string;
    companyName?: string;
    trade: string;
    location: string;
    candidateSalaryRange?: string;
    jobSalaryRange?: string;
}

export class MatchNotificationService {
    private sendGridService: typeof SendGridService;
    private baseUrl: string;

    constructor() {
        this.sendGridService = SendGridService;
        this.baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    }

    /**
     * Send match notification to candidate
     */
    async notifyCandidate(
        candidate: NotificationRecipient,
        matchData: MatchData
    ): Promise<boolean> {
        const templateData: MatchNotificationData = {
            recipientName: candidate.name,
            matchScore: matchData.matchScore,
            jobTitle: matchData.jobTitle,
            companyName: matchData.companyName,
            trade: matchData.trade,
            location: matchData.location,
            salaryRange: matchData.jobSalaryRange,
            matchUrl: `${this.baseUrl}/candidates-dashboard/jobs/${matchData.jobId}`,
            dashboardUrl: `${this.baseUrl}/candidates-dashboard/dashboard`,
        };

        const htmlContent = generateMatchNotificationHTML(templateData);
        const textContent = generateMatchNotificationText(templateData);

        const result = await this.sendGridService.sendEmail({
            to: candidate.email,
            subject: `🎯 ${matchData.matchScore}% Match Found: ${matchData.jobTitle}`,
            html: htmlContent,
            text: textContent,
        });

        return result.success;
    }

    /**
     * Send match notification to employer
     */
    async notifyEmployer(
        employer: NotificationRecipient,
        matchData: MatchData
    ): Promise<boolean> {
        const templateData: MatchNotificationData = {
            recipientName: employer.name,
            matchScore: matchData.matchScore,
            candidateName: matchData.candidateName,
            trade: matchData.trade,
            location: matchData.location,
            salaryRange: matchData.candidateSalaryRange,
            matchUrl: `${this.baseUrl}/employers-dashboard/candidates/${matchData.candidateId}`,
            dashboardUrl: `${this.baseUrl}/employers-dashboard/dashboard`,
        };

        const htmlContent = generateMatchNotificationHTML(templateData);
        const textContent = generateMatchNotificationText(templateData);

        const result = await this.sendGridService.sendEmail({
            to: employer.email,
            subject: `🎯 ${matchData.matchScore}% Match Found: ${matchData.candidateName}`,
            html: htmlContent,
            text: textContent,
        });

        return result.success;
    }

    /**
     * Send match notification to recruiter
     */
    async notifyRecruiter(
        recruiter: NotificationRecipient,
        matchData: MatchData
    ): Promise<boolean> {
        const templateData: MatchNotificationData = {
            recipientName: recruiter.name,
            matchScore: matchData.matchScore,
            candidateName: matchData.candidateName,
            jobTitle: matchData.jobTitle,
            companyName: matchData.companyName,
            trade: matchData.trade,
            location: matchData.location,
            salaryRange: matchData.jobSalaryRange || matchData.candidateSalaryRange,
            matchUrl: `${this.baseUrl}/recruiters-dashboard/matches/${matchData.candidateId}/${matchData.jobId}`,
            dashboardUrl: `${this.baseUrl}/recruiters-dashboard/dashboard`,
        };

        const htmlContent = generateMatchNotificationHTML(templateData);
        const textContent = generateMatchNotificationText(templateData);

        const result = await this.sendGridService.sendEmail({
            to: recruiter.email,
            subject: `🎯 New ${matchData.matchScore}% Match: ${matchData.candidateName} ↔ ${matchData.jobTitle}`,
            html: htmlContent,
            text: textContent,
        });

        return result.success;
    }

    /**
     * Send batch match notifications
     */
    async sendBatchNotifications(
        matches: Array<{
            candidate: NotificationRecipient;
            employer: NotificationRecipient;
            recruiter?: NotificationRecipient;
            matchData: MatchData;
        }>
    ): Promise<{
        successful: number;
        failed: number;
        errors: string[];
    }> {
        let successful = 0;
        let failed = 0;
        const errors: string[] = [];

        for (const match of matches) {
            try {
                // Only notify if match score is high enough (>= 70%)
                if (match.matchData.matchScore >= 70) {
                    // Notify candidate
                    const candidateNotified = await this.notifyCandidate(
                        match.candidate,
                        match.matchData
                    );
                    if (candidateNotified) successful++;
                    else failed++;

                    // Notify employer
                    const employerNotified = await this.notifyEmployer(
                        match.employer,
                        match.matchData
                    );
                    if (employerNotified) successful++;
                    else failed++;

                    // Notify recruiter if assigned
                    if (match.recruiter) {
                        const recruiterNotified = await this.notifyRecruiter(
                            match.recruiter,
                            match.matchData
                        );
                        if (recruiterNotified) successful++;
                        else failed++;
                    }
                }
            } catch (error) {
                failed++;
                errors.push(`Failed to notify for match ${match.matchData.candidateId}-${match.matchData.jobId}: ${error}`);
            }
        }

        return { successful, failed, errors };
    }
}

// Export singleton instance
export const matchNotificationService = new MatchNotificationService();

