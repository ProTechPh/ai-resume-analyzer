# Frontend Components



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Component Groups](#core-component-groups)
4. [Layout Components](#layout-components)
5. [Upload Components](#upload-components)
6. [Analysis Components](#analysis-components)
7. [Results Components](#results-components)
8. [Common Utilities](#common-utilities)
9. [Component Composition and Page Integration](#component-composition-and-page-integration)
10. [State Management with AnalysisContext](#state-management-with-analysiscontext)
11. [Accessibility and Responsive Design](#accessibility-and-responsive-design)
12. [Styling with Tailwind CSS](#styling-with-tailwind-css)

## Introduction
This document provides comprehensive documentation for the frontend component architecture of the ai-resume-analyzer application. It details the implementation, composition, and interaction patterns of the major component groups including layout, upload, analysis, results, and common utilities. The documentation covers component props, event handling, state management through AnalysisContext, accessibility features, responsive design considerations, and styling with Tailwind CSS.

## Project Structure
The frontend component architecture follows a feature-based organization with components grouped by functionality. The main component directories include layout, upload, analysis, results, and common utilities, each containing related components and an index file for exports.


```mermaid
graph TB
subgraph "Components"
subgraph "layout"
Header[Header.tsx]
Footer[Footer.tsx]
Layout[Layout.tsx]
end
subgraph "upload"
FileUpload[FileUpload.tsx]
FilePreview[FilePreview.tsx]
end
subgraph "analysis"
AnalysisProgress[AnalysisProgress.tsx]
end
subgraph "results"
ScoreCard[ScoreCard.tsx]
RecommendationsList[RecommendationsList.tsx]
end
subgraph "common"
LoadingSpinner[LoadingSpinner.tsx]
EmptyState[EmptyState.tsx]
ErrorBoundary[ErrorBoundary.tsx]
end
end
subgraph "Context"
AnalysisContext[AnalysisContext.tsx]
end
subgraph "Pages"
UploadPage[UploadPage.tsx]
ResultsPage[ResultsPage.tsx]
AnalysisPage[AnalysisPage.tsx]
end
Layout --> Header
Layout --> Footer
UploadPage --> FileUpload
UploadPage --> FilePreview
AnalysisPage --> AnalysisProgress
ResultsPage --> ScoreCard
ResultsPage --> RecommendationsList
UploadPage --> AnalysisContext
ResultsPage --> AnalysisContext
AnalysisPage --> AnalysisContext
```


**Diagram sources**
- [Header.tsx](../../src/components/layout/Header.tsx)
- [Footer.tsx](../../src/components/layout/Footer.tsx)
- [Layout.tsx](../../src/components/layout/Layout.tsx)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [Header.tsx](../../src/components/layout/Header.tsx)
- [Footer.tsx](../../src/components/layout/Footer.tsx)
- [Layout.tsx](../../src/components/layout/Layout.tsx)

## Core Component Groups
The frontend architecture is organized into five major component groups based on functionality:

- **Layout**: Header, Footer, and Layout components that provide consistent application structure
- **Upload**: FileUpload and FilePreview components for resume file handling
- **Analysis**: AnalysisProgress component for visualizing the analysis process
- **Results**: ScoreCard and RecommendationsList components for displaying analysis outcomes
- **Common Utilities**: LoadingSpinner, EmptyState, and ErrorBoundary components for shared functionality

Each component group addresses specific user interactions and application states, promoting reusability and maintainability.

**Section sources**
- [Header.tsx](../../src/components/layout/Header.tsx)
- [Footer.tsx](../../src/components/layout/Footer.tsx)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx)

## Layout Components

### Header Component
The Header component provides navigation and branding for the application. It displays the application logo and title, along with primary navigation links to key pages.


```tsx
const navigation = [
  { name: 'Home', href: '/', icon: HomeIcon },
  { name: 'Upload', href: '/upload', icon: DocumentTextIcon },
  { name: 'Analysis', href: '/analyze', icon: ChartBarIcon },
  { name: 'Features', href: '/features', icon: SparklesIcon },
];
```


The component uses React Router's useLocation hook to determine the active route and applies appropriate styling to indicate the current page. It supports both desktop and mobile layouts with responsive design.


```mermaid
classDiagram
class Header {
+navigation : Array<{name : string, href : string, icon : React.Component}>
+isActive(path : string) : boolean
+render() : JSX.Element
}
Header --> "uses" React
Header --> "uses" react-router-dom
Header --> "uses" @heroicons/react
```


**Diagram sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)

**Section sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)

### Footer Component
The Footer component provides secondary navigation, legal links, and social media connections. It organizes links into logical groups including Product, Support, Company, and Legal.


```tsx
const footerLinks = {
  product: [
    { name: 'Features', href: '/features' },
  ],
  support: [
    { name: 'Help Center', href: '/help' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'Status', href: '/status' },
  ],
  company: [
    { name: 'About', href: '#' },
    { name: 'Blog', href: '#' },
    { name: 'Careers', href: '#' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Cookie Policy', href: '/cookies' },
  ],
};
```


The component includes copyright information and social media links with appropriate accessibility attributes.


```mermaid
classDiagram
class Footer {
+currentYear : number
+footerLinks : Object
+render() : JSX.Element
}
Footer --> "uses" React
Footer --> "uses" react-router-dom
```


**Diagram sources**
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)

**Section sources**
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)

### Layout Component
The Layout component serves as the application shell, composing the Header, Footer, and main content area. It uses React Router's Outlet component to render page-specific content.


```tsx
const Layout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};
```


The component ensures consistent spacing and responsive layout across all pages.


```mermaid
classDiagram
class Layout {
+render() : JSX.Element
}
Layout --> Header
Layout --> Footer
Layout --> Outlet
```


**Diagram sources**
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L21)

**Section sources**
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L21)

## Upload Components

### FileUpload Component
The FileUpload component enables users to upload resume files through drag-and-drop or file selection. It uses react-dropzone for enhanced file input functionality.


```tsx
const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  maxSize,
  isLoading,
  error
}) => {
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadStatus('uploading');
      
      try {
        await onFileSelect(file);
        setUploadStatus('success');
      } catch (err) {
        setUploadStatus('error');
        console.error('File upload error:', err);
      }
    }
  }, [onFileSelect]);
  
  // ... rest of implementation
};
```


The component supports PDF, DOCX, and TXT file formats with configurable size limits. It provides visual feedback for different states including idle, uploading, success, and error.


```mermaid
sequenceDiagram
participant User
participant FileUpload
participant Dropzone
participant onFileSelect
User->>FileUpload : Drag file or click to browse
FileUpload->>Dropzone : Initialize dropzone with config
Dropzone->>FileUpload : onDrop triggered with accepted files
FileUpload->>FileUpload : Set status to uploading
FileUpload->>onFileSelect : Call callback with file
onFileSelect-->>FileUpload : Promise resolves/rejects
alt Success
FileUpload->>FileUpload : Set status to success
else Error
FileUpload->>FileUpload : Set status to error
end
FileUpload->>User : Visual feedback based on status
```


**Diagram sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L218)

**Section sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L1-L218)

### FilePreview Component
The FilePreview component displays information about the uploaded resume and allows users to confirm or reject the file before analysis.


```tsx
const FilePreview: React.FC<FilePreviewProps> = ({
  file,
  extractedText,
  onConfirm,
  onReject,
  isLoading = false
}) => {
  const wordCount = extractedText.split(/\s+/).filter(word => word.length > 0).length;
  const charCount = extractedText.length;
  
  // ... rest of implementation
};
```


The component shows file metadata including name, size, type, word count, and character count. It includes action buttons for confirming the analysis or rejecting the file to upload a different one.


```mermaid
classDiagram
class FilePreview {
+file : File
+extractedText : string
+onConfirm() : void
+onReject() : void
+isLoading : boolean
+formatFileSize(bytes : number) : string
+getFileTypeIcon(fileName : string) : string
+render() : JSX.Element
}
FilePreview --> "uses" React
```


**Diagram sources**
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L1-L149)

