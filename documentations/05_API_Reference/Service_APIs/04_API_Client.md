# API Client



## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
The APIClient service is responsible for managing all external HTTP communications within the AI Resume Analyzer application. It provides a centralized, robust, and secure interface for interacting with backend APIs, handling tasks such as resume upload, analysis initiation, status polling, result retrieval, and report export. Built on Axios, the client implements advanced features including request/response interception, automatic retry logic for transient failures, standardized error handling, and timeout management. It integrates seamlessly with other services like AIResumeAnalyzer and ensures consistent data flow across the application.

## Project Structure
The project follows a modular structure organized by feature and functionality. The APIClient resides in the `services` directory alongside other core services such as AIResumeAnalyzer and OCRService. It depends on type definitions from the `types` module and is consumed by various components in the `components` and `pages` directories. The client is implemented as a singleton class to ensure consistent configuration and state across the application.


```mermaid
graph TB
subgraph "Services"
APIClient[APIClient.ts]
AIResumeAnalyzer[AIResumeAnalyzer.ts]
OCRService[OCRService.ts]
end
subgraph "Types"
Types[index.ts]
end
subgraph "Components"
UploadPage[UploadPage.tsx]
AnalysisPage[AnalysisPage.tsx]
ResultsPage[ResultsPage.tsx]
end
APIClient --> Types
AIResumeAnalyzer --> APIClient
UploadPage --> APIClient
AnalysisPage --> APIClient
ResultsPage --> APIClient
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)
- [src/services/AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

## Core Components
The core component of this service is the `ResumeAPIClient` class, which encapsulates all HTTP communication logic. It uses Axios for HTTP operations and implements interceptors for request and response handling. The client supports multiple HTTP methods through dedicated wrapper functions (uploadResume, startAnalysis, getResults, etc.), each with built-in retry logic. It also handles authentication headers, timeout configurations, and response normalization. The service exports a singleton instance (`apiClient`) for global use.

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

## Architecture Overview
The APIClient acts as a middleware layer between the frontend application and external APIs. It abstracts low-level HTTP details and provides a clean, promise-based interface for higher-level services and components. The architecture includes interceptors for cross-cutting concerns, a retry mechanism for resilience, and a standardized error handling system. The client is configured with a base URL from environment variables and sets default headers for JSON communication.


```mermaid
graph LR
A[Frontend Components] --> B[APIClient]
B --> C[HTTP Interceptors]
C --> D[Request Processing]
D --> E[Retry Logic]
E --> F[Axios Instance]
F --> G[External API]
G --> F
F --> E
E --> H[Response Normalization]
H --> I[Error Handling]
I --> J[Structured APIError]
J --> A
C --> I
style B fill:#f9f,stroke:#333
style F fill:#bbf,stroke:#333
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

## Detailed Component Analysis

### ResumeAPIClient Class Analysis
The `ResumeAPIClient` class is the central implementation of the HTTP client. It initializes an Axios instance with default configuration including base URL, timeout (30 seconds), and content-type header. The class sets up request and response interceptors to handle errors uniformly and implements a retry mechanism for transient failures.

#### Class Structure and Methods

```mermaid
classDiagram
class ResumeAPIClient {
-axios : AxiosInstance
-retryAttempts : number
-retryDelay : number
+constructor()
-setupInterceptors() : void
-handleError(error : AxiosError) : APIError
-retryRequest<T>(requestFn, attempts) : Promise~T~
-shouldRetry(error : AxiosError) : boolean
-delay(ms : number) : Promise~void~
+uploadResume(file : File) : Promise~UploadResponse~
+startAnalysis(sessionId : string, options : AnalysisOptions) : Promise~AnalysisSession~
+getAnalysisStatus(sessionId : string) : Promise~AnalysisStatus~
+getResults(sessionId : string) : Promise~AnalysisResults~
+exportReport(sessionId : string, format : ExportFormat) : Promise~Blob~
+deleteSession(sessionId : string) : Promise~void~
+healthCheck() : Promise~{status : string; timestamp : string}~
}
class APIError {
+code : string
+message : string
+details? : any
}
ResumeAPIClient --> APIError : "returns on error"
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

#### Request Flow and Interception
The client uses Axios interceptors to process requests and responses globally. The request interceptor passes through the configuration as-is, while the response interceptor captures errors and transforms them into standardized `APIError` objects. This ensures consistent error handling across all API calls.


```mermaid
sequenceDiagram
participant Component as "Component"
participant Client as "APIClient"
participant Interceptor as "Interceptor"
participant Axios as "Axios"
participant API as "External API"
Component->>Client : uploadResume(file)
Client->>Client : create FormData
Client->>Interceptor : request →
Interceptor->>Axios : pass request
Axios->>API : POST /upload
API-->>Axios : 200 OK + data
Axios-->>Interceptor : response ←
Interceptor-->>Client : return response
Client-->>Component : UploadResponse
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

