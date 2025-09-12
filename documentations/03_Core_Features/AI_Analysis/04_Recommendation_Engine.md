# Recommendation Engine



## Table of Contents
1. [Introduction](#introduction)
2. [Core Data Structures](#core-data-structures)
3. [AI Response Parsing Logic](#ai-response-parsing-logic)
4. [Recommendation Processing and Fallbacks](#recommendation-processing-and-fallbacks)
5. [Recommendations Rendering and User Interaction](#recommendations-rendering-and-user-interaction)
6. [Error Handling and Troubleshooting](#error-handling-and-troubleshooting)
7. [Conclusion](#conclusion)

## Introduction
The AI-powered recommendation engine in the resume analyzer system provides actionable, structured feedback to users based on AI-generated analysis of their resumes. This document details how the system parses AI responses, maps them to a standardized format, and renders prioritized recommendations to guide resume improvements. The engine supports dynamic feedback with impact assessments and concrete examples to drive user engagement.

## Core Data Structures

The recommendation system is built around a well-defined type structure that ensures consistency across the application. The `Recommendation` interface defines the schema for each recommendation item.

**Section sources**
- [index.ts](../../src/types/index.ts#L47-L56)


```mermaid
classDiagram
class Recommendation {
+string id
+RecommendationCategory category
+Priority priority
+string title
+string description
+string? example
+string impact
+boolean? isApplied
}
class RecommendationCategory {
<<enumeration>>
content
formatting
skills
experience
ats
}
class Priority {
<<enumeration>>
high
medium
low
}
Recommendation --> RecommendationCategory
Recommendation --> Priority
```


**Diagram sources**
- [index.ts](../../src/types/index.ts#L47-L56)

The `Recommendation` interface includes:
- **id**: Unique identifier for tracking
- **category**: One of five defined areas (content, formatting, skills, experience, ats)
- **priority**: High, medium, or low impact
- **title**: Concise improvement suggestion
- **description**: Detailed explanation
- **example**: Optional concrete illustration
- **impact**: Expected improvement outcome
- **isApplied**: Optional tracking of user action

## AI Response Parsing Logic

The `AIResumeAnalyzer` class handles communication with the AI service and processes the raw response into structured data. The `parseAIResponse` method is critical for handling various response formats.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L85)


```mermaid
flowchart TD
Start([Parse AI Response]) --> TryDirectJSON["Try JSON.parse(content)"]
TryDirectJSON --> Success1{Success?}
Success1 --> |Yes| ReturnParsed["Return parsed object"]
Success1 --> |No| ExtractCodeBlock["Match
```
json?\\s*([\\s\\S]*?)\\s*
```"]
    ExtractCodeBlock --> HasCodeBlock{Match found?}
    HasCodeBlock -->|Yes| ParseCodeBlock["Parse extracted content"]
    HasCodeBlock -->|No| FindJSONObject["Match \\{[\\s\\S]*\\}"]
    FindJSONObject --> HasJSON{Match found?}
    HasJSON -->|Yes| ParseJSONObject["Parse matched JSON"]
    HasJSON -->|No| ReturnEmpty["Return {}"]
    ParseCodeBlock --> ReturnParsed
    ParseJSONObject --> ReturnParsed
    ReturnEmpty --> LogError["Log error and raw content"]
    LogError --> ReturnEmptyObject["Return {}"]
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L85)

The parsing logic follows a three-tiered approach:
1. **Direct JSON parsing**: Attempts to parse the raw content as JSON
2. **Markdown code block extraction**: Uses regex to find content within triple backticks (with optional "json" label)
3. **Inline JSON object extraction**: Searches for the first complete JSON object in the text

This robust parsing ensures compatibility with AI models that may wrap JSON responses in explanatory text or markdown formatting.

## Recommendation Processing and Fallbacks

After parsing, the system maps AI response data to the `AnalysisResults` structure using the `formatAnalysisResults` method. Default values are applied when fields are missing to ensure UI stability.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L200-L250)


```mermaid
sequenceDiagram
participant Client as "Client App"
participant Analyzer as "AIResumeAnalyzer"
participant Parser as "parseAIResponse"
participant Formatter as "formatAnalysisResults"
Client->>Analyzer : analyzeResume(resumeText, options)
Analyzer->>Parser : parseAIResponse(content)
Parser-->>Analyzer : Parsed JSON object
Analyzer->>Formatter : formatAnalysisResults(data, sessionId)
Formatter->>Formatter : Apply default values
Formatter-->>Analyzer : Complete AnalysisResults
Analyzer-->>Client : Return results or fallback
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L200-L250)

Key fallback behaviors include:
- **overallScore**: Defaults to 75 if not provided
- **categoryScores**: Each category defaults to predefined values (e.g., content: 75, formatting: 70)
- **recommendations**: Empty array if not provided, with defaults applied per recommendation
- **recommendation fields**: Each field has a sensible default (e.g., priority: "medium", impact: "May improve overall score")

The `getMockAnalysisResults` method provides a complete fallback dataset used when the AI service fails, ensuring users always receive feedback.

## Recommendations Rendering and User Interaction

The `RecommendationsList` component renders parsed recommendations with priority-based sorting, category filtering, and interactive elements.

**Section sources**
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx#L10-L224)


```mermaid
flowchart TD
Start([Component Render]) --> FilterRecs["Filter by priority if specified"]
FilterRecs --> LimitRecs["Apply maxItems limit if set"]
LimitRecs --> CheckEmpty["Check if recommendations exist"]
CheckEmpty --> |Empty| ShowEmptyState["Display 'No recommendations' card"]
CheckEmpty --> |Has Items| RenderList["Map through recommendations"]
RenderList --> CreateItem["Create recommendation card"]
CreateItem --> ShowPriority["Display priority badge and icon"]
CreateItem --> ShowCategory["Display category tag"]
CreateItem --> ToggleButton["Add expand/collapse button"]
ToggleButton --> Expanded{Expanded?}
Expanded --> |Yes| ShowDetails["Display example and impact sections"]
Expanded --> |No| HideDetails["Hide details"]
ShowDetails --> ApplyButton["Show 'Mark as Applied' button if not applied"]
ApplyButton --> TrackApplied["Update isApplied state on click"]
```


**Diagram sources**
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx#L10-L224)

The component supports several key features:
- **Priority visualization**: Color-coded icons and badges (red for high, yellow for medium, green for low)
- **Category tagging**: Color-coded category labels for quick identification
- **Expandable details**: Click to reveal examples and impact assessments
- **Action tracking**: "Mark as Applied" functionality with visual feedback
- **Conditional rendering**: Filtering by priority and limiting displayed items

Visual indicators enhance usability:
- **High priority**: Exclamation triangle icon with red color
- **Medium priority**: Information circle with yellow color
- **Low priority**: Check circle with green color
- **Applied recommendations**: Green background with checkmark confirmation

## Error Handling and Troubleshooting

The system includes comprehensive error handling for malformed AI responses and service failures.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L85)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L30-L45)

Common issues and solutions:
- **Malformed JSON**: The parser attempts multiple extraction strategies before falling back to empty object
- **Empty responses**: Default values in `formatAnalysisResults` prevent UI crashes
- **API failures**: The `catch` block in `analyzeResume` triggers `getMockAnalysisResults`
- **Missing fields**: Individual default values ensure consistent data structure

Troubleshooting guidance:
1. **Check raw AI response**: Console logs the raw content when parsing fails
2. **Verify JSON structure**: Ensure AI response contains valid JSON objects
3. **Validate code blocks**: If using markdown, ensure proper triple-backtick syntax
4. **Monitor network requests**: Check for API connectivity issues
5. **Review system prompt**: Confirm the AI is instructed to return proper JSON format

The system's defensive programming ensures graceful degradation rather than failure, maintaining user trust and engagement.

## Conclusion
The recommendation engine effectively transforms AI-generated resume analysis into actionable, user-friendly feedback. Through robust parsing, structured data modeling, and intuitive rendering, the system delivers personalized improvement suggestions that drive user engagement. The combination of priority-based organization, concrete examples, and impact assessments creates a compelling user experience that encourages resume refinement and skill development.

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx)
- [index.ts](../../src/types/index.ts)