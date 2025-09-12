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
The OCR Service is a critical component of the AI Resume Analyzer application, responsible for extracting text from scanned PDFs and image-based documents using Tesseract.js. When standard PDF text extraction fails due to non-selectable content, this service acts as a fallback mechanism by converting PDF pages into images and applying Optical Character Recognition (OCR). The system intelligently detects when OCR is necessary based on the quality and quantity of extracted text, ensuring maximum compatibility across various document types. This documentation provides a comprehensive analysis of the OCRService implementation, its integration with other components, preprocessing techniques, confidence scoring, and performance considerations.

## Project Structure
The project follows a modular architecture with clear separation of concerns. The OCR-related functionality is distributed across multiple directories, primarily within `src/services` and `src/utils`. The core OCR logic resides in the `OCRService.ts` file, while supporting utilities for file and PDF processing are located in the `utils` directory. Type definitions are centralized in `src/types/index.ts`, providing a consistent interface across the application.


```mermaid
graph TB
subgraph "Services"
OCR[OCRService.ts]
AI[AIResumeAnalyzer.ts]
API[APIClient.ts]
end
subgraph "Utils"
PDF[PDFProcessor.ts]
File[FileProcessor.ts]
OCRUtil[OCRTest.ts]
end
subgraph "Types"
Types[index.ts]
end
OCR --> PDF
File --> PDF
OCR --> Types
File --> Types
PDF --> Types
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [index.ts](../../src/types/index.ts#L298-L344)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Core Components
The OCR system consists of three primary components: the OCRService for performing OCR operations, the PDFProcessor for initial text extraction attempts, and the FileProcessor for orchestrating file processing across different formats. These components work together to ensure reliable text extraction from resumes regardless of their format or quality.

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Architecture Overview
The OCR architecture follows a fallback pattern where the system first attempts traditional text extraction before resorting to OCR processing. This approach optimizes performance by avoiding computationally expensive OCR operations when simpler methods suffice. The architecture leverages PDF.js for PDF rendering and Tesseract.js for OCR, both running in the browser environment using WebAssembly and Web Workers.


```mermaid
sequenceDiagram
participant FP as FileProcessor
participant PP as PDFProcessor
participant OS as OCRService
participant PDFJS as PDF.js
participant TESS as Tesseract.js
FP->>PP : extractText(file)
PP->>PDFJS : getDocument(arrayBuffer)
PDFJS-->>PP : PDF object
loop For each page
PP->>PDFJS : getPage(i)
PDFJS-->>PP : Page object
PP->>PDFJS : getTextContent()
PDFJS-->>PP : Text content
end
PP-->>FP : {text, metadata}
alt Text extraction successful
FP-->>Application : Return extracted text
else Text extraction failed
FP->>OS : processPDF(file)
OS->>PDFJS : getDocument(arrayBuffer)
PDFJS-->>OS : PDF object
loop For each page
OS->>PDFJS : getPage(pageNum)
PDFJS-->>OS : Page object
OS->>PDFJS : render(canvas)
PDFJS-->>OS : Rendered page
OS->>TESS : recognize(imageData)
TESS-->>OS : {text, confidence}
end
OS-->>FP : {text, method : 'ocr', confidence}
FP-->>Application : Return OCR result
end
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Detailed Component Analysis

### OCRService Analysis
The OCRService class implements a singleton pattern to manage OCR operations efficiently across the application. It handles both PDF and image file processing, with comprehensive error handling and progress reporting capabilities.

#### Class Diagram

