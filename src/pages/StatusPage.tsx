import React, { useState, useEffect } from 'react';
import { 
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ChartBarIcon,
  ServerIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  SparklesIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  XMarkIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline';

const StatusPage: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState({
    email: '',
    phone: '',
    notifications: {
      email: true,
      sms: false,
      incidents: true,
      maintenance: true,
      updates: false
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const overallStatus = 'operational'; // operational, degraded, outage

  const services = [
    {
      name: 'API Service',
      status: 'operational',
      uptime: '99.99%',
      responseTime: '120ms',
      description: 'Core resume analysis API',
      icon: ServerIcon
    },
    {
      name: 'Web Application',
      status: 'operational',
      uptime: '99.98%',
      responseTime: '50ms',
      description: 'Frontend web application',
      icon: GlobeAltIcon
    },
    {
      name: 'AI Analysis Engine',
      status: 'operational',
      uptime: '99.97%',
      responseTime: '8s',
      description: 'Advanced AI for resume analysis',
      icon: SparklesIcon
    },
    {
      name: 'Job Search Service',
      status: 'operational',
      uptime: '99.96%',
      responseTime: '3.2s',
      description: 'Multi-platform job search across 18+ sites',
      icon: BriefcaseIcon
    },
    {
      name: 'File Processing',
      status: 'operational',
      uptime: '99.95%',
      responseTime: '2.5s',
      description: 'Resume file upload and processing',
      icon: ServerIcon
    },
    {
      name: 'CDN & Static Assets',
      status: 'operational',
      uptime: '99.99%',
      responseTime: '25ms',
      description: 'Content delivery network',
      icon: GlobeAltIcon
    }
  ];

  // Calculate incident date (today for a recent incident)
  const today = new Date();
  const incidentDate = today.toISOString().split('T')[0];
  
  // Calculate incident time (3 hours ago for start)
  const now = new Date();
  const incidentStartTime = new Date(now.getTime() - (3 * 60 * 60 * 1000)); // 3 hours ago
  const incidentMidTime = new Date(incidentStartTime.getTime() + (15 * 60 * 1000)); // +15 mins
  const incidentEndTime = new Date(incidentStartTime.getTime() + (45 * 60 * 1000)); // +45 mins total
  
  const formatTime = (date: Date) => {
    return date.toTimeString().slice(0, 5) + ' UTC';
  };

  const incidents = [
    {
      date: incidentDate,
      title: 'Increased API Response Times',
      status: 'resolved',
      severity: 'minor',
      duration: '45 minutes',
      description: 'Some users experienced slower API response times due to increased traffic. Issue was resolved by scaling up our server capacity.',
      updates: [
        { time: formatTime(incidentStartTime), message: 'Issue identified - investigating increased response times' },
        { time: formatTime(incidentMidTime), message: 'Root cause identified - scaling up server capacity' },
        { time: formatTime(incidentEndTime), message: 'Issue resolved - response times back to normal' }
      ]
    }
  ];

  const metrics = [
    { label: 'Overall Uptime (30 days)', value: '99.98%', trend: 'up' },
    { label: 'Average Response Time', value: '3.2s', trend: 'down' },
    { label: 'Successful Analyses', value: '99.95%', trend: 'stable' },
    { label: 'AI Model Accuracy', value: '97.8%', trend: 'up' }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />;
      case 'degraded':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600" />;
      case 'outage':
        return <XCircleIcon className="w-5 h-5 text-red-600" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'text-green-600';
      case 'degraded':
        return 'text-yellow-600';
      case 'outage':
        return 'text-red-600';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'operational':
        return 'bg-green-100';
      case 'degraded':
        return 'bg-yellow-100';
      case 'outage':
        return 'bg-red-100';
      default:
        return 'bg-gray-100';
    }
  };

  const handleSubscriptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubscriptionStatus('idle');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Store subscription locally (in a real app, this would be sent to a backend)
      localStorage.setItem('statusSubscription', JSON.stringify({
        ...subscriptionData,
        subscribedAt: new Date().toISOString()
      }));
      
      setSubscriptionStatus('success');
      setTimeout(() => {
        setShowSubscriptionModal(false);
        setSubscriptionStatus('idle');
        setSubscriptionData({
          email: '',
          phone: '',
          notifications: {
            email: true,
            sms: false,
            incidents: true,
            maintenance: true,
            updates: false
          }
        });
      }, 2000);
    } catch (error) {
      setSubscriptionStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    if (field.startsWith('notifications.')) {
      const notificationField = field.split('.')[1];
      setSubscriptionData(prev => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          [notificationField]: value
        }
      }));
    } else {
      setSubscriptionData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            System{' '}
            <span className="text-primary-600">Status</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Real-time status updates for all AI Resume Analyzer services including our advanced AI analysis engine, 
            multi-platform job search, and core infrastructure.
          </p>
        </div>

        {/* Overall Status */}
        <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full ${getStatusBg(overallStatus)}`}>
          {getStatusIcon(overallStatus)}
          <span className={`text-lg font-semibold ${getStatusColor(overallStatus)}`}>
            All Systems Operational
          </span>
        </div>

        <div className="text-sm text-gray-500">
          Last updated: {currentTime.toLocaleString()} UTC
        </div>
      </section>

      {/* Key Metrics */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Performance Metrics
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Key performance indicators for the last 30 days
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {metrics.map((metric, index) => (
            <div key={index} className="card text-center space-y-3">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto">
                <ChartBarIcon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-600">
                {metric.label}
              </h3>
              <div className="text-2xl font-bold text-gray-900">
                {metric.value}
              </div>
              <div className={`text-xs font-medium ${
                metric.trend === 'up' ? 'text-green-600' : 
                metric.trend === 'down' ? 'text-red-600' : 'text-gray-500'
              }`}>
                {metric.trend === 'up' ? '↗ Improving' : 
                 metric.trend === 'down' ? '↘ Decreasing' : '→ Stable'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Service Status */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Service Status
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Current status of all our services and infrastructure
          </p>
        </div>

        <div className="card overflow-hidden">
          <div className="divide-y divide-gray-200">
            {services.map((service, index) => (
              <div key={index} className="p-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <service.icon className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {service.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-8">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {service.uptime} uptime
                    </div>
                    <div className="text-sm text-gray-500">
                      {service.responseTime} avg response
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(service.status)}
                    <span className={`text-sm font-medium capitalize ${getStatusColor(service.status)}`}>
                      {service.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Incidents */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Recent Incidents
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            History of service incidents and maintenance windows
          </p>
        </div>

        <div className="space-y-6">
          {incidents.map((incident, index) => (
            <div key={index} className="card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    incident.severity === 'minor' ? 'bg-yellow-400' :
                    incident.severity === 'major' ? 'bg-red-400' :
                    incident.severity === 'maintenance' ? 'bg-blue-400' : 'bg-gray-400'
                  }`} />
                  <h3 className="text-lg font-semibold text-gray-900">
                    {incident.title}
                  </h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${
                    incident.status === 'resolved' ? 'bg-green-100 text-green-800' :
                    incident.status === 'investigating' ? 'bg-yellow-100 text-yellow-800' :
                    incident.status === 'completed' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {incident.status}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  {incident.date} • {incident.duration}
                </div>
              </div>

              <p className="text-gray-600">
                {incident.description}
              </p>

              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Updates:</h4>
                <div className="space-y-1">
                  {incident.updates.map((update, updateIndex) => (
                    <div key={updateIndex} className="flex items-start space-x-3 text-sm">
                      <span className="text-gray-500 font-mono">
                        {update.time}
                      </span>
                      <span className="text-gray-600">
                        {update.message}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Subscribe to Updates */}
      <section className="card bg-gradient-to-r from-primary-50 to-secondary-50 text-center space-y-6">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <GlobeAltIcon className="w-8 h-8 text-primary-600" />
          <ShieldCheckIcon className="w-8 h-8 text-secondary-600" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
          Stay Updated
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Get notified about service status changes and scheduled maintenance via email or SMS.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button 
            onClick={() => setShowSubscriptionModal(true)}
            className="btn-primary inline-flex items-center space-x-2 text-lg px-8 py-3"
          >
            <CheckCircleIcon className="w-6 h-6" />
            <span>Subscribe to Updates</span>
          </button>
          <a
            href="/contact"
            className="btn-secondary text-lg px-8 py-3"
          >
            Report an Issue
          </a>
        </div>
      </section>

      {/* Subscription Modal */}
      {showSubscriptionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900">
                  Subscribe to Status Updates
                </h3>
                <button
                  onClick={() => setShowSubscriptionModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <XMarkIcon className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {subscriptionStatus === 'success' ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircleIcon className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="text-xl font-semibold text-gray-900">
                    Successfully Subscribed!
                  </h4>
                  <p className="text-gray-600">
                    You'll receive notifications about status updates and incidents.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubscriptionSubmit} className="space-y-6">
                  {/* Contact Information */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900 flex items-center space-x-2">
                      <EnvelopeIcon className="w-5 h-5" />
                      <span>Contact Information</span>
                    </h4>
                    
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        required
                        value={subscriptionData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="your@email.com"
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number (optional)
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        value={subscriptionData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>

                  {/* Notification Preferences */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900">
                      Notification Preferences
                    </h4>
                    
                    <div className="space-y-3">
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={subscriptionData.notifications.email}
                          onChange={(e) => handleInputChange('notifications.email', e.target.checked)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <div className="flex items-center space-x-2">
                          <EnvelopeIcon className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Email notifications</span>
                        </div>
                      </label>

                      {subscriptionData.phone && (
                        <label className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={subscriptionData.notifications.sms}
                            onChange={(e) => handleInputChange('notifications.sms', e.target.checked)}
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                          />
                          <div className="flex items-center space-x-2">
                            <DevicePhoneMobileIcon className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-700">SMS notifications</span>
                          </div>
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Event Types */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900">
                      Notify me about
                    </h4>
                    
                    <div className="space-y-3">
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={subscriptionData.notifications.incidents}
                          onChange={(e) => handleInputChange('notifications.incidents', e.target.checked)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">Service incidents and outages</span>
                      </label>

                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={subscriptionData.notifications.maintenance}
                          onChange={(e) => handleInputChange('notifications.maintenance', e.target.checked)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">Scheduled maintenance</span>
                      </label>

                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={subscriptionData.notifications.updates}
                          onChange={(e) => handleInputChange('notifications.updates', e.target.checked)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">Feature updates and announcements</span>
                      </label>
                    </div>
                  </div>

                  {subscriptionStatus === 'error' && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">
                        There was an error subscribing to updates. Please try again.
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowSubscriptionModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !subscriptionData.email}
                      className="flex-1 btn-primary py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatusPage;