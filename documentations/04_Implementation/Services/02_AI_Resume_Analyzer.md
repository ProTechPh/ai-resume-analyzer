# AI Resume Analyzer Service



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
The AI Resume Analyzer Service is a core component of the resume analysis application that leverages artificial intelligence to evaluate and improve resumes. It orchestrates AI-powered analysis using the OpenAI API to provide comprehensive feedback on content quality, formatting, ATS compatibility, skills assessment, and industry-specific insights. The service is designed to be robust, with fallback mechanisms for API failures and support for lazy loading to optimize performance.

## Project Structure
The project follows a feature-based organization with clear separation of concerns. The AI Resume Analyzer service resides in the `src/services` directory, which contains the main logic for AI analysis. The service interacts with other components through well-defined interfaces and types defined in `src/types`. The application uses React for the frontend with a context-based state management system.


```mermaid
graph TB
subgraph "Services"
AI[AIResumeAnalyzer.ts]
Lazy[LazyAIResumeAnalyzer.ts]
API[APIClient.ts]
OCR[OCRService.ts]
end
subgraph "Types"
Types[index.ts]
end
subgraph "Context"
Context[AnalysisContext.tsx]
end
AI --> Types
Lazy --> AI
Context --> Lazy
Context --> Types
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [index.ts](../../src/types/index.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)

## Core Components
The AI Resume Analyzer service consists of two main classes: `AIResumeAnalyzer` and `LazyAIResumeAnalyzer`. The `AIResumeAnalyzer` class handles the core functionality of constructing prompts, sending requests to the OpenAI API, parsing responses, and formatting results. The `LazyAIResumeAnalyzer` class provides a wrapper that enables lazy loading of the AI analyzer to reduce initial bundle size and improve application performance.

The service uses TypeScript interfaces to define the structure of analysis results and options, ensuring type safety throughout the application. Key interfaces include `AnalysisResults`, `AnalysisOptions`, and various sub-interfaces for category scores, recommendations, skills analysis, and ATS reports.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [index.ts](../../src/types/index.ts#L1-L345)

## Architecture Overview
The AI Resume Analyzer service follows a service-oriented architecture pattern, providing a clean abstraction layer between the application's UI components and the external AI API. The service is instantiated as a singleton and can be accessed throughout the application via the AnalysisContext.


```mermaid
graph LR
A[Upload Page] --> B[AnalysisContext]
C[Results Page] --> B
D[Analysis Page] --> B
B --> E[LazyAIResumeAnalyzer]
E --> F[AIResumeAnalyzer]
F --> G[OpenAI API]
F --> H[Mock Data Fallback]
style A fill:#f9f,stroke:#333
style C fill:#f9f,stroke:#333
style D fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style E fill:#ffcc00,stroke:#333
style F fill:#ffcc00,stroke:#333
style G fill:#cfc,stroke:#333
style H fill:#fcc,stroke:#333
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L129)

## Detailed Component Analysis

### AIResumeAnalyzer Class Analysis
The `AIResumeAnalyzer` class is responsible for the core AI analysis functionality. It constructs system and user prompts based on analysis options, sends requests to the OpenAI API, parses the responses, and formats the results.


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
+create(request : CompletionRequest) : Promise~CompletionResponse~
}
AIResumeAnalyzer --> OpenAI : "uses"
OpenAI --> Chat
Chat --> Completions
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)

#### Prompt Construction Process
The service constructs two types of prompts: system prompts that define the AI's role and analysis configuration, and user prompts that contain the resume text and specific analysis instructions.


```mermaid
flowchart TD
Start([Start]) --> BuildSystem["buildSystemPrompt()"]
BuildSystem --> SystemPrompt["Construct system prompt with analysis configuration"]
SystemPrompt --> BuildUser["buildUserPrompt()"]
BuildUser --> UserPrompt["Construct user prompt with resume text and job description"]
UserPrompt --> Combine["Combine prompts for API request"]
Combine --> End([Return prompts])
style Start fill:#f9f,stroke:#333
style End fill:#f9f,stroke:#333
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L150-L250)

#### AI Analysis Request Flow
The analysis process follows a sequence of steps to ensure robust handling of API requests and responses.


```mermaid
sequenceDiagram
participant Client as "AnalysisContext"
participant Lazy as "LazyAIResumeAnalyzer"
participant AI as "AIResumeAnalyzer"
participant API as "OpenAI API"
Client->>Lazy : analyzeResume()
Lazy->>Lazy : getAnalyzer()
Lazy->>Lazy : Dynamic import('./AIResumeAnalyzer')
Lazy->>AI : new AIResumeAnalyzer()
Lazy->>AI : analyzeResume()
AI->>AI : buildSystemPrompt()
AI->>AI : buildUserPrompt()
AI->>API : chat.completions.create()
API-->>AI : Response
AI->>AI : parseAIResponse()
AI->>AI : formatAnalysisResults()
AI-->>Lazy : AnalysisResults
Lazy-->>Client : AnalysisResults
Note over AI,API : Error handling with fallback to mock data
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L149)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L15-L30)

