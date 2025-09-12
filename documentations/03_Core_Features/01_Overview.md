# Core Features



## Table of Contents
1. [User Workflow Overview](#user-workflow-overview)
2. [Resume Upload and Format Support](#resume-upload-and-format-support)
3. [File Validation and Preview](#file-validation-and-preview)
4. [AI-Powered Analysis Pipeline](#ai-powered-analysis-pipeline)
5. [Job Search and Matching](#job-search-and-matching)
6. [Results Presentation and Visualization](#results-presentation-and-visualization)
7. [Export Functionality](#export-functionality)
8. [Error Handling and Accessibility](#error-handling-and-accessibility)

## User Workflow Overview

The ai-resume-analyzer application provides a comprehensive user journey from resume upload to actionable insights and job matching. The workflow consists of five main stages: upload, analysis, job search, results presentation, and export. Users begin on the UploadPage where they can drag and drop or browse to select their resume file. After successful upload and validation, users proceed to the analysis phase where the AI engine processes the document. The system then searches across 18+ job platforms simultaneously, applying 25+ filtering criteria to find the most relevant opportunities. The ResultsPage presents both detailed analysis insights and exactly 5 curated job matches, culminating in export options for sharing or further use.

The application uses React Router for navigation between pages, with the primary flow being: UploadPage → AnalysisPage → ResultsPage. State management is handled through the AnalysisContext, which maintains the current analysis session, file data, progress status, and results. This centralized state approach ensures data consistency throughout the user journey and enables features like session persistence.

**Section sources**
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L166)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L1-L55)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L273)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

## Resume Upload and Format Support

### Multi-Format File Processing Pipeline

The application supports three resume formats: PDF, DOCX, and TXT, with a maximum file size of 10MB. The FileUpload component implements a drag-and-drop interface using react-dropzone, providing visual feedback during file selection. When a user uploads a file, the system validates both the file type and size against predefined constraints before processing.


```mermaid
flowchart TD
Start([User Uploads File]) --> ValidateType["Validate File Type"]
ValidateType --> TypeValid{"Valid Type?"}
TypeValid --> |No| ShowError["Display Error Message"]
TypeValid --> |Yes| ValidateSize["Validate File Size"]
ValidateSize --> SizeValid{"Within Limit?"}
SizeValid --> |No| ShowError
SizeValid --> |Yes| ProcessFile["Process File Based on Format"]
ProcessFile --> PDF{PDF File?}
ProcessFile --> DOCX{DOCX File?}
ProcessFile --> TXT{TXT File?}
PDF --> |Yes| ExtractPDF["Use react-pdf to Extract Text"]
DOCX --> |Yes| ExtractDOCX["Use mammoth.js to Extract Text"]
TXT --> |Yes| ReadText["Read Text Content"]
ExtractPDF --> StoreText["Store Extracted Text"]
ExtractDOCX --> StoreText
ReadText --> StoreText
StoreText --> UpdateState["Update AnalysisContext State"]
UpdateState --> ShowPreview["Display FilePreview Component"]
ShowError --> End([Error State])
ShowPreview --> End
```


**Diagram sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L218)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)

**Section sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L218)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)

### Format-Specific Processing

Each file format is handled by specialized processing utilities. PDF files are processed using react-pdf, which extracts text content while preserving document structure. DOCX files utilize mammoth.js to convert Word documents to HTML and extract clean text. Plain text files are read directly. The FileProcessor utility orchestrates this format-specific processing, determining the appropriate method based on file extension and MIME type.

The processing pipeline includes error handling for corrupted files, password-protected documents, and encoding issues. For scanned PDFs without selectable text, the system can optionally trigger OCR processing through the OCRService, though this requires additional configuration and API keys. The extracted text is then stored in the AnalysisContext state, making it available for subsequent analysis stages.

## File Validation and Preview

### Interactive File Preview System

After successful file upload and text extraction, the application transitions to the FilePreview component, which provides users with confirmation and additional analysis settings. This preview stage serves as a quality control checkpoint, allowing users to verify that the text extraction was accurate before proceeding with AI analysis.


```mermaid
sequenceDiagram
participant User
participant FileUpload
participant AnalysisContext
participant FilePreview
User->>FileUpload : Uploads resume file
FileUpload->>FileUpload : Validates file type and size
FileUpload->>FileProcessor : Processes file based on format
FileProcessor-->>FileUpload : Returns extracted text
FileUpload->>AnalysisContext : Updates state with file and text
AnalysisContext-->>UploadPage : Notifies state change
UploadPage->>FilePreview : Renders preview with extracted data
FilePreview->>User : Displays file information and action options
User->>FilePreview : Confirms or rejects file
alt User confirms
FilePreview->>UploadPage : Triggers startAnalysis
UploadPage->>AnalysisContext : Initiates analysis process
else User rejects
FilePreview->>UploadPage : Triggers resetAnalysis
UploadPage->>FileUpload : Allows new file upload
end
```


**Diagram sources**
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L1-L149)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L166)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L1-L149)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L166)

