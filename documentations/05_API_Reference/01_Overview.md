# API Reference



## Table of Contents
1. [AIResumeAnalyzer Service](#airesumeanalyzer-service)
2. [FileProcessor API](#fileprocessor-api)
3. [AnalysisContext](#analysiscontext)

## AIResumeAnalyzer Service

The `AIResumeAnalyzer` service is responsible for sending resume text to the Function Network API for analysis, processing the response, and formatting results. It handles system and user prompt construction, response parsing, and fallback mechanisms.

### analyzeResume Method
Initiates the resume analysis process by sending the extracted text and analysis options to the Function Network API.

**Method Signature**

```typescript
async analyzeResume(
  resumeText: string, 
  options: AnalysisOptions
): Promise<AnalysisResults>
```


**Parameters**
- `resumeText`: The plain text content of the resume extracted from the uploaded file
- `options`: Configuration object specifying analysis preferences

**Return Type**
- `Promise<AnalysisResults>`: Resolves with formatted analysis results or fallback mock data

**Error Handling**
- Catches API errors and logs them to console
- Falls back to `getMockAnalysisResults()` if API call fails
- Returns structured mock data for development and error recovery

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L15-L326)

### buildSystemPrompt Method
Constructs the system prompt that defines the AI's role, capabilities, and expected output format.

**Method Signature**

```typescript
private buildSystemPrompt(options: AnalysisOptions): string
```


**Parameters**
- `options`: Analysis configuration that customizes the prompt content

**Key Features**
- Defines the AI as an expert resume analyzer with 15 years of experience
- Specifies JSON response format requirements
- Includes analysis configuration based on user options
- Details the structure for category scores, recommendations, skills analysis, ATS report, and industry insights

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L100-L200)

### buildUserPrompt Method
Creates the user prompt containing the resume text and additional context.

**Method Signature**

```typescript
private buildUserPrompt(resumeText: string, options: AnalysisOptions): string
```


**Parameters**
- `resumeText`: The resume content to analyze
- `options`: Additional context like job description and experience level

**Content Structure**
- Includes the full resume text
- Adds target job description if provided
- Specifies analysis focus areas
- Requests actionable, specific recommendations

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L202-L220)

### parseAIResponse Method
Parses the AI response, handling various formats including direct JSON and markdown code blocks.

**Method Signature**

```typescript
private parseAIResponse(content: string): any
```


**Processing Logic**
1. Attempts direct JSON parsing first
2. Searches for JSON within markdown code blocks (
```json or ```
)
3. Extracts JSON objects from text content
4. Returns empty object if no valid JSON is found

**Error Handling**
- Logs parsing errors and raw content
- Returns empty object to trigger fallback mechanism
- Handles malformed responses gracefully


```mermaid
flowchart TD
A["parseAIResponse(content)"] --> B["Try JSON.parse(content)"]
B --> C{Success?}
C --> |Yes| D["Return parsed object"]
C --> |No| E["Search for markdown code block"]
E --> F{Found?}
F --> |Yes| G["Extract and parse JSON from code block"]
G --> H["Return parsed object"]
F --> |No| I["Search for JSON object in content"]
I --> J{Found?}
J --> |Yes| K["Parse and return object"]
J --> |No| L["Return empty object"]
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L60-L98)

### formatAnalysisResults Method
Formats the raw AI response into a standardized `AnalysisResults` structure with default values.

**Method Signature**

```typescript
private formatAnalysisResults(data: any, sessionId: string): AnalysisResults
```


**Default Values**
- Provides fallback scores when AI data is missing
- Ensures all required fields are present
- Maintains consistent data structure

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L222-L260)

### getMockAnalysisResults Method
Provides fallback data when the AI API is unavailable.

**Method Signature**

```typescript
private getMockAnalysisResults(sessionId: string): AnalysisResults
```


**Use Cases**
- API service outages
- Development and testing
- Network connectivity issues

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L262-L326)

## FileProcessor API

The `FileProcessor` API handles file processing workflow, format detection, text extraction, and OCR integration through a comprehensive processing pipeline.

### processFile Method
Main entry point for processing uploaded resume files.

**Method Signature**

```typescript
async processFile(file: File): Promise<ProcessedFile>
```


**Processing Workflow**
1. Validates file type and size
2. Determines appropriate extraction method based on MIME type
3. Extracts text content
4. Cleans and normalizes text
5. Generates metadata
6. Returns structured result


```mermaid
sequenceDiagram
participant Client as "Upload Component"
participant Processor as "FileProcessor"
participant PDF as "PDFProcessor"
participant DOCX as "Mammoth.js"
participant TXT as "FileReader"
Client->>Processor : processFile(file)
Processor->>Processor : validateFile(file)
alt Valid file
Processor->>Processor : generateMetadata(file)
alt PDF file
Processor->>PDF : extractFromPDF(file)
PDF-->>Processor : text content
else DOCX file
Processor->>DOCX : extractFromDOCX(file)
DOCX-->>Processor : text content
else TXT file
Processor->>TXT : extractFromTXT(file)
TXT-->>Processor : text content
end
Processor->>Processor : cleanExtractedText(text)
Processor->>Processor : countWords(text)
Processor-->>Client : ProcessedFile object
else Invalid file
Processor-->>Client : Error
end
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L15-L100)

### validateFile Method
Validates uploaded files against size, type, and content requirements.

**Method Signature**

```typescript
validateFile(file: File): { isValid: boolean; error?: string }
```


**Validation Rules**
- Maximum file size: 10MB
- Supported types: PDF, DOCX, DOC, TXT
- Non-empty files only
- Proper MIME type detection

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L200-L250)

