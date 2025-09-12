# Data Flow



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Data Flow Sequence](#data-flow-sequence)
7. [Error Handling and Validation](#error-handling-and-validation)
8. [Performance and Security Considerations](#performance-and-security-considerations)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
This document provides a comprehensive overview of the end-to-end data flow in the **ai-resume-analyzer** application. It details the journey of a user-uploaded resume from file upload through text extraction, AI analysis, job search, and final result presentation. The system intelligently processes various file formats (PDF, DOCX, TXT), applies OCR fallback for scanned documents, leverages Function Network API for structured resume analysis, and searches across 18+ job platforms with advanced filtering. The documentation emphasizes clarity, accessibility, and traceability, enabling both technical and non-technical users to understand the system's inner workings.

## Project Structure
The application follows a modular, feature-based architecture with clear separation of concerns. Key directories include:
- `components`: UI components organized by feature (upload, analysis, results)
- `context`: React context for global state management
- `pages`: Route-level components
- `services`: Business logic and external integrations
- `utils`: Utility classes for file and data processing
- `types`: Shared TypeScript interfaces

The core data processing logic resides in the `utils` and `services` directories, while state management is handled via React Context.


```mermaid
graph TB
subgraph "Frontend Components"
Upload[FileUpload.tsx]
Preview[FilePreview.tsx]
Progress[AnalysisProgress.tsx]
Results[ResultsPage.tsx]
end
subgraph "Processing Layer"
FileProcessor[FileProcessor.ts]
PDFProcessor[PDFProcessor.ts]
OCRService[OCRService.ts]
end
subgraph "AI & Services"
AIAnalyzer[AIResumeAnalyzer.ts]
APIClient[APIClient.ts]
end
subgraph "State Management"
AnalysisContext[AnalysisContext.tsx]
end
Upload --> FileProcessor
FileProcessor --> PDFProcessor
PDFProcessor --> OCRService
FileProcessor --> AIAnalyzer
AIAnalyzer --> AnalysisContext
AnalysisContext --> Results
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L150)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L100)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)

## Core Components
The system's core functionality is distributed across several key components responsible for file processing, OCR, AI analysis, and state management.

### FileProcessor.ts
Orchestrates the entire file processing pipeline. It detects file types, validates inputs, and delegates extraction to appropriate processors.

### PDFProcessor.ts
Handles text extraction from PDFs using the `unpdf` library. It provides fallback error messaging for scanned or password-protected files.

### OCRService.ts
Implements OCR fallback for image-based PDFs using Tesseract.js and PDF.js for image conversion.

### AIResumeAnalyzer.ts
Communicates with Function Network API to analyze extracted resume text using structured prompts.

### AnalysisContext.tsx
Manages global application state for analysis results and progress.

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L150)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L100)

## Architecture Overview
The application follows a layered architecture with clear separation between UI, processing logic, AI integration, and state management.


```mermaid
graph TD
A[User Upload] --> B[FileProcessor]
B --> C{File Type?}
C --> |PDF| D[PDFProcessor]
C --> |DOCX| E[Mammoth]
C --> |TXT| F[FileReader]
D --> G{Text Extractable?}
G --> |Yes| H[AIResumeAnalyzer]
G --> |No| I[OCRService]
I --> J[Tesseract.js + PDF.js]
J --> H
H --> K[AnalysisContext]
K --> L[Results Display]
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L150)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L100)

## Detailed Component Analysis

### FileProcessor Analysis
The `FileProcessor` class serves as the primary entry point for file processing, handling format detection, validation, and delegation.


```mermaid
classDiagram
class FileProcessor {
+processFile(file : File) : Promise<ProcessedFile>
-extractFromPDF(file : File) : Promise<string>
-extractFromDOCX(file : File) : Promise<string>
-extractFromTXT(file : File) : Promise<string>
-cleanExtractedText(text : string) : string
-generateMetadata(file : File) : ResumeMetadata
-validateFile(file : File) : {isValid : boolean, error? : string}
}
class PDFProcessor {
+extractText(file : File) : Promise<{text : string, metadata : any}>
}
class OCRService {
+processPDF(file : File, options : PDFProcessingOptions) : Promise<ProcessingResult>
}
FileProcessor --> PDFProcessor : "delegates to"
FileProcessor --> OCRService : "fallback to"
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

### PDFProcessor Analysis
Handles PDF text extraction with built-in error handling for common issues like password protection and image-based content.


```mermaid
flowchart TD
Start([Start PDF Extraction]) --> Convert["Convert File to ArrayBuffer"]
Convert --> Extract["Extract Text via unpdf"]
Extract --> Valid{"Text Valid?"}
Valid --> |Yes| Return["Return Cleaned Text"]
Valid --> |No| Check{"Error Type?"}
Check --> |Password| Error1["Return Password Error"]
Check --> |Corrupted| Error2["Return Corrupted Error"]
Check --> |No Text| Error3["Suggest TXT Conversion"]
Error1 --> End
Error2 --> End
Error3 --> End
Return --> End
```


**Diagram sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)

**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)

### OCRService Analysis
Implements OCR fallback mechanism for scanned PDFs using Tesseract.js and PDF.js.


```mermaid
sequenceDiagram
participant FileProcessor
participant PDFProcessor
participant OCRService
participant Tesseract
participant User
User->>FileProcessor : Upload Scanned PDF
FileProcessor->>PDFProcessor : extractText()
PDFProcessor-->>FileProcessor : Minimal text detected
FileProcessor->>OCRService : processPDF() with OCR enabled
OCRService->>PDFService : Convert PDF to Images
loop Each Page
OCRService->>Tesseract : recognize(image)
Tesseract-->>OCRService : Extracted text + confidence
end
OCRService-->>FileProcessor : Full OCR text
FileProcessor->>AIResumeAnalyzer : Analyze text
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

## Data Flow Sequence
This section details the complete data flow from user upload to result presentation.


```mermaid
sequenceDiagram
participant User
participant UploadPage
participant FileProcessor
participant PDFProcessor
participant OCRService
participant AIResumeAnalyzer
participant AnalysisContext
participant ResultsPage
User->>UploadPage : Select resume file
UploadPage->>FileProcessor : validateFile()
FileProcessor-->>UploadPage : Validation result
alt Valid file
UploadPage->>FileProcessor : processFile()
FileProcessor->>FileProcessor : generateMetadata()
FileProcessor->>PDFProcessor : extractText() for PDF
PDFProcessor-->>FileProcessor : Extracted text or error
alt Text extraction successful
FileProcessor->>FileProcessor : cleanExtractedText()
else Text extraction failed
FileProcessor->>OCRService : processPDF() with OCR
OCRService-->>FileProcessor : OCR extracted text
end
FileProcessor->>AIResumeAnalyzer : analyzeResume()
AIResumeAnalyzer-->>AIResumeAnalyzer : Construct prompt
AIResumeAnalyzer->>FunctionNetwork : API request
FunctionNetwork-->>AIResumeAnalyzer : JSON response
AIResumeAnalyzer->>AnalysisContext : updateAnalysisResults()
AnalysisContext->>ResultsPage : Results available
ResultsPage-->>User : Display analysis
else Invalid file
FileProcessor-->>UploadPage : Error message
UploadPage-->>User : Show error
end
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L150)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L100)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Error Handling and Validation
The system implements comprehensive validation and error handling at multiple levels.

### File Validation Rules
- **Size Limit**: Maximum 10MB
- **Supported Types**: PDF, DOCX, DOC, TXT
- **Empty Files**: Rejected immediately
- **Corrupted Files**: Detected during processing

### Error Recovery Strategies
- **PDF Password Protection**: Clear error message with instructions
- **Scanned PDFs**: Automatic OCR fallback when enabled
- **DOCX Processing**: Fallback to PDF/TXT conversion suggestion
- **Network Issues**: Retry mechanism for API calls


```mermaid
flowchart TD
A[File Upload] --> B{Valid File?}
B --> |No| C[Show User-Friendly Error]
B --> |Yes| D[Process File]
D --> E{Processing Success?}
E --> |No| F{Error Type?}
F --> |Password| G[Suggest Remove Password]
F --> |Scanned| H[Suggest OCR or TXT Conversion]
F --> |Corrupted| I[Suggest Different File]
F --> |Network| J[Retry or Check Connection]
E --> |Yes| K[Proceed to AI Analysis]
G --> L
H --> L
I --> L
J --> L
K --> L[Success]
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Performance and Security Considerations

### Performance Optimization
- **Lazy Loading**: Mammoth and Tesseract libraries loaded only when needed
- **Progressive Feedback**: Real-time progress updates during OCR processing
- **Text Cleaning**: Efficient regex operations for text normalization
- **Caching**: Potential for browser caching of processed results

### Security Measures
- **File Type Validation**: Strict MIME type checking
- **Client-Side Processing**: Sensitive data never leaves user's browser
- **No File Storage**: Files processed in memory and discarded
- **Input Sanitization**: Text cleaning removes non-printable characters
- **API Security**: Function Network API key managed securely with environment variables

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

## Troubleshooting Guide
Common issues and their solutions:

### File Processing Issues
- **"No text content could be extracted"**: File is image-based; use OCR or convert to TXT
- **"Password-protected PDF"**: Remove password protection before uploading
- **"Corrupted PDF"**: Try opening and resaving the PDF with a different viewer
- **"DOCX processing unavailable"**: Convert to PDF or TXT format

### Browser Compatibility
- **OCR not supported**: Ensure browser supports WebAssembly and Web Workers
- **Large file upload failed**: Split large documents or reduce file size
- **Slow processing**: Use text-based PDFs instead of image-heavy ones

### Debugging Tips
- Check browser console for detailed error messages
- Monitor network tab for API request status
- Verify file properties (size, type) before upload
- Test with sample text files to isolate issues

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)

## Conclusion
The ai-resume-analyzer application implements a robust, user-friendly data flow for resume analysis. By combining intelligent file processing, OCR fallback capabilities, and powerful AI analysis, it provides a seamless experience for users. The architecture emphasizes error resilience, clear user feedback, and security best practices. The modular design allows for easy maintenance and future enhancements, such as additional file format support or improved OCR accuracy.

**Referenced Files in This Document**   
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L150)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L100)