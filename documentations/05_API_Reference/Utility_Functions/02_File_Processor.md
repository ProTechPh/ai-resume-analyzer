# File Processor



## Table of Contents
1. [Introduction](#introduction)
2. [Core Functionality](#core-functionality)
3. [Architecture Overview](#architecture-overview)
4. [Detailed Component Analysis](#detailed-component-analysis)
5. [Integration and Usage](#integration-and-usage)
6. [Error Handling and Validation](#error-handling-and-validation)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)

## Introduction
The FileProcessor utility is a core component of the AI Resume Analyzer application, responsible for handling multi-format resume uploads. It provides a unified interface for processing PDF, DOCX, and TXT files, extracting text content, and generating metadata for downstream analysis. The system is designed with modularity, error resilience, and performance optimization in mind, supporting both direct and lazy-loaded processing strategies.

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)

## Core Functionality

### processFile Function Signature
The primary interface for file processing is the `processFile()` method, which handles the complete workflow from file input to text extraction and metadata generation.

**Function Signature**

```typescript
async processFile(file: File): Promise<ProcessedFile>
```


**Parameter Types**
- `file`: File object (browser File API)
  - **name**: string
  - **size**: number (bytes)
  - **type**: string (MIME type)
  - **arrayBuffer()**: Promise<ArrayBuffer>

**Return Type**

```typescript
interface ProcessedFile {
  extractedText: string;
  metadata: ResumeMetadata;
}
```


**Metadata Structure**
- **fileSize**: number (bytes)
- **wordCount**: number
- **pageCount**: number | undefined
- **language**: string ('en' default)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L21-L269)

## Architecture Overview


```mermaid
graph TD
A[UploadPage] --> B[FileUpload]
B --> C[FileProcessor]
C --> D{File Type}
D --> |PDF| E[PDFProcessor]
D --> |DOCX| F[Mammoth Library]
D --> |TXT| G[FileReader API]
E --> H[unpdf]
F --> I[extractRawText]
G --> J[readAsText]
C --> K[Text Cleaning]
K --> L[Metadata Generation]
L --> M[ProcessedFile]
N[LazyFileProcessor] --> C
A --> N
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L1-L39)

## Detailed Component Analysis

### FileProcessor Class Analysis

#### Class Structure and Methods

```mermaid
classDiagram
class FileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : {isValid : boolean, error? : string}
+getSupportedExtensions() : string[]
+getSupportedMimeTypes() : string[]
-extractFromPDF(file : File) : Promise~string~
-extractFromDOCX(file : File) : Promise~string~
-extractFromTXT(file : File) : Promise~string~
-cleanExtractedText(text : string) : string
-generateMetadata(file : File) : ResumeMetadata
-estimatePageCount(file : File) : number | undefined
-countWords(text : string) : number
-formatFileSize(bytes : number) : string
}
class PDFProcessor {
+extractText(file : File) : Promise~{text : string, metadata : any}~
+extractWithPDFjs(file : File) : Promise~string~
+isSupported() : boolean
}
class LazyFileProcessor {
+processFile(file : File) : Promise~ProcessedFile~
+validateFile(file : File) : Promise~{isValid : boolean, error? : string}~
-getFileProcessor() : Promise~FileProcessor~
}
FileProcessor --> PDFProcessor : "uses"
LazyFileProcessor --> FileProcessor : "lazy loads"
FileProcessor --> "mammoth" : "dynamic import"
FileProcessor --> "FileReader" : "browser API"
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L21-L269)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L5-L35)

### Processing Workflow


```mermaid
sequenceDiagram
participant UI as "UploadPage"
participant FP as "FileProcessor"
participant PP as "PDFProcessor"
participant Mammoth as "mammoth"
UI->>FP : processFile(resume.pdf)
FP->>FP : generateMetadata()
FP->>FP : switch(file.type)
FP->>PP : extractText(file)
PP->>PP : arrayBuffer()
PP->>PP : extractText() via unpdf
PP-->>FP : {text, metadata}
FP->>FP : cleanExtractedText()
FP->>FP : countWords()
FP->>FP : update metadata
FP-->>UI : {extractedText, metadata}
Note over FP,PP : PDF processing with error handling
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L21-L269)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)

### File Type Detection and Processing


```mermaid
flowchart TD
Start([File Upload]) --> DetectType["Detect File Type"]
DetectType --> PDF{"MIME: application/pdf?"}
PDF --> |Yes| ProcessPDF["Process with PDFProcessor"]
DetectType --> DOCX{"MIME: application/vnd.openxmlformats...?"}
DOCX --> |Yes| ProcessDOCX["Load mammoth dynamically"]
DOCX --> |Yes| ExtractDOCX["Extract text with mammoth"]
DetectType --> TXT{"MIME: text/plain?"}
TXT --> |Yes| ProcessTXT["Process with FileReader"]
DetectType --> Unsupported["Throw Unsupported Type Error"]
ProcessPDF --> Clean["Clean Text"]
ExtractDOCX --> Clean
ProcessTXT --> Clean
Clean --> Validate["Validate Text Content"]
Validate --> |Empty| Error["Throw No Text Error"]
Validate --> |Valid| Metadata["Update Metadata"]
Metadata --> Return["Return ProcessedFile"]
style Start fill:#f9f,stroke:#333
style Return fill:#bbf,stroke:#333
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L21-L269)

## Integration and Usage

### UploadPage Integration
The FileProcessor is integrated into the UploadPage component through the analysis context, enabling seamless file processing and state management.


