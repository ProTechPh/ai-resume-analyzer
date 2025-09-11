import React from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAnalysis } from '../context';
import { ScoreCard, RecommendationsList } from '../components/results';
import { exportAnalysisResultsAsPDF } from '../utils/pdfExportUtils';
import { 
  ArrowLeftIcon,
  PrinterIcon,
  DocumentArrowDownIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  ComputerDesktopIcon
} from '@heroicons/react/24/outline';

const DetailedReportPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAnalysis();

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

  const handlePrint = () => {
    window.print();
  };

  const handleExport = async () => {
    if (!state.analysisResults || !state.sessionId) {
      toast.error('No analysis results to export');
      return;
    }

    try {
      toast.loading('Generating PDF report...', { id: 'pdf-export' });
      
      await exportAnalysisResultsAsPDF(state.analysisResults, state.sessionId, {
        includeRecommendations: true,
        includeSkillsAnalysis: true,
        includeATSReport: true,
        includeIndustryInsights: true,
        addWatermark: true
      });
      
      toast.success('PDF report generated successfully!', { id: 'pdf-export' });
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Failed to generate PDF report', { id: 'pdf-export' });
    }
  };

  return (
    <div className="max-w-8xl mx-auto space-y-8 print:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between print:hidden">
        <div>
          <button
            onClick={() => navigate('/results')}
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Back to Results</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Detailed Analysis Report
          </h1>
          <p className="text-lg text-gray-600 mt-2">
            Comprehensive insights and recommendations for your resume.
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handlePrint}
            className="btn-secondary inline-flex items-center space-x-2"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>Print Report</span>
          </button>
          
          <button 
            onClick={handleExport}
            className="btn-primary inline-flex items-center space-x-2"
          >
            <DocumentArrowDownIcon className="w-4 h-4" />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:block text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Resume Analysis Report</h1>
        <p className="text-gray-600 mt-2">Generated on {new Date().toLocaleDateString()}</p>
        <p className="text-gray-600">Session ID: {state.sessionId}</p>
      </div>

      {/* Executive Summary */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Executive Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Overall Performance</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Overall Score:</span>
                <span className={`font-bold ${
                  analysisResults.overallScore >= 85 ? 'text-green-600' :
                  analysisResults.overallScore >= 70 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {analysisResults.overallScore}/100
                </span>
              </div>
              <div className="flex justify-between">
                <span>ATS Compatibility:</span>
                <span className={`font-bold ${
                  analysisResults.atsReport.compatibilityScore >= 80 ? 'text-green-600' :
                  analysisResults.atsReport.compatibilityScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {analysisResults.atsReport.compatibilityScore}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Industry Alignment:</span>
                <span className="font-bold text-blue-600">
                  {analysisResults.industryInsights.industryScore}%
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Strengths</h3>
            <ul className="space-y-1 text-sm">
              {Object.entries(analysisResults.categoryScores)
                .filter(([_, score]) => score >= 75)
                .map(([category, score]) => {
                  const categoryName = category.charAt(0).toUpperCase() + category.slice(1).replace(/([A-Z])/g, ' $1');
                  return (
                    <li key={category} className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <span>{categoryName} ({score}/100)</span>
                    </li>
                  );
                })
              }
            </ul>
          </div>
        </div>
      </div>

      {/* Detailed Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <ScoreCard
            overallScore={analysisResults.overallScore}
            categoryScores={analysisResults.categoryScores}
            showDetails={true}
          />
        </div>
        
        <div className="space-y-6">
          {/* Skills Breakdown */}
          <div className="card">
            <h3 className="text-xl font-semibold mb-4 flex items-center space-x-2">
              <AcademicCapIcon className="w-6 h-6 text-blue-600" />
              <span>Skills Analysis</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Detected Skills ({analysisResults.skillsAnalysis.detectedSkills.length})</h4>
                <div className="flex flex-wrap gap-2">
                  {analysisResults.skillsAnalysis.detectedSkills.slice(0, 10).map((skill, index) => (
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

              {analysisResults.skillsAnalysis.missingSkills.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Recommended Skills to Add</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisResults.skillsAnalysis.missingSkills.slice(0, 8).map((skill, index) => (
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

          {/* ATS Compatibility Details */}
          <div className="card">
            <h3 className="text-xl font-semibold mb-4 flex items-center space-x-2">
              <ComputerDesktopIcon className="w-6 h-6 text-purple-600" />
              <span>ATS Compatibility</span>
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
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
                  <span className="text-sm text-gray-700">Has Contact Information</span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    analysisResults.atsReport.formatting.hasConsistentFormatting ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-sm text-gray-700">Consistent Formatting</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Recommendations */}
      <div className="space-y-8">
        <h2 className="text-2xl font-bold text-gray-900">Detailed Recommendations</h2>
        
        {/* High Priority */}
        <div>
          <h3 className="text-xl font-semibold text-red-600 mb-4">🔴 High Priority Actions</h3>
          <RecommendationsList
            recommendations={analysisResults.recommendations.filter(r => r.priority === 'high')}
            showPriority={false}
          />
        </div>

        {/* Medium Priority */}
        <div>
          <h3 className="text-xl font-semibold text-yellow-600 mb-4">🟡 Medium Priority Improvements</h3>
          <RecommendationsList
            recommendations={analysisResults.recommendations.filter(r => r.priority === 'medium')}
            showPriority={false}
          />
        </div>

        {/* Low Priority */}
        {analysisResults.recommendations.filter(r => r.priority === 'low').length > 0 && (
          <div>
            <h3 className="text-xl font-semibold text-green-600 mb-4">🟢 Nice to Have Enhancements</h3>
            <RecommendationsList
              recommendations={analysisResults.recommendations.filter(r => r.priority === 'low')}
              showPriority={false}
            />
          </div>
        )}
      </div>

      {/* Industry Insights */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
          <BriefcaseIcon className="w-6 h-6 text-indigo-600" />
          <span>Industry Insights</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Target Industry Analysis</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Industry:</span>
                <span className="font-medium">{analysisResults.industryInsights.targetIndustry}</span>
              </div>
              <div className="flex justify-between">
                <span>Alignment Score:</span>
                <span className="font-bold text-blue-600">
                  {analysisResults.industryInsights.industryScore}%
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Trending Skills in Your Industry</h3>
            <div className="flex flex-wrap gap-2">
              {analysisResults.industryInsights.trendingSkills.slice(0, 10).map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Info */}
      <div className="text-center text-sm text-gray-500 pt-8 border-t border-gray-200">
        <p>Analysis completed on {analysisResults.createdAt.toLocaleDateString()}</p>
        <p className="mt-1">Session ID: {state.sessionId}</p>
      </div>
    </div>
  );
};

export default DetailedReportPage;