### Validation and User Feedback

The FileUpload component provides comprehensive validation feedback through visual indicators and status messages. Different states are represented with appropriate icons and colors: green for success, red for errors, blue for information, and animated spinners for processing. The component displays detailed rejection reasons, such as "Invalid file type" or "File size exceeds limit," helping users understand and correct issues.

Additional validation occurs at the preview stage, where the system checks that extracted text is not empty or consists only of whitespace. This prevents users from proceeding with documents that failed text extraction, such as image-only PDFs without OCR processing. The preview also displays file metadata including name, size, type, word count, and character count, giving users confidence in the upload process.

## AI-Powered Analysis Pipeline

### Analysis Progress Tracking

The AI analysis process is managed through the AnalysisPage, which displays real-time progress updates via the AnalysisProgress component. The analysis workflow is divided into sequential stages: parsing resume structure, analyzing content quality, checking ATS compatibility, and generating recommendations. Each stage is represented in the progress indicator, providing users with transparency into the processing pipeline.


```mermaid
stateDiagram-v2
[*] --> Upload
Upload --> Parsing : File uploaded
Parsing --> ContentAnalysis : Structure parsed
ContentAnalysis --> ATSCompatibility : Content analyzed
ATSCompatibility --> Recommendations : ATS check complete
Recommendations --> Completed : Recommendations generated
Completed --> [*]
state Parsing {
[*] --> ExtractText
ExtractText --> ParseStructure
ParseStructure --> ValidateContent
}
state ContentAnalysis {
[*] --> EvaluateWriting
EvaluateWriting --> AssessClarity
AssessClarity --> ScoreImpact
}
state ATSCompatibility {
[*] --> CheckFormatting
CheckFormatting --> ValidateKeywords
ValidateKeywords --> TestParsing
}
state Recommendations {
[*] --> PrioritizeIssues
PrioritizeIssues --> GenerateSuggestions
GenerateSuggestions --> CategorizeFeedback
}
```


**Diagram sources**
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L1-L55)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)

**Section sources**
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L1-L55)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)

### AI Analysis Categories

The AIResumeAnalyzer service conducts comprehensive evaluation across five key categories:

1. **Content Quality**: Assesses writing quality, clarity, impact, and use of action verbs and quantifiable achievements
2. **Formatting & Structure**: Evaluates visual presentation, organization, consistency, and readability
3. **ATS Compatibility**: Tests compatibility with Applicant Tracking Systems, including keyword optimization and parsing resilience
4. **Skills Assessment**: Identifies technical and soft skills, gaps in relevant competencies, and alignment with industry standards
5. **Experience Relevance**: Analyzes work history, achievement descriptions, and career progression

The analysis engine uses the Openrouter API to perform natural language processing and pattern recognition on the extracted resume text. It compares the content against industry benchmarks and best practices, generating scores from 0-100 for each category. The system also considers optional parameters like experience level, target industry, and job description to provide more tailored feedback.

## Job Search and Matching

### Multi-Platform Search Architecture

The job search system searches simultaneously across 18+ premium job platforms including LinkedIn, Glassdoor, Indeed, and 15+ other sources. This comprehensive approach ensures users see the best opportunities from multiple sources in one place, eliminating the need to visit individual job sites.

