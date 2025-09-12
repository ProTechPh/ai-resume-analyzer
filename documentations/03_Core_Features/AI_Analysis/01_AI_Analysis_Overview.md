# AI Analysis



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Analysis Workflow](#analysis-workflow)
7. [Prompt Engineering and Response Parsing](#prompt-engineering-and-response-parsing)
8. [State Management with AnalysisContext](#state-management-with-analysiscontext)
9. [Error Handling and Fallbacks](#error-handling-and-fallbacks)
10. [Performance Optimization](#performance-optimization)

## Introduction
The AI-powered resume analysis feature leverages advanced artificial intelligence to evaluate resumes across multiple dimensions including content quality, formatting, ATS compatibility, and skills assessment. This document provides a comprehensive technical overview of how the AIResumeAnalyzer service interacts with the Function Network API, processes responses, manages analysis state, and optimizes performance through lazy loading and error resilience strategies.

## Project Structure
The project follows a feature-based organization with clear separation between components, services, context, and utilities. The AI analysis functionality is primarily distributed across the services and context directories, with supporting components in the analysis and results folders.


```mermaid
graph TB
subgraph "Core Services"
AI[AIResumeAnalyzer.ts]
Lazy[LazyAIResumeAnalyzer.ts]
OCR[OCRService.ts]
API[APIClient.ts]
end
subgraph "State Management"
Context[AnalysisContext.tsx]
Types[types/index.ts]
end
subgraph "UI Components"
Upload[upload/FileUpload.tsx]
Progress[analysis/AnalysisProgress.tsx]
Results[results/ScoreCard.tsx]
Recommendations[results/RecommendationsList.tsx]
end
subgraph "Pages"
UploadPage[UploadPage.tsx]
AnalysisPage[AnalysisPage.tsx]
ResultsPage[ResultsPage.tsx]
end
AI --> Context
Lazy --> Context
Context --> AnalysisPage
AnalysisPage --> Progress
Context --> ResultsPage
ResultsPage --> Results
ResultsPage --> Recommendations
UploadPage --> Upload
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L0-L55)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)

## Core Components
The AI analysis system consists of several key components that work together to process resumes and generate comprehensive feedback. The core functionality is provided by the AIResumeAnalyzer service, which communicates with the OpenAI API, while the AnalysisContext manages the application state throughout the analysis process.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)

## Architecture Overview
The AI analysis architecture follows a service-oriented pattern with clear separation between AI processing, state management, and UI presentation. The system uses a context provider to manage the analysis state and progress, while the AI service handles communication with the external API.


```mermaid
graph TD
A[User Uploads Resume] --> B[FileProcessor extracts text]
B --> C[AnalysisContext manages state]
C --> D[LazyAIResumeAnalyzer loads AI service]
D --> E[AIResumeAnalyzer calls OpenAI API]
E --> F[Parses JSON response]
F --> G[Formats analysis results]
G --> H[AnalysisContext updates state]
H --> I[UI components display results]
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)

## Detailed Component Analysis

### AIResumeAnalyzer Service
The AIResumeAnalyzer service is responsible for communicating with the Function Network API to analyze resume content. It constructs prompts based on user options and processes the AI response into a structured format.


```mermaid
classDiagram
class AIResumeAnalyzer {
-client : OpenAI
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-buildSystemPrompt(options : AnalysisOptions) : string
-buildUserPrompt(resumeText : string, options : AnalysisOptions) : string
-parseAIResponse(content : string) : any
-formatAnalysisResults(data : any, sessionId : string) : AnalysisResults
-getMockAnalysisResults(sessionId : string) : AnalysisResults
}
class FunctionNetworkAPI {
+chat : Chat
}
class Chat {
+completions : Completions
}
class Completions {
+create(request : CompletionRequest) : Promise~CompletionResponse~
}
AIResumeAnalyzer --> FunctionNetworkAPI : "uses"
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)

### AnalysisContext State Management
The AnalysisContext uses React's Context API and useReducer hook to manage the state of the resume analysis process. It tracks the current step, progress, uploaded file, extracted text, and analysis results.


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
AnalysisContextType --> AnalysisState : "contains"
AnalysisContextType --> AnalysisAction : "handles"
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)

## Analysis Workflow
The resume analysis workflow follows a sequential process from file upload to results display. The system manages this workflow through state transitions in the AnalysisContext.


```mermaid
sequenceDiagram
participant User as "User"
participant UI as "UI Components"
participant Context as "AnalysisContext"
participant Analyzer as "AIResumeAnalyzer"
participant API as "OpenAI API"
User->>UI : Uploads resume file
UI->>Context : uploadFile(file)
Context->>Context : Validate file
Context->>Context : Extract text
Context->>Context : Update state to 'preview'
User->>UI : Confirms analysis
UI->>Context : startAnalysis(options)
Context->>Context : Set state to 'analyzing'
Context->>Analyzer : analyzeResume(text, options)
Analyzer->>API : Send prompt to Function Network
API-->>Analyzer : Return AI response
Analyzer->>Analyzer : Parse response
Analyzer->>Analyzer : Format results
Analyzer-->>Context : Return analysis results
Context->>Context : Update state to 'completed'
Context->>UI : Results available
UI->>User : Display analysis results
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)

## Prompt Engineering and Response Parsing
The AIResumeAnalyzer employs sophisticated prompt engineering strategies to ensure consistent and structured responses from the AI model using Function Network's advanced language models. It also implements robust response parsing to handle various response formats.

### Prompt Structure
The system uses a two-part prompt structure consisting of a system prompt that defines the AI's role and requirements, and a user prompt that provides the resume content and specific analysis instructions.


```mermaid
flowchart TD
A[Build System Prompt] --> B[Define AI role as expert resume analyzer]
B --> C[Specify analysis categories]
C --> D[Define JSON response format]
D --> E[Include configuration options]
E --> F[Build User Prompt]
F --> G[Include resume text]
G --> H[Include job description if available]
H --> I[Add analysis focus areas]
I --> J[Send to Function Network API]
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)

#### Response Parsing Logic
The AI response parsing handles multiple potential response formats, including direct JSON, JSON within markdown code blocks, and JSON objects embedded in text.


```mermaid
flowchart TD
A[Receive AI Response] --> B{Is valid JSON?}
B --> |Yes| C[Parse directly]
B --> |No| D{Contains markdown code block?}
D --> |Yes| E[Extract JSON from code block]
D --> |No| F{Contains JSON object?}
F --> |Yes| G[Extract and parse JSON object]
F --> |No| H[Return empty object]
E --> I[Parse extracted JSON]
G --> J[Parse extracted JSON]
C --> K[Return parsed data]
I --> K
J --> K
H --> K
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L51-L84)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L51-L84)

## State Management with AnalysisContext
The AnalysisContext provides a centralized state management solution for the resume analysis process, tracking progress and results across different application components.

### State Transitions
The analysis process follows a defined state machine with specific transitions based on user actions and system events.


```mermaid
stateDiagram-v2
[*] --> upload
upload --> preview : File uploaded
preview --> analyzing : Analysis started
analyzing --> completed : Analysis successful
analyzing --> error : Analysis failed
error --> upload : Reset
completed --> upload : Reset
analyzing --> upload : Reset
state analyzing {
[*] --> parsing
parsing --> content_analysis
content_analysis --> ats_check
ats_check --> recommendations
recommendations --> [*]
}
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L24-L86)

### Action Flow
The context exposes action creators that encapsulate the business logic for state transitions, providing a clean API for components to interact with.


```mermaid
flowchart TD
A[uploadFile] --> B[Validate file]
B --> C[Extract text]
C --> D[Dispatch SET_FILE]
D --> E[Update state to preview]
F[startAnalysis] --> G[Validate state]
G --> H[Generate session ID]
H --> I[Dispatch START_ANALYSIS]
I --> J[Call lazyAIAnalyzer.analyzeResume]
J --> K{Success?}
K --> |Yes| L[Dispatch ANALYSIS_COMPLETED]
K --> |No| M[Dispatch SET_ERROR]
L --> N[Update state to completed]
M --> O[Update state to error]
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L85-L129)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L85-L129)

