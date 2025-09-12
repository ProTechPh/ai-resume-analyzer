# AI Resume Analyzer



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
The AI Resume Analyzer is a TypeScript-based service that leverages AI to evaluate resumes and provide structured feedback. It integrates with the OpenAI-compatible API endpoint at Function Network to analyze resume content using the Llama-3.3-70b-instruct-fp8 model. The system supports dynamic configuration through analysis options, provides fallback mechanisms, and includes both eager and lazy-loaded variants for optimal performance. This document details the implementation, architecture, and usage patterns of the core AIResumeAnalyzer class and related components.

## Project Structure
The project follows a modular, feature-based organization with clear separation between components, services, pages, and types. The key directories include:
- `src/components`: Reusable UI components grouped by functionality
- `src/pages`: Page-level components for routing
- `src/services`: Core business logic and external integrations
- `src/types`: Shared TypeScript interfaces and type definitions
- `src/utils`: Utility functions and helpers

The AI analysis functionality is centralized in the `src/services` directory, with supporting types in `src/types`.


```mermaid
graph TB
subgraph "Services"
AI[AIResumeAnalyzer.ts]
Lazy[LazyAIResumeAnalyzer.ts]
OCR[OCRService.ts]
API[APIClient.ts]
end
subgraph "Types"
Types[index.ts]
end
subgraph "Pages"
AnalysisPage[AnalysisPage.tsx]
SamplePage[SampleAnalysisPage.tsx]
end
AI --> Types
Lazy --> AI
AnalysisPage --> AI
SamplePage --> Types
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [index.ts](../../src/types/index.ts)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)
- [SampleAnalysisPage.tsx](../../src/pages/SampleAnalysisPage.tsx)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [project_structure](../../project_structure#L1-L50)

## Core Components
The core functionality revolves around the AIResumeAnalyzer service class, which handles communication with the AI model, response parsing, and result formatting. The system includes a lazy-loaded variant (LazyAIResumeAnalyzer) for bundle optimization and uses well-defined TypeScript interfaces for type safety.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)
- [index.ts](../../src/types/index.ts#L1-L345)

## Architecture Overview
The AI Resume Analyzer follows a service-oriented architecture with clear separation between AI integration, data modeling, and application logic. The system uses the OpenAI SDK to communicate with a Llama 3.3 70B model hosted on Function Network, processes the response through robust parsing logic, and formats results according to a standardized schema.


```mermaid
sequenceDiagram
participant Component as "React Component"
participant Lazy as "LazyAIResumeAnalyzer"
participant AI as "AIResumeAnalyzer"
participant API as "Function Network API"
Component->>Lazy : analyzeResume()
Lazy->>Lazy : getAnalyzer()
alt First call
Lazy->>Lazy : Dynamic import('./AIResumeAnalyzer')
Lazy->>AI : new AIResumeAnalyzer()
Lazy->>Lazy : Store instance
end
Lazy->>AI : analyzeResume()
AI->>AI : buildSystemPrompt()
AI->>AI : buildUserPrompt()
AI->>API : POST /chat/completions
API-->>AI : JSON response
AI->>AI : parseAIResponse()
AI->>AI : formatAnalysisResults()
AI-->>Lazy : AnalysisResults
Lazy-->>Component : AnalysisResults
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L327)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L20-L33)

## Detailed Component Analysis

### AIResumeAnalyzer Class Analysis
The AIResumeAnalyzer class is the primary service for resume analysis, handling AI integration, response processing, and result formatting.

#### Class Structure and Dependencies

```mermaid
classDiagram
class AIResumeAnalyzer {
-client : OpenAI
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-buildSystemPrompt(options : AnalysisOptions) : string
-buildUserPrompt(resumeText : string, options : AnalysisOptions) : string
-parseAIResponse(content : string) : any
-formatAnalysisResults(data : any, sessionId : string) : AnalysisResults
-getMockAnalysisResults(sessionId : string) : AnalysisResults
}
class OpenAI {
+chat : Chat
}
class Chat {
+completions : Completions
}
class Completions {
+create(params : CompletionParams) : Promise~CompletionResponse~
}
AIResumeAnalyzer --> OpenAI : "uses"
OpenAI --> Chat
Chat --> Completions
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L5-L327)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L5-L327)

#### Initialization and Configuration
The AIResumeAnalyzer constructor initializes the OpenAI client with configuration from environment variables:


```typescript
constructor() {
  this.client = new OpenAI({
    apiKey: import.meta.env.VITE_FXN_API_KEY || 'demo-key',
    baseURL: 'https://api.function.network/v1',
    dangerouslyAllowBrowser: true // Only for demo purposes
  });
}
```


The service uses the Function Network API as the base URL and falls back to a demo key if no environment variable is set. The `dangerouslyAllowBrowser` flag enables client-side execution for demonstration purposes.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L8-L15)

#### analyzeResume Method Workflow
The `analyzeResume()` method orchestrates the entire analysis process:


```mermaid
flowchart TD
Start([analyzeResume]) --> BuildPrompts["Build System & User Prompts"]
BuildPrompts --> API["Call AI API"]
API --> Parse["Parse AI Response"]
Parse --> Format["Format Results"]
Format --> Return["Return AnalysisResults"]
API -- Error --> Fallback["Return Mock Data"]
Parse -- Parse Error --> Fallback
style Start fill:#4CAF50,stroke:#388E3C
style Return fill:#4CAF50,stroke:#388E3C
style Fallback fill:#FF9800,stroke:#F57C00
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L17-L50)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L17-L50)

#### System Prompt Construction
The `buildSystemPrompt()` method generates a comprehensive system message that defines the AI's behavior and analysis parameters:


