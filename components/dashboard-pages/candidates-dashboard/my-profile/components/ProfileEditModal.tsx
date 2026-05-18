"use client";
import { useEffect } from "react";
import ComprehensiveProfile from "./ComprehensiveProfile";
import Education from "./shared/Education";
import Experiences from "./shared/Experiences";
import SkillsMultiple from "./shared/SkillsMultiple";
import CertificationsManager from "./CertificationsManager";
import ResumeUpload from "./shared/ResumeUpload";
import RealAwards from "./shared/RealAwards";
import QuadResumeGenerator from "../../../../candidates-dashboard/resume/QuadResumeGenerator";

interface ProfileEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSaveSuccess?: () => void;
}

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ isOpen, onClose, onSaveSuccess }) => {
    // Close modal on escape key
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            // Prevent body scroll when modal is open
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handleSaveSuccess = () => {
        if (onSaveSuccess) {
            onSaveSuccess();
        }
        // Close modal after successful save
        setTimeout(() => {
            onClose();
        }, 1500);
    };

    return (
        <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={handleBackdropClick}
        >
            <div className="modal-dialog modal-xl modal-dialog-scrollable">
                <div className="modal-content dark:bg-gray-800">
                    <div className="modal-header dark:bg-gray-700 border-bottom">
                        <h5 className="modal-title dark:text-white">
                            <i className="la la-edit me-2"></i>
                            Edit Profile
                        </h5>
                        <button
                            type="button"
                            className="btn-close dark:btn-close-white"
                            onClick={onClose}
                            aria-label="Close"
                        ></button>
                    </div>
                    <div className="modal-body p-4">
                        {/* Basic Profile Information */}
                        <ComprehensiveProfile onSaveSuccess={handleSaveSuccess} />

                        {/* Resume Upload Section */}
                        <div className="mt-5">
                            <div className="card dark:bg-gray-800">
                                <div className="card-header dark:bg-gray-700">
                                    <h6 className="mb-0 dark:text-white">
                                        <i className="la la-upload me-2"></i>Resume Documents
                                    </h6>
                                </div>
                                <div className="card-body">
                                    <ResumeUpload />
                                </div>
                            </div>
                        </div>

                        {/* Education Section */}
                        <div className="mt-5">
                            <div className="card dark:bg-gray-800">
                                <div className="card-header dark:bg-gray-700">
                                    <h6 className="mb-0 dark:text-white">
                                        <i className="la la-graduation-cap me-2"></i>Education History
                                    </h6>
                                </div>
                                <div className="card-body">
                                    <Education />
                                </div>
                            </div>
                        </div>

                        {/* Experience Section */}
                        <div className="mt-4">
                            <div className="card dark:bg-gray-800">
                                <div className="card-header dark:bg-gray-700">
                                    <h6 className="mb-0 dark:text-white">
                                        <i className="la la-briefcase me-2"></i>Work Experience
                                    </h6>
                                </div>
                                <div className="card-body">
                                    <Experiences />
                                </div>
                            </div>
                        </div>

                        {/* Skills Section */}
                        <div className="mt-4">
                            <div className="card dark:bg-gray-800">
                                <div className="card-header dark:bg-gray-700">
                                    <h6 className="mb-0 dark:text-white">
                                        <i className="la la-tools me-2"></i>Skills & Expertise
                                    </h6>
                                </div>
                                <div className="card-body">
                                    <div className="form-group">
                                        <label className="form-label dark:text-white">Select Your Skills</label>
                                        <SkillsMultiple />
                                        <small className="form-text text-muted dark:text-gray-400">
                                            Choose skills that match your experience and expertise
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Certifications Section */}
                        <div className="mt-4">
                            <div className="card dark:bg-gray-800">
                                <div className="card-header dark:bg-gray-700">
                                    <h6 className="mb-0 dark:text-white">
                                        <i className="la la-certificate me-2"></i>Certifications & Licenses
                                    </h6>
                                </div>
                                <div className="card-body">
                                    <CertificationsManager />
                                </div>
                            </div>
                        </div>

                        {/* Awards Section */}
                        <div className="mt-4">
                            <div className="card dark:bg-gray-800">
                                <div className="card-header dark:bg-gray-700">
                                    <h6 className="mb-0 dark:text-white">
                                        <i className="la la-trophy me-2"></i>Awards & Achievements
                                    </h6>
                                </div>
                                <div className="card-body">
                                    <RealAwards />
                                </div>
                            </div>
                        </div>

                        {/* Quad Resume Generator Section */}
                        <div className="mt-4">
                            <QuadResumeGenerator />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileEditModal;
