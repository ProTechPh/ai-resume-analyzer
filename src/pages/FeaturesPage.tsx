import React from 'react';
import { 
  SparklesIcon,
  CheckCircleIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  ClockIcon,
  UserGroupIcon,
  LightBulbIcon,
  TrophyIcon,
  RocketLaunchIcon,
  MagnifyingGlassIcon,
  BriefcaseIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';

const FeaturesPage: React.FC = () => {
  const mainFeatures = [
    {
      icon: SparklesIcon,
      title: 'AI-Powered Resume Analysis',
      description: 'Advanced AI algorithms analyze your resume content, structure, and formatting for comprehensive insights and optimization.',
      benefits: [
        'Comprehensive content quality assessment',
        'ATS compatibility optimization',
        'Skills gap identification and recommendations',
        'Industry-specific improvement suggestions'
      ]
    },
    {
      icon: BriefcaseIcon,
      title: 'Multi-Platform Job Search',
      description: 'Search simultaneously across Indeed, LinkedIn, and 16+ premium job sites to find opportunities that match your skills.',
      benefits: [
        'Search across 18+ job platforms simultaneously',
        'Real-time job matching based on your resume',
        'Access to premium job sources',
        'Curated top 5 job recommendations'
      ]
    },
    {
      icon: FunnelIcon,
      title: 'Advanced Job Filtering',
      description: 'Filter job opportunities by 25+ criteria including job type, company size, tech stack, salary, and location.',
      benefits: [
        '25+ filtering criteria available',
        'Salary range and location filtering',
        'Company size and industry preferences',
        'Technology stack matching'
      ]
    },
    {
      icon: MagnifyingGlassIcon,
      title: 'Smart Job Matching',
      description: 'AI-powered algorithm analyzes job descriptions and matches them to your exact skills and experience level.',
      benefits: [
        'Semantic skill matching',
        'Experience level compatibility',
        'Job-resume compatibility scoring',
        'Missing skill identification'
      ]
    },
    {
      icon: CheckCircleIcon,
      title: 'ATS Compatibility Check',
      description: 'Ensure your resume passes through Applicant Tracking Systems used by 98% of Fortune 500 companies.',
      benefits: [
        'Format compatibility verification',
        'Keyword density optimization',
        'Structure and layout analysis',
        'File format recommendations'
      ]
    },
    {
      icon: ChartBarIcon,
      title: 'Comprehensive Skills Assessment',
      description: 'Get detailed insights into your skill profile and identify areas for professional development.',
      benefits: [
        'Skill gap analysis',
        'Industry-specific skill mapping',
        'Competency level evaluation',
        'Learning path recommendations'
      ]
    }
  ];

  const additionalFeatures = [
    {
      icon: ShieldCheckIcon,
      title: 'Privacy & Security',
      description: 'Complete privacy with client-side processing - your resume is analyzed locally and never stored on servers.'
    },
    {
      icon: GlobeAltIcon,
      title: 'Multi-Format Support',
      description: 'Analyze resumes in PDF, DOCX, and TXT formats with intelligent text extraction and processing.'
    },
    {
      icon: ClockIcon,
      title: 'Real-Time Analysis',
      description: 'Get instant feedback and job recommendations within seconds using optimized AI processing.'
    },
    {
      icon: UserGroupIcon,
      title: 'Industry Insights',
      description: 'Tailored recommendations based on your target industry and current market trends.'
    },
    {
      icon: LightBulbIcon,
      title: 'Smart Content Suggestions',
      description: 'AI-powered suggestions for resume content improvements and professional development.'
    },
    {
      icon: BriefcaseIcon,
      title: 'Job Market Intelligence',
      description: 'Stay informed about job market trends and opportunities in your field across multiple platforms.'
    }
  ];

  const comparisonFeatures = [
    {
      feature: 'Job Search Coverage',
      us: '18+ job platforms simultaneously',
      competitors: 'Single platform or limited sources'
    },
    {
      feature: 'Job Filtering',
      us: '25+ filtering criteria',
      competitors: 'Basic keyword filtering'
    },
    {
      feature: 'Job Recommendations',
      us: 'Curated top 5 quality matches',
      competitors: 'Overwhelming lists or limited results'
    },
    {
      feature: 'Resume Analysis',
      us: 'Comprehensive AI-powered analysis',
      competitors: 'Basic template checking'
    },
    {
      feature: 'Processing Speed',
      us: 'Under 30 seconds',
      competitors: '2-5 minutes'
    },
    {
      feature: 'Privacy',
      us: 'Client-side processing, no data storage',
      competitors: 'Server-side with data retention'
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Powerful Features for{' '}
            <span className="text-primary-600">Career Success</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover how our comprehensive AI-powered resume analysis and multi-platform job search 
            can transform your career prospects with smart matching and curated opportunities.
          </p>
        </div>
      </section>

      {/* Main Features */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Core Features
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Everything you need to optimize your resume and find your perfect job
          </p>
        </div>

        <div className="space-y-16">
          {mainFeatures.map((feature, index) => (
            <div key={index} className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${
              index % 2 === 1 ? 'lg:flex-row-reverse' : ''
            }`}>
              <div className={`space-y-6 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-lg text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
                <ul className="space-y-3">
                  {feature.benefits.map((benefit, benefitIndex) => (
                    <li key={benefitIndex} className="flex items-start space-x-3">
                      <CheckCircleIcon className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`card bg-gradient-to-br from-primary-50 to-secondary-50 p-8 ${
                index % 2 === 1 ? 'lg:order-1' : ''
              }`}>
                <div className="w-full h-64 bg-white rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <feature.icon className="w-16 h-16 text-primary-400 mx-auto" />
                    <p className="text-gray-500 font-medium">{feature.title} Preview</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Additional Features Grid */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Additional Benefits
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            More reasons to choose our platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {additionalFeatures.map((feature, index) => (
            <div key={index} className="card text-center space-y-4 hover:shadow-md transition-shadow duration-300">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Why Choose Us
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            See how we compare to other resume analysis tools
          </p>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Feature
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-primary-600">
                    AI Resume Analyzer
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-500">
                    Competitors
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {comparisonFeatures.map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {item.feature}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircleIcon className="w-5 h-5 text-primary-600" />
                        <span className="text-sm text-gray-900">{item.us}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-500">
                      {item.competitors}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="card bg-gradient-to-r from-primary-50 to-secondary-50 text-center space-y-6">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <RocketLaunchIcon className="w-8 h-8 text-primary-600" />
          <TrophyIcon className="w-8 h-8 text-secondary-600" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
          Ready to Experience These Features?
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Join thousands of professionals who have improved their careers 
          with our AI-powered resume analysis. No account needed!
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="/upload"
            className="btn-primary inline-flex items-center space-x-2 text-lg px-8 py-3"
          >
            <DocumentTextIcon className="w-6 h-6" />
            <span>Try It Free</span>
          </a>
          <a
            href="/upload"
            className="btn-secondary text-lg px-8 py-3"
          >
            Start Analysis
          </a>
        </div>
      </section>
    </div>
  );
};

export default FeaturesPage;