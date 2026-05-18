"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import TradeSpecificForm from './TradeSpecificForm';
import QuadrantAssessment from './QuadrantAssessment';
import WorkHistorySkills from './WorkHistorySkills';

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

interface OnboardingData {
  // Step 1: Basic Info
  firstName: string;
  lastName: string;
  title: string;
  phone: string;
  email: string;
  location: string;
  zipCode: string;
  about: string;
  ageRange: string;
  gender: string;

  // Step 2: License & Trade
  licenseNumber: string;
  licenseState: string;
  licenseType: string;
  licenseLevel: string;
  // tradeSpecificData: Record<string, any>;

  // Step 3: Experience & Skills
  educationLevel: string;
  experienceLevel: string;
  trainingCertifications: string;
  yearsExperience: number;
  certifications: string[];

  // Step 4: Availability & Salary
  preferredShifts: string[];
  hourlyRate: number;
  currentSalaryRange: string;
  currentSalaryMin: number;
  currentSalaryMax: number;
  currentSalaryType: string;
  expectedSalaryRange: string;
  expectedSalaryMin: number;
  expectedSalaryMax: number;
  expectedSalaryType: string;
  maxCommuteMiles: number;
  availabilityStartDate: string;
  otWeekendAvailability: boolean;

  // Step 5: Trade-Specific Data
  tradeSpecificData: Record<string, any>;

  // Step 6: Quadrant Assessment
  quadrantAnswers: Record<string, number>;
  quadrantScores: {
    intrinsic: number;
    growth: number;
    stability: number;
    switching: number;
  };

  // Step 7: Work History & Skills
  workHistory: string;
  softSkills: string[];
  contactReadiness: string;

  // Step 8: Compliance & Review
  compliance: {
    smsConsent: boolean;
    emailConsent: boolean;
    privacyPolicy: boolean;
    termsOfService: boolean;
  };

  // Legacy fields for backward compatibility
  fitAnswers: Record<string, string>;
  intrinsicDriveScore: number;
  socialFulfillmentScore: number;
  stabilityScore: number;
  growthValuesScore: number;
  switchingIntentScore: number;
}

export default function OnboardingWizard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<OnboardingData>({
    firstName: '',
    lastName: '',
    title: '',
    phone: '',
    email: '',
    location: '',
    zipCode: '',
    about: '',
    ageRange: '26-35',
    gender: 'prefer_not_to_say',
    licenseNumber: '',
    licenseState: 'TX',
    licenseType: 'Electrician',
    licenseLevel: 'Apprentice',
    educationLevel: 'bachelor',
    experienceLevel: 'junior',
    trainingCertifications: '',
    yearsExperience: 0,
    certifications: [],
    preferredShifts: ['Day'],
    hourlyRate: 0,
    currentSalaryRange: '30k~50k',
    currentSalaryMin: 30000,
    currentSalaryMax: 50000,
    currentSalaryType: 'yearly',
    expectedSalaryRange: '50k~80k',
    expectedSalaryMin: 50000,
    expectedSalaryMax: 80000,
    expectedSalaryType: 'yearly',
    maxCommuteMiles: 25,
    availabilityStartDate: '',
    otWeekendAvailability: false,
    tradeSpecificData: {},
    quadrantAnswers: {},
    quadrantScores: {
      intrinsic: 0,
      growth: 0,
      stability: 0,
      switching: 0
    },
    workHistory: '',
    softSkills: [],
    contactReadiness: '',
    compliance: {
      smsConsent: false,
      emailConsent: false,
      privacyPolicy: false,
      termsOfService: false,
    },
    fitAnswers: {},
    intrinsicDriveScore: 0,
    socialFulfillmentScore: 0,
    stabilityScore: 0,
    growthValuesScore: 0,
    switchingIntentScore: 0
  });

  const steps = [
    { id: 1, label: 'Basic Info' },
    { id: 2, label: 'License & Trade' },
    { id: 3, label: 'Experience & Skills' },
    { id: 4, label: 'Availability & Salary' },
    { id: 5, label: 'Trade-Specific Data' },
    { id: 6, label: 'Quadrant Assessment' },
    { id: 7, label: 'Work History & Skills' },
    { id: 8, label: 'Compliance & Review' }
  ];

  const updateData = (field: keyof OnboardingData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (stepNumber: Step): boolean => {
    switch (stepNumber) {
      case 1:
        return !!(data.firstName && data.lastName && data.phone && data.location && data.zipCode && data.ageRange && data.gender);
      case 2:
        return !!(data.licenseNumber && data.licenseState && data.licenseType);
      case 3:
        return data.experienceLevel !== '';
      case 4:
        return data.hourlyRate > 0 && !!data.expectedSalaryRange;
      case 5:
        return true; // Trade-specific data is optional
      case 6:
        return Object.keys(data.quadrantAnswers).length >= 16; // All 16 questions answered
      case 7:
        return !!(data.workHistory && data.softSkills.length > 0 && data.contactReadiness);
      case 8:
        return data.compliance.privacyPolicy && data.compliance.termsOfService;
      default:
        return false;
    }
  };

  const next = async () => {
    if (!validateStep(step)) {
      setError('Please fill in all required fields');
      return;
    }
    setError(null);
    if (step < 8) {
      setStep((s) => (s + 1) as Step);
    }
  };

  const prev = () => setStep((s) => (Math.max(1, s - 1) as Step));

  const completeProfile = async () => {
    setSaving(true);
    try {
      // Transform data to match schema field names
      const transformedData = {
        ...data,
        // Map UI fields to schema fields
        availabilityOTWeekend: data.otWeekendAvailability,
        workHistoryLast2: data.workHistory,
        professionalSummary: data.about,
        // Remove old field names
        otWeekendAvailability: undefined,
        workHistory: undefined,
        about: undefined
      };

      // Save candidate data
      const response = await fetch('/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(transformedData),
      });

      if (response.ok) {
        router.push('/candidates-dashboard/dashboard');
      } else {
        throw new Error('Failed to save profile');
      }
    } catch (error) {
      setError('Failed to complete profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const completionPercentage = Math.round((step / 8) * 100);

  return (
    <div className="ls-widget dark:bg-[var(--card-bg)] dark:text-white">
      <div className="tabs-box p-4">
        <div className="widget-title"><h4 className="dark:text-white">Candidate Onboarding</h4></div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="progress" style={{ height: 8 }}>
            <div className="progress-bar" role="progressbar" style={{ width: `${completionPercentage}%` }}></div>
          </div>
          <div className="d-flex justify-content-between mt-2 small">
            <span className="dark:text-white">Step {step} of 8</span>
            <span className="dark:text-white">
              {step === 1 && 'Basic Info'}
              {step === 2 && 'License & Trade'}
              {step === 3 && 'Experience & Skills'}
              {step === 4 && 'Availability & Salary'}
              {step === 5 && 'Trade-Specific Data'}
              {step === 6 && 'Quadrant Assessment'}
              {step === 7 && 'Work History & Skills'}
              {step === 8 && 'Compliance & Review'}
            </span>
            <span className="text-muted">Profile {completionPercentage}% Complete</span>
          </div>
        </div>

        {error && <div className="ui-danger mb-3 dark:text-red-400">{error}</div>}

        {/* Step Content */}
        {step === 1 && (
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label dark:text-white">First Name *</label>
              <input
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="John"
                value={data.firstName}
                onChange={(e) => updateData('firstName', e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Last Name *</label>
              <input
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="Doe"
                value={data.lastName}
                onChange={(e) => updateData('lastName', e.target.value)}
                required
              />
            </div>
            <div className="col-md-12">
              <label className="form-label dark:text-white">Professional Title *</label>
              <input
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="e.g., Senior Electrician"
                value={data.title}
                onChange={(e) => updateData('title', e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Phone *</label>
              <input
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="(555) 555-5555"
                value={data.phone}
                onChange={(e) => updateData('phone', e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Location *</label>
              <input
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="City, ST"
                value={data.location}
                onChange={(e) => updateData('location', e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">ZIP Code *</label>
              <input
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="12345"
                value={data.zipCode}
                onChange={(e) => updateData('zipCode', e.target.value)}
                required
                maxLength={5}
                pattern="[0-9]{5}"
              />
              <small className="text-muted dark:text-gray-400">Used for accurate distance calculations</small>
            </div>
            <div className="col-12">
              <label className="form-label dark:text-white">About / Professional Summary</label>
              <textarea
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="Tell us about yourself..."
                rows={4}
                value={data.about}
                onChange={(e) => updateData('about', e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label dark:text-white">License Number *</label>
              <input
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="123456"
                value={data.licenseNumber}
                onChange={(e) => updateData('licenseNumber', e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label dark:text-white">State *</label>
              <select
                className="form-select dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={data.licenseState}
                onChange={(e) => updateData('licenseState', e.target.value)}
                required
              >
                <option value="TX">TX</option>
                <option value="OK">OK</option>
                <option value="LA">LA</option>
                <option value="AR">AR</option>
                <option value="NM">NM</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label dark:text-white">Type *</label>
              <select
                className="form-select dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={data.licenseType}
                onChange={(e) => updateData('licenseType', e.target.value)}
                required
              >
                <option value="Electrician">Electrician</option>
                <option value="Plumber">Plumber</option>
                <option value="Welder">Welder</option>
                <option value="HVAC">HVAC</option>
                <option value="CDL">CDL</option>
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label dark:text-white">Experience Level *</label>
              <select
                className="form-select dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={data.experienceLevel}
                onChange={(e) => updateData('experienceLevel', e.target.value)}
                required
              >
                <option value="fresh">Fresh Graduate (0-1 years)</option>
                <option value="junior">Junior (1-3 years)</option>
                <option value="senior">Senior (3-7 years)</option>
                <option value="expert">Expert (7+ years)</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Years of Experience</label>
              <input
                type="number"
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                min="0"
                max="50"
                value={data.yearsExperience}
                onChange={(e) => updateData('yearsExperience', parseInt(e.target.value) || 0)}
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label dark:text-white">Hourly Rate ($/hr) *</label>
              <input
                type="number"
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="25.00"
                min="0"
                step="0.5"
                value={data.hourlyRate}
                onChange={(e) => updateData('hourlyRate', parseFloat(e.target.value) || 0)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Expected Salary Range *</label>
              <input
                type="text"
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                placeholder="50k~80k"
                value={data.expectedSalaryRange}
                onChange={(e) => updateData('expectedSalaryRange', e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Max Commute (miles)</label>
              <input
                type="number"
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                min="0"
                max="200"
                value={data.maxCommuteMiles}
                onChange={(e) => updateData('maxCommuteMiles', parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Availability Start Date</label>
              <input
                type="date"
                className="form-control dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={data.availabilityStartDate}
                onChange={(e) => updateData('availabilityStartDate', e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label dark:text-white">Overtime/Weekend Availability</label>
              <div className="form-check mt-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="otWeekend"
                  checked={data.otWeekendAvailability}
                  onChange={(e) => updateData('otWeekendAvailability', e.target.checked)}
                />
                <label className="form-check-label dark:text-white" htmlFor="otWeekend">
                  I am willing to work overtime and weekends
                </label>
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="row g-3">
            <div className="col-12">
              <h6 className="mb-3 dark:text-white">Trade-Specific Information</h6>
              <p className="text-muted small mb-3 dark:text-gray-400">
                Provide specific details about your {data.licenseType} experience and preferences.
              </p>
            </div>
            <div className="col-12">
              <TradeSpecificForm
                trade={data.licenseType}
                data={data.tradeSpecificData}
                onChange={(tradeData) => setData(prev => ({ ...prev, tradeSpecificData: tradeData }))}
              />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="row g-3">
            <div className="col-12">
              <QuadrantAssessment
                data={data}
                onChange={(field: string, value: any) => updateData(field as keyof OnboardingData, value)}
              />
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="row g-3">
            <div className="col-12">
              <WorkHistorySkills
                data={data}
                onChange={(field: string, value: any) => updateData(field as keyof OnboardingData, value)}
              />
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="row g-3">
            <div className="col-12">
              <h6 className="mb-3 dark:text-white">Compliance & Review</h6>
              <p className="text-muted small mb-3 dark:text-gray-400">
                Review your profile information and accept the terms to complete your registration.
              </p>
            </div>

            {/* Profile Summary */}
            <div className="col-12">
              <div className="card dark:bg-gray-700 dark:border-gray-600">
                <div className="card-body">
                  <h6 className="card-title mb-3 dark:text-white">Profile Summary</h6>
                  <div className="row">
                    <div className="col-md-6">
                      <p className="mb-2"><strong>Name:</strong> {data.firstName} {data.lastName}</p>
                      <p className="mb-2"><strong>Title:</strong> {data.title}</p>
                      <p className="mb-2"><strong>License:</strong> {data.licenseType} - {data.licenseLevel}</p>
                      <p className="mb-2"><strong>Experience:</strong> {data.yearsExperience} years</p>
                    </div>
                    <div className="col-md-6">
                      <p className="mb-2"><strong>Location:</strong> {data.location}</p>
                      <p className="mb-2"><strong>Expected Salary:</strong> {data.expectedSalaryRange}</p>
                      <p className="mb-2"><strong>Commute:</strong> {data.maxCommuteMiles} miles</p>
                      <p className="mb-2"><strong>Availability:</strong> {data.availabilityStartDate || 'Immediate'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Compliance and Consent */}
            <div className="col-12">
              <div className="card dark:bg-gray-700 dark:border-gray-600">
                <div className="card-body">
                  <h6 className="card-title mb-3 dark:text-white">Terms & Consent</h6>
                  <div className="row g-3">
                    <div className="col-12">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="privacyPolicy"
                          checked={data.compliance.privacyPolicy}
                          onChange={(e) => setData(prev => ({
                            ...prev,
                            compliance: { ...prev.compliance, privacyPolicy: e.target.checked }
                          }))}
                        />
                        <label className="form-check-label dark:text-white" htmlFor="privacyPolicy">
                          I agree to the Privacy Policy *
                        </label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="termsOfService"
                          checked={data.compliance.termsOfService}
                          onChange={(e) => setData(prev => ({
                            ...prev,
                            compliance: { ...prev.compliance, termsOfService: e.target.checked }
                          }))}
                        />
                        <label className="form-check-label dark:text-white" htmlFor="termsOfService">
                          I agree to the Terms of Service *
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="d-flex justify-content-between mt-4">
          <button
            className="theme-btn btn-style-three dark:bg-gray-600 dark:text-white dark:border-gray-500"
            onClick={prev}
            disabled={step === 1}
          >
            Back
          </button>

          <div className="d-flex gap-2">
            {step < 8 ? (
              <button
                className="theme-btn btn-style-one dark:bg-blue-600 dark:text-white dark:border-blue-500"
                onClick={next}
              >
                Next
              </button>
            ) : (
              <button
                className="theme-btn btn-style-one dark:bg-blue-600 dark:text-white dark:border-blue-500"
                onClick={completeProfile}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Complete Profile'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
