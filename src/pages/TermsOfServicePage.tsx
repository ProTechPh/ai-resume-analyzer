import React from 'react';
import { DocumentTextIcon, ScaleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const TermsOfServicePage: React.FC = () => {
  const sections = [
    {
      title: 'Acceptance of Terms',
      content: `By accessing and using the AI Resume Analyzer service ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.

These Terms of Service ("Terms") constitute a legal agreement between you ("User" or "you") and AI Resume Analyzer ("Company," "we," "us," or "our") - developed by Jericko Garcia. These Terms govern your use of our website, mobile applications, and related services.`
    },
    {
      title: 'Description of Service',
      content: `AI Resume Analyzer provides an artificial intelligence-powered resume analysis service that:

• Analyzes resume content using advanced AI models
• Checks Applicant Tracking System (ATS) compatibility
• Provides personalized recommendations for improvement
• Offers industry-specific insights and suggestions
• Generates detailed reports and analytics in real-time
• Supports multiple content formats (text, audio, video)
• Requires no account creation or personal information
• Immediately deletes uploaded content after analysis across all AI services

The Service is provided on an "as is" and "as available" basis. We reserve the right to modify, suspend, or discontinue the Service at any time without prior notice.`
    },
    {
      title: 'User Access and Registration',
      content: `Service Access:
• No account creation required - use all features without registration
• No personal information needed to use our service
• Simply upload your resume and receive instant analysis
• You must be at least 16 years old to use this service
• Service available to users worldwide (subject to local laws)

User Responsibilities:
• Ensure you have the right to upload and analyze the resume content
• Use the service in compliance with these Terms
• Do not attempt to abuse or overload our systems
• Respect the intellectual property rights of others`
    },
    {
      title: 'Acceptable Use Policy',
      content: `You agree not to use the Service to:

• Upload content that is illegal, harmful, threatening, abusive, or offensive
• Submit audio/video content that violates privacy rights or contains unauthorized recordings
• Use AI-generated visual content for impersonation or fraudulent purposes
• Impersonate any person or entity or misrepresent your affiliation
• Interfere with or disrupt the Service or servers connected to the Service
• Attempt to extract or reverse engineer AI model capabilities
• Use automated scripts, bots, or other automated means to access the Service
• Reverse engineer, decompile, or disassemble any portion of the Service
• Upload malicious code, viruses, or other harmful computer code
• Violate any applicable local, state, national, or international law or regulation
• Abuse AI services for purposes outside of legitimate resume improvement`
    },
    {
      title: 'Content and Intellectual Property',
      content: `Your Content:
• You retain ownership of resumes and content you upload ("User Content")
• You grant us a limited license to process your User Content through our AI services
• Your content is processed by AI models and immediately deleted - no permanent storage
• This includes text analysis, audio/video transcription, and visual generation services
• You represent that you have the right to upload and analyze your User Content
• We automatically delete User Content that violates these Terms

Our Content:
• The Service, including all AI models, analysis algorithms, and materials, is owned by us
• Our content is protected by copyright, trademark, and other intellectual property laws
• You may not copy, modify, distribute, or create derivative works from our content
• Analysis results and AI-generated content provided to you are for your personal use only
• Generated visual content is provided for resume enhancement purposes only`
    },
    {
      title: 'Privacy and Data Protection',
      content: `Data Collection and Use:
• We collect minimal information as described in our Privacy Policy
• Uploaded resumes, audio, and video files are processed immediately and then deleted
• All AI processing (text analysis, embeddings, image generation, transcription) occurs in real-time
• No account information or personal data storage across any AI service
• We use your data solely to provide real-time analysis and recommendations
• We do not sell or share your content with any third parties
• AI models process your content temporarily without learning from or retaining it

Data Security:
• All data transmission is encrypted using industry-standard protocols
• Resume content exists only during processing and is immediately deleted
• Our AI service operates with no-storage privacy principles
• No permanent storage means no risk of long-term data breaches
• Our privacy-first approach minimizes data exposure risks`
    },
    {
      title: 'Service Usage',
      content: `Free Service:
• All features are provided completely free of charge
• No subscription fees, hidden charges, or premium tiers
• No account required - instant access to all features
• Unlimited analyses with no usage restrictions
• We reserve the right to modify service availability with notice

Service Access:
• No registration required for any features
• Immediate access upon visiting our website
• Service availability subject to maintenance and updates
• We strive to maintain high uptime and reliability
• Fair usage policies apply to prevent abuse`
    },
    {
      title: 'Disclaimers and Limitations of Liability',
      content: `Service Disclaimers:
• The Service is provided "as is" without warranties of any kind
• We do not guarantee the accuracy, completeness, or usefulness of our AI analysis
• Resume analysis results, job matching, and AI-generated content are suggestions only
• Results should not be considered professional career or legal advice
• AI-generated visual content is for enhancement purposes and may require review
• Audio/video transcription accuracy may vary based on recording quality
• We are not responsible for employment outcomes based on our recommendations

Limitation of Liability:
• Since our service is provided free of charge, our liability is limited to the maximum extent permitted by law
• We are not liable for indirect, incidental, special, or consequential damages
• Some jurisdictions do not allow limitations of liability, so these may not apply to you
• This limitation applies to the fullest extent permitted by applicable law`
    },
    {
      title: 'Indemnification',
      content: `You agree to indemnify, defend, and hold harmless AI Resume Analyzer (developed by Jericko Garcia), its officers, directors, employees, and agents from and against any and all claims, damages, obligations, losses, liabilities, costs, and expenses (including attorney's fees) arising from:

• Your use of the Service
• Your violation of these Terms
• Your violation of any third-party rights
• Any content you upload or submit through the Service`
    },
    {
      title: 'Service Termination',
      content: `Service Usage:
• No account termination needed since no accounts are created
• You can simply stop using the service at any time
• No personal data to delete since none is stored
• Each analysis session is independent and temporary

Service Discontinuation:
• We may discontinue the Service with 30 days' notice
• No user data will be affected since none is permanently stored
• We may temporarily suspend service for maintenance or updates
• Technical limitations may occasionally prevent service access`
    },
    {
      title: 'Changes to Terms',
      content: `We reserve the right to modify these Terms at any time. When we make changes:

• We will post the updated Terms on our website
• We will update the "Last Updated" date
• For material changes, we will provide notice via email or through the Service
• Your continued use of the Service after changes constitutes acceptance of the new Terms

If you do not agree to the modified Terms, you must stop using the Service.`
    },
    {
      title: 'Governing Law and Dispute Resolution',
      content: `Governing Law:
• These Terms are governed by the laws of the Republic of the Philippines
• Any disputes will be resolved in the courts of Pangasinan Province, Philippines

Dispute Resolution:
• We encourage you to contact us first to resolve any disputes informally
• If informal resolution fails, disputes will be resolved through the Philippine court system
• Mediation may be conducted through the Philippine Mediation Center Network
• Local dispute resolution mechanisms under Philippine law shall apply`
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <ScaleIcon className="w-12 h-12 text-primary-600" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Terms of{' '}
            <span className="text-primary-600">Service</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            These terms govern your use of our comprehensive AI-powered resume analysis service including 
            advanced text analysis, job matching, visual generation, and audio/video processing. 
            Please read them carefully before using our platform.
          </p>
        </div>

        <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
          <span>Last Updated: September 11, 2025</span>
        </div>
      </section>

      {/* Important Notice */}
      <section className="max-w-4xl mx-auto">
        <div className="card bg-yellow-50 border border-yellow-200 space-y-4">
          <div className="flex items-center space-x-3">
            <ExclamationTriangleIcon className="w-6 h-6 text-yellow-600" />
            <h2 className="text-lg font-semibold text-yellow-800">Important Notice</h2>
          </div>
          <p className="text-yellow-700 leading-relaxed">
            By using our service, you agree to these Terms of Service. If you do not agree with any part of these terms, 
            you may not use our service. These terms include important provisions such as limitation of liability and 
            dispute resolution procedures.
          </p>
        </div>
      </section>

      {/* Terms Sections */}
      <section className="max-w-4xl mx-auto space-y-8">
        {sections.map((section, index) => (
          <div key={index} className="card space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
            <div className="text-gray-600 leading-relaxed whitespace-pre-line">
              {section.content}
            </div>
          </div>
        ))}
      </section>

      {/* Contact Information */}
      <section className="max-w-4xl mx-auto">
        <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 space-y-6">
          <div className="flex items-center space-x-3">
            <DocumentTextIcon className="w-8 h-8 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Questions About These Terms?</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            If you have any questions about these Terms of Service, please contact us:
          </p>
          <div className="space-y-3 text-gray-600">
            <div>
              <strong>Email:</strong> jerickogarcia0@gmail.com
            </div>
            <div>
              <strong>Phone:</strong> +63970 643 6276
            </div>
            <div>
              <strong>Address:</strong> Maninding, Sta. Barbara, Pangasinan, Philippines
            </div>
            <div>
              <strong>Developer:</strong> Jericko Garcia
            </div>
          </div>
          <p className="text-sm text-gray-500">
            We will respond to your inquiry within 5 business days.
          </p>
        </div>
      </section>

      {/* Related Links */}
      <section className="text-center space-y-6">
        <h2 className="text-3xl font-bold text-gray-900">Related Policies</h2>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="/privacy"
            className="btn-secondary inline-flex items-center space-x-2 px-6 py-3"
          >
            <span>Privacy Policy</span>
          </a>
          <a
            href="/cookies"
            className="btn-secondary inline-flex items-center space-x-2 px-6 py-3"
          >
            <span>Cookie Policy</span>
          </a>
          <a
            href="/contact"
            className="btn-primary inline-flex items-center space-x-2 px-6 py-3"
          >
            <span>Contact Us</span>
          </a>
        </div>
      </section>
    </div>
  );
};

export default TermsOfServicePage;