import React from 'react';
import type { JobListing, JobRecommendation } from '../../types';

interface JobCardProps {
  job: JobListing;
  recommendation?: JobRecommendation;
  onApplyClick?: (job: JobListing) => void;
  showMatchScore?: boolean;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  recommendation,
  onApplyClick,
  showMatchScore = false,
}) => {
  const formatSalary = (salary: JobListing['salary']) => {
    if (!salary) return null;
    
    const formatAmount = (amount: number) => {
      if (amount >= 1000) {
        return `$${(amount / 1000).toFixed(0)}k`;
      }
      return `$${amount.toLocaleString()}`;
    };

    if (salary.min && salary.max) {
      return `${formatAmount(salary.min)} - ${formatAmount(salary.max)}`;
    }
    return salary.min ? formatAmount(salary.min) : formatAmount(salary.max);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const truncateDescription = (description: string, maxLength: number = 200) => {
    if (description.length <= maxLength) return description;
    return description.slice(0, maxLength) + '...';
  };

  const cleanMarkdownText = (text: string) => {
    // Remove markdown formatting
    return text
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold formatting **text**
      .replace(/\*(.*?)\*/g, '$1')     // Remove italic formatting *text*
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links [text](url)
      .replace(/#+\s/g, '')           // Remove headers ### 
      .replace(/`([^`]+)`/g, '$1')    // Remove inline code `text`
      .replace(/\n+/g, ' ')           // Replace multiple newlines with space
      .replace(/\s+/g, ' ')           // Replace multiple spaces with single space
      .trim();
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    if (score >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200 p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-semibold text-gray-900">
              {job.title}
            </h3>
            {/* Premium Source Badge - Always show since we only use TheirStack */}
            <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
              Premium
            </span>
          </div>
          <p className="text-lg text-gray-700 font-medium mb-1">
            {typeof job.company === 'string' 
              ? job.company 
              : job.company?.display_name || 'Company not specified'
            }
          </p>
          <p className="text-sm text-gray-500">
            {typeof job.location === 'string' 
              ? job.location 
              : job.location?.display_name || 'Location not specified'
            }
          </p>
        </div>
        
        {showMatchScore && recommendation && (
          <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
            getMatchScoreColor(recommendation.matchScore)
          }`}>
            {Math.round(recommendation.matchScore)}% match
          </div>
        )}
      </div>

      {/* Salary and Date */}
      <div className="flex justify-between items-center mb-4">
        <div>
          {job.salary && (
            <span className="text-lg font-semibold text-green-600">
              {formatSalary(job.salary)}
              {job.salary.period && (
                <span className="text-sm text-gray-500 ml-1">
                  /{job.salary.period}
                </span>
              )}
            </span>
          )}
        </div>
        <span className="text-sm text-gray-500">
          {formatDate(job.created)}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-700 text-sm mb-4 leading-relaxed">
        {truncateDescription(cleanMarkdownText(job.description))}
      </p>

      {/* Actions */}
      <div className="flex gap-3">
        <a
          href={job.redirect_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
        >
          View Job
        </a>
        
        {onApplyClick && (
          <button
            onClick={() => onApplyClick(job)}
            className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors duration-200 font-medium"
          >
            Save
          </button>
        )}
      </div>
    </div>
  );
};

export default JobCard;