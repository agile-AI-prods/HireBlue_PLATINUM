"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import ISO6391 from 'iso-639-1';

interface CandidateProfile {
    // Basic Information
    firstName: string;
    lastName: string;
    title: string;
    phone: string;
    location: string;
    about: string;
    ageRange: string;
    gender: string;
    profileImage: string;

    // License Information
    licenseNumber: string;
    licenseState: string;
    licenseType: string;
    licenseLevel: string; // Master, Journeyman, Apprentice, None
    licenseExpiry: string;

    // Experience & Skills
    experienceLevel: string;
    educationLevel: string;
    languages: string[];
    hourlyRate: number;
    availabilityStatus: string;
    yearsExperience: number;
    certifications: string[];
    preferredShifts: string[];
    maxCommuteMiles: number;
    otWeekendAvailability: boolean;
    softSkills: string[];
    workHistoryLast2: string;

    // Salary Information
    currentSalaryRange: string;
    currentSalaryType: string;
    expectedSalaryRange: string;
    expectedSalaryType: string;
    expectedSalaryMin: number;
    expectedSalaryMax: number;

    // Social Media
    socialLinkedIn: string;
    socialTwitter: string;
    socialFacebook: string;
    socialInstagram: string;
    socialYouTube: string;

    // Profile Status
    profileCompletion: number;
    profileCompletionStatus: string;
    isVerified: boolean;

    // Quadrant Scores
    intrinsicDriveScore: number;
    socialFulfillmentScore: number;
    stabilityScore: number;
    growthValuesScore: number;
    switchingIntentScore: number;

    // Missing advanced fields
    availabilityStartDate?: string;
    availabilityOTWeekend?: boolean;
    professionalSummary?: string;
    readinessTier?: string;
    contactReadiness?: string;
}

interface ComprehensiveProfileProps {
    onSaveSuccess?: () => void;
}