```mermaid
classDiagram
class OCRService {
-static instance : OCRService
-workers : Map~string, Worker~
+getInstance() : OCRService
+processPDF(file : File, options : PDFProcessingOptions) : Promise~ProcessingResult~
+processImage(file : File, ocrOptions : OCROptions, onProgress : (progress : OCRProgress) => void) : Promise~ProcessingResult~
+cleanup() : Promise~void~
+static isSupported() : boolean
+static getSupportedLanguages() : string[]
}
class PDFProcessingOptions {
+enableOCR : boolean
+ocrOptions? : OCROptions
+imageScale? : number
+onProgress? : (progress : OCRProgress) => void
}
class ProcessingResult {
+text : string
+method : 'text_extraction' | 'ocr'
+confidence? : number
+pageCount? : number
+processingTime : number
}
class OCROptions {
+language? : string
+psm? : number
+oem? : number
+preserveInterword? : boolean
}
class OCRProgress {
+status : 'recognizing text' | 'processing image' | 'completed'
+progress : number
}
OCRService --> PDFProcessingOptions : "uses"
OCRService --> ProcessingResult : "returns"
OCRService --> OCROptions : "uses"
OCRService --> OCRProgress : "uses"
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [index.ts](../../src/types/index.ts#L298-L344)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [index.ts](../../src/types/index.ts#L298-L344)

#### Initialization Process
The OCRService initializes with a static worker configuration for PDF.js, loading the worker script from a CDN:


```typescript
GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`;
```


This setup enables PDF rendering capabilities required for converting PDF pages to images before OCR processing. The service uses dynamic imports for Tesseract.js to avoid bundling issues during build time.

#### Language Support
The service supports multiple languages through Tesseract.js models. The `getSupportedLanguages()` method returns an array of available language codes:


```typescript
public static getSupportedLanguages(): string[] {
  return [
    'eng', 'chi_sim', 'chi_tra', 'fra', 'deu', 'ita', 'jpn', 'kor', 
    'por', 'rus', 'spa', 'ara', 'hin', 'tha', 'vie'
  ];
}
```


This allows the application to potentially support international resumes with appropriate language detection and selection.

#### Image Preprocessing Steps
When processing PDFs, the service converts each page to an image using PDF.js rendering capabilities:

1. Create a canvas element with dimensions based on the PDF page viewport
2. Render the PDF page to the canvas using specified scale (default 2.0)
3. Convert the canvas to a PNG data URL for OCR processing

The image scale parameter can be adjusted through `imageScale` in processing options to balance quality and performance.

#### Confidence Scoring
The service calculates an average confidence score across all pages:


```typescript
return {
  text: fullText.trim(),
  confidence: totalConfidence / pageCount,
  pageCount
};
```


Each page's OCR result contributes to the total confidence, providing a measure of extraction reliability that can inform downstream AI analysis.

### FileProcessor Integration
The FileProcessor class integrates with OCRService to determine when OCR is necessary. It first attempts standard text extraction and falls back to OCR when insufficient text is detected.

#### Processing Logic Flow

```mermaid
flowchart TD
Start([Start Processing]) --> CheckType["Check File Type"]
CheckType --> |PDF| ExtractText["Attempt Text Extraction"]
ExtractText --> CheckLength["Check Text Length > 50"]
CheckLength --> |Yes| ReturnText["Return Text Extraction Result"]
CheckLength --> |No| CheckOCR["OCR Enabled?"]
CheckOCR --> |No| Fail["Throw Error"]
CheckOCR --> |Yes| CheckSupport["OCR Supported?"]
CheckSupport --> |No| FailSupport["Throw Browser Support Error"]
CheckSupport --> |Yes| PerformOCR["Perform OCR Processing"]
PerformOCR --> ReturnOCR["Return OCR Result"]
ReturnText --> End([End])
ReturnOCR --> End
Fail --> End
FailSupport --> End
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L40-L72)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L58-L97)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L40-L72)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L58-L97)

### Text Normalization for AI Analysis
Extracted text undergoes normalization to ensure consistency for AI analysis:


```typescript
private cleanExtractedText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}
```


This cleaning process:
- Normalizes whitespace sequences
- Reduces excessive line breaks
- Removes non-printable characters
- Trims leading/trailing whitespace

The normalized text provides a consistent input format for the AI analysis engine.

## Dependency Analysis
The OCR system has well-defined dependencies between components, with clear interfaces and minimal coupling.


```mermaid
graph LR
A[FileProcessor] --> B[PDFProcessor]
A --> C[OCRService]
B --> D[unpdf]
C --> E[pdfjs-dist]
C --> F[tesseract.js]
C --> G[Types]
B --> G[Types]
A --> G[Types]
style A fill:#f9f,stroke:#333
style C fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Performance Considerations
OCR processing presents significant performance challenges due to computational intensity and memory usage. The service implements several optimizations to mitigate these issues.

