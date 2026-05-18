
'use client'

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Select from "react-select";

const FormInfoBox = () => {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [formData, setFormData] = useState({
        companyName: '',
        email: '',
        phone: '',
        website: '',
        foundedYear: new Date().getFullYear(),
        companySize: '',
        industry: '',
        companyDescription: '',
        location: '',
        contactPerson: '',
        contactTitle: '',
        companyLogo: '',
        socialLinkedIn: '',
        socialTwitter: '',
        socialFacebook: '',
        socialInstagram: '',
        socialYouTube: ''
    });

    useEffect(() => {
        if (session?.user?.id) {
            fetchEmployerData();
        }
    }, [session?.user?.id]);

    useEffect(() => {
        // Check for dark mode
        const checkDarkMode = () => {
            const isDark = document.documentElement.classList.contains('dark') ||
                document.body.classList.contains('dark') ||
                window.matchMedia('(prefers-color-scheme: dark)').matches;
            setIsDarkMode(isDark);
        };

        checkDarkMode();

        // Listen for theme changes
        const observer = new MutationObserver(checkDarkMode);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        return () => observer.disconnect();
    }, []);

    const fetchEmployerData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/employers', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                const employer = result.data;
                if (employer) {
                    setFormData({
                        companyName: employer.companyName || '',
                        email: employer.email || '',
                        phone: employer.phone || '',
                        website: employer.website || '',
                        foundedYear: employer.foundedYear || new Date().getFullYear(),
                        companySize: employer.companySize || '',
                        industry: employer.industry || '',
                        companyDescription: employer.companyDescription || '',
                        location: employer.location || '',
                        contactPerson: employer.contactPerson || '',
                        contactTitle: employer.contactTitle || '',
                        companyLogo: employer.companyLogo || '',
                        socialLinkedIn: employer.socialLinkedIn || '',
                        socialTwitter: employer.socialTwitter || '',
                        socialFacebook: employer.socialFacebook || '',
                        socialInstagram: employer.socialInstagram || '',
                        socialYouTube: employer.socialYouTube || ''
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching employer data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: string, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await fetch('/api/employers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                alert('Profile updated successfully!');
            } else {
                throw new Error('Failed to save profile');
            }
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('Failed to save profile. Please try again.');
        } finally {
            setSaving(false);
        }
    };
    const catOptions = [
        { value: "construction", label: "Construction" },
        { value: "manufacturing", label: "Manufacturing" },
        { value: "energy", label: "Energy" },
        { value: "transportation", label: "Transportation" },
        { value: "healthcare", label: "Healthcare" },
        { value: "technology", label: "Technology" },
        { value: "finance", label: "Finance" },
        { value: "education", label: "Education" },
        { value: "retail", label: "Retail" },
        { value: "hospitality", label: "Hospitality" },
        { value: "other", label: "Other" }
    ];

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                    <span className="sr-only">Loading profile data...</span>
                </div>
                <p className="mt-3 text-gray-600 dark:text-gray-300">Loading your profile information...</p>
            </div>
        );
    }

    return (
        <form className="default-form" onSubmit={handleSubmit}>
            <div className="row">
                {/* <!-- Input --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Company Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.companyName}
                        onChange={(e) => handleChange('companyName', e.target.value)}
                        placeholder="Enter your company name"
                        required
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- Input --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        placeholder="company@example.com"
                        required
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- Input --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Phone Number
                    </label>
                    <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- Input --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Website URL
                    </label>
                    <input
                        type="url"
                        value={formData.website}
                        onChange={(e) => handleChange('website', e.target.value)}
                        placeholder="https://www.company.com"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- Input --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Founded Year
                    </label>
                    <input
                        type="number"
                        value={formData.foundedYear}
                        onChange={(e) => handleChange('foundedYear', parseInt(e.target.value))}
                        placeholder="2020"
                        min="1800"
                        max={new Date().getFullYear()}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- Input --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Company Size
                    </label>
                    <select
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                        value={formData.companySize}
                        onChange={(e) => handleChange('companySize', e.target.value)}
                    >
                        <option value="">Select company size</option>
                        <option value="startup">1-10 employees (Startup)</option>
                        <option value="small">11-50 employees (Small)</option>
                        <option value="medium">51-200 employees (Medium)</option>
                        <option value="large">201-1000 employees (Large)</option>
                        <option value="enterprise">1000+ employees (Enterprise)</option>
                    </select>
                </div>

                {/* <!-- Industry Select --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Industry
                    </label>
                    <Select
                        className="w-full"
                        options={catOptions}
                        value={catOptions.find(option => option.value === formData.industry)}
                        onChange={(selectedOption) => handleChange('industry', selectedOption?.value || '')}
                        placeholder="Select industry"
                        isSearchable
                        isClearable
                        classNamePrefix="react-select"
                        styles={{
                            control: (provided, state) => ({
                                ...provided,
                                minHeight: '48px',
                                backgroundColor: isDarkMode ? '#374151' : 'white',
                                border: `1px solid ${isDarkMode ? '#4b5563' : '#d1d5db'}`,
                                borderRadius: '8px',
                                boxShadow: state.isFocused ? `0 0 0 2px ${isDarkMode ? 'rgba(96, 165, 250, 0.5)' : 'rgba(59, 130, 246, 0.5)'}` : 'none',
                                '&:hover': {
                                    borderColor: isDarkMode ? '#60a5fa' : '#3b82f6'
                                }
                            }),
                            option: (provided, state) => ({
                                ...provided,
                                backgroundColor: state.isSelected
                                    ? '#3b82f6'
                                    : state.isFocused
                                        ? (isDarkMode ? '#4b5563' : '#f3f4f6')
                                        : (isDarkMode ? '#374151' : 'white'),
                                color: state.isSelected ? 'white' : (isDarkMode ? '#f9fafb' : '#374151'),
                                '&:hover': {
                                    backgroundColor: state.isSelected ? '#3b82f6' : (isDarkMode ? '#4b5563' : '#f3f4f6')
                                }
                            }),
                            menu: (provided) => ({
                                ...provided,
                                backgroundColor: isDarkMode ? '#374151' : 'white',
                                border: `1px solid ${isDarkMode ? '#4b5563' : '#d1d5db'}`,
                                borderRadius: '8px',
                                boxShadow: isDarkMode
                                    ? '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)'
                                    : '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                                zIndex: 1000
                            }),
                            singleValue: (provided) => ({
                                ...provided,
                                color: isDarkMode ? '#f9fafb' : '#374151'
                            }),
                            placeholder: (provided) => ({
                                ...provided,
                                color: '#9ca3af'
                            }),
                            input: (provided) => ({
                                ...provided,
                                color: isDarkMode ? '#f9fafb' : '#374151'
                            }),
                            indicatorSeparator: (provided) => ({
                                ...provided,
                                backgroundColor: isDarkMode ? '#4b5563' : '#d1d5db'
                            }),
                            dropdownIndicator: (provided) => ({
                                ...provided,
                                color: isDarkMode ? '#9ca3af' : '#6b7280',
                                '&:hover': {
                                    color: isDarkMode ? '#f9fafb' : '#374151'
                                }
                            }),
                            clearIndicator: (provided) => ({
                                ...provided,
                                color: isDarkMode ? '#9ca3af' : '#6b7280',
                                '&:hover': {
                                    color: isDarkMode ? '#f9fafb' : '#374151'
                                }
                            })
                        }}
                        theme={(theme) => ({
                            ...theme,
                            colors: {
                                ...theme.colors,
                                primary: '#3b82f6',
                                primary75: '#60a5fa',
                                primary50: '#93c5fd',
                                primary25: '#dbeafe',
                                danger: '#ef4444',
                                dangerLight: '#fca5a5',
                                neutral0: isDarkMode ? '#374151' : 'white',
                                neutral5: isDarkMode ? '#4b5563' : '#f9fafb',
                                neutral10: isDarkMode ? '#4b5563' : '#f3f4f6',
                                neutral20: isDarkMode ? '#4b5563' : '#e5e7eb',
                                neutral30: isDarkMode ? '#4b5563' : '#d1d5db',
                                neutral40: '#9ca3af',
                                neutral50: '#6b7280',
                                neutral60: isDarkMode ? '#f9fafb' : '#4b5563',
                                neutral70: isDarkMode ? '#f9fafb' : '#374151',
                                neutral80: isDarkMode ? '#f9fafb' : '#1f2937',
                                neutral90: isDarkMode ? '#f9fafb' : '#111827'
                            }
                        })}
                    />
                </div>

                {/* <!-- Location --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Location
                    </label>
                    <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => handleChange('location', e.target.value)}
                        placeholder="City, State/Country"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- Contact Person --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Contact Person
                    </label>
                    <input
                        type="text"
                        value={formData.contactPerson}
                        onChange={(e) => handleChange('contactPerson', e.target.value)}
                        placeholder="John Smith"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- Contact Title --> */}
                <div className="form-group col-lg-6 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Contact Title
                    </label>
                    <input
                        type="text"
                        value={formData.contactTitle}
                        onChange={(e) => handleChange('contactTitle', e.target.value)}
                        placeholder="HR Manager"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                </div>

                {/* <!-- About Company --> */}
                <div className="form-group col-lg-12 col-md-12">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        About Company
                    </label>
                    <textarea
                        value={formData.companyDescription}
                        onChange={(e) => handleChange('companyDescription', e.target.value)}
                        placeholder="Tell us about your company, its mission, culture, and what makes it unique..."
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors resize-none"
                    />
                </div>

                {/* <!-- Social Media Links --> */}
                <div className="form-group col-lg-12 col-md-12">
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
                                value={formData.socialLinkedIn}
                                onChange={(e) => handleChange('socialLinkedIn', e.target.value)}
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
                                value={formData.socialTwitter}
                                onChange={(e) => handleChange('socialTwitter', e.target.value)}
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
                                value={formData.socialFacebook}
                                onChange={(e) => handleChange('socialFacebook', e.target.value)}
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
                                value={formData.socialInstagram}
                                onChange={(e) => handleChange('socialInstagram', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                placeholder="https://instagram.com/yourcompany"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                <i className="fab fa-youtube text-red-500 mr-2"></i>YouTube
                            </label>
                            <input
                                type="url"
                                value={formData.socialYouTube}
                                onChange={(e) => handleChange('socialYouTube', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                placeholder="https://youtube.com/@yourcompany"
                            />
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Add your company's social media profiles to help candidates learn more about your culture and values.
                    </p>
                </div>

                {/* <!-- Save Button --> */}
                <div className="form-group col-lg-12 col-md-12">
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <i className="la la-save"></i>
                                    Save Profile
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
};

export default FormInfoBox;