const ComprehensiveProfile: React.FC<ComprehensiveProfileProps> = ({ onSaveSuccess }) => {
    const { data: session } = useSession();
    const [profile, setProfile] = useState<CandidateProfile>({
        firstName: '',
        lastName: '',
        title: '',
        phone: '',
        location: '',
        about: '',
        ageRange: '26-35',
        gender: 'prefer_not_to_say',
        profileImage: '',
        licenseNumber: '',
        licenseState: 'TX',
        licenseType: 'Electrician',
        licenseLevel: 'Apprentice',
        licenseExpiry: '',
        experienceLevel: 'junior',
        educationLevel: 'bachelor',
        languages: [],
        hourlyRate: 0,
        availabilityStatus: 'available',
        yearsExperience: 0,
        certifications: [],
        preferredShifts: ['Day'],
        maxCommuteMiles: 25,
        otWeekendAvailability: false,
        softSkills: [],
        workHistoryLast2: '',
        currentSalaryRange: '',
        currentSalaryType: 'yearly',
        expectedSalaryRange: '',
        expectedSalaryType: 'yearly',
        expectedSalaryMin: 0,
        expectedSalaryMax: 0,
        socialLinkedIn: '',
        socialTwitter: '',
        socialFacebook: '',
        socialInstagram: '',
        socialYouTube: '',
        profileCompletion: 0,
        profileCompletionStatus: 'basic',
        isVerified: false,
        intrinsicDriveScore: 0,
        socialFulfillmentScore: 0,
        stabilityScore: 0,
        growthValuesScore: 0,
        switchingIntentScore: 0,

        // Missing advanced fields
        availabilityStartDate: '',
        availabilityOTWeekend: false,
        professionalSummary: '',
        readinessTier: 'now',
        contactReadiness: 'immediately'
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [languageSearch, setLanguageSearch] = useState('');
    const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

    useEffect(() => {
        if (session?.user?.id) {
            fetchProfile();
        }
    }, [session?.user?.id]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                const candidate = data.data;
                if (candidate) {
                    setProfile(prev => ({
                        ...prev,
                        firstName: candidate.firstName || '',
                        lastName: candidate.lastName || '',
                        title: candidate.title || '',
                        phone: candidate.phone || '',
                        location: candidate.location || '',
                        about: candidate.about || '',
                        ageRange: candidate.ageRange || '26-35',
                        gender: candidate.gender || 'prefer_not_to_say',
                        profileImage: candidate.profileImage || '',
                        licenseNumber: candidate.licenseNumber || '',
                        licenseState: candidate.licenseState || 'TX',
                        licenseType: candidate.licenseType || 'Electrician',
                        licenseExpiry: candidate.licenseExpiry ? new Date(candidate.licenseExpiry).toISOString().split('T')[0] : '',
                        experienceLevel: candidate.experienceLevel || 'junior',
                        educationLevel: candidate.educationLevel || 'bachelor',
                        languages: candidate.languages || [],
                        hourlyRate: candidate.hourlyRate || 0,
                        availabilityStatus: candidate.availabilityStatus || 'available',
                        currentSalaryRange: candidate.currentSalaryRange || '',
                        currentSalaryType: candidate.currentSalaryType || 'yearly',
                        expectedSalaryRange: candidate.expectedSalaryRange || '',
                        expectedSalaryType: candidate.expectedSalaryType || 'yearly',
                        expectedSalaryMin: Number(candidate.expectedSalaryMin) || 0,
                        expectedSalaryMax: Number(candidate.expectedSalaryMax) || 0,
                        socialLinkedIn: candidate.socialLinkedIn || '',
                        socialTwitter: candidate.socialTwitter || '',
                        socialFacebook: candidate.socialFacebook || '',
                        socialInstagram: candidate.socialInstagram || '',
                        socialYouTube: candidate.socialYouTube || '',
                        profileCompletion: candidate.profileCompletion || 0,
                        profileCompletionStatus: candidate.profileCompletionStatus || 'basic',
                        isVerified: candidate.isVerified || false,

                        // Missing advanced fields
                        availabilityStartDate: candidate.availabilityStartDate ? new Date(candidate.availabilityStartDate).toISOString().split('T')[0] : '',
                        availabilityOTWeekend: candidate.availabilityOTWeekend || false,
                        professionalSummary: candidate.professionalSummary || '',
                        readinessTier: candidate.readinessTier || 'now',
                        contactReadiness: candidate.contactReadiness || 'immediately'
                    }));
                }
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            setMessage({ type: 'error', text: 'Failed to load profile data' });
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = (field: keyof CandidateProfile, value: any) => {
        setProfile(prev => ({ ...prev, [field]: value }));
    };

    const handleLanguageAdd = (language: string) => {
        if (language && !profile.languages.includes(language)) {
            setProfile(prev => ({
                ...prev,
                languages: [...prev.languages, language]
            }));
        }
        setLanguageSearch('');
        setShowLanguageDropdown(false);
    };

    const removeLanguage = (language: string) => {
        setProfile(prev => ({
            ...prev,
            languages: prev.languages.filter(l => l !== language)
        }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        try {
            const payload = {
                ...profile,
                licenseExpiry: profile.licenseExpiry ? new Date(profile.licenseExpiry).toISOString() : null
            };

            const response = await fetch('/api/candidates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Failed to save profile');
            }

            setMessage({ type: 'success', text: 'Profile saved successfully!' });

            // Call the success callback if provided
            if (onSaveSuccess) {
                setTimeout(() => {
                    onSaveSuccess();
                }, 1500); // Give time to show success message
            }

            // Refresh the profile data
            await fetchProfile();
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Failed to save profile' });
        } finally {
            setSaving(false);
        }
    };

    const getAvailableLanguages = () => {
        const allLanguages = ISO6391.getAllNames().sort();
        if (!languageSearch) return allLanguages.slice(0, 10);
        return allLanguages.filter(lang =>
            lang.toLowerCase().includes(languageSearch.toLowerCase())
        ).slice(0, 10);
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading profile...</span>
                </div>
                <p className="mt-3 text-muted">Loading your profile...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="default-form">
            {/* Profile Header */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex align-items-center bg-light p-3 rounded dark:bg-gray-700">
                        <div className="profile-image me-3">
                            {profile.profileImage ? (
                                <Image
                                    src={profile.profileImage}
                                    alt="Profile"
                                    width={80}
                                    height={80}
                                    className="rounded-circle"
                                />
                            ) : (
                                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                    style={{ width: 80, height: 80, fontSize: '24px', fontWeight: 'bold' }}>
                                    {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
                                </div>
                            )}
                        </div>
                        <div className="flex-grow-1">
                            <h5 className="mb-1 dark:text-white">{profile.firstName} {profile.lastName}</h5>
                            <p className="text-muted mb-1">{profile.title || 'Job Title'}</p>
                            <div className="d-flex align-items-center gap-3">
                                <span className={`badge ${profile.profileCompletionStatus === 'application_ready' ? 'bg-success' :
                                    profile.profileCompletionStatus === 'basic' ? 'bg-warning' : 'bg-secondary'}`}>
                                    {profile.profileCompletion}% Complete
                                </span>
                                {profile.isVerified && (
                                    <span className="badge bg-info">
                                        <i className="la la-check-circle me-1"></i>Verified
                                    </span>
                                )}
                                <span className={`badge ${profile.availabilityStatus === 'available' ? 'bg-success' : 'bg-secondary'}`}>
                                    {profile.availabilityStatus}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Message Display */}
            {message && (
                <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'} mb-4`}>
                    {message.text}
                </div>
            )}

            {/* Basic Information Section */}
            <div className="card mb-4 dark:bg-gray-800">
                <div className="card-header dark:bg-gray-700">
                    <h6 className="mb-0 dark:text-white">
                        <i className="la la-user me-2"></i>Basic Information
                    </h6>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">First Name *</label>
                            <input
                                type="text"
                                value={profile.firstName}
                                onChange={(e) => updateProfile('firstName', e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Last Name *</label>
                            <input
                                type="text"
                                value={profile.lastName}
                                onChange={(e) => updateProfile('lastName', e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Job Title</label>
                            <input
                                type="text"
                                value={profile.title}
                                onChange={(e) => updateProfile('title', e.target.value)}
                                placeholder="e.g., Senior Electrician"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Phone</label>
                            <input
                                type="tel"
                                value={profile.phone}
                                onChange={(e) => updateProfile('phone', e.target.value)}
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Location</label>
                            <input
                                type="text"
                                value={profile.location}
                                onChange={(e) => updateProfile('location', e.target.value)}
                                placeholder="City, State"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Age Range</label>
                            <select
                                className="form-select"
                                value={profile.ageRange}
                                onChange={(e) => updateProfile('ageRange', e.target.value)}
                            >
                                <option value="18-25">18-25</option>
                                <option value="26-35">26-35</option>
                                <option value="36-45">36-45</option>
                                <option value="46-55">46-55</option>
                                <option value="56-65">56-65</option>
                                <option value="65+">65+</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Gender</label>
                            <select
                                className="form-select"
                                value={profile.gender}
                                onChange={(e) => updateProfile('gender', e.target.value)}
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                                <option value="prefer_not_to_say">Prefer not to say</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Availability Status</label>
                            <select
                                className="form-select"
                                value={profile.availabilityStatus}
                                onChange={(e) => updateProfile('availabilityStatus', e.target.value)}
                            >
                                <option value="available">Available</option>
                                <option value="employed">Currently Employed</option>
                                <option value="unavailable">Unavailable</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-12 col-md-12">
                            <label className="dark:text-white">About</label>
                            <textarea
                                value={profile.about}
                                onChange={(e) => updateProfile('about', e.target.value)}
                                rows={4}
                                placeholder="Tell us about yourself, your experience, and what you're looking for..."
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* License Information Section */}
            <div className="card mb-4 dark:bg-gray-800">
                <div className="card-header dark:bg-gray-700">
                    <h6 className="mb-0 dark:text-white">
                        <i className="la la-certificate me-2"></i>License Information
                    </h6>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="form-group col-lg-4 col-md-12">
                            <label className="dark:text-white">License Number</label>
                            <input
                                type="text"
                                value={profile.licenseNumber}
                                onChange={(e) => updateProfile('licenseNumber', e.target.value)}
                            />
                        </div>
                        <div className="form-group col-lg-4 col-md-12">
                            <label className="dark:text-white">License State</label>
                            <select
                                className="form-select"
                                value={profile.licenseState}
                                onChange={(e) => updateProfile('licenseState', e.target.value)}
                            >
                                <option value="TX">Texas</option>
                                <option value="OK">Oklahoma</option>
                                <option value="LA">Louisiana</option>
                                <option value="AR">Arkansas</option>
                                <option value="NM">New Mexico</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-4 col-md-12">
                            <label className="dark:text-white">License Type</label>
                            <select
                                className="form-select"
                                value={profile.licenseType}
                                onChange={(e) => updateProfile('licenseType', e.target.value)}
                            >
                                <option value="Electrician">Electrician</option>
                                <option value="Plumber">Plumber</option>
                                <option value="HVAC">HVAC Technician</option>
                                <option value="Welder">Welder</option>
                                <option value="General Contractor">General Contractor</option>
                                <option value="Nurse">Nurse</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">License Expiry Date</label>
                            <input
                                type="date"
                                value={profile.licenseExpiry}
                                onChange={(e) => updateProfile('licenseExpiry', e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Experience & Education Section */}
            <div className="card mb-4 dark:bg-gray-800">
                <div className="card-header dark:bg-gray-700">
                    <h6 className="mb-0 dark:text-white">
                        <i className="la la-briefcase me-2"></i>Experience & Education
                    </h6>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Experience Level</label>
                            <select
                                className="form-select"
                                value={profile.experienceLevel}
                                onChange={(e) => updateProfile('experienceLevel', e.target.value)}
                            >
                                <option value="">Select Experience Level</option>
                                <option value="fresh">Fresh/Entry Level</option>
                                <option value="junior">Junior (1-3 years)</option>
                                <option value="senior">Senior (4-8 years)</option>
                                <option value="expert">Expert (8+ years)</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Years of Experience *</label>
                            <input
                                type="number"
                                className="form-control"
                                value={profile.yearsExperience || ''}
                                onChange={(e) => updateProfile('yearsExperience', parseInt(e.target.value) || 0)}
                                min="0"
                                max="50"
                                placeholder="Enter total years of experience"
                            />
                            <small className="form-text text-muted">Total years of professional experience</small>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Education Level</label>
                            <select
                                className="form-select"
                                value={profile.educationLevel}
                                onChange={(e) => updateProfile('educationLevel', e.target.value)}
                            >
                                <option value="high_school">High School</option>
                                <option value="associate">Associate Degree</option>
                                <option value="bachelor">Bachelor's Degree</option>
                                <option value="master">Master's Degree</option>
                                <option value="doctorate">Doctorate</option>
                                <option value="trade">Trade School</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Hourly Rate ($/hr)</label>
                            <input
                                type="number"
                                step="0.50"
                                value={profile.hourlyRate}
                                onChange={(e) => updateProfile('hourlyRate', parseFloat(e.target.value) || 0)}
                                min="0"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Salary Information Section */}
            <div className="card mb-4 dark:bg-gray-800">
                <div className="card-header dark:bg-gray-700">
                    <h6 className="mb-0 dark:text-white">
                        <i className="la la-money me-2"></i>Salary Information
                    </h6>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Current Salary Range</label>
                            <input
                                type="text"
                                value={profile.currentSalaryRange}
                                onChange={(e) => updateProfile('currentSalaryRange', e.target.value)}
                                placeholder="e.g., 50k~70k"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Current Salary Type</label>
                            <select
                                className="form-select"
                                value={profile.currentSalaryType}
                                onChange={(e) => updateProfile('currentSalaryType', e.target.value)}
                            >
                                <option value="yearly">Yearly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Expected Salary Range</label>
                            <input
                                type="text"
                                value={profile.expectedSalaryRange}
                                onChange={(e) => updateProfile('expectedSalaryRange', e.target.value)}
                                placeholder="e.g., 60k~80k"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Expected Salary Type</label>
                            <select
                                className="form-select"
                                value={profile.expectedSalaryType}
                                onChange={(e) => updateProfile('expectedSalaryType', e.target.value)}
                            >
                                <option value="yearly">Yearly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Expected Salary Min ($/year) *</label>
                            <input
                                type="number"
                                className="form-control"
                                value={profile.expectedSalaryMin || ''}
                                onChange={(e) => updateProfile('expectedSalaryMin', parseInt(e.target.value) || 0)}
                                min="0"
                                step="1000"
                                placeholder="e.g., 50000"
                            />
                            <small className="form-text text-muted">Minimum expected annual salary</small>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Expected Salary Max ($/year) *</label>
                            <input
                                type="number"
                                className="form-control"
                                value={profile.expectedSalaryMax || ''}
                                onChange={(e) => updateProfile('expectedSalaryMax', parseInt(e.target.value) || 0)}
                                min="0"
                                step="1000"
                                placeholder="e.g., 80000"
                            />
                            <small className="form-text text-muted">Maximum expected annual salary</small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Languages Section */}
            <div className="card mb-4 dark:bg-gray-800">
                <div className="card-header dark:bg-gray-700">
                    <h6 className="mb-0 dark:text-white">
                        <i className="la la-language me-2"></i>Languages
                    </h6>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="form-group col-lg-12 col-md-12">
                            <label className="dark:text-white">Languages</label>
                            <div className="position-relative">
                                <input
                                    type="text"
                                    value={languageSearch}
                                    onChange={(e) => {
                                        setLanguageSearch(e.target.value);
                                        setShowLanguageDropdown(true);
                                    }}
                                    onFocus={() => setShowLanguageDropdown(true)}
                                    onBlur={() => setTimeout(() => setShowLanguageDropdown(false), 200)}
                                    placeholder="Type to search languages..."
                                    className="form-control"
                                />

                                {showLanguageDropdown && (
                                    <div className="dropdown-menu show w-100" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                        {getAvailableLanguages().map((lang, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                className="dropdown-item"
                                                onClick={() => handleLanguageAdd(lang)}
                                            >
                                                {lang}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Selected Languages */}
                            <div className="mt-2">
                                {profile.languages.map((language, index) => (
                                    <span key={index} className="badge bg-primary me-2 mb-2">
                                        {language}
                                        <button
                                            type="button"
                                            className="btn-close btn-close-white ms-2"
                                            style={{ fontSize: '10px' }}
                                            onClick={() => removeLanguage(language)}
                                        ></button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Professional Details Section */}
            <div className="card mb-4 dark:bg-gray-800">
                <div className="card-header dark:bg-gray-700">
                    <h6 className="mb-0 dark:text-white">
                        <i className="la la-user-tie me-2"></i>Professional Details
                    </h6>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="form-group col-lg-12 col-md-12">
                            <label className="dark:text-white">Professional Summary *</label>
                            <textarea
                                className="form-control"
                                rows={4}
                                value={profile.professionalSummary || ''}
                                onChange={(e) => updateProfile('professionalSummary', e.target.value)}
                                placeholder="Write a brief professional summary highlighting your experience, skills, and career goals..."
                            />
                            <small className="form-text text-muted">A concise overview of your professional background and objectives</small>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Availability Start Date *</label>
                            <input
                                type="date"
                                className="form-control"
                                value={profile.availabilityStartDate || ''}
                                onChange={(e) => updateProfile('availabilityStartDate', e.target.value)}
                            />
                            <small className="form-text text-muted">When can you start working?</small>
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Job Readiness Tier *</label>
                            <select
                                className="form-select"
                                value={profile.readinessTier || ''}
                                onChange={(e) => updateProfile('readinessTier', e.target.value)}
                            >
                                <option value="">Select Readiness Level</option>
                                <option value="immediately">Available Immediately</option>
                                <option value="1-week">Within 1 Week</option>
                                <option value="2-weeks">Within 2 Weeks</option>
                                <option value="1-month">Within 1 Month</option>
                                <option value="3-months">Within 3 Months</option>
                                <option value="exploring">Currently Exploring Options</option>
                            </select>
                            <small className="form-text text-muted">Your current job search readiness level</small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Social Media Section */}
            <div className="card mb-4 dark:bg-gray-800">
                <div className="card-header dark:bg-gray-700">
                    <h6 className="mb-0 dark:text-white">
                        <i className="la la-share-alt me-2"></i>Social Media
                    </h6>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">LinkedIn</label>
                            <input
                                type="url"
                                value={profile.socialLinkedIn}
                                onChange={(e) => updateProfile('socialLinkedIn', e.target.value)}
                                placeholder="https://linkedin.com/in/yourprofile"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Twitter</label>
                            <input
                                type="url"
                                value={profile.socialTwitter}
                                onChange={(e) => updateProfile('socialTwitter', e.target.value)}
                                placeholder="https://twitter.com/yourusername"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Facebook</label>
                            <input
                                type="url"
                                value={profile.socialFacebook}
                                onChange={(e) => updateProfile('socialFacebook', e.target.value)}
                                placeholder="https://facebook.com/yourprofile"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">Instagram</label>
                            <input
                                type="url"
                                value={profile.socialInstagram}
                                onChange={(e) => updateProfile('socialInstagram', e.target.value)}
                                placeholder="https://instagram.com/yourusername"
                            />
                        </div>
                        <div className="form-group col-lg-6 col-md-12">
                            <label className="dark:text-white">YouTube</label>
                            <input
                                type="url"
                                value={profile.socialYouTube}
                                onChange={(e) => updateProfile('socialYouTube', e.target.value)}
                                placeholder="https://youtube.com/yourchannel"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="row">
                <div className="col-lg-12">
                    <div className="d-flex gap-3">
                        <button
                            type="submit"
                            className="theme-btn btn-style-one"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <i className="la la-save me-2"></i>
                                    Save Profile
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            className="theme-btn btn-style-two"
                            onClick={fetchProfile}
                            disabled={loading || saving}
                        >
                            <i className="la la-refresh me-2"></i>
                            Reset Changes
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
};

export default ComprehensiveProfile;
