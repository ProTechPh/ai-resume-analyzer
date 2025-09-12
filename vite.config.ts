/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
    'process.env': process.env,
  },
  resolve: {
    alias: {
      // Add Node.js polyfills for browser compatibility
      util: 'util',
      buffer: 'buffer',
      process: 'process/browser',
    },
  },
  // Enhanced server configuration for PDF processing and stability
  server: {
    port: 5173,
    host: true,
    strictPort: false,
    cors: true,
    hmr: {
      port: 5173,
      overlay: true,
    },
    headers: {
      'Cross-Origin-Embedder-Policy': 'credentialless',
      'Cross-Origin-Opener-Policy': 'same-origin',
    },
    // Proxy configuration for TheirStack API only
    proxy: {
      '/api/theirstack': {
        target: 'https://api.theirstack.com/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/theirstack/, ''),
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('TheirStack proxy error', err);
          });
          proxy.on('proxyReq', (_proxyReq, req, _res) => {
            console.log('Sending Request to TheirStack:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from TheirStack:', proxyRes.statusCode, req.url);
          });
        },
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for large dependencies
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@headlessui/react', '@heroicons/react', 'framer-motion'],
          'form-vendor': ['react-hook-form', 'react-hot-toast'],
          'query-vendor': ['@tanstack/react-query', 'axios'],
          'ai-vendor': ['openai'],
          'pdf-vendor': ['pdfjs-dist', 'react-pdf'],
          'file-vendor': ['mammoth', 'file-saver', 'react-dropzone'],
        },
      },
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000,
    // Enable source maps for better debugging (optional)
    sourcemap: false,
  },
  // Simplified and more stable dependency optimization
  optimizeDeps: {
    force: true, // Force re-optimization to clear cache issues
    include: [
      'buffer',
      'process',
      'util'
    ],
    esbuildOptions: {
      target: 'es2020',
      define: {
        global: 'globalThis'
      }
    },
    exclude: [
      // Exclude problematic dependencies that cause worker issues
      'pdfjs-dist', 
      'tesseract.js',
      'mammoth',
      'openai',
      'unpdf', // Modern PDF processing library
    ],
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
});