import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  DocumentTextIcon, 
  CloudArrowUpIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import type { FileUploadProps } from '../../types';

const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  maxSize,
  isLoading,
  error
}) => {
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadStatus('uploading');
      
      try {
        await onFileSelect(file);
        setUploadStatus('success');
      } catch (err) {
        setUploadStatus('error');
        console.error('File upload error:', err);
      }
    }
  }, [onFileSelect]);

  const onDropRejected = useCallback((rejectedFiles: any[]) => {
    setUploadStatus('error');
    console.error('File rejected:', rejectedFiles);
  }, []);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject,
    fileRejections
  } = useDropzone({
    onDrop,
    onDropRejected,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize,
    multiple: false,
    disabled: isLoading
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getDropzoneClasses = () => {
    let baseClasses = 'border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer';
    
    if (isLoading) {
      return `${baseClasses} border-gray-300 bg-gray-50 cursor-not-allowed`;
    }
    
    if (isDragReject || error || uploadStatus === 'error') {
      return `${baseClasses} border-red-300 bg-red-50 hover:bg-red-100`;
    }
    
    if (isDragActive) {
      return `${baseClasses} border-primary-400 bg-primary-50`;
    }
    
    if (uploadStatus === 'success') {
      return `${baseClasses} border-green-300 bg-green-50`;
    }
    
    return `${baseClasses} border-gray-300 hover:border-primary-400 hover:bg-primary-50`;
  };

  const getUploadIcon = () => {
    if (uploadStatus === 'success') {
      return <CheckCircleIcon className="w-12 h-12 text-green-500 mx-auto mb-4" />;
    }
    
    if (error || uploadStatus === 'error' || isDragReject) {
      return <ExclamationTriangleIcon className="w-12 h-12 text-red-500 mx-auto mb-4" />;
    }
    
    if (isLoading || uploadStatus === 'uploading') {
      return (
        <div className="w-12 h-12 mx-auto mb-4">
          <div className="animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 w-12 h-12"></div>
        </div>
      );
    }
    
    return <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />;
  };

  const getStatusMessage = () => {
    if (uploadStatus === 'success') {
      return {
        title: 'File uploaded successfully!',
        subtitle: 'Your resume is ready for analysis.'
      };
    }
    
    if (error) {
      return {
        title: 'Upload failed',
        subtitle: error
      };
    }
    
    if (fileRejections.length > 0) {
      const rejection = fileRejections[0];
      const errorMessage = rejection.errors[0]?.message || 'File rejected';
      return {
        title: 'File not accepted',
        subtitle: errorMessage
      };
    }
    
    if (isDragReject) {
      return {
        title: 'Invalid file type',
        subtitle: 'Please upload a PDF, DOCX, or TXT file.'
      };
    }
    
    if (isLoading || uploadStatus === 'uploading') {
      return {
        title: 'Processing your resume...',
        subtitle: 'Please wait while we prepare your file for direct AI analysis.'
      };
    }
    
    if (isDragActive) {
      return {
        title: 'Drop your resume here',
        subtitle: 'Release to upload your file.'
      };
    }
    
    return {
      title: 'Upload your resume',
      subtitle: 'Drag and drop your resume here, or click to browse.'
    };
  };

  const statusMessage = getStatusMessage();

  return (
    <div className="space-y-4">
      <div {...getRootProps()} className={getDropzoneClasses()}>
        <input {...getInputProps()} />
        
        {getUploadIcon()}
        
        <div className="space-y-2">
          <h3 className="text-lg font-medium text-gray-900">
            {statusMessage.title}
          </h3>
          <p className="text-gray-600">
            {statusMessage.subtitle}
          </p>
        </div>

        {uploadStatus === 'idle' && !isDragActive && (
          <div className="mt-6 space-y-4">
            <button
              type="button"
              className="btn-primary inline-flex items-center space-x-2"
              disabled={isLoading}
            >
              <DocumentTextIcon className="w-5 h-5" />
              <span>Choose File</span>
            </button>
            
            <div className="text-sm text-gray-500 space-y-1">
              <p>Supported formats: PDF, DOCX, TXT</p>
              <p>Maximum file size: {formatFileSize(maxSize)}</p>
            </div>
          </div>
        )}
      </div>

      {/* File Requirements */}
      <div className="card bg-blue-50 border-blue-200">
        <h4 className="font-medium text-blue-900 mb-2">File Requirements</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Resume should be in PDF, DOCX, or TXT format</li>
          <li>• File size should be less than {formatFileSize(maxSize)}</li>
          <li>• Documents are analyzed directly by AI without text extraction</li>
          <li>• For best results, use a well-formatted resume</li>
        </ul>
      </div>

      {/* Privacy Notice */}
      <div className="card bg-green-50 border-green-200">
        <h4 className="font-medium text-green-900 mb-2">Privacy & Security</h4>
        <p className="text-sm text-green-800">
          Your resume data is processed securely and is not stored permanently. 
          We only analyze the content to provide you with personalized recommendations.
        </p>
      </div>
    </div>
  );
};

export default FileUpload;