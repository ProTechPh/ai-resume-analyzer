# Getting Started



## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Repository Setup](#repository-setup)
3. [Environment Configuration](#environment-configuration)
4. [Running the Application](#running-the-application)
5. [Building for Production](#building-for-production)
6. [Project Structure Overview](#project-structure-overview)
7. [Key Components and Their Roles](#key-components-and-their-roles)
8. [Troubleshooting Common Issues](#troubleshooting-common-issues)

## Prerequisites

Before setting up the ai-resume-analyzer application, ensure your development environment meets the following requirements:

- **Node.js**: Version 18.0 or higher
- **npm**: Version 9.0 or higher (or Yarn/pnpm as alternatives)
- **Git**: For cloning the repository
- **Text Editor or IDE**: Recommended: Visual Studio Code

**Note**: The application uses modern JavaScript features and requires a compatible Node.js version. Using an outdated version may result in build or runtime errors.

**Section sources**
- [README.md](../../README.md#L150-L155)

## Repository Setup

### Cloning the Repository

To get started with the ai-resume-analyzer application, first clone the repository to your local machine:


```bash
git clone https://github.com/your-username/ai-resume-analyzer.git
cd ai-resume-analyzer
```


### Installing Dependencies

After cloning the repository, install the required dependencies using your preferred package manager:

**Using npm (recommended):**

```bash
npm install
```


**Using Yarn:**

```bash
yarn install
```


**Using pnpm:**

```bash
pnpm install
```


The installation process will download all dependencies listed in the `package.json` file, including React, TypeScript, Vite, and various utility libraries. This may take a few minutes depending on your internet connection speed.

**Verification**: After installation, you can verify the dependencies are correctly installed by checking the `node_modules` directory or running `npm list` to view the dependency tree.

**Section sources**
- [README.md](../../README.md#L157-L180)
- [package.json](../../package.json#L1-L67)

## Environment Configuration

### Setting Up Environment Variables

The ai-resume-analyzer application requires environment variables to function properly, particularly for API access. Follow these steps to configure your environment:

1. **Create the environment file** by copying the example:
   
```bash
   cp .env.example .env
   ```


2. **Edit the `.env` file** with your specific configuration values:


```env
# Function Network AI API Configuration
VITE_FXN_API_KEY=your_function_network_api_key_here

# OpenAI Configuration (optional)
VITE_OPENAI_API_KEY=your_openai_api_key

# Application Configuration
VITE_APP_ENV=development
VITE_API_BASE_URL=http://localhost:3000

# Feature Flags
VITE_ENABLE_AI_ANALYSIS=true
VITE_ENABLE_EXPORT=true
VITE_ENABLE_SHARING=false

# Development
VITE_DEBUG_MODE=false
```


### Required Environment Variables

The following environment variables are essential for the application to function:

| Variable | Description | Required |
|---------|-------------|---------|
| `VITE_FXN_API_KEY` | Function Network API key for AI analysis | ✅ |
| `VITE_OPENAI_API_KEY` | OpenAI API key for additional AI capabilities | ❌ |

**Note**: The prefix `VITE_` is crucial as Vite only exposes variables with this prefix to the client-side code.

**Section sources**
- [.env.example](../../.env.example#L1-L26)
- [README.md](../../README.md#L182-L210)

## Running the Application

### Starting the Development Server

Once dependencies are installed and environment variables are configured, start the development server:


```bash
npm run dev
```


Alternative commands for different package managers:
- **Yarn**: `yarn dev`
- **pnpm**: `pnpm dev`

The development server will start and display the available addresses:


```bash
  VITE v7.1.2  ready in 1234 ms
  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.100:5173/
```


### Accessing the Application

Open your web browser and navigate to `http://localhost:5173`. The application should load with the homepage displayed. The development server provides:

- **Hot Module Replacement (HMR)**: Changes to code are automatically reflected in the browser without full reload
- **Error Overlay**: Compilation errors are displayed directly in the browser
- **Fast Refresh**: Quick updates to React components

### Customizing Development Server

You can customize the development server behavior using additional flags:


```bash
# Start on a different port
npm run dev -- --port 3000

# Enable network access (accessible from other devices)
npm run dev -- --host

# Open browser automatically
npm run dev -- --open
```


These options are configured in the `vite.config.ts` file, which sets the default port to 5173 and enables CORS for development.

**Section sources**
- [README.md](../../README.md#L205-L215)
- [vite.config.ts](../../vite.config.ts#L1-L83)
- [package.json](../../package.json#L7-L1

**Referenced Files in This Document**   
- [README.md](../../README.md)
- [package.json](../../package.json)
- [vite.config.ts](../../vite.config.ts)
- [.env.example](../../.env.example)
- [main.tsx](../../src/main.tsx)
- [App.tsx](../../src/App.tsx)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [APIClient.ts](../../src/services/APIClient.ts)