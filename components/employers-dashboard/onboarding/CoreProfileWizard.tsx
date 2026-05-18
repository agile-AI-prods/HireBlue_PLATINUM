"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type Step = 1 | 2 | 3;

interface CoreProfileData {
    // Step 1: Company Identity
    companyName: string;
    companyDescription: string;
    contactPerson: string;
    contactTitle: string;
    phone: string;
    email: string;
    website: string;
    location: string;
    companySize: string;
    industry: string;
    companyLogo: string;
    foundedYear: number;

    // Social media links
    socialLinkedIn: string;
    socialTwitter: string;
    socialFacebook: string;
    socialInstagram: string;
    socialYouTube: string;

    // Step 2: MSA & Legal
    msaAccepted: boolean;
    msaSignatureName: string;
    feeType: 'flat' | 'percent';
    flatFeeCents: number;
    percentOfAnnualComp: number;
    netTermsDays: number;
    guaranteeDays: number;
    ownershipWindowDays: number;

    // Step 3: Account Setup
    billingEmail: string;
    senderName: string;
    replyToEmail: string;
    smsConsent: boolean;
    emailConsent: boolean;
    privacyPolicy: boolean;
    termsOfService: boolean;
}

export default function CoreProfileWizard() {
    const { data: session } = useSession();
    const router = useRouter();
    const [step, setStep] = useState<Step>(1);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [data, setData] = useState<CoreProfileData>({
        companyName: '',
        companyDescription: '',
        contactPerson: '',
        contactTitle: '',
        phone: '',
        email: '',
        website: '',
        location: '',
        companySize: 'startup',
        industry: 'construction',
        companyLogo: '',
        foundedYear: new Date().getFullYear(),
        socialLinkedIn: '',
        socialTwitter: '',
        socialFacebook: '',
        socialInstagram: '',
        socialYouTube: '',
        msaAccepted: false,
        msaSignatureName: '',
        feeType: 'flat',
        flatFeeCents: 500000, // $5,000
        percentOfAnnualComp: 20,
        netTermsDays: 30,
        guaranteeDays: 30,
        ownershipWindowDays: 365,
        billingEmail: '',
        senderName: '',
        replyToEmail: '',
        smsConsent: false,
        emailConsent: true,
        privacyPolicy: false,
        termsOfService: false
    });

    useEffect(() => {
        if (session?.user?.id) {
            loadExistingData();
        }
    }, [session?.user?.id]);

    const loadExistingData = async () => {
        try {
            const response = await fetch('/api/employers', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                const employer = result.data;
                if (employer) {
                    setData(prev => ({
                        ...prev,
                        companyName: employer.companyName || '',
                        companyDescription: employer.companyDescription || '',
                        contactPerson: employer.contactPerson || '',
                        contactTitle: employer.contactTitle || '',
                        phone: employer.phone || '',
                        email: employer.email || session?.user?.email || '',
                        website: employer.website || '',
                        location: employer.location || '',
                        companySize: employer.companySize || 'startup',
                        industry: employer.industry || 'construction',
                        companyLogo: employer.companyLogo || '',
                        foundedYear: employer.foundedYear || new Date().getFullYear(),
                        socialLinkedIn: employer.socialLinkedIn || '',
                        socialTwitter: employer.socialTwitter || '',
                        socialFacebook: employer.socialFacebook || '',
                        socialInstagram: employer.socialInstagram || '',
                        socialYouTube: employer.socialYouTube || '',
                        billingEmail: employer.billingEmail || session?.user?.email || '',
                        senderName: employer.senderName || '',
                        replyToEmail: employer.replyToEmail || session?.user?.email || ''
                    }));
                }
            }
        } catch (error) {
            console.error('Error loading employer data:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveStepData = async () => {
        try {
            const response = await fetch('/api/employers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    ...data,
                    profileCompletion: Math.round((step / 3) * 100),
                    onboardingComplete: step === 3
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('Save error:', response.status, errorData);
                throw new Error(errorData.error || `HTTP ${response.status}: Failed to save data`);
            }
        } catch (error: any) {
            console.error('Save error:', error);
            throw new Error(error.message || 'Failed to save data');
        }
    };

    const validateStep = (stepNumber: Step): boolean => {
        switch (stepNumber) {
            case 1:
                return !!(data.companyName && data.contactPerson && data.phone && data.location && data.industry);
            case 2:
                return data.msaAccepted && !!data.msaSignatureName;
            case 3:
                return !!(data.billingEmail && data.privacyPolicy && data.termsOfService);
            default:
                return false;
        }
    };

    const handleFileUpload = (file: File) => {
        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file (PNG, JPG, GIF, SVG)');
            return;
        }

        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            return;
        }

        // Create a data URL for preview
        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            setData(prev => ({ ...prev, companyLogo: result }));
        };
        reader.readAsDataURL(file);
    };

    const next = async () => {
        setError(null);

        if (!validateStep(step)) {
            setError('Please fill in all required fields');
            return;
        }

        try {
            setSaving(true);
            await saveStepData();

            if (step < 3) {
                setStep((s) => (s + 1) as Step);
            } else {
                // Complete onboarding and redirect to dashboard
                router.push('/employers-dashboard/dashboard?welcome=true');
            }
        } catch (error: any) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    };

    const prev = () => setStep((s) => (Math.max(1, s - 1) as Step));

    const steps = [
        { id: 1, label: 'Company Identity' },
        { id: 2, label: 'Legal Agreement' },
        { id: 3, label: 'Account Setup' }
    ];

    const completionPercentage = Math.round((step / 3) * 100);

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                    <span className="sr-only">Loading...</span>
                </div>
                <p className="mt-3 text-gray-600 dark:text-gray-300">Loading your profile...</p>
            </div>
        );
    }

    return (
        <div className="core-profile-wizard max-w-4xl mx-auto">
            {/* Progress Header */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Set Up Your Company Profile
                    </h2>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        Step {step} of 3 ({completionPercentage}%)
                    </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-6">
                    <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${completionPercentage}%` }}
                    ></div>
                </div>

                {/* Step Indicators */}
                <div className="flex justify-between">
                    {steps.map((stepItem, index) => (
                        <div key={stepItem.id} className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step > index + 1 ? 'bg-green-500 text-white' :
                                step === index + 1 ? 'bg-blue-600 text-white' :
                                    'bg-gray-200 dark:bg-gray-700 text-gray-500'
                                }`}>
                                {step > index + 1 ? '✓' : index + 1}
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">
                                {stepItem.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Step Content */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                {error && (
                    <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                        <p className="text-red-600 dark:text-red-400">{error}</p>
                    </div>
                )}

                {/* Step 1: Company Identity */}
                {step === 1 && (
                    <div>
                        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                            Tell us about your company
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            This information helps candidates understand your company and builds trust.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Company Name *
                                </label>
                                <input
                                    type="text"
                                    value={data.companyName}
                                    onChange={(e) => setData(prev => ({ ...prev, companyName: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Your company name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Industry *
                                </label>
                                <select
                                    value={data.industry}
                                    onChange={(e) => setData(prev => ({ ...prev, industry: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="construction">Construction</option>
                                    <option value="manufacturing">Manufacturing</option>
                                    <option value="energy">Energy & Utilities</option>
                                    <option value="transportation">Transportation</option>
                                    <option value="technology">Technology</option>
                                    <option value="healthcare">Healthcare</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Company Logo
                                </label>
                                <div
                                    className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-blue-400 dark:hover:border-blue-500 transition-colors cursor-pointer"
                                    onClick={() => document.getElementById('logo-upload')?.click()}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        const files = e.dataTransfer.files;
                                        if (files.length > 0) {
                                            handleFileUpload(files[0]);
                                        }
                                    }}
                                >
                                    <input
                                        id="logo-upload"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                handleFileUpload(file);
                                            }
                                        }}
                                    />

                                    {data.companyLogo ? (
                                        <div className="space-y-4">
                                            <img
                                                src={data.companyLogo}
                                                alt="Company Logo Preview"
                                                className="w-24 h-24 object-contain mx-auto rounded-lg border border-gray-200 dark:border-gray-600"
                                            />
                                            <div className="flex items-center justify-center space-x-4">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        document.getElementById('logo-upload')?.click();
                                                    }}
                                                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                                                >
                                                    Change Logo
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setData(prev => ({ ...prev, companyLogo: '' }));
                                                    }}
                                                    className="px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mx-auto">
                                                <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-lg font-medium text-gray-900 dark:text-white mb-1">Upload your company logo</p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                                    Drag and drop your logo here, or click to browse
                                                </p>
                                                <button
                                                    type="button"
                                                    className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
                                                >
                                                    Choose File
                                                </button>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                                                    Supports PNG, JPG, GIF, SVG up to 5MB
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Contact Person *
                                </label>
                                <input
                                    type="text"
                                    value={data.contactPerson}
                                    onChange={(e) => setData(prev => ({ ...prev, contactPerson: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Primary contact name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Contact Title
                                </label>
                                <input
                                    type="text"
                                    value={data.contactTitle}
                                    onChange={(e) => setData(prev => ({ ...prev, contactTitle: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Job title"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) => setData(prev => ({ ...prev, phone: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="(555) 123-4567"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Company Size
                                </label>
                                <select
                                    value={data.companySize}
                                    onChange={(e) => setData(prev => ({ ...prev, companySize: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="startup">Startup (1-10)</option>
                                    <option value="small">Small (11-50)</option>
                                    <option value="medium">Medium (51-200)</option>
                                    <option value="large">Large (201-1000)</option>
                                    <option value="enterprise">Enterprise (1000+)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Founded Year
                                </label>
                                <input
                                    type="number"
                                    min="1800"
                                    max={new Date().getFullYear()}
                                    value={data.foundedYear}
                                    onChange={(e) => setData(prev => ({ ...prev, foundedYear: parseInt(e.target.value) || new Date().getFullYear() }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="2020"
                                />
                            </div>

                            <div className="">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Primary Location *
                                </label>
                                <input
                                    type="text"
                                    value={data.location}
                                    onChange={(e) => setData(prev => ({ ...prev, location: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="City, State"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Company Website
                                </label>
                                <input
                                    type="url"
                                    value={data.website}
                                    onChange={(e) => setData(prev => ({ ...prev, website: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="https://yourcompany.com"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Company Description
                                </label>
                                <textarea
                                    value={data.companyDescription}
                                    onChange={(e) => setData(prev => ({ ...prev, companyDescription: e.target.value }))}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Brief description of your company and culture"
                                />
                            </div>

                            {/* Social Media Links */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                                    Social Media Links
                                </label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            <i className="fab fa-linkedin text-blue-600 mr-2"></i>LinkedIn
                                        </label>
                                        <input
                                            type="url"
                                            value={data.socialLinkedIn}
                                            onChange={(e) => setData(prev => ({ ...prev, socialLinkedIn: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                            placeholder="https://linkedin.com/company/yourcompany"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            <i className="fab fa-twitter text-blue-400 mr-2"></i>Twitter
                                        </label>
                                        <input
                                            type="url"
                                            value={data.socialTwitter}
                                            onChange={(e) => setData(prev => ({ ...prev, socialTwitter: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                            placeholder="https://twitter.com/yourcompany"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            <i className="fab fa-facebook text-blue-700 mr-2"></i>Facebook
                                        </label>
                                        <input
                                            type="url"
                                            value={data.socialFacebook}
                                            onChange={(e) => setData(prev => ({ ...prev, socialFacebook: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                            placeholder="https://facebook.com/yourcompany"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            <i className="fab fa-instagram text-pink-500 mr-2"></i>Instagram
                                        </label>
                                        <input
                                            type="url"
                                            value={data.socialInstagram}
                                            onChange={(e) => setData(prev => ({ ...prev, socialInstagram: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                            placeholder="https://instagram.com/yourcompany"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            <i className="fab fa-youtube text-red-500 mr-2"></i>YouTube
                                        </label>
                                        <input
                                            type="url"
                                            value={data.socialYouTube}
                                            onChange={(e) => setData(prev => ({ ...prev, socialYouTube: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                            placeholder="https://youtube.com/@yourcompany"
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                    Add your company's social media profiles to help candidates learn more about your culture and values.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: MSA & Legal */}
                {step === 2 && (
                    <div>
                        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                            Master Services Agreement
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            This agreement establishes the terms for recruiting services and fee structure.
                        </p>

                        <div className="space-y-6">
                            {/* MSA Content */}
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Standard Terms:</h4>
                                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                                    <li>• Placement fee: ${(data.flatFeeCents / 100).toLocaleString()} flat fee per successful hire</li>
                                    <li>• Payment terms: Net {data.netTermsDays} days</li>
                                    <li>• Guarantee period: {data.guaranteeDays} days replacement guarantee</li>
                                    <li>• Ownership window: {data.ownershipWindowDays} days recruiter ownership</li>
                                    <li>• Background check and reference verification included</li>
                                </ul>
                            </div>

                            {/* Fee Structure */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Fee Structure
                                </label>
                                <div className="space-y-3">
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            name="feeType"
                                            value="flat"
                                            checked={data.feeType === 'flat'}
                                            onChange={(e) => setData(prev => ({ ...prev, feeType: e.target.value as 'flat' | 'percent' }))}
                                            className="mr-2"
                                        />
                                        <span className="text-gray-700 dark:text-gray-300">
                                            Flat Fee: ${(data.flatFeeCents / 100).toLocaleString()} per hire
                                        </span>
                                    </label>
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            name="feeType"
                                            value="percent"
                                            checked={data.feeType === 'percent'}
                                            onChange={(e) => setData(prev => ({ ...prev, feeType: e.target.value as 'flat' | 'percent' }))}
                                            className="mr-2"
                                        />
                                        <span className="text-gray-700 dark:text-gray-300">
                                            Percentage: {data.percentOfAnnualComp}% of annual compensation
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* MSA Acceptance */}
                            <div>
                                <label className="flex items-start">
                                    <input
                                        type="checkbox"
                                        checked={data.msaAccepted}
                                        onChange={(e) => setData(prev => ({ ...prev, msaAccepted: e.target.checked }))}
                                        className="mr-3 mt-1"
                                    />
                                    <span className="text-gray-700 dark:text-gray-300">
                                        I accept the Master Services Agreement and authorize electronic signature *
                                    </span>
                                </label>
                            </div>

                            {/* Digital Signature */}
                            {data.msaAccepted && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Digital Signature (Full Name) *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.msaSignatureName}
                                        onChange={(e) => setData(prev => ({ ...prev, msaSignatureName: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                        placeholder="Type your full name"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        By typing your name, you agree to sign this agreement electronically
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Step 3: Account Setup */}
                {step === 3 && (
                    <div>
                        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                            Complete Your Account Setup
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Final details to activate your account and start receiving candidate introductions.
                        </p>

                        <div className="space-y-6">
                            {/* Billing Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Billing Email *
                                </label>
                                <input
                                    type="email"
                                    value={data.billingEmail}
                                    onChange={(e) => setData(prev => ({ ...prev, billingEmail: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="billing@yourcompany.com"
                                />
                            </div>

                            {/* Communication Preferences */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Sender Name for Communications
                                </label>
                                <input
                                    type="text"
                                    value={data.senderName}
                                    onChange={(e) => setData(prev => ({ ...prev, senderName: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Name that appears in emails to candidates"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Reply-to Email
                                </label>
                                <input
                                    type="email"
                                    value={data.replyToEmail}
                                    onChange={(e) => setData(prev => ({ ...prev, replyToEmail: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Reply-to address for candidate communications"
                                />
                            </div>

                            {/* Communication Consent */}
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Communication Preferences</h4>
                                <div className="space-y-2">
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={data.emailConsent}
                                            onChange={(e) => setData(prev => ({ ...prev, emailConsent: e.target.checked }))}
                                            className="mr-2"
                                        />
                                        <span className="text-gray-700 dark:text-gray-300">Email notifications for candidate introductions</span>
                                    </label>
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={data.smsConsent}
                                            onChange={(e) => setData(prev => ({ ...prev, smsConsent: e.target.checked }))}
                                            className="mr-2"
                                        />
                                        <span className="text-gray-700 dark:text-gray-300">SMS notifications for urgent matters</span>
                                    </label>
                                </div>
                            </div>

                            {/* Legal Agreements */}
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Required Agreements</h4>
                                <div className="space-y-3">
                                    <label className="flex items-start">
                                        <input
                                            type="checkbox"
                                            checked={data.privacyPolicy}
                                            onChange={(e) => setData(prev => ({ ...prev, privacyPolicy: e.target.checked }))}
                                            className="mr-3 mt-1"
                                        />
                                        <span className="text-gray-700 dark:text-gray-300">
                                            I agree to the <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a> *
                                        </span>
                                    </label>
                                    <label className="flex items-start">
                                        <input
                                            type="checkbox"
                                            checked={data.termsOfService}
                                            onChange={(e) => setData(prev => ({ ...prev, termsOfService: e.target.checked }))}
                                            className="mr-3 mt-1"
                                        />
                                        <span className="text-gray-700 dark:text-gray-300">
                                            I agree to the <a href="/terms" className="text-blue-600 hover:underline">Terms of Service</a> *
                                        </span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={prev}
                        disabled={step === 1}
                        className={`px-6 py-2 rounded-md font-medium ${step === 1
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        Previous
                    </button>

                    <button
                        onClick={next}
                        disabled={saving || !validateStep(step)}
                        className={`px-6 py-2 rounded-md font-medium ${saving || !validateStep(step)
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                    >
                        {saving ? 'Saving...' : step === 3 ? 'Complete Setup' : 'Next'}
                    </button>
                </div>
            </div>
        </div>
    );
}
