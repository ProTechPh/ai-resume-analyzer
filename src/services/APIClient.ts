import axios from 'axios';
import type { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import type { 
  UploadResponse, 
  AnalysisSession, 
  AnalysisStatus, 
  AnalysisResults, 
  AnalysisOptions,
  ExportFormat,
  APIError 
} from '../types';

class ResumeAPIClient {
  private axios: AxiosInstance;
  private retryAttempts = 3;
  private retryDelay = 1000;

  constructor() {
    this.axios = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor for general request handling
    this.axios.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(this.handleError(error));
      }
    );

    // Response interceptor
    this.axios.interceptors.response.use(
      (response) => response,
      (error) => {
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: AxiosError): APIError {
    const apiError: APIError = {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
      details: error.response?.data || error.message,
    };

    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const data = error.response.data as any;

      switch (status) {
        case 400:
          apiError.code = 'BAD_REQUEST';
          apiError.message = data?.message || 'Invalid request data';
          break;
        case 401:
          apiError.code = 'UNAUTHORIZED';
          apiError.message = 'Authentication required';
          break;
        case 403:
          apiError.code = 'FORBIDDEN';
          apiError.message = 'Access denied';
          break;
        case 404:
          apiError.code = 'NOT_FOUND';
          apiError.message = 'Resource not found';
          break;
        case 429:
          apiError.code = 'RATE_LIMITED';
          apiError.message = 'Too many requests. Please try again later.';
          break;
        case 500:
          apiError.code = 'SERVER_ERROR';
          apiError.message = 'Internal server error';
          break;
        default:
          apiError.code = 'HTTP_ERROR';
          apiError.message = data?.message || `HTTP ${status} error`;
      }
    } else if (error.request) {
      // Network error
      apiError.code = 'NETWORK_ERROR';
      apiError.message = 'Network connection failed. Please check your internet connection.';
    } else {
      // Request setup error
      apiError.code = 'REQUEST_ERROR';
      apiError.message = error.message || 'Failed to make request';
    }

    return apiError;
  }

  private async retryRequest<T>(
    requestFn: () => Promise<AxiosResponse<T>>, 
    attempts = this.retryAttempts
  ): Promise<T> {
    try {
      const response = await requestFn();
      return response.data;
    } catch (error) {
      if (attempts > 1 && this.shouldRetry(error as AxiosError)) {
        await this.delay(this.retryDelay);
        return this.retryRequest(requestFn, attempts - 1);
      }
      throw error;
    }
  }

  private shouldRetry(error: AxiosError): boolean {
    // Retry on network errors or 5xx server errors
    return !error.response || (error.response.status >= 500 && error.response.status <= 599);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // API Methods
  async uploadResume(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('resume', file);

    return this.retryRequest(() => 
      this.axios.post<UploadResponse>('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    );
  }

  async startAnalysis(sessionId: string, options: AnalysisOptions): Promise<AnalysisSession> {
    return this.retryRequest(() => 
      this.axios.post<AnalysisSession>(`/analyze/${sessionId}`, options)
    );
  }

  async getAnalysisStatus(sessionId: string): Promise<AnalysisStatus> {
    return this.retryRequest(() => 
      this.axios.get<AnalysisStatus>(`/analyze/${sessionId}/status`)
    );
  }

  async getResults(sessionId: string): Promise<AnalysisResults> {
    return this.retryRequest(() => 
      this.axios.get<AnalysisResults>(`/results/${sessionId}`)
    );
  }

  async exportReport(sessionId: string, format: ExportFormat): Promise<Blob> {
    const response = await this.retryRequest(() => 
      this.axios.get(`/results/${sessionId}/export`, {
        params: { format },
        responseType: 'blob',
      })
    );
    return response as unknown as Blob;
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.retryRequest(() => 
      this.axios.delete(`/sessions/${sessionId}`)
    );
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.retryRequest(() => 
      this.axios.get('/health')
    );
  }
}

// Create singleton instance
export const apiClient = new ResumeAPIClient();
export default ResumeAPIClient;