import React, { useState, useEffect } from 'react';
import { JobCard, JobSearchFilters, JobRecommendations } from '../components/jobs';
import { EmptyState, LoadingSpinner } from '../components/common';
import { multiProviderJobSearchService } from '../services';
import type { 
  JobListing, 
  JobSearchCriteria, 
  JobSearchState,
  JobMatchingOptions,
  Skill,
  ExperienceLevel,
  JobSearchProvider
} from '../types';

interface JobSearchPageProps {
  userSkills?: Skill[];
  experienceLevel?: ExperienceLevel;
  preferredLocation?: string;
}

export const JobSearchPage: React.FC<JobSearchPageProps> = ({
  userSkills = [],
  experienceLevel = 'mid',
  preferredLocation = '',
}) => {
  const [searchState, setSearchState] = useState<JobSearchState>({
    isSearching: false,
    results: [],
    recommendations: [],
    criteria: {
      keywords: '',
      location: preferredLocation,
      distance: 25,
      sort_by: 'relevance',
      results_per_page: 20,
      page: 1,
      full_time: true,
    },
    error: null,
    totalCount: 0,
    currentPage: 1,
    hasMore: false,
  });

  const [activeTab, setActiveTab] = useState<'search' | 'recommendations'>('recommendations');
  const [savedJobs, setSavedJobs] = useState<JobListing[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<JobSearchProvider>('theirstack'); // Default to TheirStack

  const matchingOptions: JobMatchingOptions = {
    userSkills,
    preferredLocation,
    maxDistance: 25,
    experienceLevel,
    jobTypes: ['full_time', 'part_time', 'contract'],
    preferRemote: false,
  };

  const handleSearch = async (provider: JobSearchProvider = selectedProvider) => {
    setSearchState(prev => ({
      ...prev,
      isSearching: true,
      error: null,
    }));

    try {
      const results = await multiProviderJobSearchService.searchJobs(searchState.criteria, provider);
      
      setSearchState(prev => ({
        ...prev,
        isSearching: false,
        results: results.results,
        totalCount: results.count,
        hasMore: results.results.length === (searchState.criteria.results_per_page || 20),
      }));
    } catch (error) {
      setSearchState(prev => ({
        ...prev,
        isSearching: false,
        error: error instanceof Error ? error.message : 'Search failed',
      }));
    }
  };

  const handleCriteriaChange = (criteria: JobSearchCriteria) => {
    setSearchState(prev => ({
      ...prev,
      criteria,
    }));
  };

  const handleJobSave = (job: JobListing) => {
    setSavedJobs(prev => {
      const exists = prev.find(savedJob => savedJob.id === job.id);
      if (exists) {
        return prev.filter(savedJob => savedJob.id !== job.id);
      }
      return [...prev, job];
    });
  };

  // Job saving functionality removed for simplicity

  useEffect(() => {
    // Update location in criteria when preferredLocation changes
    if (preferredLocation && preferredLocation !== searchState.criteria.location) {
      setSearchState(prev => ({
        ...prev,
        criteria: {
          ...prev.criteria,
          location: preferredLocation,
        },
      }));
    }
  }, [preferredLocation]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Job Search
          </h1>
          <p className="text-gray-600">
            Find your next opportunity with AI-powered job matching
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('recommendations')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'recommendations'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Recommendations
                {userSkills.length > 0 && (
                  <span className="ml-2 bg-blue-100 text-blue-600 py-0.5 px-2 rounded-full text-xs">
                    {userSkills.length} skills
                  </span>
                )}
              </button>
              
              <button
                onClick={() => setActiveTab('search')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'search'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Search Jobs
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'recommendations' ? (
          <div className="space-y-6">
            {/* Provider Selection for Recommendations - TheirStack Only */}
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Premium Job Sources Active
              </label>
              <div className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-medium text-green-800">
                    TheirStack Premium Sources
                  </span>
                </div>
                <span className="ml-auto text-xs text-green-600">
                  LinkedIn, Glassdoor, Indeed, and 16+ premium job sources
                </span>
              </div>
            </div>
            
            <JobRecommendations
              userSkills={userSkills}
              options={matchingOptions}
              onJobSave={handleJobSave}
              provider={selectedProvider}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Search Filters */}
            <JobSearchFilters
              criteria={searchState.criteria}
              onCriteriaChange={handleCriteriaChange}
              onSearch={handleSearch}
              isLoading={searchState.isSearching}
              selectedProvider={selectedProvider}
              onProviderChange={setSelectedProvider}
            />

            {/* Search Results */}
            {searchState.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Search Error</h3>
                    <div className="mt-1 text-sm text-red-700">{searchState.error}</div>
                  </div>
                </div>
              </div>
            )}

            {searchState.isSearching && (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            )}

            {!searchState.isSearching && searchState.results.length > 0 && (
              <>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Found {searchState.totalCount.toLocaleString()} jobs
                  </div>
                </div>
                
                <div className="grid gap-6">
                  {searchState.results.map((job, index) => (
                    <JobCard
                      key={`${job.id}-${index}`}
                      job={job}
                      onApplyClick={handleJobSave}
                      showMatchScore={false}
                    />
                  ))}
                </div>
              </>
            )}

            {!searchState.isSearching && 
             !searchState.error && 
             searchState.results.length === 0 && 
             searchState.criteria.keywords && (
              <EmptyState
                title="No Jobs Found"
                description="Try adjusting your search criteria or expanding your search radius."
              />
            )}
          </div>
        )}

        {/* Saved Jobs Summary */}
        {savedJobs.length > 0 && (
          <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium text-gray-900">Saved Jobs</h3>
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                {savedJobs.length}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              {savedJobs.length} job{savedJobs.length === 1 ? '' : 's'} saved for later
            </p>
            <button
              onClick={() => {
                // Could navigate to a saved jobs page or show modal
                console.log('View saved jobs:', savedJobs);
              }}
              className="w-full text-sm bg-blue-600 text-white py-2 px-3 rounded hover:bg-blue-700 transition-colors"
            >
              View Saved Jobs
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobSearchPage;