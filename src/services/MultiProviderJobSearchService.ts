import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { 
  JobListing,
  JobSearchCriteria,
  JobSearchResults,
  JobRecommendation,
  JobMatchingOptions,
  LocationSuggestion,
  Skill,
  TheirStackResponse,
  JobSearchProvider
} from '../types';

// Demo service class removed for simplicity

class MultiProviderJobSearchService {
  private theirstackAxios: AxiosInstance;
  private theirstackApiKey: string;
  
  private theirstackBaseURL = import.meta.env.DEV ? '/api/theirstack' : 'https://api.theirstack.com/v1';
  private defaultCountry = 'us';

  // Global request deduplication
  private activeRequests = new Map<string, Promise<JobRecommendation[]>>();

  constructor() {
    // Only TheirStack API credentials needed
    this.theirstackApiKey = import.meta.env.VITE_THEIRSTACK_API_KEY;
    
    if (!this.theirstackApiKey) {
      console.warn('TheirStack API credentials not found');
    }

    // Setup TheirStack client only
    this.theirstackAxios = axios.create({
      baseURL: this.theirstackBaseURL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.theirstackApiKey}`,
      },
    });

    this.setupTheirStackInterceptors();
  }

  private setupTheirStackInterceptors(): void {
    // TheirStack interceptors only
    this.theirstackAxios.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('TheirStack API Error Details:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          url: error.config?.url,
          data: error.response?.data
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Search jobs from TheirStack API only
   */
  async searchJobs(
    criteria: JobSearchCriteria, 
    _provider: JobSearchProvider = 'theirstack', // Default to TheirStack only
    _country: string = this.defaultCountry
  ): Promise<JobSearchResults> {
    // Use only TheirStack API
    console.log('🔍 Searching jobs using TheirStack API only');
    console.log('🔍 Search criteria:', JSON.stringify(criteria, null, 2));

    try {
      const jobs = await this.searchTheirStack(criteria);
      
      if (jobs.length === 0) {
        console.warn('❌ TheirStack search returned no results');
        // Still return the structure, don't throw an error
        return {
          results: [],
          count: 0,
          mean: 0,
          __CLASS__: 'JobSearchResults',
        };
      }

      console.log(`✅ TheirStack search successful: ${jobs.length} jobs found`);
      
      // Remove duplicates (though unlikely with single provider)
      const uniqueJobs = this.removeDuplicateJobs(jobs);
      console.log(`🔄 After deduplication: ${uniqueJobs.length} unique jobs`);

      // Sort by relevance or date
      const sortedJobs = this.sortJobs(uniqueJobs, criteria.sort_by || 'relevance');

      return {
        results: sortedJobs,
        count: sortedJobs.length,
        mean: 0,
        __CLASS__: 'JobSearchResults',
      };
    } catch (error) {
      console.error('❌ Error in TheirStack job search:', error);
      
      // Return empty results on error instead of throwing
      return {
        results: [],
        count: 0,
        mean: 0,
        __CLASS__: 'JobSearchResults',
      };
    }
  }

  // Helper method removed for simplicity

  /**
   * Search jobs from TheirStack (using POST method)
   */
  private async searchTheirStack(criteria: JobSearchCriteria): Promise<JobListing[]> {
    try {
      // First attempt with specific parameters
      const params = this.buildTheirStackParams(criteria);
      console.log('🔍 Attempting TheirStack search with params:', JSON.stringify(params, null, 2));
      
      const response = await this.theirstackAxios.post<TheirStackResponse>('/jobs/search', params);
      
      if (response.data.data && response.data.data.length > 0) {
        console.log(`✅ TheirStack returned ${response.data.data.length} jobs`);
        return response.data.data.map(job => this.convertTheirStackJob(job));
      }
      
      // If no results, try a broader search without technology filters
      console.log('⚠️ No results with technology filters, trying broader search...');
      const broaderParams = {
        page: params.page,
        limit: 5, // Always limit to 5 results
        posted_at_max_age_days: 90, // Even broader time range
        job_country_code_or: params.job_country_code_or || ['US'],
        // Only use job title patterns, remove technology restrictions
        ...(criteria.keywords && {
          job_title_pattern_or: ['developer', 'engineer', 'programmer', 'software'],
          job_description_pattern_or: criteria.keywords.split(/[\s+,]+/).filter(skill => skill.length > 2)
        })
      };
      
      console.log('🔍 Trying broader search:', JSON.stringify(broaderParams, null, 2));
      const broaderResponse = await this.theirstackAxios.post<TheirStackResponse>('/jobs/search', broaderParams);
      
      if (broaderResponse.data.data && broaderResponse.data.data.length > 0) {
        console.log(`✅ Broader search returned ${broaderResponse.data.data.length} jobs`);
        return broaderResponse.data.data.map(job => this.convertTheirStackJob(job));
      }
      
      console.log('❌ No results found even with broader search');
      return [];
    } catch (error) {
      console.error('❌ TheirStack API error:', error);
      throw error;
    }
  }

  /**
   * Get enhanced job recommendations using TheirStack only
   */
  async getJobRecommendations(
    userSkills: Skill[],
    options: JobMatchingOptions,
    _provider: JobSearchProvider = 'theirstack', // Force TheirStack only
    _country: string = this.defaultCountry
  ): Promise<JobRecommendation[]> {
    // Create request key for deduplication
    const requestKey = JSON.stringify({
      skills: userSkills.map(s => s.name).sort(),
      provider: 'theirstack',
      jobTypes: options.jobTypes?.sort() || [],
      experienceLevel: options.experienceLevel,
      preferredLocation: options.preferredLocation,
      country: this.defaultCountry
    });

    // Check if same request is already in progress
    if (this.activeRequests.has(requestKey)) {
      console.log('🔄 Reusing existing request for same parameters');
      return this.activeRequests.get(requestKey)!;
    }

    // Create new request
    const requestPromise = this.executeJobRecommendations(userSkills, options);
    
    // Store the promise to prevent duplicates
    this.activeRequests.set(requestKey, requestPromise);
    
    // Clean up after request completes (success or failure)
    requestPromise.finally(() => {
      this.activeRequests.delete(requestKey);
    });
    
    return requestPromise;
  }

  /**
   * Execute the actual job recommendations request
   */
  private async executeJobRecommendations(
    userSkills: Skill[],
    options: JobMatchingOptions
  ): Promise<JobRecommendation[]> {
    try {
      // Use only TheirStack API for job recommendations
      console.log('🎯 Getting job recommendations from TheirStack API only');
      
      const skillKeywords = userSkills.map(skill => skill.name).join(' ');
      console.log('🔍 Using skills for search:', skillKeywords);
      
      const searchCriteria: JobSearchCriteria = {
        keywords: skillKeywords,
        sort_by: 'relevance',
        results_per_page: 5, // Limit to 5 jobs only
        page: 1,
        full_time: options.jobTypes.includes('full_time'),
      };
      
      console.log('🔍 Search criteria:', searchCriteria);

      const searchResults = await this.searchJobs(searchCriteria, 'theirstack', this.defaultCountry);
      
      // Score and rank jobs
      const recommendations = this.scoreJobMatches(
        searchResults.results,
        userSkills,
        options
      );

      return recommendations
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 5); // Always limit to exactly 5 jobs
    } catch (error) {
      console.error('❌ Error getting job recommendations:', error);
      
      // Return empty recommendations on error
      return [];
    }
  }

  /**
   * Convert TheirStack job to our JobListing format
   */
  private convertTheirStackJob(theirStackJob: any): JobListing {
    // Extract company name from nested company object or use deprecated field
    const companyName = theirStackJob.company_data?.name || 
                       theirStackJob.company || 
                       'Unknown Company';
    
    // Ensure company name is always a string
    const company = typeof companyName === 'string' ? companyName : String(companyName || 'Unknown Company');
    
    // Extract location information
    const locationDisplay = theirStackJob.job_locations?.[0]?.display_name || 
                           theirStackJob.location || 
                           theirStackJob.short_location || 
                           'Unknown Location';
    
    const locationArea = theirStackJob.job_locations?.[0]?.country_code ? 
      [theirStackJob.job_locations[0].country_code] : 
      [locationDisplay];

    return {
      id: theirStackJob.id?.toString() || Math.random().toString(),
      title: theirStackJob.job_title || theirStackJob.title || 'Unknown Title',
      company: company, // Ensure this is always a string
      description: theirStackJob.job_description || theirStackJob.description || 'No description available',
      location: {
        area: locationArea,
        display_name: locationDisplay,
      },
      salary: theirStackJob.salary ? {
        min: theirStackJob.salary.min || 0,
        max: theirStackJob.salary.max || 0,
        currency: theirStackJob.salary.currency || 'USD',
        period: 'annually' as const,
      } : undefined,
      jobType: 'full_time' as const,
      contractTime: 'permanent',
      category: 'Technology',
      redirect_url: theirStackJob.final_url || theirStackJob.source_url || theirStackJob.url || '#',
      created: theirStackJob.date_posted || theirStackJob.created || new Date().toISOString(),
      adref: `theirstack-${theirStackJob.id}`,
      __CLASS__: 'Job',
      tags: theirStackJob.matching_phrases?.job_technology_slug || [],
      source: 'theirstack',
    };
  }

  /**
   * Build TheirStack search parameters
   */
  private buildTheirStackParams(criteria: JobSearchCriteria): any {
    const params: any = {
      page: (criteria.page || 1) - 1,  // TheirStack uses 0-based pages
      limit: Math.min(criteria.results_per_page || 5, 5), // Always limit to 5 results
      posted_at_max_age_days: 60, // Increase to 60 days for more results
    };

    // Add broader job title search if keywords provided
    if (criteria.keywords) {
      // Split keywords into individual terms for broader search
      const individualSkills = criteria.keywords.split(/[\s+,]+/).filter(skill => skill.length > 2);
      
      // Use individual skills for job title patterns
      if (individualSkills.length > 0) {
        params.job_title_pattern_or = individualSkills;
        params.job_description_pattern_or = individualSkills;
      }
    }
    
    // Add location filter (keep this more flexible)
    if (criteria.location) {
      const locationUpper = criteria.location.toUpperCase();
      if (['US', 'USA', 'UNITED STATES'].includes(locationUpper)) {
        params.job_country_code_or = ['US'];
      } else if (['UK', 'GB', 'UNITED KINGDOM'].includes(locationUpper)) {
        params.job_country_code_or = ['GB'];
      } else if (['CA', 'CANADA'].includes(locationUpper)) {
        params.job_country_code_or = ['CA'];
      } else {
        params.job_location_pattern_or = [criteria.location];
      }
    } else {
      // Default to US jobs if no location specified
      params.job_country_code_or = ['US'];
    }
    
    // Try technology patterns but don't make them too restrictive
    if (criteria.keywords) {
      const techKeywords = this.extractTechKeywords(criteria.keywords);
      if (techKeywords.length > 0) {
        // Don't require ALL technologies, just some of them
        params.job_technology_slug_or = techKeywords;
      }
    }

    console.log('🔧 TheirStack parameters:', JSON.stringify(params, null, 2));
    return params;
  }

  /**
   * Remove duplicate jobs based on title and company
   */
  private removeDuplicateJobs(jobs: JobListing[]): JobListing[] {
    const seen = new Set();
    return jobs.filter(job => {
      // Safely handle company field that might be undefined or not a string
      const company = job.company && typeof job.company === 'string' 
        ? job.company.toLowerCase() 
        : (job.company as any)?.display_name?.toLowerCase() || 'unknown';
      
      const title = job.title && typeof job.title === 'string' 
        ? job.title.toLowerCase() 
        : 'unknown';
      
      const key = `${title}-${company}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  /**
   * Sort jobs based on criteria
   */
  private sortJobs(jobs: JobListing[], sortBy: string): JobListing[] {
    switch (sortBy) {
      case 'date':
        return jobs.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
      case 'salary':
        return jobs.sort((a, b) => {
          const aSalary = a.salary?.max || a.salary?.min || 0;
          const bSalary = b.salary?.max || b.salary?.min || 0;
          return bSalary - aSalary;
        });
      case 'relevance':
      default:
        return jobs; // Assume API returns relevant results first
    }
  }

  /**
   * Score job matches based on user profile
   */
  private scoreJobMatches(
    jobs: JobListing[],
    userSkills: Skill[],
    options: JobMatchingOptions
  ): JobRecommendation[] {
    const userSkillNames = userSkills.map(skill => skill.name.toLowerCase());
    
    return jobs.map(job => {
      let matchScore = 0;
      const matchingSkills: string[] = [];
      const missingSkills: string[] = [];
      const reasons: string[] = [];

      // Skills matching (40% weight)
      const jobText = `${job.title} ${job.description}`.toLowerCase();
      let skillMatches = 0;
      
      userSkillNames.forEach(skill => {
        if (jobText.includes(skill)) {
          matchingSkills.push(skill);
          skillMatches++;
        }
      });

      const skillMatchRatio = userSkillNames.length > 0 ? skillMatches / userSkillNames.length : 0;
      matchScore += skillMatchRatio * 40;
      
      if (skillMatches > 0) {
        reasons.push(`${skillMatches} of your skills match this position`);
      }

      // Location matching (20% weight)
      let locationMatch = false;
      if (options.preferredLocation && job.location) {
        const userLocation = options.preferredLocation.toLowerCase();
        const jobLocation = job.location.display_name.toLowerCase();
        
        if (jobLocation.includes(userLocation) || userLocation.includes(jobLocation)) {
          locationMatch = true;
          matchScore += 20;
          reasons.push('Location matches your preference');
        }
      }

      // Experience level matching (20% weight)
      let experienceMatch = false;
      const experienceKeywords = this.getExperienceKeywords(options.experienceLevel);
      const hasExperienceMatch = experienceKeywords.some(keyword => 
        jobText.includes(keyword.toLowerCase())
      );
      
      if (hasExperienceMatch) {
        experienceMatch = true;
        matchScore += 20;
        reasons.push('Experience level matches your profile');
      }

      // Salary matching (20% weight)
      let salaryMatch = false;
      if (job.salary && options.salaryRange) {
        const jobSalaryMin = job.salary.min;
        const jobSalaryMax = job.salary.max;
        const userSalaryMin = options.salaryRange.min;
        const userSalaryMax = options.salaryRange.max;

        if (
          (jobSalaryMin >= userSalaryMin && jobSalaryMin <= userSalaryMax) ||
          (jobSalaryMax >= userSalaryMin && jobSalaryMax <= userSalaryMax) ||
          (jobSalaryMin <= userSalaryMin && jobSalaryMax >= userSalaryMax)
        ) {
          salaryMatch = true;
          matchScore += 20;
          reasons.push('Salary range matches your expectations');
        }
      }

      // Provider bonus (prefer diverse sources)
      if ((job as any).source === 'theirstack') {
        matchScore += 2; // Small bonus for TheirStack jobs (LinkedIn, etc.)
        reasons.push('From premium job sources');
      }

      // Identify missing skills
      const commonSkills = this.extractCommonSkills(jobText);
      commonSkills.forEach(skill => {
        if (!userSkillNames.includes(skill.toLowerCase())) {
          missingSkills.push(skill);
        }
      });

      return {
        job,
        matchScore: Math.min(matchScore, 100),
        matchingSkills,
        missingSkills: missingSkills.slice(0, 5),
        locationMatch,
        salaryMatch,
        experienceMatch,
        reasons,
      };
    });
  }

  /**
   * Get experience-related keywords for matching
   */
  private getExperienceKeywords(level: string): string[] {
    const keywordMap: Record<string, string[]> = {
      entry: ['entry', 'junior', 'associate', 'trainee', 'graduate', '0-2 years', 'beginner'],
      mid: ['mid', 'intermediate', 'experienced', '3-5 years', '2-5 years', 'professional'],
      senior: ['senior', 'lead', 'principal', '5+ years', '7+ years', 'expert', 'advanced'],
      executive: ['director', 'manager', 'head', 'chief', 'vp', 'executive', '10+ years'],
    };

    return keywordMap[level] || [];
  }

  /**
   * Extract common skills from job description
   */
  private extractCommonSkills(jobText: string): string[] {
    const commonTechSkills = [
      'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'AWS', 'Docker',
      'Kubernetes', 'Git', 'TypeScript', 'Angular', 'Vue.js', 'PHP', 'C#', 'Ruby',
      'Go', 'Rust', 'Swift', 'Kotlin', 'MongoDB', 'PostgreSQL', 'Redis', 'Jenkins',
      'Terraform', 'GraphQL', 'REST', 'API', 'Microservices', 'Agile', 'Scrum',
      'DevOps', 'CI/CD', 'Machine Learning', 'AI', 'Data Analysis', 'Excel',
      'Tableau', 'Power BI', 'Salesforce', 'Adobe', 'Figma', 'Sketch'
    ];

    return commonTechSkills.filter(skill => 
      jobText.toLowerCase().includes(skill.toLowerCase())
    );
  }

  /**
   * Extract technology keywords for TheirStack API
   */
  private extractTechKeywords(keywords: string): string[] {
    const techMapping: Record<string, string> = {
      'javascript': 'javascript',
      'js': 'javascript', 
      'typescript': 'typescript',
      'ts': 'typescript',
      'python': 'python',
      'java': 'java',
      'react': 'react',
      'reactjs': 'react',
      'nodejs': 'node-js',
      'node.js': 'node-js',
      'node': 'node-js',
      'angular': 'angular',
      'vue': 'vue-js',
      'flutter': 'flutter',
      'dart': 'dart',
      'supabase': 'supabase',
      'firebase': 'firebase',
      'docker': 'docker',
      'kubernetes': 'kubernetes',
      'aws': 'amazon-web-services',
      'azure': 'microsoft-azure',
      'gcp': 'google-cloud-platform',
      'mongodb': 'mongodb',
      'postgresql': 'postgresql',
      'postgres': 'postgresql',
      'mysql': 'mysql',
      'redis': 'redis',
      'graphql': 'graphql',
      'rest': 'rest-api',
      'api': 'rest-api',
      'laravel': 'laravel',
      'php': 'php',
      'kotlin': 'kotlin',
      'swift': 'swift',
      'ios': 'ios',
      'android': 'android',
      'mobile': 'mobile-development',
      'fullstack': 'full-stack',
      'frontend': 'frontend',
      'backend': 'backend',
    };

    const keywordsList = keywords.toLowerCase().split(/[\s+,]+/);
    const techSlugs: string[] = [];
    
    keywordsList.forEach(keyword => {
      if (techMapping[keyword]) {
        techSlugs.push(techMapping[keyword]);
      }
    });

    return [...new Set(techSlugs)]; // Remove duplicates
  }

  /**
   * Location suggestions - Not available with TheirStack API
   * Returns empty array as fallback
   */
  async getLocationSuggestions(_query: string, _country: string = this.defaultCountry): Promise<LocationSuggestion[]> {
    // TheirStack API doesn't provide location suggestions
    // Return empty array to prevent errors in components that use this
    console.warn('Location suggestions not available with TheirStack API');
    return [];
  }

  /**
   * Test method to debug TheirStack API response
   */
  async testTheirStackConnection(): Promise<any> {
    try {
      console.log('🔍 Testing TheirStack API connection...');
      const testParams = {
        page: 0,
        limit: 5,
        posted_at_max_age_days: 90,
        job_country_code_or: ['US'],
        job_title_pattern_or: ['developer']
      };
      
      console.log('🔧 Test parameters:', JSON.stringify(testParams, null, 2));
      const response = await this.theirstackAxios.post('/jobs/search', testParams);
      
      console.log('✅ API Response Status:', response.status);
      console.log('✅ API Response Data Structure:', {
        hasData: !!response.data,
        hasDataArray: !!response.data?.data,
        dataLength: response.data?.data?.length || 0,
        metadata: response.data?.metadata || 'No metadata'
      });
      
      if (response.data?.data?.length > 0) {
        console.log('📄 Sample job structure:', JSON.stringify(response.data.data[0], null, 2));
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ TheirStack test connection failed:', error);
      return null;
    }
  }
}

// Create singleton instance
export const multiProviderJobSearchService = new MultiProviderJobSearchService();

// Add debug method to window for testing
if (typeof window !== 'undefined') {
  (window as any).testTheirStackAPI = () => multiProviderJobSearchService.testTheirStackConnection();
  console.log('🔧 Debug helper added: Run testTheirStackAPI() in console to test the API connection');
}

export default MultiProviderJobSearchService;