## Error Handling and Fallbacks
The system implements comprehensive error handling to ensure reliability and provide a smooth user experience even when external services fail.

### Error Handling Strategy
The AIResumeAnalyzer includes try-catch blocks around API calls and implements a fallback mechanism using mock data when the Function Network API is unavailable.


```mermaid
flowchart TD
A[Call Function Network API] --> B{Success?}
B --> |Yes| C[Parse response]
B --> |No| D[Log error]
D --> E[Return mock results]
C --> F{Valid response?}
F --> |Yes| G[Format results]
F --> |No| H[Log parsing error]
H --> I[Return mock results]
G --> J[Return results]
E --> J
I --> J
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)

### Scoring Logic and Category Weighting
The system uses a structured approach to scoring with defined categories and confidence thresholds. When real AI results are unavailable, it falls back to predefined mock data.

**Scoring Categories:**
- **Content Quality**: Assesses clarity, completeness, and effectiveness of resume content
- **Formatting**: Evaluates visual presentation and readability
- **ATS Compatibility**: Checks compatibility with Applicant Tracking Systems
- **Skills Assessment**: Analyzes skills relevance and completeness
- **Experience Presentation**: Evaluates how professional experience is presented

**Category Weighting Example:**
- Content: 30% weight
- Formatting: 20% weight  
- ATS Compatibility: 25% weight
- Skills: 15% weight
- Experience: 10% weight

The overall score is calculated as a weighted average of category scores, with adjustments based on the presence of critical issues.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [index.ts](../../src/types/index.ts#L0-L344)

## Performance Optimization
The system implements several performance optimization strategies to enhance user experience and reduce resource usage.

### Lazy Loading Implementation
The LazyAIResumeAnalyzer class implements lazy loading to reduce initial bundle size by dynamically importing the AI analyzer and its dependencies only when needed.


```mermaid
classDiagram
class LazyAIResumeAnalyzer {
-analyzer : any
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-getAnalyzer() : Promise~AIResumeAnalyzer~
}
class AIResumeAnalyzer {
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
}
LazyAIResumeAnalyzer --> AIResumeAnalyzer : "loads dynamically"
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)

