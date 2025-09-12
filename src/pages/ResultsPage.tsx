import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAnalysis } from '../context';
import { ScoreCard, RecommendationsList } from '../components/results';
import { JobRecommendations } from '../components/jobs';
import { exportAnalysisResults } from '../utils/exportUtils';
import type { JobMatchingOptions } from '../types';
import { 
  ArrowLeftIcon,
  DocumentArrowDownIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline';

const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAnalysis();
  const [showJobRecommendations, setShowJobRecommendations] = useState(false);

  // If no analysis results, redirect to upload
  if (!state.analysisResults || !state.sessionId) {
    return (
      <div className="max-w-4xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">No Results Found</h1>
        <p className="text-gray-600">No analysis results found for this session.</p>
        <button
          onClick={() => navigate('/upload')}
          className="btn-primary"
        >
          Start New Analysis
        </button>
      </div>
    );
  }

  const { analysisResults } = state;
  const highPriorityRecommendations = analysisResults.recommendations.filter(r => r.priority === 'high');
  const mediumPriorityRecommendations = analysisResults.recommendations.filter(r => r.priority === 'medium');

  // Job matching options based on analysis results
  const jobMatchingOptions: JobMatchingOptions = {
    userSkills: analysisResults.skillsAnalysis.detectedSkills,
    experienceLevel: 'mid', // This could be inferred from the resume analysis
    jobTypes: ['full_time', 'part_time', 'contract'],
    preferRemote: false,
    maxDistance: 25,
  };

  const handleViewDetailedReport = () => {
    navigate('/detailed-report');
  };

  const handleExportResults = async (format: 'json' | 'txt' | 'pdf' = 'pdf') => {
    if (!state.analysisResults || !state.sessionId) {
      toast.error('No analysis results to export');
      return;
    }

    try {
      toast.loading('Generating report...', { id: 'export-toast' });
      
      await exportAnalysisResults(state.analysisResults, state.sessionId, {
        format,
        includeRecommendations: true,
        includeSkillsAnalysis: true,
        includeATSReport: true,
        includeIndustryInsights: true,
        addWatermark: true
      });
      
      toast.success(`Report exported as ${format.toUpperCase()}`, { id: 'export-toast' });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export report', { id: 'export-toast' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/upload')}
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Analyze Another Resume</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Resume Analysis Results
          </h1>
          <p className="text-lg text-gray-600 mt-2">
            Here are your personalized recommendations and insights.
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowJobRecommendations(!showJobRecommendations)}
            className="btn-secondary inline-flex items-center space-x-2"
          >
            <BriefcaseIcon className="w-4 h-4" />
            <span>{showJobRecommendations ? 'Hide' : 'Show'} Job Recommendations</span>
          </button>
          
          <button 
            onClick={() => handleExportResults('pdf')}
            className="btn-primary inline-flex items-center space-x-2"
          >
            <DocumentArrowDownIcon className="w-4 h-4" />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* High Priority Recommendations */}
          {highPriorityRecommendations.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                <span>High Priority Recommendations</span>
              </h2>
              <RecommendationsList
                recommendations={highPriorityRecommendations}
                priority="high"
                showPriority={false}
              />
            </div>
          )}
          
          {/* Medium Priority Recommendations */}
          {mediumPriorityRecommendations.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                <span>Medium Priority Recommendations</span>
              </h2>
              <RecommendationsList
                recommendations={mediumPriorityRecommendations}
                priority="medium"
                showPriority={false}
                maxItems={3}
              />
            </div>
          )}
          
          {/* Skills Analysis */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Skills Analysis</h2>
            <div className="space-y-4">
              {/* Detected Skills */}
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Detected Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {analysisResults.skillsAnalysis.detectedSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                    >
                      {skill.name}
                      <span className="ml-1 text-xs text-green-600">({skill.relevance}%)</span>
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Missing Skills */}
              {analysisResults.skillsAnalysis.missingSkills.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Recommended Skills to Add</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysisResults.skillsAnalysis.missingSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800"
                      >
                        {skill.name}
                        <span className="ml-1 text-xs text-yellow-600">({skill.relevance}%)</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Overall Score */}
          <ScoreCard
            overallScore={analysisResults.overallScore}
            categoryScores={analysisResults.categoryScores}
            showDetails={true}
            onViewDetailedReport={handleViewDetailedReport}
            onExportResults={() => handleExportResults('pdf')}
          />
          
          {/* ATS Compatibility */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">ATS Compatibility</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Compatibility Score</span>
                <span className={`font-bold ${
                  analysisResults.atsReport.compatibilityScore >= 80 ? 'text-green-600' :
                  analysisResults.atsReport.compatibilityScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {analysisResults.atsReport.compatibilityScore}%
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    analysisResults.atsReport.formatting.hasHeaders ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-sm text-gray-700">Has Section Headers</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    analysisResults.atsReport.formatting.hasBulletPoints ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-sm text-gray-700">Uses Bullet Points</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    analysisResults.atsReport.formatting.hasContactInfo ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-sm text-gray-700">Has Contact Info</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Industry Insights */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Industry Insights</h2>
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Target Industry</span>
                <p className="text-gray-900">{analysisResults.industryInsights.targetIndustry}</p>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-700">Industry Alignment</span>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${analysisResults.industryInsights.industryScore}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {analysisResults.industryInsights.industryScore}%
                  </span>
                </div>
              </div>
              
              {analysisResults.industryInsights.trendingSkills.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-gray-700">Trending Skills</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {analysisResults.industryInsights.trendingSkills.slice(0, 5).map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Job Recommendations Section */}
      {showJobRecommendations && (
        <div className="mt-12">
          <div className="border-t border-gray-200 pt-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                  <BriefcaseIcon className="w-6 h-6 text-blue-600" />
                  <span>Job Recommendations</span>
                </h2>
                <p className="text-gray-600 mt-1">
                  Based on your resume analysis and detected skills
                </p>
              </div>
              <button
                onClick={() => navigate('/job-search')}
                className="btn-secondary"
              >
                View All Jobs
              </button>
            </div>
            
            <JobRecommendations
              userSkills={analysisResults.skillsAnalysis.detectedSkills}
              options={jobMatchingOptions}
              onJobSave={(job) => {
                toast.success(`Saved job: ${job.title}`);
              }}
            />
          </div>
        </div>
      )}
      
      {/* Analysis Info */}
      <div className="text-center text-sm text-gray-500 pt-8 border-t border-gray-200">
        <p>Analysis completed on {analysisResults.createdAt.toLocaleDateString()}</p>
      </div>
    </div>
  );
};

export default ResultsPage;