**Section sources**
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx#L1-L149)

## Analysis Components

### AnalysisProgress Component
The AnalysisProgress component visualizes the resume analysis process with a step-by-step progress indicator.


```tsx
const AnalysisProgress: React.FC<AnalysisProgressProps> = ({
  currentStep,
  progress,
  estimatedTime,
  currentTask
}) => {
  const steps = [
    { id: 'upload', name: 'File Upload', description: 'Resume uploaded successfully' },
    { id: 'preview', name: 'Text Extraction', description: 'Extracting text from your resume' },
    { id: 'analyzing', name: 'AI Analysis', description: 'Analyzing content, structure, and ATS compatibility' },
    { id: 'completed', name: 'Complete', description: 'Analysis completed successfully' }
  ];
  
  // ... rest of implementation
};
```


The component displays a progress bar, estimated time remaining, and visual indicators for each step in the analysis process. It provides educational content about what happens during analysis.


```mermaid
classDiagram
class AnalysisProgress {
+currentStep : string
+progress : number
+estimatedTime : number
+currentTask : string
+steps : Array<{id : string, name : string, description : string}>
+getStepStatus(stepId : string) : string
+formatTime(seconds : number) : string
+render() : JSX.Element
}
AnalysisProgress --> "uses" React
```


**Diagram sources**
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx#L1-L199)

