import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysis } from '../context';
import AnalysisProgress from '../components/analysis/AnalysisProgress';

const AnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAnalysis();

  useEffect(() => {
    // Redirect to results when analysis is completed
    if (state.currentStep === 'completed' && state.analysisResults) {
      navigate('/results');
    }
  }, [state.currentStep, state.analysisResults, navigate]);

  // If we don't have an active analysis, redirect to upload
  useEffect(() => {
    if (!state.sessionId || state.currentStep === 'upload') {
      navigate('/upload');
    }
  }, [state.sessionId, state.currentStep, navigate]);

  if (!state.sessionId || state.currentStep === 'upload') {
    return (
      <div className="max-w-4xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">No Analysis Found</h1>
        <p className="text-gray-600">Please upload a resume to start the analysis.</p>
        <button
          onClick={() => navigate('/upload')}
          className="btn-primary"
        >
          Upload Resume
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <AnalysisProgress
        currentStep={state.currentStep}
        progress={state.progress}
        estimatedTime={state.progress < 100 ? Math.max(10, 60 - Math.floor(state.progress * 0.6)) : undefined}
        currentTask={
          state.progress < 30 ? "Parsing resume structure and content..." :
          state.progress < 60 ? "Analyzing content quality and formatting..." :
          state.progress < 90 ? "Checking ATS compatibility and skills..." :
          "Generating personalized recommendations..."
        }
      />
    </div>
  );
};

export default AnalysisPage;