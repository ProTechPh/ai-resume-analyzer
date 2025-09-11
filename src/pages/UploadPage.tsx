import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAnalysis } from '../context';
import { FileUpload, FilePreview } from '../components/upload';
import type { ExperienceLevel } from '../types';

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, uploadFile, startAnalysis, resetAnalysis } = useAnalysis();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('mid');
  const [targetIndustry, setTargetIndustry] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const handleFileSelect = async (file: File) => {
    try {
      setSelectedFile(file);
      await uploadFile(file);
      toast.success('File uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload file');
      console.error('Upload error:', error);
    }
  };

  const handleStartAnalysis = async () => {
    if (!state.sessionId && !selectedFile) {
      toast.error('Please upload a file first');
      return;
    }

    try {
      await startAnalysis({
        includeSkillsAnalysis: true,
        includeATSCheck: true,
        includeIndustryInsights: true,
        targetIndustry: targetIndustry || undefined,
        jobDescription: jobDescription || undefined,
        experienceLevel
      });
      
      // Navigate to analysis page
      navigate('/analyze');
    } catch (error) {
      toast.error('Failed to start analysis');
      console.error('Analysis error:', error);
    }
  };

  const handleRejectFile = () => {
    setSelectedFile(null);
    // Reset the analysis state to clear uploaded file
    resetAnalysis();
    toast('File removed. Please upload a new file.');
  };

  const showPreview = state.uploadedFile && state.extractedText;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          Upload Your Resume
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Upload your resume to get started with AI-powered analysis and personalized recommendations.
        </p>
      </div>
      
      {!showPreview ? (
        <div className="space-y-6">
          <FileUpload
            onFileSelect={handleFileSelect}
            acceptedTypes={['.pdf', '.docx', '.txt']}
            maxSize={10 * 1024 * 1024} // 10MB
            isLoading={state.isLoading}
            error={state.error || undefined}
          />
          
          {/* Optional Analysis Settings */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Analysis Settings (Optional)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="experience-level" className="block text-sm font-medium text-gray-700 mb-2">
                  Experience Level
                </label>
                <select
                  id="experience-level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                  className="input-field"
                >
                  <option value="entry">Entry Level (0-2 years)</option>
                  <option value="mid">Mid Level (3-7 years)</option>
                  <option value="senior">Senior Level (8-15 years)</option>
                  <option value="executive">Executive Level (15+ years)</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="target-industry" className="block text-sm font-medium text-gray-700 mb-2">
                  Target Industry
                </label>
                <input
                  type="text"
                  id="target-industry"
                  value={targetIndustry}
                  onChange={(e) => setTargetIndustry(e.target.value)}
                  placeholder="e.g., Technology, Healthcare, Finance"
                  className="input-field"
                />
              </div>
            </div>
            
            <div className="mt-6">
              <label htmlFor="job-description" className="block text-sm font-medium text-gray-700 mb-2">
                Target Job Description (Optional)
              </label>
              <textarea
                id="job-description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a job description for more targeted analysis..."
                rows={4}
                className="input-field"
              />
              <p className="mt-2 text-sm text-gray-500">
                Adding a job description helps provide more specific recommendations.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <FilePreview
          file={state.uploadedFile!}
          extractedText={state.extractedText}
          onConfirm={handleStartAnalysis}
          onReject={handleRejectFile}
          isLoading={state.isLoading}
        />
      )}
      
      {state.error && (
        <div className="card bg-red-50 border-red-200">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">{state.error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;