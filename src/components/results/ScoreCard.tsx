import React from 'react';
import { 
  TrophyIcon, 
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';
import type { ScoreCardProps } from '../../types';

const ScoreCard: React.FC<ScoreCardProps> = ({
  overallScore,
  categoryScores,
  trend,
  showDetails = true,
  onViewDetailedReport,
  onExportResults
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 85) return 'bg-green-100';
    if (score >= 70) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getScoreDescription = (score: number) => {
    if (score >= 85) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 55) return 'Average';
    return 'Needs Improvement';
  };

  return (
    <div className="card">
      <div className="text-center mb-6">
        <div className="relative inline-flex items-center justify-center">
          <div className="w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke={overallScore >= 85 ? '#10b981' : overallScore >= 70 ? '#f59e0b' : '#ef4444'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${overallScore * 2.51327} 251.327`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className={`text-3xl font-bold ${getScoreColor(overallScore)}`}>
                  {overallScore}
                </div>
                <div className="text-sm text-gray-500">/ 100</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4">
          <h2 className="text-2xl font-bold text-gray-900">Overall Score</h2>
          <p className={`text-lg font-medium ${getScoreColor(overallScore)}`}>
            {getScoreDescription(overallScore)}
          </p>
          
          {trend && (
            <div className="flex items-center justify-center space-x-2 mt-2">
              {trend.direction === 'up' ? (
                <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
              ) : trend.direction === 'down' ? (
                <ArrowTrendingDownIcon className="w-4 h-4 text-red-500" />
              ) : null}
              <span className="text-sm text-gray-600">
                {trend.direction === 'up' ? '+' : trend.direction === 'down' ? '-' : ''}
                {trend.percentage}% from previous version
              </span>
            </div>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
            <ChartBarIcon className="w-5 h-5" />
            <span>Category Breakdown</span>
          </h3>
          
          <div className="space-y-3">
            {Object.entries(categoryScores).map(([category, score]) => {
              const categoryName = category.charAt(0).toUpperCase() + category.slice(1).replace(/([A-Z])/g, ' $1');
              
              return (
                <div key={category} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      {categoryName}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-medium ${getScoreColor(score)}`}>
                        {score}/100
                      </span>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreBgColor(score)} ${getScoreColor(score)}`}>
                        {getScoreDescription(score)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-1000 ease-out ${
                        score >= 85 ? 'bg-green-500' : score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button 
            onClick={onViewDetailedReport}
            className="btn-primary inline-flex items-center justify-center space-x-2"
          >
            <TrophyIcon className="w-4 h-4" />
            <span>View Detailed Report</span>
          </button>
          
          <button 
            onClick={onExportResults}
            className="btn-secondary inline-flex items-center justify-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Export PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScoreCard;