# Code Quality and Standards

## Table of Contents
1. [Code Quality Overview](#code-quality-overview)
2. [ESLint Configuration](#eslint-configuration)
3. [TypeScript Standards](#typescript-standards)
4. [React Best Practices](#react-best-practices)
5. [Code Formatting](#code-formatting)
6. [Testing Standards](#testing-standards)
7. [Performance Guidelines](#performance-guidelines)
8. [Security Best Practices](#security-best-practices)
9. [Documentation Standards](#documentation-standards)

## Code Quality Overview

The AI Resume Analyzer project maintains high code quality through automated tools, consistent standards, and best practices. This comprehensive approach ensures maintainable, readable, and robust code across the entire codebase.

### Quality Assurance Tools
```mermaid
graph TD
A[Code Quality] --> B[Static Analysis]
A --> C[Type Checking]
A --> D[Testing]
A --> E[Formatting]

B --> B1[ESLint]
B --> B2[SonarQube]

C --> C1[TypeScript]
C --> C2[Type Coverage]

D --> D1[Unit Tests]
D --> D2[Integration Tests]
D --> D3[E2E Tests]

E --> E1[Prettier]
E --> E2[EditorConfig]

style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#9f9,stroke:#333
style D fill:#ff9,stroke:#333
style E fill:#f99,stroke:#333
```

### Code Quality Metrics
- **TypeScript Coverage**: 100% (strict mode enabled)
- **ESLint Compliance**: Zero warnings or errors
- **Test Coverage**: Target 80%+ line coverage
- **Code Duplication**: < 3% duplicate code
- **Complexity**: Cyclomatic complexity < 10 per function

## ESLint Configuration

### ESLint Setup (`eslint.config.js`)
```javascript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      // Custom rules
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },
)
```

### ESLint Rules Explanation

#### TypeScript-Specific Rules
- **@typescript-eslint/no-unused-vars**: Prevents unused variables (allows underscore prefix for intentional unused)
- **@typescript-eslint/no-explicit-any**: Warns about `any` usage to encourage proper typing
- **@typescript-eslint/strict-boolean-expressions**: Ensures boolean expressions are properly typed

#### React-Specific Rules
- **react-hooks/rules-of-hooks**: Enforces React Hooks rules
- **react-hooks/exhaustive-deps**: Ensures useEffect dependencies are complete
- **react-refresh/only-export-components**: Optimizes Fast Refresh behavior

#### General JavaScript Rules
- **prefer-const**: Enforces `const` for variables that aren't reassigned
- **no-var**: Prohibits `var` declarations in favor of `let`/`const`
- **no-console**: Warns about console statements (customizable per environment)

### Running ESLint
```bash
# Check all files
npm run lint

# Fix auto-fixable issues
npm run lint -- --fix

# Check specific files
npx eslint src/components/upload/FileUpload.tsx

# Run with specific configuration
npx eslint --config eslint.config.js src/
```

## TypeScript Standards

### TypeScript Configuration
```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitReturns": true,
    "noUncheckedIndexedAccess": true
  }
}
```

### Type Definition Standards

#### Interface vs Type Usage
```typescript
// Use interfaces for object shapes that might be extended
interface UserData {
  id: string;
  name: string;
  email: string;
}

interface AdminUser extends UserData {
  permissions: string[];
}

// Use types for unions, intersections, and computed types
type Status = 'pending' | 'completed' | 'error';
type ResponseData<T> = {
  data: T;
  status: Status;
  timestamp: number;
};
```

#### Proper Generic Usage
```typescript
// Generic constraints for better type safety
interface ApiResponse<T extends Record<string, unknown>> {
  data: T;
  success: boolean;
  message?: string;
}

// Utility types for common patterns
type PartialExcept<T, K extends keyof T> = Partial<T> & Pick<T, K>;
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
```

#### Function Type Definitions
```typescript
// Prefer explicit return types for exported functions
export const processFile = async (file: File): Promise<ProcessedFile> => {
  // Implementation
};

// Use function overloads for multiple signatures
function formatAnalysis(results: AnalysisResults): string;
function formatAnalysis(results: AnalysisResults, format: 'json'): object;
function formatAnalysis(results: AnalysisResults, format?: string): string | object {
  // Implementation
}
```

### Type Organization
```typescript
// src/types/index.ts - Centralized type definitions
export interface AnalysisResults {
  sessionId: string;
  overallScore: number;
  categories: CategoryScores;
  recommendations: Recommendation[];
  timestamp: number;
}

export interface CategoryScores {
  content: number;
  formatting: number;
  atsCompatibility: number;
  skills: number;
  experience: number;
}

export type AnalysisStep = 
  | 'upload'
  | 'preview'
  | 'analyzing'
  | 'completed'
  | 'error';
```

## React Best Practices

### Component Structure Standards
```typescript
// Standard component structure
interface ComponentProps {
  // Props interface first
  data: AnalysisResults;
  onUpdate?: (data: AnalysisResults) => void;
  className?: string;
}

const Component: React.FC<ComponentProps> = ({ 
  data, 
  onUpdate, 
  className = '' 
}) => {
  // Hooks in consistent order
  const [localState, setLocalState] = useState<string>('');
  const { globalState } = useContext(AnalysisContext);
  
  // useEffect hooks
  useEffect(() => {
    // Effect logic
  }, [data]);
  
  // Event handlers
  const handleUpdate = useCallback((newData: AnalysisResults) => {
    onUpdate?.(newData);
  }, [onUpdate]);
  
  // Derived values
  const processedData = useMemo(() => {
    return processAnalysisData(data);
  }, [data]);
  
  // Early returns for loading/error states
  if (!data) {
    return <LoadingSpinner />;
  }
  
  // Main render
  return (
    <div className={`component-base ${className}`}>
      {/* JSX content */}
    </div>
  );
};

export default Component;
```

### Hook Usage Guidelines
```typescript
// Custom hooks should start with 'use'
const useAnalysisResults = (sessionId: string) => {
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    if (sessionId) {
      loadResults(sessionId);
    }
  }, [sessionId]);
  
  return { results, loading, refetch: () => loadResults(sessionId) };
};

// Proper dependency arrays
useEffect(() => {
  const timer = setTimeout(() => {
    updateProgress(progress + 10);
  }, 1000);
  
  return () => clearTimeout(timer);
}, [progress]); // Include all dependencies
```

### Error Boundary Implementation
```typescript
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error boundary caught error:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    
    return this.props.children;
  }
}
```

## Code Formatting

### Prettier Configuration (`.prettierrc`)
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false,
  "quoteProps": "as-needed",
  "bracketSpacing": true,
  "bracketSameLine": false,
  "arrowParens": "avoid"
}
```

### EditorConfig (`.editorconfig`)
```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

### File Naming Conventions
```
src/
├── components/
│   ├── upload/
│   │   ├── FileUpload.tsx          # PascalCase for components
│   │   ├── FileUpload.test.tsx     # .test.tsx for tests
│   │   └── index.ts                # Barrel exports
├── hooks/
│   ├── useAnalysis.ts              # camelCase for hooks
│   └── useFileProcessor.ts
├── utils/
│   ├── fileProcessor.ts            # camelCase for utilities
│   └── apiClient.ts
└── types/
    ├── index.ts                    # Centralized types
    └── api.ts                      # Domain-specific types
```

## Testing Standards

### Test Structure
```typescript
// Component.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Component } from './Component';

describe('Component', () => {
  // Test data setup
  const mockProps = {
    data: mockAnalysisResults,
    onUpdate: jest.fn(),
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  describe('rendering', () => {
    it('should render with default props', () => {
      render(<Component {...mockProps} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });
    
    it('should display loading state', () => {
      render(<Component {...mockProps} data={null} />);
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });
  });
  
  describe('interaction', () => {
    it('should call onUpdate when button is clicked', async () => {
      const user = userEvent.setup();
      render(<Component {...mockProps} />);
      
      await user.click(screen.getByRole('button'));
      
      expect(mockProps.onUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          sessionId: mockProps.data.sessionId,
        })
      );
    });
  });
  
  describe('error handling', () => {
    it('should handle API errors gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Test error scenario
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});
```

### Test Utilities
```typescript
// src/test/test-utils.tsx
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnalysisProvider } from '../context/AnalysisContext';

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  
  return (
    <QueryClientProvider client={queryClient}>
      <AnalysisProvider>
        {children}
      </AnalysisProvider>
    </QueryClientProvider>
  );
};

const customRender = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };
```

## Performance Guidelines

### Component Optimization
```typescript
// Use React.memo for expensive components
const ExpensiveComponent = React.memo<Props>(({ data, onUpdate }) => {
  // Component implementation
}, (prevProps, nextProps) => {
  // Custom comparison logic if needed
  return prevProps.data.id === nextProps.data.id;
});

// Use useCallback for stable function references
const MemoizedComponent: React.FC<Props> = ({ items, onItemClick }) => {
  const handleClick = useCallback((id: string) => {
    onItemClick(id);
  }, [onItemClick]);
  
  return (
    <div>
      {items.map(item => (
        <Item key={item.id} item={item} onClick={handleClick} />
      ))}
    </div>
  );
};

// Use useMemo for expensive calculations
const ProcessedData: React.FC<Props> = ({ rawData }) => {
  const processedData = useMemo(() => {
    return expensiveProcessing(rawData);
  }, [rawData]);
  
  return <DataDisplay data={processedData} />;
};
```

### Bundle Optimization
```typescript
// Lazy loading for route components
const LazyComponent = lazy(() => import('./HeavyComponent'));

// Dynamic imports for large utilities
const loadHeavyUtils = async () => {
  const { heavyFunction } = await import('./heavyUtils');
  return heavyFunction;
};

// Code splitting with React.Suspense
<Suspense fallback={<LoadingSpinner />}>
  <LazyComponent />
</Suspense>
```

## Security Best Practices

### Input Validation
```typescript
// Validate and sanitize user inputs
const validateFileUpload = (file: File): ValidationResult => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  
  if (file.size > maxSize) {
    return { isValid: false, error: 'File too large' };
  }
  
  if (!allowedTypes.includes(file.type)) {
    return { isValid: false, error: 'Invalid file type' };
  }
  
  return { isValid: true };
};
```

### API Security
```typescript
// Secure API configuration
const apiClient = axios.create({
  baseURL: process.env.VITE_API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication
apiClient.interceptors.request.use((config) => {
  const token = getApiToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);
```

## Documentation Standards

### Code Comments
```typescript
/**
 * Processes a resume file and extracts text content
 * 
 * @param file - The uploaded resume file
 * @param options - Processing options
 * @returns Promise resolving to processed file data
 * 
 * @example
 * ```typescript
 * const result = await processFile(file, { extractMetadata: true });
 * console.log(result.extractedText);
 * ```
 */
export const processFile = async (
  file: File,
  options: ProcessingOptions = {}
): Promise<ProcessedFile> => {
  // Implementation with inline comments for complex logic
  
  // Extract text based on file type
  let extractedText: string;
  switch (file.type) {
    case 'application/pdf':
      // Use PDF.js for text extraction
      extractedText = await extractFromPDF(file);
      break;
    // ... other cases
  }
  
  return {
    extractedText,
    metadata: options.extractMetadata ? generateMetadata(file) : undefined,
  };
};
```

### README Documentation
Each module should include comprehensive README documentation:
- Purpose and functionality
- Installation and setup
- Usage examples
- API reference
- Contributing guidelines

---

**Referenced Files in This Document**
- [eslint.config.js](../../eslint.config.js)
- [tsconfig.json](../../tsconfig.json)
- [package.json](../../package.json)
- [src/test/setup.ts](../../src/test/setup.ts)