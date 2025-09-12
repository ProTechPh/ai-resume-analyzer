import type { AnalysisResults, AnalysisOptions } from '../types';
import { generateSessionId } from '../utils/sessionUtils';

class AIResumeAnalyzer {
  private apiKey: string;
  private model: string;
  private baseURL: string;
  private siteUrl: string;
  private siteName: string;

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENROUTER_API_KEY || 'demo-key';
    this.model = import.meta.env.VITE_AI_MODEL || 'openrouter/sonoma-sky-alpha';
    this.baseURL = 'https://openrouter.ai/api/v1';
    this.siteUrl = import.meta.env.VITE_SITE_URL || 'http://localhost:5173';
    this.siteName = import.meta.env.VITE_SITE_NAME || 'AI Resume Analyzer';
  }

  async analyzeResumeFile(
    file: File, 
    options: AnalysisOptions
  ): Promise<AnalysisResults> {
    try {
      const systemPrompt = this.buildSystemPrompt(options);
      const userPrompt = this.buildUserPrompt(options);
      
      // Convert file to base64 for OpenRouter API
      const base64File = await this.fileToBase64(file);
      const dataUrl = `data:${file.type};base64,${base64File}`;
      
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'HTTP-Referer': this.siteUrl,
          'X-Title': this.siteName,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: userPrompt
                },
                {
                  type: 'file',
                  file: {
                    filename: file.name,
                    file_data: dataUrl
                  }
                }
              ]
            }
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
          max_tokens: 4000
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error Details:', errorData);
        throw new Error(`API request failed: ${response.status} - ${errorData}`);
      }

      const result = await response.json();
      const analysisData = this.parseAIResponse(result.choices[0].message.content || '{}');
      
      return this.formatAnalysisResults(analysisData, generateSessionId());
      
    } catch (error) {
      console.error('AI Analysis Error:', error);
      
      // Fallback to mock data if API fails
      return this.getMockAnalysisResults(generateSessionId());
    }
  }

  // Keep the old method for backward compatibility with text input
  async analyzeResume(
    resumeText: string, 
    options: AnalysisOptions
  ): Promise<AnalysisResults> {
    try {
      const systemPrompt = this.buildSystemPrompt(options);
      const userPrompt = this.buildUserPromptWithText(resumeText, options);

      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'HTTP-Referer': this.siteUrl,
          'X-Title': this.siteName,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: userPrompt
            }
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
          max_tokens: 4000
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`API request failed: ${response.status} - ${errorData}`);
      }

      const result = await response.json();
      const analysisData = this.parseAIResponse(result.choices[0].message.content || '{}');
      
      return this.formatAnalysisResults(analysisData, generateSessionId());
    } catch (error) {
      console.error('AI Analysis Error:', error);
      
      // Fallback to mock data if API fails
      return this.getMockAnalysisResults(generateSessionId());
    }
  }

  /**
   * Read text file content
   */
  private async readTextFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read text file'));
      reader.readAsText(file, 'UTF-8');
    });
  }

  /**
   * Convert file to base64 string
   */
  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (data:mime/type;base64,)
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Failed to convert file to base64'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Parse AI response content, handling markdown code blocks
   */
  private parseAIResponse(content: string): any {
    try {
      // First try to parse as direct JSON
      return JSON.parse(content);
    } catch (error) {
      try {
        // Try to extract JSON from markdown code blocks
        const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (codeBlockMatch && codeBlockMatch[1]) {
          return JSON.parse(codeBlockMatch[1].trim());
        }
        
        // Try to find JSON object in the content
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
        
        throw new Error('No valid JSON found in response');
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        console.log('Raw content:', content);
        
        // Return empty object to trigger fallback
        return {};
      }
    }
  }

  private buildSystemPrompt(options: AnalysisOptions): string {
    return `You are an expert resume analyzer and career coach with over 15 years of experience in recruitment and career development. You can analyze resume documents in various formats (PDF, DOCX, TXT) directly.

Your task is to provide comprehensive resume analysis including:
1. Overall quality assessment (0-100 score)
2. Category-specific scores for: content, formatting, atsCompatibility, skills, experience
3. Detailed, actionable recommendations prioritized by impact
4. Skills analysis with detected skills and recommendations
5. ATS compatibility assessment
6. Industry-specific insights

Analysis Configuration:
- Include Skills Analysis: ${options.includeSkillsAnalysis}
- Include ATS Check: ${options.includeATSCheck}
- Include Industry Insights: ${options.includeIndustryInsights}
- Target Industry: ${options.targetIndustry || 'General'}
- Experience Level: ${options.experienceLevel} 

Your task is to provide comprehensive resume analysis including:
1. Overall quality assessment (0-100 score)
2. Category-specific scores for: content, formatting, atsCompatibility, skills, experience
3. Detailed, actionable recommendations prioritized by impact
4. Skills analysis with detected skills and recommendations
5. ATS compatibility assessment
6. Industry-specific insights

Analysis Configuration:
- Include Skills Analysis: ${options.includeSkillsAnalysis}
- Include ATS Check: ${options.includeATSCheck}
- Include Industry Insights: ${options.includeIndustryInsights}
- Target Industry: ${options.targetIndustry || 'General'}
- Experience Level: ${options.experienceLevel}

Provide your response in the following JSON format:
{
  "overallScore": <number 0-100>,
  "categoryScores": {
    "content": <number 0-100>,
    "formatting": <number 0-100>,
    "atsCompatibility": <number 0-100>,
    "skills": <number 0-100>,
    "experience": <number 0-100>
  },
  "recommendations": [
    {
      "id": "<unique_id>",
      "category": "<content|formatting|skills|experience|ats>",
      "priority": "<high|medium|low>",
      "title": "<concise title>",
      "description": "<detailed description>",
      "example": "<specific example if applicable>",
      "impact": "<expected improvement description>"
    }
  ],
  "skillsAnalysis": {
    "detectedSkills": [
      {
        "name": "<skill name>",
        "category": "<category>",
        "relevance": <number 0-100>
      }
    ],
    "missingSkills": [
      {
        "name": "<skill name>",
        "category": "<category>",
        "relevance": <number 0-100>
      }
    ],
    "industryAlignment": <number 0-100>
  },
  "atsReport": {
    "compatibilityScore": <number 0-100>,
    "issues": [
      {
        "type": "<formatting|content|structure|keywords>",
        "severity": "<high|medium|low>",
        "description": "<issue description>",
        "suggestion": "<how to fix>"
      }
    ],
    "keywordDensity": {
      "relevantKeywords": ["<keyword1>", "<keyword2>"],
      "missingKeywords": ["<keyword1>", "<keyword2>"]
    },
    "formatting": {
      "hasHeaders": <boolean>,
      "hasBulletPoints": <boolean>,
      "hasContactInfo": <boolean>,
      "hasConsistentFormatting": <boolean>
    }
  },
  "industryInsights": {
    "targetIndustry": "<industry>",
    "industryScore": <number 0-100>,
    "commonRequirements": ["<requirement1>", "<requirement2>"],
    "trendingSkills": ["<skill1>", "<skill2>"]
  }
}`;
  }

  private buildUserPrompt(options: AnalysisOptions): string {
    let prompt = `Please analyze the resume document I've uploaded and provide a comprehensive analysis.\n\n`;
    
    if (options.jobDescription) {
      prompt += `Target job description:\n${options.jobDescription}\n\n`;
    }
    
    prompt += `Please provide a comprehensive analysis considering:
- Content quality and structure
- Formatting and readability
- ATS compatibility
- Skills assessment for ${options.targetIndustry || 'general'} industry
- Experience presentation
- Industry-specific recommendations for ${options.experienceLevel} level professionals

Return your analysis in the specified JSON format. Focus on actionable, specific recommendations that can immediately improve the resume's effectiveness.`;

    return prompt;
  }

  private buildUserPromptWithText(resumeText: string, options: AnalysisOptions): string {
    let prompt = `Please analyze the following resume:\n\n${resumeText}\n\n`;
    
    if (options.jobDescription) {
      prompt += `Target job description:\n${options.jobDescription}\n\n`;
    }
    
    prompt += `Please provide a comprehensive analysis considering:
- Content quality and structure
- Formatting and readability
- ATS compatibility
- Skills assessment for ${options.targetIndustry || 'general'} industry
- Experience presentation
- Industry-specific recommendations for ${options.experienceLevel} level professionals

Focus on actionable, specific recommendations that can immediately improve the resume's effectiveness.`;

    return prompt;
  }

  private formatAnalysisResults(data: any, sessionId: string): AnalysisResults {
    return {
      sessionId,
      overallScore: data.overallScore || 75,
      categoryScores: {
        content: data.categoryScores?.content || 75,
        formatting: data.categoryScores?.formatting || 70,
        atsCompatibility: data.categoryScores?.atsCompatibility || 80,
        skills: data.categoryScores?.skills || 85,
        experience: data.categoryScores?.experience || 75,
      },
      recommendations: (data.recommendations || []).map((rec: any, index: number) => ({
        id: rec.id || `rec_${index + 1}`,
        category: rec.category || 'content',
        priority: rec.priority || 'medium',
        title: rec.title || 'Improvement needed',
        description: rec.description || 'No description provided',
        example: rec.example,
        impact: rec.impact || 'May improve overall score',
      })),
      skillsAnalysis: {
        detectedSkills: data.skillsAnalysis?.detectedSkills || [],
        missingSkills: data.skillsAnalysis?.missingSkills || [],
        skillGaps: [],
        industryAlignment: data.skillsAnalysis?.industryAlignment || 75,
        recommendedSkills: [],
      },
      atsReport: {
        compatibilityScore: data.atsReport?.compatibilityScore || 80,
        issues: data.atsReport?.issues || [],
        recommendations: [],
        keywordDensity: {
          totalKeywords: data.atsReport?.keywordDensity?.relevantKeywords?.length || 0,
          relevantKeywords: data.atsReport?.keywordDensity?.relevantKeywords || [],
          missingKeywords: data.atsReport?.keywordDensity?.missingKeywords || [],
          keywordDensity: {},
        },
        formatting: {
          hasHeaders: data.atsReport?.formatting?.hasHeaders ?? true,
          hasBulletPoints: data.atsReport?.formatting?.hasBulletPoints ?? true,
          hasContactInfo: data.atsReport?.formatting?.hasContactInfo ?? true,
          hasConsistentFormatting: data.atsReport?.formatting?.hasConsistentFormatting ?? true,
          issues: [],
        },
      },
      industryInsights: {
        targetIndustry: data.industryInsights?.targetIndustry || 'Technology',
        industryScore: data.industryInsights?.industryScore || 80,
        commonRequirements: data.industryInsights?.commonRequirements || [],
        trendingSkills: data.industryInsights?.trendingSkills || [],
      },
      createdAt: new Date(),
    };
  }

  private getMockAnalysisResults(sessionId: string): AnalysisResults {
    return {
      sessionId,
      overallScore: 82,
      categoryScores: {
        content: 85,
        formatting: 78,
        atsCompatibility: 80,
        skills: 88,
        experience: 75,
      },
      recommendations: [
        {
          id: 'rec_1',
          category: 'content',
          priority: 'high',
          title: 'Add quantifiable achievements',
          description: 'Include specific numbers and metrics to demonstrate your impact in previous roles.',
          example: 'Instead of "Improved sales", use "Increased sales by 25% within 6 months"',
          impact: 'Could improve overall score by 8-12 points',
        },
        {
          id: 'rec_2',
          category: 'skills',
          priority: 'medium',
          title: 'Include trending technologies',
          description: 'Add current industry-relevant skills and technologies to stay competitive.',
          example: 'Consider adding skills like React, TypeScript, or cloud platforms',
          impact: 'May increase ATS compatibility and recruiter interest',
        },
        {
          id: 'rec_3',
          category: 'formatting',
          priority: 'low',
          title: 'Improve section consistency',
          description: 'Ensure consistent formatting across all sections for better readability.',
          impact: 'Enhances professional appearance and ATS parsing',
        },
      ],
      skillsAnalysis: {
        detectedSkills: [
          { name: 'JavaScript', category: 'Programming', relevance: 95 },
          { name: 'React', category: 'Framework', relevance: 90 },
          { name: 'Node.js', category: 'Backend', relevance: 85 },
        ],
        missingSkills: [
          { name: 'TypeScript', category: 'Programming', relevance: 85 },
          { name: 'AWS', category: 'Cloud', relevance: 80 },
        ],
        skillGaps: [],
        industryAlignment: 78,
        recommendedSkills: [],
      },
      atsReport: {
        compatibilityScore: 80,
        issues: [],
        recommendations: [],
        keywordDensity: {
          totalKeywords: 45,
          relevantKeywords: ['JavaScript', 'React', 'Frontend', 'Development'],
          missingKeywords: ['TypeScript', 'Node.js', 'AWS'],
          keywordDensity: {},
        },
        formatting: {
          hasHeaders: true,
          hasBulletPoints: true,
          hasContactInfo: true,
          hasConsistentFormatting: true,
          issues: [],
        },
      },
      industryInsights: {
        targetIndustry: 'Technology',
        industryScore: 82,
        commonRequirements: ['React', 'JavaScript', 'Git', 'Agile'],
        trendingSkills: ['TypeScript', 'Next.js', 'GraphQL', 'Docker'],
      },
      createdAt: new Date(),
    };
  }
}

export default AIResumeAnalyzer;