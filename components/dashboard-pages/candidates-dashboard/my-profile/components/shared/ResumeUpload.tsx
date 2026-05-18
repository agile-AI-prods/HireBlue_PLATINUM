"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Document {
    id: string;
    fileName: string;
    fileUrl: string;
    documentType: string;
    fileSize: number;
    createdAt: string;
}

const ResumeUpload = () => {
    const { data: session } = useSession();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.id) {
            fetchDocuments();
        }
    }, [session?.user?.id]);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/documents', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setDocuments(data.data?.filter((doc: Document) => doc.documentType === 'resume') || []);
            }
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(file.type)) {
            alert('Please upload a PDF or Word document');
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('type', 'resume');

            const response = await fetch('/api/documents/upload', {
                method: 'POST',
                credentials: 'include',
                body: formData,
            });

            if (response.ok) {
                await fetchDocuments(); // Refresh the documents list
            } else {
                throw new Error('Failed to upload resume');
            }
        } catch (error) {
            console.error('Error uploading resume:', error);
            alert('Failed to upload resume. Please try again.');
        } finally {
            setUploading(false);
            // Reset the input
            e.target.value = '';
        }
    };

    const deleteDocument = async (documentId: string) => {
        if (!confirm('Are you sure you want to delete this resume?')) return;

        try {
            const response = await fetch(`/api/documents/${documentId}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            if (response.ok) {
                await fetchDocuments(); // Refresh the documents list
            } else {
                throw new Error('Failed to delete resume');
            }
        } catch (error) {
            console.error('Error deleting resume:', error);
            alert('Failed to delete resume. Please try again.');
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

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="resume-upload-section">
            {/* Upload Area */}
            <div className="uploading-outer mb-4">
                <div className="uploadButton">
                    <input
                        className="uploadButton-input"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        id="resume-upload"
                        onChange={handleFileUpload}
                        disabled={uploading}
                    />
                    <label
                        className={`uploadButton-button ripple-effect dark:text-white ${uploading ? 'disabled' : ''}`}
                        htmlFor="resume-upload"
                    >
                        {uploading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                Uploading...
                            </>
                        ) : (
                            <>
                                <i className="la la-cloud-upload me-2"></i>
                                Upload Resume
                            </>
                        )}
                    </label>
                    <span className="uploadButton-file-name text-muted">
                        Supported formats: PDF, DOC, DOCX (Max 10MB)
                    </span>
                </div>
            </div>

            {/* Uploaded Documents */}
            {documents.length > 0 && (
                <div className="uploaded-documents">
                    <h6 className="mb-3 dark:text-white">Uploaded Resumes</h6>
                    <div className="row">
                        {documents.map((doc) => (
                            <div key={doc.id} className="col-lg-6 col-md-12 mb-3">
                                <div className="document-item p-3 border rounded dark:border-gray-600">
                                    <div className="d-flex align-items-center">
                                        <div className="document-icon me-3">
                                            <i className={`la ${doc.documentType === 'application/pdf' ? 'la-file-pdf text-danger' : 'la-file-word text-primary'} fs-2`}></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="mb-1 dark:text-white">{doc.fileName}</h6>
                                            <small className="text-muted">
                                                {formatFileSize(doc.fileSize)} • Uploaded on {formatDate(doc.createdAt)}
                                            </small>
                                        </div>
                                        <div className="document-actions d-flex gap-2">
                                            <a
                                                href={doc.fileUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-outline-primary"
                                                title="View/Download"
                                            >
                                                <i className="la la-eye"></i>
                                            </a>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => deleteDocument(doc.id)}
                                                title="Delete"
                                            >
                                                <i className="la la-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {documents.length === 0 && !loading && (
                <div className="text-center py-4">
                    <i className="la la-file-pdf fs-1 text-muted mb-3 d-block"></i>
                    <h6 className="text-muted">No resume uploaded yet</h6>
                    <p className="text-muted small">Upload your resume to share with employers</p>
                </div>
            )}
        </div>
    );
};

export default ResumeUpload;
