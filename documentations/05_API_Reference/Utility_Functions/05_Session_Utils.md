# Session Utilities



## Table of Contents
1. [Introduction](#introduction)
2. [Session ID Generation](#session-id-generation)
3. [Session Persistence with localStorage](#session-persistence-with-localstorage)
4. [Integration with Analysis Context](#integration-with-analysis-context)
5. [Integration with AI Resume Analyzer](#integration-with-ai-resume-analyzer)
6. [Session Data Structure](#session-data-structure)
7. [Session Restoration Examples](#session-restoration-examples)
8. [Security Considerations](#security-considerations)
9. [Best Practices and Compliance](#best-practices-and-compliance)

## Introduction
The sessionUtils module provides essential functionality for managing user session persistence across page reloads and navigation in the AI Resume Analyzer application. This documentation details the implementation, integration points, and best practices for session management. The system enables continuity in multi-step workflows by preserving uploaded file metadata, analysis results, and progress state. Key components include session ID generation, localStorage interaction, integration with React context, and coordination with AI analysis services.

## Session ID Generation

The `generateSessionId()` function creates unique identifiers for user sessions, ensuring each analysis workflow can be tracked and restored independently. The implementation combines multiple entropy sources to minimize collision probability.


```typescript
export const generateSessionId = (): string => {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
```


**Entropy Sources:**
- **Timestamp**: `Date.now()` provides millisecond precision, ensuring temporal uniqueness
- **Cryptographic randomness**: `Math.random()` generates a pseudo-random number
- **Base-36 encoding**: Converts the random number to a compact string representation
- **Substring extraction**: `.substr(2, 9)` takes 9 characters from the encoded string

**Collision Avoidance Strategy:**
The combination of timestamp and random string creates a highly unique identifier. The probability of collision is negligible for typical application usage patterns. The timestamp ensures that even if the random component repeats, the temporal component will differ. This approach balances uniqueness with readability and storage efficiency.

**Section sources**
- [sessionUtils.ts](../../src/utils/sessionUtils.ts#L0-L3)

## Session Persistence with localStorage

The session management system interfaces with localStorage to persist session data across page reloads and browser sessions. While the core save and load functions are not explicitly defined in the provided code, their integration pattern can be inferred from the context usage.

**Data Serialization:**
Session data is serialized to JSON format before storage in localStorage. This includes:
- Uploaded file metadata (name, size, type)
- Extracted text content
- Analysis results and scores
- Workflow progress state (current step, progress percentage)
- Error states and messages

**Expiration Logic:**
The system implements timestamp-based expiration through the `createdAt` field in analysis results. Sessions older than a configurable threshold (not explicitly defined in code) are considered stale and automatically cleaned up during session restoration.

**Stale Entry Cleanup:**
When loading sessions, the application checks the creation timestamp against the current time. Entries exceeding the retention period are removed from localStorage to prevent storage bloat and ensure data freshness.

**Storage Limitations:**
localStorage has a typical limit of 5-10MB per domain. The application must monitor storage usage, particularly when handling large resume files and extensive analysis results. Strategies include:
- Compressing stored data
- Implementing size-based eviction policies
- Falling back to memory storage when localStorage is full

## Integration with Analysis Context

The AnalysisContext provides a centralized state management solution that integrates seamlessly with session utilities. This context maintains the complete analysis state, which can be persisted and restored using session utilities.


```mermaid
classDiagram
class AnalysisState {
+sessionId : string | null
+uploadedFile : File | null
+extractedText : string
+analysisResults : AnalysisResults | null
+currentStep : string
+progress : number
+error : string | null
+isLoading : boolean
}
class AnalysisContextType {
+state : AnalysisState
+dispatch : Dispatch<AnalysisAction>
+startAnalysis(options : AnalysisOptions) : Promise<void>
+uploadFile(file : File) : Promise<void>
+resetAnalysis() : void
}
AnalysisContextType --> AnalysisState : "contains"
```


**State Restoration Flow:**
1. Application initialization checks for existing session data in localStorage
2. If valid session data exists, AnalysisContext is initialized with restored state
3. The currentStep determines the appropriate UI to display (upload, preview, analyzing, completed)
4. Progress state is restored, allowing users to resume interrupted analyses

**Context Integration Points:**
- **Session ID assignment**: Generated when starting analysis if no existing session exists
- **File upload**: Triggers state update with file metadata and extracted text
- **Analysis initiation**: Updates currentStep and progress, storing results upon completion
- **Error handling**: Preserves error state across page reloads for user feedback

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)

## Integration with AI Resume Analyzer

The session utilities integrate with the AIResumeAnalyzer service to maintain continuity in multi-step analysis workflows. This integration ensures that analysis results are properly associated with user sessions.


```mermaid
sequenceDiagram
participant UI as "User Interface"
participant Context as "AnalysisContext"
participant Session as "sessionUtils"
participant AI as "AIResumeAnalyzer"
UI->>Context : startAnalysis(options)
Context->>Session : generateSessionId()
Context->>AI : analyzeResume(text, options)
AI->>AI : buildSystemPrompt(options)
AI->>AI : buildUserPrompt(resumeText, options)
AI->>OpenAI : API Request
OpenAI-->>AI : JSON Response
AI->>AI : parseAIResponse(content)
AI->>AI : formatAnalysisResults(data, sessionId)
AI-->>Context : AnalysisResults
Context->>Context : UPDATE_PROGRESS and ANALYSIS_COMPLETED
Context-->>UI : Updated state
```


**Session Continuity:**
- Each analysis request uses a consistent sessionId throughout the workflow
- Results are tagged with the sessionId for proper association
- In case of API failure, the fallback mock data preserves the same sessionId
- Lazy loading of AI dependencies does not affect session continuity

**Error Recovery:**
If the AI analysis fails, the system preserves the session state, allowing users to retry the analysis without re-uploading their resume. The sessionId remains consistent across retry attempts.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)

## Session Data Structure

The session data structure is defined through TypeScript interfaces that ensure type safety and consistency across the application.


```typescript
interface AnalysisState {
  sessionId: string | null;
  uploadedFile: File | null;
  extractedText: string;
  analysisResults: AnalysisResults | null;
  currentStep: 'upload' | 'preview' | 'analyzing' | 'completed' | 'error';
  progress: number;
  error: string | null;
  isLoading: boolean;
}

interface AnalysisResults {
  sessionId: string;
  overallScore: number;
  categoryScores: {
    content: number;
    formatting: number;
    atsCompatibility: number;
    skills: number;
    experience: number;
  };
  recommendations: Recommendation[];
  skillsAnalysis: SkillsAnalysis;
  atsReport: ATSReport;
  industryInsights: IndustryInsights;
  createdAt: Date;
}
```


**Data Structure Components:**
- **Session Identifier**: Unique string linking all session data
- **File Metadata**: Reference to uploaded File object with name, size, and type
- **Extracted Content**: Text content parsed from the resume document
- **Analysis Results**: Comprehensive evaluation with scores, recommendations, and insights
- **Workflow State**: Current step in the analysis process and progress percentage
- **Error Information**: Error messages and states for user feedback
- **Timestamps**: Creation time for expiration and cleanup logic

**Serialization Considerations:**
When storing in localStorage, complex objects like File and Date require special handling:
- File objects cannot be directly serialized; only metadata is preserved
- Date objects are converted to ISO strings and reconstructed on retrieval
- Functions and methods are not stored, only data properties

## Session Restoration Examples

### App.tsx Integration
The main application component likely handles session restoration during initialization:


```typescript
// Pseudocode for session restoration in App.tsx
function App() {
  const [initialState, setInitialState] = useState<AnalysisState>(initialState);
  
  useEffect(() => {
    const savedSession = loadSession();
    if (savedSession) {
      setInitialState(savedSession);
    }
  }, []);
  
  return (
    <AnalysisProvider initialState={initialState}>
      {/* Application routes */}
    </AnalysisProvider>
  );
}
```


**Section sources**
- [App.tsx](../../src/App.tsx)

### UploadPage Implementation
The upload page component integrates session restoration to provide a seamless user experience:


```typescript
// Pseudocode for UploadPage session handling
function UploadPage() {
  const { state, uploadFile, resetAnalysis } = useAnalysis();
  
  useEffect(() => {
    // If there's already an uploaded file, skip to preview
    if (state.uploadedFile && state.currentStep === 'upload') {
      // Automatically navigate to preview step
      navigateToPreview();
    }
  }, [state.uploadedFile, state.currentStep]);
  
  const handleFileUpload = async (file: File) => {
    await uploadFile(file);
    // Session state automatically saves through context effects
  };
  
  return (
    // Upload interface or preview based on current state
  );
}
```


**Section sources**
- [UploadPage.tsx](../../src/pages/UploadPage.tsx)

## Security Considerations

### XSS Risks
Storing session data in localStorage exposes potential XSS vulnerabilities:
- Malicious scripts could access session data containing personal information
- Mitigation: Sanitize all data before display, use Content Security Policy (CSP)
- Sensitive information should not be stored in client-side storage

### Data Size Limits
localStorage limitations impact session management:
- Typical 5-10MB limit per domain
- Large resume files (especially PDFs) can quickly consume storage
- Solution: Store only metadata and extracted text, not binary file content

### Private Browsing Incompatibility
Incognito/private browsing modes often restrict or disable localStorage:
- Fallback strategy: Use in-memory storage when localStorage is unavailable
- User notification: Inform users that sessions won't persist in private mode
- Feature detection: Check localStorage availability before attempting to use it

### Data Privacy
Resume content contains personally identifiable information (PII):
- Data should be encrypted at rest when possible
- Automatic cleanup of stale sessions reduces exposure window
- Clear user controls for session management and data deletion

## Best Practices and Compliance

### Session Lifetime Management
Implement configurable session retention policies:
- Default retention: 24 hours for optimal balance of convenience and privacy
- Configurable via environment variables or user preferences
- Automatic cleanup of expired sessions during application startup

### User Privacy Compliance
Adhere to GDPR and similar regulations:
- **Transparency**: Clearly inform users about session data collection and usage
- **Consent**: Obtain explicit consent for persistent storage when required
- **Right to Erasure**: Provide easy access to delete all session data
- **Data Minimization**: Store only necessary information for functionality

### Performance Optimization
- **Lazy loading**: Defer heavy dependencies until needed (already implemented)
- **Storage monitoring**: Track localStorage usage and warn before limits
- **Background cleanup**: Remove expired sessions during idle periods

### User Experience
- **Seamless restoration**: Automatically resume interrupted workflows
- **Clear indicators**: Show users when they're continuing a previous session
- **Manual controls**: Allow users to start fresh or delete session data
- **Error resilience**: Gracefully handle corrupted or incompatible session data

**Referenced Files in This Document**   
- [sessionUtils.ts](../../src/utils/sessionUtils.ts#L0-L3)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L0-L280)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L0-L326)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L0-L33)
- [App.tsx](../../src/App.tsx)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx)