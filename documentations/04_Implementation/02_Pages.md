# Application Pages

## Table of Contents
1. [Page Architecture Overview](#page-architecture-overview)
2. [Core Application Pages](#core-application-pages)
3. [Product and Marketing Pages](#product-and-marketing-pages)
4. [Support and Help Pages](#support-and-help-pages)
5. [Legal and Compliance Pages](#legal-and-compliance-pages)
6. [Navigation and Routing](#navigation-and-routing)
7. [Page State Management](#page-state-management)
8. [SEO and Meta Information](#seo-and-meta-information)
9. [Accessibility Implementation](#accessibility-implementation)

## Page Architecture Overview

The AI Resume Analyzer application follows a page-based architecture where each route corresponds to a specific React component. All pages are organized under the `src/pages/` directory and use React Router for navigation.

### Page Structure
```mermaid
graph TD
A[App.tsx] --> B[React Router]
B --> C[Layout Component]
C --> D[Page Components]
D --> E[Core Pages]
D --> F[Product Pages]
D --> G[Support Pages]
D --> H[Legal Pages]

E --> E1[HomePage]
E --> E2[UploadPage]
E --> E3[AnalysisPage]
E --> E4[ResultsPage]
E --> E5[DetailedReportPage]
E --> E6[SampleAnalysisPage]

F --> F1[FeaturesPage]

G --> G1[HelpCenterPage]
G --> G2[ContactPage]
G --> G3[StatusPage]

H --> H1[PrivacyPolicyPage]
H --> H2[TermsOfServicePage]
H --> H3[CookiePolicyPage]

style A fill:#f9f,stroke:#333
style E fill:#bbf,stroke:#333
style F fill:#9f9,stroke:#333
style G fill:#ff9,stroke:#333
style H fill:#f99,stroke:#333
```

### Page Export Structure (`src/pages/index.ts`)
```typescript
export { default as HomePage } from './HomePage';
export { default as UploadPage } from './UploadPage';
export { default as AnalysisPage } from './AnalysisPage';
export { default as ResultsPage } from './ResultsPage';
export { default as DetailedReportPage } from './DetailedReportPage';
export { default as SampleAnalysisPage } from './SampleAnalysisPage';
export { default as FeaturesPage } from './FeaturesPage';
export { default as HelpCenterPage } from './HelpCenterPage';
export { default as ContactPage } from './ContactPage';
export { default as StatusPage } from './StatusPage';
export { default as PrivacyPolicyPage } from './PrivacyPolicyPage';
export { default as TermsOfServicePage } from './TermsOfServicePage';
export { default as CookiePolicyPage } from './CookiePolicyPage';
```

## Core Application Pages

### HomePage (`/`)
**Purpose**: Landing page that introduces the application and guides users to start their resume analysis journey.

**Key Features**:
- Hero section with value proposition
- Feature highlights and benefits
- Call-to-action buttons leading to upload
- Testimonials and social proof
- Sample analysis preview

**Components Used**:
- Hero section with animated elements
- Feature cards with icons
- Statistics and metrics display
- Call-to-action buttons

### UploadPage (`/upload`)
**Purpose**: File upload interface where users can submit their resume documents for analysis.

**Key Features**:
- Drag-and-drop file upload
- File format validation (PDF, DOCX, TXT)
- File size checking (max 10MB)
- Upload progress indication
- File preview functionality

**Integration Points**:
- `FileUpload` component for upload interface
- `FilePreview` component for document preview
- `AnalysisContext` for state management
- `FileProcessor` for text extraction

### AnalysisPage (`/analyze`)
**Purpose**: Real-time analysis progress display showing the AI processing status.

**Key Features**:
- Progress indicator with percentage
- Analysis stage information
- Real-time status updates
- Error handling and retry options
- Estimated completion time

**Components Used**:
- `AnalysisProgress` component
- Progress bars and animations
- Status messages and icons
- Error boundaries for error handling

### ResultsPage (`/results`)
**Purpose**: Comprehensive display of analysis results with scores, recommendations, and actionable insights.

**Key Features**:
- Overall score display with visual indicators
- Category-wise breakdown (Content, Formatting, ATS, Skills, Experience)
- Personalized recommendations list
- Export functionality for results
- Navigation to detailed report

**Components Used**:
- `ScoreCard` for score visualization
- `RecommendationsList` for feedback display
- Export buttons and modals
- Charts and progress rings

### DetailedReportPage (`/detailed-report`)
**Purpose**: In-depth analysis report with detailed insights, suggestions, and comprehensive feedback.

**Key Features**:
- Detailed category analysis
- Specific improvement suggestions
- Industry-specific insights
- Skills gap analysis
- ATS compatibility details
- Downloadable report options

**Content Sections**:
- Executive summary
- Detailed scoring breakdown
- Category-specific analysis
- Recommendations with priorities
- Industry benchmarks

### SampleAnalysisPage (`/sample-analysis`)
**Purpose**: Demonstration page showing a sample analysis result to help users understand the value proposition.

**Key Features**:
- Mock resume analysis results
- Interactive elements and tooltips
- Feature explanations
- Call-to-action to try with own resume
- Educational content about resume optimization

## Product and Marketing Pages

### FeaturesPage (`/features`)
**Purpose**: Comprehensive overview of application features and capabilities.

**Key Features**:
- Feature comparison table
- Interactive feature demonstrations
- Use case scenarios
- Benefits and value propositions
- Pricing information (if applicable)

**Content Structure**:
- AI-powered analysis
- Multi-format support
- ATS compatibility checking
- Skills assessment
- Export and sharing options
- Privacy and security features

## Support and Help Pages

### HelpCenterPage (`/help`)
**Purpose**: Comprehensive help documentation and frequently asked questions.

**Key Features**:
- Searchable knowledge base
- Categorized help articles
- Step-by-step tutorials
- Video guides and screenshots
- Contact information for support

**Content Categories**:
- Getting started guide
- Upload troubleshooting
- Understanding results
- Technical requirements
- Account and privacy

### ContactPage (`/contact`)
**Purpose**: Contact form and information for user support and inquiries.

**Key Features**:
- Contact form with validation
- Multiple contact methods
- Response time expectations
- FAQ links
- Emergency support information

**Form Fields**:
- Name and email (required)
- Subject selection
- Message text area
- Attachment upload
- Priority level selection

### StatusPage (`/status`)
**Purpose**: System status and service availability information.

**Key Features**:
- Real-time service status
- Historical uptime data
- Planned maintenance notifications
- Performance metrics
- Incident reports and updates

**Status Categories**:
- API services
- File processing
- AI analysis
- Export functionality
- Third-party integrations

## Legal and Compliance Pages

### PrivacyPolicyPage (`/privacy`)
**Purpose**: Detailed privacy policy explaining data collection, usage, and protection practices.

**Key Sections**:
- Information collection practices
- Data usage and processing
- Cookie and tracking policies
- Data sharing and third parties
- User rights and controls
- Contact information for privacy concerns

### TermsOfServicePage (`/terms`)
**Purpose**: Legal terms and conditions for using the application.

**Key Sections**:
- Service description and availability
- User responsibilities and restrictions
- Intellectual property rights
- Limitation of liability
- Termination and suspension
- Governing law and disputes

### CookiePolicyPage (`/cookies`)
**Purpose**: Specific information about cookie usage and user consent management.

**Key Sections**:
- Types of cookies used
- Cookie purposes and functionality
- Third-party cookies
- Cookie management and opt-out
- Legal basis for cookie usage

## Navigation and Routing

### Route Configuration
```typescript
// App.tsx routing setup
<Routes>
  <Route path="/" element={<Layout />}>
    <Route index element={<HomePage />} />
    <Route path="upload" element={<UploadPage />} />
    <Route path="analyze" element={<AnalysisPage />} />
    <Route path="results" element={<ResultsPage />} />
    <Route path="detailed-report" element={<DetailedReportPage />} />
    <Route path="sample-analysis" element={<SampleAnalysisPage />} />
    
    {/* Product pages */}
    <Route path="features" element={<FeaturesPage />} />
    
    {/* Support pages */}
    <Route path="help" element={<HelpCenterPage />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="status" element={<StatusPage />} />
    
    {/* Legal pages */}
    <Route path="privacy" element={<PrivacyPolicyPage />} />
    <Route path="terms" element={<TermsOfServicePage />} />
    <Route path="cookies" element={<CookiePolicyPage />} />
  </Route>
</Routes>
```

### Lazy Loading Implementation
```typescript
// Lazy loading for better performance
const HomePage = lazy(() => import('./pages/HomePage'));
const UploadPage = lazy(() => import('./pages/UploadPage'));
const ResultsPage = lazy(() => import('./pages/ResultsPage'));
// ... other lazy-loaded pages

// Suspense wrapper for loading states
<Suspense fallback={<LoadingSpinner />}>
  <HomePage />
</Suspense>
```

### Navigation Patterns
1. **Linear Flow**: Homepage → Upload → Analysis → Results
2. **Non-linear Access**: Direct navigation to any page via header
3. **Context-Aware**: Analysis and Results require uploaded file
4. **Fallback Handling**: Redirect to upload if no file context

## Page State Management

### Context Integration
Most pages integrate with the `AnalysisContext` to access shared state:

```typescript
const {
  sessionId,
  uploadedFile,
  extractedText,
  analysisResults,
  currentStep,
  progress,
  error,
  isLoading,
  uploadFile,
  startAnalysis,
  resetAnalysis
} = useAnalysis();
```

### Page-Specific State
Each page manages its own local state for:
- Form inputs and validation
- UI state (modals, dropdowns, etc.)
- Local loading states
- Page-specific error handling

### State Persistence
- Session data persists across page navigation
- Form data is temporarily cached
- Analysis results are stored until reset
- User preferences are saved in localStorage

## SEO and Meta Information

### Meta Tags Implementation
Each page should include appropriate meta tags for SEO:

```typescript
// Example meta implementation
useEffect(() => {
  document.title = 'AI Resume Analyzer - Upload Your Resume';
  document.querySelector('meta[name="description"]')?.setAttribute(
    'content', 
    'Upload your resume for AI-powered analysis and improvement suggestions.'
  );
}, []);
```

### Structured Data
Pages include structured data for better search engine understanding:
- Organization information
- Service descriptions
- FAQ structured data
- Breadcrumb navigation

### Social Media Meta Tags
Open Graph and Twitter Card meta tags for social sharing:
- Page titles and descriptions
- Featured images
- Site branding
- Social media handles

## Accessibility Implementation

### Semantic HTML Structure
All pages use proper semantic HTML elements:
```typescript
<main role="main">
  <section aria-labelledby="hero-heading">
    <h1 id="hero-heading">AI Resume Analyzer</h1>
  </section>
</main>
```

### Keyboard Navigation
- Tab order is logical and intuitive
- Skip links for main content
- Focus indicators are visible
- Keyboard shortcuts where appropriate

### Screen Reader Support
- ARIA labels and descriptions
- Heading hierarchy (h1 → h2 → h3)
- Alternative text for images
- Form labels and error messages

### Color and Contrast
- WCAG AA compliance for color contrast
- Information conveyed beyond color alone
- High contrast mode support
- Color-blind friendly palettes

---

**Referenced Files in This Document**
- [App.tsx](../../src/App.tsx)
- [HomePage.tsx](../../src/pages/HomePage.tsx)
- [UploadPage.tsx](../../src/pages/UploadPage.tsx)
- [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx)
- [ResultsPage.tsx](../../src/pages/ResultsPage.tsx)
- [pages/index.ts](../../src/pages/index.ts)