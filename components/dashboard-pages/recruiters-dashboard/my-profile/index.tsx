"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import FileUpload from "../../../common/FileUpload";
import { useFileUpload } from "../../../../hooks/useFileUpload";

interface RecruiterProfile {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    title: string;
    territory: string;
    commission: number;
    industries: string[];
    jobTypes: string[];
    licenseTypes: string[];
    bio?: string;
    linkedIn?: string;
    specializations?: string;
    profileImage?: string;
    resumeUrl?: string;
    documentsUrls?: string[];
}

const MyProfilePage = () => {
    const { data: session } = useSession();
    const [profile, setProfile] = useState<RecruiterProfile>({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        title: '',
        territory: '',
        commission: 0,
        industries: [],
        jobTypes: [],
        licenseTypes: []
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'basic' | 'specializations' | 'preferences' | 'documents'>('basic');

    const { uploadFile: uploadImage, uploading: uploadingImage } = useFileUpload({
        fileType: 'image',
        onSuccess: (url) => {
            setProfile(prev => ({ ...prev, profileImage: url }));
        },
        onError: (error) => {
            alert(`Image upload failed: ${error}`);
        }
    });

    const { uploadFile: uploadDocument, uploading: uploadingDocument } = useFileUpload({
        fileType: 'document',
        onSuccess: (url, file) => {
            if (file.name.toLowerCase().includes('resume')) {
                setProfile(prev => ({ ...prev, resumeUrl: url }));
            } else {
                setProfile(prev => ({
                    ...prev,
                    documentsUrls: [...(prev.documentsUrls || []), url]
                }));
            }
        },
        onError: (error) => {
            alert(`Document upload failed: ${error}`);
        }
    });

    useEffect(() => {
        if (session?.user?.id) {
            fetchProfile();
        }
    }, [session?.user?.id]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                if (result.data) {
                    // Map the data to include email from user table
                    const profileData = {
                        ...result.data,
                        email: result.data.user?.email || result.data.email || '',
                        name: result.data.user?.name || `${result.data.firstName} ${result.data.lastName}`.trim()
                    };
                    setProfile(profileData);
                }
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            // Remove email from the data being sent since it's read-only
            const { email, ...profileData } = profile;
            const response = await fetch('/api/recruiters', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(profileData)
            });

            if (response.ok) {
                alert('Profile updated successfully!');
            } else {
                alert('Failed to update profile. Please try again.');
            }
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const industryOptions = [
        'Construction', 'Healthcare', 'Manufacturing', 'Transportation',
        'Hospitality', 'Retail', 'Technology', 'Finance', 'Education'
    ];

    const licenseTypeOptions = [
        'Electrician', 'Plumber', 'HVAC', 'Welder', 'General Contractor',
        'Nurse (RN)', 'Nurse (LPN)', 'CDL Class A', 'CDL Class B',
        'Cosmetologist', 'Real Estate', 'Insurance', 'Notary'
    ];

    const jobTypeOptions = [
        'Full-time', 'Part-time', 'Contract', 'Temporary', 'Seasonal'
    ];

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="My Profile" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Loading profile...</p>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">

            <DashboardRecruiterSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="My Profile" />
                    <MenuToggler />

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="dark:text-white">Recruiter Profile</h4>
                                        <button
                                            className="btn btn-primary"
                                            onClick={handleSave}
                                            disabled={saving}
                                        >
                                            {saving ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="la la-save me-2"></i>
                                                    Save Changes
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {/* Tab Navigation */}
                                    <ul className="nav nav-tabs mb-4" role="tablist">
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeTab === 'basic' ? 'active' : ''}`}
                                                onClick={() => setActiveTab('basic')}
                                            >
                                                <i className="la la-user me-2"></i>Basic Information
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeTab === 'specializations' ? 'active' : ''}`}
                                                onClick={() => setActiveTab('specializations')}
                                            >
                                                <i className="la la-briefcase me-2"></i>Specializations
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeTab === 'preferences' ? 'active' : ''}`}
                                                onClick={() => setActiveTab('preferences')}
                                            >
                                                <i className="la la-cog me-2"></i>Preferences
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link ${activeTab === 'documents' ? 'active' : ''}`}
                                                onClick={() => setActiveTab('documents')}
                                            >
                                                <i className="la la-file me-2"></i>Documents
                                            </button>
                                        </li>
                                    </ul>

                                    {/* Basic Information Tab */}
                                    {activeTab === 'basic' && (
                                        <div className="tab-content">
                                            <form className="default-form">
                                                <div className="row">
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">First Name *</label>
                                                        <input
                                                            type="text"
                                                            value={profile.firstName}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                                                            placeholder="Enter your first name"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">Last Name *</label>
                                                        <input
                                                            type="text"
                                                            value={profile.lastName}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                                                            placeholder="Enter your last name"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">Email *</label>
                                                        <input
                                                            type="email"
                                                            value={profile.email}
                                                            readOnly
                                                            className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                                                            placeholder="Email from your account"
                                                        />
                                                        <small className="text-gray-500 dark:text-gray-400">
                                                            Email cannot be changed here. Contact admin to update.
                                                        </small>
                                                    </div>
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">Phone *</label>
                                                        <input
                                                            type="tel"
                                                            value={profile.phone}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                                                            placeholder="Enter your phone number"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">Job Title</label>
                                                        <input
                                                            type="text"
                                                            value={profile.title}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, title: e.target.value }))}
                                                            placeholder="e.g., Senior Recruiter"
                                                        />
                                                    </div>
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">Territory</label>
                                                        <input
                                                            type="text"
                                                            value={profile.territory}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, territory: e.target.value }))}
                                                            placeholder="e.g., California, West Coast"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">Commission Rate (%)</label>
                                                        <input
                                                            type="number"
                                                            value={profile.commission}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, commission: parseFloat(e.target.value) || 0 }))}
                                                            placeholder="e.g., 15"
                                                            min="0"
                                                            max="100"
                                                            step="0.1"
                                                        />
                                                    </div>
                                                    <div className="form-group col-lg-6 col-md-12">
                                                        <label className="dark:text-white">LinkedIn Profile</label>
                                                        <input
                                                            type="url"
                                                            value={profile.linkedIn || ''}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, linkedIn: e.target.value }))}
                                                            placeholder="https://linkedin.com/in/yourprofile"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="form-group col-lg-12">
                                                        <label className="dark:text-white">Professional Bio</label>
                                                        <textarea
                                                            value={profile.bio || ''}
                                                            onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                                                            placeholder="Tell us about your recruiting experience and expertise..."
                                                            rows={4}
                                                        />
                                                    </div>
                                                </div>
                                            </form>
                                        </div>
                                    )}

                                    {/* Specializations Tab */}
                                    {activeTab === 'specializations' && (
                                        <div className="tab-content">
                                            <div className="row">
                                                <div className="col-lg-4 col-md-12">
                                                    <div className="form-group">
                                                        <label className="dark:text-white">Industries You Recruit For</label>
                                                        <div className="checkbox-group mt-3">
                                                            {industryOptions.map((industry, index) => (
                                                                <div key={index} className="form-check mb-2">
                                                                    <input
                                                                        className="form-check-input"
                                                                        type="checkbox"
                                                                        id={`industry-${index}`}
                                                                        checked={profile.industries.includes(industry)}
                                                                        onChange={(e) => {
                                                                            if (e.target.checked) {
                                                                                setProfile(prev => ({
                                                                                    ...prev,
                                                                                    industries: [...prev.industries, industry]
                                                                                }));
                                                                            } else {
                                                                                setProfile(prev => ({
                                                                                    ...prev,
                                                                                    industries: prev.industries.filter(i => i !== industry)
                                                                                }));
                                                                            }
                                                                        }}
                                                                    />
                                                                    <label className="form-check-label dark:text-white" htmlFor={`industry-${index}`}>
                                                                        {industry}
                                                                    </label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-lg-4 col-md-12">
                                                    <div className="form-group">
                                                        <label className="dark:text-white">License Types You Specialize In</label>
                                                        <div className="checkbox-group mt-3">
                                                            {licenseTypeOptions.map((license, index) => (
                                                                <div key={index} className="form-check mb-2">
                                                                    <input
                                                                        className="form-check-input"
                                                                        type="checkbox"
                                                                        id={`license-${index}`}
                                                                        checked={profile.licenseTypes.includes(license)}
                                                                        onChange={(e) => {
                                                                            if (e.target.checked) {
                                                                                setProfile(prev => ({
                                                                                    ...prev,
                                                                                    licenseTypes: [...prev.licenseTypes, license]
                                                                                }));
                                                                            } else {
                                                                                setProfile(prev => ({
                                                                                    ...prev,
                                                                                    licenseTypes: prev.licenseTypes.filter(l => l !== license)
                                                                                }));
                                                                            }
                                                                        }}
                                                                    />
                                                                    <label className="form-check-label dark:text-white" htmlFor={`license-${index}`}>
                                                                        {license}
                                                                    </label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-lg-4 col-md-12">
                                                    <div className="form-group">
                                                        <label className="dark:text-white">Job Types You Handle</label>
                                                        <div className="checkbox-group mt-3">
                                                            {jobTypeOptions.map((jobType, index) => (
                                                                <div key={index} className="form-check mb-2">
                                                                    <input
                                                                        className="form-check-input"
                                                                        type="checkbox"
                                                                        id={`jobtype-${index}`}
                                                                        checked={profile.jobTypes.includes(jobType)}
                                                                        onChange={(e) => {
                                                                            if (e.target.checked) {
                                                                                setProfile(prev => ({
                                                                                    ...prev,
                                                                                    jobTypes: [...prev.jobTypes, jobType]
                                                                                }));
                                                                            } else {
                                                                                setProfile(prev => ({
                                                                                    ...prev,
                                                                                    jobTypes: prev.jobTypes.filter(j => j !== jobType)
                                                                                }));
                                                                            }
                                                                        }}
                                                                    />
                                                                    <label className="form-check-label dark:text-white" htmlFor={`jobtype-${index}`}>
                                                                        {jobType}
                                                                    </label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="form-group col-lg-12">
                                                    <label className="dark:text-white">Additional Specializations</label>
                                                    <textarea
                                                        value={profile.specializations || ''}
                                                        onChange={(e) => setProfile(prev => ({ ...prev, specializations: e.target.value }))}
                                                        placeholder="Describe any additional specializations, certifications, or areas of expertise..."
                                                        rows={3}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Preferences Tab */}
                                    {activeTab === 'preferences' && (
                                        <div className="tab-content">
                                            <div className="row">
                                                <div className="col-lg-12">
                                                    <div className="alert alert-info">
                                                        <i className="la la-info-circle me-2"></i>
                                                        Notification and workflow preferences will be available in a future update.
                                                    </div>

                                                    <div className="preference-section">
                                                        <h6 className="dark:text-white mb-3">Email Notifications</h6>
                                                        <div className="form-check mb-2">
                                                            <input className="form-check-input" type="checkbox" id="email-new-candidates" defaultChecked />
                                                            <label className="form-check-label dark:text-white" htmlFor="email-new-candidates">
                                                                New candidate registrations in my territory
                                                            </label>
                                                        </div>
                                                        <div className="form-check mb-2">
                                                            <input className="form-check-input" type="checkbox" id="email-interview-updates" defaultChecked />
                                                            <label className="form-check-label dark:text-white" htmlFor="email-interview-updates">
                                                                Interview status updates
                                                            </label>
                                                        </div>
                                                        <div className="form-check mb-2">
                                                            <input className="form-check-input" type="checkbox" id="email-placement-updates" defaultChecked />
                                                            <label className="form-check-label dark:text-white" htmlFor="email-placement-updates">
                                                                Placement confirmations and updates
                                                            </label>
                                                        </div>
                                                    </div>

                                                    <div className="preference-section mt-4">
                                                        <h6 className="dark:text-white mb-3">SMS Notifications</h6>
                                                        <div className="form-check mb-2">
                                                            <input className="form-check-input" type="checkbox" id="sms-urgent" />
                                                            <label className="form-check-label dark:text-white" htmlFor="sms-urgent">
                                                                Urgent updates only
                                                            </label>
                                                        </div>
                                                        <div className="form-check mb-2">
                                                            <input className="form-check-input" type="checkbox" id="sms-interviews" />
                                                            <label className="form-check-label dark:text-white" htmlFor="sms-interviews">
                                                                Interview reminders
                                                            </label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Documents Tab */}
                                    {activeTab === 'documents' && (
                                        <div className="tab-content">
                                            <div className="row">
                                                <div className="col-lg-6 col-md-12">
                                                    <div className="form-group">
                                                        <label className="dark:text-white">Profile Image</label>
                                                        <FileUpload
                                                            onFileSelect={(file) => {
                                                                if (file) {
                                                                    uploadImage(file);
                                                                } else {
                                                                    setProfile(prev => ({ ...prev, profileImage: undefined }));
                                                                }
                                                            }}
                                                            acceptedTypes={['.jpg', '.jpeg', '.png', '.gif', '.webp']}
                                                            maxSize={2}
                                                            currentFile={profile.profileImage}
                                                            label=""
                                                            description="Upload your profile photo"
                                                            disabled={uploadingImage}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="col-lg-6 col-md-12">
                                                    <div className="form-group">
                                                        <label className="dark:text-white">Resume</label>
                                                        <FileUpload
                                                            onFileSelect={(file) => {
                                                                if (file) {
                                                                    uploadDocument(file);
                                                                } else {
                                                                    setProfile(prev => ({ ...prev, resumeUrl: undefined }));
                                                                }
                                                            }}
                                                            acceptedTypes={['.pdf', '.doc', '.docx']}
                                                            maxSize={5}
                                                            currentFile={profile.resumeUrl}
                                                            label=""
                                                            description="Upload your professional resume"
                                                            disabled={uploadingDocument}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-lg-12">
                                                    <div className="form-group">
                                                        <label className="dark:text-white">Additional Documents</label>
                                                        <FileUpload
                                                            onFileSelect={(file) => {
                                                                if (file) {
                                                                    uploadDocument(file);
                                                                }
                                                            }}
                                                            acceptedTypes={['.pdf', '.doc', '.docx']}
                                                            maxSize={5}
                                                            label=""
                                                            description="Upload certifications, licenses, or other documents"
                                                            disabled={uploadingDocument}
                                                        />

                                                        {/* Display uploaded documents */}
                                                        {profile.documentsUrls && profile.documentsUrls.length > 0 && (
                                                            <div className="uploaded-documents mt-3">
                                                                <h6 className="dark:text-white mb-3">Uploaded Documents:</h6>
                                                                <div className="documents-list">
                                                                    {profile.documentsUrls.map((url, index) => (
                                                                        <div key={index} className="document-item d-flex justify-content-between align-items-center p-3 mb-2 bg-light dark:bg-gray-700 rounded">
                                                                            <div className="d-flex align-items-center">
                                                                                <i className="la la-file-pdf-o text-danger me-2" style={{ fontSize: '1.5rem' }}></i>
                                                                                <div>
                                                                                    <p className="mb-0 fw-bold dark:text-white">
                                                                                        {url.split('/').pop()?.split('-').slice(1).join('-')}
                                                                                    </p>
                                                                                    <small className="text-muted dark:text-gray-400">
                                                                                        Uploaded document
                                                                                    </small>
                                                                                </div>
                                                                            </div>
                                                                            <div className="document-actions">
                                                                                <a
                                                                                    href={url}
                                                                                    download
                                                                                    className="btn btn-outline-primary btn-sm me-2"
                                                                                >
                                                                                    <i className="la la-download"></i>
                                                                                </a>
                                                                                <button
                                                                                    className="btn btn-outline-danger btn-sm"
                                                                                    onClick={() => {
                                                                                        setProfile(prev => ({
                                                                                            ...prev,
                                                                                            documentsUrls: prev.documentsUrls?.filter((_, i) => i !== index)
                                                                                        }));
                                                                                    }}
                                                                                >
                                                                                    <i className="la la-times"></i>
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="alert alert-info">
                                                <i className="la la-info-circle me-2"></i>
                                                <strong>Document Guidelines:</strong>
                                                <ul className="mb-0 mt-2">
                                                    <li>Profile images should be professional headshots</li>
                                                    <li>Resume should be current and highlight your recruiting experience</li>
                                                    <li>Upload any relevant certifications or licenses</li>
                                                    <li>All documents are securely stored and encrypted</li>
                                                </ul>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default MyProfilePage;
