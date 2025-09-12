import React from 'react';
import { ShieldCheckIcon, UserIcon } from '@heroicons/react/24/outline';

const PrivacyPolicyPage: React.FC = () => {
  const sections = [
    {
      title: 'Information We Collect',
      content: `We collect minimal information to provide our service:

• Resume content you upload for analysis (temporarily processed and immediately deleted)
• Basic usage analytics (anonymized and aggregated)
• Communication history with our support team (only if you contact us)

We do NOT collect:
• Personal account information (no accounts required)
• Email addresses or contact details (unless you contact support)
• Login credentials or passwords
• Long-term storage of your resume content`
    },
    {
      title: 'AI Service Data Processing',
      content: `Our AI services process your data temporarily for analysis:

• Resume Analysis: Processes text content for comprehensive resume evaluation (real-time, no storage)
• Job Matching: Analyzes your skills to match with relevant opportunities (temporary processing)
• Skills Assessment: Evaluates your professional skills and experience (no data retention)

All AI processing occurs in real-time with immediate deletion of your content. Our AI service does not retain, learn from, or store your personal resume data.`
    },
    {
      title: 'How We Use Your Information',
      content: `We use the minimal information we collect to:

• Process and analyze uploaded resumes using our AI algorithms (temporarily, then deleted)
• Search and match jobs across multiple platforms based on your skills
• Provide immediate analysis results and personalized job recommendations
• Monitor and analyze general usage trends (anonymized data only)
• Respond to your questions if you contact our support team
• Improve our AI algorithms and job matching capabilities
• Detect and prevent technical issues or abuse

Note: Your content is processed by our AI models for analysis and job matching but never stored permanently. All processing occurs in real-time with immediate deletion.`
    },
    {
      title: 'Information Sharing and Disclosure',
      content: `We do not sell, trade, or otherwise transfer your personal information to third parties except in the following limited circumstances:

• With your consent or at your direction
• To comply with legal obligations, court orders, or government requests
• To protect our rights, property, or safety, or that of our users or the public
• In connection with a merger, acquisition, or sale of assets (with proper notice)
• With service providers who help us operate our business (under strict confidentiality agreements)`
    },
    {
      title: 'Data Security',
      content: `We implement strong security measures to protect your information:

• All uploads are processed over encrypted HTTPS connections
• Resume content and multimedia files are processed in memory and immediately deleted
• AI services process data in secure, isolated environments
• No long-term storage of your personal content
• Regular security assessments and monitoring
• Access controls and authentication for our systems
• Secure cloud infrastructure with industry-standard protections
• All AI processing occurs in compliance with data protection standards

Since we don't store your content permanently, the risk of data breaches affecting your personal information is minimized.`
    },
    {
      title: 'Data Retention',
      content: `Our data retention policy is designed for maximum privacy:

• Resume content: Immediately deleted after analysis completion (no storage)
• Analysis results: Only displayed to you during your session, not stored
• AI processing data: No retention of personal content
• Usage analytics: Only anonymized, aggregated data retained for service improvement
• Support communications: Retained for 2 years only if you contact us directly
• Session data: Cleared when you close your browser

We follow a "no data storage" approach - your content never leaves your session and is never permanently stored on our servers.`
    },
    {
      title: 'Your Rights and Choices',
      content: `Since we don't store your personal data, your privacy is protected by design:

• No account deletion needed: We don't create accounts or store personal information
• No data portability needed: Your resume content isn't stored on our servers
• Immediate deletion: Your resume is deleted right after analysis
• Analytics opt-out: You can disable analytics cookies in your browser
• Support communication: Contact us to delete any support correspondence

Your privacy is maintained by our no-storage approach - there's minimal data to manage because we don't keep it.`
    },
    {
      title: 'International Data Transfers',
      content: `We may transfer your personal information to countries other than your own for processing and storage. When we do so, we ensure appropriate safeguards are in place:

• Adequacy decisions by relevant data protection authorities
• Standard contractual clauses approved by data protection authorities
• Certification schemes and codes of conduct
• Binding corporate rules for transfers within our organization`
    },
    {
      title: 'Children\'s Privacy',
      content: `Our services are not intended for children under 16 years of age. We do not knowingly collect personal information from children under 16. If we learn that we have collected personal information from a child under 16, we will delete such information promptly.`
    },
    {
      title: 'Cookies and Similar Technologies',
      content: `We use cookies and similar technologies to enhance your experience:

• Essential cookies: Required for basic functionality and security
• Analytics cookies: Help us understand how you use our service
• Preference cookies: Remember your settings and preferences
• Marketing cookies: Used to show relevant advertisements (with your consent)

You can control cookie settings through your browser preferences. See our Cookie Policy for more details.`
    },
    {
      title: 'Changes to This Policy',
      content: `We may update this Privacy Policy from time to time. When we make changes, we will:

• Post the updated policy on this page
• Update the "Last Updated" date at the bottom of this policy
• Notify you via email or through our service for material changes
• Obtain your consent where required by applicable law

We encourage you to review this policy periodically to stay informed about how we protect your information.`
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <ShieldCheckIcon className="w-12 h-12 text-primary-600" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Privacy{' '}
            <span className="text-primary-600">Policy</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We are committed to protecting your privacy and being transparent about how our AI-powered 
            resume analysis and job search services collect, use, and protect your personal information.
          </p>
        </div>

        <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
          <span>Last Updated: September 11, 2025</span>
        </div>
      </section>

      {/* Introduction */}
      <section className="max-w-4xl mx-auto">
        <div className="card space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">Introduction</h2>
          <p className="text-gray-600 leading-relaxed">
            AI Resume Analyzer ("we," "our," or "us") - developed by Jericko Garcia - respects your privacy and has designed our service 
            with privacy-first principles. This Privacy Policy explains our minimal data collection practices 
            when you use our resume analysis and job search services, including our AI-powered resume evaluation 
            and multi-platform job matching capabilities. Since we don't require accounts or store your content, 
            this policy is simpler than most.
          </p>
          <p className="text-gray-600 leading-relaxed">
            By using our Service, you agree to our privacy practices described below. Our approach 
            is simple: analyze your content using AI and immediately delete it, keeping no personal data 
            across any of our processing services.
          </p>
        </div>
      </section>

      {/* Policy Sections */}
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
            <UserIcon className="w-8 h-8 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Contact Us</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            If you have any questions about this Privacy Policy, please contact us:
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
            We will respond to your inquiry within 30 days of receipt.
          </p>
        </div>
      </section>

      {/* Related Links */}
      <section className="text-center space-y-6">
        <h2 className="text-3xl font-bold text-gray-900">Related Policies</h2>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="/terms"
            className="btn-secondary inline-flex items-center space-x-2 px-6 py-3"
          >
            <span>Terms of Service</span>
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

export default PrivacyPolicyPage;