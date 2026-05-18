/**
 * One-Pager PDF Generator
 * Creates downloadable match summaries and quad resumes
 */

import jsPDF from 'jspdf';
import { formatWorkHistoryForOnePager } from '@/lib/utils/experienceUtils';

export interface CandidateOnePagerData {
    name: string;
    trade: string;
    location: string;
    yearsExperience: number;
    expectedSalary: string;
    certifications: string[];
    quadrantScores: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
    softSkills: string[];
    availability: string;
    workHistory: string;
    experiences?: Array<{
        id: string;
        companyName: string;
        position: string;
        startDate: Date;
        endDate: Date | null;
        isCurrentJob: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    topMatches?: Array<{
        jobTitle: string;
        company: string;
        matchScore: number;
    }>;
}

export interface EmployerOnePagerData {
    jobTitle: string;
    companyName: string;
    location: string;
    salaryRange: string;
    trade: string;
    benefits: string[];
    quadrantScores: {
        qIntrinsic: number;
        qGrowth: number;
        qStability: number;
        qSwitching: number;
    };
    urgency: string;
    companySize: string;
    topMatches?: Array<{
        candidateName: string;
        trade: string;
        matchScore: number;
    }>;
}

export class OnePagerGenerator {
    /**
     * Generate Candidate One-Pager PDF
     */
    generateCandidateOnePager(data: CandidateOnePagerData): jsPDF {
        const pdf = new jsPDF();
        let y = 20;

        // Header
        pdf.setFillColor(99, 102, 241);
        pdf.rect(0, 0, 210, 40, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.text('CANDIDATE PROFILE', 105, 15, { align: 'center' });
        pdf.setFontSize(18);
        pdf.text(data.name, 105, 28, { align: 'center' });

        y = 50;
        pdf.setTextColor(0, 0, 0);

        // Basic Info
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Basic Information', 20, y);
        y += 8;

        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Trade: ${data.trade}`, 20, y);
        y += 6;
        pdf.text(`Location: ${data.location}`, 20, y);
        y += 6;
        pdf.text(`Experience: ${data.yearsExperience} years`, 20, y);
        y += 6;
        pdf.text(`Expected Salary: ${data.expectedSalary}`, 20, y);
        y += 6;
        pdf.text(`Availability: ${data.availability}`, 20, y);
        y += 12;

        // Certifications
        if (data.certifications.length > 0) {
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Certifications', 20, y);
            y += 8;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            data.certifications.slice(0, 5).forEach(cert => {
                pdf.text(`• ${cert}`, 25, y);
                y += 5;
            });
            y += 7;
        }

        // Quadrant Scores (Radar Chart - simplified text version)
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Quadrant Profile', 20, y);
        y += 8;

        const quadrants = [
            { label: 'Intrinsic Drive', score: data.quadrantScores.qIntrinsic },
            { label: 'Growth Values', score: data.quadrantScores.qGrowth },
            { label: 'Stability', score: data.quadrantScores.qStability },
            { label: 'Social Fulfillment', score: data.quadrantScores.qSwitching },
        ];

        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        quadrants.forEach(q => {
            const barWidth = (q.score / 5) * 60;
            pdf.setFillColor(99, 102, 241);
            pdf.rect(85, y - 3, barWidth, 4, 'F');
            pdf.text(`${q.label}:`, 20, y);
            pdf.text(`${q.score.toFixed(1)}/5`, 150, y);
            y += 7;
        });
        y += 5;

        // Soft Skills
        if (data.softSkills.length > 0) {
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Soft Skills', 20, y);
            y += 8;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            const skills = data.softSkills.slice(0, 8).join(', ');
            const skillsLines = pdf.splitTextToSize(skills, 170);
            skillsLines.forEach((line: string) => {
                pdf.text(line, 20, y);
                y += 5;
            });
            y += 7;
        }

        // Work History (Last 2 Employers)
        if (data.experiences && data.experiences.length > 0) {
            const workHistory = formatWorkHistoryForOnePager(data.experiences);
            if (workHistory.length > 0) {
                pdf.setFontSize(14);
                pdf.setFont('helvetica', 'bold');
                pdf.text('Recent Work History', 20, y);
                y += 8;

                pdf.setFontSize(10);
                pdf.setFont('helvetica', 'normal');
                workHistory.forEach((job, index) => {
                    pdf.setFont('helvetica', 'bold');
                    pdf.text(`${index + 1}. ${job.company}`, 20, y);
                    y += 5;
                    pdf.setFont('helvetica', 'normal');
                    pdf.text(`   Position: ${job.position}`, 20, y);
                    y += 5;
                    pdf.text(`   Period: ${job.period}`, 20, y);
                    y += 5;
                    pdf.text(`   Duration: ${job.duration}`, 20, y);
                    y += 8;
                });
            }
        } else if (data.workHistory) {
            // Fallback to text-based work history
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Work History', 20, y);
            y += 8;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            const historyLines = pdf.splitTextToSize(data.workHistory, 170);
            historyLines.forEach((line: string) => {
                pdf.text(line, 20, y);
                y += 5;
            });
            y += 7;
        }

        // Top Matches
        if (data.topMatches && data.topMatches.length > 0) {
            if (y > 240) {
                pdf.addPage();
                y = 20;
            }

            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Top Job Matches', 20, y);
            y += 8;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            data.topMatches.slice(0, 5).forEach(match => {
                pdf.setFont('helvetica', 'bold');
                pdf.text(`${match.jobTitle} - ${match.company}`, 20, y);
                pdf.setFont('helvetica', 'normal');

                // Match score badge
                const scoreColor = match.matchScore >= 85 ? [16, 185, 129] :
                    match.matchScore >= 70 ? [59, 130, 246] : [245, 158, 11];
                pdf.setFillColor(...(scoreColor as [number, number, number]));
                pdf.roundedRect(160, y - 4, 30, 6, 2, 2, 'F');
                pdf.setTextColor(255, 255, 255);
                pdf.text(`${match.matchScore}% Match`, 175, y, { align: 'center' });
                pdf.setTextColor(0, 0, 0);

                y += 10;
            });
        }

        // Footer
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        pdf.text('Generated by HireBlue - Skilled Trades Recruitment Platform', 105, 285, { align: 'center' });
        pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 105, 290, { align: 'center' });

        return pdf;
    }

    /**
     * Generate Employer One-Pager PDF
     */
    generateEmployerOnePager(data: EmployerOnePagerData): jsPDF {
        const pdf = new jsPDF();
        let y = 20;

        // Header
        pdf.setFillColor(16, 185, 129);
        pdf.rect(0, 0, 210, 40, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.text('JOB OPPORTUNITY', 105, 15, { align: 'center' });
        pdf.setFontSize(18);
        pdf.text(data.jobTitle, 105, 28, { align: 'center' });

        y = 50;
        pdf.setTextColor(0, 0, 0);

        // Company Info
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Company Information', 20, y);
        y += 8;

        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Company: ${data.companyName}`, 20, y);
        y += 6;
        pdf.text(`Location: ${data.location}`, 20, y);
        y += 6;
        pdf.text(`Trade: ${data.trade}`, 20, y);
        y += 6;
        pdf.text(`Salary Range: ${data.salaryRange}`, 20, y);
        y += 6;
        pdf.text(`Company Size: ${data.companySize}`, 20, y);
        y += 6;
        pdf.text(`Hiring Urgency: ${data.urgency}`, 20, y);
        y += 12;

        // Benefits
        if (data.benefits.length > 0) {
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Benefits Offered', 20, y);
            y += 8;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            data.benefits.slice(0, 6).forEach(benefit => {
                pdf.text(`✓ ${benefit}`, 25, y);
                y += 5;
            });
            y += 7;
        }

        // Company Culture Profile
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Company Culture Profile', 20, y);
        y += 8;

        const quadrants = [
            { label: 'Intrinsic Motivation', score: data.quadrantScores.qIntrinsic },
            { label: 'Growth Opportunities', score: data.quadrantScores.qGrowth },
            { label: 'Job Stability', score: data.quadrantScores.qStability },
            { label: 'Team Dynamics', score: data.quadrantScores.qSwitching },
        ];

        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        quadrants.forEach(q => {
            const barWidth = (q.score / 5) * 60;
            pdf.setFillColor(16, 185, 129);
            pdf.rect(95, y - 3, barWidth, 4, 'F');
            pdf.text(`${q.label}:`, 20, y);
            pdf.text(`${q.score.toFixed(1)}/5`, 160, y);
            y += 7;
        });
        y += 5;

        // Top Candidates
        if (data.topMatches && data.topMatches.length > 0) {
            if (y > 220) {
                pdf.addPage();
                y = 20;
            }

            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Top Candidate Matches', 20, y);
            y += 8;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            data.topMatches.slice(0, 5).forEach((match, index) => {
                pdf.setFont('helvetica', 'bold');
                pdf.text(`${index + 1}. ${match.candidateName} - ${match.trade}`, 20, y);
                pdf.setFont('helvetica', 'normal');

                // Match score badge
                const scoreColor = match.matchScore >= 85 ? [16, 185, 129] :
                    match.matchScore >= 70 ? [59, 130, 246] : [245, 158, 11];
                pdf.setFillColor(...(scoreColor as [number, number, number]));
                pdf.roundedRect(160, y - 4, 30, 6, 2, 2, 'F');
                pdf.setTextColor(255, 255, 255);
                pdf.text(`${match.matchScore}% Match`, 175, y, { align: 'center' });
                pdf.setTextColor(0, 0, 0);

                y += 10;
            });
        }

        // Footer
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        pdf.text('Generated by HireBlue - Skilled Trades Recruitment Platform', 105, 285, { align: 'center' });
        pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 105, 290, { align: 'center' });

        return pdf;
    }

    /**
     * Download PDF
     */
    downloadPDF(pdf: jsPDF, filename: string): void {
        pdf.save(filename);
    }
}

// Export singleton instance
export const onePagerGenerator = new OnePagerGenerator();

