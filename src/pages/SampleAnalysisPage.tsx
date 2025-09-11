import React from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ScoreCard, RecommendationsList } from '../components/results';
import { exportAnalysisResultsAsPDF } from '../utils/pdfExportUtils';
import { 
  ArrowLeftIcon,
  DocumentTextIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const SampleAnalysisPage: React.FC = () => {
  // Sample analysis data based on the mock data from AIResumeAnalyzer
  const sampleAnalysisResults = {
    sessionId: 'sample-demo',
    overallScore: 82,
    categoryScores: {
      content: 85,
      formatting: 78,
      atsCompatibility: 80,
      skills: 88,
      experience: 75,
    },
    recommendations: [
      {
        id: 'rec_1',
        category: 'content' as const,
        priority: 'high' as const,
        title: 'Add quantifiable achievements',
        description: 'Include specific numbers and metrics to demonstrate your impact in previous roles.',
        example: 'Instead of "Improved sales", use "Increased sales by 25% within 6 months"',
        impact: 'Could improve overall score by 8-12 points',
      },
      {
        id: 'rec_2',
        category: 'skills' as const,
        priority: 'medium' as const,
        title: 'Include trending technologies',
        description: 'Add current industry-relevant skills and technologies to stay competitive.',
        example: 'Consider adding skills like React, TypeScript, or cloud platforms',
        impact: 'May increase ATS compatibility and recruiter interest',
      },
      {
        id: 'rec_3',
        category: 'formatting' as const,
        priority: 'low' as const,
        title: 'Improve section consistency',
        description: 'Ensure consistent formatting across all sections for better readability.',
        impact: 'Enhances professional appearance and ATS parsing',
      },
    ],
    skillsAnalysis: {
      detectedSkills: [
        { name: 'JavaScript', category: 'Programming', relevance: 95 },
        { name: 'React', category: 'Framework', relevance: 90 },
        { name: 'Node.js', category: 'Backend', relevance: 85 },
      ],
      missingSkills: [
        { name: 'TypeScript', category: 'Programming', relevance: 85 },
        { name: 'AWS', category: 'Cloud', relevance: 80 },
      ],
      skillGaps: [],
      industryAlignment: 78,
      recommendedSkills: [],
    },
    atsReport: {
      compatibilityScore: 80,
      issues: [],
      recommendations: [],
      keywordDensity: {
        totalKeywords: 45,
        relevantKeywords: ['JavaScript', 'React', 'Frontend', 'Development'],
        missingKeywords: ['TypeScript', 'Node.js', 'AWS'],
        keywordDensity: {},
      },
      formatting: {
        hasHeaders: true,
        hasBulletPoints: true,
        hasContactInfo: true,
        hasConsistentFormatting: true,
        issues: [],
      },
    },
    industryInsights: {
      targetIndustry: 'Technology',
      industryScore: 82,
      commonRequirements: ['React', 'JavaScript', 'Git', 'Agile'],
      trendingSkills: ['TypeScript', 'Next.js', 'GraphQL', 'Docker'],
    },
    createdAt: new Date(),
  };

  const highPriorityRecommendations = sampleAnalysisResults.recommendations.filter(r => r.priority === 'high');
  const mediumPriorityRecommendations = sampleAnalysisResults.recommendations.filter(r => r.priority === 'medium');

  const handleSamplePDFExport = async () => {
    try {
      toast.loading('Generating sample PDF report...', { id: 'sample-pdf' });
      
      await exportAnalysisResultsAsPDF(sampleAnalysisResults, 'sample-demo', {
        includeRecommendations: true,
        includeSkillsAnalysis: true,
        includeATSReport: true,
        includeIndustryInsights: true,
        addWatermark: true
      });
      
      toast.success('Sample PDF report generated! Upload your resume for a personalized report.', { id: 'sample-pdf' });
    } catch (error) {
      console.error('Sample PDF export error:', error);
      toast.error('Failed to generate sample PDF', { id: 'sample-pdf' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Sample Resume Analysis
          </h1>
          <p className="text-lg text-gray-600 mt-2">
            This is a demonstration of our AI-powered analysis capabilities.
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Link
            to="/upload"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <DocumentTextIcon className="w-4 h-4" />
            <span>Analyze Your Resume</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* High Priority Recommendations */}
          {highPriorityRecommendations.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4 text-red-600">
                High Priority Improvements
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
            <div className="card">
              <h2 className="text-xl font-semibold mb-4 text-orange-600">
                Medium Priority Improvements
              </h2>
              <RecommendationsList 
                recommendations={mediumPriorityRecommendations}
                priority="medium"
                showPriority={false}
              />
            </div>
          )}

          {/* Skills Analysis */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Skills Analysis</h2>
            <div className="space-y-6">
              {/* Detected Skills */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Detected Skills</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sampleAnalysisResults.skillsAnalysis.detectedSkills.map((skill, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <span className="font-medium text-gray-900">{skill.name}</span>
                        <span className="text-sm text-gray-500 block">{skill.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-green-600 font-medium">{skill.relevance}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Missing Skills */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Recommended Skills to Add</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sampleAnalysisResults.skillsAnalysis.missingSkills.map((skill, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                      <div>
                        <span className="font-medium text-gray-900">{skill.name}</span>
                        <span className="text-sm text-gray-500 block">{skill.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-orange-600 font-medium">{skill.relevance}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          {/* Overall Score */}
          <ScoreCard 
            overallScore={sampleAnalysisResults.overallScore}
            categoryScores={sampleAnalysisResults.categoryScores}
            showDetails={true}
            onViewDetailedReport={() => toast('This is a sample analysis. Upload your resume for detailed reports.')}
            onExportResults={handleSamplePDFExport}
          />
          
          {/* ATS Compatibility */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">ATS Compatibility</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Compatibility Score</span>
                <span className="text-2xl font-bold text-primary-600">
                  {sampleAnalysisResults.atsReport.compatibilityScore}%
                </span>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Has Headers</span>
                  <span className="text-green-600">✓</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Has Bullet Points</span>
                  <span className="text-green-600">✓</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Has Contact Info</span>
                  <span className="text-green-600">✓</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Consistent Formatting</span>
                  <span className="text-green-600">✓</span>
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
                <p className="text-gray-900">{sampleAnalysisResults.industryInsights.targetIndustry}</p>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-700">Industry Alignment</span>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${sampleAnalysisResults.industryInsights.industryScore}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {sampleAnalysisResults.industryInsights.industryScore}%
                  </span>
                </div>
              </div>
              
              {sampleAnalysisResults.industryInsights.trendingSkills.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-gray-700">Trending Skills</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {sampleAnalysisResults.industryInsights.trendingSkills.slice(0, 5).map((skill, index) => (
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
      
      {/* Demo Notice */}
      <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          This is a Sample Analysis
        </h3>
        <p className="text-blue-700 mb-4">
          This demonstration shows the type of detailed insights you'll receive when you upload your actual resume. 
          Our AI analyzes content quality, ATS compatibility, skills gaps, and provides actionable recommendations.
        </p>
        <Link
          to="/upload"
          className="btn-primary inline-flex items-center space-x-2"
        >
          <DocumentTextIcon className="w-5 h-5" />
          <span>Try with Your Resume</span>
          <ArrowRightIcon className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
};

export default SampleAnalysisPage;