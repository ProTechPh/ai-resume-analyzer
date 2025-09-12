# Utility Functions



## Table of Contents
1. [FileProcessor](#fileprocessor)
2. [PDFProcessor](#pdfprocessor)
3. [exportUtils](#exportutils)
4. [sessionUtils](#sessionutils)
5. [Integration Examples](#integration-examples)
6. [Edge Cases and Error Handling](#edge-cases-and-error-handling)
7. [Performance Considerations](#performance-considerations)

## FileProcessor

The `FileProcessor` class is responsible for processing uploaded resume files, extracting text content, and generating metadata. It supports multiple file formats including PDF, DOCX, and TXT.

### processFile Method
Processes an uploaded file and extracts text content based on file type.

**Function Signature**

```typescript
async processFile(file: File): Promise<ProcessedFile>
```


**Parameters**
- `file`: The uploaded File object to process

**Return Value**

```typescript
interface ProcessedFile {
  extractedText: string;
  metadata: ResumeMetadata;
}
```


**Processing Logic**
The method uses a switch statement to handle different file types:
- **PDF files**: Processed using the `PDFProcessor` with unpdf library
- **DOCX/DOC files**: Processed using Mammoth library
- **TXT files**: Read directly using FileReader API


```mermaid
flowchart TD
A["processFile(file)"] --> B{Validate File}
B --> |Invalid| C[Throw Error]
B --> |Valid| D{File Type}
D --> |PDF| E[extractFromPDF]
D --> |DOCX/DOC| F[extractFromDOCX]
D --> |TXT| G[extractFromTXT]
E --> H[Clean Text]
F --> H
G --> H
H --> I[Generate Metadata]
I --> J[Return ProcessedFile]
```


**Section sources**
- [src/utils/FileProcessor.ts](../../src/utils/FileProcessor.ts#L25-L100)

### Format Detection Logic
File type detection is based on the MIME type of the uploaded file.

**Supported Types**
- `application/pdf`
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- `application/msword`
- `text/plain`

The detection occurs in the `processFile` method's switch statement, which routes processing based on the file's `type` property.

### Integration with Processing Libraries
FileProcessor integrates with external libraries through dependency injection and dynamic imports.

**PDF Integration**
- Uses `pdfProcessor` singleton from `PDFProcessor.ts`
- Implements error handling with specific user guidance for PDF issues

**DOCX Integration**
- Uses dynamic import for Mammoth library
- Implements fallback error handling if Mammoth fails to load


```mermaid
classDiagram
class FileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : {isValid : boolean, error? : string}
+getSupportedExtensions() : string[]
+getSupportedMimeTypes() : string[]
}
class PDFProcessor {
+extractText(file : File) : Promise~{text : string, metadata : any}~
+isSupported() : boolean
}
class Mammoth {
+extractRawText(options : {arrayBuffer : ArrayBuffer}) : Promise~{value : string, messages : any[]}~
}
FileProcessor --> PDFProcessor : "uses"
FileProcessor --> Mammoth : "dynamically imports"
```


**Diagram sources**
- [src/utils/FileProcessor.ts](../../src/utils/FileProcessor.ts#L25-L273)
- [src/utils/PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

**Section sources**
- [src/utils/FileProcessor.ts](../../src/utils/FileProcessor.ts#L25-L273)

## PDFProcessor

Handles PDF text extraction using the unpdf library with OCR fallback capabilities.

### unpdf-based Text Extraction
The primary text extraction method uses the unpdf library for efficient text extraction.

**Function Signature**

```typescript
async extractText(file: File): Promise<{ text: string; metadata: any }>
```


**Implementation Details**
- Converts File to ArrayBuffer
- Uses `extractText` from unpdf with `mergePages: true` option
- Returns structured result with text and metadata

### Page Handling
The processor automatically handles multi-page PDFs through the unpdf library's built-in page management.

**Metadata Includes**
- `totalPages`: Number of pages in the document
- `processingMethod`: Identifier of the extraction method used
- `processingTime`: Timestamp of processing completion

### OCR Fallback Mechanism
While the current implementation relies on unpdf, it provides comprehensive error handling that guides users toward manual OCR alternatives.

**Error Handling Strategy**
- Detects password-protected PDFs and provides specific error messages
- Identifies image-based/scanned PDFs and suggests conversion methods
- Handles corrupted files with appropriate user guidance


```mermaid
sequenceDiagram
participant Client as "FileProcessor"
participant PDFProcessor as "PDFProcessor"
participant unpdf as "unpdf Library"
Client->>PDFProcessor : extractFromPDF(file)
PDFProcessor->>PDFProcessor : Convert file to ArrayBuffer
PDFProcessor->>unpdf : extractText(uint8array, {mergePages : true})
unpdf-->>PDFProcessor : {text, totalPages, metadata}
PDFProcessor->>PDFProcessor : Validate extracted text
alt Text extraction successful
PDFProcessor-->>Client : {text, metadata}
else Text extraction failed
PDFProcessor->>PDFProcessor : Analyze error type
PDFProcessor-->>Client : Specific error message with guidance
end
```


**Diagram sources**
- [src/utils/PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

**Section sources**
- [src/utils/PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

## exportUtils

Provides functionality for exporting analysis results in various formats.

### Text and PDF Export Functions
The export system supports multiple output formats with configurable options.

**Function Signature**

```typescript
export const exportAnalysisResults = async (
  analysisResults: AnalysisResults,
  sessionId: string,
  options: ExportOptions
): Promise<void>
```


**Supported Formats**
- JSON: Structured data export
- TXT: Plain text report
- PDF: Formatted document with styling

### Formatting Options
Users can customize the exported content through the `ExportOptions` interface.

**ExportOptions Interface**

```typescript
interface ExportOptions {
  format: 'json' | 'pdf' | 'txt';
  includeRecommendations: boolean;
  includeSkillsAnalysis: boolean;
  includeATSReport: boolean;
  includeIndustryInsights: boolean;
  addWatermark?: boolean;
}
```


### Browser Compatibility
The export functions use standard browser APIs for file downloads, ensuring compatibility across modern browsers.

**Key Methods**
- `downloadFile(blob, filename)`: Creates and triggers download using Blob and URL.createObjectURL
- `exportAsJSON()`: Generates JSON file with proper MIME type
- `exportAsText()`: Creates formatted text report


```mermaid
flowchart TD
A["exportAnalysisResults()"] --> B{Format}
B --> |JSON| C[exportAsJSON]
B --> |TXT| D[exportAsText]
B --> |PDF| E[exportAnalysisResultsAsPDF]
C --> F[Create Blob]
D --> F
E --> G[Generate PDF with jsPDF]
F --> H[downloadFile]
G --> H
H --> I[Create Object URL]
I --> J[Create anchor element]
J --> K[Trigger click]
K --> L[Cleanup URL]
```


**Section sources**
- [src/utils/exportUtils.ts](../../src/utils/exportUtils.ts#L1-L250)

## sessionUtils

Handles session management for temporary user sessions.

### Session ID Generation
Generates unique session identifiers for tracking user sessions.

**Function Signature**

```typescript
export const generateSessionId = (): string
```


**Implementation**
- Combines timestamp with random string
- Uses `Date.now()` for temporal uniqueness
- Appends random base-36 string for collision prevention
- Returns string in format: `session_{timestamp}_{random}`

### localStorage Persistence
While the current implementation only provides ID generation, the design supports localStorage persistence.

**Usage Example**

```typescript
const sessionId = generateSessionId();
localStorage.setItem('sessionId', sessionId);
```


### Expiration Handling
The current implementation does not include built-in expiration, but the ID format supports time-based expiration logic.

**Potential Extension**

```typescript
// Extract timestamp from session ID
const getAgeFromSessionId = (sessionId: string): number => {
  const timestamp = parseInt(sessionId.split('_')[1]);
  return Date.now() - timestamp;
};
```



```mermaid
classDiagram
class sessionUtils {
+generateSessionId() : string
}
class AnalysisContext {
+sessionId : string
+setSessionId(id : string) : void
}
class ResultsPage {
+handleExport() : void
}
sessionUtils --> AnalysisContext : "provides sessionId"
AnalysisContext --> ResultsPage : "passes sessionId"
ResultsPage --> exportUtils : "uses sessionId in export"
```


**Diagram sources**
- [src/utils/sessionUtils.ts](../../src/utils/sessionUtils.ts#L1-L4)
- [src/pages/ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L35-L62)

**Section sources**
- [src/utils/sessionUtils.ts](../../src/utils/sessionUtils.ts#L1-L4)

## Integration Examples

### ResultsPage Integration
The ResultsPage component uses exportUtils to provide export functionality.

**Code Example**

```typescript
const handleExportResults = async (format: 'json' | 'txt' | 'pdf' = 'pdf') => {
  await exportAnalysisResults(state.analysisResults, state.sessionId, {
    format,
    includeRecommendations: true,
    includeSkillsAnalysis: true,
    includeATSReport: true,
    includeIndustryInsights: true,
    addWatermark: true
  });
};
```


**Section sources**
- [src/pages/ResultsPage.tsx](../../src/pages/ResultsPage.tsx#L35-L62)

### DetailedReportPage Integration
The DetailedReportPage uses direct PDF export for enhanced formatting.

**Code Example**

```typescript
const handleExport = async () => {
  await exportAnalysisResultsAsPDF(state.analysisResults, state.sessionId, {
    includeRecommendations: true,
    includeSkillsAnalysis: true,
    includeATSReport: true,
    includeIndustryInsights: true,
    addWatermark: true
  });
};
```


**Section sources**
- [src/pages/DetailedReportPage.tsx](../../src/pages/DetailedReportPage.tsx#L43-L81)

## Edge Cases and Error Handling

### Large File Processing
The system implements file size validation to prevent memory issues.

**File Size Limit**
- Maximum: 10MB
- Validation occurs in `FileProcessor.validateFile()`
- User receives specific error message with file size details

### Malformed Documents
Comprehensive error handling provides user-friendly guidance.

**PDF Error Types**
- Password-protected: Specific error message with removal instructions
- Image-based/scanned: Guidance for text conversion
- Corrupted: Request to try alternative file

### Browser Storage Limits
While localStorage usage is minimal (only session ID), the system avoids storing large data in client storage.

**Storage Strategy**
- Session ID only stored (small size)
- Analysis results kept in memory during session
- No persistent storage of large files


```mermaid
flowchart TD
A["File Upload"] --> B{File Size > 10MB?}
B --> |Yes| C[Show Size Error]
B --> |No| D{Valid File Type?}
D --> |No| E[Show Type Error]
D --> |Yes| F[Process File]
F --> G{Processing Successful?}
G --> |No| H[Show Specific Error]
G --> |Yes| I[Store in Memory]
I --> J{Export Request?}
J --> |Yes| K[Generate Export]
J --> |No| L[Display Results]
```


**Section sources**
- [src/utils/FileProcessor.ts](../../src/utils/FileProcessor.ts#L200-L250)
- [src/utils/PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L50-L85)

## Performance Considerations

### Large Resume Processing
Optimization strategies for handling large documents.

**Memory Management**
- Stream processing where possible
- Immediate cleanup of temporary objects
- Avoid storing multiple copies of text content

### Processing Optimization
Best practices for efficient file processing.

**Recommendations**
- Use PDF format with selectable text (faster than DOCX)
- Avoid image-heavy resumes when possible
- Split very large resumes into smaller sections

### Memory Considerations
The application manages memory through:

**Strategies**
- Using ArrayBuffer for file processing (efficient binary handling)
- Prompt cleanup of Blob URLs after downloads
- Avoiding global state storage of large objects
- Using lazy loading for heavy libraries (Mammoth)


```mermaid
flowchart LR
A["File Upload"] --> B["Convert to ArrayBuffer"]
B --> C["Process Text"]
C --> D["Generate Results"]
D --> E["Create Export Blob"]
E --> F["Create Object URL"]
F --> G["Trigger Download"]
G --> H["Revoke Object URL"]
H --> I["Memory Cleanup"]
```


**Section sources**
- [src/utils/FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [src/utils/exportUtils.ts](../../src/utils/exportUtils.ts#L1-L250)
- [src/utils/PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

**Referenced Files in This Document**   
- [src/utils/FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [src/utils/PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [src/utils/exportUtils.ts](../../src/utils/exportUtils.ts)
- [src/utils/pdfExportUtils.ts](../../src/utils/pdfExportUtils.ts)
- [src/utils/sessionUtils.ts](../../src/utils/sessionUtils.ts)
- [src/pages/ResultsPage.tsx](../../src/pages/ResultsPage.tsx)
- [src/pages/DetailedReportPage.tsx](../../src/pages/DetailedReportPage.tsx)