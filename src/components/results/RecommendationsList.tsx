import React, { useState } from 'react';
import { 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  ChevronRightIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';
import type { RecommendationsListProps } from '../../types';

const RecommendationsList: React.FC<RecommendationsListProps> = ({
  recommendations,
  priority,
  onApplyRecommendation,
  showPriority = true,
  maxItems
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const filteredRecommendations = priority 
    ? recommendations.filter(rec => rec.priority === priority)
    : recommendations;
    
  const displayedRecommendations = maxItems 
    ? filteredRecommendations.slice(0, maxItems)
    : filteredRecommendations;

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const handleApplyRecommendation = (id: string) => {
    // Simply call the callback prop if provided
    onApplyRecommendation?.(id);
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />;
      case 'medium':
        return <InformationCircleIcon className="w-5 h-5 text-yellow-500" />;
      case 'low':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      default:
        return <InformationCircleIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (priority) {
      case 'high':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'medium':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'low':
        return `${baseClasses} bg-green-100 text-green-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'content':
        return 'bg-blue-100 text-blue-800';
      case 'formatting':
        return 'bg-purple-100 text-purple-800';
      case 'skills':
        return 'bg-green-100 text-green-800';
      case 'experience':
        return 'bg-orange-100 text-orange-800';
      case 'ats':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (displayedRecommendations.length === 0) {
    return (
      <div className="card text-center py-8">
        <CheckCircleIcon className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No recommendations available
        </h3>
        <p className="text-gray-600">
          Your resume looks good overall!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {displayedRecommendations.map((recommendation) => {
        const isExpanded = expandedItems.has(recommendation.id);
        const isApplied = recommendation.isApplied;
        
        return (
          <div 
            key={recommendation.id} 
            className={`card transition-all duration-200 ${
              isApplied ? 'bg-green-50 border-green-200' : 'hover:shadow-md'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="flex-shrink-0 mt-1">
                    {isApplied ? (
                      <CheckCircleIcon className="w-5 h-5 text-green-500" />
                    ) : (
                      getPriorityIcon(recommendation.priority)
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className={`text-lg font-medium ${
                        isApplied ? 'text-green-900' : 'text-gray-900'
                      }`}>
                        {recommendation.title}
                      </h3>
                      
                      {showPriority && (
                        <span className={getPriorityBadge(recommendation.priority)}>
                          {recommendation.priority}
                        </span>
                      )}
                      
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(recommendation.category)}`}>
                        {recommendation.category}
                      </span>
                    </div>
                    
                    <p className={`text-sm ${
                      isApplied ? 'text-green-700' : 'text-gray-600'
                    }`}>
                      {recommendation.description}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => toggleExpanded(recommendation.id)}
                  className="flex-shrink-0 p-1 hover:bg-gray-100 rounded transition-colors duration-200"
                >
                  <ChevronRightIcon 
                    className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
                      isExpanded ? 'rotate-90' : ''
                    }`} 
                  />
                </button>
              </div>

              {isExpanded && (
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  {recommendation.example && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center space-x-2">
                        <LightBulbIcon className="w-4 h-4" />
                        <span>Example</span>
                      </h4>
                      <p className="text-sm text-gray-700 font-mono">
                        {recommendation.example}
                      </p>
                    </div>
                  )}
                  
                  {recommendation.impact && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-blue-900 mb-2">
                        Expected Impact
                      </h4>
                      <p className="text-sm text-blue-800">
                        {recommendation.impact}
                      </p>
                    </div>
                  )}
                  
                  {!isApplied && onApplyRecommendation && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleApplyRecommendation(recommendation.id)}
                        className="btn-primary"
                      >
                        Mark as Applied
                      </button>
                    </div>
                  )}
                  
                  {isApplied && (
                    <div className="flex items-center space-x-2 text-green-600">
                      <CheckCircleIcon className="w-4 h-4" />
                      <span className="text-sm font-medium">Applied</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
      
      {maxItems && filteredRecommendations.length > maxItems && (
        <div className="text-center">
          <button className="btn-secondary">
            View All {filteredRecommendations.length - maxItems} More Recommendations
          </button>
        </div>
      )}
    </div>
  );
};

export default RecommendationsList;