### LazyAIResumeAnalyzer Class Analysis
The `LazyAIResumeAnalyzer` class implements a lazy loading pattern to improve application performance by deferring the loading of heavy AI dependencies until they are needed.


```mermaid
classDiagram
class LazyAIResumeAnalyzer {
-analyzer : any
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
-getAnalyzer() : Promise~AIResumeAnalyzer~
}
class AIResumeAnalyzer {
+analyzeResume(resumeText : string, options : AnalysisOptions) : Promise~AnalysisResults~
}
LazyAIResumeAnalyzer --> AIResumeAnalyzer : "lazy loads"
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)

#### Lazy Loading Process
The lazy loading mechanism ensures that the AI analyzer and its dependencies are only loaded when an analysis is requested, reducing the initial bundle size.


```mermaid
flowchart TD
A([analyzeResume called]) --> B{Analyzer loaded?}
B --> |No| C["Dynamically import('./AIResumeAnalyzer')"]
C --> D["Create new AIResumeAnalyzer instance"]
D --> E["Store in analyzer property"]
B --> |Yes| F["Use existing analyzer"]
E --> G["Call analyzeResume on analyzer"]
F --> G
G --> H([Return results])
style A fill:#f9f,stroke:#333
style H fill:#f9f,stroke:#333
```


**Diagram sources**
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L15-L30)

## Dependency Analysis
The AI Resume Analyzer service has a clear dependency hierarchy with well-defined interfaces. The main dependencies are the OpenAI SDK, type definitions, and utility functions.


```mermaid
graph TD
AI[AIResumeAnalyzer] --> OpenAI[openai]
AI --> Utils[sessionUtils]
AI --> Types[types]
Lazy[LazyAIResumeAnalyzer] --> AI
Context[AnalysisContext] --> Lazy
Types --> AI
Types --> Lazy
Types --> Context
style OpenAI fill:#cfc,stroke:#333
style Utils fill:#cfc,stroke:#333
style Types fill:#cfc,stroke:#333
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L10)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L5)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L10)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts#L1-L34)
- [index.ts](../../src/types/index.ts#L1-L345)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L129)

## Performance Considerations
The AI Resume Analyzer service implements several performance optimizations:

1. **Lazy Loading**: The `LazyAIResumeAnalyzer` class defers loading of the AI analyzer and OpenAI SDK until needed, reducing initial bundle size and improving page load times.

2. **Error Handling**: The service includes robust error handling with fallback to mock data when the API fails, ensuring a smooth user experience even when external services are unavailable.

3. **Caching**: While not explicitly implemented in the service, the use of React Query in the application provides caching of analysis results, reducing redundant API calls.

4. **Efficient Prompt Construction**: The service constructs prompts efficiently by separating system and user prompts, allowing for reuse of system configuration across different analysis requests.

5. **Structured Response Format**: By requesting JSON responses from the AI, the service minimizes parsing overhead and ensures consistent data structure.

## Troubleshooting Guide
The AI Resume Analyzer service includes several mechanisms for handling errors and edge cases:

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L70-L90)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L100-L130)

### Common Issues and Solutions

1. **API Key Configuration**
   - **Issue**: API requests fail due to missing or invalid API key
   - **Solution**: Ensure the VITE_FXN_API_KEY environment variable is set in the .env file

2. **Response Parsing Errors**
   - **Issue**: AI response cannot be parsed as JSON
   - **Solution**: The service attempts to extract JSON from markdown code blocks and find JSON objects in the response content

3. **Network Failures**
   - **Issue**: API requests fail due to network issues
   - **Solution**: The service falls back to mock data to maintain functionality

4. **Rate Limiting**
   - **Issue**: API requests are rate limited
   - **Solution**: Implement request queuing or increase rate limits with the API provider

5. **Large Resume Processing**
   - **Issue**: Very long resumes exceed token limits
   - **Solution**: Implement resume summarization or chunking before analysis

## Conclusion
The AI Resume Analyzer service provides a robust and efficient solution for AI-powered resume analysis. By leveraging the OpenAI API and implementing best practices for error handling, performance optimization, and code organization, the service delivers comprehensive feedback on resume quality, formatting, ATS compatibility, and skills assessment. The use of lazy loading improves application performance, while the fallback to mock data ensures a consistent user experience even when external services are unavailable. The service's modular design and clear interfaces make it easy to extend and maintain, providing a solid foundation for future enhancements.

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)
- [index.ts](../../src/types/index.ts)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)