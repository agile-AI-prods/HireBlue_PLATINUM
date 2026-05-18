"use client";
import { useState } from 'react';

interface UseFileUploadProps {
  onSuccess?: (url: string, file: File) => void;
  onError?: (error: string) => void;
  fileType?: 'resume' | 'document' | 'image';
}

interface UploadResult {
  url: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
}

export const useFileUpload = ({ onSuccess, onError, fileType = 'document' }: UseFileUploadProps = {}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadFile = async (file: File): Promise<UploadResult | null> => {
    try {
      setUploading(true);
      setUploadError(null);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', fileType);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      const uploadResult = result.data as UploadResult;

      onSuccess?.(uploadResult.url, file);
      return uploadResult;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      setUploadError(errorMessage);
      onError?.(errorMessage);
      console.error('Upload error:', error);
      return null;
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const deleteFile = async (fileUrl: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/upload?url=${encodeURIComponent(fileUrl)}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Delete failed');
      }

      return true;
    } catch (error) {
      console.error('Delete error:', error);
      return false;
    }
  };

  const clearError = () => {
    setUploadError(null);
  };

  return {
    uploadFile,
    deleteFile,
    clearError,
    uploading,
    uploadProgress,
    uploadError
  };
};
