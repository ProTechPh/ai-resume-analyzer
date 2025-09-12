# Design Patterns



## Table of Contents
1. [Lazy Loading Pattern](#lazy-loading-pattern)
2. [Service Abstraction Pattern](#service-abstraction-pattern)
3. [Singleton-like Instantiation](#singleton-like-instantiation)
4. [Error Boundary Pattern](#error-boundary-pattern)
5. [Utility Module Pattern](#utility-module-pattern)
6. [Pattern Application Guidance](#pattern-application-guidance)

## Lazy Loading Pattern

The ai-resume-analyzer implements lazy loading through dynamic imports to reduce initial bundle size and improve performance. This pattern is particularly important for heavy modules like AI analysis and file processing that are not needed immediately upon application startup.

The `LazyAIResumeAnalyzer` class uses React's dynamic import syntax to load the AI analysis module only when needed. This approach ensures that the Function Network SDK and related dependencies are not included in the initial bundle, significantly reducing load time.


```mermaid
classDiagram
class LazyAIResumeAnalyzer {
-analyzer : any
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-getAnalyzer() : Promise~any~
}
class LazyFileProcessor {
-fileProcessor : any
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : Promise~{isValid : boolean, error? : string}~
-getFileProcessor() : Promise~any~
}
class AIResumeAnalyzer {
-client : FunctionNetworkAPI
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-buildSystemPrompt(options : AnalysisOptions) : string
-buildUserPrompt(resumeText : string, options : AnalysisOptions) : string
}
class FileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : {isValid : boolean, error? : string}
-extractFromPDF(file : File) : Promise~string~
-extractFromDOCX(file : File) : Promise~string~
-extractFromTXT(file : File) : Promise~string~
}
LazyAIResumeAnalyzer --> AIResumeAnalyzer : "dynamically loads"
LazyFileProcessor --> FileProcessor : "dynamically loads"
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L0-L38)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L0-L273)

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L0-L38)

### Implementation Example


```typescript
// src/services/LazyAIResumeAnalyzer.ts
export class LazyAIResumeAnalyzer {
  private analyzer: any = null;

  private async getAnalyzer() {
    if (!this.analyzer) {
      const { default: AIResumeAnalyzer } = await import('./AIResumeAnalyzer');
      this.analyzer = new AIResumeAnalyzer();
    }
    return this.analyzer;
  }

  async analyzeResume(
    resumeText: string,
    options: AnalysisOptions
  ): Promise<AnalysisResults> {
    const analyzer = await this.getAnalyzer();
    return analyzer.analyzeResume(resumeText, options);
  }
}

export const lazyAIAnalyzer = new LazyAIResumeAnalyzer();
```


This implementation demonstrates how the lazy loading pattern defers the loading of heavy dependencies until they are actually needed, improving initial load performance.

## Service Abstraction Pattern

The service abstraction pattern is used to encapsulate external API and file processing logic behind clean, consistent interfaces. This pattern provides several benefits including easier testing, improved maintainability, and the ability to swap implementations without affecting dependent code.

The `AIResumeAnalyzer` service abstracts the complexity of interacting with the Function Network API, handling authentication, request formatting, response parsing, and error recovery. Similarly, the `FileProcessor` class abstracts the details of processing different file formats (PDF, DOCX, TXT) behind a unified interface.


```mermaid
classDiagram
class AIResumeAnalyzer {
-client : FunctionNetworkAPI
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-buildSystemPrompt(options : AnalysisOptions) : string
-buildUserPrompt(resumeText : string, options : AnalysisOptions) : string
-parseAIResponse(content : string) : any
-formatAnalysisResults(data : any, sessionId : string) : AnalysisResults
}
class FileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : {isValid : boolean, error? : string}
-extractFromPDF(file : File) : Promise~string~
-extractFromDOCX(file : File) : Promise~string~
-extractFromTXT(file : File) : Promise~string~
-cleanExtractedText(text : string) : string
-generateMetadata(file : File) : ResumeMetadata
}
class APIClient {
-client : FunctionNetworkAPI
+request(endpoint : string, data : any) : Promise~any~
+getHeaders() : Record~string, string~
}
class OCRService {
+extractTextFromImage(image : File) : Promise~string~
+isImageBasedPDF(file : File) : Promise~boolean~
}
AIResumeAnalyzer --> APIClient : "uses"
FileProcessor --> OCRService : "uses for scanned PDFs"
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L0-L273)
- [APIClient.ts](../../src/services/APIClient.ts)
- [OCRService.ts](../../src/services/OCRService.ts)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L0-L273)

### Implementation Example


```typescript
// src/services/AIResumeAnalyzer.ts
class AIResumeAnalyzer {
  private client: FunctionNetworkAPI;

  constructor() {
    this.client = new OpenAI({
      apiKey: import.meta.env.VITE_FXN_API_KEY || 'demo-key',
      baseURL: 'https://api.function.network/v1',
      dangerouslyAllowBrowser: true
    });
  }

  async analyzeResume(
    resumeText: string, 
    options: AnalysisOptions
  ): Promise<AnalysisResults> {
    try {
      const systemPrompt = this.buildSystemPrompt(options);
      const userPrompt = this.buildUserPrompt(resumeText, options);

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

      const analysisData = this.parseAIResponse(response.choices[0].message.content || '{}');
      
      return this.formatAnalysisResults(analysisData, generateSessionId());
    } catch (error) {
      console.error('AI Analysis Error:', error);
      return this.getMockAnalysisResults(generateSessionId());
    }
  }
}
```


This implementation shows how the service abstraction pattern encapsulates complex API interactions, providing a clean interface for other components to use.

## Singleton-like Instantiation

The application uses singleton-like instantiation for service instances to ensure consistent behavior and avoid unnecessary resource consumption. This pattern is implemented by exporting instantiated objects rather than classes, ensuring that all components use the same instance.

The `lazyAIAnalyzer` and `lazyFileProcessor` instances are created once and reused throughout the application. This approach provides several benefits:

- **Consistent state**: All components interact with the same service instance
- **Resource efficiency**: Heavy dependencies are loaded only once
- **Performance**: Avoids repeated initialization costs
- **Predictable behavior**: Ensures consistent configuration across the application


```mermaid
classDiagram
class LazyAIResumeAnalyzer {
-analyzer : any
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-getAnalyzer() : Promise~any~
}
class LazyFileProcessor {
-fileProcessor : any
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : Promise~{isValid : boolean, error? : string}~
-getFileProcessor() : Promise~any~
}
class AnalysisContext {
-state : AnalysisState
-dispatch : Dispatch~AnalysisAction~
+useAnalysisContext() : AnalysisContextType
}
AnalysisContext --> LazyAIResumeAnalyzer : "uses for analysis"
AnalysisContext --> LazyFileProcessor : "uses for file processing"
note right of LazyAIResumeAnalyzer
Exported as singleton instance :
export const lazyAIAnalyzer = new LazyAIResumeAnalyzer();
end note
note right of LazyFileProcessor
Exported as singleton instance :
export const lazyFileProcessor = new LazyFileProcessor();
end note
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L0-L38)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L22)

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L0-L38)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L22)

### Implementation Example


```typescript
// src/services/LazyAIResumeAnalyzer.ts
export const lazyAIAnalyzer = new LazyAIResumeAnalyzer();

// src/utils/LazyFileProcessor.ts
export const lazyFileProcessor = new LazyFileProcessor();

// src/context/AnalysisContext.tsx
import { lazyFileProcessor } from '../utils/LazyFileProcessor';
import { lazyAIAnalyzer } from '../services/LazyAIResumeAnalyzer';
```


This implementation demonstrates how singleton-like instantiation ensures that all components use the same service instances, promoting consistency and efficiency.

## Error Boundary Pattern

The error boundary pattern is implemented using React's error boundary mechanism to gracefully handle component failures and prevent the entire application from crashing. The `ErrorBoundary` component catches JavaScript errors anywhere in its child component tree, logs the error, and displays a fallback UI.

This pattern is crucial for maintaining application stability and providing a good user experience when unexpected errors occur. The implementation includes both a general error boundary and a default fallback UI that guides users on how to recover.


```mermaid
classDiagram
class ErrorBoundary {
-hasError : boolean
-error : Error
+getDerivedStateFromError(error : Error) : ErrorBoundaryState
+componentDidCatch(error : Error, errorInfo : React.ErrorInfo) : void
+handleReset() : void
+render() : ReactNode
}
class DefaultErrorFallback {
+error : Error
+reset : () => void
+render() : ReactNode
}
class App {
+render() : ReactNode
}
class UploadPage {
+render() : ReactNode
}
class AnalysisPage {
+render() : ReactNode
}
class ResultsPage {
+render() : ReactNode
}
App --> ErrorBoundary : "wraps entire app"
ErrorBoundary --> UploadPage : "protects page"
ErrorBoundary --> AnalysisPage : "protects page"
ErrorBoundary --> ResultsPage : "protects page"
ErrorBoundary --> DefaultErrorFallback : "shows on error"
```


**Diagram sources**
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L0-L95)

**Section sources**
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L0-L95)

### Implementation Example


```typescript
// src/components/common/ErrorBoundary.tsx
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error!} reset={this.handleReset} />;
      }

      return <DefaultErrorFallback error={this.state.error!} reset={this.handleReset} />;
    }

    return this.props.children;
  }
}
```


This implementation shows how the error boundary pattern provides robust error handling, displaying a user-friendly interface when errors occur and offering recovery options.

## Utility Module Pattern

The utility module pattern is used to organize reusable functions into dedicated modules that can be easily imported and used throughout the application. This pattern promotes code reuse, improves maintainability, and reduces duplication.

The application includes several utility modules in the `/utils` directory, each focusing on a specific domain of functionality:

- `FileProcessor.ts`: Handles file processing and text extraction
- `sessionUtils.ts`: Manages session-related functionality
- `exportUtils.ts`: Handles data export operations
- `pdfExportUtils.ts`: Specialized PDF export functionality


```mermaid
classDiagram
class FileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : {isValid : boolean, error? : string}
-extractFromPDF(file : File) : Promise~string~
-extractFromDOCX(file : File) : Promise~string~
-extractFromTXT(file : File) : Promise~string~
-cleanExtractedText(text : string) : string
-generateMetadata(file : File) : ResumeMetadata
-countWords(text : string) : number
-formatFileSize(bytes : number) : string
}
class sessionUtils {
+generateSessionId() : string
+getSessionData(sessionId : string) : SessionData | null
+saveSessionData(sessionId : string, data : SessionData) : void
+clearSessionData(sessionId : string) : void
}
class exportUtils {
+exportResultsAsJSON(results : AnalysisResults) : void
+exportResultsAsCSV(results : AnalysisResults) : void
+exportResultsAsPDF(results : AnalysisResults) : void
}
class pdfExportUtils {
+generatePDFReport(results : AnalysisResults) : Promise~Blob~
+downloadPDF(blob : Blob, filename : string) : void
+printPDF(blob : Blob) : void
}
class PDFProcessor {
+extractText(file : File) : Promise~{text : string, metadata : PDFMetadata}~
+isImageBasedPDF(file : File) : Promise~boolean~
}
AnalysisContext --> FileProcessor : "uses for file operations"
AnalysisContext --> sessionUtils : "uses for session management"
ResultsPage --> exportUtils : "uses for exporting results"
ResultsPage --> pdfExportUtils : "uses for PDF generation"
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L0-L273)
- [sessionUtils.ts](../../src/utils/sessionUtils.ts)
- [exportUtils.ts](../../src/utils/exportUtils.ts)
- [pdfExportUtils.ts](../../src/utils/pdfExportUtils.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L0-L273)

