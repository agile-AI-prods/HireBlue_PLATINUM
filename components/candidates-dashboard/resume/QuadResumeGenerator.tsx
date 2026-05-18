'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface QuadResumeTemplate {
    sections: Array<{
        title: string;
        content: string[];
    }>;
    format: string;
}

interface CandidateData {
    firstName: string;
    lastName: string;
    title: string;
    phone: string;
    email: string;
    location: string;
    about: string;
    licenseType: string;
    licenseNumber: string;
    licenseState: string;
    experienceLevel: string;
    skills: string[];
    languages: string[];
    education: Array<{
        school: string;
        degree?: string;
        field?: string;
        startDate?: Date | null;
        endDate?: Date | null;
        isCurrent?: boolean;
        description?: string;
    }>;
    experience: Array<{
        company: string;
        title: string;
        location?: string;
        startDate?: Date | null;
        endDate?: Date | null;
        isCurrent?: boolean;
        description?: string;
    }>;
    tradeSpecificData?: Record<string, any>;
}

const QuadResumeGenerator = () => {
    const { data: session } = useSession();
    const [candidateData, setCandidateData] = useState<CandidateData | null>(null);
    const [resumeTemplate, setResumeTemplate] = useState<QuadResumeTemplate | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [generatedResume, setGeneratedResume] = useState<string>('');

    useEffect(() => {
        fetchCandidateData();
    }, [session]);

    const fetchCandidateData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates', {
                credentials: 'include'
            });

            if (response.ok) {
                const result = await response.json();
                setCandidateData(result.data);

                if (result.data?.licenseType) {
                    await fetchResumeTemplate(result.data.licenseType);
                }
            }
        } catch (error) {
            console.error('Error fetching candidate data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchResumeTemplate = async (licenseType: string) => {
        try {
            const response = await fetch(`/api/trade-config?workbook=trades&trade=${licenseType}`);
            if (response.ok) {
                const config = await response.json();
                setResumeTemplate(config.quadResume);
            }
        } catch (error) {
            console.error('Error fetching resume template:', error);
        }
    };

    const generateQuadResume = async () => {
        if (!candidateData) return;

        try {
            setGenerating(true);

            // Generate resume based on template and candidate data
            const resume = await buildResumeFromTemplate(candidateData, resumeTemplate);
            setGeneratedResume(resume);

        } catch (error) {
            console.error('Error generating resume:', error);
        } finally {
            setGenerating(false);
        }
    };

    const buildResumeFromTemplate = async (
        candidate: CandidateData,
        template: QuadResumeTemplate | null
    ): Promise<string> => {

        const sections = [
            // Header Section
            `${candidate.firstName} ${candidate.lastName}`,
            `${candidate.title}`,
            `${candidate.phone} | ${candidate.email}`,
            `${candidate.location}`,
            '',

            // Professional Summary
            '--- PROFESSIONAL SUMMARY ---',
            candidate.about || `Experienced ${candidate.licenseType} with ${candidate.experienceLevel} level expertise.`,
            '',

            // License & Certifications
            '--- LICENSE & CERTIFICATIONS ---',
            `${candidate.licenseType} License: ${candidate.licenseNumber} (${candidate.licenseState})`,
            ''
        ];

        // Skills Section
        if (candidate.skills && candidate.skills.length > 0) {
            sections.push(
                '--- CORE COMPETENCIES ---',
                candidate.skills.join(' • '),
                ''
            );
        }

        // Experience Section
        if (candidate.experience && candidate.experience.length > 0) {
            sections.push('--- PROFESSIONAL EXPERIENCE ---');

            candidate.experience.forEach(exp => {
                const startDate = exp.startDate ? new Date(exp.startDate).getFullYear() : 'Present';
                const endDate = exp.isCurrent ? 'Present' : (exp.endDate ? new Date(exp.endDate).getFullYear() : 'Present');

                sections.push(
                    `${exp.title} | ${exp.company}`,
                    `${startDate} - ${endDate}${exp.location ? ` | ${exp.location}` : ''}`,
                    exp.description || `Responsible for ${candidate.licenseType.toLowerCase()} duties and project completion.`,
                    ''
                );
            });
        }

        // Education Section
        if (candidate.education && candidate.education.length > 0) {
            sections.push('--- EDUCATION ---');

            candidate.education.forEach(edu => {
                const endDate = edu.isCurrent ? 'Present' : (edu.endDate ? new Date(edu.endDate).getFullYear() : '');

                sections.push(
                    `${edu.degree || 'Certificate'} ${edu.field ? `in ${edu.field}` : ''}`,
                    `${edu.school}${endDate ? ` | ${endDate}` : ''}`,
                    ''
                );
            });
        }

        // Trade-Specific Section (from trade configuration)
        if (candidate.tradeSpecificData && template?.sections) {
            sections.push('--- TRADE SPECIALIZATIONS ---');

            template.sections.forEach(section => {
                if (section.content && section.content.length > 0) {
                    sections.push(
                        `${section.title}:`,
                        ...section.content.map(item => `• ${item}`),
                        ''
                    );
                }
            });
        }

        // Languages
        if (candidate.languages && candidate.languages.length > 0) {
            sections.push(
                '--- LANGUAGES ---',
                candidate.languages.join(', '),
                ''
            );
        }

        return sections.join('\n');
    };

    const downloadResume = () => {
        if (!generatedResume || !candidateData) return;

        const blob = new Blob([generatedResume], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${candidateData.firstName}_${candidateData.lastName}_${candidateData.licenseType}_Resume.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const copyToClipboard = async () => {
        if (!generatedResume) return;

        try {
            await navigator.clipboard.writeText(generatedResume);
            alert('Resume copied to clipboard!');
        } catch (error) {
            console.error('Failed to copy resume:', error);
        }
    };

    if (loading) {
        return (
            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                <div className="widget-title">
                    <h4 className="dark:text-white">Quad Resume Generator</h4>
                </div>
                <div className="widget-content text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2 text-muted">Loading your profile data...</p>
                </div>
            </div>
        );
    }

    if (!candidateData) {
        return (
            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                <div className="widget-title">
                    <h4 className="dark:text-white">Quad Resume Generator</h4>
                </div>
                <div className="widget-content">
                    <div className="alert alert-warning">
                        <i className="la la-exclamation-triangle me-2"></i>
                        Unable to load your profile data. Please complete your onboarding first.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="ls-widget dark:bg-gray-800 dark:text-white">
            <div className="widget-title">
                <h4 className="dark:text-white">Quad Resume Generator</h4>
                <p className="text-muted dark:text-gray-400">
                    Generate a trade-specific resume optimized for {candidateData.licenseType} positions
                </p>
            </div>

            <div className="widget-content">
                {!generatedResume ? (
                    <div className="text-center py-4">
                        <div className="mb-4">
                            <i className="la la-file-text text-primary" style={{ fontSize: '4rem' }}></i>
                            <h5 className="dark:text-white mt-3">Generate Your Professional Resume</h5>
                            <p className="text-muted dark:text-gray-400">
                                Create a customized resume based on your trade specialization and the latest industry standards.
                            </p>
                        </div>

                        <div className="resume-preview-info mb-4">
                            <h6 className="dark:text-white mb-3">Resume Will Include:</h6>
                            <div className="row">
                                <div className="col-md-6">
                                    <ul className="list-unstyled text-start">
                                        <li className="mb-2"><i className="la la-check text-success me-2"></i>Professional Summary</li>
                                        <li className="mb-2"><i className="la la-check text-success me-2"></i>License & Certifications</li>
                                        <li className="mb-2"><i className="la la-check text-success me-2"></i>Core Competencies</li>
                                    </ul>
                                </div>
                                <div className="col-md-6">
                                    <ul className="list-unstyled text-start">
                                        <li className="mb-2"><i className="la la-check text-success me-2"></i>Work Experience</li>
                                        <li className="mb-2"><i className="la la-check text-success me-2"></i>Education & Training</li>
                                        <li className="mb-2"><i className="la la-check text-success me-2"></i>Trade Specializations</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <button
                            className="btn btn-primary btn-lg"
                            onClick={generateQuadResume}
                            disabled={generating}
                        >
                            {generating ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Generating Resume...
                                </>
                            ) : (
                                <>
                                    <i className="la la-magic me-2"></i>
                                    Generate My Resume
                                </>
                            )}
                        </button>
                    </div>
                ) : (
                    <div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="dark:text-white mb-0">Generated Resume</h6>
                            <div className="btn-group">
                                <button
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={copyToClipboard}
                                >
                                    <i className="la la-copy me-1"></i>
                                    Copy
                                </button>
                                <button
                                    className="btn btn-outline-success btn-sm"
                                    onClick={downloadResume}
                                >
                                    <i className="la la-download me-1"></i>
                                    Download
                                </button>
                                <button
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => setGeneratedResume('')}
                                >
                                    <i className="la la-refresh me-1"></i>
                                    Regenerate
                                </button>
                            </div>
                        </div>

                        <div className="resume-preview">
                            <textarea
                                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                                rows={25}
                                value={generatedResume}
                                onChange={(e) => setGeneratedResume(e.target.value)}
                                style={{ fontFamily: 'monospace' }}
                            />
                        </div>

                        <div className="alert alert-info mt-3">
                            <i className="la la-info-circle me-2"></i>
                            <strong>Tip:</strong> You can edit the resume above before copying or downloading.
                            This template follows industry best practices for {candidateData.licenseType} professionals.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuadResumeGenerator;

