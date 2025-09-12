# Deployment



## Table of Contents
1. [Build Process with Vite](#build-process-with-vite)
2. [Production Build Commands and Output Structure](#production-build-commands-and-output-structure)
3. [Deployment Options](#deployment-options)
4. [Environment Variable Management](#environment-variable-management)
5. [Performance Optimization Techniques](#performance-optimization-techniques)
6. [Common Deployment Issues](#common-deployment-issues)
7. [Monitoring and Maintenance Best Practices](#monitoring-and-maintenance-best-practices)

## Build Process with Vite

The ai-resume-analyzer application leverages **Vite** as its build tool, providing a fast development experience and optimized production builds. Vite's configuration is defined in `vite.config.ts`, which includes settings for plugins, server behavior, build optimization, and dependency handling.

Key aspects of the Vite configuration include:

- **React Plugin**: The `@vitejs/plugin-react` plugin enables React fast refresh and JSX support.
- **Alias Configuration**: Node.js polyfills (`buffer`, `process`, `util`) are aliased for browser compatibility, essential for client-side file processing libraries like `mammoth` and `pdfjs-dist`.
- **Server Configuration**: The development server runs on port 5173 with CORS enabled and Cross-Origin policies set for secure embedded content rendering.
- **Dependency Optimization**: Critical polyfills are included in optimization, while heavy AI and PDF processing libraries are excluded to prevent worker-related issues.


```typescript
// Relevant snippet from vite.config.ts
resolve: {
  alias: {
    util: 'util',
    buffer: 'buffer',
    process: 'process/browser',
  },
},
optimizeDeps: {
  include: ['buffer', 'process', 'util'],
  exclude: ['pdfjs-dist', 'tesseract.js', 'mammoth', 'openai', 'unpdf'],
}
```


This configuration ensures that large dependencies are not pre-bundled, reducing startup time and avoiding compatibility issues during development.

**Section sources**
- [vite.config.ts](../../vite.config.ts#L1-L82)

## Production Build Commands and Output Structure

The production build process is orchestrated through npm scripts defined in `package.json`. The build command compiles TypeScript and bundles the application for deployment.

### Build Commands

```json
"scripts": {
  "build": "tsc -b && vite build",
  "preview": "vite preview"
}
```


- `npm run build`: Executes a full production build:
  1. `tsc -b` compiles all TypeScript files using project references (`tsconfig.app.json`, `tsconfig.node.json`)
  2. `vite build` bundles the application, generating static assets in the `dist/` directory
- `npm run preview`: Locally serves the production build to verify functionality before deployment

### Output Structure
After running `npm run build`, the output is placed in the `dist/` directory:

```
dist/
├── assets/               # Bundled JS/CSS with hash-named files
├── index.html            # Entry point with asset references
└── [other static assets] # Images, fonts, etc.
```


Assets are automatically code-split and hashed for cache busting. The build includes source maps (`sourcemap: false` by default) to reduce bundle size.

**Section sources**
- [package.json](../../package.json#L5-L10)
- [vite.config.ts](../../vite.config.ts#L50-L65)

## Deployment Options

The ai-resume-analyzer is a static site that can be deployed on various platforms. Below are recommended options with configuration specifics.

### Vercel
Vercel provides seamless integration with Vite projects.

**Recommended Configuration:**
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**: Set `VITE_FXN_API_KEY` in project settings
- **Framework Preset**: Auto-detected as Vite

No additional configuration file is required. Vercel automatically detects the Vite setup and optimizes accordingly.

### Netlify
Netlify supports Vite out of the box.

**Recommended Configuration:**
- **Build Command**: `npm run build`
- **Publish Directory**: `dist`
- **Environment Variables**: Add `VITE_FXN_API_KEY` in site settings
- **netlify.toml (Optional)**:

```toml
[redirects](./redirects.md)
  from = "/*"
  to = "/index.html"
  status = 200
```

This ensures SPA routing works correctly by redirecting all routes to `index.html`.

### Traditional Static Hosting
For services like AWS S3, Google Cloud Storage, or GitHub Pages:

1. Run `npm run build`
2. Upload the contents of the `dist/` folder
3. Configure the web server to serve `index.html` for all routes (SPA fallback)
4. Set proper MIME types for `.js`, `.css`, and font files

**GitHub Pages Note**: Use the `gh-pages` branch and configure the root directory as the source.

**Section sources**
- [README.md](../../README.md#L211-L215)
- [package.json](../../package.json#L8-L9)

## Environment Variable Management

Environment variables are crucial for API integrations and must be properly configured for production.

### Required Environment Variable
| Variable | Description |
|--------|-------------|
| `VITE_FXN_API_KEY` | Function Network API key for AI resume analysis |

**Important Notes:**
- Variables must be prefixed with `VITE_` to be exposed to the client (Vite convention)
- Never commit `.env` files to version control
- Use platform-specific environment management (Vercel, Netlify, etc.) for production

### Setup Process
1. Create a `.env` file based on `.env.example`
2. Add your API key:

```env
VITE_FXN_API_KEY=your_actual_key_here
```

3. Deploy without committing the file

The application accesses the variable via `import.meta.env.VITE_FXN_API_KEY` in services like `AIResumeAnalyzer.ts`.

**Section sources**
- [README.md](../../README.md#L187-L210)
- [src/services/AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)

## Performance Optimization Techniques

The application implements several optimization strategies for improved load time and runtime performance.

### Code Splitting and Chunking
Vite's Rollup-based build system uses manual code splitting to create vendor chunks:


```typescript
manualChunks: {
  'react-vendor': ['react', 'react-dom', 'react-router-dom'],
  'ui-vendor': ['@headlessui/react', '@heroicons/react', 'framer-motion'],
  'form-vendor': ['react-hook-form', 'react-hot-toast'],
  'query-vendor': ['@tanstack/react-query', 'axios'],
  'ai-vendor': ['openai'],
  'pdf-vendor': ['pdfjs-dist', 'react-pdf'],
  'file-vendor': ['mammoth', 'file-saver', 'react-dropzone'],
}
```


This strategy enables better caching by separating framework, UI, and service dependencies.

### Lazy Loading
Heavy components and services use dynamic imports:
- `LazyAIResumeAnalyzer.ts` for deferred AI service loading
- `LazyFileProcessor.ts` for on-demand file processing logic

### Asset Optimization
- **Image Compression**: Logo and assets are optimized for web delivery
- **CSS Optimization**: Tailwind CSS is purged to remove unused classes
- **JS Minification**: Enabled by default in production builds
- **Gzip/Brotli**: Enabled via hosting platform (Vercel, Netlify)

### Caching Strategy
- **Long-term caching** for hashed assets
- **Cache invalidation** via filename hashing
- **No caching** for `index.html` (cache-control: no-cache)

**Section sources**
- [vite.config.ts](../../vite.config.ts#L50-L58)
- [src/utils/LazyFileProcessor.ts](../../src/utils/LazyFileProcessor.ts)
- [src/services/LazyAIResumeAnalyzer.ts](../../src/services/LazyAIResumeAnalyzer.ts)

## Common Deployment Issues

### Routing Configuration for SPA Behavior
Single Page Applications require server-side routing fallback to `index.html`.

**Solutions by Platform:**
- **Vercel**: Automatic handling
- **Netlify**: Add `_redirects` file or `netlify.toml`
- **AWS S3**: Configure routing rules in bucket settings
- **Nginx**: Use `try_files $uri $uri/ /index.html;`

### MIME Type Handling
Ensure proper MIME types for:
- `.js` → `application/javascript`
- `.css` → `text/css`
- Web fonts (`.woff2`, `.woff`) → correct font MIME types

Incorrect MIME types can block resource loading, especially for `pdfjs-dist` workers.

### Cache Invalidation
After deployment, users may see stale content due to browser caching.

**Strategies:**
- **Versioned Assets**: Vite automatically hashes filenames
- **Cache Busting**: Append version query parameter if needed
- **Service Worker Management**: Avoid service workers unless implementing PWA features
- **CDN Purging**: Manually purge CDN cache after major updates

### CORS and Security Headers
The application sets critical headers in development:

```typescript
headers: {
  'Cross-Origin-Embedder-Policy': 'credentialless',
  'Cross-Origin-Opener-Policy': 'same-origin',
}
```


Ensure these are preserved or properly configured in production to support embedded PDF rendering.

**Section sources**
- [vite.config.ts](../../vite.config.ts#L35-L40)
- [README.md](../../README.md#L211-L215)

## Monitoring and Maintenance Best Practices

### Monitoring
- **Vercel Analytics**: Enabled via `@vercel/analytics` for performance and usage tracking
- **Error Tracking**: Implement Sentry or LogRocket for client-side error monitoring
- **Uptime Monitoring**: Use third-party services (e.g., UptimeRobot) to monitor availability

### Maintenance
- **Dependency Updates**: Regularly update dependencies using `npm outdated` and `npm update`
- **Security Audits**: Run `npm audit` periodically
- **Performance Testing**: Use Lighthouse to audit performance, accessibility, and SEO
- **Backup Strategy**: Maintain backups of environment variables and configuration

### Best Practices
1. **Automated Deployments**: Connect to GitHub for CI/CD
2. **Staging Environment**: Deploy to preview URLs before production
3. **Version Control**: Tag releases in Git
4. **Documentation**: Keep README updated with deployment instructions
5. **API Key Rotation**: Regularly rotate `VITE_FXN_API_KEY` and update in all environments

By following these practices, the ai-resume-analyzer can maintain high availability, performance, and security in production.

**Section sources**
- [README.md](../../README.md#L211-L215)
- [package.json](../../package.json#L11-L13)
- [vite.config.ts](../../vite.config.ts#L35-L40)

**Referenced Files in This Document**   
- [vite.config.ts](../../vite.config.ts)
- [package.json](../../package.json)
- [README.md](../../README.md)
- [src/services/AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [src/utils/FileProcessor.ts](../../src/utils/FileProcessor.ts)