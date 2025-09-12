import React, { useState, useCallback } from 'react';
import type { JobSearchCriteria, LocationSuggestion, JobSearchProvider } from '../../types';
import { multiProviderJobSearchService } from '../../services';

interface JobSearchFiltersProps {
  criteria: JobSearchCriteria;
  onCriteriaChange: (criteria: JobSearchCriteria) => void;
  onSearch: (provider?: JobSearchProvider) => void;
  isLoading: boolean;
  selectedProvider?: JobSearchProvider;
  onProviderChange?: (provider: JobSearchProvider) => void;
}

export const JobSearchFilters: React.FC<JobSearchFiltersProps> = ({
  criteria,
  onCriteriaChange,
  onSearch,
  isLoading,
  onProviderChange,
}) => {
  const [locationSuggestions, setLocationSuggestions] = useState<LocationSuggestion[]>([]);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);

  const handleLocationSearch = useCallback(async (query: string) => {
    if (query.length > 2) {
      try {
        const suggestions = await multiProviderJobSearchService.getLocationSuggestions(query);
        setLocationSuggestions(suggestions);
        setShowLocationSuggestions(true);
      } catch (error) {
        console.error('Error fetching location suggestions:', error);
      }
    } else {
      setShowLocationSuggestions(false);
    }
  }, []);

  const handleInputChange = (field: keyof JobSearchCriteria, value: any) => {
    onCriteriaChange({
      ...criteria,
      [field]: value,
    });
  };

  const handleLocationSelect = (location: LocationSuggestion) => {
    handleInputChange('location', location.canonical_name);
    setShowLocationSuggestions(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch('theirstack');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Job Source Provider - TheirStack Only */}
        {onProviderChange && (
          <div className="mb-4 p-4 bg-blue-50 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Sources
            </label>
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="provider"
                  value="theirstack"
                  checked={true} // Always use TheirStack
                  onChange={() => onProviderChange('theirstack')}
                  className="mr-2"
                  disabled={true}
                />
                <span className="text-sm font-medium text-gray-700">
                  Premium Sources (TheirStack)
                </span>
                <span className="ml-2 text-xs text-gray-500">
                  LinkedIn, Glassdoor, Indeed, and 16+ premium sources
                </span>
              </label>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Keywords */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords
            </label>
            <input
              type="text"
              value={criteria.keywords || ''}
              onChange={(e) => handleInputChange('keywords', e.target.value)}
              placeholder="Job title, skills, company..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Location */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              value={criteria.location || ''}
              onChange={(e) => {
                handleInputChange('location', e.target.value);
                handleLocationSearch(e.target.value);
              }}
              placeholder="City, state, or zip code"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            
            {/* Location Suggestions */}
            {showLocationSuggestions && locationSuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                {locationSuggestions.map((location, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleLocationSelect(location)}
                    className="w-full px-3 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                  >
                    <div className="font-medium">{location.name}</div>
                    <div className="text-sm text-gray-500">{location.canonical_name}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Distance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Distance (miles)
            </label>
            <select
              value={criteria.distance || 25}
              onChange={(e) => handleInputChange('distance', parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={5}>5 miles</option>
              <option value={10}>10 miles</option>
              <option value={25}>25 miles</option>
              <option value={50}>50 miles</option>
              <option value={100}>100 miles</option>
            </select>
          </div>

          {/* Salary Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Salary
            </label>
            <input
              type="number"
              value={criteria.salary_min || ''}
              onChange={(e) => handleInputChange('salary_min', e.target.value ? parseInt(e.target.value) : undefined)}
              placeholder="50000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Salary
            </label>
            <input
              type="number"
              value={criteria.salary_max || ''}
              onChange={(e) => handleInputChange('salary_max', e.target.value ? parseInt(e.target.value) : undefined)}
              placeholder="150000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort by
            </label>
            <select
              value={criteria.sort_by || 'relevance'}
              onChange={(e) => handleInputChange('sort_by', e.target.value as 'relevance' | 'salary' | 'date')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="relevance">Relevance</option>
              <option value="date">Date</option>
              <option value="salary">Salary</option>
            </select>
          </div>
        </div>

        {/* Job Type Checkboxes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job Type
          </label>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={criteria.full_time || false}
                onChange={(e) => handleInputChange('full_time', e.target.checked)}
                className="mr-2"
              />
              Full Time
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={criteria.part_time || false}
                onChange={(e) => handleInputChange('part_time', e.target.checked)}
                className="mr-2"
              />
              Part Time
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={criteria.contract || false}
                onChange={(e) => handleInputChange('contract', e.target.checked)}
                className="mr-2"
              />
              Contract
            </label>
          </div>
        </div>

        {/* Search Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Searching...' : 'Search Jobs'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobSearchFilters;