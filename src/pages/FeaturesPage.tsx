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
  PhotoIcon,
  SpeakerWaveIcon,
  MagnifyingGlassIcon,
  PaintBrushIcon
} from '@heroicons/react/24/outline';

const FeaturesPage: React.FC = () => {
  const mainFeatures = [
    {
      icon: SparklesIcon,
      title: 'Advanced AI Analysis',
      description: 'State-of-the-art AI models including Llama 3.3, BGE embeddings, DALL-E 3, and Whisper analyze every aspect of your resume.',
      benefits: [
        'Latest Llama 3.3 70B model for enhanced text analysis',
        'BGE embeddings for precise job-resume matching',
        'Advanced natural language processing',
        'Context-aware improvement recommendations'
      ]
    },
    {
      icon: MagnifyingGlassIcon,
      title: 'Intelligent Job Matching',
      description: 'Our embedding service analyzes semantic similarity between your resume and job descriptions for perfect matches.',
      benefits: [
        'Semantic similarity analysis',
        'Skill gap identification',
        'Job-resume compatibility scoring',
        'Missing keyword detection'
      ]
    },
    {
      icon: PhotoIcon,
      title: 'Visual Resume Templates',
      description: 'AI-generated resume templates and visual charts tailored to your industry and experience level.',
      benefits: [
        'Industry-specific template generation',
        'Professional visualization charts',
        'Custom color schemes and layouts',
        'ATS-friendly design principles'
      ]
    },
    {
      icon: SpeakerWaveIcon,
      title: 'Audio & Video Processing',
      description: 'Transcribe and analyze video resumes, audio presentations, and convert spoken content to structured resumes.',
      benefits: [
        'High-quality audio/video transcription',
        'Communication skills assessment',
        'Audio-to-resume conversion',
        'Video presentation analysis'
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
      description: 'Complete privacy with no data storage - your resume is analyzed and immediately discarded.'
    },
    {
      icon: PaintBrushIcon,
      title: 'AI-Generated Visuals',
      description: 'Create professional resume templates, skill icons, and career progression charts automatically.'
    },
    {
      icon: GlobeAltIcon,
      title: 'Multi-Format Support',
      description: 'Analyze text resumes, audio presentations, video interviews, and convert between formats.'
    },
    {
      icon: ClockIcon,
      title: 'Real-Time Analysis',
      description: 'Get instant feedback and recommendations within seconds using advanced AI models.'
    },
    {
      icon: UserGroupIcon,
      title: 'Industry Insights',
      description: 'Tailored recommendations based on your target industry using semantic analysis.'
    },
    {
      icon: LightBulbIcon,
      title: 'Smart Content Generation',
      description: 'AI-powered suggestions for resume content, visual elements, and presentation improvements.'
    }
  ];

  const comparisonFeatures = [
    {
      feature: 'AI Models',
      us: 'Llama 3.3 70B + BGE + DALL-E 3 + Whisper',
      competitors: 'Basic keyword matching'
    },
    {
      feature: 'Job Matching',
      us: 'Semantic similarity analysis',
      competitors: 'Limited keyword comparison'
    },
    {
      feature: 'Visual Generation',
      us: 'AI-generated templates & charts',
      competitors: 'Static templates only'
    },
    {
      feature: 'Audio/Video Support',
      us: 'Full transcription & analysis',
      competitors: 'Text files only'
    },
    {
      feature: 'Processing Speed',
      us: 'Under 30 seconds',
      competitors: '2-5 minutes'
    },
    {
      feature: 'Privacy',
      us: 'No data storage',
      competitors: 'Data retention policies'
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
            Discover how our comprehensive suite of AI-powered tools including advanced language models, 
            embedding analysis, image generation, and audio/video processing can transform your resume 
            and accelerate your career growth.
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
            Everything you need to create a standout resume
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