"use client";
import { useState } from "react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";

const ChangePasswordPage = () => {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [success, setSuccess] = useState(false);

    const validatePassword = (password: string) => {
        const errors = [];
        if (password.length < 8) errors.push('At least 8 characters long');
        if (!/(?=.*[a-z])/.test(password)) errors.push('Include lowercase letters');
        if (!/(?=.*[A-Z])/.test(password)) errors.push('Include uppercase letters');
        if (!/(?=.*\d)/.test(password)) errors.push('Include at least one number');
        if (!/(?=.*[!@#$%^&*])/.test(password)) errors.push('Include special characters');
        return errors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setSuccess(false);

        // Validation
        const newErrors: { [key: string]: string } = {};

        if (!formData.currentPassword) {
            newErrors.currentPassword = 'Current password is required';
        }

        if (!formData.newPassword) {
            newErrors.newPassword = 'New password is required';
        } else {
            const passwordErrors = validatePassword(formData.newPassword);
            if (passwordErrors.length > 0) {
                newErrors.newPassword = passwordErrors[0];
            }
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.newPassword !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            setLoading(true);
            const response = await fetch('/api/auth/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    currentPassword: formData.currentPassword,
                    newPassword: formData.newPassword
                })
            });

            if (response.ok) {
                setSuccess(true);
                setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                const result = await response.json();
                setErrors({ currentPassword: result.error || 'Failed to change password' });
            }
        } catch (error) {
            console.error('Error changing password:', error);
            setErrors({ general: 'An error occurred. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const getPasswordStrength = (password: string) => {
        const errors = validatePassword(password);
        if (password.length === 0) return { strength: 0, label: '', color: '' };
        if (errors.length > 3) return { strength: 25, label: 'Weak', color: 'bg-danger' };
        if (errors.length > 1) return { strength: 50, label: 'Fair', color: 'bg-warning' };
        if (errors.length === 1) return { strength: 75, label: 'Good', color: 'bg-info' };
        return { strength: 100, label: 'Strong', color: 'bg-success' };
    };

    const passwordStrength = getPasswordStrength(formData.newPassword);

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">

            <DashboardRecruiterSidebar />

            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Change Password" />
                    <MenuToggler />

                    <div className="row justify-content-center">
                        <div className="col-xl-6 col-lg-8">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="text-center mb-4">
                                        <i className="la la-lock text-primary mb-3" style={{ fontSize: '3rem' }}></i>
                                        <h4 className="dark:text-white">Change Your Password</h4>
                                        <p className="text-muted dark:text-gray-400">
                                            Keep your account secure with a strong password
                                        </p>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {success && (
                                        <div className="alert alert-success">
                                            <i className="la la-check-circle me-2"></i>
                                            Password changed successfully! Your account is now more secure.
                                        </div>
                                    )}

                                    {errors.general && (
                                        <div className="alert alert-danger">
                                            <i className="la la-exclamation-triangle me-2"></i>
                                            {errors.general}
                                        </div>
                                    )}

                                    <form className="default-form" onSubmit={handleSubmit}>
                                        <div className="form-group">
                                            <label className="dark:text-white">Current Password *</label>
                                            <div className="position-relative">
                                                <input
                                                    type="password"
                                                    value={formData.currentPassword}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                                    placeholder="Enter your current password"
                                                    className={errors.currentPassword ? 'is-invalid' : ''}
                                                    required
                                                />
                                                <i className="la la-lock position-absolute" style={{ right: '15px', top: '15px', color: '#999' }}></i>
                                            </div>
                                            {errors.currentPassword && (
                                                <div className="invalid-feedback d-block">
                                                    {errors.currentPassword}
                                                </div>
                                            )}
                                        </div>

                                        <div className="form-group">
                                            <label className="dark:text-white">New Password *</label>
                                            <div className="position-relative">
                                                <input
                                                    type="password"
                                                    value={formData.newPassword}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                                                    placeholder="Enter your new password"
                                                    className={errors.newPassword ? 'is-invalid' : ''}
                                                    required
                                                />
                                                <i className="la la-key position-absolute" style={{ right: '15px', top: '15px', color: '#999' }}></i>
                                            </div>
                                            {errors.newPassword && (
                                                <div className="invalid-feedback d-block">
                                                    {errors.newPassword}
                                                </div>
                                            )}

                                            {formData.newPassword && (
                                                <div className="mt-2">
                                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                                        <small className="text-muted dark:text-gray-400">Password Strength:</small>
                                                        <small className={`fw-bold ${passwordStrength.strength >= 75 ? 'text-success' : passwordStrength.strength >= 50 ? 'text-warning' : 'text-danger'}`}>
                                                            {passwordStrength.label}
                                                        </small>
                                                    </div>
                                                    <div className="progress" style={{ height: '4px' }}>
                                                        <div
                                                            className={`progress-bar ${passwordStrength.color}`}
                                                            style={{ width: `${passwordStrength.strength}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="form-group">
                                            <label className="dark:text-white">Confirm New Password *</label>
                                            <div className="position-relative">
                                                <input
                                                    type="password"
                                                    value={formData.confirmPassword}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                                    placeholder="Confirm your new password"
                                                    className={errors.confirmPassword ? 'is-invalid' : ''}
                                                    required
                                                />
                                                <i className="la la-check position-absolute" style={{ right: '15px', top: '15px', color: formData.confirmPassword && formData.newPassword === formData.confirmPassword ? '#28a745' : '#999' }}></i>
                                            </div>
                                            {errors.confirmPassword && (
                                                <div className="invalid-feedback d-block">
                                                    {errors.confirmPassword}
                                                </div>
                                            )}
                                            {formData.confirmPassword && formData.newPassword === formData.confirmPassword && (
                                                <div className="text-success small mt-1">
                                                    <i className="la la-check me-1"></i>
                                                    Passwords match
                                                </div>
                                            )}
                                        </div>

                                        <div className="form-group">
                                            <button type="submit" className="theme-btn btn-style-one w-100" disabled={loading}>
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        Updating Password...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="la la-save me-2"></i>
                                                        Update Password
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>

                                    <div className="mt-4 p-3 bg-light dark:bg-gray-700 rounded">
                                        <h6 className="dark:text-white mb-2">
                                            <i className="la la-shield text-success me-2"></i>
                                            Password Security Requirements:
                                        </h6>
                                        <ul className="small text-muted dark:text-gray-400 mb-0">
                                            <li className={formData.newPassword.length >= 8 ? 'text-success' : ''}>
                                                <i className={`la ${formData.newPassword.length >= 8 ? 'la-check text-success' : 'la-times text-danger'} me-1`}></i>
                                                At least 8 characters long
                                            </li>
                                            <li className={/(?=.*[a-z])/.test(formData.newPassword) ? 'text-success' : ''}>
                                                <i className={`la ${/(?=.*[a-z])/.test(formData.newPassword) ? 'la-check text-success' : 'la-times text-danger'} me-1`}></i>
                                                Include lowercase letters (a-z)
                                            </li>
                                            <li className={/(?=.*[A-Z])/.test(formData.newPassword) ? 'text-success' : ''}>
                                                <i className={`la ${/(?=.*[A-Z])/.test(formData.newPassword) ? 'la-check text-success' : 'la-times text-danger'} me-1`}></i>
                                                Include uppercase letters (A-Z)
                                            </li>
                                            <li className={/(?=.*\d)/.test(formData.newPassword) ? 'text-success' : ''}>
                                                <i className={`la ${/(?=.*\d)/.test(formData.newPassword) ? 'la-check text-success' : 'la-times text-danger'} me-1`}></i>
                                                Include at least one number (0-9)
                                            </li>
                                            <li className={/(?=.*[!@#$%^&*])/.test(formData.newPassword) ? 'text-success' : ''}>
                                                <i className={`la ${/(?=.*[!@#$%^&*])/.test(formData.newPassword) ? 'la-check text-success' : 'la-times text-danger'} me-1`}></i>
                                                Include special characters (!@#$%^&*)
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="mt-4 p-3 border border-warning rounded bg-warning bg-opacity-10">
                                        <h6 className="text-warning mb-2">
                                            <i className="la la-exclamation-triangle me-2"></i>
                                            Security Tips:
                                        </h6>
                                        <ul className="small text-muted dark:text-gray-400 mb-0">
                                            <li>Use a unique password that you don't use elsewhere</li>
                                            <li>Consider using a password manager</li>
                                            <li>Enable two-factor authentication when available</li>
                                            <li>Change your password regularly</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ChangePasswordPage;