### extractFromPDF Method
Handles PDF file text extraction using the `PDFProcessor` service.

**Method Signature**

```typescript
private async extractFromPDF(file: File): Promise<string>
```


**Error Handling**
- Provides specific error messages for different failure modes
- Distinguishes between password-protected, corrupted, and image-based PDFs
- Offers user guidance for resolving common issues

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L110-L130)

### extractFromDOCX Method
Processes DOCX files using Mammoth.js library with dynamic import.

**Method Signature**

```typescript
private async extractFromDOCX(file: File): Promise<string>
```


**Implementation Details**
- Uses dynamic import to load Mammoth.js only when needed
- Converts file to ArrayBuffer for processing
- Extracts raw text content
- Logs warnings for any extraction messages

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L132-L150)

### extractFromTXT Method
Handles plain text file processing using FileReader API.

**Method Signature**

```typescript
private async extractFromTXT(file: File): Promise<string>
```


**Implementation**
- Uses Promise-based FileReader for async processing
- Reads file as UTF-8 encoded text
- Resolves with extracted text content

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L152-L170)

### PDFProcessor Service
Specialized service for PDF text extraction using the unpdf library.

**Method Signature**

```typescript
async extractText(file: File): Promise<{ text: string; metadata: any }>
```


**Key Features**
- Uses unpdf library for reliable text extraction
- Handles password-protected and corrupted PDFs
- Provides detailed error messages with user guidance
- Returns metadata including page count and processing method


```mermaid
flowchart TD
A["extractText(file)"] --> B["Convert to ArrayBuffer"]
B --> C["Process with unpdf.extractText()"]
C --> D{Success?}
D --> |Yes| E["Return text and metadata"]
D --> |No| F["Check error type"]
F --> G["Password protected?"]
G --> |Yes| H["Return specific error message"]
G --> |No| I["Image-based PDF?"]
I --> |Yes| J["Return OCR guidance message"]
I --> |No| K["Return generic error with troubleshooting"]
```


**Diagram sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L5-L85)

## AnalysisContext

The `AnalysisContext` provides a centralized state management solution for the resume analysis workflow, implementing the Context API pattern with useReducer for state management.

### Context Structure
The context exposes state, dispatch, and action methods to components throughout the application.

**Type Definition**

```typescript
interface AnalysisContextType {
  state: AnalysisState;
  dispatch: React.Dispatch<AnalysisAction>;
  startAnalysis: (options: AnalysisOptions) => Promise<void>;
  uploadFile: (file: File) => Promise<void>;
  resetAnalysis: () => void;
}
```


**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L150-L180)

### State Management
Uses useReducer hook to manage complex state transitions in a predictable way.

**Initial State**

```typescript
const initialState: AnalysisState = {
  sessionId: null,
  uploadedFile: null,
  extractedText: '',
  analysisResults: null,
  currentStep: 'upload',
  progress: 0,
  error: null,
  isLoading: false,
};
```


**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L25-L40)

### Reducer Function
Handles all state transitions through defined action types.

**Action Types**
- `SET_FILE`: Set uploaded file and extracted text
- `START_ANALYSIS`: Begin analysis process
- `UPDATE_PROGRESS`: Update progress percentage
- `ANALYSIS_COMPLETED`: Store analysis results
- `SET_ERROR`: Handle errors
- `CLEAR_ERROR`: Clear error state
- `RESET_STATE`: Reset to initial state


```mermaid
stateDiagram-v2
[*] --> Upload
Upload --> Preview : SET_FILE
Preview --> Analyzing : START_ANALYSIS
Analyzing --> Completed : ANALYSIS_COMPLETED
Analyzing --> Error : SET_ERROR
Completed --> Upload : RESET_STATE
Error --> Upload : RESET_STATE
Analyzing --> Analyzing : UPDATE_PROGRESS
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L42-L100)

### Action Creators
Provides async methods to initiate state changes.

#### startAnalysis Method
Initiates the AI analysis process.

**Method Signature**

```typescript
const startAnalysis = async (options: AnalysisOptions): Promise<void>
```


**Workflow**
1. Validates presence of extracted text
2. Generates or uses existing session ID
3. Dispatches START_ANALYSIS action
4. Calls lazyAIAnalyzer.analyzeResume()
5. Dispatches ANALYSIS_COMPLETED with results
6. Handles errors with SET_ERROR action

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L102-L130)

#### uploadFile Method
Handles file upload and processing.

**Method Signature**

```typescript
const uploadFile = async (file: File): Promise<void>
```


**Workflow**
1. Clears any existing errors
2. Validates file with lazyFileProcessor
3. Extracts text content
4. Dispatches SET_FILE action
5. Handles validation and processing errors

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L132-L150)

#### resetAnalysis Method
Resets the entire analysis state to initial values.

**Method Signature**

```typescript
const resetAnalysis = (): void
```


**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L178-L180)

### Custom Hook
Provides a convenient way to access the context.

**Method Signature**

```typescript
export const useAnalysis = (): AnalysisContextType
```


**Implementation**
- Uses useContext hook to access AnalysisContext
- Throws error if used outside of AnalysisProvider
- Returns the complete context value

**Usage Example**

```typescript
const { state, startAnalysis, uploadFile } = useAnalysis();
```


**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L182-L190)

### Integration with Lazy Loading
Uses lazy-loaded services to optimize bundle size.

**Implementation**
- `lazyFileProcessor` from LazyFileProcessor
- `lazyAIAnalyzer` from LazyAIResumeAnalyzer
- Dynamic imports for heavy dependencies

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L10-L12)

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [OCRService.ts](../../src/services/OCRService.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [index.ts](../../src/types/index.ts)