### Lazy Loading Workflow
The lazy loading process ensures that heavy AI dependencies are only loaded when analysis is initiated, improving initial page load performance.


```mermaid
sequenceDiagram
participant Component as "UI Component"
participant Lazy as "LazyAIResumeAnalyzer"
participant Dynamic as "Dynamic Import"
participant Actual as "AIResumeAnalyzer"
Component->>Lazy : analyzeResume()
Lazy->>Lazy : Check if analyzer exists
alt Analyzer not loaded
Lazy->>Dynamic : import('./AIResumeAnalyzer')
Dynamic-->>Lazy : Return module
Lazy->>Lazy : Create new AIResumeAnalyzer instance
Lazy->>Actual : Store instance
end
Lazy->>Actual : analyzeResume()
Actual-->>Lazy : Return results
Lazy-->>Component : Return results
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)

### Caching and Session Management
The system uses session-based caching to store analysis results and prevent redundant API calls. Each analysis session is assigned a unique session ID that persists through the analysis process.

**Caching Strategy:**
- Session results are stored in the AnalysisContext state
- Results persist for the duration of the browser session
- No server-side caching is implemented in the current version
- Mock results are used as fallback during API failures

The combination of lazy loading and client-side state management ensures optimal performance while maintaining a responsive user interface throughout the analysis process.

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [index.ts](../../src/types/index.ts#L0-L344)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L0-L55)