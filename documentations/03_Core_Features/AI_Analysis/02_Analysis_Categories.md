# Analysis Categories



## Table of Contents
1. [Analysis Categories](#analysis-categories)
2. [System Prompt Engineering](#system-prompt-engineering)
3. [User Input Influence and Category Weighting](#user-input-influence-and-category-weighting)
4. [Category Score Extraction and Normalization](#category-score-extraction-and-normalization)
5. [AnalysisContext and Progress Tracking](#analysiscontext-and-progress-tracking)
6. [Ambiguous Content Interpretation and Troubleshooting](#ambiguous-content-interpretation-and-troubleshooting)
7. [Performance Implications and Lazy Loading Optimization](#performance-implications-and-lazy-loading-optimization)

## Analysis Categories

The AIResumeAnalyzer evaluates resumes across five core categories: **content quality**, **formatting**, **ATS compatibility**, **skills**, and **experience relevance**. Each category is scored on a scale from 0 to 100, with higher scores indicating better alignment with industry standards and job-specific expectations.

These categories are defined in the `CategoryScores` interface within the type system:


```typescript
export interface CategoryScores {
  content: number;
  formatting: number;
  atsCompatibility: number;
  skills: number;
  experience: number;
}
```


Each category is assessed through a structured prompt sent to the LLM, which returns a JSON-formatted response containing individual scores and detailed recommendations. The AI evaluates:
- **Content**: Clarity, structure, completeness, and impact of resume content
- **Formatting**: Visual consistency, readability, and professional presentation
- **ATS Compatibility**: Parsing resilience, keyword optimization, and structural compliance with Applicant Tracking Systems
- **Skills**: Relevance, depth, and alignment with target industry and role
- **Experience**: Presentation of professional history, achievement articulation, and career progression

**Section sources**
- [index.ts](../../src/types/index.ts#L60-L65)

## System Prompt Engineering

The AIResumeAnalyzer uses a carefully engineered system prompt to define the AI's role as an expert career coach and resume analyst. This prompt establishes the AI's persona, analysis scope, and output format requirements.

The `buildSystemPrompt` method constructs a comprehensive instruction set that includes:
- Role definition: "expert resume analyzer and career coach with over 15 years of experience"
- Required output structure: Strict JSON format with predefined schema
- Analysis configuration: Based on user options such as target industry and experience level
- Specific evaluation criteria for each category


```mermaid
flowchart TD
A["buildSystemPrompt(options)"] --> B["Define AI Role"]
B --> C["Specify Output Format"]
C --> D["Include Analysis Configuration"]
D --> E["Set Category Evaluation Criteria"]
E --> F["Return Complete System Prompt"]
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L120-L195)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L120-L195)

## User Input Influence and Category Weighting

User inputs directly influence the analysis process through the `AnalysisOptions` interface, which allows customization of the evaluation focus:


```typescript
export interface AnalysisOptions {
  includeSkillsAnalysis: boolean;
  includeATSCheck: boolean;
  includeIndustryInsights: boolean;
  targetIndustry?: string;
  jobDescription?: string;
  experienceLevel: ExperienceLevel;
}
```


When users provide a job description or specify a target industry, the AIResumeAnalyzer incorporates this context into the user prompt via `buildUserPrompt`, enabling tailored analysis:


```typescript
private buildUserPrompt(resumeText: string, options: AnalysisOptions): string {
  let prompt = `Please analyze the following resume:\n\n${resumeText}\n\n`;
  
  if (options.jobDescription) {
    prompt += `Target job description:\n${options.jobDescription}\n\n`;
  }
  
  prompt += `Please provide a comprehensive analysis considering:
- Content quality and structure
- Formatting and readability
- ATS compatibility
- Skills assessment for ${options.targetIndustry || 'general'} industry
- Experience presentation
- Industry-specific recommendations for ${options.experienceLevel} level professionals`;
  
  return prompt;
}
```


This contextual input allows the AI to weight categories appropriately—for example, placing greater emphasis on specific technical skills when a job description is provided.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L200-L220)
- [index.ts](../../src/types/index.ts#L275-L282)

## Category Score Extraction and Normalization

The `formatAnalysisResults` method in AIResumeAnalyzer is responsible for extracting and normalizing category scores from the AI's JSON response. This method ensures data consistency by providing default values when the AI response is incomplete or malformed.


```mermaid
sequenceDiagram
participant AI as "LLM Response"
participant Parser as "parseAIResponse"
participant Formatter as "formatAnalysisResults"
participant Output as "AnalysisResults"
AI->>Parser : Raw JSON or text response
Parser->>Parser : Extract JSON from code blocks
Parser-->>Formatter : Parsed data object
Formatter->>Formatter : Normalize category scores
Formatter->>Formatter : Map recommendations
Formatter-->>Output : Complete AnalysisResults
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L225-L300)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L225-L300)

The method implements defensive programming by:
- Providing default scores (e.g., 75 for content) when data is missing
- Ensuring all required fields are present in the final output
- Converting partial or malformed responses into valid `AnalysisResults` objects
- Preserving session integrity by maintaining the session ID

Example normalization logic:

```typescript
categoryScores: {
  content: data.categoryScores?.content || 75,
  formatting: data.categoryScores?.formatting || 70,
  atsCompatibility: data.categoryScores?.atsCompatibility || 80,
  skills: data.categoryScores?.skills || 85,
  experience: data.categoryScores?.experience || 75,
}
```


## AnalysisContext and Progress Tracking

The `AnalysisContext` manages the state and progress of the analysis process across the application. It tracks category-specific progress through the `progress` field in the `AnalysisState` interface:


```typescript
export interface AnalysisState {
  sessionId: string | null;
  uploadedFile: File | null;
  extractedText: string;
  analysisResults: AnalysisResults | null;
  currentStep: AnalysisStep;
  progress: number;
  error: string | null;
  isLoading: boolean;
}
```


The context uses a reducer pattern to manage state transitions as the analysis progresses through different stages:
- **upload**: Initial file upload
- **preview**: Text extraction and preview
- **analyzing**: AI analysis in progress
- **completed**: Results available
- **error**: Analysis failed

Progress is updated via the `UPDATE_PROGRESS` action, which allows components to display real-time feedback:


```typescript
case 'UPDATE_PROGRESS':
  return {
    ...state,
    progress: action.payload.progress,
    currentStep: action.payload.step || state.currentStep,
  };
```


This centralized state management enables consistent progress tracking across all analysis categories, ensuring users receive accurate feedback on the analysis status.

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L15-L100)
- [index.ts](../../src/types/index.ts#L245-L255)

## Ambiguous Content Interpretation and Troubleshooting

The AIResumeAnalyzer includes robust error handling and fallback mechanisms to address ambiguous content interpretation:

1. **Response Parsing Resilience**: The `parseAIResponse` method handles multiple response formats:
   - Direct JSON
   - JSON within Markdown code blocks
   - JSON extracted from surrounding text

2. **Fallback to Mock Data**: When API calls fail or responses cannot be parsed, the analyzer returns mock results through `getMockAnalysisResults`, ensuring the application remains functional in degraded mode.

3. **Default Values**: The `formatAnalysisResults` method applies sensible defaults to prevent null or undefined values from breaking the UI.

Common issues and troubleshooting:
- **Incomplete AI responses**: Addressed by default score values
- **Malformed JSON**: Handled by multi-strategy parsing approach
- **Network failures**: Mitigated by fallback to mock data
- **OCR extraction errors**: Managed through validation in file processing

To troubleshoot unexpected category scores, developers should:
1. Check the raw AI response in console logs
2. Verify the system and user prompts are correctly constructed
3. Validate that the JSON parsing is extracting data from the correct fields
4. Confirm that default values are appropriate for the use case

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L85-L115)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L305-L325)

## Performance Implications and Lazy Loading Optimization

Multi-category analysis has significant performance implications due to:
- Large LLM inference payloads (up to 4000 tokens)
- Complex JSON parsing and data transformation
- Multiple category evaluations in a single request
- Potential network latency

The application optimizes resource usage through lazy loading via `LazyAIResumeAnalyzer` and `LazyFileProcessor`. This approach:
- Delays loading of heavy AI analysis code until needed
- Reduces initial bundle size
- Improves startup performance
- Conserves memory and processing resources


```mermaid
flowchart LR
A["User Interaction"] --> B{"Requires AI Analysis?"}
B --> |Yes| C["Dynamically Import LazyAIResumeAnalyzer"]
C --> D["Load AI Analysis Module"]
D --> E["Execute analyzeResume"]
E --> F["Process Results"]
B --> |No| G["Skip Loading"]
```


**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L12-L13)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L105-L120)

The `lazyAIAnalyzer` is imported only when analysis begins, preventing unnecessary loading of the OpenAI SDK and related dependencies. This optimization is particularly important for a resume analyzer that may be used infrequently but requires substantial resources when active.

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L12-L13)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L105-L120)

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)
- [index.ts](../../src/types/index.ts)