```mermaid
sequenceDiagram
participant User
participant UploadPage
participant FileUpload
participant FileProcessor
participant Context
User->>UploadPage : Navigate to /upload
UploadPage->>FileUpload : Render component
User->>FileUpload : Drop resume file
FileUpload->>FileProcessor : onFileSelect(file)
FileProcessor->>FileProcessor : validateFile()
FileProcessor->>FileProcessor : processFile()
FileProcessor-->>FileUpload : ProcessedFile
FileUpload-->>UploadPage : Success callback
UploadPage->>Context : uploadFile(file)
Context-->>UploadPage : Update state
UploadPage-->>User : Show success toast
```


**Section sources**
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L167)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L219)

### Usage Examples

**Direct Usage**

```typescript
import { fileProcessor } from '../utils/FileProcessor';

const handleFile = async (file: File) => {
  try {
    const result = await fileProcessor.processFile(file);
    console.log('Extracted text:', result.extractedText);
    console.log('Word count:', result.metadata.wordCount);
  } catch (error) {
    console.error('Processing failed:', error.message);
  }
};
```


**Lazy-Loaded Usage**

```typescript
import { lazyFileProcessor } from '../utils/LazyFileProcessor';

const handleFile = async (file: File) => {
  try {
    const result = await lazyFileProcessor.processFile(file);
    // Handle result
  } catch (error) {
    // Handle error
  }
};
```


**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L272-L272)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L38-L38)

## Error Handling and Validation

### Validation Process
The FileProcessor includes comprehensive validation to ensure file integrity and compatibility.

**Validation Rules**
- **Size Limit**: Maximum 10MB
- **Supported Types**: PDF, DOCX, DOC, TXT
- **Empty Files**: Rejected immediately
- **Corrupted Files**: Detected during processing

**Validation Response Structure**

```typescript
{
  isValid: boolean;
  error?: string; // Present when isValid is false
}
```


### Error Handling Strategy
The system implements a multi-layered error handling approach with user-friendly messages.


```mermaid
flowchart TD
A[Processing Error] --> B{Error Type}
B --> |PDF Specific| C["Password-protected PDF"]
B --> |PDF Specific| D["Image-based/scanned PDF"]
B --> |PDF Specific| E["Corrupted PDF"]
B --> |DOCX Specific| F["Mammoth loading failed"]
B --> |General| G["Unsupported file type"]
B --> |General| H["Empty file content"]
C --> I["This PDF is password-protected. Please remove the password protection and try again."]
D --> J["This PDF appears to be image-based or scanned. Please convert to TXT format."]
E --> K["This PDF file appears to be corrupted or invalid. Please try with a different PDF file."]
F --> L["DOCX processing is currently unavailable. Please convert your resume to PDF or TXT format."]
G --> M["File type is not supported. Please upload PDF, DOCX, or TXT files."]
H --> N["No text content could be extracted from the file"]
style I fill:#ffebee,stroke:#c62828
style J fill:#ffebee,stroke:#c62828
style K fill:#ffebee,stroke:#c62828
style L fill:#ffebee,stroke:#c62828
style M fill:#ffebee,stroke:#c62828
style N fill:#ffebee,stroke:#c62828
```


**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L21-L269)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)

## Performance Considerations

### Lazy Loading Strategy
The LazyFileProcessor implements code splitting to optimize bundle size and initial load performance.

**Benefits**
- **Reduced Initial Bundle Size**: Heavy dependencies (mammoth) loaded only when needed
- **Faster Initial Load**: Critical path components load faster
- **Memory Efficiency**: Resources allocated only during actual processing

**Implementation**

```typescript
private async getFileProcessor() {
  if (!this.fileProcessor) {
    const { default: FileProcessor } = await import('./FileProcessor');
    this.fileProcessor = new FileProcessor();
  }
  return this.fileProcessor;
}
```


### Memory and Performance Optimization
The system includes several performance optimizations:

**Text Processing**
- **Streaming**: Uses browser-native FileReader for TXT files
- **Buffer Management**: Processes files as ArrayBuffers to minimize memory overhead
- **Text Cleaning**: Efficient regex operations with caching

**Large File Handling**
- **Size Limits**: 10MB maximum prevents memory exhaustion
- **Progressive Processing**: PDF pages processed sequentially
- **Error Recovery**: Failed processing doesn't crash the application

**Section sources**
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L5-L35)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L21-L269)

## Troubleshooting Guide

### Common Issues and Solutions

**Issue: PDF Processing Fails**
- **Symptoms**: "PDF processing failed" error
- **Causes**: 
  - Image-based/scanned PDF
  - Password-protected PDF
  - Corrupted file
- **Solutions**:
  - Convert to TXT: Open PDF → Select All → Copy → Paste to text editor → Save as .txt
  - Use a different PDF with selectable text
  - Remove password protection

**Issue: DOCX Processing Unavailable**
- **Symptoms**: "DOCX processing is currently unavailable" error
- **Causes**: 
  - Dynamic import of mammoth failed
  - Network issues during loading
- **Solutions**:
  - Convert to PDF or TXT format
  - Check internet connection
  - Retry the upload

**Issue: No Text Extracted**
- **Symptoms**: "No text content could be extracted" error
- **Causes**:
  - File contains only images
  - File is encrypted
  - File is severely corrupted
- **Solutions**:
  - Use a text-based version of the document
  - Manually copy text to a new TXT file
  - Verify file integrity

### Debugging Tips
- **Check Browser Console**: Look for detailed error messages
- **Verify File Properties**: Confirm file size, type, and content
- **Test with Sample Files**: Use known good files to isolate issues
- **Monitor Network Requests**: Ensure dynamic imports are loading correctly

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L21-L269)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)

**Referenced Files in This Document**   
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L1-L86)
- [LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts#L1-L39)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx#L1-L167)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L219)