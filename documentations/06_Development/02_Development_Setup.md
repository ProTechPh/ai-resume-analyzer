# Development Setup

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Installation Process](#installation-process)
4. [Development Configuration](#development-configuration)
5. [Build Configuration](#build-configuration)
6. [Development Scripts](#development-scripts)
7. [Code Quality Setup](#code-quality-setup)
8. [IDE Configuration](#ide-configuration)
9. [Troubleshooting Common Issues](#troubleshooting-common-issues)

## Prerequisites

### Required Software
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher (comes with Node.js)
- **Git**: Latest version for version control

### System Requirements
- **RAM**: Minimum 4GB, recommended 8GB
- **Storage**: At least 2GB free space for dependencies
- **OS**: Windows 10+, macOS 10.15+, or Linux Ubuntu 18.04+

### Recommended Tools
- **VS Code**: With TypeScript and React extensions
- **Node Version Manager**: For managing multiple Node.js versions
- **Git GUI**: GitKraken, SourceTree, or VS Code Git integration

## Environment Setup

### 1. Clone the Repository
```bash
git clone https://github.com/ProTechPh/ai-resume-analyzer.git
cd ai-resume-analyzer
```

### 2. Environment Variables Configuration
Create environment files for different environments:

#### `.env` (for local development)
```env
# AI Service Configuration
VITE_FXN_API_KEY=your_function_network_api_key_here

# Analytics Configuration
VITE_ANALYTICS_ENABLED=false

# Development Configuration
VITE_NODE_ENV=development
```

#### `.env.production` (for production)
```env
# AI Service Configuration
VITE_FXN_API_KEY=your_production_api_key_here

# Analytics Configuration
VITE_ANALYTICS_ENABLED=true

# Production Configuration
VITE_NODE_ENV=production
```

### 3. API Key Setup
1. Sign up for Function Network API at [https://function.network](https://function.network)
2. Generate an API key from your dashboard
3. Add the key to your `.env` file
4. **Never commit API keys to version control**

## Installation Process

### 1. Install Dependencies
```bash
# Install all dependencies
npm install

# For development dependencies only
npm install --only=dev

# For production dependencies only
npm install --only=prod
```

### 2. Verify Installation
```bash
# Check if all packages are installed correctly
npm list

# Check for outdated packages
npm outdated

# Check for security vulnerabilities
npm audit
```

### 3. Post-Installation Setup
```bash
# Run initial build to ensure everything works
npm run build

# Run tests to verify setup
npm test

# Start development server
npm run dev
```

## Development Configuration

### Vite Configuration (`vite.config.ts`)
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  
  // Development server configuration
  server: {
    port: 5173,
    host: true,
    cors: true,
    headers: {
      'Cross-Origin-Embedder-Policy': 'credentialless',
      'Cross-Origin-Opener-Policy': 'same-origin'
    }
  },
  
  // Dependency optimization
  optimizeDeps: {
    force: true,
    include: ['buffer', 'process', 'util'],
    exclude: ['pdfjs-dist', 'tesseract.js', 'mammoth', 'openai', 'unpdf']
  },
  
  // Build configuration
  build: {
    target: 'es2020',
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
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
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Tailwind Configuration (`tailwind.config.js`)
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        }
      }
    },
  },
  plugins: [],
}
```

## Build Configuration

### Production Build Optimization
The build process includes several optimizations:

1. **Code Splitting**: Automatic route-based code splitting
2. **Tree Shaking**: Dead code elimination
3. **Bundle Analysis**: Chunk size optimization
4. **Asset Optimization**: Image and font optimization

### Build Process
```bash
# TypeScript compilation check
npm run build:check

# Production build
npm run build

# Preview production build locally
npm run preview
```

### Build Output Structure
```
dist/
├── assets/
│   ├── index-[hash].js        # Main application bundle
│   ├── react-vendor-[hash].js # React libraries
│   ├── ui-vendor-[hash].js    # UI libraries
│   ├── ai-vendor-[hash].js    # AI libraries
│   └── [other-chunks].js      # Additional chunks
├── index.html                 # Main HTML file
└── manifest.json             # Web app manifest
```

## Development Scripts

### Available Scripts
```json
{
  "scripts": {
    "dev": "vite",                    // Start development server
    "build": "tsc -b && vite build", // Build for production
    "lint": "eslint .",               // Run ESLint
    "preview": "vite preview",        // Preview production build
    "test": "vitest",                 // Run tests
    "test:ui": "vitest --ui",         // Run tests with UI
    "test:coverage": "vitest --coverage" // Run tests with coverage
  }
}
```

### Development Workflow
1. **Start Development**: `npm run dev`
2. **Run Tests**: `npm run test` (in separate terminal)
3. **Lint Code**: `npm run lint` (before committing)
4. **Build**: `npm run build` (before deployment)

## Code Quality Setup

### ESLint Configuration (`eslint.config.js`)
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
    },
  },
)
```

### Testing Configuration (`vitest.config.ts`)
```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
```

## IDE Configuration

### VS Code Recommended Extensions
Create `.vscode/extensions.json`:
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "ms-vscode.vscode-eslint",
    "ms-vscode.vscode-json",
    "ms-vscode.test-adapter-converter"
  ]
}
```

### VS Code Settings
Create `.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "tailwindCSS.experimental.classRegex": [
    ["clsx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

### VS Code Tasks
Create `.vscode/tasks.json`:
```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "type": "npm",
      "script": "dev",
      "group": "build",
      "label": "Start Development Server",
      "isBackground": true
    },
    {
      "type": "npm",
      "script": "test",
      "group": "test",
      "label": "Run Tests"
    }
  ]
}
```

## Troubleshooting Common Issues

### Port Already in Use
```bash
# Kill process using port 5173
npx kill-port 5173

# Or use different port
npm run dev -- --port 3000
```

### Node Module Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Compilation Errors
```bash
# Check TypeScript configuration
npx tsc --noEmit

# Clear TypeScript cache
npx tsc --build --clean
```

### Memory Issues During Build
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### PDF Processing Issues
```bash
# Clear Vite cache
npx vite --force

# Ensure PDF.js worker is properly configured
```

### Environment Variable Issues
1. Ensure `.env` file is in project root
2. Restart development server after changes
3. Check variable names start with `VITE_`
4. Verify no spaces around `=` in `.env` file

---

**Referenced Files in This Document**
- [vite.config.ts](../../vite.config.ts)
- [package.json](../../package.json)
- [tsconfig.json](../../tsconfig.json)
- [eslint.config.js](../../eslint.config.js)
- [tailwind.config.js](../../tailwind.config.js)