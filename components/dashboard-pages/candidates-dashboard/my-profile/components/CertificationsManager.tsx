"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Certification {
    id?: string;
    name: string;
    issuer: string;
    issueDate: string;
    expiryDate: string;
    credentialId?: string;
    status: 'active' | 'expired' | 'pending';
}

const CertificationsManager = () => {
    const { data: session } = useSession();
    const [certifications, setCertifications] = useState<Certification[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingCert, setEditingCert] = useState<Certification | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<Certification>({
        name: '',
        issuer: '',
        issueDate: '',
        expiryDate: '',
        credentialId: '',
        status: 'active'
    });

    useEffect(() => {
        if (session?.user?.id) {
            fetchCertifications();
        }
    }, [session?.user?.id]);

    const fetchCertifications = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates/certifications', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setCertifications(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching certifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const url = editingCert
                ? `/api/candidates/certifications/${editingCert.id}`
                : '/api/candidates/certifications';

            const method = editingCert ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                await fetchCertifications();
                handleCloseModal();
            } else {
                throw new Error('Failed to save certification');
            }
        } catch (error) {
            console.error('Error saving certification:', error);
            alert('Failed to save certification');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (certId: string) => {
        if (!confirm('Are you sure you want to delete this certification?')) return;

        try {
            const response = await fetch(`/api/candidates/certifications/${certId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                await fetchCertifications();
            } else {
                throw new Error('Failed to delete certification');
            }
        } catch (error) {
            console.error('Error deleting certification:', error);
            alert('Failed to delete certification');
        }
    };

    const handleEdit = (cert: Certification) => {
        setEditingCert(cert);
        setFormData({ ...cert });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCert(null);
        setFormData({
            name: '',
            issuer: '',
            issueDate: '',
            expiryDate: '',
            credentialId: '',
            status: 'active'
        });
    };

    const getStatusBadge = (status: string, expiryDate: string) => {
        const isExpired = new Date(expiryDate) < new Date();
        const actualStatus = isExpired ? 'expired' : status;

        const badges = {
            active: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
            expired: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
            pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
        };

        return badges[actualStatus as keyof typeof badges] || badges.active;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading certifications...</span>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h6 className="mb-1 dark:text-white">Professional Certifications</h6>
                    <p className="text-muted small mb-0">Manage your professional certifications and licenses</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn btn-primary btn-sm"
                >
                    <i className="la la-plus me-1"></i>
                    Add Certification
                </button>
            </div>

            {certifications.length === 0 ? (
                <div className="text-center py-4">
                    <i className="la la-certificate text-muted mb-3" style={{ fontSize: '3rem' }}></i>
                    <h6 className="text-muted">No Certifications Added</h6>
                    <p className="text-muted small mb-3">
                        Add your professional certifications to showcase your qualifications
                    </p>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn btn-primary btn-sm"
                    >
                        Add Your First Certification
                    </button>
                </div>
            ) : (
                <div className="row">
                    {certifications.map((cert) => (
                        <div key={cert.id} className="col-md-6 mb-3">
                            <div className="card dark:bg-gray-700 h-100">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <h6 className="card-title mb-1 dark:text-white">{cert.name}</h6>
                                        <span className={`badge ${getStatusBadge(cert.status, cert.expiryDate)}`}>
                                            {new Date(cert.expiryDate) < new Date() ? 'Expired' : cert.status}
                                        </span>
                                    </div>
                                    <p className="text-muted small mb-2">
                                        <i className="la la-building me-1"></i>
                                        {cert.issuer}
                                    </p>
                                    {cert.credentialId && (
                                        <p className="text-muted small mb-2">
                                            <i className="la la-id-card me-1"></i>
                                            ID: {cert.credentialId}
                                        </p>
                                    )}
                                    <div className="row text-muted small mb-3">
                                        <div className="col-6">
                                            <i className="la la-calendar me-1"></i>
                                            Issued: {formatDate(cert.issueDate)}
                                        </div>
                                        <div className="col-6">
                                            <i className="la la-calendar-times me-1"></i>
                                            Expires: {formatDate(cert.expiryDate)}
                                        </div>
                                    </div>
                                    <div className="d-flex gap-2">
                                        <button
                                            onClick={() => handleEdit(cert)}
                                            className="btn btn-outline-primary btn-sm flex-1"
                                        >
                                            <i className="la la-edit me-1"></i>
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(cert.id!)}
                                            className="btn btn-outline-danger btn-sm"
                                        >
                                            <i className="la la-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content dark:bg-gray-800">
                            <div className="modal-header dark:border-gray-700">
                                <h5 className="modal-title dark:text-white">
                                    {editingCert ? 'Edit Certification' : 'Add New Certification'}
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close dark:text-white"
                                    onClick={handleCloseModal}
                                ></button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label dark:text-white">
                                                Certification Name *
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                placeholder="e.g., OSHA 30-Hour Construction"
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label dark:text-white">
                                                Issuing Organization *
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                value={formData.issuer}
                                                onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
                                                placeholder="e.g., OSHA, NCCER, AWS"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label dark:text-white">
                                                Issue Date *
                                            </label>
                                            <input
                                                type="date"
                                                className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                value={formData.issueDate}
                                                onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label dark:text-white">
                                                Expiry Date *
                                            </label>
                                            <input
                                                type="date"
                                                className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                value={formData.expiryDate}
                                                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label dark:text-white">
                                                Credential ID
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                value={formData.credentialId}
                                                onChange={(e) => setFormData({ ...formData, credentialId: e.target.value })}
                                                placeholder="Certificate/License Number"
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label dark:text-white">
                                                Status
                                            </label>
                                            <select
                                                className="form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                value={formData.status}
                                                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                            >
                                                <option value="active">Active</option>
                                                <option value="pending">Pending</option>
                                                <option value="expired">Expired</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer dark:border-gray-700">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={handleCloseModal}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={saving}
                                    >
                                        {saving ? 'Saving...' : (editingCert ? 'Update' : 'Add')} Certification
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CertificationsManager;
