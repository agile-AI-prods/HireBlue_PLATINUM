"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

interface SmartApplicationPanelProps {
    jobId: string;
    job: any;
}

export default function SmartApplicationPanel({ jobId, job }: SmartApplicationPanelProps) {
    const { data: session } = useSession();
    const [candidateProfile, setCandidateProfile] = useState<any>(null);
    const [hasApplied, setHasApplied] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.role === 'candidate') {
            fetchCandidateData();
        } else {
            setIsLoading(false);
        }
    }, [session, jobId]);

    const fetchCandidateData = async () => {
        try {
            const [profileResponse, applicationResponse] = await Promise.all([
                fetch('/api/candidates/profile'),
                fetch(`/api/applications/check?jobId=${jobId}`)
            ]);

            if (profileResponse.ok) {
                const profile = await profileResponse.json();
                setCandidateProfile(profile);
            }

            if (applicationResponse.ok) {
                const applicationData = await applicationResponse.json();
                setHasApplied(applicationData.hasApplied);
            }
        } catch (error) {
            console.error('Failed to fetch candidate data:', error);
        }
        setIsLoading(false);
    };

    if (session?.user?.role !== 'candidate' || isLoading) {
        return null;
    }

    if (hasApplied) {
        return (
            <div className="sidebar-widget application-status-widget">
                <h4 className="widget-title">Application Status</h4>
                <div className="widget-content">
                    <div className="status-applied">
                        <div className="status-icon">✅</div>
                        <h6>Application Submitted</h6>
                        <p>You have already applied for this position.</p>
                        <Link
                            href="/candidates-dashboard/applied-jobs"
                            className="theme-btn btn-style-three"
                        >
                            View Application
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const getProfileCompletionStatus = () => {
        if (!candidateProfile) return { complete: false, percentage: 0 };

        const completion = candidateProfile.profileCompletion || 0;
        return {
            complete: completion >= 80,
            percentage: completion,
            readyForApplication: candidateProfile.profileCompletionStatus === 'application_ready'
        };
    };

    const profileStatus = getProfileCompletionStatus();

    return (
        <div className="sidebar-widget smart-application-widget">
            <h4 className="widget-title">🚀 Apply for This Job</h4>
            <div className="widget-content">

                {!profileStatus.complete && (
                    <div className="profile-warning">
                        <div className="warning-icon">⚠️</div>
                        <h6>Complete Your Profile</h6>
                        <p>Profile is {profileStatus.percentage}% complete. Complete it to maximize your chances!</p>
                        <Link
                            href="/candidates-dashboard/onboarding"
                            className="theme-btn btn-style-three mb-3"
                        >
                            Complete Profile
                        </Link>
                    </div>
                )}

                <div className="application-options">
                    <div className="smart-apply-option">
                        <div className="option-header">
                            <h6>🧙‍♂️ Smart Application</h6>
                            <span className="recommended-badge">Recommended</span>
                        </div>
                        <ul className="benefits-list">
                            <li>✨ Personalized match analysis</li>
                            <li>📊 Success strategy guidance</li>
                            <li>🎯 Optimized application content</li>
                            <li>📈 35% higher response rate</li>
                        </ul>
                        <Link
                            href={`/jobs/${jobId}/apply/wizard`}
                            className="theme-btn btn-style-one w-100 mb-3"
                        >
                            Start Smart Application
                        </Link>
                    </div>

                    <div className="quick-apply-option">
                        <div className="option-header">
                            <h6>⚡ Quick Apply</h6>
                        </div>
                        <p className="option-description">
                            Submit your application immediately with current profile
                        </p>
                        <button
                            className="theme-btn btn-style-three w-100"
                            data-bs-toggle="modal"
                            data-bs-target="#applyJobModal"
                        >
                            Quick Apply
                        </button>
                    </div>
                </div>

                <div className="application-tips">
                    <h6>💡 Application Tips</h6>
                    <ul className="tips-list">
                        <li>Applications with cover letters get 40% more responses</li>
                        <li>Complete profiles are 3x more likely to be contacted</li>
                        <li>Best time to apply: Tuesday-Thursday, 10am-2pm</li>
                    </ul>
                </div>


            </div>
        </div>
    );
}