### Advanced Filtering System

The application applies 25+ filtering criteria to ensure highly relevant job matches:

- **Job Type**: Full-time, part-time, contract, internship
- **Company Size**: Startup, SMB, enterprise
- **Tech Stack**: Programming languages, frameworks, tools
- **Salary Range**: Compensation expectations
- **Location**: Remote, hybrid, on-site preferences
- **Experience Level**: Entry, mid-level, senior, executive
- **Industry**: Technology sector specializations

### Smart Job Matching Algorithm

The AI-powered matching system analyzes job descriptions and compares them to the user's resume content, generating compatibility scores based on:

1. **Skill Alignment**: Direct matching of technical and soft skills
2. **Experience Relevance**: Career progression and role compatibility
3. **Industry Fit**: Sector-specific experience and knowledge
4. **Compensation Matching**: Salary expectations vs. job offerings
5. **Cultural Fit**: Company values and work environment preferences

### Curated Results Philosophy

Instead of overwhelming users with hundreds of listings, the system delivers exactly 5 curated job recommendations. This approach prioritizes quality over quantity, ensuring each recommendation meets high relevance standards and saves users time in their job search process.

```mermaid
flowchart TD
    A[Resume Analysis Complete] --> B[Extract Skills & Experience]
    B --> C[Search 18+ Job Platforms]
    C --> D[Apply 25+ Filtering Criteria]
    D --> E[AI Compatibility Scoring]
    E --> F[Rank All Results]
    F --> G[Select Top 5 Matches]
    G --> H[Present Curated Jobs]
    
    subgraph "Job Platforms"
        I[LinkedIn]
        J[Glassdoor]
        K[Indeed]
        L[15+ Other Sites]
    end
    
    C --> I
    C --> J
    C --> K
    C --> L
```

**Diagram sources**
- [MultiProviderJobSearchService.ts](../../src/services/MultiProviderJobSearchService.ts)
- [JobSearchFilters.tsx](../../src/components/jobs/JobSearchFilters.tsx)

**Section sources**
- [MultiProviderJobSearchService.ts](../../src/services/MultiProviderJobSearchService.ts)
- [JobSearchFilters.tsx](../../src/components/jobs/JobSearchFilters.tsx)

## Results Presentation and Visualization

### ScoreCard Component Architecture

The ScoreCard component provides a comprehensive overview of the analysis results, displaying both the overall score and category-specific breakdowns. The component uses a radial progress visualization for the overall score and horizontal bars for category scores, making performance metrics immediately understandable.


```mermaid
classDiagram
class ScoreCard {
+overallScore : number
+categoryScores : CategoryScores
+showDetails : boolean
+onViewDetailedReport() : void
+onExportResults() : void
-getScoreColor(score : number) : string
-formatScore(score : number) : string
-renderCategoryBar(category : string, score : number) : JSX.Element
}
class CategoryScores {
+content : number
+formatting : number
+ats : number
+skills : number
+experience : number
}
class ResultsPage {
-state : AnalysisState
-navigate : Function
+handleViewDetailedReport() : void
+handleExportResults(format : string) : void
}
ResultsPage --> ScoreCard : "uses"
ResultsPage --> RecommendationsList : "uses"
ScoreCard --> CategoryScores : "contains"
```


**Diagram sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L273)

**Section sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L273)

### RecommendationsList Component

The RecommendationsList component organizes feedback into priority tiers (high, medium, low) and presents actionable suggestions. High-priority recommendations are displayed prominently, as they address critical issues that significantly impact resume effectiveness. Each recommendation includes specific guidance on what to change and why, often with examples of improved phrasing.

The component filters and sorts recommendations based on priority and relevance, allowing the ResultsPage to display high-priority items first, followed by a limited number of medium-priority suggestions. This approach prevents overwhelming users with too much feedback at once while ensuring the most important improvements are addressed first.

## Export Functionality

### Multi-Format Export System

The application provides robust export capabilities through the exportUtils module, allowing users to save their analysis results in multiple formats. The primary export option is PDF, which generates a professional-looking report containing scores, recommendations, and insights. Additional formats include JSON for programmatic use and plain text for simple sharing.