```typescript
private buildSystemPrompt(options: AnalysisOptions): string {
  return `You are an expert resume analyzer and career coach with over 15 years of experience...
  
  Analysis Configuration:
  - Include Skills Analysis: ${options.includeSkillsAnalysis}
  - Include ATS Check: ${options.includeATSCheck}
  - Include Industry Insights: ${options.includeIndustryInsights}
  - Target Industry: ${options.targetIndustry || 'General'}
  - Experience Level: ${options.experienceLevel}`;
}
```


This prompt dynamically configures the AI's behavior based on the provided AnalysisOptions, ensuring tailored analysis for different use cases.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L84-L150)

#### Response Parsing Logic
The `parseAIResponse()` method implements robust JSON extraction from AI responses, handling various formatting scenarios:


```mermaid
flowchart TD
Input["Raw AI Response"] --> Direct["Try JSON.parse()"]
Direct -- Success --> Output["Return parsed object"]
Direct -- Failure --> Markdown["Extract from
```
json
``` blocks"]
    Markdown -- Found --> ParseBlock["JSON.parse() block content"]
    Markdown -- Not found --> FindObject["Find { ... } in text"]
    FindObject -- Found --> ParseObject["JSON.parse() matched object"]
    FindObject -- Not found --> Error["Return empty object"]
    ParseBlock -- Success --> Output
    ParseBlock -- Failure --> Error
    ParseObject -- Success --> Output
    ParseObject -- Failure --> Error
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L51-L83)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L51-L83)

### LazyAIResumeAnalyzer Analysis
The LazyAIResumeAnalyzer provides a performance-optimized wrapper that loads the AI analyzer asynchronously to reduce initial bundle size.


```mermaid
classDiagram
class LazyAIResumeAnalyzer {
-analyzer : any
-getAnalyzer() : Promise~AIResumeAnalyzer~
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
}
class AIResumeAnalyzer {
+analyzeResume()
}
LazyAIResumeAnalyzer --> AIResumeAnalyzer : "lazy dependency"
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)

**Section sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)

## Dependency Analysis
The AI Resume Analyzer has a clear dependency hierarchy with well-defined interfaces between components.


```mermaid
graph TD
AnalysisPage --> LazyAIResumeAnalyzer
SamplePage --> AIResumeAnalyzer
LazyAIResumeAnalyzer --> AIResumeAnalyzer
AIResumeAnalyzer --> OpenAI
AIResumeAnalyzer --> sessionUtils
AIResumeAnalyzer --> index.ts
index.ts --> AnalysisResults
index.ts --> AnalysisOptions
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)
- [SampleAnalysisPage.tsx](../../src/pages/SampleAnalysisPage.tsx)
- [index.ts](../../src/types/index.ts)

## Performance Considerations
The system implements several performance optimizations:

### Synchronous vs. Lazy-Loaded Variants
The architecture provides two variants for different performance requirements:

| Variant | Bundle Impact | Use Case | Loading Pattern |
|--------|---------------|---------|----------------|
| AIResumeAnalyzer | High | Server-side/SSR | Eager load |
| LazyAIResumeAnalyzer | Low | Client-side | Dynamic import |

The lazy variant reduces initial bundle size by deferring the loading of the OpenAI SDK and AI analyzer until first use.

### Caching and Instance Management
The LazyAIResumeAnalyzer implements instance caching to avoid repeated initialization:


```typescript
private async getAnalyzer() {
  if (!this.analyzer) {
    const { default: AIResumeAnalyzer } = await import('./AIResumeAnalyzer');
    this.analyzer = new AIResumeAnalyzer();
  }
  return this.analyzer;
}
```


This ensures the heavy dependencies are loaded only once, even with multiple analysis requests.

### Error Handling and Fallbacks
The system includes robust error handling with automatic fallback to mock data:


```mermaid
flowchart LR
API["AI API Call"] --> Success["Success?"]
Success --> |Yes| Process["Process Response"]
Success --> |No| Log["Log Error"]
Log --> Mock["Return Mock Data"]
Process --> |Parse Error| Mock
Process --> |Success| Return["Return Results"]
```


This ensures the application remains functional even when the AI service is unavailable.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L40-L50)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)

## Troubleshooting Guide
Common issues and their solutions:

### API Configuration Issues
**Symptom**: "Invalid API key" errors
**Solution**: Ensure `VITE_FXN_API_KEY` is set in environment variables or use the demo key

### Response Parsing Failures
**Symptom**: Empty or incomplete analysis results
**Solution**: Check the raw AI response in console logs; the system attempts multiple extraction methods from markdown and plain text

### Bundle Size Concerns
**Symptom**: Large initial load time
**Solution**: Use LazyAIResumeAnalyzer instead of direct AIResumeAnalyzer import

### CORS Issues in Browser
**Symptom**: Network errors when calling API
**Solution**: The `dangerouslyAllowBrowser: true` flag enables browser usage, but consider proxying through a backend in production

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L40-L50)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L51-L83)

## Conclusion
The AI Resume Analyzer provides a robust, well-structured service for AI-powered resume evaluation. Its modular design, comprehensive error handling, and performance optimizations make it suitable for production use. The system effectively leverages the Llama 3.3 70B model through Function Network's API, with sophisticated prompt engineering and response processing. The availability of both eager and lazy-loaded variants allows developers to optimize for different deployment scenarios. The clear type definitions and well-documented interfaces make the system easy to integrate and extend.

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [index.ts](../../src/types/index.ts)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)
- [SampleAnalysisPage.tsx](../../src/pages/SampleAnalysisPage.tsx)