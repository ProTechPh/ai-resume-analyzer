# Service APIs



## Table of Contents
1. [Introduction](#introduction)
2. [Core Services Overview](#core-services-overview)
3. [AIResumeAnalyzer Service](#airesumeanalyzer-service)
4. [OCRService](#ocrservice)
5. [APIClient](#apiclient)
6. [LazyAIResumeAnalyzer](#lazyairesumeanalyzer)
7. [Type Definitions](#type-definitions)
8. [Integration Examples](#integration-examples)
9. [Performance and Error Handling](#performance-and-error-handling)
10. [Extension Points](#extension-points)

## Introduction
The ai-resume-analyzer application provides a suite of services for processing resumes, performing AI-based analysis, and delivering structured feedback. This document details the core service APIs, including their initialization, method signatures, data flows, error handling, and integration patterns. The system is designed to support both immediate and lazy-loaded processing, with robust fallback mechanisms and comprehensive type safety.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)

## Core Services Overview
The application architecture centers around three primary services:
- **AIResumeAnalyzer**: Handles AI-driven resume evaluation using OpenAI-compatible APIs
- **OCRService**: Processes scanned documents and image-based PDFs using OCR technology
- **APIClient**: Manages HTTP communication with backend services
- **LazyAIResumeAnalyzer**: Provides lazy-loaded access to AI analysis functionality

These services work in concert to extract text from resumes, analyze content quality, and deliver structured feedback to users.


```mermaid
graph TD
A[File Upload] --> B{PDF/Image?}
B --> |PDF| C[OCRService]
B --> |Text| D[AIResumeAnalyzer]
C --> D
D --> E[APIClient]
E --> F[Backend API]
D --> G[Local AI Analysis]
H[LazyAIResumeAnalyzer] --> D
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)

## AIResumeAnalyzer Service

### Initialization and Configuration
The AIResumeAnalyzer class initializes with an OpenAI client configured for browser use. It connects to a function.network API endpoint with a demo key fallback.


```typescript
constructor() {
  this.client = new OpenAI({
    apiKey: import.meta.env.VITE_FXN_API_KEY || 'demo-key',
    baseURL: 'https://api.function.network/v1',
    dangerouslyAllowBrowser: true
  });
}
```


**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L6-L14)

### Analysis Method Signature
The primary method analyzes resume text and returns structured results:


```typescript
async analyzeResume(
  resumeText: string, 
  options: AnalysisOptions
): Promise<AnalysisResults>
```


**Label Structure Requirements**
- **resumeText**: string containing extracted resume content
- **options**: AnalysisOptions object configuring analysis parameters
- **Return type**: Promise<AnalysisResults> with comprehensive feedback

### Prompt Construction
The service constructs two-part prompts for the AI model:

**System Prompt**: Defines the AI's role and output format requirements

```typescript
private buildSystemPrompt(options: AnalysisOptions): string
```


**User Prompt**: Contains the resume text and analysis context

```typescript
private buildUserPrompt(resumeText: string, options: AnalysisOptions): string
```


The system prompt enforces JSON output format and specifies the exact structure expected, including overall scores, category assessments, recommendations, skills analysis, ATS compatibility, and industry insights.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L100-L240)

### OpenAI API Interaction
The service communicates with the AI backend using the following configuration:


```typescript
const response = await this.client.chat.completions.create({
  model: 'meta/llama-3.3-70b-instruct-fp8',
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ],
  response_format: { type: "json_object" },
  temperature: 0.7,
  max_tokens: 4000
});
```


**Key Parameters**
- **Model**: Llama 3.3 70B instruct (quantized)
- **Response Format**: JSON object for structured parsing
- **Temperature**: 0.7 for balanced creativity/consistency
- **Max Tokens**: 4000 to accommodate detailed analysis

### Response Parsing
The service implements robust JSON parsing with multiple fallback strategies:

1. Direct JSON parsing
2. Extraction from markdown code blocks (
```json ... ```
)
3. Regex extraction of JSON objects from text


```mermaid
flowchart TD
A[Raw AI Response] --> B{Valid JSON?}
B --> |Yes| C[Parse Directly]
B --> |No| D{Contains Code Block?}
D --> |Yes| E[Extract from Markdown]
D --> |No| F{Contains JSON Object?}
F --> |Yes| G[Extract with Regex]
F --> |No| H[Return Empty Object]
C --> I[Return Parsed Data]
E --> I
G --> I
H --> I
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L90)

### Error Handling and Fallback
The service includes comprehensive error handling with automatic fallback to mock data:


```typescript
try {
  // AI analysis
} catch (error) {
  console.error('AI Analysis Error:', error);
  return this.getMockAnalysisResults(generateSessionId());
}
```


The fallback mechanism ensures the application remains functional even when the AI service is unavailable, providing realistic sample results for demonstration purposes.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L30-L48)

## OCRService

### OCR Initialization
The OCRService uses a singleton pattern with dynamic imports to manage Tesseract.js dependencies:


```typescript
public static getInstance(): OCRService {
  if (!OCRService.instance) {
    OCRService.instance = new OCRService();
  }
  return OCRService.instance;
}
```


Tesseract.js is dynamically imported to avoid bundling the large library in the initial load.

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L15-L23)

### Image Preprocessing and Text Recognition
The service implements a two-stage PDF processing workflow:

1. **Traditional text extraction** using PDF.js
2. **OCR fallback** for scanned documents


```mermaid
sequenceDiagram
participant Client
participant OCRService
participant PDFJS
participant Tesseract
Client->>OCRService : processPDF(file, options)
OCRService->>PDFJS : extractTextFromPDF()
PDFJS-->>OCRService : text result
OCRService->>OCRService : Check text length
alt Sufficient text
OCRService-->>Client : Return text extraction
else Minimal text
OCRService->>Tesseract : performOCROnPDF()
Tesseract->>PDFJS : Convert pages to images
loop Each page
PDFJS->>Tesseract : Render page to canvas
Tesseract->>Tesseract : recognize image
end
Tesseract-->>OCRService : OCR results
OCRService-->>Client : Return OCR text
end
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L30-L100)

### Language Support
The service supports multiple languages through Tesseract.js:


```typescript
public static getSupportedLanguages(): string[] {
  return [
    'eng', 'chi_sim', 'chi_tra', 'fra', 'deu', 'ita', 'jpn', 'kor', 
    'por', 'rus', 'spa', 'ara', 'hin', 'tha', 'vie'
  ];
}
```


Language selection can be configured through OCROptions when processing images.

### Confidence Scoring
The service calculates confidence scores for OCR results:


```typescript
return {
  text: fullText.trim(),
  confidence: totalConfidence / pageCount,
  pageCount
};
```


Confidence is averaged across all processed pages, providing a measure of OCR reliability.

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L102-L200)

## APIClient

### HTTP Request Wrappers
The APIClient wraps axios with retry logic and error normalization:


```typescript
async uploadResume(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('resume', file);

  return this.retryRequest(() => 
    this.axios.post<UploadResponse>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  );
}
```


**Available Methods**
- **uploadResume**: Upload resume files
- **startAnalysis**: Initiate analysis process
- **getAnalysisStatus**: Check analysis progress
- **getResults**: Retrieve completed analysis
- **exportReport**: Export results in various formats
- **deleteSession**: Clean up session data
- **healthCheck**: Verify API availability

### Authentication Handling
The current implementation does not include explicit authentication headers, relying on the backend's authentication mechanism. The base URL is configurable via environment variables.

### Timeout Configurations
The client configures a 30-second timeout for all requests:


```typescript
timeout: 30000
```


Retry logic includes exponential backoff with 3 attempts and 1-second delays between retries.

### Response Normalization
The service normalizes API errors into a consistent format:


```typescript
interface APIError {
  code: string;
  message: string;
  details?: any;
}
```


HTTP status codes are mapped to descriptive error codes like 'RATE_LIMITED', 'UNAUTHORIZED', and 'SERVER_ERROR'.


```mermaid
flowchart TD
A[HTTP Request] --> B{Success?}
B --> |Yes| C[Return Data]
B --> |No| D{Error Type}
D --> |HTTP Error| E[Map Status to Code]
D --> |Network Error| F[NETWORK_ERROR]
D --> |Request Error| G[REQUEST_ERROR]
E --> H[Return APIError]
F --> H
G --> H
```


**Diagram sources**
- [APIClient.ts](../../src/services/APIClient.ts#L50-L90)

**Section sources**
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)

## LazyAIResumeAnalyzer

### Lazy Loading Implementation
The LazyAIResumeAnalyzer defers loading of AI dependencies until first use:


```typescript
private async getAnalyzer() {
  if (!this.analyzer) {
    const { default: AIResumeAnalyzer } = await import('./AIResumeAnalyzer');
    this.analyzer = new AIResumeAnalyzer();
  }
  return this.analyzer;
}
```


This reduces initial bundle size by approximately 300KB, improving page load performance.

### Synchronous vs Lazy-Loaded Variants
**AIResumeAnalyzer**: Loaded immediately, suitable for applications where AI analysis is guaranteed to be used
**LazyAIResumeAnalyzer**: Loaded on demand, ideal for applications with optional AI features or bandwidth constraints

The lazy variant maintains the same interface as the standard analyzer, ensuring compatibility.

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)

## Type Definitions

### Core Interfaces
The system defines comprehensive TypeScript interfaces in src/types/index.ts:


```typescript
interface AnalysisResults {
  sessionId: string;
  overallScore: number;
  categoryScores: CategoryScores;
  recommendations: Recommendation[];
  skillsAnalysis: SkillsAnalysis;
  atsReport: ATSReport;
  industryInsights: IndustryInsights;
  createdAt: Date;
}
```


**Category Scores**

```typescript
interface CategoryScores {
  content: number;
  formatting: number;
  atsCompatibility: number;
  skills: number;
  experience: number;
}
```


**Recommendations**

```typescript
interface Recommendation {
  id: string;
  category: RecommendationCategory;
  priority: Priority;
  title: string;
  description: string;
  example?: string;
  impact: string;
}
```


### Analysis Options

```typescript
interface AnalysisOptions {
  includeSkillsAnalysis: boolean;
  includeATSCheck: boolean;
  includeIndustryInsights: boolean;
  targetIndustry?: string;
  jobDescription?: string;
  experienceLevel: ExperienceLevel;
}
```


**Section sources**
- [index.ts](../../src/types/index.ts#L1-L345)

## Integration Examples

### AnalysisPage Integration
The AnalysisPage component uses the services in sequence:


```mermaid
sequenceDiagram
participant UI
participant OCRService
participant AIResumeAnalyzer
participant APIClient
UI->>OCRService : processPDF(file)
OCRService-->>UI : extracted text
UI->>AIResumeAnalyzer : analyzeResume(text, options)
AIResumeAnalyzer-->>UI : AnalysisResults
UI->>APIClient : uploadResume(file)
APIClient-->>UI : UploadResponse
```


### FileUpload Integration
The FileUpload component orchestrates the initial processing:


```typescript
const handleFileUpload = async (file: File) => {
  try {
    const ocrService = OCRService.getInstance();
    const result = await ocrService.processPDF(file, { enableOCR: true });
    
    // Use results for preview and analysis
    setExtractedText(result.text);
    setProcessingMethod(result.method);
    
    if (result.confidence !== undefined) {
      setOcrConfidence(result.confidence);
    }
  } catch (error) {
    setError(error instanceof Error ? error.message : 'Processing failed');
  }
};
```


**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L30-L48)
- [OCRService.ts](../../src/services/OCRService.ts#L30-L100)
- [APIClient.ts](../../src/services/APIClient.ts#L100-L150)

## Performance and Error Handling

### Retry Logic
The APIClient implements retry logic for transient failures:


```typescript
private async retryRequest<T>(
  requestFn: () => Promise<AxiosResponse<T>>, 
  attempts = this.retryAttempts
): Promise<T>
```


Retries occur for network errors and 5xx server responses, with exponential backoff.

### Rate Limiting Considerations
The system handles rate limiting through:
- Client-side retry with backoff
- Descriptive error messages for users
- Fallback mechanisms in AI analysis
- Progressive loading indicators

### Streaming Response Support
While not currently implemented, the architecture supports streaming responses through:
- Observable patterns in service methods
- Chunked processing in OCRService
- Incremental updates in AnalysisState

**Section sources**
- [APIClient.ts](../../src/services/APIClient.ts#L92-L120)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L30-L48)

## Extension Points

### Adding New AI Models
The AIResumeAnalyzer can be extended to support additional models by:
1. Modifying the model parameter in chat.completions.create()
2. Adjusting system prompts for model-specific formatting
3. Implementing model-specific response parsing

### OCR Backend Alternatives
The OCRService architecture supports alternative backends through:
- Abstracting the performOCROnImage method
- Creating adapter classes for different OCR engines
- Maintaining consistent ProcessingResult interface

### API Client Extensions
The APIClient can be extended to support:
- Additional authentication methods
- WebSocket connections for real-time updates
- Caching mechanisms for repeated requests
- Request batching for improved efficiency

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [OCRService.ts](../../src/services/OCRService.ts)
- [APIClient.ts](../../src/services/APIClient.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [index.ts](../../src/types/index.ts)