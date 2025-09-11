import React from 'react';
import { 
  CheckIcon,
  XMarkIcon,
  DocumentIcon
} from '@heroicons/react/24/outline';
import type { FilePreviewProps } from '../../types';

const FilePreview: React.FC<FilePreviewProps> = ({
  file,
  extractedText,
  onConfirm,
  onReject,
  isLoading = false
}) => {

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileTypeIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'pdf':
        return '📄';
      case 'docx':
      case 'doc':
        return '📝';
      case 'txt':
        return '📋';
      default:
        return '📄';
    }
  };

  const wordCount = extractedText.split(/\s+/).filter(word => word.length > 0).length;
  const charCount = extractedText.length;

  return (
    <div className="space-y-6">
      {/* File Information */}
      <div className="card">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <DocumentIcon className="w-6 h-6 text-primary-600" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-2xl">{getFileTypeIcon(file.name)}</span>
              <h3 className="text-lg font-medium text-gray-900 truncate">
                {file.name}
              </h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">Size:</span> {formatFileSize(file.size)}
              </div>
              <div>
                <span className="font-medium">Type:</span> {file.type || 'Unknown'}
              </div>
              <div>
                <span className="font-medium">Words:</span> {wordCount.toLocaleString()}
              </div>
              <div>
                <span className="font-medium">Characters:</span> {charCount.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button
          onClick={onConfirm}
          disabled={isLoading || !extractedText.trim()}
          className="btn-primary flex-1 inline-flex items-center justify-center space-x-2 py-3"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full border-2 border-white border-t-transparent w-5 h-5"></div>
              <span>Starting Analysis...</span>
            </>
          ) : (
            <>
              <CheckIcon className="w-5 h-5" />
              <span>Start AI Analysis</span>
            </>
          )}
        </button>
        
        <button
          onClick={onReject}
          disabled={isLoading}
          className="btn-secondary flex-1 inline-flex items-center justify-center space-x-2 py-3"
        >
          <XMarkIcon className="w-5 h-5" />
          <span>Upload Different File</span>
        </button>
      </div>

      {/* Analysis Preview */}
      <div className="card bg-gradient-to-r from-primary-50 to-secondary-50">
        <h4 className="font-medium text-gray-900 mb-3">What happens next?</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
              1
            </div>
            <div>
              <div className="font-medium text-gray-900">Content Analysis</div>
              <div className="text-gray-600">AI analyzes your resume structure and content quality</div>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
              2
            </div>
            <div>
              <div className="font-medium text-gray-900">ATS Check</div>
              <div className="text-gray-600">Evaluates compatibility with tracking systems</div>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
              3
            </div>
            <div>
              <div className="font-medium text-gray-900">Recommendations</div>
              <div className="text-gray-600">Receive personalized improvement suggestions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilePreview;