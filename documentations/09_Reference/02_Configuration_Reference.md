# Configuration Reference



## Table of Contents
1. [Environment Variables](#environment-variables)
2. [Vite Build Configuration](#vite-build-configuration)
3. [Service Initialization Parameters](#service-initialization-parameters)
4. [Context-Level Settings](#context-level-settings)
5. [Analysis Categories and Scoring Weights](#analysis-categories-and-scoring-weights)
6. [Export Formats](#export-formats)
7. [Configuration Validation and Error Handling](#configuration-validation-and-error-handling)
8. [Environment-Specific Configuration Examples](#environment-specific-configuration-examples)

## Environment Variables

The application uses Vite's environment variable system to manage configuration across different deployment environments. All environment variables must be prefixed with `VITE_` to be exposed to the client-side code.

### VITE_FXN_API_KEY
**Purpose**: This variable provides the API key for accessing the Function Network AI service used for resume analysis. It authenticates requests to the LLM backend that performs the actual resume evaluation.

**Required**: Yes  
**Default**: None (must be provided)  
**Security Implications**: This is a sensitive credential. It should never be committed to version control. Use `.env` files that are git-ignored. In production, configure this through your hosting platform's environment variable interface (e.g., Vercel, Netlify).

**Section sources**
- [README.md](../../README.md#L187-L210)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L7-L12)

### VITE_ANALYTICS_ENABLED
**Purpose**: Controls whether Vercel Analytics is enabled in the application. When set to `true`, usage analytics are collected to understand user behavior and improve the product.

**Required**: No  
**Default**: `true`  
**Security Implications**: When enabled, this sends anonymous usage data to Vercel. Users should be informed about data collection in the Cookie Policy and Privacy Policy pages.


```mermaid
flowchart TD
A["Start: App Initialization"] --> B{"VITE_ANALYTICS_ENABLED<br/>= true?"}
B --> |Yes| C["Load Vercel Analytics Script"]
B --> |No| D["Skip Analytics Loading"]
C --> E["Track Page Views and Events"]
D --> F["Proceed Without Analytics"]
```


**Diagram sources**
- [App.tsx](../../src/App.tsx#L114-L156)

## Vite Build Configuration

The Vite configuration file (`vite.config.ts`) contains several performance and deployment optimizations that significantly impact the application's behavior.

### Build Output Configuration
The build configuration uses manual code splitting to optimize loading performance by creating vendor chunks for large dependencies.

**Configuration Options**:
- **manualChunks**: Defines how dependencies are grouped into separate bundles
- **chunkSizeWarningLimit**: Sets the threshold for chunk size warnings (1000KB)
- **sourcemap**: Disabled for production to reduce bundle size


```mermaid
graph TB
subgraph "Build Output Chunks"
A["react-vendor.js"] --> |"react, react-dom,<br/>react-router-dom"| D[Dependencies]
B["ui-vendor.js"] --> |"@headlessui/react,<br/>@heroicons/react"| D
C["ai-vendor.js"] --> |"openai"| D
E["pdf-vendor.js"] --> |"pdfjs-dist, react-pdf"| D
F["file-vendor.js"] --> |"mammoth, file-saver"| D
end
```


**Diagram sources**
- [vite.config.ts](../../vite.config.ts#L40-L50)

### Server Configuration
The development server is configured for stability and compatibility with PDF processing.

**Key Settings**:
- **port**: 5173 (default Vite port)
- **host**: true (allows network access)
- **cors**: true (enables cross-origin requests)
- **headers**: COEP and COOP headers for secure embedding

**Section sources**
- [vite.config.ts](../../vite.config.ts#L20-L35)

### Dependency Optimization
The `optimizeDeps` configuration improves startup performance by pre-bundling dependencies.

**Configuration**:
- **force**: true (clears cache on each startup)
- **include**: Node.js polyfills (buffer, process, util)
- **exclude**: Heavy libraries that cause worker issues (pdfjs-dist, tesseract.js, mammoth, openai, unpdf)

This exclusion prevents Vite from trying to pre-bundle large libraries that are better loaded dynamically at runtime.

**Section sources**
- [vite.config.ts](../../vite.config.ts#L53-L75)

## Service Initialization Parameters

### AIResumeAnalyzer Configuration
The AIResumeAnalyzer service is initialized with configuration for the OpenAI-compatible API.

**Initialization Parameters**:
- **apiKey**: Retrieved from `import.meta.env.VITE_FXN_API_KEY` with 'demo-key' fallback
- **baseURL**: Points to 'https://api.function.network/v1' for Function Network API
- **dangerouslyAllowBrowser**: true (required for client-side API calls in demo mode)

The service uses the Llama 3.3 70B model with JSON response formatting for structured output.

**Generation Settings**:
- **temperature**: 0.7 (balanced creativity and consistency)
- **max_tokens**: 4000 (allows comprehensive analysis)
- **response_format**: JSON object (ensures structured data)


```mermaid
sequenceDiagram
participant Client as "Frontend"
participant Analyzer as "AIResumeAnalyzer"
participant API as "Function Network API"
Client->>Analyzer : analyzeResume(text, options)
Analyzer->>Analyzer : buildSystemPrompt()
Analyzer->>Analyzer : buildUserPrompt()
Analyzer->>API : POST /chat/completions
API-->>Analyzer : JSON response
Analyzer->>Analyzer : parseAIResponse()
Analyzer->>Analyzer : formatAnalysisResults()
Analyzer-->>Client : AnalysisResults
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L7-L327)

## Context-Level Settings

### Analysis Context Configuration
The AnalysisContext manages the state and workflow of the resume analysis process.

**State Properties**:
- **sessionId**: Unique identifier for each analysis session
- **uploadedFile**: Reference to the selected resume file
- **extractedText**: Plain text content extracted from the resume
- **analysisResults**: Structured results from AI analysis
- **currentStep**: Workflow state (upload, preview, analyzing, completed, error)
- **progress**: Percentage of analysis completion
- **error**: Error message if processing fails
- **isLoading**: Boolean indicating active processing

**Action Types**:
- SET_FILE: Updates file and extracted text
- START_ANALYSIS: Begins analysis with progress tracking
- UPDATE_PROGRESS: Updates progress percentage
- ANALYSIS_COMPLETED: Stores final results
- SET_ERROR: Handles error states
- RESET_STATE: Clears all data for new analysis

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L281)

## Analysis Categories and Scoring Weights

The AIResumeAnalyzer evaluates resumes across five primary categories, each contributing to the overall score.

### Category Definitions
| Category | Weight | Description |
|--------|--------|-------------|
| content | 25% | Quality of content, achievements, and descriptions |
| formatting | 20% | Visual presentation, layout, and readability |
| atsCompatibility | 25% | Compatibility with Applicant Tracking Systems |
| skills | 20% | Relevance and presentation of skills |
| experience | 10% | Presentation of work history and career progression |

### Customization Options
Users can customize analysis through the `AnalysisOptions` interface:

**Configurable Parameters**:
- **includeSkillsAnalysis**: Boolean to enable/disable skills evaluation
- **includeATSCheck**: Boolean to enable/disable ATS compatibility check
- **includeIndustryInsights**: Boolean to enable/disable industry-specific advice
- **targetIndustry**: String specifying the target job industry
- **experienceLevel**: String indicating career level (entry, mid, senior)
- **jobDescription**: Optional text of the target job description for comparison

These options are passed to the AI system prompt, which adjusts its analysis focus accordingly.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L70-L165)

## Export Formats

The application supports multiple export formats through utility functions in the `exportUtils.ts` and `pdfExportUtils.ts` modules.

**Available Export Formats**:
- **JSON**: Raw analysis data for programmatic use
- **PDF**: Professional report format with styling
- **TXT**: Plain text summary
- **CSV**: Structured data for spreadsheet import

The export functionality uses `file-saver` library to trigger downloads in the browser.

**Section sources**
- [utils/exportUtils.ts](../../src/utils/exportUtils.ts)
- [utils/pdfExportUtils.ts](../../src/utils/pdfExportUtils.ts)

## Configuration Validation and Error Handling

### File Validation
The FileProcessor validates files before processing with the following criteria:

**Validation Rules**:
- **Size Limit**: Maximum 10MB (10,485,760 bytes)
- **Supported Types**: PDF, DOCX, DOC, TXT
- **Empty Files**: Rejected with specific error message


```mermaid
flowchart TD
A["File Upload"] --> B{"File Size > 10MB?"}
B --> |Yes| C["Reject: Size Exceeded"]
B --> |No| D{"File Type Supported?"}
D --> |No| E["Reject: Invalid Type"]
D --> |Yes| F{"File Empty?"}
F --> |Yes| G["Reject: Empty File"]
F --> |No| H["Accept: Process File"]
```


**Error Messages**:
- Size exceeded: "File size (${size}) exceeds the maximum limit of ${limit}"
- Invalid type: "File type "${type}" is not supported. Please upload PDF, DOCX, or TXT files."
- Empty file: "File appears to be empty"

**Section sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L167-L212)

### Startup Validation
The application performs configuration validation during initialization:

**Validation Process**:
1. Check for required environment variables
2. Verify API endpoint accessibility
3. Test lazy-loaded dependencies
4. Validate browser compatibility features

If validation fails, the application falls back to demo mode with mock data.

## Environment-Specific Configuration Examples

### Development Environment (.env.development)

```env
VITE_FXN_API_KEY=dev_abc123xyz
VITE_ANALYTICS_ENABLED=false
```

**Purpose**: Uses development API key with analytics disabled for clean debugging.

### Staging Environment (.env.staging)

```env
VITE_FXN_API_KEY=staging_def456uvw
VITE_ANALYTICS_ENABLED=true
```

**Purpose**: Uses staging API key with analytics enabled to test tracking in pre-production.

### Production Environment (.env.production)

```env
VITE_FXN_API_KEY=prod_ghi789rst
VITE_ANALYTICS_ENABLED=true
```

**Purpose**: Uses production API key with analytics enabled for full user behavior tracking.

**Note**: These `.env` files should be git-ignored and configured through the hosting platform's environment management system in production deployments.

**Section sources**
- [README.md](../../README.md#L187-L210)
- [vite.config.ts](../../vite.config.ts)

**Referenced Files in This Document**   
- [vite.config.ts](../../vite.config.ts#L1-L82)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L274)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L281)
- [README.md](../../README.md#L187-L210)