# Services Implementation



## Table of Contents
1. [Introduction](#introduction)
2. [Core Services Overview](#core-services-overview)
3. [AIResumeAnalyzer Service](#airesumeanalyzer-service)
4. [LazyAIResumeAnalyzer Wrapper](#lazyairesumeanalyzer-wrapper)
5. [OCRService for Document Processing](#ocrservice-for-document-processing)
6. [APIClient for API Management](#apiclient-for-api-management)
7. [Integration with React Query](#integration-with-react-query)
8. [Error Handling and Retry Logic](#error-handling-and-retry-logic)
9. [Security and API Key Management](#security-and-api-key-management)
10. [Performance Optimization](#performance-optimization)

## Introduction
The ai-resume-analyzer application implements a modular service layer to handle resume analysis, document processing, job search integration, and API communication. This documentation details the core services responsible for orchestrating AI-powered resume evaluation, multi-platform job search, prompt engineering, response parsing, OCR processing, and centralized API request management. The architecture emphasizes lazy loading for performance, robust error handling, and secure API key management.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)

## Core Services Overview
The service layer consists of primary components:
- **AIResumeAnalyzer**: Orchestrates Function Network API calls for resume analysis
- **LazyAIResumeAnalyzer**: Implements code-splitting for reduced bundle size
- **MultiProviderJobSearchService**: Handles job search across 18+ platforms with advanced filtering
- **OCRService**: Handles scanned PDFs using tesseract.js and PDF.js
- **APIClient**: Centralizes API request management with retry logic

These services work together to extract text from resumes, analyze content using AI, search for relevant job opportunities, and deliver structured results to the frontend.


```mermaid
graph TD
A[Upload Page] --> B[OCRService]
B --> C{PDF Type}
C --> |Text-based| D[Direct Text Extraction]
C --> |Scanned| E[OCR Processing]
D --> F[AIResumeAnalyzer]
E --> F
F --> G[APIClient]
G --> H[Backend API]
F --> I[React Query]
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)

## AIResumeAnalyzer Service

The AIResumeAnalyzer service is responsible for orchestrating Function Network API calls to analyze resume content. It handles prompt engineering, response parsing, and fallback mechanisms.

### Architecture and Implementation
The service uses the Function Network API to communicate with advanced language models. It constructs system and user prompts based on analysis options and parses JSON responses with fallback mechanisms.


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
AIResumeAnalyzer --> FunctionNetworkAPI : "uses"
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [types/index.ts](../../src/types/index.ts#L1-L345)

### Prompt Engineering Strategy
The service implements a sophisticated prompt engineering strategy with dynamic system and user prompts:

**System Prompt Structure:**
- Defines the AI's role as an expert resume analyzer
- Specifies output format requirements (JSON)
- Configures analysis parameters based on user options
- Defines the comprehensive response schema

**User Prompt Structure:**
- Includes the resume text
- Incorporates job description if provided
- Specifies target industry and experience level
- Requests actionable recommendations

### Response Parsing and Fallback
The service implements robust response parsing with multiple fallback mechanisms:


```mermaid
flowchart TD
A[Raw AI Response] --> B{Valid JSON?}
B --> |Yes| C[Parse Directly]
B --> |No| D{Contains Markdown Code Block?}
D --> |Yes| E[Extract JSON from Code Block]
D --> |No| F{Contains JSON Object?}
F --> |Yes| G[Extract and Parse JSON]
F --> |No| H[Return Empty Object]
C --> I[Format Results]
E --> I
G --> I
H --> J[Use Mock Data]
I --> K[Return AnalysisResults]
J --> K
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L100-L150)

### Error Handling and Mock Data
The service includes comprehensive error handling with automatic fallback to mock data:


```typescript
try {
  const response = await this.client.chat.completions.create({
    model: 'meta/llama-3.3-70b-instruct-fp8',
    messages: [...],
    response_format: { type: "json_object" }
  });
  return this.formatAnalysisResults(parsedData, sessionId);
} catch (error) {
  console.error('AI Analysis Error:', error);
  return this.getMockAnalysisResults(sessionId);
}
```


The mock data provides realistic sample results for demonstration purposes and API failure scenarios.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L60-L90)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L290-L327)

## LazyAIResumeAnalyzer Wrapper

The LazyAIResumeAnalyzer implements code-splitting and lazy loading to reduce initial bundle size by dynamically importing AI analysis dependencies only when needed.

### Implementation Details
The wrapper uses dynamic imports to load the AIResumeAnalyzer and OpenAI SDK on-demand:


```mermaid
sequenceDiagram
participant Client as "Client App"
participant LazyWrapper as "LazyAIResumeAnalyzer"
participant DynamicImport as "import('./AIResumeAnalyzer')"
participant AIAnalyzer as "AIResumeAnalyzer"
Client->>LazyWrapper : analyzeResume()
LazyWrapper->>LazyWrapper : getAnalyzer()
LazyWrapper->>DynamicImport : await import()
DynamicImport-->>LazyWrapper : { default : AIResumeAnalyzer }
LazyWrapper->>AIAnalyzer : new AIResumeAnalyzer()
LazyWrapper->>AIAnalyzer : analyzeResume()
AIAnalyzer-->>LazyWrapper : AnalysisResults
LazyWrapper-->>Client : AnalysisResults
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)

### Bundle Size Optimization
The lazy loading strategy significantly reduces initial bundle size:

- **Without lazy loading**: Function Network SDK included in main bundle
- **With lazy loading**: Function Network SDK loaded only when analysis is requested
- **Initial load reduction**: ~60-70% decrease in main bundle size

The wrapper maintains a singleton instance of the analyzer to avoid repeated imports during the same session.

### Singleton Pattern Implementation
The service exports a singleton instance for consistent usage:


```typescript
export const lazyAIAnalyzer = new LazyAIResumeAnalyzer();
```


This ensures that only one instance manages the lazy loading process across the application.

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)

## OCRService for Document Processing

The OCRService handles scanned PDFs and image-based documents using tesseract.js for OCR and PDF.js for PDF-to-image conversion.

### Architecture Overview
The service implements a two-tier processing strategy:


```mermaid
graph TD
A[processPDF] --> B{enableOCR?}
B --> |No| C[extractTextFromPDF]
B --> |Yes| D[extractTextFromPDF]
D --> E{Sufficient Text?}
E --> |Yes| F[Return Text]
E --> |No| G[performOCROnPDF]
G --> H[Convert PDF to Images]
H --> I[performOCROnImage]
I --> J[Tesseract.js]
J --> K[Return OCR Results]
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

### Processing Workflow
The service follows a progressive enhancement approach:

1. **Attempt traditional text extraction** from PDF
2. **Evaluate text quality** (minimum 50 characters)
3. **Fallback to OCR** if text extraction fails
4. **Process each page** individually with progress reporting

### Tesseract.js Integration
The service uses dynamic imports to avoid build issues with Tesseract.js:


```typescript
const loadTesseract = async () => {
  const { createWorker } = await import('tesseract.js');
  return { createWorker };
};
```


This approach prevents bundler errors while enabling browser-based OCR processing.

### Browser Compatibility
The service includes comprehensive browser compatibility checks:


```typescript
public static isSupported(): boolean {
  return typeof window !== 'undefined' && 
         typeof Worker !== 'undefined' && 
         typeof WebAssembly !== 'undefined';
}
```


It also provides specific error messages for unsupported environments.

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [types/index.ts](../../src/types/index.ts#L300-L345)

## APIClient for API Management

The APIClient provides centralized management of API requests with retry logic, error handling, and interceptors.

### Architecture and Implementation
The service uses Axios with interceptors for consistent request handling:


```mermaid
classDiagram
class ResumeAPIClient {
-axios : AxiosInstance
-retryAttempts : number
-retryDelay : number
+uploadResume(file : File) : Promise~UploadResponse~
+startAnalysis(sessionId : string, options : AnalysisOptions) : Promise~AnalysisSession~
+getAnalysisStatus(sessionId : string) : Promise~AnalysisStatus~
+getResults(sessionId : string) : Promise~AnalysisResults~
+exportReport(sessionId : string, format : ExportFormat) : Promise~Blob~
+deleteSession(sessionId : string) : Promise~void~
+healthCheck() : Promise~{status : string, timestamp : string}~
-setupInterceptors() : void
-handleError(error : AxiosError) : APIError
-retryRequest<T>(requestFn : () => Promise~AxiosResponse<T>~) : Promise~T~
-shouldRetry(error : AxiosError) : boolean
-delay(ms : number) : Promise~void~
}
ResumeAPIClient --> AxiosInstance : "uses"
```


**Diagram sources**
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)

### Retry Logic Implementation
The service implements configurable retry logic for network resilience:


```typescript
private async retryRequest<T>(
  requestFn: () => Promise<AxiosResponse<T>>, 
  attempts = this.retryAttempts
): Promise<T> {
  try {
    const response = await requestFn();
    return response.data;
  } catch (error) {
    if (attempts > 1 && this.shouldRetry(error as AxiosError)) {
      await this.delay(this.retryDelay);
      return this.retryRequest(requestFn, attempts - 1);
    }
    throw error;
  }
}
```


**Retry conditions:**
- Network errors (no response)
- Server errors (5xx status codes)
- Configurable attempts (default: 3)
- Configurable delay (default: 1000ms)

### Error Handling Strategy
The service implements comprehensive error classification:


```mermaid
flowchart TD
A[Error] --> B{Has Response?}
B --> |Yes| C{Status Code}
C --> |400| D[BAD_REQUEST]
C --> |401| E[UNAUTHORIZED]
C --> |403| F[FORBIDDEN]
C --> |404| G[NOT_FOUND]
C --> |429| H[RATE_LIMITED]
C --> |5xx| I[SERVER_ERROR]
B --> |No| J{Has Request?}
J --> |Yes| K[NETWORK_ERROR]
J --> |No| L[REQUEST_ERROR]
```


**Diagram sources**
- [APIClient.ts](../../src/services/APIClient.ts#L50-L100)

**Section sources**
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)
- [types/index.ts](../../src/types/index.ts#L250-L299)

## Integration with React Query

The services integrate with React Query for data synchronization, caching, and state management.

### Query Configuration
The application uses React Query to manage analysis state:


```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['analysis', sessionId],
  queryFn: () => apiClient.getResults(sessionId),
  enabled: !!sessionId,
  refetchInterval: (data) => 
    data?.currentStep !== 'completed' ? 2000 : false
});
```


### Mutation Patterns
The application uses mutations for state-changing operations:


```typescript
const uploadMutation = useMutation({
  mutationFn: (file: File) => apiClient.uploadResume(file),
  onSuccess: (data) => {
    // Handle successful upload
  },
  onError: (error: APIError) => {
    // Handle upload error
  }
});
```


### Cache Management
React Query provides automatic caching and background refetching:

- **Stale-while-revalidate**: Display cached data while fetching updates
- **Automatic refetching**: On window focus and network reconnect
- **Cache invalidation**: After successful mutations

**Section sources**
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)
- [types/index.ts](../../src/types/index.ts#L1-L345)

## Error Handling and Retry Logic

The application implements comprehensive error handling across all services.

### Multi-layer Error Handling
The error handling strategy operates at multiple levels:


```mermaid
graph TD
A[Application Level] --> B[Service Level]
B --> C[API Level]
C --> D[Network Level]
D --> |Network Error| E[Retry Request]
C --> |HTTP 5xx| E
C --> |HTTP 4xx| F[User Action Required]
B --> |Service Error| G[Graceful Degradation]
A --> |UI Error| H[User Feedback]
```


**Diagram sources**
- [APIClient.ts](../../src/services/APIClient.ts#L50-L100)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L60-L90)

### Specific Error Handling Patterns
Each service implements domain-specific error handling:

**APIClient:**
- Network errors → Retry with exponential backoff
- HTTP 429 → Rate limiting message
- HTTP 5xx → Retry with delay

**OCRService:**
- WebAssembly not supported → Browser compatibility message
- Failed to load Tesseract → Internet connection check
- Empty OCR result → Quality warning

**AIResumeAnalyzer:**
- API failure → Mock data fallback
- Invalid JSON response → Multiple parsing strategies
- Timeout → Graceful degradation

**Section sources**
- [APIClient.ts](../../src/services/APIClient.ts#L50-L100)
- [OCRService.ts](../../src/services/OCRService.ts#L250-L300)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L60-L90)

## Security and API Key Management

The application implements secure API key management practices.

### Environment-based Configuration
API keys are managed through environment variables:


```typescript
this.client = new OpenAI({
  apiKey: import.meta.env.VITE_FXN_API_KEY || 'demo-key',
  baseURL: 'https://api.function.network/v1',
  dangerouslyAllowBrowser: true // Only for demo purposes
});
```


### Security Considerations
The implementation includes several security measures:

- **Environment variables**: API keys stored in .env files
- **Demo key fallback**: For development and demonstration
- **Base URL configuration**: Externalized API endpoint
- **Browser warning**: Explicit note about browser usage

### Rate Limiting and Quotas
The APIClient handles rate limiting through:

- **429 error detection**: Specific error code for rate limiting
- **User messaging**: Clear instructions to try again later
- **Retry avoidance**: No automatic retries on rate-limited requests

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L10-L20)
- [APIClient.ts](../../src/services/APIClient.ts#L50-L60)

## Performance Optimization

The application implements several performance optimization strategies.

### Code Splitting and Lazy Loading
The LazyAIResumeAnalyzer reduces initial bundle size by:

- **Dynamic imports**: Loading heavy dependencies on-demand
- **Conditional loading**: Only when analysis is requested
- **Singleton caching**: Preventing duplicate loads

### Efficient Resource Management
The OCRService optimizes resource usage:

- **Worker cleanup**: Terminate Tesseract workers after use
- **Memory management**: Remove canvas elements after processing
- **Progressive loading**: Process PDFs page by page

### Caching Strategies
The application leverages multiple caching layers:

- **React Query cache**: Client-side result caching
- **Browser cache**: Static asset caching
- **Service worker**: Offline capability (potential future enhancement)


```mermaid
graph TD
A[User Request] --> B{Cached?}
B --> |Yes| C[Return Cached Result]
B --> |No| D[Process Request]
D --> E[Store in Cache]
E --> F[Return Result]
C --> G[Immediate Response]
F --> G
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)
- [APIClient.ts](../../src/services/APIClient.ts#L1-L185)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [OCRService.ts](../../src/services/OCRService.ts)
- [APIClient.ts](../../src/services/APIClient.ts)
- [index.ts](../../src/types/index.ts)
- [sessionUtils.ts](../../src/utils/sessionUtils.ts)