### Implementation Example


```typescript
// src/utils/FileProcessor.ts
class FileProcessor {
  async processFile(file: File): Promise<ProcessedFile> {
    const metadata = this.generateMetadata(file);
    
    try {
      let extractedText: string;
      
      switch (file.type) {
        case 'application/pdf':
          extractedText = await this.extractFromPDF(file);
          break;
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        case 'application/msword':
          extractedText = await this.extractFromDOCX(file);
          break;
        case 'text/plain':
          extractedText = await this.extractFromTXT(file);
          break;
        default:
          throw new Error(`Unsupported file type: ${file.type}`);
      }

      extractedText = this.cleanExtractedText(extractedText);
      
      if (!extractedText.trim()) {
        throw new Error('No text content could be extracted from the file');
      }

      const updatedMetadata = {
        ...metadata,
        wordCount: this.countWords(extractedText),
      };

      return {
        extractedText,
        metadata: updatedMetadata,
      };
    } catch (error) {
      throw new Error(`Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
```


This implementation demonstrates how the utility module pattern organizes related functionality into cohesive modules, making the codebase more maintainable and reusable.

## Pattern Application Guidance

### When to Apply Each Pattern

**Lazy Loading Pattern**
- Apply to heavy modules that are not needed immediately
- Use for components or services with large dependencies (e.g., AI libraries, PDF processors)
- Implement when initial bundle size is a concern
- Best for features that are used infrequently or conditionally

**Service Abstraction Pattern**
- Apply when integrating with external APIs or services
- Use to encapsulate complex business logic
- Implement when you need to support multiple implementations
- Best for functionality that may change or be replaced

**Singleton-like Instantiation**
- Apply to services that maintain state or configuration
- Use for expensive-to-create objects
- Implement when consistency across the application is important
- Best for utility services that don't maintain instance-specific state

**Error Boundary Pattern**
- Apply at major component boundaries
- Use around complex or error-prone components
- Implement in production applications to improve user experience
- Best for protecting entire pages or major application sections

**Utility Module Pattern**
- Apply to reusable functions that don't belong to a specific component
- Use for cross-cutting concerns like formatting, validation, or data transformation
- Implement when you find yourself duplicating code
- Best for organizing related functionality into cohesive modules

### Performance Optimization Tips

**For Lazy-Loaded Modules**
- **Code splitting**: Ensure your bundler (Vite) is configured to split lazy-loaded modules into separate chunks
- **Preloading**: Consider preloading critical lazy modules when the user is likely to need them
- **Caching**: Cache loaded modules to avoid re-downloading them
- **Bundle analysis**: Regularly analyze your bundle to identify opportunities for further code splitting


```typescript
// Example of preloading a lazy module
const preloadAIAnalyzer = async () => {
  const { lazyAIAnalyzer } = await import('../services/LazyAIResumeAnalyzer');
  return lazyAIAnalyzer;
};

// Preload when user starts the upload process
fileInput.addEventListener('change', () => {
  preloadAIAnalyzer();
});
```


**General Performance Tips**
- **Minimize re-renders**: Use React.memo, useMemo, and useCallback to prevent unnecessary re-renders
- **Optimize file processing**: Implement file validation before processing to avoid unnecessary work
- **Implement loading states**: Provide feedback during async operations to improve perceived performance
- **Monitor bundle size**: Regularly check your bundle size and optimize as needed

By following these patterns and guidelines, developers can create maintainable, performant, and robust features that integrate seamlessly with the existing codebase.

**Referenced Files in This Document**   
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)