"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface ProfileCompletionModalProps {
    isOpen: boolean;
    onClose: () => void;
    completionStatus: string;
    completionPercentage: number;
    triggerAction?: string; // 'apply_job', 'contact_employer', etc.
}

const ProfileCompletionModal = ({
    isOpen,
    onClose,
    completionStatus,
    completionPercentage,
    triggerAction = 'apply_job'
}: ProfileCompletionModalProps) => {
    const router = useRouter();

    if (!isOpen) return null;

    const handleCompleteProfile = () => {
        router.push('/candidates-dashboard/onboarding');
        onClose();
    };

    const handleContinueAnyway = () => {
        // You can implement logic here to continue with the action
        // For now, just close the modal
        onClose();
    };

    const getModalContent = () => {
        if (completionStatus === 'basic') {
            return {
                title: "Enhance Your Profile for Better Matches",
                message: "Your basic profile is complete, but completing the full profile (salary preferences, availability, fit assessment) will help you get better job matches and higher response rates.",
                ctaText: "Complete Full Profile",
                allowContinue: true
            };
        } else {
            return {
                title: "Complete Your Profile First",
                message: "To apply for jobs, you need to complete at least your basic profile (personal info, license, education, experience).",
                ctaText: "Complete Basic Profile",
                allowContinue: false
            };
        }
    };

    const content = getModalContent();

    return (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content dark:bg-gray-800 dark:text-white">
                    <div className="modal-header border-bottom dark:border-gray-600">
                        <h5 className="modal-title">{content.title}</h5>
                        <button
                            type="button"
                            className="btn-close dark:btn-close-white"
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="modal-body">
                        <div className="mb-3">
                            <div className="d-flex align-items-center mb-3">
                                <div className="me-3">
                                    <i className="la la-user-circle fs-2 text-primary"></i>
                                </div>
                                <div>
                                    <h6 className="mb-1">Profile Completion: {completionPercentage}%</h6>
                                    <div className="progress" style={{ width: '200px', height: '8px' }}>
                                        <div
                                            className="progress-bar"
                                            style={{ width: `${completionPercentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <p className="text-muted dark:text-gray-300">
                                {content.message}
                            </p>

                            {completionStatus === 'basic' && (
                                <div className="alert alert-info dark:bg-blue-600 dark:border-blue-500">
                                    <strong>What you'll gain by completing your full profile:</strong>
                                    <ul className="mb-0 mt-2">
                                        <li>Better job matching based on salary and availability</li>
                                        <li>Fit assessment scores to attract the right employers</li>
                                        <li>Higher visibility in employer searches</li>
                                        <li>Professional PDF resume generation</li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="modal-footer border-top dark:border-gray-600">
                        {content.allowContinue && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary dark:btn-outline-light me-2"
                                onClick={handleContinueAnyway}
                            >
                                Continue Anyway
                            </button>
                        )}
                        <button
                            type="button"
                            className="btn btn-primary dark:bg-blue-600 dark:border-blue-600"
                            onClick={handleCompleteProfile}
                        >
                            {content.ctaText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileCompletionModal;
