"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface ApplicationWizardProps {
    job: any;
}

interface MatchAnalysis {
    overallScore: number;
    breakdown: {
        motivationAlignment: number;
        wageAlignment: number;
        commuteCompatibility: number;
        shiftCompatibility: number;
        certificationBonus: number;
        urgencyBonus: number;
    };
    insights: string[];
    recommendation: string;
    competitiveness: string;
}

interface ApplicationData {
    coverLetter: string;
    availability: string;
    salaryExpectation: number;
    relocateWillingness: boolean;
    additionalInfo: string;
    questionsForEmployer: string[];
}

export function ApplicationWizard({ job }: ApplicationWizardProps) {
    const router = useRouter();
    const { data: session } = useSession();
    const [currentStep, setCurrentStep] = useState(1);
    const [matchAnalysis, setMatchAnalysis] = useState<MatchAnalysis | null>(null);
    const [applicationData, setApplicationData] = useState<ApplicationData>({
        coverLetter: '',
        availability: '',
        salaryExpectation: 0,
        relocateWillingness: false,
        additionalInfo: '',
        questionsForEmployer: []
    });
    const [isLoading, setIsLoading] = useState(false);
    const [candidateProfile, setCandidateProfile] = useState<any>(null);

    const steps = [
        { number: 1, title: 'Match Analysis', description: 'See how well you fit this role' },
        { number: 2, title: 'Profile Review', description: 'Ensure your profile is complete' },
        { number: 3, title: 'Application Details', description: 'Tailor your application' },
        { number: 4, title: 'Success Strategy', description: 'Tips to stand out' },
        { number: 5, title: 'Submit', description: 'Final review and send' }
    ];

    useEffect(() => {
        fetchCandidateProfile();
    }, []);

    useEffect(() => {
        if (candidateProfile && currentStep === 1) {
            calculateMatchScore();
        }
    }, [candidateProfile, currentStep]);

    const fetchCandidateProfile = async () => {
        try {
            const response = await fetch('/api/candidates/profile');
            if (response.ok) {
                const profile = await response.json();
                setCandidateProfile(profile);
            }
        } catch (error) {
            console.error('Failed to fetch candidate profile:', error);
        }
    };

    const calculateMatchScore = async () => {
        if (!candidateProfile || !job.employerId) return;

        setIsLoading(true);
        try {
            const response = await fetch('/api/matching/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    candidateId: candidateProfile.id,
                    employerId: job.employerId,
                    jobId: job.id
                })
            });

            if (response.ok) {
                const analysis = await response.json();
                setMatchAnalysis(analysis);
            }
        } catch (error) {
            console.error('Failed to calculate match score:', error);
        }
        setIsLoading(false);
    };

    const handleNext = () => {
        if (currentStep < steps.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleSubmitApplication = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jobId: job.id,
                    ...applicationData,
                    fitScore: matchAnalysis?.overallScore
                })
            });

            if (response.ok) {
                router.push('/candidates-dashboard/applied-jobs?success=true');
            }
        } catch (error) {
            console.error('Failed to submit application:', error);
        }
        setIsLoading(false);
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return renderMatchAnalysis();
            case 2:
                return renderProfileReview();
            case 3:
                return renderApplicationDetails();
            case 4:
                return renderSuccessStrategy();
            case 5:
                return renderSubmitReview();
            default:
                return null;
        }
    };

    const renderMatchAnalysis = () => (
        <div className="match-analysis">
            {isLoading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Analyzing your fit for this position...</p>
                </div>
            ) : matchAnalysis ? (
                <>
                    <div className="overall-score">
                        <div className={`score-circle ${getScoreClass(matchAnalysis.overallScore)}`}>
                            <span className="score">{matchAnalysis.overallScore}%</span>
                            <span className="label">Match Score</span>
                        </div>
                        <div className="score-interpretation">
                            <h4>{matchAnalysis.recommendation}</h4>
                            <p className={`competitiveness ${matchAnalysis.competitiveness.toLowerCase()}`}>
                                Market Competition: {matchAnalysis.competitiveness}
                            </p>
                        </div>
                    </div>

                    <div className="breakdown-chart">
                        <h5>Match Breakdown</h5>
                        <div className="breakdown-bars">
                            {Object.entries(matchAnalysis.breakdown).map(([key, value]) => (
                                <div key={key} className="breakdown-item">
                                    <div className="breakdown-label">{formatBreakdownLabel(key)}</div>
                                    <div className="breakdown-bar">
                                        <div
                                            className="breakdown-fill"
                                            style={{ width: `${value}%` }}
                                        ></div>
                                    </div>
                                    <div className="breakdown-value">{value}%</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="insights">
                        <h5>💡 Key Insights</h5>
                        <ul className="insights-list">
                            {matchAnalysis.insights.map((insight, index) => (
                                <li key={index}>{insight}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="improvement-tips">
                        <h5>🚀 Ways to Improve Your Application</h5>
                        {getImprovementTips(matchAnalysis.breakdown).map((tip, index) => (
                            <div key={index} className="tip-card">
                                <div className="tip-icon">{tip.icon}</div>
                                <div className="tip-content">
                                    <h6>{tip.title}</h6>
                                    <p>{tip.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="error-state">
                    <p>Unable to calculate match score. Please try again.</p>
                </div>
            )}
        </div>
    );

    const renderProfileReview = () => (
        <div className="profile-review">
            <h4>📋 Profile Completeness Check</h4>

            <div className="completeness-items">
                <div className={`item ${candidateProfile?.firstName ? 'complete' : 'incomplete'}`}>
                    <div className="item-icon">
                        {candidateProfile?.firstName ? '✅' : '❌'}
                    </div>
                    <div className="item-content">
                        <h6>Basic Information</h6>
                        <p>Name, contact details, location</p>
                    </div>
                </div>

                <div className={`item ${candidateProfile?.licenseNumber ? 'complete' : 'incomplete'}`}>
                    <div className="item-icon">
                        {candidateProfile?.licenseNumber ? '✅' : '❌'}
                    </div>
                    <div className="item-content">
                        <h6>License Information</h6>
                        <p>Trade license number and status</p>
                    </div>
                </div>


                <div className={`item ${candidateProfile?.hourlyRate ? 'complete' : 'incomplete'}`}>
                    <div className="item-icon">
                        {candidateProfile?.hourlyRate ? '✅' : '❌'}
                    </div>
                    <div className="item-content">
                        <h6>Salary Expectations</h6>
                        <p>Current and expected salary ranges</p>
                    </div>
                </div>
            </div>

            <div className="profile-score">
                <div className="score-display">
                    Profile Completion: {candidateProfile?.profileCompletion || 0}%
                </div>
                {(candidateProfile?.profileCompletion || 0) < 80 && (
                    <div className="completion-warning">
                        <p>⚠️ Complete your profile to increase your chances by up to 40%</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderApplicationDetails = () => (
        <div className="application-details">
            <div className="form-section">
                <h5>Cover Letter</h5>
                <div className="smart-suggestions">
                    <p>💡 Based on your match analysis, emphasize:</p>
                    <ul>
                        {getSmartSuggestions(matchAnalysis).map((suggestion, index) => (
                            <li key={index}>{suggestion}</li>
                        ))}
                    </ul>
                </div>
                <textarea
                    placeholder="Write a compelling cover letter that highlights your strengths..."
                    rows={8}
                    value={applicationData.coverLetter}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, coverLetter: e.target.value }))}
                />
            </div>

            <div className="form-section">
                <h5>Availability</h5>
                <select
                    value={applicationData.availability}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, availability: e.target.value }))}
                >
                    <option value="">When can you start?</option>
                    <option value="immediately">Immediately</option>
                    <option value="2weeks">2 weeks notice</option>
                    <option value="1month">1 month</option>
                    <option value="negotiable">Negotiable</option>
                </select>
            </div>

            <div className="form-section">
                <h5>Salary Expectation</h5>
                <input
                    type="number"
                    placeholder="Annual salary expectation"
                    value={applicationData.salaryExpectation || ''}
                    onChange={(e) => setApplicationData(prev => ({
                        ...prev,
                        salaryExpectation: parseInt(e.target.value) || 0
                    }))}
                />
                {job.salaryMin && job.salaryMax && (
                    <div className="salary-guide">
                        Job Range: ${job.salaryMin?.toLocaleString()} - ${job.salaryMax?.toLocaleString()}
                    </div>
                )}
            </div>

            <div className="form-section">
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        checked={applicationData.relocateWillingness}
                        onChange={(e) => setApplicationData(prev => ({
                            ...prev,
                            relocateWillingness: e.target.checked
                        }))}
                    />
                    I am willing to relocate for this position
                </label>
            </div>
        </div>
    );

    const renderSuccessStrategy = () => (
        <div className="success-strategy">
            <h4>🎯 Your Success Strategy</h4>

            <div className="strategy-cards">
                <div className="strategy-card">
                    <h5>🔥 Your Strongest Assets</h5>
                    <ul>
                        {getStrongestAssets(matchAnalysis).map((asset, index) => (
                            <li key={index}>{asset}</li>
                        ))}
                    </ul>
                </div>

                <div className="strategy-card">
                    <h5>⚠️ Address These Gaps</h5>
                    <ul>
                        {getGapsToAddress(matchAnalysis).map((gap, index) => (
                            <li key={index}>{gap}</li>
                        ))}
                    </ul>
                </div>

                <div className="strategy-card">
                    <h5>📞 Interview Preparation</h5>
                    <ul>
                        <li>Research {job.employer?.companyName}'s recent projects</li>
                        <li>Prepare examples of {job.trade} experience</li>
                        <li>Practice discussing your fit assessment results</li>
                        <li>Prepare questions about career growth opportunities</li>
                    </ul>
                </div>

                <div className="strategy-card">
                    <h5>📈 Market Position</h5>
                    <p>
                        Competition level: <strong>{matchAnalysis?.competitiveness}</strong>
                    </p>
                    <p>
                        {getMarketPositionAdvice(matchAnalysis?.competitiveness || 'Medium')}
                    </p>
                </div>
            </div>
        </div>
    );

    const renderSubmitReview = () => (
        <div className="submit-review">
            <h4>📋 Final Review</h4>

            <div className="review-sections">
                <div className="review-section">
                    <h5>Match Score</h5>
                    <div className="review-value">{matchAnalysis?.overallScore}% - {matchAnalysis?.recommendation}</div>
                </div>

                <div className="review-section">
                    <h5>Availability</h5>
                    <div className="review-value">{applicationData.availability}</div>
                </div>

                <div className="review-section">
                    <h5>Salary Expectation</h5>
                    <div className="review-value">${applicationData.salaryExpectation?.toLocaleString()}</div>
                </div>

                <div className="review-section">
                    <h5>Cover Letter Preview</h5>
                    <div className="review-value preview">{applicationData.coverLetter.substring(0, 200)}...</div>
                </div>
            </div>

            <div className="final-tips">
                <h5>🚀 Before You Submit</h5>
                <div className="checklist">
                    <label className="checkbox-label">
                        <input type="checkbox" />
                        Double-checked all information for accuracy
                    </label>
                    <label className="checkbox-label">
                        <input type="checkbox" />
                        Reviewed cover letter for typos
                    </label>
                    <label className="checkbox-label">
                        <input type="checkbox" />
                        Set up job alerts for similar positions
                    </label>
                </div>
            </div>
        </div>
    );

    // Helper functions
    const getScoreClass = (score: number) => {
        if (score >= 85) return 'excellent';
        if (score >= 70) return 'good';
        if (score >= 55) return 'moderate';
        return 'poor';
    };

    const formatBreakdownLabel = (key: string) => {
        const labels: Record<string, string> = {
            motivationAlignment: 'Cultural Fit',
            wageAlignment: 'Salary Match',
            commuteCompatibility: 'Location',
            shiftCompatibility: 'Schedule',
            certificationBonus: 'Qualifications',
            urgencyBonus: 'Availability'
        };
        return labels[key] || key;
    };

    const getImprovementTips = (breakdown: any) => {
        const tips = [];

        if (breakdown.motivationAlignment < 70) {
            tips.push({
                icon: '🎯',
                title: 'Improve Cultural Fit',
                description: 'Highlight experiences that show alignment with company values'
            });
        }

        if (breakdown.wageAlignment < 60) {
            tips.push({
                icon: '💰',
                title: 'Flexible on Salary',
                description: 'Consider showing flexibility in compensation discussions'
            });
        }

        if (breakdown.commuteCompatibility < 50) {
            tips.push({
                icon: '🗺️',
                title: 'Address Location',
                description: 'Mention willingness to relocate or discuss remote work options'
            });
        }

        return tips;
    };

    const getSmartSuggestions = (analysis: MatchAnalysis | null) => {
        if (!analysis) return [];

        const suggestions = [];

        if (analysis.breakdown.motivationAlignment >= 80) {
            suggestions.push('Your strong cultural alignment with this company');
        }

        if (analysis.breakdown.certificationBonus >= 70) {
            suggestions.push('Your relevant certifications and licenses');
        }

        if (analysis.breakdown.urgencyBonus >= 80) {
            suggestions.push('Your immediate availability');
        }

        return suggestions;
    };

    const getStrongestAssets = (analysis: MatchAnalysis | null) => {
        if (!analysis) return [];

        const assets = [];
        const breakdown = analysis.breakdown;

        if (breakdown.motivationAlignment >= 75) assets.push('Strong cultural fit');
        if (breakdown.certificationBonus >= 70) assets.push('Excellent qualifications');
        if (breakdown.urgencyBonus >= 80) assets.push('Immediate availability');
        if (breakdown.wageAlignment >= 70) assets.push('Salary expectations align');

        return assets;
    };

    const getGapsToAddress = (analysis: MatchAnalysis | null) => {
        if (!analysis) return [];

        const gaps = [];
        const breakdown = analysis.breakdown;

        if (breakdown.motivationAlignment < 60) gaps.push('Address cultural fit concerns');
        if (breakdown.commuteCompatibility < 50) gaps.push('Discuss location/commute options');
        if (breakdown.shiftCompatibility < 60) gaps.push('Show flexibility on schedule');

        return gaps;
    };

    const getMarketPositionAdvice = (competitiveness: string) => {
        switch (competitiveness.toLowerCase()) {
            case 'high':
                return 'This is a competitive market. Apply quickly and follow up proactively.';
            case 'medium':
                return 'Good opportunity with moderate competition. Focus on your unique strengths.';
            case 'low':
                return 'Great opportunity! You have a strong chance with this application.';
            default:
                return 'Focus on highlighting your best qualifications.';
        }
    };

    return (
        <div className="application-wizard">
            {/* Progress Steps */}
            <div className="wizard-steps">
                {steps.map((step) => (
                    <div
                        key={step.number}
                        className={`step ${currentStep === step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''
                            }`}
                    >
                        <div className="step-number">{step.number}</div>
                        <div className="step-content">
                            <div className="step-title">{step.title}</div>
                            <div className="step-description">{step.description}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Step Content */}
            <div className="wizard-content">
                <div className="step-header">
                    <h3>{steps[currentStep - 1].title}</h3>
                    <p>{steps[currentStep - 1].description}</p>
                </div>

                <div className="step-body">
                    {renderStep()}
                </div>
            </div>

            {/* Navigation */}
            <div className="wizard-navigation">
                <button
                    type="button"
                    className="theme-btn btn-style-three"
                    onClick={handleBack}
                    disabled={currentStep === 1}
                >
                    ← Back
                </button>

                <div className="step-indicator">
                    Step {currentStep} of {steps.length}
                </div>

                {currentStep < steps.length ? (
                    <button
                        type="button"
                        className="theme-btn btn-style-one"
                        onClick={handleNext}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Loading...' : 'Next →'}
                    </button>
                ) : (
                    <button
                        type="button"
                        className="theme-btn btn-style-one"
                        onClick={handleSubmitApplication}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Submitting...' : 'Submit Application'}
                    </button>
                )}
            </div>
        </div>
    );
}
