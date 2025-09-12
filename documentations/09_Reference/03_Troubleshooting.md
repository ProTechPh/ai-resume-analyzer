# Troubleshooting Guide



## Table of Contents
1. [File Parsing Issues](#file-parsing-issues)
2. [AI Analysis and API Errors](#ai-analysis-and-api-errors)
3. [Display and Rendering Problems](#display-and-rendering-problems)
4. [Session and State Management](#session-and-state-management)
5. [Debugging Techniques](#debugging-techniques)
6. [Performance Issues](#performance-issues)
7. [Known Limitations](#known-limitations)

## File Parsing Issues

This section addresses common problems encountered when parsing PDF, DOCX, and TXT resume files, including diagnostic steps and solutions.

### PDF File Processing Failures

PDF parsing issues typically occur due to file protection, corruption, or format limitations. The application uses the `unpdf` library for text extraction, which has specific requirements.

**Common Error Messages and Solutions:**

- **"This PDF is password-protected"**: The file requires a password to open. Remove password protection using PDF editing software before uploading.
- **"This PDF file appears to be corrupted or invalid"**: The file may be damaged. Try opening and resaving the PDF with a PDF viewer or editor.
- **"This PDF appears to be image-based or scanned"**: The PDF contains images rather than selectable text. Use one of these workarounds:
  1. Convert to TXT: Open PDF → Select All (Ctrl+A) → Copy → Paste into a text editor → Save as .txt
  2. Use OCR processing if available in your browser environment
  3. Use a PDF with selectable text

**Diagnostic Steps:**
1. Check file size and type in browser developer tools
2. Verify the PDF opens correctly in a standard PDF viewer
3. Test with a known good PDF to isolate the issue


```mermaid
flowchart TD
Start([PDF Upload]) --> Validate["Validate File Type and Size"]
Validate --> TypeValid{"PDF Type?"}
TypeValid --> |No| ReturnError["Return Format Error"]
TypeValid --> |Yes| Process["Extract Text with unpdf"]
Process --> Success{"Text Extracted?"}
Success --> |Yes| Clean["Clean and Normalize Text"]
Success --> |No| CheckReason["Check Failure Reason"]
CheckReason --> Password{"Password Protected?"}
CheckReason --> Corrupted{"Corrupted File?"}
CheckReason --> ImageBased{"Image-Based PDF?"}
Password --> HandlePassword["Show Password Protection Message"]
Corrupted --> HandleCorrupted["Show Corrupted File Message"]
ImageBased --> HandleImage["Show OCR/Conversion Instructions"]
Clean --> End([Return Processed Text])
HandlePassword --> End
HandleCorrupted --> End
HandleImage --> End
```


**Diagram sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L0-L84)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L58-L97)

**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts#L0-L84)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L16-L56)

### DOCX File Processing Failures

DOCX parsing uses the `mammoth.js` library to extract raw text content. Issues typically arise from file corruption or unsupported formatting.

**Common Issues:**
- File corruption or incomplete download
- Unsupported DOCX features or complex formatting
- Empty or zero-byte files

**Solutions:**
1. Open the DOCX file in Word or compatible software and save it again
2. Copy the content and paste into a new document
3. Convert to PDF or TXT format as an alternative


```mermaid
sequenceDiagram
participant Upload as FileUpload Component
participant Processor as FileProcessor
participant Mammoth as mammoth.js Library
Upload->>Processor : processFile(file)
Processor->>Processor : validateFile(file)
alt Valid File
Processor->>Mammoth : extractRawText(arrayBuffer)
Mammoth-->>Processor : result.value (text) and messages
alt Warnings Present
Processor->>Processor : console.warn(messages)
end
Processor-->>Upload : ProcessedFile object
else Invalid File
Processor-->>Upload : Error with message
end
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L99-L138)
- [FileUpload.test.tsx](../../src/test/FileUpload.test.tsx)

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L99-L138)

### TXT File Processing Failures

TXT file issues are typically related to encoding or file reading errors.

**Common Error:** "Failed to read text file"
**Causes:**
- File encoding issues (non-UTF-8)
- File permission problems
- Corrupted file system

**Solutions:**
1. Ensure the file is saved with UTF-8 encoding
2. Verify the file can be opened in a text editor
3. Check file permissions and accessibility

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L99-L138)

## AI Analysis and API Errors

This section addresses issues related to AI analysis processing, API communication, and authentication.

### AI Analysis Timeouts

Analysis timeouts occur when the AI processing exceeds the configured timeout limit (default: 120 seconds).

**Causes:**
- Large resume files with extensive content
- Network latency or connectivity issues
- High server load on the Function Network API
- Complex resume formatting requiring extensive processing

**Mitigation Strategies:**
1. **Optimize resume length**: Keep resumes to 1-2 pages
2. **Check network connection**: Ensure stable internet connectivity
3. **Retry the analysis**: Use the retry mechanism built into the application
4. **Monitor API status**: Check the StatusPage for any service outages


```mermaid
sequenceDiagram
participant UI as ResultsPage
participant Context as AnalysisContext
participant Service as AIResumeAnalyzer
participant API as Function Network API
UI->>Context : startAnalysis()
Context->>Service : analyzeResume(extractedText)
Service->>Service : Set timeout (120s)
Service->>API : POST /analyze with resume data
alt API Responds Within Timeout
API-->>Service : Analysis results
Service-->>Context : Return results
Context-->>UI : Update analysis state
else Timeout Occurs
Service->>Service : Reject with timeout error
Service-->>Context : Return timeout error
Context-->>UI : Display timeout message
end
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [APIClient.ts](../../src/services/APIClient.ts)

### API Rate Limiting

The Function Network API enforces rate limits to ensure fair usage across users.

**Symptoms:**
- "Rate limit exceeded" error messages
- Analysis requests failing consistently
- HTTP 429 status codes in network requests

**Solutions:**
1. **Implement retry logic with exponential backoff**: The application automatically retries failed requests
2. **Check API key usage**: Verify your API key's rate limit status on the Function Network dashboard
3. **Upgrade API plan**: Consider upgrading to a higher-tier plan with increased rate limits
4. **Space out requests**: Avoid rapid successive analysis requests

**Section sources**
- [APIClient.ts](../../src/services/APIClient.ts)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)

### Authentication Errors

Authentication issues occur when the Function Network API key is missing, invalid, or improperly configured.

**Common Error Messages:**
- "Missing API key"
- "Invalid API key"
- "Unauthorized access"

**Troubleshooting Steps:**
1. **Verify environment variables**: Ensure `VITE_FXN_API_KEY` is set in your `.env` file
2. **Check key validity**: Confirm the API key is active and has resume analysis permissions
3. **Validate file location**: Ensure the `.env` file is in the project root directory
4. **Restart development server**: After making changes to environment variables

**Configuration Example:**

```env
# Required: Function Network API key for AI analysis
VITE_FXN_API_KEY=your_function_network_api_key_here

# Optional: API timeout configuration
VITE_ANALYSIS_TIMEOUT=120000
```


**Section sources**
- [APIClient.ts](../../src/services/APIClient.ts)
- [.env.example](../../.env.example)

## Display and Rendering Problems

This section addresses issues with score cards, recommendations lists, and layout rendering.

### Score Card Display Issues

Score cards may fail to render or display incorrect values due to data structure problems.

**Common Issues:**
- Missing or null score values
- Incorrect score ranges (not 0-100)
- Layout overflow or truncation

**Debugging Steps:**
1. Check the console for errors related to `ScoreCard.tsx`
2. Verify the analysis results structure in React DevTools
3. Ensure all required score categories are present in the results


```mermaid
classDiagram
class ScoreCard {
+string category
+number score
+string description
+render() : JSX.Element
+validateScore() : boolean
+getScoreColor() : string
}
class ScoreData {
+number overall
+number content
+number formatting
+number ats
+number skills
+number experience
}
ScoreCard --> ScoreData : "displays"
ScoreCard --> AnalysisContext : "consumes state"
```


**Diagram sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [types/index.ts](../../src/types/index.ts)

**Section sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [ScoreCard.test.tsx](../../src/test/ScoreCard.test.tsx)

### Recommendations List Rendering Problems

The recommendations list may not display items or show formatting issues.

**Causes:**
- Empty recommendations array
- Invalid recommendation structure
- CSS styling conflicts
- Responsive layout issues on small screens

**Solutions:**
1. Verify the recommendations data structure contains:
   - priority (high, medium, low)
   - category
   - suggestion text
   - impact level
2. Check for JavaScript errors in the console
3. Inspect CSS classes and responsive breakpoints

**Section sources**
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx)

### Layout Rendering Issues

General layout problems may include misaligned elements, overflow, or responsive design failures.

**Troubleshooting:**
1. Use browser developer tools to inspect problematic elements
2. Check for CSS class conflicts or missing Tailwind classes
3. Verify responsive breakpoints are working correctly
4. Test across different browsers and devices

**Section sources**
- [Layout.tsx](../../src/components/layout/Layout.tsx)
- [tailwind.config.js](../../tailwind.config.js)

## Session and State Management

This section addresses problems with session persistence and state corruption.

### Session Persistence Problems

User sessions may not persist across page refreshes or browser restarts.

**Causes:**
- Browser storage limitations
- Private/incognito mode restrictions
- Storage quota exceeded
- Cross-origin restrictions

**Solutions:**
1. **Check storage availability**: Verify localStorage is accessible
2. **Clear storage quota**: Remove unnecessary data from localStorage
3. **Use persistent storage**: Ensure data is saved with proper expiration
4. **Handle storage errors**: Implement error handling for storage operations


```mermaid
sequenceDiagram
participant UI as UploadPage
participant Context as AnalysisContext
participant Storage as sessionUtils
participant Browser as localStorage
UI->>Context : uploadFile(file)
Context->>Storage : saveSession(state)
Storage->>Browser : setItem("resume_session", serializedState)
alt Storage Successful
Browser-->>Storage : Success
Storage-->>Context : Confirmation
else Storage Failed
Browser-->>Storage : QuotaExceededError
Storage->>Storage : Handle error (fallback to memory)
Storage-->>Context : Warning
end
Context->>UI : Update UI state
```


**Diagram sources**
- [sessionUtils.ts](../../src/utils/sessionUtils.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [sessionUtils.ts](../../src/utils/sessionUtils.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

### State Corruption Issues

Application state may become corrupted, leading to unexpected behavior.

**Symptoms:**
- Inconsistent UI state
- Missing data in context
- Error messages about invalid state
- Components not updating properly

**Prevention and Recovery:**
1. **Validate state updates**: Ensure all state changes follow expected data structures
2. **Implement error boundaries**: Use ErrorBoundary to catch and handle state errors
3. **Provide reset functionality**: Allow users to reset to initial state
4. **Serialize safely**: Use JSON.stringify/parse with error handling

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx)

## Debugging Techniques

This section provides techniques for debugging issues using browser developer tools and React DevTools.

### Browser Developer Tools

Effective debugging requires proficiency with browser developer tools.

**Key Features to Use:**
- **Console tab**: View error messages, warnings, and log statements
- **Network tab**: Monitor API requests and responses
- **Application tab**: Inspect localStorage and sessionStorage
- **Elements tab**: Examine HTML structure and CSS styles

**Diagnostic Commands:**

```javascript
// Check localStorage contents
console.log('Session data:', localStorage.getItem('resume_session'));

// View environment variables
console.log('API Base URL:', import.meta.env.VITE_API_BASE_URL);

// Test file validation
const fileProcessor = new FileProcessor();
console.log('Supported types:', fileProcessor.getSupportedMimeTypes());
```


**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [sessionUtils.ts](../../src/utils/sessionUtils.ts)

### React DevTools

React DevTools provide insight into component state and props.

**Key Features:**
- **Component tree inspection**: View the hierarchy of React components
- **Props and state inspection**: Examine current values of component state
- **Profiler**: Analyze component rendering performance
- **Hooks inspection**: View values of custom hooks

**Debugging Workflow:**
1. Install React DevTools browser extension
2. Open DevTools and select the "Components" tab
3. Navigate to key components like AnalysisContext or ResultsPage
4. Inspect state values and props to identify issues

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx)

### Error Message Interpretation

Understanding error messages is crucial for effective troubleshooting.

**ErrorBoundary Handling:**
The application uses ErrorBoundary to catch and display errors gracefully.

**Common Error Types:**
- **File processing errors**: Related to file format, size, or content
- **API communication errors**: Network issues or server errors
- **State management errors**: Invalid state updates or context issues
- **Rendering errors**: JSX or component lifecycle problems

**Console Log Patterns:**
- `PDF processing failed:` - Indicates PDF extraction issues
- `DOCX extraction warnings:` - Non-fatal DOCX processing issues
- `Analysis timeout:` - AI processing exceeded time limit
- `Storage error:` - LocalStorage operation failed

**Section sources**
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx)
- [console.log statements throughout codebase]

## Performance Issues

This section addresses slow analysis performance and high memory usage.

### Slow Analysis Performance

Analysis may be slow due to various factors affecting processing time.

**Optimization Strategies:**
1. **Reduce file size**: Keep resumes concise (1-2 pages)
2. **Use simple formatting**: Avoid complex layouts and graphics
3. **Ensure good network connection**: Analysis requires API communication
4. **Close unnecessary browser tabs**: Free up system resources

**Performance Monitoring:**
The application logs processing times to the console:

```javascript
console.log('PDF processed successfully:', text.length, 'characters from', totalPages, 'pages');
console.log('Analysis completed in:', completionTime, 'ms');
```


**Section sources**
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)

### High Memory Usage

Memory issues may occur with large files or prolonged application use.

**Causes:**
- Large PDF files with embedded images
- Multiple concurrent analysis operations
- Memory leaks in JavaScript code
- Browser memory limitations

**Solutions:**
1. **Process one file at a time**: Avoid concurrent analyses
2. **Clear completed analyses**: Free up memory after analysis
3. **Monitor browser memory**: Use Chrome DevTools Memory tab
4. **Restart browser**: Periodically restart to clear memory

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

## Known Limitations

This section documents known limitations in OCR processing and edge cases in text extraction.

### OCR Processing Limitations

Optical Character Recognition has several constraints.

**Current Limitations:**
- **Browser support**: OCR may not be available in all browser environments
- **Processing time**: OCR is significantly slower than text extraction
- **Accuracy**: OCR accuracy depends on image quality and font clarity
- **Resource intensive**: Requires substantial CPU and memory

**Workarounds:**
1. Convert scanned PDFs to TXT by copying text from PDF viewer
2. Use dedicated OCR software before uploading
3. Retype content into a text editor for critical documents


```mermaid
flowchart TD
Start([PDF Upload]) --> IsTextBased{"Text-based PDF?"}
IsTextBased --> |Yes| ExtractText["Extract Text Directly"]
IsTextBased --> |No| UseOCR["Use OCR Processing"]
UseOCR --> OCRSupported{"OCR Supported?"}
OCRSupported --> |Yes| PerformOCR["Perform OCR Analysis"]
OCRSupported --> |No| ShowFallback["Show Conversion Instructions"]
ExtractText --> End([Return Text])
PerformOCR --> End
ShowFallback --> End
```


**Diagram sources**
- [OCRService.ts](../../src/services/OCRService.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)

**Section sources**
- [OCRService.ts](../../src/services/OCRService.ts)

### Text Extraction Edge Cases

Certain resume formats present challenges for text extraction.

**Problematic Formats:**
- **Two-column layouts**: May result in jumbled text order
- **Tables and charts**: Content may be extracted out of sequence
- **Custom fonts**: May cause encoding issues
- **Watermarks and backgrounds**: May interfere with text extraction

**Best Practices:**
1. Use standard, single-column resume formats
2. Avoid complex tables and graphics in resumes
3. Use common, web-safe fonts
4. Ensure high contrast between text and background

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)

**Referenced Files in This Document**   
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [PDFProcessor.ts](../../src/utils/PDFProcessor.ts)
- [OCRService.ts](../../src/services/OCRService.ts)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [APIClient.ts](../../src/services/APIClient.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx)
- [sessionUtils.ts](../../src/utils/sessionUtils.ts)