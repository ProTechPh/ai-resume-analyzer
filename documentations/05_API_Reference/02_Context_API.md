# Context API



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document provides a comprehensive overview of the React Context API implementation used for global state management in the AI Resume Analyzer application. The `AnalysisContext` serves as the central hub for managing resume upload, text extraction, AI analysis, and results display across multiple pages. It enables seamless state sharing between components such as `UploadPage`, `AnalysisPage`, and `ResultsPage` without prop drilling. The context uses a reducer pattern to manage complex state transitions and exposes a clean interface via the `useAnalysis` custom hook.

## Project Structure
The project follows a feature-based modular structure with clearly separated concerns. The context system resides in the `src/context` directory, while related types are defined in `src/types`. Pages consume the context, and components render based on its state.


```mermaid
graph TB
subgraph "Context Layer"
AnalysisContext[AnalysisContext.tsx]
Types[index.ts]
end
subgraph "Pages"
UploadPage[UploadPage.tsx]
AnalysisPage[AnalysisPage.tsx]
ResultsPage[ResultsPage.tsx]
end
subgraph "Components"
FileUpload[FileUpload]
FilePreview[FilePreview]
AnalysisProgress[AnalysisProgress]
ScoreCard[ScoreCard]
RecommendationsList[RecommendationsList]
end
AnalysisContext --> UploadPage
AnalysisContext --> AnalysisPage
AnalysisContext --> ResultsPage
UploadPage --> FileUpload
UploadPage --> FilePreview
AnalysisPage --> AnalysisProgress
ResultsPage --> ScoreCard
ResultsPage --> RecommendationsList
Types --> AnalysisContext
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [index.ts](../../src/types/index.ts#L1-L345)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L167)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L1-L56)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L274)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [index.ts](../../src/types/index.ts#L1-L345)

## Core Components
The core of the state management system is the `AnalysisContext`, which encapsulates the entire analysis workflow from file upload to result display. It uses `useReducer` for predictable state transitions and provides action methods like `uploadFile` and `startAnalysis` to initiate processes. The `useAnalysis` hook allows any component to access the state and dispatch actions safely.

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [index.ts](../../src/types/index.ts#L1-L345)

## Architecture Overview
The application uses a centralized state management pattern via React Context, avoiding the need for external libraries like Redux. The state flows unidirectionally: user interactions trigger dispatcher functions, which dispatch actions to the reducer, updating the state and re-rendering consumers.


```mermaid
sequenceDiagram
participant User
participant UploadPage
participant AnalysisContext
participant FileProcessor
participant AIAnalyzer
participant ResultsPage
User->>UploadPage : Selects resume file
UploadPage->>AnalysisContext : Calls uploadFile(file)
AnalysisContext->>FileProcessor : validateFile() and processFile()
FileProcessor-->>AnalysisContext : Returns extractedText
AnalysisContext->>AnalysisContext : Dispatches SET_FILE action
User->>UploadPage : Clicks "Start Analysis"
UploadPage->>AnalysisContext : Calls startAnalysis(options)
AnalysisContext->>AIAnalyzer : analyzeResume(extractedText, options)
AIAnalyzer-->>AnalysisContext : Returns analysisResults
AnalysisContext->>AnalysisContext : Dispatches ANALYSIS_COMPLETED
AnalysisContext->>AnalysisPage : Updates state
AnalysisContext->>ResultsPage : Navigates and displays results
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L167)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L274)

## Detailed Component Analysis

### AnalysisContext Implementation
The `AnalysisContext` manages the full lifecycle of a resume analysis session using a reducer-based state machine.

#### State Structure

```mermaid
classDiagram
class AnalysisState {
+sessionId : string | null
+uploadedFile : File | null
+extractedText : string
+analysisResults : AnalysisResults | null
+currentStep : AnalysisStep
+progress : number
+error : string | null
+isLoading : boolean
}
class AnalysisResults {
+sessionId : string
+overallScore : number
+categoryScores : CategoryScores
+recommendations : Recommendation[]
+skillsAnalysis : SkillsAnalysis
+atsReport : ATSReport
+industryInsights : IndustryInsights
+createdAt : Date
}
class CategoryScores {
+content : number
+formatting : number
+atsCompatibility : number
+skills : number
+experience : number
}
AnalysisState --> AnalysisResults : contains
AnalysisResults --> CategoryScores : contains
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [index.ts](../../src/types/index.ts#L1-L345)

#### Reducer Logic and Actions
The reducer handles state transitions in response to dispatched actions. Each action type corresponds to a specific phase in the analysis workflow.


```mermaid
flowchart TD
Start([Initial State]) --> Upload["SET_FILE action"]
Upload --> Preview["currentStep = 'preview'"]
Preview --> Analyze["START_ANALYSIS action"]
Analyze --> Processing["currentStep = 'analyzing'", "isLoading = true"]
Processing --> Progress["UPDATE_PROGRESS action"]
Progress --> Completed["ANALYSIS_COMPLETED action"]
Completed --> Results["currentStep = 'completed'"]
Error["SET_ERROR action"] --> ErrorState["currentStep = 'error'"]
Reset["RESET_STATE action"] --> Start
style Upload fill:#4CAF50,stroke:#388E3C
style Analyze fill:#2196F3,stroke:#1976D2
style Completed fill:#4CAF50,stroke:#388E3C
style Error fill:#F44336,stroke:#D32F2F
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

### useAnalysis Custom Hook
The `useAnalysis` hook provides a safe interface to the context, ensuring it's only used within the provider and throwing descriptive errors otherwise.


```typescript
export const useAnalysis = (): AnalysisContextType => {
  const context = useContext(AnalysisContext);
  if (context === undefined) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
};
```


This pattern prevents runtime errors by enforcing proper component hierarchy and improves developer experience with clear error messages.

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L265-L275)

### Context Usage in Pages

#### UploadPage Integration
The `UploadPage` uses the context to handle file uploads and initiate analysis.


```mermaid
sequenceDiagram
participant UploadPage
participant AnalysisContext
participant FileProcessor
UploadPage->>AnalysisContext : uploadFile(file)
AnalysisContext->>FileProcessor : validateFile(file)
FileProcessor-->>AnalysisContext : isValid : true
AnalysisContext->>FileProcessor : processFile(file)
FileProcessor-->>AnalysisContext : extractedText
AnalysisContext->>AnalysisContext : Dispatch SET_FILE
UploadPage->>AnalysisContext : startAnalysis(options)
AnalysisContext->>AIAnalyzer : analyzeResume()
```


**Diagram sources**
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L167)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

#### AnalysisPage Workflow
The `AnalysisPage` monitors analysis progress and redirects upon completion.


```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Analyzing : currentStep === 'analyzing'
Analyzing --> Completed : currentStep === 'completed'
Completed --> Redirect : navigate('/results')
ErrorState --> RedirectUpload : navigate('/upload')
```


**Diagram sources**
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L1-L56)

#### ResultsPage Consumption
The `ResultsPage` consumes final results and enables export functionality.


```mermaid
flowchart TD
A[ResultsPage Mounts] --> B{Has analysisResults?}
B --> |Yes| C[Display ScoreCard]
B --> |No| D[Navigate to /upload]
C --> E[Render RecommendationsList]
E --> F[Show Skills Analysis]
F --> G[Display ATS Compatibility]
```


**Diagram sources**
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L274)

**Section sources**
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L274)

## Dependency Analysis
The context system has well-defined dependencies on utility and service modules, using lazy loading for performance.


```mermaid
graph LR
AnalysisContext --> LazyFileProcessor[lazyFileProcessor]
AnalysisContext --> LazyAIAnalyzer[lazyAIAnalyzer]
AnalysisContext --> sessionUtils[generateSessionId]
AnalysisContext --> types[AnalysisState, AnalysisAction]
LazyFileProcessor --> FileProcessor
LazyAIAnalyzer --> AIResumeAnalyzer
```


Lazy loading ensures heavy modules like OCR and AI analysis are only loaded when needed, reducing initial bundle size.

**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)

## Performance Considerations
The context implementation includes several performance optimizations:
- **Lazy loading** of file processing and AI analysis modules
- **Memoized dispatcher functions** via `useReducer`
- **Selective re-renders** through proper component decomposition
- **Efficient state updates** using immutable patterns

To further optimize, consider wrapping the `AnalysisProvider` value in `useMemo` to prevent unnecessary re-renders when state changes.

## Troubleshooting Guide
Common issues and their solutions:

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L167)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L274)

### Context Not Found Error
**Symptom**: "useAnalysis must be used within an AnalysisProvider"  
**Cause**: Component rendered outside `AnalysisProvider`  
**Solution**: Ensure all pages are wrapped in the provider in `App.tsx`

### File Upload Fails
**Symptom**: Error during file processing  
**Cause**: Invalid file type or size  
**Solution**: Validate file meets criteria before upload; check `acceptedTypes` and `maxSize`

### Analysis Stuck in Progress
**Symptom**: Progress bar stops before completion  
**Cause**: AI service timeout or network error  
**Solution**: Check console logs; implement retry logic in `startAnalysis`

### Missing Results After Analysis
**Symptom**: Redirects to upload page despite completed analysis  
**Cause**: State lost due to page refresh  
**Solution**: Persist session ID in localStorage or implement server-side session storage

## Conclusion
The `AnalysisContext` provides a robust, scalable solution for managing global state in the AI Resume Analyzer. Its reducer-based architecture ensures predictable state transitions, while lazy-loaded dependencies optimize performance. The clear separation of concerns between context logic and UI components enhances maintainability. Future enhancements could include support for multiple resume comparisons, user preference persistence, and offline analysis capabilities using service workers.

**Referenced Files in This Document**   
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [index.ts](../../src/types/index.ts#L1-L345)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L167)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L1-L56)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L274)