```mermaid
flowchart TD
Start([User Clicks Export]) --> SelectFormat["User Selects Export Format"]
SelectFormat --> PDF{PDF Selected?}
SelectFormat --> JSON{JSON Selected?}
SelectFormat --> TXT{TXT Selected?}
PDF --> GeneratePDF["Generate PDF Report"]
GeneratePDF --> ApplyTemplate["Apply Professional Template"]
ApplyTemplate --> AddWatermark["Add Watermark if Configured"]
AddWatermark --> SaveFile["Save File to User's Device"]
JSON --> ExtractData["Extract Analysis Results"]
ExtractData --> Stringify["Convert to JSON String"]
Stringify --> SaveFile
TXT --> FormatText["Format as Readable Text"]
FormatText --> IncludeSections["Include Selected Sections"]
IncludeSections --> SaveFile
SaveFile --> End([Export Complete])
```


**Diagram sources**
- [exportUtils.ts](../../src/utils/exportUtils.ts)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L273)

**Section sources**
- [exportUtils.ts](../../src/utils/exportUtils.ts)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L273)

### Export Configuration Options

The export function supports several configuration options to customize the output:
- **Format selection**: PDF, JSON, or TXT
- **Content inclusion**: Toggle visibility of recommendations, skills analysis, ATS report, and industry insights
- **Watermarking**: Option to add a watermark to PDF exports
- **Branding**: Configuration for application name and logo in reports

These options are passed to the exportAnalysisResults function, which processes the data accordingly before generating the final file. The system uses toast notifications to inform users of export status, showing a loading message during processing and a success or error notification upon completion.

## Error Handling and Accessibility

### Comprehensive Error Management

The application implements a multi-layered error handling strategy to ensure reliability and user confidence. At the component level, ErrorBoundary wrappers protect against runtime exceptions. For file processing, specific error states are captured and displayed in the FileUpload component, with clear guidance on resolution steps.

API-related errors, such as AI service timeouts or authentication failures, are handled by the AIResumeAnalyzer service, which implements retry logic with exponential backoff. The AnalysisContext maintains error state, which is propagated to UI components for display. Network issues trigger appropriate feedback, and the system preserves user data to allow retry without re-uploading files.


```mermaid
flowchart TD
A[Error Occurs] --> B{Error Type?}
B --> C[File Processing Error]
B --> D[API Request Error]
B --> E[Validation Error]
B --> F[Network Error]
C --> G[Display in FileUpload Component]
G --> H[Show Specific Error Message]
H --> I[Preserve Upload State]
D --> J[Retry with Backoff]
J --> K{Retry Successful?}
K --> |Yes| L[Continue Processing]
K --> |No| M[Show Final Error]
M --> N[Provide Support Options]
E --> O[Highlight Invalid Field]
O --> P[Show Validation Message]
P --> Q[Prevent Form Submission]
F --> R[Check Connection]
R --> S{Connected?}
S --> |No| T[Show Offline Message]
S --> |Yes| U[Retry Request]
I --> Z[User Resolution]
N --> Z
Q --> Z
T --> Z
U --> Z
```


**Diagram sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L218)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L218)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

### Accessibility Considerations

The UI components follow accessibility best practices to ensure usability for all users:
- **Keyboard navigation**: All interactive elements are accessible via keyboard
- **Screen reader support**: ARIA labels and roles are used appropriately
- **Color contrast**: Sufficient contrast ratios for text and interactive elements
- **Focus management**: Clear visual indicators for focused elements
- **Semantic HTML**: Proper use of heading hierarchy and landmark roles

The FileUpload component includes text alternatives for icons, and the progress indicators provide both visual and textual status updates. Form controls have associated labels, and error messages are programmatically linked to the relevant fields. These accessibility features ensure that users with various assistive technologies can successfully navigate and use the application.

**Referenced Files in This Document**   
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L166)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx#L1-L55)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L1-L273)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L218)
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L1-L149)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [exportUtils.ts](../../src/utils/exportUtils.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)