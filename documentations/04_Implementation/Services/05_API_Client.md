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
The **APIClient** service provides a centralized, reusable interface for all HTTP communications within the AI Resume Analyzer application. It abstracts low-level network operations using Axios, offering a consistent and robust API interaction layer across the application. This document details its architecture, implementation, and integration with key components such as AIResumeAnalyzer, focusing on request handling, error management, retry mechanisms, and security practices.

## Project Structure
The project follows a modular, feature-based structure with clear separation of concerns. The APIClient resides in the `services` directory, which houses reusable business logic and external integrations.


```mermaid
graph TB
subgraph "src"
subgraph "components"
AnalysisProgress[analysis/AnalysisProgress.tsx]
EmptyState[common/EmptyState.tsx]
Layout[layout/Layout.tsx]
Upload[upload/FileUpload.tsx]
end
subgraph "context"
AnalysisContext[AnalysisContext.tsx]
end
subgraph "pages"
UploadPage[UploadPage.tsx]
ResultsPage[ResultsPage.tsx]
end
subgraph "services"
APIClient[APIClient.ts]
AIResumeAnalyzer[AIResumeAnalyzer.ts]
OCRService[OCRService.ts]
end
subgraph "types"
Types[index.ts]
end
subgraph "utils"
SessionUtils[sessionUtils.ts]
end
end
APIClient --> Types
AIResumeAnalyzer --> Types
UploadPage --> APIClient
ResultsPage --> APIClient
AnalysisContext --> APIClient
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)

## Core Components
The core component is the `ResumeAPIClient` class, which encapsulates all HTTP communication logic. It uses Axios for request handling, implements retry logic for resilience, and standardizes error responses across the application. The client is exported as a singleton instance (`apiClient`) to ensure consistent state and configuration.

Key responsibilities include:
- Managing base URL and headers via environment variables
- Handling file uploads with proper `multipart/form-data` encoding
- Implementing request/response interceptors
- Standardizing API error responses
- Providing retry mechanisms for transient failures
- Supporting blob responses for file exports

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

## Architecture Overview
The APIClient acts as a middleware layer between the frontend components and backend API endpoints. It ensures consistent communication patterns, handles authentication (if required), and abstracts complexity from UI components.


```mermaid
graph LR
A[UI Components] --> B[APIClient]
B --> C{API Endpoints}
C --> D[Backend Server]
B --> E[Error Handling]
B --> F[Retry Logic]
B --> G[Request Logging]
subgraph "APIClient Internals"
H[Request Interceptor]
I[Response Interceptor]
J[Error Formatter]
K[Retry Mechanism]
end
B --> H
B --> I
B --> J
B --> K
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

## Detailed Component Analysis

### ResumeAPIClient Class Analysis
The `ResumeAPIClient` class implements a robust HTTP client with advanced features for reliability and usability.

#### Class Structure and Dependencies

```mermaid
classDiagram
class ResumeAPIClient {
-axios : AxiosInstance
-retryAttempts : number
-retryDelay : number
+constructor()
-setupInterceptors() : void
-handleError(error : AxiosError) : APIError
-retryRequest<T>(requestFn, attempts) : Promise<T>
-shouldRetry(error : AxiosError) : boolean
-delay(ms : number) : Promise<void>
+uploadResume(file : File) : Promise<UploadResponse>
+startAnalysis(sessionId, options) : Promise<AnalysisSession>
+getAnalysisStatus(sessionId) : Promise<AnalysisStatus>
+getResults(sessionId) : Promise<AnalysisResults>
+exportReport(sessionId, format) : Promise<Blob>
+deleteSession(sessionId) : Promise<void>
+healthCheck() : Promise<{status, timestamp}>
}
class APIError {
+code : string
+message : string
+details? : any
}
ResumeAPIClient --> APIError : "returns"
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)

#### Request Flow and Interceptors
The client uses Axios interceptors to manage request lifecycle events consistently.


```mermaid
sequenceDiagram
participant Component as "UI Component"
participant Client as "APIClient"
participant Axios as "Axios Instance"
participant Server as "API Server"
Component->>Client : uploadResume(file)
Client->>Client : Create FormData
Client->>Axios : POST /upload (with interceptor)
Axios->>Axios : Request Interceptor (modify config)
Axios->>Server : Send Request
alt Success
Server-->>Axios : 200 OK + Data
Axios-->>Client : Response
Client-->>Component : UploadResponse
else Error
Server-->>Axios : Error Response
Axios-->>Client : Error via Response Interceptor
Client->>Client : handleError()
Client->>Client : retryRequest() if applicable
Client-->>Component : Rejected Promise (APIError)
end
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L30-L54)

