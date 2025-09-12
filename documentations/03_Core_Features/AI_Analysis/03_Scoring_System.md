# Scoring System



## Table of Contents
1. [Scoring System Overview](#scoring-system-overview)
2. [Overall Score Calculation](#overall-score-calculation)
3. [Category Score Normalization](#category-score-normalization)
4. [ScoreCard Component Visualization](#scorecard-component-visualization)
5. [Analysis Context Integration](#analysis-context-integration)
6. [Edge Case Handling](#edge-case-handling)
7. [Configuration and Extensibility](#configuration-and-extensibility)

## Scoring System Overview

The AI Resume Analyzer implements a comprehensive scoring system that evaluates resumes across multiple dimensions to provide actionable feedback. The system generates an overallScore as a weighted composite of categoryScores, including content, formatting, atsCompatibility, skills, and experience. These scores are calculated by the AIResumeAnalyzer service using a large language model and are then normalized and visualized through the ScoreCard component in the user interface.

The scoring pipeline begins with text extraction from uploaded resumes, proceeds through AI-powered analysis, and concludes with real-time visualization via the AnalysisContext state management system. This document details the technical implementation of each stage, focusing on score calculation logic, data normalization, UI integration, and error resilience.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L327)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx#L1-L164)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L1-L281)

## Overall Score Calculation

The overallScore is calculated by the AI model as part of the resume analysis process. While the exact weighting algorithm is determined by the AI, the system expects a weighted composite score between 0-100 based on the categoryScores. The AIResumeAnalyzer service does not perform additional mathematical weighting on the client side but relies on the AI model to return a properly balanced overallScore.

The AI model is prompted with specific instructions to generate both the overallScore and individual categoryScores according to the following JSON structure:


```json
{
  "overallScore": 85,
  "categoryScores": {
    "content": 88,
    "formatting": 82,
    "atsCompatibility": 90,
    "skills": 85,
    "experience": 80
  }
}
```


The system assumes that the AI model applies appropriate weights to different categories based on industry standards and best practices for resume evaluation. For example, content quality and ATS compatibility typically carry higher weight than formatting, which is reflected in the AI's scoring patterns.


```mermaid
flowchart TD
A[Resume Text] --> B[AI Analysis]
B --> C{Valid JSON Response?}
C --> |Yes| D[Extract overallScore]
C --> |No| E[Try Markdown Code Block]
E --> F{Valid JSON Found?}
F --> |Yes| D
F --> |No| G[Use Fallback Values]
G --> H[Return Mock Data]
D --> I[Return Formatted Results]
```


**Diagram sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L100)

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L50-L100)

## Category Score Normalization

The formatAnalysisResults method plays a critical role in normalizing AI responses into standardized scores between 0-100. This method ensures consistency in the scoring system even when the AI returns incomplete or malformed data. The normalization process applies fallback values for any missing category scores, ensuring that the application can always display a complete scorecard.

The fallback values are strategically chosen based on typical resume quality benchmarks:
- **content**: 75 (default medium quality content)
- **formatting**: 70 (slightly below average formatting)
- **atsCompatibility**: 80 (good ATS compatibility assumed by default)
- **skills**: 85 (strong skills assumed for technical resumes)
- **experience**: 75 (medium experience level)


```typescript
private formatAnalysisResults(data: any, sessionId: string): AnalysisResults {
  return {
    sessionId,
    overallScore: data.overallScore || 75,
    categoryScores: {
      content: data.categoryScores?.content || 75,
      formatting: data.categoryScores?.formatting || 70,
      atsCompatibility: data.categoryScores?.atsCompatibility || 80,
      skills: data.categoryScores?.skills || 85,
      experience: data.categoryScores?.experience || 75,
    },
    // ... other fields
  };
}
```


This normalization strategy ensures that missing data does not break the user experience while still indicating areas where the AI could not provide a confident assessment. The fallback values serve as neutral baselines that encourage users to improve beyond the default expectations.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L250-L280)

## ScoreCard Component Visualization

The ScoreCard component visualizes the calculated scores in the user interface, providing both an overall assessment and detailed category breakdown. The component receives the overallScore and categoryScores as props and renders them using a combination of visual elements, including a circular progress indicator for the overall score and horizontal progress bars for category scores.

The component implements a color-coded scoring system that categorizes performance into three tiers:
- **Excellent**: 85-100 (green)
- **Good**: 70-84 (yellow)
- **Needs Improvement**: 0-69 (red)


```mermaid
classDiagram
class ScoreCard {
+overallScore : number
+categoryScores : CategoryScores
+trend : TrendData
+showDetails : boolean
+onViewDetailedReport() : void
+onExportResults() : void
-getScoreColor(score : number) : string
-getScoreBgColor(score : number) : string
-getScoreDescription(score : number) : string
}
class CategoryScores {
+content : number
+formatting : number
+atsCompatibility : number
+skills : number
+experience : number
}
class TrendData {
+direction : 'up' | 'down' | 'stable'
+percentage : number
}
ScoreCard --> CategoryScores : contains
```


**Diagram sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx#L1-L164)

**Section sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx#L1-L164)

## Analysis Context Integration

The ScoreCard component integrates with the AnalysisContext to receive real-time updates when analysis results become available. The AnalysisContext uses a reducer pattern to manage application state, including the analysisResults that contain the scoring data.

When the AI analysis completes, the startAnalysis function dispatches an ANALYSIS_COMPLETED action that updates the context state with the new results. The ScoreCard, as a consumer of this context, automatically re-renders with the updated scores.


```mermaid
sequenceDiagram
participant UI as ScoreCard
participant Context as AnalysisContext
participant Service as AIResumeAnalyzer
Service->>Context : analyzeResume()
Context->>Service : Request analysis
Service->>Service : Process AI response
Service->>Context : Return AnalysisResults
Context->>Context : Dispatch ANALYSIS_COMPLETED
Context->>UI : Update state
UI->>UI : Re-render with new scores
```


The integration follows React's unidirectional data flow principles, ensuring predictable state updates and efficient re-rendering. The useAnalysis hook provides a clean API for components to access the analysis state and trigger analysis operations.

**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L150-L200)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx#L1-L164)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx#L150-L200)

## Edge Case Handling

The scoring system includes robust error handling for various edge cases, particularly API failures and incomplete AI responses. When the AI service fails to respond or returns invalid data, the system gracefully falls back to mock data to maintain a consistent user experience.

The error handling workflow in the analyzeResume method follows this sequence:
1. Attempt to parse the AI response as JSON
2. If direct parsing fails, search for JSON within markdown code blocks
3. If no valid JSON is found, return empty object to trigger fallback
4. In case of any error, return mock analysis results


```typescript
async analyzeResume(
  resumeText: string, 
  options: AnalysisOptions
): Promise<AnalysisResults> {
  try {
    // AI analysis logic
    const analysisData = this.parseAIResponse(response.choices[0].message.content || '{}');
    return this.formatAnalysisResults(analysisData, generateSessionId());
  } catch (error) {
    console.error('AI Analysis Error:', error);
    return this.getMockAnalysisResults(generateSessionId());
  }
}
```


The getMockAnalysisResults method returns a realistic but generic scorecard that demonstrates the application's capabilities even without AI connectivity. This ensures that users can always see sample results and understand the value proposition of the service.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L40-L50)

## Configuration and Extensibility

The scoring system supports configuration through the AnalysisOptions interface, which allows for feature toggles such as includeSkillsAnalysis, includeATSCheck, and includeIndustryInsights. These options influence the AI prompt and thus affect how scores are calculated for different categories.

Future enhancements could support customizable scoring models by:
1. Adding configurable category weights in the AnalysisOptions
2. Implementing a scoring configuration API
3. Allowing users to select industry-specific scoring templates
4. Supporting custom threshold definitions for score categories

The current threshold definitions are hardcoded in the ScoreCard component:
- >80 = Excellent
- 70-80 = Good
- <70 = Needs Improvement

These thresholds could be made configurable to accommodate different industries or user preferences. For example, a highly competitive field might use >90 for "Excellent" while a more lenient field might use >75.

The modular architecture of the AIResumeAnalyzer service makes it well-suited for future enhancements, as the scoring logic is already separated into distinct methods for parsing, formatting, and fallback handling.

**Section sources**
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L100-L150)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx#L10-L40)

**Referenced Files in This Document**   
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)