import type { ProcessedFile } from './FileProcessor';

/**
 * Lazy-loaded file processor to reduce initial bundle size
 */
export class LazyFileProcessor {
  private fileProcessor: any = null;

  /**
   * Lazy load the file processor and its heavy dependencies
   */
  private async getFileProcessor() {
    if (!this.fileProcessor) {
      // Dynamically import the FileProcessor only
      const { default: FileProcessor } = await import('./FileProcessor');
      this.fileProcessor = new FileProcessor();
    }
    return this.fileProcessor;
  }

  /**
   * Process uploaded file with lazy-loaded dependencies
   */
  async processFile(file: File): Promise<ProcessedFile> {
    const processor = await this.getFileProcessor();
    return processor.processFile(file);
  }

  /**
   * Validate file before processing
   */
  async validateFile(file: File): Promise<{ isValid: boolean; error?: string }> {
    const processor = await this.getFileProcessor();
    return processor.validateFile(file);
  }
}

// Export singleton instance
export const lazyFileProcessor = new LazyFileProcessor();