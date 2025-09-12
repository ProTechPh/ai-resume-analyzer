# Technology Stack

## Table of Contents
1. [Frontend Technologies](#frontend-technologies)
2. [Development Tools](#development-tools)
3. [Build and Bundling](#build-and-bundling)
4. [Testing Framework](#testing-framework)
5. [External Services](#external-services)
6. [Code Quality and Linting](#code-quality-and-linting)
7. [Dependencies Analysis](#dependencies-analysis)
8. [Browser Compatibility](#browser-compatibility)

## Frontend Technologies

### Core Framework
- **React 19.1.1**: Modern React framework with latest features including concurrent rendering, automatic batching, and improved SSR capabilities
- **TypeScript ~5.8.3**: Strongly typed JavaScript for better development experience and reduced runtime errors
- **React Router DOM 7.8.2**: Declarative routing for React applications with data loading capabilities

### State Management
- **React Context API**: Built-in React state management for global application state
- **React Query (TanStack Query) 5.87.1**: Server state management, caching, and synchronization

### UI Components and Styling
- **Tailwind CSS 4.1.13**: Utility-first CSS framework for rapid UI development
- **Headless UI React 2.2.7**: Unstyled, accessible UI components
- **Heroicons React 2.2.0**: Beautiful hand-crafted SVG icons
- **Framer Motion 12.23.12**: Production-ready motion library for React

### Form Handling and User Input
- **React Hook Form 7.62.0**: Performant, flexible forms with easy validation
- **React Dropzone 14.3.8**: Simple React hook to create drag 'n' drop zone for files

## Development Tools

### Build Tool and Development Server
- **Vite 7.1.2**: Fast build tool with hot module replacement and optimized production builds
- **@vitejs/plugin-react 5.0.0**: Official React plugin for Vite

### Node.js Polyfills
- **Buffer 6.0.3**: Node.js buffer implementation for browser
- **Process 0.11.10**: Process object polyfill
- **Util 0.12.5**: Node.js util module for browser

## Build and Bundling

### Configuration
```javascript
// vite.config.ts highlights
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['buffer', 'process', 'util'],
    exclude: ['pdfjs-dist', 'tesseract.js', 'mammoth', 'unpdf']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@headlessui/react', '@heroicons/react'],
          'pdf-vendor': ['pdfjs-dist', 'react-pdf'],
          'file-vendor': ['mammoth', 'file-saver']
        }
      }
    }
  }
})
```

### Bundle Splitting Strategy
- **react-vendor**: Core React libraries
- **ui-vendor**: UI component libraries
- **ai-vendor**: AI and machine learning libraries
- **pdf-vendor**: PDF processing libraries
- **file-vendor**: File manipulation libraries

## Testing Framework

### Testing Libraries
- **Vitest 3.2.4**: Fast unit test framework powered by Vite
- **@testing-library/react 16.3.0**: Testing utilities for React components
- **@testing-library/jest-dom 6.8.0**: Custom Jest matchers for DOM testing
- **@testing-library/user-event 14.6.1**: User interaction simulation
- **jsdom 26.1.0**: JavaScript implementation of WHATWG DOM and HTML standards

### Test Scripts
```json
{
  "test": "vitest",
  "test:ui": "vitest --ui",
  "test:coverage": "vitest --coverage"
}
```

## External Services

### AI and Machine Learning
- **Openrouter API**: Custom AI service endpoint for resume processing and analysis

### Job Search Integration
- **Multi-Platform Job Search**: Search across LinkedIn, Indeed, and 16+ premium job sites
- **Advanced Job Filtering**: Filter by 25+ criteria including job type, company size, tech stack, and salary
- **Smart Job Matching**: AI-powered algorithm for skill-to-job compatibility scoring

### Document Processing
- **PDF.js (pdfjs-dist) 5.4.149**: PDF parsing and rendering library
- **React PDF 10.1.0**: React component for PDF viewing
- **unpdf 1.2.2**: PDF text extraction utility
- **Mammoth 1.10.0**: DOCX to HTML/text conversion
- **Tesseract.js 6.0.1**: OCR (Optical Character Recognition) library

### File Handling and Export
- **File Saver 2.0.5**: Client-side file downloading
- **jsPDF 3.0.2**: PDF generation library
- **html2canvas 1.4.1**: Screenshots of DOM elements

## Code Quality and Linting

### ESLint Configuration
- **ESLint 9.33.0**: JavaScript/TypeScript linting
- **@eslint/js 9.33.0**: ESLint JavaScript configurations
- **typescript-eslint 8.39.1**: TypeScript-specific linting rules
- **eslint-plugin-react-hooks 5.2.0**: React Hooks linting rules
- **eslint-plugin-react-refresh 0.4.20**: React Fast Refresh linting

### Code Formatting
- **PostCSS 8.5.6**: CSS transformation tool
- **Autoprefixer 10.4.21**: Automatic vendor prefixes for CSS

## Dependencies Analysis

### Production Dependencies (Main)
```json
{
  "react": "^19.1.1",
  "react-dom": "^19.1.1",
  "typescript": "~5.8.3",
  "@tanstack/react-query": "^5.87.1",
  "react-router-dom": "^7.8.2",
  "tailwindcss": "^4.1.13"
}
```

### Development Dependencies
```json
{
  "vite": "^7.1.2",
  "vitest": "^3.2.4",
  "@testing-library/react": "^16.3.0",
  "eslint": "^9.33.0",
  "typescript-eslint": "^8.39.1"
}
```

### Specialized Libraries
```json
{
  "pdfjs-dist": "^5.4.149",
  "mammoth": "^1.10.0",
  "tesseract.js": "^6.0.1",
  "jspdf": "^3.0.2"
}
```

## Browser Compatibility

### Supported Browsers
- **Chrome**: Latest 2 versions
- **Firefox**: Latest 2 versions
- **Safari**: Latest 2 versions
- **Edge**: Latest 2 versions

### Modern JavaScript Features Used
- **ES2020+**: Optional chaining, nullish coalescing
- **ES Modules**: Native ES module support
- **Async/Await**: For asynchronous operations
- **Web APIs**: FileReader, Blob, URL, fetch

### Polyfills and Fallbacks
- **Node.js polyfills**: For browser compatibility with Node.js modules
- **Buffer polyfill**: For binary data handling
- **Process polyfill**: For environment variables access

## Architecture Decisions

### Why React 19?
- **Concurrent Features**: Improved rendering performance
- **Automatic Batching**: Better state update optimization
- **New Hooks**: Enhanced developer experience

### Why Vite over Create React App?
- **Faster Development**: Lightning-fast HMR
- **Better Tree Shaking**: Smaller production bundles
- **Modern Build**: Native ES modules support
- **Plugin Ecosystem**: Rich ecosystem of plugins

### Why Tailwind CSS?
- **Utility-First**: Rapid prototyping and development
- **Design System**: Consistent spacing and colors
- **Tree Shaking**: Only used styles in production
- **Responsive Design**: Mobile-first responsive utilities

### Why React Query?
- **Server State**: Specialized for server state management
- **Caching**: Intelligent caching and background updates
- **Error Handling**: Built-in error and loading states
- **DevTools**: Excellent debugging experience

## Performance Considerations

### Bundle Size Optimization
- **Code Splitting**: Automatic route-based splitting
- **Tree Shaking**: Dead code elimination
- **Lazy Loading**: Dynamic imports for heavy components
- **Vendor Chunking**: Separate vendor bundles for better caching

### Runtime Performance
- **React 19 Features**: Concurrent rendering and automatic batching
- **Memo and Callback**: Strategic use of React.memo and useCallback
- **Virtual Scrolling**: For large result lists
- **Image Optimization**: Proper image sizing and loading

### Network Optimization
- **API Caching**: React Query for intelligent caching
- **Request Deduplication**: Automatic request deduplication
- **Background Updates**: Fresh data without loading states
- **Offline Support**: Service worker for offline functionality

---

**Referenced Files in This Document**
- [package.json](../../package.json)
- [vite.config.ts](../../vite.config.ts)
- [tailwind.config.js](../../tailwind.config.js)
- [tsconfig.json](../../tsconfig.json)
- [eslint.config.js](../../eslint.config.js)