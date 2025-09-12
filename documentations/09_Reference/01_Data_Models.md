# Data Models



## Table of Contents
1. [Introduction](#introduction)
2. [Core Data Models](#core-data-models)
   - [AnalysisState](#analysisstate)
   - [AnalysisResults](#analysisresults)
   - [ResumeMetadata](#resumemetadata)
3. [State Management and UI Integration](#state-management-and-ui-integration)
4. [Data Relationships and Flow](#data-relationships-and-flow)
5. [Validation and Serialization](#validation-and-serialization)
6. [Extensibility and Customization](#extensibility-and-customization)

## Introduction
The ai-resume-analyzer application relies on a well-defined set of TypeScript interfaces to manage resume analysis workflows. These data models represent the core structure of the application's state, results, and metadata. This document provides comprehensive documentation for the primary interfaces: `AnalysisState`, `AnalysisResults`, and `ResumeMetadata`. Each model is detailed with field definitions, data types, relationships, and business logic implications. The documentation also covers state transitions, UI integration patterns, and extensibility considerations.

**Section sources**
- [src/types/index.ts](../../src/types/index.ts#L1-L50)

## Core Data Models

### AnalysisState
The `AnalysisState` interface represents the complete state of the resume analysis process. It serves as the single source of truth for the application's current status and drives UI behavior throughout the analysis workflow.

**Label Structure**
- **sessionId**: string | null - Unique identifier for the current analysis session
- **uploadedFile**: File | null - Reference to the user-uploaded resume file
- **extractedText**: string - Plain text content extracted from the resume
- **analysisResults**: AnalysisResults | null - Final results after analysis completion
- **currentStep**: AnalysisStep - Current phase in the analysis workflow
- **progress**: number - Percentage completion (0-100) of the current step
- **error**: string | null - Error message if analysis fails
- **isLoading**: boolean - Flag indicating active processing

The `currentStep` field uses the `AnalysisStep` enum with values: 'upload', 'preview', 'analyzing', 'completed', 'error'. This state drives the UI flow, determining which components are visible and interactive. For example, when `currentStep` is 'upload', the file upload interface is active; when 'analyzing', the progress indicator displays.

State transitions follow a predictable pattern:
1. Initial state: `currentStep = 'upload'`, `isLoading = false`
2. File selected: `currentStep = 'preview'`, `uploadedFile` populated
3. Analysis started: `currentStep = 'analyzing'`, `isLoading = true`, `progress` updates
4. Completion: `currentStep = 'completed'`, `analysisResults` populated
5. Failure: `currentStep = 'error'`, `error` message set


```mermaid
stateDiagram-v2
[*] --> Upload
Upload --> Preview : File selected
Preview --> Analyzing : Start analysis
Analyzing --> Completed : Success
Analyzing --> Error : Failure
Completed --> Upload : Reset
Error --> Upload : Reset
Upload --> Upload : File rejected
```


**Diagram sources**
- [src/types/index.ts](../../src/types/index.ts#L255-L264)

**Section sources**
- [src/types/index.ts](../../src/types/index.ts#L255-L264)

### AnalysisResults
The `AnalysisResults` interface contains the comprehensive output of the resume analysis process. It includes scores, recommendations, and specialized assessments across multiple dimensions.

**Label Structure**
- **sessionId**: string - Identifier linking results to analysis session
- **overallScore**: number - Composite score (0-100) representing resume quality
- **categoryScores**: CategoryScores - Breakdown of scores by analysis dimension
- **recommendations**: Recommendation[] - Actionable improvement suggestions
- **skillsAnalysis**: SkillsAnalysis - Assessment of skills presence and gaps
- **atsReport**: ATSReport - Applicant Tracking System compatibility analysis
- **industryInsights**: IndustryInsights - Industry-specific recommendations
- **createdAt**: Date - Timestamp of analysis completion

The `categoryScores` object contains five key metrics:
- **content**: Quality of resume content and messaging
- **formatting**: Visual presentation and structure
- **atsCompatibility**: Compatibility with automated tracking systems
- **skills**: Relevance and completeness of skills section
- **experience**: Effectiveness in presenting professional experience

Recommendations are organized by `RecommendationCategory` ('content', 'formatting', 'skills', 'experience', 'ats') and prioritized as 'high', 'medium', or 'low'. Each recommendation includes a title, description, impact assessment, and optional example.


```mermaid
classDiagram
class AnalysisResults {
+string sessionId
+number overallScore
+CategoryScores categoryScores
+Recommendation[] recommendations
+SkillsAnalysis skillsAnalysis
+ATSReport atsReport
+IndustryInsights industryInsights
+Date createdAt
}
class CategoryScores {
+number content
+number formatting
+number atsCompatibility
+number skills
+number experience
}
class Recommendation {
+string id
+RecommendationCategory category
+Priority priority
+string title
+string description
+string? example
+string impact
+boolean? isApplied
}
AnalysisResults --> CategoryScores : "contains"
AnalysisResults --> Recommendation : "has many"
AnalysisResults --> SkillsAnalysis : "contains"
AnalysisResults --> ATSReport : "contains"
AnalysisResults --> IndustryInsights : "contains"
```


**Diagram sources**
- [src/types/index.ts](../../src/types/index.ts#L28-L37)

**Section sources**
- [src/types/index.ts](../../src/types/index.ts#L28-L89)

### ResumeMetadata
The `ResumeMetadata` interface captures technical characteristics of the uploaded resume file, supporting processing decisions and providing context for analysis.

**Label Structure**
- **fileSize**: number - File size in bytes
- **wordCount**: number - Total words in extracted text
- **pageCount**: number? - Number of pages (optional)
- **language**: string - Detected language of resume content
- **processingMethod**: 'text_extraction' | 'ocr'? - Method used for text extraction
- **ocrConfidence**: number? - Confidence level (0-1) of OCR processing

This metadata informs critical processing decisions. For example, small files (<100KB) may be processed with simple text extraction, while larger or image-based PDFs trigger OCR processing. The `processingMethod` field indicates whether text was extracted directly or through OCR, which affects confidence in the results. The `ocrConfidence` score helps assess result reliability when OCR was used.

Metadata also supports user-facing information, such as displaying file size and word count in the preview interface. The `language` field enables language-specific analysis rules and recommendations.


```mermaid
classDiagram
class ResumeMetadata {
+number fileSize
+number wordCount
+number? pageCount
+string language
+('text_extraction' | 'ocr')? processingMethod
+number? ocrConfidence
}
class Resume {
+string id
+string fileName
+string fileType
+Date uploadedAt
+string extractedText
+ResumeMetadata metadata
}
Resume --> ResumeMetadata : "has"
```


**Diagram sources**
- [src/types/index.ts](../../src/types/index.ts#L18-L25)

**Section sources**
- [src/types/index.ts](../../src/types/index.ts#L18-L25)

## State Management and UI Integration
The data models are integrated through React's Context API via `AnalysisContext`. The `AnalysisState` is managed by a reducer that handles actions like `SET_FILE`, `START_ANALYSIS`, and `ANALYSIS_COMPLETED`. Components subscribe to this context to access state and trigger actions.

UI components use specific slices of the state:
- **FileUpload**: Binds to `uploadedFile` and `isLoading`
- **AnalysisProgress**: Displays `currentStep` and `progress`
- **ScoreCard**: Renders `overallScore` and `categoryScores`
- **RecommendationsList**: Maps over `recommendations` array

The state structure enables efficient re-renders by allowing components to subscribe only to relevant state portions. For example, the ScoreCard only re-renders when scores change, not when progress updates.

**Section sources**
- [src/types/index.ts](../../src/types/index.ts#L255-L283)

## Data Relationships and Flow
The data models form a hierarchical relationship where `AnalysisState` contains references to `ResumeMetadata` and `AnalysisResults`. During processing:
1. User uploads file → `uploadedFile` populated
2. Text extraction → `extractedText` and `ResumeMetadata` created
3. Analysis processing → `AnalysisResults` generated
4. Results stored in `analysisResults` field

The `sessionId` field creates a traceable link between state, results, and any backend API calls. This enables session persistence and result retrieval across page refreshes.


```mermaid
flowchart TD
A[User Upload] --> B[File Processing]
B --> C[Extract Text & Metadata]
C --> D[ResumeMetadata]
C --> E[Analysis Processing]
D --> E
E --> F[Generate AnalysisResults]
F --> G[Update AnalysisState]
G --> H[Render UI Components]
```


**Diagram sources**
- [src/types/index.ts](../../src/types/index.ts)

**Section sources**
- [src/types/index.ts](../../src/types/index.ts)

## Validation and Serialization
All models are designed with TypeScript's type system for compile-time validation. At runtime, the application should validate data from external sources (API responses) using libraries like Zod or Yup.

Serialization considerations:
- Dates are serialized as ISO strings
- File objects are not serialized; only metadata is persisted
- Complex objects use JSON serialization
- Session state can be stored in localStorage with expiration

The models are compatible with REST APIs, with clear mappings between frontend interfaces and API response formats. For example, `UploadResponse` mirrors the structure of `ResumeMetadata` for consistency.

**Section sources**
- [src/types/index.ts](../../src/types/index.ts)

## Extensibility and Customization
The type system supports extension through TypeScript's declaration merging and interface augmentation. Custom use cases can extend models while maintaining type safety:


```typescript
// Example: Adding custom metadata
declare module './types/index' {
  interface ResumeMetadata {
    customField?: string;
  }
}
```


New analysis categories can be added by extending the `CategoryScores` interface and updating scoring algorithms. The modular structure allows adding new recommendation types without affecting existing functionality.

Best practices for extension:
- Use optional fields for custom properties
- Maintain backward compatibility
- Document new fields thoroughly
- Validate extended types at API boundaries

**Section sources**
- [src/types/index.ts](../../src/types/index.ts)

**Referenced Files in This Document**   
- [src/types/index.ts](../../src/types/index.ts)