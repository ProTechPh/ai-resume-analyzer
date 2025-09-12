import React from 'react';
import { Link } from 'react-router-dom';
import { 
  DocumentTextIcon, 
  ChartBarIcon, 
  CheckCircleIcon,
  SparklesIcon,
  ArrowRightIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: SparklesIcon,
      title: 'AI-Powered Analysis',
      description: 'Advanced AI algorithms analyze your resume content, structure, and formatting for comprehensive insights.',
    },
    {
      icon: CheckCircleIcon,
      title: 'ATS Compatibility',
      description: 'Ensure your resume passes through Applicant Tracking Systems with our ATS optimization checks.',
    },
    {
      icon: ChartBarIcon,
      title: 'Skills Assessment',
      description: 'Identify skill gaps and receive targeted recommendations to enhance your professional profile.',
    },
    {
      icon: GlobeAltIcon,
      title: 'Multi-Platform Search',
      description: 'Search simultaneously on Indeed, LinkedIn and 16+ other job sites for comprehensive coverage.',
      isNew: true,
    },
    {
      icon: FunnelIcon,
      title: 'Advanced Filtering',
      description: 'Filter by 25+ criteria including job type, company size, tech stack, salary, location, and more.',
      isNew: true,
    },
    {
      icon: DocumentTextIcon,
      title: 'Industry Insights',
      description: 'Get industry-specific recommendations and salary insights tailored to your career level.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Upload Your Resume',
      description: 'Upload your resume in PDF, DOCX, or TXT format. Our system supports multiple file types.',
    },
    {
      step: '02',
      title: 'AI Analysis',
      description: 'Our advanced AI analyzes your resume for content quality, ATS compatibility, and optimization opportunities.',
    },
    {
      step: '03',
      title: 'Smart Skill Matching',
      description: 'Our AI maps your skills to market demand across multiple platforms and applies 25+ filtering criteria for precise matching.',
    },
    {
      step: '04',
      title: 'Get Your Top 5 Jobs',
      description: 'Receive exactly 5 curated job matches from comprehensive searches across Indeed, LinkedIn, and 16+ other premium sources.',
    },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Optimize Your Resume &{' '}
            <span className="text-primary-600">Get Curated Jobs</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Advanced AI analysis meets comprehensive job search. Search simultaneously across Indeed, LinkedIn, 
            and 16+ premium job sites with 25+ filtering criteria to find your perfect match.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            to="/upload"
            className="btn-primary inline-flex items-center space-x-2 text-lg px-8 py-3"
          >
            <DocumentTextIcon className="w-6 h-6" />
            <span>Analyze Your Resume</span>
            <ArrowRightIcon className="w-5 h-5" />
          </Link>
          
          <Link
            to="/job-search"
            className="btn-secondary inline-flex items-center space-x-2 text-lg px-8 py-3"
          >
            <MagnifyingGlassIcon className="w-6 h-6" />
            <span>Browse Jobs</span>
          </Link>
          
          <Link
            to="/sample-analysis"
            className="text-primary-600 hover:text-primary-700 font-medium text-lg px-4 py-3"
          >
            View Sample Analysis
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">15,000+</div>
            <div className="text-gray-600">Resumes Analyzed</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">5</div>
            <div className="text-gray-600">Curated Jobs Per Search</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">18+</div>
            <div className="text-gray-600">Job Sites Searched</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">25+</div>
            <div className="text-gray-600">Filtering Criteria</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Smart Resume Analysis + Curated Job Matching
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Advanced AI analyzes your resume and searches across 18+ job platforms simultaneously 
            with intelligent filtering to deliver exactly 5 perfectly-matched opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="card text-center space-y-4 hover:shadow-md transition-shadow duration-300 relative">
              {feature.isNew && (
                <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                  NEW
                </div>
              )}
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

      {/* How It Works Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            How It Works
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get professional resume insights and job matches in four simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto">
                  {step.step}
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-primary-200 -translate-y-1/2"></div>
                )}
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="card bg-gradient-to-r from-primary-50 to-secondary-50 text-center space-y-6">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
          Ready to Find Your Perfect Job Match?
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Join thousands who found their ideal roles through our AI-powered resume optimization 
          and curated job matching from premium sources.
        </p>
        <Link
          to="/upload"
          className="btn-primary inline-flex items-center space-x-2 text-lg px-8 py-3"
        >
          <DocumentTextIcon className="w-6 h-6" />
          <span>Start Free Analysis</span>
          <ArrowRightIcon className="w-5 h-5" />
        </Link>
      </section>
    </div>
  );
};

export default HomePage;