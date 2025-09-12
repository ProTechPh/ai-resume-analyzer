# Common Utility Components



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [LoadingSpinner Component](#loadingspinner-component)
5. [EmptyState Component](#emptystate-component)
6. [ErrorBoundary Component](#errorboundary-component)
7. [Accessibility and Internationalization](#accessibility-and-internationalization)
8. [Performance Considerations](#performance-considerations)
9. [Usage Examples](#usage-examples)
10. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive documentation for the shared utility components used throughout the AI Resume Analyzer application. These components—LoadingSpinner, EmptyState, and ErrorBoundary—are designed to enhance user experience by providing consistent visual feedback during asynchronous operations, guiding users during empty states, and gracefully handling runtime errors. The documentation covers implementation details, accessibility features, customization options, and integration patterns.

## Project Structure
The utility components are organized within the `src/components/common` directory, which serves as a centralized location for reusable UI elements. This structure promotes consistency and maintainability across the application.


```mermaid
graph TB
subgraph "Common Components"
A[LoadingSpinner.tsx]
B[EmptyState.tsx]
C[ErrorBoundary.tsx]
D[index.ts]
end
E[Application] --> A
E --> B
E --> C
D --> A
D --> B
D --> C
style A fill:#f0f8ff,stroke:#333
style B fill:#f0f8ff,stroke:#333
style C fill:#f0f8ff,stroke:#333
style D fill:#e6f3ff,stroke:#333
```


**Diagram sources**
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx#L1-L36)
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx#L1-L66)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L1-L95)
- [index.ts](../../src/components/common/index.ts#L1-L2)

**Section sources**
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx#L1-L36)
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx#L1-L66)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L1-L95)

## Core Components
The three core utility components serve distinct but complementary purposes:
- **LoadingSpinner**: Visual indicator for asynchronous operations
- **EmptyState**: User guidance during initial interactions or empty results
- **ErrorBoundary**: Graceful error handling with fallback UI

These components are exported via the `index.ts` file, enabling clean imports throughout the application.

**Section sources**
- [index.ts](../../src/components/common/index.ts#L1-L2)

## LoadingSpinner Component

The LoadingSpinner component provides a visually appealing spinner animation to indicate ongoing asynchronous operations such as file uploads, API calls, or data processing.

### Implementation Details
The component is implemented as a functional React component with configurable props:

**Props:**
- `size`: Controls spinner dimensions ('sm', 'md', 'lg')
- `color`: Determines spinner color scheme ('primary', 'white', 'gray')
- `className`: Additional CSS classes for custom styling

The spinner uses CSS animations and Tailwind utility classes to create a rotating border effect. The implementation leverages the `animate-spin` class from Tailwind CSS for smooth rotation.


```tsx
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  color = 'primary',
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const colorClasses = {
    primary: 'border-primary-200 border-t-primary-600',
    white: 'border-white/20 border-t-white',
    gray: 'border-gray-200 border-t-gray-600'
  };

  return (
    <div 
      className={`animate-spin rounded-full border-2 ${sizeClasses[size]} ${colorClasses[color]} ${className}`}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};
```


### Accessibility Features
The component includes important accessibility considerations:
- `role="status"`: Indicates this element communicates important status updates
- `aria-label="Loading"`: Provides screen readers with context about the loading state
- `<span className="sr-only">Loading...</span>`: Hidden text specifically for screen readers

**Section sources**
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx#L1-L36)

## EmptyState Component

The EmptyState component guides users during initial interactions or when no data is available, providing a friendly interface with optional actions.

### Implementation Details
The component supports several customization options:

**Props:**
- `icon`: Optional icon component to display
- `title`: Main heading text
- `description`: Supporting descriptive text
- `action`: Optional call-to-action button configuration
- `className`: Additional CSS classes

The component also exports a `LoadingState` variant that combines the LoadingSpinner with a message, providing a consistent loading experience.


```tsx
const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
  className = ''
}) => {
  return (
    <div className={`text-center py-12 ${className}`}>
      {Icon && (
        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
          <Icon className="w-6 h-6 text-gray-400" />
        </div>
      )}
      
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      
      <p className="text-gray-600 mb-6 max-w-sm mx-auto">{description}</p>
      
      {action && (
        <button onClick={action.onClick} className="btn-primary">
          {action.label}
        </button>
      )}
    </div>
  );
};
```


### LoadingState Variant
The `LoadingState` component is a specialized variant that displays a large spinner with a loading message:


```tsx
export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  className = ''
}) => {
  return (
    <div className={`text-center py-12 ${className}`}>
      <LoadingSpinner size="lg" className="mx-auto mb-4" />
      <p className="text-gray-600">{message}</p>
    </div>
  );
};
```


**Section sources**
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx#L1-L66)

## ErrorBoundary Component

The ErrorBoundary component implements React's error boundary pattern to gracefully handle JavaScript errors in the component tree.

### Implementation Details
The component is implemented as a class component to leverage React's error boundary lifecycle methods:

**Lifecycle Methods:**
- `getDerivedStateFromError`: Updates state when an error is caught
- `componentDidCatch`: Logs error information to the console

**Props:**
- `children`: The component tree to protect
- `fallback`: Optional custom fallback component

When an error occurs, the component displays a user-friendly error message with recovery options.


```tsx
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error!} reset={this.handleReset} />;
      }

      return <DefaultErrorFallback error={this.state.error!} reset={this.handleReset} />;
    }

    return this.props.children;
  }
}
```


### Default Fallback UI
The default fallback UI includes:
- Error icon (XMarkIcon from Heroicons)
- Clear error message
- Development-mode error details (stack trace)
- "Try Again" button to reset the error state
- "Go to Homepage" button for navigation recovery

In development mode, detailed error information is displayed to aid debugging.

**Section sources**
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L1-L95)

## Accessibility and Internationalization

### Accessibility Features
All three components include accessibility considerations:

**LoadingSpinner:**
- Screen reader support via `aria-label` and `sr-only` text
- Sufficient color contrast for visibility
- Appropriate size scaling for different contexts

**EmptyState:**
- Semantic HTML structure with proper heading levels
- High color contrast for text readability
- Keyboard-navigable action buttons
- Clear visual hierarchy

**ErrorBoundary:**
- Clear error messaging with actionable recovery options
- Keyboard-accessible buttons for error recovery
- Detailed error information available via `<details>` element
- Visual indicators (icon, color) to reinforce error state

### Internationalization Readiness
The components are designed with internationalization in mind:
- All text content is passed as props, enabling easy translation
- No hardcoded strings in component logic
- Flexible layout that accommodates varying text lengths
- Support for right-to-left (RTL) languages through CSS variables

**Section sources**
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx#L1-L36)
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx#L1-L66)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L1-L95)

## Performance Considerations

### LoadingSpinner
- Lightweight implementation with minimal DOM nodes
- CSS animation for smooth performance
- No external dependencies
- Size variants optimize for different contexts

### EmptyState
- Simple component tree with minimal re-renders
- Conditional rendering of optional elements
- Efficient prop handling
- No state management overhead

### ErrorBoundary
- Class component with efficient error handling
- Minimal state updates
- Development-only error details prevent production bloat
- Conditional fallback rendering

All components are optimized for performance with:
- No unnecessary re-renders
- Efficient CSS using Tailwind utility classes
- Minimal bundle size impact
- Tree-shakable exports

**Section sources**
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx#L1-L36)
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx#L1-L66)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L1-L95)

## Usage Examples

### Basic LoadingSpinner Usage

```tsx
import { LoadingSpinner } from '@/components/common';

// Default spinner
<LoadingSpinner />

// Small white spinner for dark backgrounds
<LoadingSpinner size="sm" color="white" />

// Large gray spinner with custom styling
<LoadingSpinner size="lg" color="gray" className="mt-8" />
```


### EmptyState Usage

```tsx
import { EmptyState } from '@/components/common';
import { DocumentIcon } from '@heroicons/react/24/outline';

// Empty state with icon and action
<EmptyState
  icon={DocumentIcon}
  title="No Resumes Analyzed"
  description="Upload your resume to get personalized feedback and recommendations."
  action={{
    label: "Upload Resume",
    onClick: handleUpload
  }}
/>

// Loading state variant
import { LoadingState } from '@/components/common';

<LoadingState message="Analyzing your resume..." />
```


### ErrorBoundary Usage

```tsx
import { ErrorBoundary } from '@/components/common';

// Basic error boundary
<ErrorBoundary>
  <SuspiciousComponent />
</ErrorBoundary>

// With custom fallback
const CustomFallback = ({ error, reset }) => (
  <div>
    <h2>Custom Error: {error.message}</h2>
    <button onClick={reset}>Reset</button>
  </div>
);

<ErrorBoundary fallback={CustomFallback}>
  <ProblematicComponent />
</ErrorBoundary>
```


**Section sources**
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx#L1-L36)
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx#L1-L66)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L1-L95)

## Conclusion
The common utility components—LoadingSpinner, EmptyState, and ErrorBoundary—provide essential functionality for creating a polished and resilient user experience in the AI Resume Analyzer application. These components are thoughtfully designed with accessibility, performance, and internationalization in mind, offering flexible customization options while maintaining consistency across the application. By centralizing these patterns, the codebase benefits from reduced duplication, improved maintainability, and a cohesive user interface.

**Referenced Files in This Document**   
- [LoadingSpinner.tsx](../../src/components/common/LoadingSpinner.tsx#L1-L36)
- [EmptyState.tsx](../../src/components/common/EmptyState.tsx#L1-L66)
- [ErrorBoundary.tsx](../../src/components/common/ErrorBoundary.tsx#L1-L95)
- [index.ts](../../src/components/common/index.ts#L1-L2)
- [index.css](../../src/index.css#L1-L85)