"use client";
import { useState, useRef, useCallback } from 'react';

interface FileUploadProps {
    onFileSelect: (file: File | null) => void;
    acceptedTypes?: string[];
    maxSize?: number; // in MB
    currentFile?: string;
    label?: string;
    description?: string;
    className?: string;
    multiple?: boolean;
    disabled?: boolean;
}

const FileUpload = ({
    onFileSelect,
    acceptedTypes = ['.pdf', '.doc', '.docx'],
    maxSize = 5, // 5MB default
    currentFile,
    label = 'Upload Document',
    description = 'Select a file to upload',
    className = '',
    multiple = false,
    disabled = false
}: FileUploadProps) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const validateFile = (file: File): string | null => {
        // Check file size
        if (file.size > maxSize * 1024 * 1024) {
            return `File size must be less than ${maxSize}MB`;
        }

        // Check file type
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
        if (!acceptedTypes.some(type => type.toLowerCase() === fileExtension)) {
            return `File type must be one of: ${acceptedTypes.join(', ')}`;
        }

        return null;
    };

    const handleFileSelect = useCallback(async (file: File) => {
        setUploadError(null);

        const error = validateFile(file);
        if (error) {
            setUploadError(error);
            return;
        }

        setUploading(true);
        try {
            onFileSelect(file);
        } catch (error) {
            setUploadError('Failed to process file');
            console.error('File upload error:', error);
        } finally {
            setUploading(false);
        }
    }, [onFileSelect, maxSize, acceptedTypes]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleClick = () => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    };

    const handleRemove = () => {
        setUploadError(null);
        onFileSelect(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const getFileIcon = (fileName: string) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf': return 'la-file-pdf-o text-danger';
            case 'doc':
            case 'docx': return 'la-file-word-o text-primary';
            case 'jpg':
            case 'jpeg':
            case 'png': return 'la-file-image-o text-success';
            default: return 'la-file-o text-muted';
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className={`file-upload-component ${className}`}>
            {label && (
                <label className="form-label dark:text-white mb-2">
                    {label}
                    {!multiple && ' *'}
                </label>
            )}

            <div
                className={`file-upload-area border-2 border-dashed rounded p-4 text-center position-relative
          ${isDragOver ? 'border-primary bg-primary bg-opacity-10' : 'border-gray-300'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${uploadError ? 'border-danger' : ''}
        `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleClick}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={acceptedTypes.join(',')}
                    onChange={handleInputChange}
                    multiple={multiple}
                    disabled={disabled}
                    className="d-none"
                />

                {uploading ? (
                    <div className="uploading-state">
                        <div className="spinner-border text-primary mb-2" role="status">
                            <span className="visually-hidden">Uploading...</span>
                        </div>
                        <p className="mb-0 text-muted dark:text-gray-400">Uploading file...</p>
                    </div>
                ) : currentFile ? (
                    <div className="uploaded-file d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                            <i className={`la ${getFileIcon(currentFile)} me-2`} style={{ fontSize: '1.5rem' }}></i>
                            <div>
                                <p className="mb-0 fw-bold dark:text-white">{currentFile.split('/').pop()}</p>
                                <small className="text-muted dark:text-gray-400">Current file</small>
                            </div>
                        </div>
                        <div className="file-actions">
                            <a
                                href={currentFile}
                                download
                                className="btn btn-outline-primary btn-sm me-2"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <i className="la la-download"></i>
                            </a>
                            <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemove();
                                }}
                            >
                                <i className="la la-times"></i>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="upload-prompt">
                        <i className="la la-cloud-upload text-muted mb-2" style={{ fontSize: '3rem' }}></i>
                        <p className="mb-1 dark:text-white">{description}</p>
                        <p className="mb-0 text-muted dark:text-gray-400 small">
                            Drag and drop or click to select
                        </p>
                        <p className="mb-0 text-muted dark:text-gray-400 small">
                            Supported: {acceptedTypes.join(', ')} (max {maxSize}MB)
                        </p>
                    </div>
                )}
            </div>

            {uploadError && (
                <div className="alert alert-danger mt-2 mb-0">
                    <i className="la la-exclamation-triangle me-2"></i>
                    {uploadError}
                </div>
            )}

            {description && !currentFile && !uploadError && (
                <small className="form-text text-muted dark:text-gray-400 mt-1">
                    {description}
                </small>
            )}
        </div>
    );
};

export default FileUpload;
