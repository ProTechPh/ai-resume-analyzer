import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { Suspense, lazy } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AnalysisProvider } from './context';
import { Layout } from './components/layout';
import { LoadingSpinner } from './components/common';

// Import AnalysisPage directly to avoid context issues with lazy loading
import AnalysisPage from './pages/AnalysisPage';

// Lazy load other pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage'));
const UploadPage = lazy(() => import('./pages/UploadPage'));
const ResultsPage = lazy(() => import('./pages/ResultsPage'));
const DetailedReportPage = lazy(() => import('./pages/DetailedReportPage'));
const SampleAnalysisPage = lazy(() => import('./pages/SampleAnalysisPage'));
const JobSearchPage = lazy(() => import('./pages/JobSearchPage'));

// Product pages
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));

// Support pages
const HelpCenterPage = lazy(() => import('./pages/HelpCenterPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const StatusPage = lazy(() => import('./pages/StatusPage'));

// Legal pages
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage'));
const CookiePolicyPage = lazy(() => import('./pages/CookiePolicyPage'));

// Development/Testing pages


// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes (renamed from cacheTime in v5)
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AnalysisProvider>
        <Router>
          <div className="App">
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <HomePage />
                  </Suspense>
                } />
                <Route path="upload" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <UploadPage />
                  </Suspense>
                } />
                <Route path="analyze" element={<AnalysisPage />} />
                <Route path="results" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <ResultsPage />
                  </Suspense>
                } />
                <Route path="detailed-report" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <DetailedReportPage />
                  </Suspense>
                } />
                <Route path="sample-analysis" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <SampleAnalysisPage />
                  </Suspense>
                } />
                <Route path="job-search" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <JobSearchPage />
                  </Suspense>
                } />
                
                {/* Product pages */}
                <Route path="features" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <FeaturesPage />
                  </Suspense>
                } />
                
                {/* Support pages */}
                <Route path="help" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <HelpCenterPage />
                  </Suspense>
                } />
                <Route path="contact" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <ContactPage />
                  </Suspense>
                } />
                <Route path="status" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <StatusPage />
                  </Suspense>
                } />
                
                {/* Legal pages */}
                <Route path="privacy" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <PrivacyPolicyPage />
                  </Suspense>
                } />
                <Route path="terms" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <TermsOfServicePage />
                  </Suspense>
                } />
                <Route path="cookies" element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <CookiePolicyPage />
                  </Suspense>
                } />
              </Route>
            </Routes>
            
            {/* Global toast notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  style: {
                    background: '#10b981',
                  },
                },
                error: {
                  style: {
                    background: '#ef4444',
                  },
                },
              }}
            />
            
            {/* Vercel Analytics */}
            <Analytics />
          </div>
        </Router>
      </AnalysisProvider>
    </QueryClientProvider>
  );
}

export default App;
