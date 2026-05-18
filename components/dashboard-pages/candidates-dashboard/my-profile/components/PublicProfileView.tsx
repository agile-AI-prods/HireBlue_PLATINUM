"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";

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
    licenseExpiry: string;

    // Experience & Skills
    experienceLevel: string;
    educationLevel: string;
    languages: string[];
    hourlyRate: number;
    availabilityStatus: string;
    yearsExperience: number;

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

    // Professional Details
    availabilityStartDate?: string;
    professionalSummary?: string;
    readinessTier?: string;
}

interface PublicProfileViewProps {
    onEditClick: () => void;
}

const PublicProfileView: React.FC<PublicProfileViewProps> = ({ onEditClick }) => {
    const { data: session } = useSession();
    const [profile, setProfile] = useState<CandidateProfile | null>(null);
    const [loading, setLoading] = useState(true);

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
                    setProfile({
                        firstName: candidate.firstName || '',
                        lastName: candidate.lastName || '',
                        title: candidate.title || '',
                        phone: candidate.phone || '',
                        location: candidate.location || '',
                        about: candidate.about || '',
                        ageRange: candidate.ageRange || '',
                        gender: candidate.gender || '',
                        profileImage: candidate.profileImage || '',
                        licenseNumber: candidate.licenseNumber || '',
                        licenseState: candidate.licenseState || '',
                        licenseType: candidate.licenseType || '',
                        licenseExpiry: candidate.licenseExpiry ? new Date(candidate.licenseExpiry).toLocaleDateString() : '',
                        experienceLevel: candidate.experienceLevel || '',
                        educationLevel: candidate.educationLevel || '',
                        languages: candidate.languages || [],
                        hourlyRate: candidate.hourlyRate || 0,
                        availabilityStatus: candidate.availabilityStatus || '',
                        yearsExperience: candidate.yearsExperience || 0,
                        currentSalaryRange: candidate.currentSalaryRange || '',
                        currentSalaryType: candidate.currentSalaryType || '',
                        expectedSalaryRange: candidate.expectedSalaryRange || '',
                        expectedSalaryType: candidate.expectedSalaryType || '',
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
                        availabilityStartDate: candidate.availabilityStartDate ? new Date(candidate.availabilityStartDate).toLocaleDateString() : '',
                        professionalSummary: candidate.professionalSummary || '',
                        readinessTier: candidate.readinessTier || ''
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatExperienceLevel = (level: string) => {
        const levels: Record<string, string> = {
            'fresh': 'Fresh/Entry Level',
            'junior': 'Junior (1-3 years)',
            'senior': 'Senior (4-8 years)',
            'expert': 'Expert (8+ years)'
        };
        return levels[level] || level;
    };

    const formatReadinessTier = (tier: string) => {
        const tiers: Record<string, string> = {
            'immediately': 'Available Immediately',
            '1-week': 'Within 1 Week',
            '2-weeks': 'Within 2 Weeks',
            '1-month': 'Within 1 Month',
            '3-months': 'Within 3 Months',
            'exploring': 'Currently Exploring Options'
        };
        return tiers[tier] || tier;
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

    if (!profile) {
        return (
            <div className="text-center py-5">
                <p className="text-muted">Profile not found</p>
            </div>
        );
    }

    return (
        <div className="public-profile-view">
            {/* Profile Header */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card dark:bg-gray-800">
                        <div className="card-body">
                            <div className="d-flex align-items-center justify-content-between">
                                <div className="d-flex align-items-center">
                                    <div className="profile-image me-4">
                                        {profile.profileImage ? (
                                            <Image
                                                src={profile.profileImage}
                                                alt="Profile"
                                                width={100}
                                                height={100}
                                                className="rounded-circle"
                                            />
                                        ) : (
                                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                                style={{ width: 100, height: 100, fontSize: '32px', fontWeight: 'bold' }}>
                                                {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="mb-1 dark:text-white">{profile.firstName} {profile.lastName}</h3>
                                        <p className="text-muted mb-2 fs-5">{profile.title || 'Professional'}</p>
                                        <div className="d-flex align-items-center gap-3 mb-2">
                                            {profile.location && (
                                                <span className="text-muted">
                                                    <i className="la la-map-marker me-1"></i>
                                                    {profile.location}
                                                </span>
                                            )}
                                            {profile.phone && (
                                                <span className="text-muted">
                                                    <i className="la la-phone me-1"></i>
                                                    {profile.phone}
                                                </span>
                                            )}
                                        </div>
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
                                <div>
                                    <button
                                        onClick={onEditClick}
                                        className="btn btn-primary btn-lg"
                                    >
                                        <i className="la la-edit me-2"></i>
                                        Edit Profile
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* About Section */}
            {profile.about && (
                <div className="card mb-4 dark:bg-gray-800">
                    <div className="card-header dark:bg-gray-700">
                        <h6 className="mb-0 dark:text-white">
                            <i className="la la-user me-2"></i>About
                        </h6>
                    </div>
                    <div className="card-body">
                        <p className="mb-0 dark:text-gray-300">{profile.about}</p>
                    </div>
                </div>
            )}

            {/* Professional Summary */}
            {profile.professionalSummary && (
                <div className="card mb-4 dark:bg-gray-800">
                    <div className="card-header dark:bg-gray-700">
                        <h6 className="mb-0 dark:text-white">
                            <i className="la la-user-tie me-2"></i>Professional Summary
                        </h6>
                    </div>
                    <div className="card-body">
                        <p className="mb-0 dark:text-gray-300">{profile.professionalSummary}</p>
                    </div>
                </div>
            )}

            <div className="row">
                {/* Experience & Education */}
                <div className="col-lg-6">
                    <div className="card mb-4 dark:bg-gray-800">
                        <div className="card-header dark:bg-gray-700">
                            <h6 className="mb-0 dark:text-white">
                                <i className="la la-briefcase me-2"></i>Experience & Education
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                {profile.experienceLevel && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Experience Level:</strong>
                                        <p className="mb-0 text-muted">{formatExperienceLevel(profile.experienceLevel)}</p>
                                    </div>
                                )}
                                {profile.yearsExperience > 0 && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Years of Experience:</strong>
                                        <p className="mb-0 text-muted">{profile.yearsExperience} years</p>
                                    </div>
                                )}
                                {profile.educationLevel && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Education Level:</strong>
                                        <p className="mb-0 text-muted">{profile.educationLevel.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                                    </div>
                                )}
                                {profile.hourlyRate > 0 && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Hourly Rate:</strong>
                                        <p className="mb-0 text-muted">${profile.hourlyRate}/hr</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* License Information */}
                <div className="col-lg-6">
                    <div className="card mb-4 dark:bg-gray-800">
                        <div className="card-header dark:bg-gray-700">
                            <h6 className="mb-0 dark:text-white">
                                <i className="la la-certificate me-2"></i>License Information
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                {profile.licenseType && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">License Type:</strong>
                                        <p className="mb-0 text-muted">{profile.licenseType}</p>
                                    </div>
                                )}
                                {profile.licenseNumber && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">License Number:</strong>
                                        <p className="mb-0 text-muted">{profile.licenseNumber}</p>
                                    </div>
                                )}
                                {profile.licenseState && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">License State:</strong>
                                        <p className="mb-0 text-muted">{profile.licenseState}</p>
                                    </div>
                                )}
                                {profile.licenseExpiry && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">License Expiry:</strong>
                                        <p className="mb-0 text-muted">{profile.licenseExpiry}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row">
                {/* Salary Information */}
                <div className="col-lg-6">
                    <div className="card mb-4 dark:bg-gray-800">
                        <div className="card-header dark:bg-gray-700">
                            <h6 className="mb-0 dark:text-white">
                                <i className="la la-money me-2"></i>Salary Information
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                {profile.currentSalaryRange && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Current Salary:</strong>
                                        <p className="mb-0 text-muted">{profile.currentSalaryRange} ({profile.currentSalaryType})</p>
                                    </div>
                                )}
                                {profile.expectedSalaryRange && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Expected Salary:</strong>
                                        <p className="mb-0 text-muted">{profile.expectedSalaryRange} ({profile.expectedSalaryType})</p>
                                    </div>
                                )}
                                {(profile.expectedSalaryMin > 0 || profile.expectedSalaryMax > 0) && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Expected Range:</strong>
                                        <p className="mb-0 text-muted">
                                            ${profile.expectedSalaryMin?.toLocaleString()} - ${profile.expectedSalaryMax?.toLocaleString()} /year
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Availability */}
                <div className="col-lg-6">
                    <div className="card mb-4 dark:bg-gray-800">
                        <div className="card-header dark:bg-gray-700">
                            <h6 className="mb-0 dark:text-white">
                                <i className="la la-calendar me-2"></i>Availability
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                {profile.availabilityStatus && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Status:</strong>
                                        <p className="mb-0 text-muted">{profile.availabilityStatus}</p>
                                    </div>
                                )}
                                {profile.availabilityStartDate && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Available From:</strong>
                                        <p className="mb-0 text-muted">{profile.availabilityStartDate}</p>
                                    </div>
                                )}
                                {profile.readinessTier && (
                                    <div className="col-12 mb-3">
                                        <strong className="dark:text-white">Readiness:</strong>
                                        <p className="mb-0 text-muted">{formatReadinessTier(profile.readinessTier)}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Languages */}
            {profile.languages.length > 0 && (
                <div className="card mb-4 dark:bg-gray-800">
                    <div className="card-header dark:bg-gray-700">
                        <h6 className="mb-0 dark:text-white">
                            <i className="la la-language me-2"></i>Languages
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="d-flex flex-wrap gap-2">
                            {profile.languages.map((language, index) => (
                                <span key={index} className="badge bg-primary fs-6 px-3 py-2">
                                    {language}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Social Media */}
            {(profile.socialLinkedIn || profile.socialTwitter || profile.socialFacebook || profile.socialInstagram || profile.socialYouTube) && (
                <div className="card mb-4 dark:bg-gray-800">
                    <div className="card-header dark:bg-gray-700">
                        <h6 className="mb-0 dark:text-white">
                            <i className="la la-share-alt me-2"></i>Social Media
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="d-flex flex-wrap gap-3">
                            {profile.socialLinkedIn && (
                                <a href={profile.socialLinkedIn} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
                                    <i className="la la-linkedin me-2"></i>LinkedIn
                                </a>
                            )}
                            {profile.socialTwitter && (
                                <a href={profile.socialTwitter} target="_blank" rel="noopener noreferrer" className="btn btn-outline-info btn-sm">
                                    <i className="la la-twitter me-2"></i>Twitter
                                </a>
                            )}
                            {profile.socialFacebook && (
                                <a href={profile.socialFacebook} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
                                    <i className="la la-facebook me-2"></i>Facebook
                                </a>
                            )}
                            {profile.socialInstagram && (
                                <a href={profile.socialInstagram} target="_blank" rel="noopener noreferrer" className="btn btn-outline-danger btn-sm">
                                    <i className="la la-instagram me-2"></i>Instagram
                                </a>
                            )}
                            {profile.socialYouTube && (
                                <a href={profile.socialYouTube} target="_blank" rel="noopener noreferrer" className="btn btn-outline-danger btn-sm">
                                    <i className="la la-youtube me-2"></i>YouTube
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PublicProfileView;
