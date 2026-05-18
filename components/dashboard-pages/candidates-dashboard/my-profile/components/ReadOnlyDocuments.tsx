"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Document {
    id: string;
    fileName: string;
    documentType: string;
    fileSize: number;
    uploadedAt: string;
}

interface ReadOnlyDocumentsProps {
    onEditClick: () => void;
}

const ReadOnlyDocuments: React.FC<ReadOnlyDocumentsProps> = ({ onEditClick }) => {
    const { data: session } = useSession();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.id) {
            fetchDocuments();
        }
    }, [session?.user?.id]);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                const candidate = data.data;
                if (candidate?.documents) {
                    setDocuments(candidate.documents);
                }
            }
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getDocumentIcon = (documentType: string) => {
        switch (documentType.toLowerCase()) {
            case 'resume':
                return 'la-file-text';
            case 'cover_letter':
                return 'la-file-alt';
            case 'certificate':
                return 'la-certificate';
            case 'portfolio':
                return 'la-folder';
            default:
                return 'la-file';
        }
    };

    const getDocumentTypeLabel = (documentType: string) => {
        const types: Record<string, string> = {
            'resume': 'Resume',
            'cover_letter': 'Cover Letter',
            'certificate': 'Certificate',
            'portfolio': 'Portfolio',
            'other': 'Other'
        };
        return types[documentType] || documentType;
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
                    <i className="la la-upload me-2"></i>Resume Documents ({documents.length})
                </h6>
                <button
                    onClick={onEditClick}
                    className="btn btn-outline-primary btn-sm"
                >
                    <i className="la la-edit me-1"></i>
                    Manage
                </button>
            </div>
            <div className="card-body">
                {documents.length === 0 ? (
                    <div className="text-center py-4">
                        <i className="la la-upload text-muted" style={{ fontSize: '48px' }}></i>
                        <p className="text-muted mt-2 mb-3">No documents uploaded yet</p>
                        <button
                            onClick={onEditClick}
                            className="btn btn-primary btn-sm"
                        >
                            <i className="la la-plus me-1"></i>
                            Upload Documents
                        </button>
                    </div>
                ) : (
                    <div className="documents-list">
                        {documents.map((doc, index) => (
                            <div key={doc.id} className={`document-item d-flex align-items-center ${index !== documents.length - 1 ? 'border-bottom pb-3 mb-3' : ''}`}>
                                <div className="document-icon me-3">
                                    <i className={`la ${getDocumentIcon(doc.documentType)} text-primary`} style={{ fontSize: '24px' }}></i>
                                </div>
                                <div className="flex-grow-1">
                                    <h6 className="mb-1 dark:text-white">{doc.fileName}</h6>
                                    <div className="d-flex align-items-center gap-3">
                                        <span className="badge bg-secondary small">
                                            {getDocumentTypeLabel(doc.documentType)}
                                        </span>
                                        <span className="text-muted small">
                                            {formatFileSize(doc.fileSize)}
                                        </span>
                                        <span className="text-muted small">
                                            Uploaded {formatDate(doc.uploadedAt)}
                                        </span>
                                    </div>
                                </div>
                                <div className="document-actions">
                                    <button className="btn btn-outline-primary btn-sm">
                                        <i className="la la-download me-1"></i>
                                        Download
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReadOnlyDocuments;