**Section sources**
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx#L1-L199)

## Results Components

### ScoreCard Component
The ScoreCard component displays the overall resume score and category breakdown in a visually engaging format.


```tsx
const ScoreCard: React.FC<ScoreCardProps> = ({
  overallScore,
  categoryScores,
  trend,
  showDetails = true,
  onViewDetailedReport,
  onExportResults
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };
  
  // ... rest of implementation
};
```


The component features a circular progress indicator for the overall score and horizontal bars for category scores. It includes trend indicators when score comparison data is available.


```mermaid
classDiagram
class ScoreCard {
+overallScore : number
+categoryScores : Object
+trend : {direction : string, percentage : number}
+showDetails : boolean
+onViewDetailedReport() : void
+onExportResults() : void
+getScoreColor(score : number) : string
+getScoreBgColor(score : number) : string
+getScoreDescription(score : number) : string
+render() : JSX.Element
}
ScoreCard --> "uses" React
```


**Diagram sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx#L1-L163)

**Section sources**
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx#L1-L163)

### RecommendationsList Component
The RecommendationsList component displays personalized improvement suggestions based on the resume analysis. (Note: Implementation details not available in provided context)

**Section sources**
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx)

## Common Utilities

### LoadingSpinner Component
The LoadingSpinner component provides a consistent loading indicator throughout the application. (Note: Implementation details not available in provided context)

**Section sources**
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx)

### EmptyState Component
The EmptyState component displays content when no data is available. (Note: Implementation details not available in provided context)

**Section sources**
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx)

### ErrorBoundary Component
The ErrorBoundary component handles JavaScript errors in the component tree and displays fallback UI. (Note: Implementation details not available in provided context)


```mermaid
classDiagram
class ErrorBoundary {
+state : {hasError : boolean, error : Error, errorInfo : Object}
+static getDerivedStateFromError(error : Error) : Object
+componentDidCatch(error : Error, errorInfo : Object) : void
+render() : JSX.Element
}
ErrorBoundary --> "uses" React
```


**Diagram sources**
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx)

**Section sources**
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx)

## Component Composition and Page Integration
Components are composed together in page-level views to create complete user experiences. For example, the UploadPage combines FileUpload and FilePreview components:


```tsx
// Conceptual example of page composition
const UploadPage = () => (
  <Layout>
    <h1>Upload Your Resume</h1>
    <FileUpload onFileSelect={handleFileSelect} />
    {file && <FilePreview file={file} extractedText={text} onConfirm={startAnalysis} />}
  </Layout>
);
```


The ResultsPage combines ScoreCard and RecommendationsList components:


```tsx
// Conceptual example of results page
const ResultsPage = () => (
  <Layout>
    <ScoreCard 
      overallScore={analysisResult.score}
      categoryScores={analysisResult.categoryScores}
      trend={analysisResult.trend}
      onViewDetailedReport={navigateToDetailedReport}
      onExportResults={exportResults}
    />
    <RecommendationsList recommendations={analysisResult.recommendations} />
  </Layout>
);
```



