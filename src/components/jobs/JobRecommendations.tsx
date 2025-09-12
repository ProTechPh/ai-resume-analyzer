import React, { useState, useEffect, useCallback } from 'react';
import type { JobRecommendation, JobMatchingOptions, Skill, JobSearchProvider } from '../../types';
import { multiProviderJobSearchService } from '../../services';
import JobCard from './JobCard';
import { LoadingSpinner } from '../common';

interface JobRecommendationsProps {
  userSkills: Skill[];
  options: JobMatchingOptions;
  onJobSave?: (job: JobRecommendation['job']) => void;
  provider?: JobSearchProvider;
}

export const JobRecommendations: React.FC<JobRecommendationsProps> = ({
  userSkills,
  options,
  onJobSave,
  provider = 'theirstack',
}) => {
  const [recommendations, setRecommendations] = useState<JobRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = useCallback(async () => {
    if (userSkills.length === 0) return;

    setIsLoading(true);
    setError(null);

    try {
      const newRecommendations = await multiProviderJobSearchService.getJobRecommendations(
        userSkills,
        options,
        provider
      );

      // Always limit to exactly 5 recommendations
      setRecommendations(newRecommendations.slice(0, 5));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch job recommendations');
    } finally {
      setIsLoading(false);
    }
  }, [userSkills, options, provider]);

  // Simple useEffect with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecommendations();
    }, 100);

    return () => clearTimeout(timer);
  }, [fetchRecommendations]);

  const handleRefresh = useCallback(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  if (userSkills.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500 mb-4">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h8zM12 9h.01" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No Skills Detected
        </h3>
        <p className="text-gray-500">
          Upload and analyze your resume first to get personalized job recommendations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Job Recommendations
          </h2>
          <p className="text-gray-600 mt-1">
            Based on your skills and preferences from premium job sources
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              TheirStack Premium
            </span>
          </p>
        </div>
        
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Skills Summary */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">
          Matching based on your skills:
        </h3>
        <div className="flex flex-wrap gap-2">
          {userSkills.slice(0, 10).map((skill, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded"
            >
              {skill.name}
            </span>
          ))}
          {userSkills.length > 10 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded">
              +{userSkills.length - 10} more
            </span>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <svg className="w-5 h-5 text-red-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-1 text-sm text-red-700">{error}</div>
              <button
                onClick={handleRefresh}
                className="mt-2 text-sm text-red-800 underline hover:text-red-600"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && recommendations.length === 0 && (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      )}

      {/* Results */}
      {recommendations.length > 0 && (
        <>
          <div className="text-sm text-gray-600 mb-4">
            Found {recommendations.length} job recommendations
          </div>
          
          <div className="grid gap-6">
            {recommendations.map((recommendation, index) => (
              <JobCard
                key={`${recommendation.job.id}-${index}`}
                job={recommendation.job}
                recommendation={recommendation}
                onApplyClick={onJobSave}
                showMatchScore={true}
              />
            ))}
          </div>
        </>
      )}

      {/* Empty State */}
      {!isLoading && recommendations.length === 0 && !error && userSkills.length > 0 && (
        <div className="text-center py-8">
          <div className="text-gray-500 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29.82-5.657 2.172" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Job Recommendations Found
          </h3>
          <p className="text-gray-500 mb-4">
            We couldn't find any jobs matching your current skills and preferences.
          </p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Different Search
          </button>
        </div>
      )}
    </div>
  );
};

export default JobRecommendations;