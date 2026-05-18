"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Certification {
    id: string;
    name: string;
    issuer: string;
    issueDate: string;
    expiryDate: string;
    credentialId?: string;
    status: string;
}

interface ReadOnlyCertificationsProps {
    onEditClick: () => void;
}

const ReadOnlyCertifications: React.FC<ReadOnlyCertificationsProps> = ({ onEditClick }) => {
    const { data: session } = useSession();
    const [certifications, setCertifications] = useState<Certification[]>([]);
    const [loading, setLoading] = useState(true);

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

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
    };

    const getStatusBadge = (status: string, expiryDate: string) => {
        const now = new Date();
        const expiry = new Date(expiryDate);

        if (status === 'expired' || expiry < now) {
            return <span className="badge bg-danger small">Expired</span>;
        } else if (status === 'pending') {
            return <span className="badge bg-warning small">Pending</span>;
        } else {
            return <span className="badge bg-success small">Active</span>;
        }
    };

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
            </div>
        );
    }

    return (
        <div className="card mb-4 dark:bg-gray-800">
            <div className="card-header dark:bg-gray-700 d-flex justify-content-between align-items-center">
                <h6 className="mb-0 dark:text-white">
                    <i className="la la-certificate me-2"></i>Certifications & Licenses ({certifications.length})
                </h6>
                <button
                    onClick={onEditClick}
                    className="btn btn-outline-primary btn-sm"
                >
                    <i className="la la-edit me-1"></i>
                    Edit
                </button>
            </div>
            <div className="card-body">
                {certifications.length === 0 ? (
                    <div className="text-center py-4">
                        <i className="la la-certificate text-muted" style={{ fontSize: '48px' }}></i>
                        <p className="text-muted mt-2 mb-3">No certifications added yet</p>
                        <button
                            onClick={onEditClick}
                            className="btn btn-primary btn-sm"
                        >
                            <i className="la la-plus me-1"></i>
                            Add Certification
                        </button>
                    </div>
                ) : (
                    <div className="certifications-list">
                        {certifications.map((cert, index) => (
                            <div key={cert.id} className={`certification-item ${index !== certifications.length - 1 ? 'border-bottom pb-3 mb-3' : ''}`}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div className="flex-grow-1">
                                        <div className="d-flex align-items-center gap-2 mb-1">
                                            <h6 className="mb-0 dark:text-white">{cert.name}</h6>
                                            {getStatusBadge(cert.status, cert.expiryDate)}
                                        </div>
                                        <p className="text-primary mb-1">{cert.issuer}</p>
                                        <div className="row">
                                            <div className="col-md-6">
                                                <p className="text-muted small mb-1">
                                                    <strong>Issued:</strong> {formatDate(cert.issueDate)}
                                                </p>
                                            </div>
                                            <div className="col-md-6">
                                                <p className="text-muted small mb-1">
                                                    <strong>Expires:</strong> {formatDate(cert.expiryDate)}
                                                </p>
                                            </div>
                                        </div>
                                        {cert.credentialId && (
                                            <p className="text-muted small mb-0">
                                                <strong>Credential ID:</strong> {cert.credentialId}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReadOnlyCertifications;
