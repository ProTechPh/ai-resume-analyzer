import React, { useState } from 'react';
import { 
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  UserCircleIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    category: 'general',
    message: '',
    priority: 'normal'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error' | 'mailto-attempted'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [showManualOptions, setShowManualOptions] = useState(false);

  const handleEmailWorked = () => {
    setSubmitStatus('success');
    setErrorMessage('');
    setShowManualOptions(false);
    
    // Reset form
    setFormData({
      name: '',
      email: '',
      subject: '',
      category: 'general',
      message: '',
      priority: 'normal'
    });
  };

  const handleEmailFailed = () => {
    setSubmitStatus('error');
    setErrorMessage('Email client not available. Please use one of the alternative contact methods below.');
    setShowManualOptions(true);
  };

  const handleManualCopy = async () => {
    const subject = `[${formData.category.toUpperCase()}] ${formData.subject}`;
    const emailBody = 
      `Name: ${formData.name}\n` +
      `Email: ${formData.email}\n` +
      `Category: ${formData.category}\n` +
      `Priority: ${formData.priority}\n\n` +
      `Message:\n${formData.message}`;
    
    const emailContent = `To: jerickogarcia0@gmail.com\nSubject: ${subject}\n\n${emailBody}`;
    
    try {
      await copyToClipboard(emailContent);
      setSubmitStatus('success');
      setErrorMessage('Email content copied to clipboard! Please paste it into your email application and send it to jerickogarcia0@gmail.com');
      setShowManualOptions(false);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        category: 'general',
        message: '',
        priority: 'normal'
      });
      
      // Show a different success message for manual copy
      setTimeout(() => {
        setSubmitStatus('idle');
        setErrorMessage('');
      }, 8000);
      
    } catch (error) {
      setErrorMessage('Failed to copy to clipboard. Please manually copy the information from the form fields above.');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    try {
      // Validate form data
      if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
        throw new Error('Please fill in all required fields');
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        throw new Error('Please enter a valid email address');
      }

      // Simulate API call (replace this with actual email service)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Create email content
      const subject = `[${formData.category.toUpperCase()}] ${formData.subject}`;
      const emailBody = 
        `Name: ${formData.name}\n` +
        `Email: ${formData.email}\n` +
        `Category: ${formData.category}\n` +
        `Priority: ${formData.priority}\n\n` +
        `Message:\n${formData.message}`;
      
      const mailtoLink = `mailto:jerickogarcia0@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
      
      // Try to open mailto and always show error initially
      // Let user confirm if it worked
      try {
        window.location.href = mailtoLink;
        
        // Try to open mailto and show confirmation dialog
        setSubmitStatus('mailto-attempted');
        setErrorMessage('');
        setShowManualOptions(false);
        
      } catch (error) {
        console.log('Mailto failed:', error);
        setSubmitStatus('error');
        setErrorMessage('Email client not available on your system. Please use one of the alternative contact methods below.');
        setShowManualOptions(true);
      }
      
      // TODO: Replace with actual email service integration
      // Example: await emailService.sendMessage(formData);
      
    } catch (error) {
      console.error('Form submission error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'An unexpected error occurred');
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const categories = [
    { value: 'general', label: 'General Inquiry' },
    { value: 'technical', label: 'Technical Support' },
    { value: 'ai-features', label: 'AI Features & Services' },
    { value: 'audio-video', label: 'Audio/Video Processing' },
    { value: 'job-matching', label: 'Job Matching & Embeddings' },
    { value: 'visual-generation', label: 'Visual & Template Generation' },
    { value: 'account', label: 'Account Support' },
    { value: 'feature', label: 'Feature Request' },
    { value: 'bug', label: 'Bug Report' },
    { value: 'partnership', label: 'Partnership' }
  ];

  const contactMethods = [
    {
      icon: EnvelopeIcon,
      title: 'Email',
      description: 'Send me an email',
      contact: 'jerickogarcia0@gmail.com',
      responseTime: '24 hours'
    },
    {
      icon: PhoneIcon,
      title: 'Phone',
      description: 'Call or text me',
      contact: '+63970 643 6276',
      responseTime: 'Business hours'
    },
    {
      icon: MapPinIcon,
      title: 'Location',
      description: 'My current location',
      contact: 'Maninding, Sta. Barbara, Pangasinan',
      responseTime: 'Philippines'
    }
  ];

  const socialProfiles = [
    {
      platform: 'GitHub',
      username: 'ProTechPh',
      url: 'https://github.com/ProTechPh',
      description: 'Check out my code repositories'
    },
    {
      platform: 'LinkedIn',
      username: 'jericko-garcia-689986296',
      url: 'https://linkedin.com/in/jericko-garcia-689986296',
      description: 'Connect with me professionally'
    },
    {
      platform: 'YouTube',
      username: '@ghostedph834',
      url: 'https://youtube.com/@ghostedph834',
      description: 'Watch my content'
    },
    {
      platform: 'Facebook',
      username: 'justcallme.eko',
      url: 'https://facebook.com/justcallme.eko',
      description: 'Follow me on Facebook'
    },
    {
      platform: 'Instagram',
      username: 'justcallme.eko',
      url: 'https://instagram.com/justcallme.eko',
      description: 'See my photos and stories'
    }
  ];

  const faqs = [
    {
      question: 'How quickly will I get a response?',
      answer: 'We typically respond to emails within 24 hours. All users receive the same level of support as our service is completely free.'
    },
    {
      question: 'Do you offer support for AI features?',
      answer: 'Yes! We provide full support for our AI analysis service including advanced processing, ATS compatibility checks, and analysis insights. Contact us with any questions about these features.'
    },

    {
      question: 'Do you offer phone support?',
      answer: 'Currently, we only offer email and live chat support. All users receive the same level of support as our service is completely free.'
    },
    {
      question: 'Can I schedule a demo of the AI features?',
      answer: 'Yes! Enterprise customers can schedule personalized demos of our AI capabilities. Contact us with your requirements and we\'ll set up a call.'
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Get in{' '}
            <span className="text-primary-600">Touch</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Hi! I'm Jericko Garcia, the developer behind this AI Resume Analyzer. 
            Feel free to reach out if you have questions, feedback, or just want to connect!
          </p>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            How Can We Help?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose the best way to reach us
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {contactMethods.map((method, index) => (
            <div key={index} className="card text-center space-y-4 hover:shadow-md transition-shadow duration-300">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto">
                <method.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                {method.title}
              </h3>
              <p className="text-gray-600">
                {method.description}
              </p>
              <div className="space-y-2">
                <p className="font-medium text-gray-900">
                  {method.contact}
                </p>
                <p className="text-sm text-gray-500">
                  Response time: {method.responseTime}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Form */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Send Us a Message
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Fill out the form below and we'll get back to you as soon as possible. 
            Your email client will open with the message ready to send.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Mailto Attempted - Ask user to confirm */}
          {submitStatus === 'mailto-attempted' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <InformationCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-blue-800">
                    Did your email client open?
                  </h3>
                  <p className="text-sm text-blue-700 mt-1">
                    We attempted to open your default email application. Please let us know if it worked:
                  </p>
                  <div className="flex space-x-3 mt-3">
                    <button
                      onClick={handleEmailWorked}
                      className="btn-primary inline-flex items-center space-x-2 px-4 py-2 text-sm"
                    >
                      <CheckCircleIcon className="w-4 h-4" />
                      <span>Yes, it opened!</span>
                    </button>
                    <button
                      onClick={handleEmailFailed}
                      className="btn-secondary inline-flex items-center space-x-2 px-4 py-2 text-sm"
                    >
                      <ExclamationTriangleIcon className="w-4 h-4" />
                      <span>No, show alternatives</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Success Message */}
          {submitStatus === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <CheckCircleIcon className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-green-800">
                    {errorMessage.includes('copied') ? 'Email Content Copied!' : 'Perfect! Email is ready to send'}
                  </h3>
                  <p className="text-sm text-green-700 mt-1">
                    {errorMessage || 'Great! Your email client opened successfully. Please send the email and I\'ll get back to you within 24 hours.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {submitStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">
                    Email Client Not Available
                  </h3>
                  <p className="text-sm text-red-700 mt-1">
                    {errorMessage || 'Your system doesn\'t have a default email client configured. Please use one of the alternative contact methods below.'}
                  </p>
                  <div className="mt-3 space-y-2">
                    <p className="text-sm text-red-700 font-medium">
                      Alternative ways to reach me:
                    </p>
                    <div className="space-y-1 text-sm text-red-700">
                      <p>• Email directly: jerickogarcia0@gmail.com</p>
                      <p>• Phone: +63970 643 6276</p>
                      <p>• Use the "Copy Email Content" button below</p>
                      <p>• Contact via social media (links at bottom of page)</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <form onSubmit={handleSubmit} className="card space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Brief description of your inquiry"
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={6}
                value={formData.message}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-vertical"
                placeholder="Please provide details about your question or issue..."
              />
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setShowManualOptions(!showManualOptions)}
                className="btn-secondary inline-flex items-center space-x-2 text-lg px-6 py-3"
              >
                <InformationCircleIcon className="w-5 h-5" />
                <span>Email Not Working?</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`btn-primary inline-flex items-center space-x-2 text-lg px-8 py-3 ${
                  isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-700'
                }`}
              >
                <EnvelopeIcon className="w-6 h-6" />
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </div>
          </form>

          {/* Manual Contact Options - Show when there's an error or manually requested */}
          {(showManualOptions || submitStatus === 'error') && (
            <div className="mt-6 card bg-blue-50 border-blue-200">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <InformationCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-lg font-semibold text-blue-900">
                      Alternative Contact Methods
                    </h3>
                    <p className="text-blue-800 mt-1">
                      If the email form isn't working, you can try these alternatives:
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {formData.name && formData.email && formData.subject && formData.message && (
                    <div className="space-y-3">
                      <button
                        onClick={handleManualCopy}
                        className="w-full btn-primary inline-flex items-center justify-center space-x-2 py-3"
                      >
                        <ClipboardDocumentIcon className="w-5 h-5" />
                        <span>Copy Email Content to Clipboard</span>
                      </button>
                      <p className="text-sm text-blue-700 text-center">
                        This will copy your message so you can paste it into any email app
                      </p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-white rounded-lg border border-blue-200">
                      <EnvelopeIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <h4 className="font-semibold text-blue-900">Direct Email</h4>
                      <p className="text-sm text-blue-700 mt-1">jerickogarcia0@gmail.com</p>
                    </div>
                    
                    <div className="text-center p-4 bg-white rounded-lg border border-blue-200">
                      <PhoneIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <h4 className="font-semibold text-blue-900">Phone/Text</h4>
                      <p className="text-sm text-blue-700 mt-1">+63970 643 6276</p>
                    </div>
                    
                    <div className="text-center p-4 bg-white rounded-lg border border-blue-200">
                      <UserCircleIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <h4 className="font-semibold text-blue-900">Social Media</h4>
                      <p className="text-sm text-blue-700 mt-1">See links below</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Social Media Profiles */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Connect with Me
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Follow me on social media for updates and content
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {socialProfiles.map((profile, index) => (
            <a
              key={index}
              href={profile.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card text-center space-y-4 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group"
            >
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto group-hover:bg-primary-200 transition-colors duration-300">
                <UserCircleIcon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                {profile.platform}
              </h3>
              <div className="space-y-2">
                <p className="font-medium text-primary-600">
                  {profile.username}
                </p>
                <p className="text-sm text-gray-600">
                  {profile.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Before You Contact Us
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Quick answers to common questions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-1 gap-8 max-w-3xl mx-auto">
          {faqs.map((faq, index) => (
            <div key={index} className="card space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {faq.question}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <a
            href="/help"
            className="btn-secondary inline-flex items-center space-x-2 text-lg px-8 py-3"
          >
            <UserCircleIcon className="w-6 h-6" />
            <span>View All FAQs</span>
          </a>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;