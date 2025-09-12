# File Processing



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
The ai-resume-analyzer application processes various document formats—PDF, DOCX, and TXT—to extract textual content for AI-driven resume analysis. This document details the file processing pipeline, focusing on text extraction mechanisms, structured parsing, fallback OCR for scanned documents, orchestration logic, and real-time progress feedback. The system is designed to handle diverse input types robustly while maintaining performance and usability.

## Project Structure
The project follows a modular, feature-based organization. Key directories include:
- `src/components`: UI components grouped by functionality (upload, analysis, results)
- `src/services`: Business logic and external integrations (AI analysis, OCR)
- `src/utils`: Core utilities for file handling, PDF processing, and session management
- `src/context`: State management using React Context API

File processing logic resides primarily in `src/utils`, with `FileProcessor.ts` acting as the main orchestrator.


```mermaid
graph TB
subgraph "Utilities"
FP[FileProcessor.ts]
PDFP[PDFProcessor.ts]
OCRS[OCRService.ts]
end
subgraph "Components"
Upload[FileUpload.tsx]
Preview[FilePreview.tsx]
Progress[AnalysisProgress.tsx]
end
subgraph "Services"
AI[AIResumeAnalyzer.ts]
end
Upload --> FP
FP --> PDFP
FP --> OCRS
FP --> Progress
PDFP --> OCRS
FP --> AI
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [OCRService.ts](../../src/services/OCRService.ts)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)

## Core Components
The file processing pipeline consists of several key components:
- **FileProcessor**: Detects file type and routes to appropriate extractor
- **PDFProcessor**: Parses structured PDFs using unpdf; delegates to OCRService for image-based PDFs
- **OCRService**: Extracts text from scanned/image-based documents using OCR
- **LazyFileProcessor**: Handles large files with lazy loading to reduce memory pressure
- **AnalysisProgress**: Provides real-time feedback during processing

These components work together to ensure reliable text extraction across diverse resume formats.

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L200)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L150)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L100)

## Architecture Overview
The file processing architecture follows a layered, service-oriented design. Incoming files are first analyzed for format, then processed through specialized extractors. For PDFs, the system attempts structured parsing first, falling back to OCR when necessary. All operations are monitored for progress and errors.


```mermaid
sequenceDiagram
participant UI as "FileUpload Component"
participant FP as "FileProcessor"
participant PDFP as "PDFProcessor"
participant OCR as "OCRService"
participant Progress as "AnalysisProgress"
UI->>FP : uploadFile(file)
FP->>FP : detectFileType(file)
alt TXT File
FP->>FP : readAsText(file)
else DOCX File
FP->>FP : useMammoth(file)
else PDF File
FP->>PDFP : extractText(file)
PDFP->>PDFP : isStructuredPDF()?
alt Yes
PDFP->>PDFP : parseWithUnpdf()
else No
PDFP->>OCR : extractText(file)
end
PDFP-->>FP : extractedText
end
FP->>Progress : updateProgress(100%)
FP-->>UI : return {text, metadata}
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L25-L180)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L30-L120)
- [OCRService.ts](../../src/services/OCRService.ts#L15-L60)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx#L10-L50)

## Detailed Component Analysis

### FileProcessor Analysis
The `FileProcessor` class is responsible for format detection, extraction routing, and error handling. It supports three primary formats:
- **TXT**: Read directly using browser FileReader API
- **DOCX**: Processed using Mammoth.js for clean text extraction
- **PDF**: Delegated to PDFProcessor for deeper analysis

It implements robust error handling and timeout mechanisms to prevent application hangs.


```mermaid
flowchart TD
Start([Start Processing]) --> Detect["Detect File Type"]
Detect --> IsTXT{"Is TXT?"}
IsTXT --> |Yes| ReadTXT["Read via FileReader"]
Detect --> IsDOCX{"Is DOCX?"}
IsDOCX --> |Yes| UseMammoth["Extract with Mammoth"]
Detect --> IsPDF{"Is PDF?"}
IsPDF --> |Yes| CallPDFP["Call PDFProcessor"]
CallPDFP --> Result["Get Text Result"]
ReadTXT --> Result
UseMammoth --> Result
Result --> Success["Return Extracted Text"]
Detect --> |Unknown| Fail["Throw Error"]
Fail --> Error["Handle Error"]
Success --> End([End])
Error --> End
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L40-L160)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L200)

### PDFProcessor Analysis
The `PDFProcessor` handles PDF-specific logic, using `unpdf` for structured content extraction. It analyzes document structure to determine if text is selectable or if the document is image-based (scanned). In the latter case, it invokes `OCRService` as a fallback.

Key methods:
- `extractText()`: Main entry point
- `isStructuredPDF()`: Heuristic analysis of content streams
- `parseWithUnpdf()`: Structured parsing
- `fallbackToOCR()`: Invokes OCR when needed


```mermaid
classDiagram
class PDFProcessor {
+extractText(file : File) : Promise~string~
-isStructuredPDF(pdfBytes : Uint8Array) : Promise~boolean~
-parseWithUnpdf(file : File) : Promise~string~
-fallbackToOCR(file : File) : Promise~string~
}
class OCRService {
+extractText(imageData : Uint8Array) : Promise~string~
}
PDFProcessor --> OCRService : "uses"
```


**Diagram sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L15-L90)
- [OCRService.ts](../../src/services/OCRService.ts#L5-L25)

**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L150)

### AnalysisProgress Analysis
The `AnalysisProgress` component provides real-time feedback during file processing. It integrates with the processing pipeline to display:
- Percentage completion
- Current processing stage
- Estimated time remaining (if available)

It uses React state and context to stay synchronized with the processing backend.


```mermaid
sequenceDiagram
participant FP as "FileProcessor"
participant Context as "AnalysisContext"
participant UI as "AnalysisProgress UI"
FP->>Context : setProgress(25, "Parsing PDF")
Context->>UI : Render 25% with label
FP->>Context : setProgress(75, "Extracting Text")
Context->>UI : Render 75% with label
FP->>Context : setProgress(100, "Complete")
Context->>UI : Hide progress bar
```


**Diagram sources**
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx#L20-L80)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L15-L40)

**Section sources**
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx#L1-L100)

## Dependency Analysis
The file processing pipeline has a clear dependency hierarchy:
- `FileProcessor` depends on `PDFProcessor` and `OCRService`
- `PDFProcessor` depends on `OCRService` for fallback
- Both utilities depend on browser APIs for file reading
- `AnalysisProgress` depends on `AnalysisContext` for state

No circular dependencies exist, ensuring maintainability.


```mermaid
graph LR
A[FileProcessor] --> B[PDFProcessor]
A --> C[OCRService]
B --> C
A --> D[Browser FileReader]
E[AnalysisProgress] --> F[AnalysisContext]
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L10-L30)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L5-L15)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L10)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L20)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L200)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L150)
- [OCRService.ts](../../src/services/OCRService.ts#L1-L100)

## Performance Considerations
The system addresses performance challenges through several strategies:
- **Memory Management**: `LazyFileProcessor` streams large files to avoid memory overflow
- **Timeout Handling**: Operations time out after 30 seconds to prevent UI freezing
- **Progressive Loading**: Large PDFs are processed in chunks
- **Caching**: Extracted text is cached in session storage
- **Error Resilience**: Corrupted files trigger graceful fallbacks or clear error messages

For very large files (>10MB), the system may prompt users to upload smaller versions or use plain text alternatives.

**Section sources**
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L1-L80)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L100-L150)
- [sessionUtils.ts](../../src/utils/sessionUtils.ts#L5-L25)

## Troubleshooting Guide
Common issues and solutions:

**Encoding Problems**
- Symptom: Garbled text in output
- Solution: Ensure UTF-8 encoding; use `TextDecoder` with proper encoding detection

**Image-Based PDFs**
- Symptom: No text extracted from PDF
- Solution: System automatically falls back to OCR; ensure OCR service is available

**Timeout Scenarios**
- Symptom: Processing hangs or fails
- Solution: Implement timeout with retry logic; inform user of large file limitations

**Corrupted Files**
- Symptom: Parsing errors or crashes
- Solution: Wrap extraction in try-catch; provide user-friendly error messages

**Missing Text in DOCX**
- Symptom: Mammoth fails to extract content
- Solution: Validate DOCX structure; fallback to alternative converters if available

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L150-L180)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L100-L130)
- [OCRTest.ts](../../src/utils/OCRTest.ts#L1-L40)

## Conclusion
The ai-resume-analyzer's file processing pipeline effectively handles diverse resume formats through a modular, resilient architecture. By combining structured parsing with OCR fallbacks and real-time progress tracking, it delivers reliable text extraction while maintaining a responsive user experience. Future improvements could include enhanced OCR accuracy, better handling of password-protected PDFs, and support for additional formats like RTF or ODT.

**Referenced Files in This Document**   
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [OCRService.ts](../../src/services/OCRService.ts)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts)