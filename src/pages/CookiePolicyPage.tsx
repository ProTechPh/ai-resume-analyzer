import React from 'react';
import { 
  CogIcon, 
  EyeIcon, 
  ShieldCheckIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const CookiePolicyPage: React.FC = () => {
  const cookieTypes = [
    {
      type: 'Essential Cookies',
      icon: ShieldCheckIcon,
      required: true,
      description: 'These cookies are necessary for the website and services to function and cannot be switched off.',
      purpose: 'Authentication, security, service functionality, basic functionality',
      retention: 'Session or up to 1 year',
      examples: [
        'Session management for analysis process',
        'Security and fraud prevention',
        'Service routing and load balancing',
        'Basic functionality and navigation'
      ]
    },
    {
      type: 'Analytics Cookies',
      icon: EyeIcon,
      required: false,
      description: 'Help us understand how visitors interact with our resume analysis and job search services by collecting anonymous information.',
      purpose: 'Service analytics and performance monitoring',
      retention: 'Up to 2 years',
      examples: [
        'Resume analysis usage statistics',
        'Job search feature utilization tracking',
        'User behavior patterns with our tools',
        'Service performance metrics'
      ]
    },
    {
      type: 'Functional Cookies',
      icon: CogIcon,
      required: false,
      description: 'Enable enhanced functionality and personalization, such as remembering your preferences.',
      purpose: 'User experience enhancement',
      retention: 'Up to 1 year',
      examples: [
        'Resume analysis preferences',
        'Job search filter settings',
        'Preferred analysis features',
        'Interface customizations'
      ]
    },
    {
      type: 'Marketing Cookies',
      icon: InformationCircleIcon,
      required: false,
      description: 'Track visitors across websites to display relevant and engaging advertisements.',
      purpose: 'Targeted advertising and marketing',
      retention: 'Up to 2 years',
      examples: [
        'Google Ads conversion tracking',
        'Social media advertising pixels',
        'Retargeting campaigns',
        'Cross-site tracking prevention'
      ]
    }
  ];

  const thirdPartyServices = [
    {
      name: 'Google Analytics',
      purpose: 'Website and service analytics',
      dataCollected: 'IP address, browser information, page views, feature usage',
      retention: '26 months',
      privacyPolicy: 'https://policies.google.com/privacy'
    },
    {
      name: 'Job Search APIs',
      purpose: 'Multi-platform job search functionality',
      dataCollected: 'Search queries (no personal data stored)',
      retention: 'No retention - immediate processing only',
      privacyPolicy: 'https://theirstack.com/en/docs/legal/privacy-policy'
    },
    {
      name: 'Content Delivery Network',
      purpose: 'Fast delivery of static assets',
      dataCollected: 'Request logs, IP addresses for caching',
      retention: '30 days',
      privacyPolicy: 'Standard CDN privacy practices'
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <CogIcon className="w-12 h-12 text-primary-600" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Cookie{' '}
            <span className="text-primary-600">Policy</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Learn about how we use cookies and similar technologies to enhance your experience 
            on our resume analysis and job search platform while maintaining our privacy-first approach.
          </p>
        </div>

        <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
          <span>Last Updated: September 11, 2025</span>
        </div>
      </section>

      {/* Introduction */}
      <section className="max-w-4xl mx-auto">
        <div className="card space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">What Are Cookies?</h2>
          <p className="text-gray-600 leading-relaxed">
            Cookies are small text files that are stored on your device when you visit our website. 
            Since our service requires no account creation and stores no personal data, our cookie usage 
            is minimal and focused on basic functionality and improving your resume analysis and job search experience.
          </p>
          <p className="text-gray-600 leading-relaxed">
            We use cookies and similar technologies primarily for essential functionality, 
            basic analytics to improve our services, and optional preferences you might set 
            during your resume analysis and job search sessions.
          </p>
        </div>
      </section>

      {/* Cookie Types */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Types of Cookies We Use
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We use different types of cookies for various purposes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {cookieTypes.map((cookie, index) => (
            <div key={index} className="card space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <cookie.icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {cookie.type}
                  </h3>
                </div>
                <div className="flex items-center space-x-2">
                  {cookie.required ? (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Required
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Optional
                    </span>
                  )}
                </div>
              </div>

              <p className="text-gray-600 leading-relaxed">
                {cookie.description}
              </p>

              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-gray-900">Purpose:</h4>
                  <p className="text-sm text-gray-600">{cookie.purpose}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Retention:</h4>
                  <p className="text-sm text-gray-600">{cookie.retention}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Examples:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {cookie.examples.map((example, exampleIndex) => (
                      <li key={exampleIndex} className="flex items-start space-x-2">
                        <span className="text-primary-400">•</span>
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Third Party Services */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Third-Party Services
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We work with trusted third-party services that may also use cookies
          </p>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Service</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Purpose</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Data Collected</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Retention</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Privacy Policy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {thirdPartyServices.map((service, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {service.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {service.purpose}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {service.dataCollected}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {service.retention}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <a
                        href={service.privacyPolicy}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 underline"
                      >
                        View Policy
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Cookie Management */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Managing Your Cookie Preferences
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            You have control over how cookies are used on your device
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="card space-y-4">
            <div className="flex items-center space-x-3">
              <CheckCircleIcon className="w-8 h-8 text-green-600" />
              <h3 className="text-xl font-semibold text-gray-900">Browser Settings</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Most web browsers allow you to control cookies through their settings. You can:
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Block all cookies</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Allow only first-party cookies</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Delete existing cookies</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Set preferences for specific websites</span>
              </li>
            </ul>
          </div>

          <div className="card space-y-4">
            <div className="flex items-center space-x-3">
              <CogIcon className="w-8 h-8 text-primary-600" />
              <h3 className="text-xl font-semibold text-gray-900">Our Cookie Settings</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">
              We provide a cookie consent banner that allows you to:
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Accept or reject optional cookies</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Customize preferences by category</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Change your preferences anytime</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary-400">•</span>
                <span>Access detailed information about each cookie type</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="card bg-yellow-50 border border-yellow-200 space-y-4">
          <div className="flex items-center space-x-3">
            <XMarkIcon className="w-6 h-6 text-yellow-600" />
            <h3 className="text-lg font-semibold text-yellow-800">Important Note</h3>
          </div>
          <p className="text-yellow-700 leading-relaxed">
            Disabling certain cookies may impact your experience on our website. Essential cookies 
            cannot be disabled as they are necessary for basic functionality, security, and compliance purposes.
          </p>
        </div>
      </section>

      {/* Browser Instructions */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">
            Browser-Specific Instructions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Learn how to manage cookies in popular web browsers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: 'Chrome', link: 'https://support.google.com/chrome/answer/95647' },
            { name: 'Firefox', link: 'https://support.mozilla.org/en-US/kb/enhanced-tracking-protection-firefox-desktop' },
            { name: 'Safari', link: 'https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac' },
            { name: 'Edge', link: 'https://support.microsoft.com/en-us/help/4027947/microsoft-edge-delete-cookies' },
            { name: 'Opera', link: 'https://help.opera.com/en/latest/web-preferences/' },
            { name: 'Internet Explorer', link: 'https://support.microsoft.com/en-us/help/17442/windows-internet-explorer-delete-manage-cookies' }
          ].map((browser, index) => (
            <a
              key={index}
              href={browser.link}
              target="_blank"
              rel="noopener noreferrer"
              className="card text-center space-y-3 hover:shadow-md transition-shadow duration-300 group"
            >
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                {browser.name}
              </h3>
              <p className="text-gray-600 text-sm">
                Cookie management guide
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="max-w-4xl mx-auto">
        <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 space-y-6">
          <div className="flex items-center space-x-3">
            <InformationCircleIcon className="w-8 h-8 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Questions About Cookies?</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            If you have any questions about our use of cookies or this Cookie Policy, please contact us:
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
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="/contact"
              className="btn-primary inline-flex items-center space-x-2 px-6 py-3"
            >
              <span>Contact Us</span>
            </a>
            <button className="btn-secondary px-6 py-3">
              Manage Cookie Preferences
            </button>
          </div>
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
            href="/terms"
            className="btn-secondary inline-flex items-center space-x-2 px-6 py-3"
          >
            <span>Terms of Service</span>
          </a>
        </div>
      </section>
    </div>
  );
};

export default CookiePolicyPage;