# Frequently Asked Questions



## Table of Contents
1. [Analysis Accuracy and AI Model Training](#analysis-accuracy-and-ai-model-training)
2. [Scoring Methodology](#scoring-methodology)
3. [Privacy and Data Handling](#privacy-and-data-handling)
4. [Feature Availability and Pricing](#feature-availability-and-pricing)
5. [File Support and Accessibility](#file-support-and-accessibility)
6. [Technical Integration and Customization](#technical-integration-and-customization)
7. [Terms of Service and Data Ownership](#terms-of-service-and-data-ownership)

## Analysis Accuracy and AI Model Training

The AI Resume Analyzer utilizes advanced natural language processing and machine learning models to evaluate resumes. The system is powered by a specialized AI model from Function Network, specifically fine-tuned for resume analysis tasks.

The AI model analyzes resumes by evaluating content quality, structure, keyword optimization, formatting, and Applicant Tracking System (ATS) compatibility. It has been trained on extensive datasets of professional resumes across various industries and experience levels, allowing it to identify strengths, weaknesses, and provide actionable recommendations.

According to the application documentation, the ATS compatibility check has a 98% accuracy rate, tested against over 200 popular ATS systems used by Fortune 500 companies. The system continuously updates its algorithms to match the latest ATS requirements and industry standards.

The AI processing occurs in real-time, with the model generating comprehensive analysis that includes overall scoring, category-specific evaluations, and prioritized recommendations for improvement.

**Section sources**
- [HelpCenterPage.tsx](../../src/pages/HelpCenterPage.tsx#L115-L125)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L15-L25)

## Scoring Methodology

The AI Resume Analyzer employs a comprehensive scoring system that evaluates resumes across multiple dimensions to provide a holistic assessment.

The overall score is a weighted average of several category-specific scores, each rated on a scale of 0-100:
- **Content Quality**: Evaluates writing quality, clarity, impact, and effectiveness of communication
- **Formatting & Structure**: Assesses visual presentation, organization, and readability
- **ATS Compatibility**: Measures how well the resume will perform in Applicant Tracking Systems
- **Skills Assessment**: Analyzes technical and soft skills, including relevance and presentation
- **Experience Relevance**: Evaluates work history, achievements, and career progression

Scores are interpreted as follows:
- Above 80: Excellent
- 60-80: Good
- Below 60: Needs improvement

The scoring algorithm considers various factors including keyword optimization, quantifiable achievements, section organization, and industry-specific requirements. The system provides detailed breakdowns of each category score along with specific recommendations for improvement.

**Section sources**
- [HelpCenterPage.tsx](../../src/pages/HelpCenterPage.tsx#L130-L138)
- [index.ts](../../src/types/index.ts#L5-L11)

## Privacy and Data Handling

The AI Resume Analyzer has been designed with privacy-first principles to protect user data.

The application follows a strict "no storage" policy:
- Resume content is processed in real-time and immediately deleted after analysis
- No resume content is ever stored permanently on servers
- Analysis results exist only during the current browser session
- No accounts are required, eliminating the need to collect personal information
- When users close their browser, all session data is permanently erased

According to the Privacy Policy, the service implements strong security measures:
- All uploads are processed over encrypted HTTPS connections
- Content is processed in memory and immediately deleted
- AI services operate in secure, isolated environments
- No long-term storage of personal content
- Regular security assessments and monitoring

The application complies with data protection standards by ensuring that personal information is not retained after analysis. Since no personal data is stored, the risk of data breaches affecting user information is minimized.

**Section sources**
- [PrivacyPolicyPage.tsx](../../src/pages/PrivacyPolicyPage.tsx#L100-L150)
- [HelpCenterPage.tsx](../../src/pages/HelpCenterPage.tsx#L220-L245)

## Feature Availability and Pricing

The AI Resume Analyzer is completely free to use with no premium tiers or subscription requirements.

All features are available to all users at no cost:
- Unlimited resume analyses
- Comprehensive AI-powered feedback
- Detailed scoring across multiple categories
- Personalized improvement recommendations
- ATS compatibility checks
- Skills assessment and industry insights
- Export capabilities for analysis results

The service does not require account creation, allowing users to access all features immediately without registration. Since the application doesn't store user data or require accounts, there are no premium features or paid plans.

Users can analyze the same resume multiple times to track improvements, with each analysis being independent and free of charge.

**Section sources**
- [HelpCenterPage.tsx](../../src/pages/HelpCenterPage.tsx#L190-L205)
- [TermsOfServicePage.tsx](../../src/pages/TermsOfServicePage.tsx#L180-L200)

## File Support and Accessibility

The AI Resume Analyzer supports multiple file formats with specific limitations to ensure optimal processing.

**Supported Formats:**
- PDF (.pdf)
- DOCX (.docx)
- DOC (.doc)
- TXT (.txt)

**File Limitations:**
- Maximum file size: 10MB
- Recommended length: 1-2 pages
- Text-based content required (not image-only/scanned documents)
- English language (primary support)

The application features accessibility considerations:
- Mobile-first responsive design
- Interactive drag-and-drop file upload
- Live preview of extracted text
- Real-time progress tracking during analysis
- Clear error messages for unsupported files
- Browser-based operation requiring no installation

Files larger than 10MB may cause upload issues, and users are advised to compress or convert such files to PDF format for better processing.

**Section sources**
- [HelpCenterPage.tsx](../../src/pages/HelpCenterPage.tsx#L100-L110)
- [index.ts](../../src/types/index.ts#L37-L45)

## Technical Integration and Customization

The AI Resume Analyzer is designed as a client-side application with specific technical characteristics that affect integration and customization possibilities.

**Self-hosting:** The application can be self-hosted by cloning the repository, installing dependencies, and configuring the Function Network API key. The README provides detailed installation instructions for various package managers (npm, yarn, pnpm).

**API Integration:** While the application itself consumes the Function Network API for AI analysis, it does not expose a public API for external integration. The service layer is designed for internal use within the application.

**Customization Options:**
- Environment variables for configuration (API keys, file size limits, etc.)
- Customizable Tailwind CSS configuration
- Extensible component architecture
- Configurable analysis parameters through environment settings

The application uses modern web technologies including React 18+, TypeScript, Vite, and Tailwind CSS, making it suitable for developers who wish to modify or extend its functionality.

**Section sources**
- [README.md](../../README.md#L100-L200)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts#L10-L30)

## Terms of Service and Data Ownership

The Terms of Service for the AI Resume Analyzer establish clear guidelines regarding data ownership, usage rights, and user responsibilities.

**Data Ownership:**
- Users retain full ownership of their resume content
- The service grants no rights to user content beyond the limited license needed to perform analysis
- All user content is deleted immediately after analysis

**Usage Rights:**
- Analysis results and AI-generated recommendations are provided for personal use only
- Generated content is intended for resume improvement purposes
- Commercial redistribution of analysis results is prohibited

**User Responsibilities:**
- Users must have the right to upload and analyze the content
- Content must not be illegal, harmful, or abusive
- Users must comply with applicable laws and regulations
- No attempt to reverse engineer or abuse the system

The service operates on a free basis with no account creation required, and users can discontinue use at any time without consequences, as no personal data is stored.

**Section sources**
- [TermsOfServicePage.tsx](../../src/pages/TermsOfServicePage.tsx#L100-L250)
- [PrivacyPolicyPage.tsx](../../src/pages/PrivacyPolicyPage.tsx#L50-L80)

**Referenced Files in This Document**   
- [HelpCenterPage.tsx](../../src/pages/HelpCenterPage.tsx)
- [PrivacyPolicyPage.tsx](../../src/pages/PrivacyPolicyPage.tsx)
- [TermsOfServicePage.tsx](../../src/pages/TermsOfServicePage.tsx)
- [AIResumeAnalyzer.ts](../../src/services/AIResumeAnalyzer.ts)
- [index.ts](../../src/types/index.ts)