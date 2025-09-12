# Testing



## Table of Contents
1. [Testing Strategy Overview](#testing-strategy-overview)
2. [Testing Setup and Configuration](#testing-setup-and-configuration)
3. [Unit Testing Core Utilities](#unit-testing-core-utilities)
4. [Component Testing for UI Elements](#component-testing-for-ui-elements)
5. [Integration Testing Critical Workflows](#integration-testing-critical-workflows)
6. [Test Coverage Goals and Validation](#test-coverage-goals-and-validation)
7. [Example Test Implementations](#example-test-implementations)
8. [Contributor Guidance](#contributor-guidance)
9. [Challenges in Testing AI-Dependent Functionality](#challenges-in-testing-ai-dependent-functionality)

## Testing Strategy Overview

The ai-resume-analyzer application employs a comprehensive testing strategy that encompasses unit tests, component tests, and integration tests to ensure reliability and functionality across all layers of the application. The testing framework is built on Vitest, leveraging its fast execution and seamless integration with the Vite development environment. This strategy ensures that both individual utilities and complex user interactions are thoroughly validated.

The test suite focuses on three primary areas:
- **Unit tests** for core utilities like FileProcessor, ensuring individual functions behave as expected
- **Component tests** for UI elements such as FileUpload and ScoreCard, verifying visual output and user interactions
- **Integration tests** for critical workflows, validating the end-to-end functionality of key application features

This multi-layered approach provides confidence in the application's stability while enabling developers to catch issues early in the development process.

## Testing Setup and Configuration

The testing environment is configured through the setup.ts file, which establishes the necessary mocks and environment variables for consistent test execution. The configuration ensures that tests run in isolation without dependencies on external services or the actual browser environment.


```mermaid
flowchart TD
A["Test Execution"] --> B["Environment Setup"]
B --> C["Mock Environment Variables"]
C --> D["Mock Browser APIs"]
D --> E["Initialize Test Framework"]
E --> F["Run Test Suites"]
F --> G["Generate Coverage Report"]
style A fill:#4C97FF,stroke:#333
style B fill:#4C97FF,stroke:#333
style C fill:#4C97FF,stroke:#333
style D fill:#4C97FF,stroke:#333
style E fill:#4C97FF,stroke:#333
style F fill:#4C97FF,stroke:#333
style G fill:#4C97FF,stroke:#333
```


**Diagram sources**
- [setup.ts](../../src/test/setup.ts#L1-L60)

**Section sources**
- [setup.ts](../../src/test/setup.ts#L1-L60)

### Environment Variable Mocking

The setup.ts file defines mock environment variables that are used throughout the test suite:


```typescript
Object.defineProperty(import.meta, 'env', {
  value: {
    VITE_FXN_API_KEY: 'test-api-key',
    VITE_API_BASE_URL: 'http://localhost:3001/api',
    VITE_APP_NAME: 'AI Resume Analyzer',
    MODE: 'test',
    DEV: false,
    PROD: false,
  },
  writable: true,
});
```


This ensures that components relying on environment variables receive consistent values during testing, preventing configuration-related test failures.

### Browser API Mocking

To enable testing in a Node.js environment, critical browser APIs are mocked:

- **FileReader**: Mocked to simulate file reading operations without actual file system access
- **URL.createObjectURL**: Mocked to return a consistent "mocked-url" string
- **Canvas API**: Mocked through HTMLCanvasElement.prototype.getContext to support PDF.js functionality

These mocks allow the application's file processing and rendering features to be tested without requiring a full browser environment, significantly improving test speed and reliability.

## Unit Testing Core Utilities

The FileProcessor utility is a critical component responsible for handling file validation, processing, and text extraction. Its unit tests in FileProcessor.test.ts comprehensively validate its functionality across various scenarios.


```mermaid
classDiagram
class FileProcessor {
+validateFile(file : File) { isValid : boolean; error? : string }
+formatFileSize(bytes : number) string
+getSupportedExtensions() string[]
+getSupportedMimeTypes() string[]
+processFile(file : File) Promise<ProcessedFile>
}
class FileProcessorTest {
+validates file size correctly
+validates file type correctly
+accepts valid files
+rejects empty files
+formats bytes correctly
+returns correct extensions
+returns correct MIME types
}
FileProcessorTest --> FileProcessor : "tests"
```


**Diagram sources**
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)
- [FileProcessor.test.ts](../../src/test/FileProcessor.test.ts#L1-L74)

**Section sources**
- [FileProcessor.test.ts](../../src/test/FileProcessor.test.ts#L1-L74)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts#L1-L273)

### File Validation Testing

The FileProcessor's validateFile method is tested against multiple edge cases to ensure robust file handling:


```typescript
describe('validateFile', () => {
  it('validates file size correctly', () => {
    const largeFile = new File(['content'], 'large.pdf', { type: 'application/pdf' });
    Object.defineProperty(largeFile, 'size', { value: 15 * 1024 * 1024 }); // 15MB
    
    const result = fileProcessor.validateFile(largeFile);
    
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('exceeds the maximum limit');
  });

  it('validates file type correctly', () => {
    const invalidFile = new File(['content'], 'resume.txt', { type: 'text/html' });
    
    const result = fileProcessor.validateFile(invalidFile);
    
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('not supported');
  });

  it('accepts valid files', () => {
    const validFile = new File(['content'], 'resume.pdf', { type: 'application/pdf' });
    Object.defineProperty(validFile, 'size', { value: 1024 * 1024 }); // 1MB
    
    const result = fileProcessor.validateFile(validFile);
    
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('rejects empty files', () => {
    const emptyFile = new File([], 'empty.pdf', { type: 'application/pdf' });
    
    const result = fileProcessor.validateFile(emptyFile);
    
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('empty');
  });
});
```


These tests verify that the FileProcessor correctly enforces the 10MB file size limit, validates MIME types against supported formats (PDF, DOCX, TXT), and properly handles edge cases like empty files.

### Utility Function Testing

Additional tests validate the supporting utility functions:


```typescript
describe('formatFileSize', () => {
  it('formats bytes correctly', () => {
    expect(fileProcessor.formatFileSize(0)).toBe('0 Bytes');
    expect(fileProcessor.formatFileSize(1024)).toBe('1 KB');
    expect(fileProcessor.formatFileSize(1024 * 1024)).toBe('1 MB');
    expect(fileProcessor.formatFileSize(1536)).toBe('1.5 KB');
  });
});

describe('getSupportedExtensions', () => {
  it('returns correct extensions', () => {
    const extensions = fileProcessor.getSupportedExtensions();
    
    expect(extensions).toContain('.pdf');
    expect(extensions).toContain('.docx');
    expect(extensions).toContain('.txt');
  });
});
```


These tests ensure that helper functions used in the UI for displaying file information work correctly across different input values.

## Component Testing for UI Elements

UI components are tested using Vitest with React Testing Library to ensure they render correctly and respond appropriately to user interactions. The FileUpload and ScoreCard components are key examples of this testing approach.


```mermaid
sequenceDiagram
participant Test as Test
participant Component as Component
participant User as UserEvent
participant DOM as DOM
Test->>Component : render component
Component->>DOM : mount to virtual DOM
Test->>User : simulate user action
User->>Component : trigger event
Component->>Component : update state
Component->>DOM : re-render
Test->>DOM : query elements
DOM-->>Test : return elements
Test->>Test : make assertions
```


**Diagram sources**
- [FileUpload.test.tsx](../../src/test/FileUpload.test.tsx#L1-L97)
- [ScoreCard.test.tsx](../../src/test/ScoreCard.test.tsx#L1-L91)

**Section sources**
- [FileUpload.test.tsx](../../src/test/FileUpload.test.tsx#L1-L97)
- [ScoreCard.test.tsx](../../src/test/ScoreCard.test.tsx#L1-L91)

### FileUpload Component Testing

The FileUpload component tests verify both visual rendering and interactive behavior:


```typescript
describe('FileUpload Component', () => {
  const mockOnFileSelect = vi.fn();
  const defaultProps = {
    onFileSelect: mockOnFileSelect,
    acceptedTypes: ['.pdf', '.docx', '.txt'],
    maxSize: 10 * 1024 * 1024, // 10MB
    isLoading: false,
  };

  it('renders correctly', () => {
    render(<FileUpload {...defaultProps} />);
    
    expect(screen.getByText('Upload your resume')).toBeInTheDocument();
    expect(screen.getByText('Choose File')).toBeInTheDocument();
    expect(screen.getByText('Supported formats: PDF, DOCX, TXT')).toBeInTheDocument();
  });

  it('shows loading state when isLoading is true', () => {
    render(<FileUpload {...defaultProps} isLoading={true} />);
    
    expect(screen.getByText('Processing your resume...')).toBeInTheDocument();
  });

  it('accepts valid file types', async () => {
    const user = userEvent.setup();
    render(<FileUpload {...defaultProps} />);
    
    const file = createMockFile('resume.pdf', 1024, 'application/pdf');
    const input = screen.getByRole('textbox', { hidden: true });
    
    await user.upload(input, file);
    
    expect(mockOnFileSelect).toHaveBeenCalledWith(file);
  });
});
```


These tests validate that:
- The component displays the correct text content and UI elements
- Loading states are properly reflected in the UI
- File upload functionality triggers the onFileSelect callback with the correct file object
- Error states and rejection messages are displayed appropriately

### ScoreCard Component Testing

The ScoreCard component tests focus on conditional rendering and dynamic content based on props:


```typescript
describe('ScoreCard Component', () => {
  const mockProps = {
    overallScore: 85,
    categoryScores: {
      content: 88,
      formatting: 82,
      atsCompatibility: 90,
      skills: 85,
      experience: 80,
    },
    showDetails: true,
  };

  it('renders overall score correctly', () => {
    render(<ScoreCard {...mockProps} />);
    
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('/ 100')).toBeInTheDocument();
    expect(screen.getByText('Overall Score')).toBeInTheDocument();
    expect(screen.getByText('Excellent')).toBeInTheDocument();
  });

  it('renders category breakdown when showDetails is true', () => {
    render(<ScoreCard {...mockProps} />);
    
    expect(screen.getByText('Category Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Formatting')).toBeInTheDocument();
  });

  it('does not render category breakdown when showDetails is false', () => {
    render(<ScoreCard {...mockProps} showDetails={false} />);
    
    expect(screen.queryByText('Category Breakdown')).not.toBeInTheDocument();
  });

  it('displays correct score description for different ranges', () => {
    const { rerender } = render(<ScoreCard {...mockProps} overallScore={90} />);
    expect(screen.getByText('Excellent')).toBeInTheDocument();
    
    rerender(<ScoreCard {...mockProps} overallScore={75} />);
    expect(screen.getByText('Good')).toBeInTheDocument();
    
    rerender(<ScoreCard {...mockProps} overallScore={60} />);
    expect(screen.getByText('Average')).toBeInTheDocument();
    
    rerender(<ScoreCard {...mockProps} overallScore={45} />);
    expect(screen.getByText('Needs Improvement')).toBeInTheDocument();
  });
});
```


These tests verify that:
- The score gauge displays the correct score value and description
- Category breakdown is conditionally rendered based on the showDetails prop
- Score descriptions update dynamically based on the overallScore value
- Trend information is properly displayed when provided

## Integration Testing Critical Workflows

Integration tests validate the interaction between multiple components and systems, ensuring that critical user workflows function correctly from end to end.


```mermaid
flowchart TD
A["User Uploads File"] --> B["File Validation"]
B --> C{"Valid?"}
C --> |Yes| D["Process File Content"]
C --> |No| E["Display Error Message"]
D --> F["Analyze Resume with AI"]
F --> G["Generate ScoreCard"]
G --> H["Display Results"]
style A fill:#F9D5E5,stroke:#333
style B fill:#F9D5E5,stroke:#333
style C fill:#F9D5E5,stroke:#333
style D fill:#F9D5E5,stroke:#333
style E fill:#F9D5E5,stroke:#333
style F fill:#F9D5E5,stroke:#333
style G fill:#F9D5E5,stroke:#333
style H fill:#F9D5E5,stroke:#333
```


**Diagram sources**
- [FileUpload.test.tsx](../../src/test/FileUpload.test.tsx#L85-L97)
- [FileProcessor.test.ts](../../src/test/FileProcessor.test.ts#L1-L74)

**Section sources**
- [FileUpload.test.tsx](../../src/test/FileUpload.test.tsx#L85-L97)

### File Upload Workflow Integration

The integration test for the file upload workflow verifies the complete flow from file selection to processing:


```typescript
describe('FileUpload Integration', () => {
  it('handles file upload workflow', async () => {
    const user = userEvent.setup();
    const mockOnFileSelect = vi.fn();
    
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        acceptedTypes={['.pdf']}
        maxSize={10 * 1024 * 1024}
        isLoading={false}
      />
    );
    
    // Create a valid PDF file
    const file = createMockFile('test-resume.pdf', 5000, 'application/pdf');
    
    // Upload the file
    const input = screen.getByRole('textbox', { hidden: true });
    await user.upload(input, file);
    
    // Verify the callback was called
    expect(mockOnFileSelect).toHaveBeenCalledWith(file);
  });
});
```


This test simulates a complete user interaction, ensuring that the FileUpload component properly handles the file selection event and passes the file to the parent component for processing.

## Test Coverage Goals and Validation

The testing strategy aims for comprehensive coverage of both functionality and edge cases to ensure application reliability.

### Coverage Goals

The test suite targets the following coverage metrics:
- **FileProcessor**: 95%+ line coverage, including all validation edge cases
- **FileUpload**: 90%+ line coverage, including all UI states and user interactions
- **ScoreCard**: 95%+ line coverage, including all conditional rendering scenarios

### Edge Case Validation

The tests specifically target challenging edge cases:


```typescript
// Invalid file types
it('validates file type correctly', () => {
  const invalidFile = new File(['content'], 'resume.txt', { type: 'text/html' });
  
  const result = fileProcessor.validateFile(invalidFile);
  
  expect(result.isValid).toBe(false);
  expect(result.error).toContain('not supported');
});

// Empty files
it('rejects empty files', () => {
  const emptyFile = new File([], 'empty.pdf', { type: 'application/pdf' });
  
  const result = fileProcessor.validateFile(emptyFile);
  
  expect(result.isValid).toBe(false);
  expect(result.error).toContain('empty');
});

// Large files
it('validates file size correctly', () => {
  const largeFile = new File(['content'], 'large.pdf', { type: 'application/pdf' });
  Object.defineProperty(largeFile, 'size', { value: 15 * 1024 * 1024 }); // 15MB
  
  const result = fileProcessor.validateFile(largeFile);
  
  expect(result.isValid).toBe(false);
  expect(result.error).toContain('exceeds the maximum limit');
});
```


These tests ensure the application gracefully handles invalid inputs and provides clear error messages to users.

## Example Test Implementations

The test suite demonstrates several key testing patterns and best practices.

### Assertion Patterns

The tests use descriptive assertions that clearly express the expected behavior:


```typescript
expect(result.isValid).toBe(false);
expect(result.error).toContain('exceeds the maximum limit');
expect(screen.getByText('Upload your resume')).toBeInTheDocument();
expect(mockOnFileSelect).toHaveBeenCalledWith(file);
```


### Mock Usage

External dependencies are mocked to isolate the components under test:


```typescript
const mockOnFileSelect = vi.fn();
const mockViewReport = vi.fn();
const mockExport = vi.fn();

// Mock environment variables in setup.ts
Object.defineProperty(import.meta, 'env', {
  value: {
    VITE_FXN_API_KEY: 'test-api-key',
    VITE_API_BASE_URL: 'http://localhost:3001/api',
  },
  writable: true,
});
```


### Component Rendering Tests

The React Testing Library approach focuses on user-centric testing:


```typescript
render(<FileUpload {...defaultProps} />);
expect(screen.getByText('Upload your resume')).toBeInTheDocument();

const input = screen.getByRole('textbox', { hidden: true });
await user.upload(input, file);
```


This approach tests the component as a user would interact with it, rather than testing implementation details.

## Contributor Guidance

This section provides guidance for contributors on maintaining and extending the test suite.

### Writing New Tests

When adding new tests, follow these guidelines:
1. Use descriptive test names that clearly express the behavior being tested
2. Test one behavior per test case
3. Use mocks for external dependencies
4. Test both happy paths and edge cases
5. Follow the existing pattern for similar components

### Running the Test Suite

The test suite can be executed using the following commands:
- `npm test` - Run all tests once
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage reporting

### Interpreting Coverage Reports

Coverage reports help identify untested code paths. Focus on:
- Lines not covered by any test
- Branches not taken in conditional logic
- Functions not called during test execution

Address uncovered areas by adding targeted tests that validate the missing functionality.

## Challenges in Testing AI-Dependent Functionality

Testing AI-dependent functionality presents unique challenges that require specialized approaches.

### Asynchronous Operations

The application's AI analysis involves asynchronous operations that must be properly handled in tests:


```typescript
it('handles file upload workflow', async () => {
  const user = userEvent.setup();
  // ... test setup
  await user.upload(input, file);
  // await ensures the asynchronous upload is complete
});
```


Using async/await patterns ensures tests wait for asynchronous operations to complete before making assertions.

### External Service Dependencies

The AI analysis relies on external APIs that cannot be called during testing. These are addressed through:
- Mocking environment variables that contain API keys
- Using mock implementations for API client services
- Testing the integration points without making actual API calls

The current test suite focuses on the frontend components and utilities, with AI service integration tested separately in the services layer.

**Section sources**
- [FileProcessor.test.ts](../../src/test/FileProcessor.test.ts#L1-L74)
- [FileUpload.test.tsx](../../src/test/FileUpload.test.tsx#L1-L97)
- [ScoreCard.test.tsx](../../src/test/ScoreCard.test.tsx#L1-L91)
- [setup.ts](../../src/test/setup.ts#L1-L60)

**Referenced Files in This Document**   
- [FileProcessor.test.ts](../../src/test/FileProcessor.test.ts)
- [FileUpload.test.tsx](../../src/test/FileUpload.test.tsx)
- [ScoreCard.test.tsx](../../src/test/ScoreCard.test.tsx)
- [setup.ts](../../src/test/setup.ts)
- [FileProcessor.ts](../../src/utils/FileProcessor.ts)
- [FileUpload.tsx](../../src/components/upload/FileUpload.tsx)
- [ScoreCard.tsx](../../src/components/results/ScoreCard.tsx)