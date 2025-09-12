import React, { createContext, useContext, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { 
  AnalysisState, 
  AnalysisAction, 
  AnalysisContextType, 
  AnalysisOptions
} from '../types';
import { lazyFileProcessor } from '../utils/LazyFileProcessor';
import { lazyAIAnalyzer } from '../services/LazyAIResumeAnalyzer';
import { generateSessionId } from '../utils/sessionUtils';

// Initial state
const initialState: AnalysisState = {
  sessionId: null,
  uploadedFile: null,
  extractedText: '', // Keep for compatibility, but may not be used
  analysisResults: null,
  currentStep: 'upload',
  progress: 0,
  error: null,
  isLoading: false,
};

// Reducer function
const analysisReducer = (state: AnalysisState, action: AnalysisAction): AnalysisState => {
  switch (action.type) {
    case 'SET_FILE':
      return {
        ...state,
        uploadedFile: action.payload.file,
        extractedText: action.payload.extractedText,
        currentStep: 'preview',
        error: null,
      };
    
    case 'START_ANALYSIS':
      return {
        ...state,
        sessionId: action.payload.sessionId,
        currentStep: 'analyzing',
        progress: 0,
        isLoading: true,
        error: null,
      };
    
    case 'UPDATE_PROGRESS':
      return {
        ...state,
        progress: action.payload.progress,
        currentStep: action.payload.step || state.currentStep,
      };
    
    case 'ANALYSIS_COMPLETED':
      return {
        ...state,
        analysisResults: action.payload,
        currentStep: 'completed',
        progress: 100,
        isLoading: false,
        error: null,
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        currentStep: 'error',
        isLoading: false,
      };
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    
    case 'RESET_STATE':
      return initialState;
    
    default:
      return state;
  }
};

// Create context
const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

// Provider component
interface AnalysisProviderProps {
  children: ReactNode;
}

export const AnalysisProvider: React.FC<AnalysisProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(analysisReducer, initialState);

  // Action creators
  const startAnalysis = async (options: AnalysisOptions): Promise<void> => {
    try {
      if (!state.uploadedFile) {
        throw new Error('No file available for analysis');
      }

      // Generate session ID for this analysis session
      const sessionId = state.sessionId || generateSessionId();
      
      dispatch({ type: 'START_ANALYSIS', payload: { sessionId } });
      
      // Start the AI analysis with lazy-loaded analyzer using direct file analysis
      const results = await lazyAIAnalyzer.analyzeResumeFile(state.uploadedFile, options);
      
      // Update results with correct session ID
      const updatedResults = {
        ...results,
        sessionId
      };
      
      dispatch({ 
        type: 'ANALYSIS_COMPLETED', 
        payload: updatedResults 
      });
      
    } catch (error) {
      console.error('Analysis error:', error);
      dispatch({ 
        type: 'SET_ERROR', 
        payload: error instanceof Error ? error.message : 'Failed to start analysis' 
      });
    }
  };

  const uploadFile = async (file: File): Promise<void> => {
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      
      // Validate file first with lazy-loaded processor
      const validation = await lazyFileProcessor.validateFile(file);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      
      // Since we're sending files directly to AI, we'll only extract text for preview
      // but the AI analysis will use the original file
      const { extractedText } = await lazyFileProcessor.processFile(file);
      
      dispatch({ 
        type: 'SET_FILE', 
        payload: { file, extractedText } 
      });
      
    } catch (error) {
      dispatch({ 
        type: 'SET_ERROR', 
        payload: error instanceof Error ? error.message : 'Failed to process file' 
      });
    }
  };

  // Reset analysis state
  const resetAnalysis = (): void => {
    dispatch({ type: 'RESET_STATE' });
  };

  const contextValue: AnalysisContextType = {
    state,
    dispatch,
    startAnalysis,
    uploadFile,
    resetAnalysis,
  };

  return (
    <AnalysisContext.Provider value={contextValue}>
      {children}
    </AnalysisContext.Provider>
  );
};

// Custom hook to use the context
export const useAnalysis = (): AnalysisContextType => {
  const context = useContext(AnalysisContext);
  if (context === undefined) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
};

// Utility functions for simulation (will be replaced with real implementations)
// const simulateTextExtraction = async (file: File): Promise<string> => {
//   return new Promise((resolve) => {
//     setTimeout(() => {
//       resolve(`Extracted text from ${file.name}. This is simulated content for development purposes.`);
//     }, 1000);
//   });
// };

// const simulateAnalysis = async (
//   dispatch: React.Dispatch<AnalysisAction>, 
//   sessionId: string
// ): Promise<void> => {
//   return new Promise((resolve) => {
//     let progress = 0;
//     const interval = setInterval(() => {
//       progress += 10;
//       dispatch({ 
//         type: 'UPDATE_PROGRESS', 
//         payload: { progress } 
//       });
//       
//       if (progress >= 100) {
//         clearInterval(interval);
//         
//         // Simulate analysis results
//         const mockResults: AnalysisResults = {
//           sessionId,
//           overallScore: 82,
//           categoryScores: {
//             content: 85,
//             formatting: 78,
//             atsCompatibility: 80,
//             skills: 88,
//             experience: 75,
//           },
//           recommendations: [
//             {
//               id: 'rec_1',
//               category: 'content',
//               priority: 'high',
//               title: 'Add quantifiable achievements',
//               description: 'Include specific numbers and metrics to demonstrate your impact.',
//               impact: 'Could improve overall score by 8-12 points',
//             },
//           ],
//           skillsAnalysis: {
//             detectedSkills: [
//               { name: 'JavaScript', category: 'Programming', relevance: 95 },
//               { name: 'React', category: 'Framework', relevance: 90 },
//             ],
//             missingSkills: [
//               { name: 'TypeScript', category: 'Programming', relevance: 85 },
//             ],
//             skillGaps: [],
//             industryAlignment: 78,
//             recommendedSkills: [],
//           },
//           atsReport: {
//             compatibilityScore: 80,
//             issues: [],
//             recommendations: [],
//             keywordDensity: {
//               totalKeywords: 45,
//               relevantKeywords: ['JavaScript', 'React', 'Frontend'],
//               missingKeywords: ['TypeScript', 'Node.js'],
//               keywordDensity: {},
//             },
//             formatting: {
//               hasHeaders: true,
//               hasBulletPoints: true,
//               hasContactInfo: true,
//               hasConsistentFormatting: true,
//               issues: [],
//             },
//           },
//           industryInsights: {
//             targetIndustry: 'Technology',
//             industryScore: 82,
//             commonRequirements: ['React', 'JavaScript', 'Git'],
//             trendingSkills: ['TypeScript', 'Next.js', 'GraphQL'],
//           },
//           createdAt: new Date(),
//         };
//         
//         dispatch({ 
//           type: 'ANALYSIS_COMPLETED', 
//           payload: mockResults 
//         });
//         
//         resolve();
//       }
//     }, 500);
//   });
// };