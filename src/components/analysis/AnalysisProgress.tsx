import React from 'react';
import { CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import type { AnalysisProgressProps } from '../../types';

const AnalysisProgress: React.FC<AnalysisProgressProps> = ({
  currentStep,
  progress,
  estimatedTime,
  currentTask
}) => {
  const steps = [
    {
      id: 'upload',
      name: 'File Upload',
      description: 'Resume uploaded successfully'
    },
    {
      id: 'preview',
      name: 'Text Extraction',
      description: 'Extracting text from your resume'
    },
    {
      id: 'analyzing',
      name: 'AI Analysis',
      description: 'Analyzing content, structure, and ATS compatibility'
    },
    {
      id: 'completed',
      name: 'Complete',
      description: 'Analysis completed successfully'
    }
  ];

  const getStepStatus = (stepId: string) => {
    const stepIndex = steps.findIndex(step => step.id === stepId);
    const currentIndex = steps.findIndex(step => step.id === currentStep);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
          <div className="animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 w-10 h-10"></div>
        </div>
        
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Analyzing Your Resume
          </h2>
          <p className="text-gray-600 mt-2">
            {currentTask || 'Our AI is analyzing your resume content and structure'}
          </p>
        </div>
        
        {estimatedTime && (
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500 bg-gray-100 rounded-full px-4 py-2">
            <ClockIcon className="w-4 h-4" />
            <span>Estimated time remaining: {formatTime(estimatedTime)}</span>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-gray-300" />
        </div>
        
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const status = getStepStatus(step.id);
            
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div
                  className={`
                    relative w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${
                      status === 'completed'
                        ? 'bg-primary-600 text-white'
                        : status === 'current'
                        ? 'bg-primary-600 text-white'
                        : 'bg-white border-2 border-gray-300 text-gray-400'
                    }
                  `}
                >
                  {status === 'completed' ? (
                    <CheckCircleIcon className="w-5 h-5" />
                  ) : status === 'current' ? (
                    <div className="animate-pulse w-3 h-3 bg-white rounded-full" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                
                <div className="mt-3 text-center max-w-24">
                  <div
                    className={`text-sm font-medium ${
                      status === 'current' ? 'text-primary-600' : 'text-gray-500'
                    }`}
                  >
                    {step.name}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {step.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card text-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="font-medium text-gray-900">Content Analysis</h3>
          <p className="text-sm text-gray-600 mt-1">
            Evaluating resume structure, formatting, and content quality
          </p>
        </div>
        
        <div className="card text-center">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="font-medium text-gray-900">ATS Compatibility</h3>
          <p className="text-sm text-gray-600 mt-1">
            Checking compatibility with Applicant Tracking Systems
          </p>
        </div>
        
        <div className="card text-center">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="font-medium text-gray-900">Skills Assessment</h3>
          <p className="text-sm text-gray-600 mt-1">
            Analyzing skills and identifying improvement opportunities
          </p>
        </div>
      </div>

      <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <h3 className="font-medium text-blue-900 mb-3">Tips for a Better Resume</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-medium mb-2">Content Tips:</h4>
            <ul className="space-y-1">
              <li>Use action verbs to start bullet points</li>
              <li>Include quantifiable achievements</li>
              <li>Tailor content to job descriptions</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Formatting Tips:</h4>
            <ul className="space-y-1">
              <li>Keep formatting simple and clean</li>
              <li>Use standard section headings</li>
              <li>Maintain consistent spacing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisProgress;