# Architecture



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Data Flow and Processing Pipeline](#data-flow-and-processing-pipeline)
7. [State Management with React Context](#state-management-with-react-context)
8. [Lazy Loading and Performance Optimization](#lazy-loading-and-performance-optimization)
9. [External API Integration](#external-api-integration)
10. [Error Handling and User Feedback](#error-handling-and-user-feedback)

## Introduction
The ai-resume-analyzer is a React-based web application designed to analyze resumes through AI-powered insights. It enables users to upload resume files in various formats (PDF, DOCX, images), extracts text content using specialized libraries, and processes the content via OpenAI's API to generate comprehensive feedback on resume quality, skills, ATS compatibility, and improvement recommendations. The architecture emphasizes separation of concerns, performance optimization through lazy loading, and robust state management using React Context and React Query.

**Section sources**
- [App.tsx](../../src/App.tsx#L1-L157)
- [main.tsx](../../src/main.tsx#L1-L11)

## Project Structure
The project follows a feature-based and layer-based hybrid organization. Top-level directories include:
- **components**: Reusable UI components organized by feature (upload, analysis, results, layout, common)
- **context**: Global state management using React Context API
- **pages**: Route-specific page components
- **services**: Business logic and API clients
- **utils**: Utility functions for file processing, exports, and session management
- **types**: Shared TypeScript interfaces and types
- **test**: Unit and integration tests

This structure enables clear separation between presentation (components), business logic (services), and utilities (file processing), making the codebase maintainable and scalable.


```mermaid
graph TB
subgraph "src"
subgraph "components"
Upload[upload/FileUpload]
Preview[upload/FilePreview]
Progress[analysis/AnalysisProgress]
Score[results/ScoreCard]
Layout[layout/Layout]
Common[common/LoadingSpinner]
end
subgraph "context"
Context[AnalysisContext]
end
subgraph "pages"
Home[HomePage]
UploadPage[UploadPage]
Analysis[AnalysisPage]
Results[ResultsPage]
end
subgraph "services"
AI[AIResumeAnalyzer]
OCR[OCRService]
API[APIClient]
LazyAI[LazyAIResumeAnalyzer]
end
subgraph "utils"
FileProc[FileProcessor]
LazyProc[LazyFileProcessor]
PDF[PDFProcessor]
Session[sessionUtils]
end
end
Context --> pages
services --> utils
pages --> components
pages --> context
utils --> services
```


**Diagram sources**
- [src](../../src#L1-L1)
- [components](../../src/components#L1-L1)
- [context](../../src/context#L1-L1)
- [pages](../../src/pages#L1-L1)
- [services](../../src/services#L1-L1)
- [utils](../../src/utils#L1-L1)

## Core Components
The application's core functionality revolves around three main component categories:
- **UI Components**: Presentational elements in the `components` directory
- **Business Logic Services**: In `services` directory handling AI analysis and file processing
- **Utilities**: File format handling, export functions, and session management in `utils`

Key files include `AnalysisContext.tsx` for global state, `AIResumeAnalyzer.ts` for OpenAI integration, and `FileProcessor.ts` for multi-format text extraction.

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)

## Architecture Overview
The ai-resume-analyzer follows a layered architecture with clear separation between presentation, business logic, and data processing layers. The application bootstraps through `main.tsx`, wraps the app with `QueryClientProvider` for React Query and `AnalysisProvider` for global state, and uses React Router for navigation.


```mermaid
graph TB
subgraph "Frontend Layers"
UI[User Interface<br/>Components]
Logic[Business Logic<br/>Services]
Utils[Utilities<br/>File Processing]
end
subgraph "State Management"
Context[React Context API<br/>AnalysisContext]
Query[React Query<br/>API Caching]
end
subgraph "External Services"
OpenAI[OpenAI API]
Browser[Browser APIs<br/>File System]
end
UI --> Context
Logic --> Context
Utils --> Logic
Context --> Logic
Logic --> OpenAI
Utils --> Browser
UI --> Utils
style UI fill:#f0f8ff,stroke:#333
style Logic fill:#e6f3ff,stroke:#333
style Utils fill:#dceeff,stroke:#333
style Context fill:#ffe4b5,stroke:#333
style Query fill:#ffe4b5,stroke:#333
style OpenAI fill:#ffb6c1,stroke:#333
style Browser fill:#ffb6c1,stroke:#333
```


**Diagram sources**
- [App.tsx](../../src/App.tsx#L1-L157)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [main.tsx](../../src/main.tsx#L1-L11)

## Detailed Component Analysis

### Analysis Context and State Management
The `AnalysisContext.tsx` implements the React Context API to manage the global state of the resume analysis session. It uses `useReducer` for predictable state transitions and provides a clean API for components to interact with the analysis workflow.


```mermaid
classDiagram
class AnalysisState {
+sessionId : string | null
+uploadedFile : File | null
+extractedText : string
+analysisResults : AnalysisResults | null
+currentStep : 'upload' | 'preview' | 'analyzing' | 'completed' | 'error'
+progress : number
+error : string | null
+isLoading : boolean
}
class AnalysisAction {
+type : string
+payload : any
}
class AnalysisContextType {
+state : AnalysisState
+dispatch : Dispatch~AnalysisAction~
+startAnalysis(options : AnalysisOptions) : Promise~void~
+uploadFile(file : File) : Promise~void~
+resetAnalysis() : void
}
AnalysisContextType --> AnalysisState : contains
AnalysisContextType --> AnalysisAction : dispatches
AnalysisProvider --> AnalysisContext : provides
useAnalysis --> AnalysisContext : consumes
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

### File Processing Pipeline
The file processing system supports multiple formats through specialized processors and OCR technology for image-based resumes.


```mermaid
flowchart TD
Start([File Upload]) --> Validation["validateFile(file)"]
Validation --> Valid{"Valid Format?"}
Valid --> |No| Error["Set Error State"]
Valid --> |Yes| Extraction["processFile(file)"]
Extraction --> Format{"File Type?"}
Format --> |PDF| PDFProc["Use unpdf for text extraction"]
Format --> |DOCX| DOCXProc["Use mammoth for DOCX parsing"]
Format --> |Image| ImageProc["Use tesseract.js OCR"]
PDFProc --> Text["Extracted Text"]
DOCXProc --> Text
ImageProc --> Text
Text --> Context["Update AnalysisContext<br/>with extractedText"]
classDef process fill:#e0f7fa,stroke:#00695c;
classDef decision fill:#fff3e0,stroke:#f57c00;
classDef end fill:#c8e6c9,stroke:#388e3c;
class Validation,Extraction,PDFProc,DOCXProc,ImageProc,Context process
class Valid,Format decision
class Error,Text end
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [OCRService.ts](../../src/services/OCRService.ts)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L1)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L1)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L1)

## Data Flow and Processing Pipeline
The data flow follows a unidirectional pattern from file upload to AI analysis results:


```mermaid
sequenceDiagram
participant User as "User"
participant Upload as "FileUpload Component"
participant Context as "AnalysisContext"
participant Processor as "FileProcessor"
participant AI as "AIResumeAnalyzer"
participant OpenAI as "OpenAI API"
User->>Upload : Selects resume file
Upload->>Context : uploadFile(file)
Context->>Processor : validateFile(file)
Processor-->>Context : Validation result
Context->>Processor : processFile(file)
Processor-->>Context : extractedText
Context->>Context : Update state with file and text
User->>Context : Requests analysis
Context->>AI : startAnalysis(options)
AI->>OpenAI : POST /chat/completions
OpenAI-->>AI : Analysis response
AI-->>Context : Analysis results
Context->>Context : Update state with results
Context-->>UI : State change triggers re-render
UI->>User : Display analysis results
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)

## State Management with React Context
The `AnalysisContext` manages the complete lifecycle of a resume analysis session using a reducer pattern. The state includes file data, processing status, AI results, and error conditions.


```mermaid
stateDiagram-v2
[*] --> Upload
Upload --> Preview : File uploaded
Preview --> Analyzing : Start analysis
Analyzing --> Completed : Analysis successful
Analyzing --> Error : Processing failed
Error --> Upload : Reset
Completed --> Upload : Reset
Upload --> Error : Invalid file
state Analyzing {
[*] --> Progress0
Progress0 --> Progress10 : Update progress
Progress10 --> Progress20 : Update progress
Progress20 --> Progress30 : Update progress
Progress30 --> Progress40 : Update progress
Progress40 --> Progress50 : Update progress
Progress50 --> Progress60 : Update progress
Progress60 --> Progress70 : Update progress
Progress70 --> Progress80 : Update progress
Progress80 --> Progress90 : Update progress
Progress90 --> Progress100 : Update progress
Progress100 --> [*]
}
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

## Lazy Loading and Performance Optimization
The application implements lazy loading for heavy modules to optimize initial load time and bundle size.


```mermaid
graph TB
subgraph "Initial Bundle"
App[App.tsx]
Context[AnalysisContext]
Router[React Router]
Query[React Query]
end
subgraph "Lazy-loaded Chunks"
UploadChunk["UploadPage (lazy)"]
ResultsChunk["ResultsPage (lazy)"]
FileProcessor["LazyFileProcessor"]
AIAnalyzer["LazyAIResumeAnalyzer"]
end
App --> UploadChunk
App --> ResultsChunk
Context --> FileProcessor
Context --> AIAnalyzer
style InitialBundle fill:#f0fff0,stroke:#333
style LazyChunks fill:#fff0f0,stroke:#333
```


The `LazyFileProcessor.ts` and `LazyAIResumeAnalyzer.ts` files use dynamic imports to load heavy dependencies (like OCR and AI libraries) only when needed:


```typescript
// Example pattern used in LazyAIResumeAnalyzer.ts
const loadAIAnalyzer = async () => {
  if (!aiAnalyzerInstance) {
    const { AIResumeAnalyzer } = await import('./AIResumeAnalyzer');
    aiAnalyzerInstance = new AIResumeAnalyzer();
  }
  return aiAnalyzerInstance;
};
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts)
- [App.tsx](../../src/App.tsx#L1-L157)

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts)

## External API Integration
The application integrates with external services through well-defined service abstractions.


```mermaid
graph LR
subgraph "Internal Services"
AI[AIResumeAnalyzer]
API[APIClient]
end
subgraph "External APIs"
OpenAI[OpenAI API]
Browser[Browser OCR APIs]
end
AI --> API
API --> OpenAI
FileProcessor --> Browser
style InternalServices fill:#e6f3ff,stroke:#333
style ExternalAPIs fill:#ffb6c1,stroke:#333
```


The `APIClient.ts` service handles HTTP communication with OpenAI, while the `OCRService.ts` interfaces with browser-based OCR capabilities for image processing.

**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [APIClient.ts](../../src/services/APIClient.ts)
- [OCRService.ts](../../src/services/OCRService.ts)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [APIClient.ts](../../src/services/APIClient.ts)
- [OCRService.ts](../../src/services/OCRService.ts)

## Error Handling and User Feedback
The application implements comprehensive error handling through the AnalysisContext state and user feedback mechanisms.


```mermaid
flowchart TD
Start[Operation Start] --> Try[Execute Async Operation]
Try --> Catch{"Error?"}
Catch --> |Yes| Handle[Set Error in Context]
Handle --> Notify[Show Toast Notification]
Notify --> Log[Console Error Logging]
Log --> End[Update UI State]
Catch --> |No| Success[Update Success State]
Success --> End
style Try fill:#e0f7fa,stroke:#00695c
style Handle,Notify,Log fill:#ffcdd2,stroke:#c62828
style Success fill:#c8e6c9,stroke:#388e3c
style End fill:#fff3e0,stroke:#f57c00
```


Error states are managed in the `AnalysisState` and displayed through toast notifications powered by `react-hot-toast`, providing immediate feedback to users while maintaining application stability.

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [App.tsx](../../src/App.tsx#L1-L157)

**Referenced Files in This Document**   
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [App.tsx](../../src/App.tsx#L1-L157)
- [main.tsx](../../src/main.tsx#L1-L11)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [OCRService.ts](../../src/services/OCRService.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [APIClient.ts](../../src/services/APIClient.ts)
- [sessionUtils.ts](../../src/utils/sessionUtils.ts)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx)