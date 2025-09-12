# Upload Components



## Table of Contents
1. [Introduction](#introduction)
2. [Core Upload Components Overview](#core-upload-components-overview)
3. [FileUpload Component Implementation](#fileupload-component-implementation)
4. [FilePreview Component Implementation](#filepreview-component-implementation)
5. [Integration with AnalysisContext](#integration-with-analysiscontext)
6. [File Validation and Processing](#file-validation-and-processing)
7. [User Feedback and Accessibility](#user-feedback-and-accessibility)
8. [Security Considerations](#security-considerations)
9. [Responsive Design with Tailwind CSS](#responsive-design-with-tailwind-css)

## Introduction
The upload components in the AI Resume Analyzer application provide a user-friendly interface for uploading resumes in various formats. These components handle the initial stage of the resume analysis workflow, enabling users to upload their resumes through drag-and-drop functionality or manual file selection. The system supports PDF, DOCX, and TXT file formats with client-side validation to ensure file compatibility and optimal processing. This documentation details the implementation of the FileUpload and FilePreview components, their integration with the application's state management system, and the various features that enhance user experience and accessibility.

## Core Upload Components Overview
The upload functionality is implemented through two primary components: FileUpload and FilePreview. These components work together to provide a seamless user experience from file selection to analysis initiation. The FileUpload component handles the initial file selection and validation, while the FilePreview component displays file metadata and allows users to confirm or reject the uploaded file before analysis begins.


```mermaid
graph TD
A[User Interaction] --> B[FileUpload Component]
B --> C{File Selected?}
C --> |Yes| D[File Validation]
D --> E[Text Extraction]
E --> F[FilePreview Component]
F --> G{User Confirms?}
G --> |Yes| H[Start Analysis]
G --> |No| I[Upload New File]
H --> J[AnalysisContext State Update]
```


**Diagram sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx)

## FileUpload Component Implementation
The FileUpload component implements drag-and-drop functionality using the react-dropzone library, providing an intuitive interface for users to upload their resumes. The component handles various states including idle, uploading, success, and error, providing appropriate visual feedback for each state.

### Drag-and-Drop Functionality
The component uses the useDropzone hook to manage drag-and-drop interactions. When a user drags a file over the drop zone, visual feedback is provided through color changes and icons. The component accepts only specific file types (PDF, DOCX, TXT) and enforces a maximum file size limit.


```mermaid
sequenceDiagram
participant User
participant FileUpload
participant Dropzone
User->>FileUpload : Navigate to upload page
FileUpload->>Dropzone : Initialize with configuration
Dropzone->>FileUpload : Render drop zone with default state
User->>Dropzone : Drag file over drop zone
Dropzone->>FileUpload : Trigger isDragActive state
FileUpload->>Dropzone : Update UI with active state
User->>Dropzone : Drop file
Dropzone->>FileUpload : Call onDrop with accepted files
FileUpload->>FileUpload : Set status to uploading
FileUpload->>Parent : Call onFileSelect with file
Parent->>FileUpload : Process file and return result
alt Success
FileUpload->>FileUpload : Set status to success
else Error
FileUpload->>FileUpload : Set status to error
end
```


**Diagram sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L0-L218)

**Section sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L0-L218)

### File Validation Rules
The FileUpload component implements client-side validation rules to ensure only compatible files are processed:

- **Supported formats**: PDF (.pdf), DOCX (.docx), TXT (.txt)
- **Maximum file size**: Configurable via props (default 10MB)
- **Single file upload**: Only one file can be uploaded at a time
- **File type validation**: MIME type checking in addition to extension validation

The validation is implemented through the accept configuration in the useDropzone hook:


```typescript
accept: {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt']
}
```


### User Feedback Mechanisms
The component provides comprehensive feedback through multiple channels:

- **Visual indicators**: Different icons and colors for various states (success, error, uploading)
- **Status messages**: Clear text messages describing the current state
- **Support information**: Display of supported formats and maximum file size

The getStatusMessage function returns appropriate title and subtitle combinations based on the current state:


```mermaid
flowchart TD
A[Get Status Message] --> B{Upload Status}
B --> |Success| C[File uploaded successfully!]
B --> |Error| D[Upload failed]
B --> |Uploading| E[Processing your resume...]
B --> |Drag Active| F[Drop your resume here]
B --> |Idle| G[Upload your resume]
C --> H[Your resume is ready for analysis]
D --> I[Display error message]
E --> J[Please wait while we extract the text]
F --> K[Release to upload your file]
G --> L[Drag and drop your resume here, or click to browse]
```


**Diagram sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L107-L156)

## FilePreview Component Implementation
The FilePreview component displays detailed information about the uploaded file and provides controls for the user to confirm or reject the file before analysis begins.

### File Metadata Display
The component extracts and displays comprehensive metadata about the uploaded file:

- **File name**: With appropriate icon based on file type
- **File size**: Formatted in human-readable units (Bytes, KB, MB)
- **File type**: MIME type or "Unknown" if not available
- **Word count**: Number of words in the extracted text
- **Character count**: Total number of characters in the extracted text


```mermaid
classDiagram
class FilePreview {
+file : File
+extractedText : string
+onConfirm : () => void
+onReject : () => void
+isLoading : boolean
+formatFileSize(bytes : number) : string
+getFileTypeIcon(fileName : string) : string
+wordCount : number
+charCount : number
}
FilePreview --> File : "displays"
FilePreview --> "Action Buttons" : "contains"
FilePreview --> "Analysis Preview" : "contains"
```


**Diagram sources**
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L0-L149)

**Section sources**
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L0-L149)

### User Interaction Flow
The component provides two primary actions:

- **Confirm**: Initiates the analysis process
- **Reject**: Allows the user to upload a different file

The component also displays a preview of the analysis process, explaining what will happen next:

1. Content Analysis
2. ATS Check
3. Recommendations

## Integration with AnalysisContext
The upload components are tightly integrated with the AnalysisContext for state management and workflow coordination.

### State Updates on Successful Upload
When a file is successfully uploaded, the FileUpload component calls the onFileSelect callback, which is connected to the AnalysisContext's uploadFile function. This triggers a state update that:

- Stores the uploaded file
- Stores the extracted text
- Updates the current step to 'preview'
- Clears any previous errors


```mermaid
sequenceDiagram
participant FileUpload
participant AnalysisContext
participant State
FileUpload->>AnalysisContext : uploadFile(file)
AnalysisContext->>State : SET_FILE action
State->>State : Update state with file and extractedText
State->>State : Set currentStep to 'preview'
State->>State : Clear error
State->>FilePreview : Render with file data
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)

### Error Handling
The components handle various error scenarios:

- **Invalid file formats**: Displayed when a user attempts to upload an unsupported file type
- **Oversized files**: Displayed when a file exceeds the maximum size limit
- **Processing errors**: Displayed when text extraction fails
- **Empty files**: Displayed when a file contains no content

Error messages are passed from the AnalysisContext to the FileUpload component via the error prop, ensuring consistent error handling throughout the application.

## File Validation and Processing
The application implements comprehensive file validation and processing through multiple layers.

### Client-Side Validation
Client-side validation occurs in two places:

1. **FileUpload component**: Uses react-dropzone for initial validation
2. **FileProcessor utility**: Performs additional validation before processing

The FileProcessor.validateFile method checks:

- File size against maximum limit (10MB)
- File type against allowed MIME types
- File is not empty


```typescript
validateFile(file: File): { isValid: boolean; error?: string } {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'text/plain'
  ];
  
  // Validation logic
}
```


**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L200-L250)

### Text Extraction Process
The file processing workflow:

1. Validate file
2. Extract text based on file type
3. Clean and normalize extracted text
4. Generate metadata
5. Return processed file data

Different extraction methods are used for different file types:

- **PDF**: Uses unpdf library for text extraction
- **DOCX**: Uses mammoth library for text extraction
- **TXT**: Uses FileReader API for text reading

## User Feedback and Accessibility
The upload components include several features to enhance accessibility and user experience.

### Screen Reader Support
The components include appropriate ARIA attributes and semantic HTML to ensure accessibility:

- Proper labeling of interactive elements
- Status messages that are announced by screen readers
- Keyboard-navigable controls

### Keyboard Interaction
The components support full keyboard navigation:

- Tab to navigate between interactive elements
- Enter/Space to activate buttons and drop zone
- No reliance on mouse-only interactions

### Visual Feedback
Comprehensive visual feedback is provided through:

- Color-coded states (green for success, red for error)
- Animated loading indicators
- Clear status messages
- Iconography that reinforces text messages

## Security Considerations
The application implements several security measures to protect user data and prevent common vulnerabilities.

### Client-Side File Type Validation
While client-side validation can be bypassed, it provides a first line of defense:

- MIME type checking
- File extension validation
- File size limits

### XSS Protection
When rendering file content, the application takes precautions to prevent XSS attacks:

- Text content is displayed as plain text, not HTML
- No direct rendering of file content without sanitization
- Use of React's built-in XSS protection for text rendering

### Data Privacy
The application emphasizes data privacy:

- Clear privacy notice displayed during upload
- Statement that resume data is not stored permanently
- Focus on secure processing of sensitive information

## Responsive Design with Tailwind CSS
The upload components use Tailwind CSS for responsive design, ensuring optimal display across different device sizes.

### Mobile-First Approach
The components are designed with a mobile-first approach:

- Touch-friendly tap targets
- Vertical layout on small screens
- Horizontal layout on larger screens

### Responsive Layouts
The components adapt to different screen sizes:

- File information grid changes from 2 to 4 columns based on screen width
- Action buttons stack vertically on small screens, display horizontally on larger screens
- Text truncation for long file names


```mermaid
flowchart TD
A[Screen Size] --> B{Small Screen?}
B --> |Yes| C[Vertical Layout]
B --> |No| D{Medium Screen?}
D --> |Yes| E[2-Column Grid]
D --> |No| F[4-Column Grid]
C --> G[Stacked Buttons]
E --> H[Horizontal Buttons]
F --> H
```


**Diagram sources**
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L43-L78)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L158-L193)

**Referenced Files in This Document**   
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [index.ts](../../src/types/index.ts)