### Large File Handling
For large PDFs, the service processes pages sequentially rather than in parallel to avoid memory overflow:


```typescript
for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
  // Process each page sequentially
  const page = await pdf.getPage(pageNum);
  // ... render and OCR ...
}
```


This approach limits memory consumption by ensuring only one page is rendered at a time.

### Worker Thread Management
The service creates a new Tesseract worker for each OCR operation and terminates it immediately after use:


```typescript
const workerId = `worker_${Date.now()}_${Math.random()}`;
// ... use worker ...
await worker.terminate();
this.workers.delete(workerId);
```


This pattern prevents memory leaks and ensures efficient resource utilization, though it incurs initialization overhead for each operation.

### User Experience Implications
OCR processing time can range from several seconds to minutes depending on document complexity. The service provides progress updates:


```typescript
options.onProgress?.({ 
  status: 'recognizing text', 
  progress: Math.round((pageNum / pageCount) * 90) + 10 
});
```


These updates allow the UI to display meaningful progress indicators, improving perceived performance and user satisfaction.

### Memory Usage
Key memory considerations include:
- Canvas memory for rendered PDF pages
- Image data URLs during OCR processing
- Tesseract worker memory allocation
- Text storage for multi-page documents

The service mitigates memory issues through timely cleanup of workers and temporary objects.

## Troubleshooting Guide
Common OCR issues and their solutions:

### Skewed Images
**Issue**: Text recognition accuracy decreases with skewed document images.
**Solution**: Implement image deskewing algorithms before OCR processing. While not currently implemented, this could be added through Tesseract's page segmentation modes (PSM).

### Low Resolution
**Issue**: Poor quality scans result in low confidence scores and inaccurate text extraction.
**Solution**: Increase the `imageScale` parameter in processing options to improve image resolution. Default is 2.0, but can be increased to 3.0 for better results at the cost of performance.

### Non-Latin Character Sets
**Issue**: Characters from non-Latin scripts may not be recognized correctly.
**Solution**: Ensure the appropriate language model is loaded:

```typescript
const ocrOptions = { language: 'chi_sim' }; // For Simplified Chinese
await ocrService.processPDF(file, { ocrOptions });
```


### Browser Compatibility
**Issue**: OCR fails to initialize in certain browsers.
**Solution**: Verify browser supports required technologies:

```typescript
if (!OCRService.isSupported()) {
  throw new Error('OCR requires WebAssembly and Web Workers support');
}
```

Modern browsers (Chrome, Firefox, Edge, Safari 15+) generally support these features.

### Empty Results
**Issue**: No text is extracted despite visible content.
**Possible Causes**:
1. Password-protected PDFs
2. Corrupted file formats
3. Extremely low-quality scans
4. Unsupported document structures

**Diagnostic Steps**:
1. Verify file can be opened in standard PDF viewers
2. Check console for specific error messages
3. Test with alternative documents
4. Ensure internet connection (for loading Tesseract models)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Conclusion
The OCR Service provides a robust solution for extracting text from scanned resumes and image-based PDFs, serving as a critical fallback when traditional text extraction methods fail. By leveraging Tesseract.js and PDF.js in the browser environment, it enables client-side processing without server dependencies. The service's intelligent fallback mechanism, comprehensive error handling, and progress reporting make it well-suited for production use in the AI Resume Analyzer application. Future enhancements could include image preprocessing (deskewing, contrast enhancement), batch processing optimizations, and improved language detection to further enhance accuracy and user experience.

**Referenced Files in This Document**   
- [OCRService.ts](../../src/services/OCRService.ts#L1-L332)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L85)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [index.ts](../../src/types/index.ts#L298-L344)