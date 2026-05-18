
'use client'

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";

const LogoCoverUploader = () => {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [logoImg, setLogoImg] = useState<File | string>("");
    const [currentLogoUrl, setCurrentLogoUrl] = useState<string>("");

    useEffect(() => {
        if (session?.user?.id) {
            fetchEmployerData();
        }
    }, [session?.user?.id]);

    const fetchEmployerData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/employers', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                const employer = result.data;
                console.log('Employer data:', employer); // Debug log
                console.log('Company logo:', employer?.companyLogo); // Debug log

                if (employer?.companyLogo) {
                    setCurrentLogoUrl(employer.companyLogo);
                    setLogoImg(employer.companyLogo);
                } else {
                    console.log('No company logo found in database'); // Debug log
                }
            }
        } catch (error) {
            console.error('Error fetching employer logo data:', error);
        } finally {
            setLoading(false);
        }
    };

    // logo image
    const logoHandler = (file: File) => {
        setLogoImg(file);
        // Create preview URL for immediate display
        const previewUrl = URL.createObjectURL(file);
        setCurrentLogoUrl(previewUrl);
    };


    const saveLogo = async () => {
        if (!logoImg || typeof logoImg === 'string') return;

        setSaving(true);
        try {
            // Convert file to base64 for storage (or implement proper file upload)
            const reader = new FileReader();
            reader.onload = async () => {
                const base64String = reader.result as string;

                const response = await fetch('/api/employers', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ companyLogo: base64String })
                });

                if (response.ok) {
                    alert('Logo updated successfully!');
                    setCurrentLogoUrl(base64String);
                } else {
                    throw new Error('Failed to save logo');
                }
            };
            reader.readAsDataURL(logoImg);
        } catch (error) {
            console.error('Error saving logo:', error);
            alert('Failed to save logo. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                    <span className="sr-only">Loading logo...</span>
                </div>
                <p className="mt-3 text-gray-600 dark:text-gray-300">Loading your company logo...</p>
            </div>
        );
    }

    return (
        <>
            {/* Current Logo Display */}
            {currentLogoUrl ? (
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        <i className="la la-image text-blue-600 mr-2"></i>
                        Current Company Logo
                    </label>
                    <div className="relative inline-block">
                        <Image
                            src={currentLogoUrl}
                            alt="Company Logo"
                            width={120}
                            height={120}
                            className="rounded-xl border-2 border-gray-200 dark:border-gray-600 object-cover shadow-md hover:shadow-lg transition-shadow"
                        />
                    </div>
                </div>
            ) : (
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        <i className="la la-image text-gray-400 mr-2"></i>
                        Company Logo
                    </label>
                    <div className="bg-gray-50 dark:bg-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center">
                        <i className="la la-cloud-upload text-4xl text-gray-400 mb-3"></i>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            No logo uploaded yet. Upload a logo to display your company branding.
                        </p>
                    </div>
                </div>
            )}

            <div className="uploading-outer">
                <div className="uploadButton">
                    <input
                        className="uploadButton-input"
                        type="file"
                        name="attachments[]"
                        accept="image/*"
                        id="upload"
                        onChange={(e) => logoHandler(e.target.files?.[0]!)}
                    />
                    <label
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 cursor-pointer inline-flex items-center gap-2"
                        htmlFor="upload"
                    >
                        <i className="la la-upload"></i>
                        {logoImg !== "" && typeof logoImg === 'object' ? logoImg?.name : "Browse New Logo"}
                    </label>
                    <span className="uploadButton-file-name"></span>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    <i className="la la-info-circle mr-1"></i>
                    Max file size: 1MB | Minimum dimension: 330x300 | Supported: .jpg, .png
                </div>

                {/* Save Button */}
                {logoImg !== "" && typeof logoImg === 'object' && (
                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={saveLogo}
                            disabled={saving}
                            className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    Saving Logo...
                                </>
                            ) : (
                                <>
                                    <i className="la la-save"></i>
                                    Save Logo
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>

        </>
    );
};

export default LogoCoverUploader;