### Error Handling Implementation
The error handling system transforms raw Axios errors into standardized `APIError` objects for consistent frontend consumption.


```mermaid
flowchart TD
Start([Axios Error]) --> CheckResponse{"Has response?"}
CheckResponse --> |Yes| HTTPError[Map HTTP Status to Code]
HTTPError --> SetCode["Set code: BAD_REQUEST, UNAUTHORIZED, etc."]
SetCode --> SetMessage["Set user-friendly message"]
CheckResponse --> |No| CheckRequest{"Has request?"}
CheckRequest --> |Yes| NetworkError["Set code: NETWORK_ERROR"]
CheckRequest --> |No| RequestError["Set code: REQUEST_ERROR"]
SetMessage --> Output([Return APIError])
NetworkError --> Output
RequestError --> Output
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L56-L101)
- [src/types/index.ts](../../src/types/index.ts#L280-L284)

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L56-L101)
- [src/types/index.ts](../../src/types/index.ts#L280-L284)

### Retry Mechanism Analysis
The retry system enhances reliability by automatically retrying failed requests under specific conditions.


```mermaid
sequenceDiagram
participant Client as "APIClient"
participant Request as "Request Function"
participant Timer as "Delay Timer"
Client->>Client : retryRequest(requestFn, attempts=3)
Client->>Request : Execute requestFn()
alt Success
Request-->>Client : Return data
else Failure
Client->>Client : shouldRetry(error)?
alt Should Retry
Client->>Timer : delay(1000ms)
Timer-->>Client : Wait complete
Client->>Client : retryRequest(requestFn, attempts-1)
else Don't Retry
Client-->>Client : Throw error
end
end
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L103-L123)

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L103-L123)

## Dependency Analysis
The APIClient depends on several key modules and types to function correctly.


```mermaid
graph TD
A[APIClient] --> B[Axios]
A --> C[Types]
C --> D[UploadResponse]
C --> E[AnalysisSession]
C --> F[APIError]
A --> G[Environment Variables]
G --> H[VITE_API_BASE_URL]
A --> I[FormData API]
B[axios] --> J[Promise]
I --> K[Blob]
```


**Diagram sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)
- [package.json](../../package.json#L1-L20)

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L1-L184)
- [src/types/index.ts](../../src/types/index.ts#L1-L344)

## Performance Considerations
The APIClient includes several performance and reliability features:

- **Timeout Configuration**: 30-second timeout prevents hanging requests
- **Retry Mechanism**: 3 attempts with 1-second delay for transient failures
- **Efficient Blob Handling**: Direct blob responses for file exports without intermediate parsing
- **Environment-Aware URLs**: Base URL configured via environment variables for different deployment targets
- **Minimal Overhead**: Lightweight wrapper around Axios with minimal processing

The retry logic specifically targets network errors and 5xx server errors, avoiding unnecessary retries for client-side issues (4xx errors).

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L15-L25)
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L110-L123)

## Troubleshooting Guide
Common issues and their solutions when using the APIClient:

**Section sources**
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L56-L101)
- [src/services/APIClient.ts](../../src/services/APIClient.ts#L103-L123)

### Network Connection Failed
- **Error Code**: `NETWORK_ERROR`
- **Cause**: No internet connection or server unreachable
- **Solution**: Check network connectivity, verify API server status

### Authentication Required
- **Error Code**: `UNAUTHORIZED`
- **Cause**: Missing or invalid authentication token
- **Solution**: Ensure proper authentication setup (though not currently implemented in this client)

### Resource Not Found
- **Error Code**: `NOT_FOUND`
- **Cause**: Invalid endpoint URL
- **Solution**: Verify `VITE_API_BASE_URL` environment variable configuration

### Bad Request
- **Error Code**: `BAD_REQUEST`
- **Cause**: Invalid data sent to server
- **Solution**: Validate input data, check API documentation for expected format

### Rate Limited
- **Error Code**: `RATE_LIMITED`
- **Cause**: Too many requests in a short period
- **Solution**: Implement client-side rate limiting, add exponential backoff if needed

## Conclusion
The APIClient service provides a robust, maintainable foundation for all API communications in the AI Resume Analyzer application. By centralizing HTTP logic, it ensures consistency, improves error handling, and simplifies integration with backend services. Its implementation with Axios, interceptors, retry logic, and standardized error responses makes it a reliable component that supports the application's scalability and maintainability. The client is well-integrated with the AIResumeAnalyzer and other services, providing a clean abstraction layer that enhances developer productivity and application stability.

**Referenced Files in This Document**   
- [src/services/APIClient.ts](../../src/services/APIClient.ts)
- [src/types/index.ts](../../src/types/index.ts)
- [src/services/AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)