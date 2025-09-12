# PDF Processor



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
The **PDF Processor** is a core utility within the AI Resume Analyzer application responsible for extracting text from PDF resumes. It leverages the `unpdf` library for native text extraction and integrates with an OCR fallback mechanism for scanned or image-based documents. This document provides a comprehensive analysis of its functionality, architecture, integration points, and error handling strategies. The system is designed to handle various edge cases, including password-protected files, malformed PDFs, and large documents, while maintaining usability and performance.

## Project Structure
The project follows a modular, feature-based structure with clear separation of concerns. The PDF processing logic is encapsulated within the `utils` and `services` directories, ensuring reusability and maintainability.


```mermaid
graph TB
subgraph "src"
subgraph "utils"
PDFProcessor[PDFProcessor.ts]
FileProcessor[FileProcessor.ts]
end
subgraph "services"
OCRService[OCRService.ts]
end
subgraph "types"
Types[index.ts]
end
end
PDFProcessor --> OCRService : "fallback on failure"
FileProcessor --> PDFProcessor : "uses"
FileProcessor --> OCRService : "delegates OCR"
PDFProcessor --> Types : "uses ResumeMetadata"
OCRService --> Types : "uses ProcessingResult, OCROptions"
```


**Diagram sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [index.ts](../../src/types/index.ts#L1-L344)

**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Core Components
The core components involved in PDF processing are:
- **PDFProcessor**: Primary class for text extraction using `unpdf`
- **OCRService**: Fallback OCR engine using Tesseract.js and PDF.js
- **FileProcessor**: Orchestrator that routes file types to appropriate processors
- **ResumeMetadata**: Type definition for extracted file metadata

These components work together to ensure robust text extraction across various document types and conditions.

**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [index.ts](../../src/types/index.ts#L1-L344)

## Architecture Overview
The PDF processing architecture follows a layered approach with clear responsibility boundaries. The `FileProcessor` acts as the entry point, delegating PDF files to `PDFProcessor`. If native extraction fails, OCRService is invoked as a fallback.


```mermaid
sequenceDiagram
participant UI as "User Interface"
participant FileProcessor as "FileProcessor"
participant PDFProcessor as "PDFProcessor"
participant OCRService as "OCRService"
UI->>FileProcessor : processFile(file)
FileProcessor->>PDFProcessor : extractFromPDF(file)
PDFProcessor->>PDFProcessor : extractText(file)
PDFProcessor-->>PDFProcessor : Convert to Uint8Array
PDFProcessor->>unpdf : extractText(Uint8Array)
alt Text Extraction Success
PDFProcessor-->>FileProcessor : {text, metadata}
FileProcessor-->>UI : ProcessedFile
else Text Extraction Failure
PDFProcessor-->>FileProcessor : Error
FileProcessor->>OCRService : processPDF(file, {enableOCR : true})
OCRService->>OCRService : extractTextFromPDF(file)
OCRService-->>OCRService : Minimal text detected
OCRService->>OCRService : performOCROnPDF(file)
OCRService->>PDF.js : Render page to canvas
OCRService->>Tesseract.js : recognize(imageData)
OCRService-->>FileProcessor : {text, method : 'ocr', confidence}
FileProcessor-->>UI : ProcessedFile
end
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Detailed Component Analysis

### PDFProcessor Analysis
The `PDFProcessor` class is responsible for extracting text from PDF files using the `unpdf` library. It handles conversion from `File` to `Uint8Array`, invokes the extraction process, and performs validation on the results.

#### Key Functionality
- **Text Extraction**: Uses `unpdf.extractText()` with `mergePages: true` to preserve layout
- **Input Validation**: Converts `File` to `ArrayBuffer` then to `Uint8Array`
- **Output Structure**: Returns `{text: string, metadata: any}` with processing details
- **Error Handling**: Provides specific messages for password-protected, corrupted, or image-based PDFs


```mermaid
classDiagram
class PDFProcessor {
+extractText(file : File) : Promise~{text : string, metadata : any}~
+extractWithPDFjs(file : File) : Promise~string~
+isSupported() : boolean
}
class pdfProcessor {
<<singleton>>
}
PDFProcessor --> pdfProcessor : "instantiated as"
```


**Diagram sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)

### OCRService Analysis
The `OCRService` provides fallback processing for image-based PDFs using OCR technology. It integrates `PDF.js` for rendering PDF pages as images and `Tesseract.js` for optical character recognition.

#### Processing Workflow
1. Attempt traditional text extraction
2. If insufficient text is extracted (<50 characters), trigger OCR fallback
3. Convert each PDF page to canvas image at configurable scale
4. Perform OCR on each image with configurable parameters
5. Aggregate results with confidence scoring


```mermaid
flowchart TD
Start([processPDF]) --> ExtractText["extractTextFromPDF(file)"]
ExtractText --> HasText{"Text length > 50?"}
HasText --> |Yes| ReturnText["Return text_extraction result"]
HasText --> |No| CheckOCR["enableOCR enabled?"]
CheckOCR --> |No| Fail["Throw error"]
CheckOCR --> |Yes| IsSupported["isSupported()?"]
IsSupported --> |No| FailSupport["Throw OCR not supported error"]
IsSupported --> |Yes| ProcessPages["For each page"]
ProcessPages --> Render["Render page to canvas"]
Render --> OCR["performOCROnImage(imageData)"]
OCR --> Aggregate["Aggregate text and confidence"]
Aggregate --> ReturnOCR["Return ocr result"]
ReturnText --> End([Success])
ReturnOCR --> End
Fail --> EndError([Error])
FailSupport --> EndError
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

### FileProcessor Integration
The `FileProcessor` serves as the main interface for file processing, routing different file types to appropriate extraction methods.

#### File Type Handling
- **PDF**: Delegates to `PDFProcessor.extractFromPDF()`
- **DOCX/DOC**: Uses `mammoth` library for Word document extraction
- **TXT**: Direct text reading via `FileReader`


```mermaid
classDiagram
class FileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
-extractFromPDF(file : File) : Promise~string~
-extractFromDOCX(file : File) : Promise~string~
-extractFromTXT(file : File) : Promise~string~
-cleanExtractedText(text : string) : string
-generateMetadata(file : File) : ResumeMetadata
-validateFile(file : File) : {isValid : boolean, error? : string}
}
class fileProcessor {
<<singleton>>
}
FileProcessor --> fileProcessor : "instantiated as"
FileProcessor --> PDFProcessor : "uses"
FileProcessor --> ResumeMetadata : "returns"
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [index.ts](../../src/types/index.ts#L1-L344)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)

## Dependency Analysis
The PDF processing system has well-defined dependencies and integration points.


```mermaid
graph TD
A[FileProcessor] --> B[PDFProcessor]
A --> C[OCRService]
A --> D[mammoth]
B --> E[unpdf]
C --> F[pdfjs-dist]
C --> G[tesseract.js]
B --> H[ResumeMetadata]
C --> I[ProcessingResult]
A --> J[ResumeMetadata]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#bbf,stroke:#333
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)
- [index.ts](../../src/types/index.ts#L1-L344)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Performance Considerations
The system implements several performance optimization strategies:

- **Chunked Processing**: Pages are processed sequentially to manage memory usage
- **Worker Thread Utilization**: OCR operations run in Web Workers to prevent UI blocking
- **Dynamic Imports**: Heavy libraries (`mammoth`, `tesseract.js`) are loaded only when needed
- **Image Scaling**: Configurable `imageScale` parameter balances OCR accuracy and performance
- **Early Exit**: Traditional text extraction stops processing if sufficient text is found

For large documents, the system may experience increased processing time due to:
- Multiple page rendering in OCR mode
- WebAssembly initialization overhead for Tesseract
- Network latency when loading worker scripts from CDN

Optimization recommendations:
- Implement pagination for very large PDFs
- Add progress feedback during long-running operations
- Cache OCR results for repeated processing of same files
- Provide option to skip OCR for users with performance constraints

## Troubleshooting Guide
Common issues and their solutions:

**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)

### Password-Protected PDFs
**Error Message**: "This PDF is password-protected. Please remove the password protection and try again."
**Solution**: Remove password protection using PDF editing software before uploading.

### Image-Based/Scanned PDFs
**Error Message**: "This PDF appears to be image-based or scanned..."
**Solutions**:
1. Use the OCR fallback feature (automatically triggered)
2. Convert to TXT: Open PDF → Select All (Ctrl+A) → Copy → Paste to text editor → Save as .txt
3. Use a PDF with selectable text

### Corrupted or Invalid PDFs
**Error Message**: "This PDF file appears to be corrupted or invalid."
**Solution**: Try opening and resaving the PDF with a PDF viewer/editor.

### Browser Compatibility Issues
**Error Message**: "OCR is not supported in this browser environment"
**Cause**: Missing WebAssembly or Web Worker support
**Solution**: Use a modern browser (Chrome, Firefox, Edge, Safari)

### Large File Size
**Error Message**: "File size exceeds the maximum limit of 10MB"
**Solution**: Compress the PDF or split into smaller documents.

### Network Issues
**Error Message**: "Failed to load OCR engine. Please check your internet connection."
**Cause**: CDN-hosted PDF.js worker failed to load
**Solution**: Check internet connection or implement local worker hosting.

## Conclusion
The PDF Processor system provides a robust solution for extracting text from resume documents with comprehensive fallback mechanisms. By combining native text extraction with OCR capabilities, it handles a wide variety of input formats and conditions. The architecture emphasizes modularity, error resilience, and user guidance through informative error messages. Future improvements could include enhanced performance monitoring, better progress feedback, and expanded language support for OCR operations.

**Referenced Files in This Document**   
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [OCRService.ts](../../src/services/OCRService.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [index.ts](../../src/types/index.ts)