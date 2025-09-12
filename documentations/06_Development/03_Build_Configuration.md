# Build Configuration

## Table of Contents
1. [Build Process Overview](#build-process-overview)
2. [Vite Build Configuration](#vite-build-configuration)
3. [TypeScript Compilation](#typescript-compilation)
4. [Bundle Optimization](#bundle-optimization)
5. [Asset Processing](#asset-processing)
6. [Environment-Specific Builds](#environment-specific-builds)
7. [Build Performance](#build-performance)
8. [Deployment Preparation](#deployment-preparation)
9. [Build Troubleshooting](#build-troubleshooting)

## Build Process Overview

The AI Resume Analyzer uses Vite as its build tool, providing fast builds, optimized bundling, and modern JavaScript features. The build process transforms TypeScript and JSX code into optimized JavaScript bundles suitable for production deployment.

### Build Pipeline
```mermaid
flowchart TD
A[Source Code] --> B[TypeScript Compilation]
B --> C[Bundle Processing]
C --> D[Code Splitting]
D --> E[Asset Optimization]
E --> F[Production Bundle]
F --> G[Deployment Artifacts]

subgraph "Build Steps"
H[ESLint Check] --> B
I[Type Checking] --> B
J[Tree Shaking] --> C
K[Minification] --> E
L[Gzip Compression] --> F
end

style A fill:#f9f,stroke:#333
style G fill:#9f9,stroke:#333
```

### Build Commands
```bash
# Development build with watch mode
npm run dev

# Type-check without emitting files
npm run build:check

# Production build
npm run build

# Preview production build locally
npm run preview
```

## Vite Build Configuration

### Core Configuration (`vite.config.ts`)
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  
  // Build-specific configuration
  build: {
    target: 'es2020',
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    
    // Rollup options for advanced bundling
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@headlessui/react', '@heroicons/react'],
          'ai-vendor': ['openai'],
          'pdf-vendor': ['pdfjs-dist', 'react-pdf'],
          'file-vendor': ['mammoth', 'file-saver']
        }
      }
    }
  }
})
```

### Build Target Configuration
- **Target**: ES2020 for modern browser support
- **Output Directory**: `dist/` folder
- **Source Maps**: Disabled in production for smaller bundles
- **Chunk Size Warning**: 1MB threshold

### Plugin Configuration
```typescript
plugins: [
  react({
    // Enable React Fast Refresh in development
    fastRefresh: true,
    
    // JSX runtime configuration
    jsxRuntime: 'automatic'
  })
]
```

## TypeScript Compilation

### TypeScript Configuration (`tsconfig.json`)
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### App-Specific TypeScript Config (`tsconfig.app.json`)
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "composite": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo"
  },
  "include": ["src"]
}
```

### Node.js TypeScript Config (`tsconfig.node.json`)
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "composite": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["node"]
  },
  "include": ["vite.config.ts"]
}
```

### Type Checking Process
1. **Pre-build Check**: `tsc -b` validates all TypeScript files
2. **Incremental Compilation**: Reuses previous compilation results
3. **Strict Mode**: Enforces strict type checking rules
4. **Error Reporting**: Detailed error messages with file locations

## Bundle Optimization

### Manual Chunk Splitting Strategy
The application uses strategic chunk splitting to optimize loading performance:

```typescript
manualChunks: {
  // Core React libraries - loaded on every page
  'react-vendor': ['react', 'react-dom', 'react-router-dom'],
  
  // UI components - commonly used across pages
  'ui-vendor': ['@headlessui/react', '@heroicons/react'],
  
  // AI functionality - only for analysis pages
  'ai-vendor': ['openai'],
  
  // PDF processing - only for upload/preview pages
  'pdf-vendor': ['pdfjs-dist', 'react-pdf'],
  
  // File handling - for upload and export functionality
  'file-vendor': ['mammoth', 'file-saver']
}
```

### Bundle Size Analysis
```bash
# Analyze bundle composition
npm run build -- --analyze

# Check bundle sizes
du -sh dist/assets/*

# Gzip compression simulation
gzip -c dist/assets/index.*.js | wc -c
```

### Tree Shaking Configuration
Vite automatically performs tree shaking to eliminate dead code:

1. **ES Modules**: Uses ES module imports for better tree shaking
2. **Side Effects**: Properly configured in `package.json`
3. **Library Optimization**: Unused library code is removed
4. **CSS Purging**: Tailwind CSS purges unused styles

### Dependency Optimization
```typescript
optimizeDeps: {
  // Force re-optimization on each dev server start
  force: true,
  
  // Include Node.js polyfills for browser compatibility
  include: ['buffer', 'process', 'util'],
  
  // Exclude heavy libraries that cause bundling issues
  exclude: ['pdfjs-dist', 'tesseract.js', 'mammoth', 'openai', 'unpdf']
}
```

## Asset Processing

### Static Asset Handling
Vite processes various asset types automatically:

```typescript
// Images
import logoUrl from '/logo.png'

// Fonts
import fontUrl from '/fonts/custom-font.woff2'

// JSON data
import config from '/config.json'
```

### Asset Optimization Pipeline
1. **Image Optimization**: Automatic compression and format optimization
2. **Font Loading**: Preload critical fonts
3. **CSS Processing**: PostCSS with Autoprefixer
4. **JavaScript Minification**: Terser minification in production

### Public Directory Structure
```
public/
├── logo.png          # Application logo
├── favicon.ico       # Browser favicon
├── robots.txt        # Search engine instructions
└── manifest.json     # Progressive Web App manifest
```

## Environment-Specific Builds

### Development Build
```bash
npm run dev
```
- **Hot Module Replacement**: Instant updates without page refresh
- **Source Maps**: Full source map support for debugging
- **Development Server**: Fast development server with CORS enabled
- **Error Overlay**: In-browser error display

### Production Build
```bash
npm run build
```
- **Minification**: JavaScript and CSS minification
- **Compression**: Gzip compression ready assets
- **Optimization**: Dead code elimination and tree shaking
- **Caching**: Long-term caching with content hashes

### Staging Build
```bash
NODE_ENV=staging npm run build
```
- **Analytics Enabled**: User behavior tracking
- **Error Reporting**: Enhanced error tracking
- **Performance Monitoring**: Real user monitoring
- **Feature Flags**: Staging-specific features

## Build Performance

### Build Speed Optimization
1. **Parallel Processing**: Multi-core CPU utilization
2. **Incremental Builds**: Only rebuild changed files
3. **Cache Utilization**: Leverage build cache
4. **Dependency Pre-bundling**: Pre-bundle stable dependencies

### Build Time Metrics
```bash
# Measure build time
time npm run build

# Detailed build analysis
npm run build -- --profile

# Memory usage monitoring
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### Performance Benchmarks
- **Development Start**: < 3 seconds
- **Hot Reload**: < 100ms
- **Production Build**: < 60 seconds
- **Bundle Size**: < 2MB gzipped

### Memory Optimization
```bash
# Increase Node.js memory limit for large builds
export NODE_OPTIONS="--max-old-space-size=4096"

# Monitor memory usage during build
node --max-old-space-size=4096 ./node_modules/.bin/vite build
```

## Deployment Preparation

### Build Output Structure
```
dist/
├── assets/
│   ├── index-[hash].js           # Main application bundle
│   ├── index-[hash].css          # Main stylesheet
│   ├── react-vendor-[hash].js    # React libraries chunk
│   ├── ui-vendor-[hash].js       # UI libraries chunk
│   ├── ai-vendor-[hash].js       # AI libraries chunk
│   ├── pdf-vendor-[hash].js      # PDF processing chunk
│   └── file-vendor-[hash].js     # File handling chunk
├── index.html                    # Main HTML file
├── logo.png                      # Static assets
└── manifest.json                 # Web app manifest
```

### Content Hash Strategy
- **Cache Busting**: Content-based hashes for files
- **Long-term Caching**: Immutable asset caching
- **Progressive Loading**: Efficient chunk loading strategy

### Deployment Checklist
- [ ] Environment variables configured
- [ ] Build completes without warnings
- [ ] Bundle size within acceptable limits
- [ ] All assets properly referenced
- [ ] Security headers configured
- [ ] Performance metrics validated

## Build Troubleshooting

### Common Build Issues

#### Out of Memory Errors
```bash
# Solution: Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

#### TypeScript Compilation Errors
```bash
# Check TypeScript configuration
npx tsc --noEmit

# Clear TypeScript build cache
rm -rf node_modules/.tmp
```

#### Bundle Size Warnings
```bash
# Analyze bundle composition
npm run build -- --analyze

# Check individual chunk sizes
ls -lah dist/assets/
```

#### Asset Loading Issues
```bash
# Verify asset paths in build output
grep -r "assets/" dist/

# Check public directory structure
ls -la public/
```

#### Dependency Resolution Problems
```bash
# Clear package manager cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Debug Build Process
```bash
# Enable verbose logging
DEBUG=vite:* npm run build

# Profile build performance
npm run build -- --profile

# Check Rollup warnings
npm run build 2>&1 | grep -i warning
```

### Build Environment Validation
```bash
# Check Node.js version
node --version

# Verify npm version
npm --version

# Validate package.json
npm run build:check

# Test production build locally
npm run preview
```

## Advanced Build Configuration

### Custom Build Scripts
```json
{
  "scripts": {
    "build:analyze": "vite build --analyze",
    "build:profile": "vite build --profile",
    "build:check": "tsc -b",
    "build:clean": "rm -rf dist && npm run build"
  }
}
```

### Rollup Plugin Configuration
```typescript
import { defineConfig } from 'vite'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      filename: 'dist/stats.html',
      open: true,
      gzipSize: true
    })
  ]
})
```

---

**Referenced Files in This Document**
- [vite.config.ts](../../vite.config.ts)
- [tsconfig.json](../../tsconfig.json)
- [tsconfig.app.json](../../tsconfig.app.json)
- [tsconfig.node.json](../../tsconfig.node.json)
- [package.json](../../package.json)