```mermaid
graph TB
UploadPage --> Layout
UploadPage --> FileUpload
UploadPage --> FilePreview
AnalysisPage --> Layout
AnalysisPage --> AnalysisProgress
ResultsPage --> Layout
ResultsPage --> ScoreCard
ResultsPage --> RecommendationsList
Layout --> Header
Layout --> Footer
```


**Diagram sources**
- [UploadPage.tsx](../../src/pages/UploadPage.tsx)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx)
- [Layout.tsx](../../src/components/layout/Layout.tsx)

**Section sources**
- [UploadPage.tsx](../../src/pages/UploadPage.tsx)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx)

## State Management with AnalysisContext
The AnalysisContext provides centralized state management for the resume analysis process. It stores and manages state including the uploaded file, extracted text, analysis results, and processing status.


```mermaid
classDiagram
class AnalysisContext {
+state : AnalysisState
+dispatch : Function
+FileUploadProvider : React.Component
+useAnalysisContext() : AnalysisState
}
AnalysisContext --> "provides" AnalysisState
AnalysisContext --> "exposes" useAnalysisContext
FileUpload --> AnalysisContext
FilePreview --> AnalysisContext
AnalysisProgress --> AnalysisContext
ScoreCard --> AnalysisContext
RecommendationsList --> AnalysisContext
```


Components access and update the shared state through the useAnalysisContext hook, enabling seamless data flow between components without prop drilling.

**Diagram sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

**Section sources**
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)

## Accessibility and Responsive Design
The component library prioritizes accessibility and responsive design:

- **Keyboard Navigation**: All interactive elements are keyboard accessible
- **Screen Reader Support**: ARIA labels and roles are used appropriately
- **Color Contrast**: Sufficient contrast ratios for text and interactive elements
- **Responsive Layouts**: Components adapt to different screen sizes using Tailwind CSS
- **Focus Management**: Visual focus indicators and logical tab order

For example, the Header component includes proper ARIA attributes for the mobile menu button:


```tsx
<button
  type="button"
  className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
  aria-expanded="false"
>
  <span className="sr-only">Open main menu</span>
  <!-- SVG icon -->
</button>
```


**Section sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L50-L65)
- [Footer.tsx](../../src/components/layout/Footer.tsx)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)

## Styling with Tailwind CSS
The application uses Tailwind CSS for styling, providing a utility-first approach to design. Components leverage Tailwind's responsive classes, color system, and spacing utilities.

Key styling patterns include:
- **Consistent Spacing**: Using Tailwind's spacing scale (px-4, py-8, etc.)
- **Color System**: Primary, secondary, and semantic colors (text-primary-600, bg-green-50, etc.)
- **Responsive Design**: Mobile-first breakpoints (md:flex, lg:px-8, etc.)
- **Component States**: Hover, focus, and active states with transition effects
- **Accessibility**: Focus rings and screen reader utilities

For example, the FileUpload component uses Tailwind classes for visual feedback:


```tsx
const getDropzoneClasses = () => {
  let baseClasses = 'border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer';
  
  if (isLoading) {
    return `${baseClasses} border-gray-300 bg-gray-50 cursor-not-allowed`;
  }
  
  if (isDragReject || error || uploadStatus === 'error') {
    return `${baseClasses} border-red-300 bg-red-50 hover:bg-red-100`;
  }
  
  // ... other states
};
```


**Section sources**
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx#L100-L140)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)

**Referenced Files in This Document**   
- [Header.tsx](../../src/components/layout/Header.tsx)
- [Footer.tsx](../../src/components/layout/Footer.tsx)
- [Layout.tsx](../../src/components/layout/Layout.tsx)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)
- [FilePreview.tsx](../../src/components/upload/FilePreview.tsx)
- [AnalysisProgress.tsx](../../src/components/analysis/AnalysisProgress.tsx)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)
- [RecommendationsList.tsx](../../src/components/results/RecommendationsList.tsx)
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx)
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx)
- [AnalysisContext.tsx](../../src/context/AnalysisContext.tsx)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)