import type { AnalysisResults, AnalysisOptions } from '../types';

/**
 * Lazy-loaded AI analyzer to reduce initial bundle size
 */
export class LazyAIResumeAnalyzer {
  private analyzer: any = null;

  /**
   * Lazy load the AI analyzer and its heavy dependencies
   */
  private async getAnalyzer() {
    if (!this.analyzer) {
      // Dynamically import the AI analyzer and OpenAI SDK
      const { default: AIResumeAnalyzer } = await import('./AIResumeAnalyzer');
      this.analyzer = new AIResumeAnalyzer();
    }
    return this.analyzer;
  }

  /**
   * Analyze resume with lazy-loaded AI dependencies
   */
  async analyzeResume(
    resumeText: string,
    options: AnalysisOptions
  ): Promise<AnalysisResults> {
    const analyzer = await this.getAnalyzer();
    return analyzer.analyzeResume(resumeText, options);
  }
}

// Export singleton instance
export const lazyAIAnalyzer = new LazyAIResumeAnalyzer();