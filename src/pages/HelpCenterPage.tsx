import React, { useState } from 'react';
import { 
  QuestionMarkCircleIcon,
  MagnifyingGlassIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CogIcon,
  UserCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline';

const HelpCenterPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Topics', icon: QuestionMarkCircleIcon },
    { id: 'getting-started', name: 'Getting Started', icon: DocumentTextIcon },
    { id: 'ai-features', name: 'AI Features', icon: SparklesIcon },
    { id: 'analysis', name: 'Resume Analysis', icon: ChartBarIcon },
    { id: 'job-search', name: 'Job Search', icon: BriefcaseIcon },
    { id: 'account', name: 'Account Support', icon: UserCircleIcon },
    { id: 'technical', name: 'Technical Issues', icon: CogIcon },
    { id: 'security', name: 'Security & Privacy', icon: ShieldCheckIcon }
  ];

  const faqs = [
    {
      category: 'getting-started',
      question: 'How do I get started with the AI Resume Analyzer?',
      answer: 'Getting started is incredibly simple! Just visit our upload page and drop your resume file (PDF, DOCX, or TXT format). Our AI will analyze it within 30 seconds and provide detailed insights and recommendations. No account required, no registration, completely free!'
    },
    {
      category: 'getting-started',
      question: 'What file formats do you support?',
      answer: 'We support PDF, DOCX, DOC, and TXT formats for text resumes. For best results, we recommend using PDF or DOCX format as they preserve formatting and are easy to process.'
    },
    {
      category: 'ai-features',
      question: 'What AI technology powers your analysis?',
      answer: 'We use advanced AI language models for comprehensive text analysis, including content quality assessment, ATS compatibility checking, and skills analysis. Our AI provides detailed insights and generates actionable recommendations for improvement.'
    },
    {
      category: 'ai-features',
      question: 'How does the AI analyze my resume?',
      answer: 'Our AI analyzes your resume using advanced natural language processing to evaluate content quality, structure, keywords, formatting, and ATS compatibility. It identifies strengths, weaknesses, and provides specific recommendations to improve your resume\'s effectiveness.'
    },
    {
      category: 'job-search',
      question: 'How does the job search feature work?',
      answer: 'Our job search feature searches across 18+ premium job platforms simultaneously, including LinkedIn, Glassdoor, and Indeed. It uses AI to match your skills with relevant opportunities and provides exactly 5 curated job recommendations based on your resume.'
    },
    {
      category: 'job-search',
      question: 'What job platforms do you search?',
      answer: 'We search across LinkedIn, Glassdoor, Indeed, and 15+ other premium job platforms simultaneously. This comprehensive approach ensures you see the best opportunities from multiple sources in one place.'
    },
    {
      category: 'job-search',
      question: 'How are job recommendations filtered?',
      answer: 'We use 25+ filtering criteria including job type, company size, tech stack, salary range, location, experience level, and more. Our AI analyzes your resume to automatically apply the most relevant filters for your profile.'
    },
    {
      category: 'job-search',
      question: 'Why do I only see 5 job recommendations?',
      answer: 'We focus on quality over quantity. Our AI curates exactly 5 of the most relevant opportunities that best match your skills and experience. This approach saves you time by eliminating irrelevant listings and focusing on your best matches.'
    },
    {
      category: 'getting-started',
      question: 'Is there a file size limit?',
      answer: 'Yes, the maximum file size is 10MB. Most resumes are well under this limit. If your file is larger, try compressing it or converting it to a different format.'
    },
    {
      category: 'analysis',
      question: 'How accurate is the ATS compatibility check?',
      answer: 'Our ATS compatibility check has a 98% accuracy rate, tested against over 200 popular ATS systems used by Fortune 500 companies. We continuously update our algorithms to match the latest ATS requirements.'
    },
    {
      category: 'analysis',
      question: 'What does the overall score mean?',
      answer: 'The overall score is a weighted average of multiple factors including content quality, ATS compatibility, keyword optimization, and formatting. Scores above 80 are considered excellent, 60-80 good, and below 60 need improvement.'
    },
    {
      category: 'analysis',
      question: 'How do you analyze skills and experience?',
      answer: 'Our AI uses advanced natural language processing to identify skills, experience levels, and industry-specific keywords. We analyze your content against best practices and provide personalized recommendations to enhance your resume\'s impact.'
    },
    {
      category: 'analysis',
      question: 'Can I analyze the same resume multiple times?',
      answer: 'Absolutely! You can analyze your resume as many times as you want, completely free. Each analysis is independent and will reflect any changes you\'ve made. Since we don\'t store your previous analyses, you can upload and re-analyze whenever you want to see your improvements.'
    },
    {
      category: 'account',
      question: 'Do I need to create an account?',
      answer: 'No! Our service is designed to work completely without accounts. Simply upload your resume and get instant analysis. No registration, no personal information required, no passwords to remember. This also means maximum privacy - we can\'t store what we don\'t collect!'
    },
    {
      category: 'account',
      question: 'Are there any premium features?',
      answer: 'No, our service is completely free! All AI-powered analysis features, unlimited analyses, and detailed insights are available to everyone at no cost.'
    },
    {
      category: 'account',
      question: 'How do I save my analysis results?',
      answer: 'Since we prioritize your privacy by not storing any data, analysis results are only available during your current session. We recommend taking screenshots or copying the recommendations you want to keep. This approach ensures your resume content never sits on our servers.'
    },
    {
      category: 'account',
      question: 'Do you offer refunds?',
      answer: 'Our service is completely free, so there are no refunds needed! If you experience any issues, please contact us and we\'ll be happy to help resolve them.'
    },
    {
      category: 'technical',
      question: 'Why is my resume analysis taking so long?',
      answer: 'Most analyses complete within 30 seconds. Delays can occur during high traffic periods or with complex document formats. If it takes longer than 2 minutes, please refresh and try again.'
    },
    {
      category: 'technical',
      question: 'I\'m getting an error when uploading my resume',
      answer: 'Common upload issues include unsupported file formats, files larger than 10MB, or corrupted files. Try converting your resume to PDF format and ensure it\'s under the size limit.'
    },
    {
      category: 'technical',
      question: 'The analysis results look incorrect',
      answer: 'Our AI is highly accurate but may occasionally misinterpret certain formatting or content. If you notice errors, please report them to us. We use this feedback to improve our algorithms.'
    },
    {
      category: 'security',
      question: 'Is my resume data secure?',
      answer: 'Absolutely! We have designed our service with privacy-first principles. Your resume is processed in real-time and immediately deleted after analysis. We don\'t store your resume content anywhere - it exists only during the analysis process. This means there\'s no risk of long-term data breaches affecting your personal information.'
    },
    {
      category: 'security',
      question: 'Do you store my resume permanently?',
      answer: 'No, we never store your resume content permanently. Your resume is processed in memory during analysis and immediately deleted when complete. This "no storage" approach is our key privacy feature - your resume content never sits on our servers waiting to be potentially compromised.'
    },
    {
      category: 'security',
      question: 'Is my resume data secure with AI processing?',
      answer: 'Absolutely! Our AI processing maintains our privacy-first approach. All analysis happens in real-time and your content is immediately deleted after processing. The AI models process your data temporarily without any permanent storage.'
    },

    {
      category: 'security',
      question: 'What happens to my data when I close the browser?',
      answer: 'When you close your browser or navigate away, any analysis results displayed on your screen are gone forever. We don\'t store session data, analysis history, or any traces of your resume content. Each visit to our site is completely independent and private.'
    }
  ];

  const quickLinks = [
    { title: 'Upload Resume', href: '/upload', description: 'Start analyzing your resume' },
    { title: 'View Features', href: '/features', description: 'See what our AI can do' },
    { title: 'Contact Support', href: '/contact', description: 'Get help from our team' }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            How Can We{' '}
            <span className="text-primary-600">Help You?</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Find answers to common questions about our AI-powered resume analysis, multi-platform job search, 
            and discover how to make the most of our comprehensive career platform.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for help articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Quick Links
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Jump to the most common actions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickLinks.map((link, index) => (
            <a
              key={index}
              href={link.href}
              className="card text-center space-y-3 hover:shadow-md transition-shadow duration-300 group"
            >
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                {link.title}
              </h3>
              <p className="text-gray-600 text-sm">
                {link.description}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Categories and FAQs */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse by category or search for specific topics
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Category Sidebar */}
          <div className="lg:col-span-1">
            <div className="card space-y-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Categories</h3>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors duration-200 ${
                    selectedCategory === category.id
                      ? 'bg-primary-50 text-primary-600 border border-primary-200'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <category.icon className="w-5 h-5" />
                    <span className="font-medium">{category.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* FAQ List */}
          <div className="lg:col-span-3 space-y-6">
            {filteredFaqs.length === 0 ? (
              <div className="card text-center space-y-4 py-12">
                <QuestionMarkCircleIcon className="w-16 h-16 text-gray-400 mx-auto" />
                <h3 className="text-xl font-semibold text-gray-900">No results found</h3>
                <p className="text-gray-600">
                  Try adjusting your search terms or select a different category.
                </p>
              </div>
            ) : (
              filteredFaqs.map((faq, index) => (
                <div key={index} className="card space-y-4">
                  <div className="flex items-start space-x-3">
                    <QuestionMarkCircleIcon className="w-6 h-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <h3 className="text-lg font-semibold text-gray-900 leading-tight">
                      {faq.question}
                    </h3>
                  </div>
                  <div className="ml-9">
                    <p className="text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Contact Support */}
      <section className="card bg-gradient-to-r from-primary-50 to-secondary-50 text-center space-y-6">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
          Still Need Help?
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Can't find what you're looking for? Our support team is here to help you get the most out of our platform.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="/contact"
            className="btn-primary inline-flex items-center space-x-2 text-lg px-8 py-3"
          >
            <UserCircleIcon className="w-6 h-6" />
            <span>Contact Support</span>
          </a>
          <a
            href="mailto:jerickogarcia0@gmail.com"
            className="btn-secondary text-lg px-8 py-3"
          >
            Email Us
          </a>
        </div>
        
        <div className="pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Average response time: 24 hours • Free support for all users
          </p>
        </div>
      </section>
    </div>
  );
};

export default HelpCenterPage;