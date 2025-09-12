# OCR Service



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
The OCR Service is a critical component of the AI Resume Analyzer application, responsible for extracting text from scanned resumes and image-based PDFs. When traditional text extraction methods fail due to non-selectable content, the service seamlessly falls back to Optical Character Recognition (OCR) using Tesseract.js. This documentation provides a comprehensive analysis of the OCRService class, detailing its initialization, image preprocessing pipeline, integration with Tesseract.js, and error handling mechanisms. The service supports multiple languages with English as the primary language and includes confidence scoring for recognized text segments. It is designed to handle low-quality scans and provides fallback strategies for corrupted images or failed recognition attempts.

## Project Structure
The OCR Service is located within the services directory of the application and works in conjunction with utility components in the utils directory. The project follows a modular architecture with clear separation of concerns between components, services, and utilities.


```mermaid
graph TB
subgraph "Services"
OCR[OCRService.ts]
PDF[PDFProcessor.ts]
end
subgraph "Utils"
FileProcessor[FileProcessor.ts]
OCRTest[OCRTest.ts]
end
subgraph "Types"
Types[index.ts]
end
FileProcessor --> OCR
FileProcessor --> PDF
OCR --> Types
FileProcessor --> Types
OCRTest --> OCR
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [index.ts](../../src/types/index.ts)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)

## Core Components
The core functionality of the OCR system revolves around the OCRService class, which provides methods for processing both PDF and image files. The service implements a singleton pattern to manage worker instances efficiently and includes comprehensive error handling for various failure scenarios. Key components include the PDF processing pipeline, image-to-text conversion, and worker lifecycle management.

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Architecture Overview
The OCR Service architecture follows a layered approach with distinct components for file processing, text extraction, and OCR operations. The system integrates PDF.js for PDF rendering and Tesseract.js for OCR, with a fallback mechanism that first attempts traditional text extraction before resorting to OCR.


```mermaid
graph TD
A[File Upload] --> B{File Type?}
B --> |PDF| C[Attempt Text Extraction]
B --> |Image| D[Direct OCR Processing]
C --> E{Sufficient Text?}
E --> |Yes| F[Return Extracted Text]
E --> |No| G[Convert PDF to Images]
G --> H[Perform OCR on Images]
H --> I[Aggregate Results]
I --> J[Return OCR Text]
D --> K[Perform OCR]
K --> L[Return OCR Text]
style C fill:#f9f,stroke:#333
style G fill:#f9f,stroke:#333
style H fill:#f9f,stroke:#333
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Detailed Component Analysis

### OCRService Class Analysis
The OCRService class implements a singleton pattern to ensure a single instance manages all OCR operations. It maintains a map of active workers to prevent resource leaks and provides methods for processing both PDF and image files.


```mermaid
classDiagram
class OCRService {
-static instance : OCRService
-workers : Map<string, Tesseract.Worker>
+getInstance() : OCRService
+processPDF(file : File, options : PDFProcessingOptions) : Promise<ProcessingResult>
+processImage(file : File, ocrOptions : OCROptions, onProgress : (progress : OCRProgress) => void) : Promise<ProcessingResult>
+cleanup() : Promise<void>
+isSupported() : boolean
+getSupportedLanguages() : string[]
}
class TesseractWorker {
+recognize(imageData : string) : Promise<RecognitionResult>
+setParameters(params : object) : Promise<void>
+terminate() : Promise<void>
}
OCRService --> TesseractWorker : "uses"
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

#### PDF Processing Workflow
The PDF processing workflow follows a two-step approach: first attempting traditional text extraction, then falling back to OCR if necessary. This ensures optimal performance for text-based PDFs while maintaining compatibility with scanned documents.


```mermaid
sequenceDiagram
participant Client
participant OCRService
participant PDFJS
participant Tesseract
Client->>OCRService : processPDF(file, options)
OCRService->>PDFJS : extractTextFromPDF(file)
PDFJS-->>OCRService : textResult
OCRService->>OCRService : Check text length > 50
alt Sufficient text
OCRService-->>Client : Return text_extraction result
else Insufficient text
OCRService->>PDFJS : Convert PDF pages to images
PDFJS-->>OCRService : Canvas elements
OCRService->>Tesseract : performOCROnImage(imageData)
Tesseract-->>OCRService : OCR result
OCRService->>OCRService : Aggregate results
OCRService-->>Client : Return OCR result
end
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

### FileProcessor Integration
The FileProcessor class serves as the primary interface for file processing in the application and integrates with the OCRService when traditional text extraction fails. This integration enables the application to handle various file types including PDF, DOCX, and TXT.


```mermaid
sequenceDiagram
participant FileProcessor
participant OCRService
participant PDFProcessor
FileProcessor->>FileProcessor : processFile(file)
alt PDF file
FileProcessor->>PDFProcessor : extractText(file)
PDFProcessor-->>FileProcessor : Extraction result
alt Extraction failed or minimal text
FileProcessor->>OCRService : processPDF(file)
OCRService-->>FileProcessor : OCR result
end
else DOCX/TXT file
FileProcessor->>FileProcessor : Process accordingly
end
FileProcessor-->>Client : Final result
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Dependency Analysis
The OCR Service has several key dependencies that enable its functionality. These include external libraries for PDF processing and OCR, as well as internal type definitions that ensure type safety across the application.


```mermaid
graph LR
A[OCRService] --> B[pdfjs-dist]
A --> C[tesseract.js]
A --> D[Types]
E[FileProcessor] --> A
F[OCRTest] --> A
A --> G[FileReader]
A --> H[Canvas API]
style B fill:#ccf,stroke:#333
style C fill:#ccf,stroke:#333
style D fill:#cfc,stroke:#333
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)
- [package.json](../../package.json)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Performance Considerations
The OCR Service implements several performance optimizations to balance accuracy and processing speed. Running OCR in-browser avoids server-side processing costs but requires careful memory management, especially for large documents. The service uses dynamic imports to reduce initial bundle size and manages worker pools to prevent resource exhaustion.

Key performance considerations include:
- **Worker Management**: The service maintains a map of active workers and ensures proper cleanup to prevent memory leaks
- **Image Scaling**: The imageScale parameter (default: 2.0) balances image quality and processing time
- **Progress Reporting**: The onProgress callback provides real-time feedback during processing
- **Memory Usage**: Large documents may require significant memory for canvas operations
- **Network Dependencies**: Tesseract.js models are loaded from CDN, requiring internet connectivity

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Troubleshooting Guide
The OCR Service includes comprehensive error handling for various failure scenarios. Common issues and their solutions include:

**Browser Compatibility Issues**
- **Error**: "OCR requires WebAssembly support"
- **Solution**: Use a modern browser that supports WebAssembly (Chrome, Firefox, Edge, Safari 14+)

**Network Issues**
- **Error**: "Failed to load OCR engine"
- **Solution**: Check internet connection; the service requires online access to load Tesseract.js models

**File Quality Issues**
- **Error**: "No readable text found in PDF"
- **Solution**: Ensure scanned documents have sufficient resolution (300 DPI recommended) and good contrast

**Resource Limitations**
- **Error**: "Failed to initialize OCR engine"
- **Solution**: Refresh the page to clear any stuck workers; close other memory-intensive applications

The service also provides specific error messages through its error handling mechanism, helping users understand and resolve issues:


```mermaid
flowchart TD
Start([Error Occurs]) --> CheckType["Check Error Type"]
CheckType --> |Failed to fetch| NetworkError["Display: 'Check internet connection'"]
CheckType --> |WebAssembly| BrowserError["Display: 'Use modern browser'"]
CheckType --> |OCR not supported| EnvironmentError["Display: 'Browser lacks required features'"]
CheckType --> |Other| GenericError["Display: 'Processing failed'"]
NetworkError --> End
BrowserError --> End
EnvironmentError --> End
GenericError --> End
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L331)

## Conclusion
The OCR Service provides a robust solution for extracting text from scanned resumes and image-based PDFs, implementing a sophisticated fallback mechanism that prioritizes performance while ensuring compatibility with various document types. By leveraging Tesseract.js for OCR and PDF.js for PDF rendering, the service delivers accurate text extraction capabilities directly in the browser. The architecture emphasizes resource management through worker pooling and proper cleanup, while comprehensive error handling provides clear feedback for users. The integration with FileProcessor enables seamless processing across different file formats, making it a critical component of the AI Resume Analyzer application.

**Referenced Files in This Document**   
- [OCRService.ts](../../src/services/OCRService.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [index.ts](../../src/types/index.ts)
- [OCRTest.ts](../../src/utils/OCRTest.ts)