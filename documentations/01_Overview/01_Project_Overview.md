# Project Overview



## Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Core Components](#core-components)
4. [Job Search Integration](#job-search-integration)
5. [Data Flow and Processing Pipeline](#data-flow-and-processing-pipeline)
6. [State Management](#state-management)
7. [File Processing System](#file-processing-system)
8. [AI Integration](#ai-integration)
9. [User Journey](#user-journey)

## System Architecture

The ai-resume-analyzer is a React-based single-page application (SPA) built with TypeScript, Vite, and Tailwind CSS. The architecture follows a component-based design pattern with clear separation of concerns between UI components, business logic, services, and utilities. The application combines AI-powered resume analysis with intelligent job search capabilities across multiple premium platforms.


```mermaid
graph TB
subgraph "Frontend Architecture"
A[App.tsx] --> B[React Router]
A --> C[QueryClientProvider]
A --> D[AnalysisProvider]
B --> E[Pages]
E --> F[HomePage]
E --> G[UploadPage]
E --> H[AnalysisPage]
E --> I[ResultsPage]
D --> J[AnalysisContext]
J --> K[State Management]
J --> L[Action Handlers]
M[Components] --> N[Layout]
M --> O[Upload]
M --> P[Analysis]
M --> Q[Results]
M --> R[Common]
end
subgraph "Service Layer"
S[AIResumeAnalyzer] --> T[Openrouter API]
U[FileProcessor] --> V[PDFProcessor]
U --> W[DOCX Processor]
U --> X[TXT Processor]
end
subgraph "Utility Layer"
Y[sessionUtils] --> Z[Session ID Generation]
AA[exportUtils] --> AB[Result Export]
end
G --> U
H --> S
I --> AA
```


**Diagram sources**
- [App.tsx](../../src/App.tsx#L1-L157)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)

**Section sources**
- [App.tsx](../../src/App.tsx#L1-L157)
- [README.md](../../README.md#L1-L652)

## Core Components

The application is structured around several core component categories that handle specific aspects of the resume analysis workflow.

### UI Components
The UI is organized into feature-based component directories:
- **layout**: Contains Header, Footer, and Layout components for consistent page structure
- **upload**: FileUpload and FilePreview components for resume submission
- **analysis**: AnalysisProgress component for visualizing analysis status
- **results**: ScoreCard and RecommendationsList for displaying analysis outcomes
- **common**: Shared components like EmptyState, ErrorBoundary, and LoadingSpinner

### Page Components
Each page represents a step in the user journey:
- **HomePage**: Landing page with application overview
- **UploadPage**: Resume file upload interface
- **AnalysisPage**: Real-time analysis progress display
- **ResultsPage**: Comprehensive feedback presentation
- **JobSearchPage**: Multi-platform job search interface
- **DetailedReportPage**: In-depth analysis details
- **Legal and Support Pages**: PrivacyPolicy, TermsOfService, HelpCenter, etc.


```mermaid
classDiagram
class Page {
<<Abstract>>
+render() JSX.Element
}
class HomePage {
+render() JSX.Element
}
class UploadPage {
+render() JSX.Element
}
class AnalysisPage {
+render() JSX.Element
}
class ResultsPage {
+render() JSX.Element
}
class DetailedReportPage {
+render() JSX.Element
}
Page <|-- HomePage
Page <|-- UploadPage
Page <|-- AnalysisPage
Page <|-- ResultsPage
Page <|-- DetailedReportPage
class Layout {
+children : ReactNode
+render() JSX.Element
}
class Header {
+logo : string
+navigation : string[]
+render() JSX.Element
}
class Footer {
+links : object
+render() JSX.Element
}
Layout --> Header
Layout --> Footer
```


**Diagram sources**
- [App.tsx](../../src/App.tsx#L1-L157)
- [README.md](../../README.md#L1-L652)

**Section sources**
- [App.tsx](../../src/App.tsx#L1-L157)
- [README.md](../../README.md#L1-L652)

## Job Search Integration

The application features a comprehensive job search system that searches across multiple premium platforms simultaneously, providing users with curated opportunities that match their skills and experience.

### Multi-Platform Search
- **18+ Premium Sources**: LinkedIn, Glassdoor, Indeed, and 15+ other professional job platforms
- **Real-time Search**: Simultaneous searching across all platforms for comprehensive coverage
- **Unified Results**: Aggregated and deduplicated results from all sources
- **Quality Curation**: Focus on delivering top 5 most relevant opportunities

### Advanced Filtering System
- **25+ Filter Criteria**: Job type, experience level, salary range, location, company size
- **Technology Stack Matching**: Filter by specific programming languages and frameworks
- **Geographic Preferences**: Location-based filtering with distance options
- **Company Preferences**: Filter by company size, industry, and type

### Intelligent Job Matching
- **Skills-Based Algorithm**: Match jobs based on exact skills extracted from resume
- **Experience Level Compatibility**: Ensure job requirements align with user experience
- **Salary Range Optimization**: Match compensation expectations with market rates
- **Career Progression Analysis**: Identify opportunities for professional growth

```mermaid
flowchart TD
    A[User Skills from Resume] --> B[Job Search Service]
    B --> C[Multi-Platform Search]
    C --> D[LinkedIn API]
    C --> E[Glassdoor API]
    C --> F[Indeed API]
    C --> G[15+ Other Sources]
    D --> H[Aggregate Results]
    E --> H
    F --> H
    G --> H
    H --> I[Apply Filters]
    I --> J[Score Relevance]
    J --> K[Curate Top 5]
    K --> L[Present to User]
```

**Section sources**
- [MultiProviderJobSearchService.ts](../../src/services/MultiProviderJobSearchService.ts)
- [JobSearchPage.tsx](../../src/pages/JobSearchPage.tsx)
- [JobRecommendations.tsx](../../src/components/jobs/JobRecommendations.tsx)

## Data Flow and Processing Pipeline

The application follows a structured pipeline for processing resumes from upload to analysis results.


```mermaid
flowchart TD
A[User Uploads File] --> B{Validate File}
B --> |Valid| C[Extract Text Content]
B --> |Invalid| D[Show Error Message]
C --> E{File Type}
E --> |PDF| F[Use PDFProcessor]
E --> |DOCX| G[Use Mammoth.js]
E --> |TXT| H[Use FileReader]
F --> I[Extract Text with unpdf]
G --> J[Extract Raw Text]
H --> K[Read as UTF-8]
I --> L[Clean and Normalize Text]
J --> L
K --> L
L --> M[Store in AnalysisContext]
M --> N[User Reviews Extracted Text]
N --> O[User Initiates Analysis]
O --> P[Call AIResumeAnalyzer]
P --> Q[Send to Openrouter API]
Q --> R[Receive JSON Analysis]
R --> S[Format Results]
S --> T[Update AnalysisContext]
T --> U[Display Results to User]
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

## State Management

The application uses React Context for global state management, with a dedicated AnalysisContext that handles the entire analysis workflow.

### Analysis Context Structure
The AnalysisContext manages the following state properties:
- **sessionId**: Unique identifier for each analysis session
- **uploadedFile**: Reference to the uploaded File object
- **extractedText**: Plain text content extracted from the resume
- **analysisResults**: Comprehensive feedback from AI analysis
- **currentStep**: Current stage in the workflow (upload, preview, analyzing, completed, error)
- **progress**: Percentage completion of analysis
- **error**: Error messages for user feedback
- **isLoading**: Loading state for UI feedback

### Action Handlers
The context provides three main action handlers:
- **uploadFile**: Processes uploaded files and extracts text
- **startAnalysis**: Initiates AI analysis with extracted text
- **resetAnalysis**: Clears state for new analysis


```mermaid
sequenceDiagram
participant U as User
participant C as Component
participant CTX as AnalysisContext
participant FP as FileProcessor
participant AI as AIResumeAnalyzer
U->>C : Uploads Resume File
C->>CTX : uploadFile(file)
CTX->>FP : validateFile(file)
FP-->>CTX : isValid : true
CTX->>FP : processFile(file)
FP-->>CTX : extractedText
CTX->>CTX : Update state (SET_FILE)
CTX-->>C : State updated
C-->>U : Show extracted text preview
U->>C : Clicks "Analyze Resume"
C->>CTX : startAnalysis(options)
CTX->>AI : analyzeResume(extractedText, options)
AI->>API : Send to Function Network
API-->>AI : Return JSON analysis
AI-->>CTX : Formatted results
CTX->>CTX : Update state (ANALYSIS_COMPLETED)
CTX-->>C : State updated
C-->>U : Display analysis results
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

## File Processing System

The file processing system supports multiple resume formats with specialized processors for each type.

### FileProcessor Class
The FileProcessor class serves as the main interface for file processing with methods for:
- **validateFile**: Checks file size, type, and validity
- **processFile**: Main entry point that routes to format-specific processors
- **extractFromPDF**: Uses unpdf library for PDF text extraction
- **extractFromDOCX**: Uses mammoth.js for DOCX processing
- **extractFromTXT**: Uses FileReader API for plain text

### PDF Processing
The PDFProcessor uses the unpdf library to extract text from PDF files. It includes error handling for common issues:
- Password-protected PDFs
- Corrupted or invalid PDFs
- Image-based/scanned PDFs (which cannot be processed)


```mermaid
classDiagram
class FileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : {isValid : boolean, error? : string}
+extractFromPDF(file : File) : Promise~string~
+extractFromDOCX(file : File) : Promise~string~
+extractFromTXT(file : File) : Promise~string~
+cleanExtractedText(text : string) : string
+generateMetadata(file : File) : ResumeMetadata
+countWords(text : string) : number
}
class PDFProcessor {
+extractText(file : File) : Promise~{text : string, metadata : any}~
+extractWithPDFjs(file : File) : Promise~string~
+isSupported() : boolean
}
class ProcessedFile {
<<Interface>>
extractedText : string
metadata : ResumeMetadata
}
class ResumeMetadata {
<<Interface>>
fileSize : number
wordCount : number
pageCount : number | undefined
language : string
}
FileProcessor --> PDFProcessor : uses
FileProcessor --> ProcessedFile : returns
FileProcessor --> ResumeMetadata : uses
PDFProcessor --> ResumeMetadata : returns
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

## AI Integration

The AI integration is handled by the AIResumeAnalyzer service which communicates with the Openrouter API.

### Analysis Process
The AIResumeAnalyzer performs the following steps:
1. Constructs a system prompt defining the analysis requirements
2. Creates a user prompt with the resume text and analysis options
3. Sends the prompts to the Openrouter API using advanced language models
4. Parses the JSON response from the AI
5. Formats the results into a standardized structure

### Prompt Engineering
The system uses carefully crafted prompts to ensure consistent, high-quality analysis:
- **System Prompt**: Defines the AI's role as an expert resume analyzer
- **User Prompt**: Provides the resume text and any additional context
- **Response Format**: Requires JSON output for structured data


```mermaid
sequenceDiagram
participant C as Component
participant CTX as AnalysisContext
participant AI as AIResumeAnalyzer
participant API as Openrouter API
C->>CTX : startAnalysis(options)
CTX->>AI : analyzeResume(extractedText, options)
AI->>AI : buildSystemPrompt(options)
AI->>AI : buildUserPrompt(resumeText, options)
AI->>API : chat.completions.create()
API-->>AI : Return AI response
AI->>AI : parseAIResponse(content)
AI->>AI : formatAnalysisResults(data, sessionId)
AI-->>CTX : Return formatted results
CTX->>CTX : Update state with results
CTX-->>C : State updated
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)

## User Journey

The application guides users through a clear, step-by-step process for resume analysis.

### Core User Flow
The primary user journey consists of four main stages:


```mermaid
flowchart LR
A[Upload Resume] --> B[Preview Content]
B --> C[AI Analysis]
C --> D[Review Results]
D --> E[Export or Improve]
A --> |PDF, DOCX, TXT| B
C --> |Real-time Progress| C
D --> |ScoreCard, Recommendations| E
E --> |PDF, JSON, Print| F[Optimized Resume]
```


### Step-by-Step Process
1. **Upload**: Users drag and drop or browse to upload their resume in PDF, DOCX, or TXT format
2. **Validation**: The system validates file type and size (up to 10MB)
3. **Extraction**: Text is extracted from the document with format-specific processors
4. **Preview**: Users can review the extracted text for accuracy
5. **Analysis**: AI analyzes the resume across multiple dimensions
6. **Results**: Comprehensive feedback is presented with actionable recommendations
7. **Export**: Users can export results for further use

The application provides real-time feedback at each stage, with loading spinners during processing and error boundaries to handle unexpected issues gracefully.

**Section sources**
- [README.md](../../README.md#L1-L652)
- [App.tsx](../../src/App.tsx#L1-L157)

**Referenced Files in This Document**   
- [App.tsx](../../src/App.tsx#L1-L157)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L280)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [README.md](../../README.md#L1-L652)