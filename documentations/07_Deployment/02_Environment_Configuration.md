# Environment Configuration

## Table of Contents
1. [Environment Variables Overview](#environment-variables-overview)
2. [Configuration Files](#configuration-files)
3. [Environment-Specific Settings](#environment-specific-settings)
4. [Security Considerations](#security-considerations)
5. [Runtime Configuration](#runtime-configuration)
6. [Configuration Validation](#configuration-validation)
7. [Deployment Configuration](#deployment-configuration)
8. [Troubleshooting Configuration Issues](#troubleshooting-configuration-issues)

## Environment Variables Overview

The AI Resume Analyzer uses Vite's environment variable system to manage configuration across different deployment environments. All client-side environment variables must be prefixed with `VITE_` to be accessible in the browser.

### Environment Variable Categories

```mermaid
graph TD
A[Environment Variables] --> B[API Configuration]
A --> C[Feature Flags]
A --> D[Analytics Settings]
A --> E[Build Configuration]

B --> B1[VITE_FXN_API_KEY]
B --> B2[VITE_API_BASE_URL]

C --> C1[VITE_ANALYTICS_ENABLED]
C --> C2[VITE_DEBUG_MODE]

D --> D1[VITE_VERCEL_ANALYTICS]
D --> D2[VITE_GA_TRACKING_ID]

E --> E1[VITE_NODE_ENV]
E --> E2[VITE_BUILD_VERSION]

style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#9f9,stroke:#333
style D fill:#ff9,stroke:#333
style E fill:#f99,stroke:#333
```

## Configuration Files

### Environment Files Structure
```
project-root/
├── .env                    # Default environment variables
├── .env.local             # Local overrides (git-ignored)
├── .env.development       # Development-specific variables
├── .env.staging          # Staging environment variables
├── .env.production       # Production environment variables
└── .env.example          # Template file for reference
```

### Environment File Hierarchy
Vite loads environment files in this order (later files override earlier ones):
1. `.env`
2. `.env.local`
3. `.env.[mode]`
4. `.env.[mode].local`

### Sample Environment Files

#### `.env.example` (Template)
```env
# AI Service Configuration
VITE_FXN_API_KEY=your_function_network_api_key_here

# Analytics Configuration
VITE_ANALYTICS_ENABLED=true
VITE_VERCEL_ANALYTICS=true

# Debug and Development
VITE_DEBUG_MODE=false
VITE_NODE_ENV=production

# Build Information
VITE_BUILD_VERSION=1.0.0
VITE_BUILD_TIMESTAMP=

# Optional: Custom API Endpoint
VITE_API_BASE_URL=https://api.function.network/v1
```

#### `.env.development`
```env
# AI Service Configuration
VITE_FXN_API_KEY=dev_api_key_placeholder

# Analytics Configuration - Disabled in development
VITE_ANALYTICS_ENABLED=false
VITE_VERCEL_ANALYTICS=false

# Debug Mode - Enabled for development
VITE_DEBUG_MODE=true
VITE_NODE_ENV=development

# Development API Endpoint
VITE_API_BASE_URL=https://dev-api.function.network/v1

# Development-specific features
VITE_MOCK_API=true
VITE_SHOW_DEV_TOOLS=true
```

#### `.env.production`
```env
# AI Service Configuration
VITE_FXN_API_KEY=prod_api_key_from_hosting_platform

# Analytics Configuration - Enabled in production
VITE_ANALYTICS_ENABLED=true
VITE_VERCEL_ANALYTICS=true

# Debug Mode - Disabled for production
VITE_DEBUG_MODE=false
VITE_NODE_ENV=production

# Production API Endpoint
VITE_API_BASE_URL=https://api.function.network/v1

# Production optimizations
VITE_ENABLE_COMPRESSION=true
VITE_ENABLE_CACHING=true
```

## Environment-Specific Settings

### Development Environment
**Purpose**: Local development with debugging enabled and analytics disabled.

**Key Characteristics**:
- Mock API responses for testing
- Detailed error logging
- Hot module replacement
- Source maps enabled
- Analytics disabled

**Configuration**:
```env
VITE_NODE_ENV=development
VITE_DEBUG_MODE=true
VITE_ANALYTICS_ENABLED=false
VITE_MOCK_API=true
VITE_HOT_RELOAD=true
```

### Staging Environment
**Purpose**: Pre-production testing with production-like settings.

**Key Characteristics**:
- Real API endpoints
- Analytics enabled for testing
- Performance monitoring
- Error tracking enabled
- Limited debug information

**Configuration**:
```env
VITE_NODE_ENV=staging
VITE_DEBUG_MODE=false
VITE_ANALYTICS_ENABLED=true
VITE_ERROR_REPORTING=true
VITE_PERFORMANCE_MONITORING=true
```

### Production Environment
**Purpose**: Live production environment with full optimization.

**Key Characteristics**:
- Production API keys
- Full analytics tracking
- Error reporting
- Performance optimization
- Security hardening

**Configuration**:
```env
VITE_NODE_ENV=production
VITE_DEBUG_MODE=false
VITE_ANALYTICS_ENABLED=true
VITE_ERROR_REPORTING=true
VITE_SECURITY_HEADERS=true
```

## Security Considerations

### API Key Management
```typescript
// Secure API key handling
const getApiKey = (): string => {
  const apiKey = import.meta.env.VITE_FXN_API_KEY;
  
  if (!apiKey || apiKey === 'your_api_key_here') {
    console.warn('API key not configured, using demo mode');
    return 'demo-key';
  }
  
  return apiKey;
};
```

### Environment Variable Security Best Practices
1. **Never commit real API keys**: Use placeholder values in repository
2. **Use hosting platform secrets**: Configure real values in deployment platform
3. **Rotate keys regularly**: Update API keys periodically
4. **Limit key permissions**: Use minimal required permissions
5. **Monitor key usage**: Track API key usage and anomalies

### Sensitive Data Handling
```typescript
// Example of secure configuration access
export const config = {
  apiKey: import.meta.env.VITE_FXN_API_KEY || 'demo-key',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'https://api.function.network/v1',
  analyticsEnabled: import.meta.env.VITE_ANALYTICS_ENABLED === 'true',
  debugMode: import.meta.env.VITE_DEBUG_MODE === 'true',
  
  // Derived configurations
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  mode: import.meta.env.MODE
};
```

## Runtime Configuration

### Configuration Access Patterns
```typescript
// Centralized configuration module
// src/config/index.ts
export const appConfig = {
  // API Configuration
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://api.function.network/v1',
    key: import.meta.env.VITE_FXN_API_KEY || 'demo-key',
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000', 10)
  },
  
  // Feature Flags
  features: {
    analytics: import.meta.env.VITE_ANALYTICS_ENABLED === 'true',
    debugMode: import.meta.env.VITE_DEBUG_MODE === 'true',
    mockApi: import.meta.env.VITE_MOCK_API === 'true'
  },
  
  // Build Information
  build: {
    version: import.meta.env.VITE_BUILD_VERSION || '1.0.0',
    timestamp: import.meta.env.VITE_BUILD_TIMESTAMP || new Date().toISOString(),
    environment: import.meta.env.MODE
  }
};
```

### Conditional Feature Loading
```typescript
// Conditional analytics loading
useEffect(() => {
  if (appConfig.features.analytics) {
    // Load analytics scripts only when enabled
    import('@vercel/analytics/react').then(({ Analytics }) => {
      // Initialize analytics
    });
  }
}, []);
```

### Environment-Specific Behavior
```typescript
// Environment-specific error handling
const handleError = (error: Error) => {
  if (appConfig.features.debugMode) {
    console.error('Detailed error:', error);
  } else {
    console.error('An error occurred');
  }
  
  if (appConfig.features.errorReporting) {
    // Send to error reporting service
    reportError(error);
  }
};
```

## Configuration Validation

### Startup Validation
```typescript
// Configuration validation on app startup
const validateConfiguration = (): boolean => {
  const requiredVars = [
    'VITE_FXN_API_KEY',
    'VITE_API_BASE_URL'
  ];
  
  const missingVars = requiredVars.filter(varName => {
    const value = import.meta.env[varName];
    return !value || value === 'your_api_key_here';
  });
  
  if (missingVars.length > 0) {
    console.warn('Missing environment variables:', missingVars);
    return false;
  }
  
  return true;
};

// Usage in App.tsx
useEffect(() => {
  const isValid = validateConfiguration();
  if (!isValid) {
    setDemoMode(true);
  }
}, []);
```

### Runtime Checks
```typescript
// API key validation
const validateApiKey = async (apiKey: string): Promise<boolean> => {
  try {
    const response = await fetch(`${appConfig.api.baseUrl}/validate`, {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    return response.ok;
  } catch {
    return false;
  }
};
```

## Deployment Configuration

### Vercel Configuration
```json
// vercel.json
{
  "env": {
    "VITE_FXN_API_KEY": "@vite_fxn_api_key",
    "VITE_ANALYTICS_ENABLED": "true",
    "VITE_NODE_ENV": "production"
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Cross-Origin-Embedder-Policy",
          "value": "credentialless"
        },
        {
          "key": "Cross-Origin-Opener-Policy",
          "value": "same-origin"
        }
      ]
    }
  ]
}
```

### Netlify Configuration
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  VITE_ANALYTICS_ENABLED = "true"
  VITE_NODE_ENV = "production"

[[headers]]
  for = "/*"
  [headers.values]
    Cross-Origin-Embedder-Policy = "credentialless"
    Cross-Origin-Opener-Policy = "same-origin"
```

### Docker Configuration
```dockerfile
# Dockerfile
FROM node:18-alpine

# Build arguments for environment variables
ARG VITE_FXN_API_KEY
ARG VITE_ANALYTICS_ENABLED=true
ARG VITE_NODE_ENV=production

# Set environment variables
ENV VITE_FXN_API_KEY=$VITE_FXN_API_KEY
ENV VITE_ANALYTICS_ENABLED=$VITE_ANALYTICS_ENABLED
ENV VITE_NODE_ENV=$VITE_NODE_ENV

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3000"]
```

## Troubleshooting Configuration Issues

### Common Problems and Solutions

#### Environment Variables Not Loading
```bash
# Check if variables are properly prefixed
echo $VITE_FXN_API_KEY

# Verify file location and syntax
cat .env

# Check for hidden characters
hexdump -C .env | head
```

#### API Key Not Working
```typescript
// Debug API key issues
console.log('API Key length:', import.meta.env.VITE_FXN_API_KEY?.length);
console.log('API Key first 10 chars:', import.meta.env.VITE_FXN_API_KEY?.substring(0, 10));
```

#### Build-Time vs Runtime Issues
```typescript
// Check when variables are available
console.log('Build time env:', import.meta.env);
console.log('Runtime mode:', import.meta.env.MODE);
```

#### Platform-Specific Configuration Issues
```bash
# Vercel: Check environment variables
vercel env ls

# Netlify: Check site settings
netlify env:list

# Local: Check process environment
printenv | grep VITE_
```

### Configuration Testing
```typescript
// Configuration test utility
export const testConfiguration = () => {
  const tests = [
    {
      name: 'API Key Present',
      test: () => Boolean(import.meta.env.VITE_FXN_API_KEY),
      required: true
    },
    {
      name: 'Analytics Configured',
      test: () => typeof import.meta.env.VITE_ANALYTICS_ENABLED === 'string',
      required: false
    },
    {
      name: 'Environment Mode Set',
      test: () => Boolean(import.meta.env.MODE),
      required: true
    }
  ];
  
  return tests.map(test => ({
    ...test,
    passed: test.test()
  }));
};
```

---

**Referenced Files in This Document**
- [vite.config.ts](../../vite.config.ts)
- [App.tsx](../../src/App.tsx)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)