#### Error Handling Mechanism
The error handling system converts Axios errors into a standardized `APIError` format with codes, messages, and optional details. It distinguishes between HTTP status errors (4xx, 5xx), network errors, and request setup errors, providing appropriate user-facing messages.


```mermaid
flowchart TD
Start([Error Occurred]) --> CheckResponse{"Has response?"}
CheckResponse --> |Yes| HTTPError["Map HTTP Status to APIError"]
HTTPError --> Case400["400: BAD_REQUEST"]
HTTPError --> Case401["401: UNAUTHORIZED"]
HTTPError --> Case403["403: FORBIDDEN"]
HTTPError --> Case404["404: NOT_FOUND"]
HTTPError --> Case429["429: RATE_LIMITED"]
HTTPError --> Case500["500: SERVER_ERROR"]
HTTPError --> DefaultHTTP["Other: HTTP_ERROR"]
CheckResponse --> |No| CheckRequest{"Has request?"}
CheckRequest --> |Yes| NetworkError["NETWORK_ERROR: Connection failed"]
CheckRequest --> |No| RequestSetupError["REQUEST_ERROR: Failed to make request"]
Case400 --> Return
Case401 --> Return
Case403 --> Return
Case404 --> Return
Case429 --> Return
Case500 --> Return
DefaultHTTP --> Return
NetworkError --> Return
RequestSetupError --> Return
Return([Return APIError])
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

## Dependency Analysis
The APIClient has well-defined dependencies on external libraries and internal modules. It relies on Axios for HTTP operations and imports type definitions from the local `types` module. The client is consumed by higher-level services like AIResumeAnalyzer and directly by UI components that require API access.


```mermaid
graph TD
A[APIClient] --> B[Axios]
A --> C[Types]
D[AIResumeAnalyzer] --> A
E[UploadPage] --> A
F[AnalysisPage] --> A
G[ResultsPage] --> A
style A fill:#f96,stroke:#333
style B fill:#69f,stroke:#333
style C fill:#6f9,stroke:#333
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)
- [src/services/AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)

## Performance Considerations
The APIClient includes several performance and reliability features:
- **Timeout Configuration**: Default 30-second timeout prevents hanging requests
- **Retry Logic**: Automatic retries (3 attempts) for network and server errors improve resilience
- **Efficient Error Handling**: Centralized error transformation reduces code duplication
- **Request Cancellation**: While not explicitly implemented, Axios supports cancellation via AbortController
- **Response Caching**: Not currently implemented but could be added for idempotent GET requests

The retry mechanism uses exponential backoff (1-second delay) to avoid overwhelming the server during transient failures. For large file uploads, the client uses multipart/form-data encoding for efficient transmission.

## Troubleshooting Guide
Common issues and their solutions when using the APIClient:

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)

### Network Connection Failed
**Error**: `NETWORK_ERROR: Network connection failed. Please check your internet connection.`  
**Cause**: Client cannot reach the server due to network issues or incorrect base URL  
**Solution**: Verify internet connection and check that `VITE_API_BASE_URL` is correctly set in environment variables

### Authentication Required
**Error**: `UNAUTHORIZED: Authentication required`  
**Cause**: Missing or invalid authentication token  
**Solution**: Ensure proper authentication headers are configured or user is logged in

### Resource Not Found
**Error**: `NOT_FOUND: Resource not found`  
**Cause**: Invalid endpoint or session ID  
**Solution**: Verify the endpoint URL and ensure the session ID exists on the server

### Server Error
**Error**: `SERVER_ERROR: Internal server error`  
**Cause**: Backend server encountered an unexpected error  
**Solution**: Check server logs and retry the request; the client will automatically retry up to 3 times

### Rate Limited
**Error**: `RATE_LIMITED: Too many requests. Please try again later.`  
**Cause**: Client has exceeded rate limits  
**Solution**: Implement client-side rate limiting or wait before retrying

## Conclusion
The APIClient service provides a robust, maintainable, and feature-rich interface for all external communications in the AI Resume Analyzer application. Its implementation of interceptors, retry logic, and standardized error handling ensures reliable operation even under adverse network conditions. The client's modular design and clear API make it easy to use and extend. Future enhancements could include request caching, batching, and more sophisticated retry strategies. The service effectively supports the application's core functionality and integrates seamlessly with both UI components and business logic services.

**Referenced Files in This Document**   
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)
- [src/services/AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L1-L326)