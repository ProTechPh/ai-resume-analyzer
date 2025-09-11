import type { ResumeMetadata } from '../types';
import { pdfProcessor } from './PDFProcessor';

// Function to load mammoth only for DOCX files
const loadMammoth = async () => {
  try {
    // Dynamic import with explicit handling for CommonJS
    const mammothModule = await import('mammoth');
    return mammothModule.default || mammothModule;
  } catch (error) {
    console.error('Mammoth loading error:', error);
    // Return a fallback mock for development
    throw new Error('DOCX processing is currently unavailable. Please convert your resume to PDF or TXT format and try again.');
  }
};

export interface ProcessedFile {
  extractedText: string;
  metadata: ResumeMetadata;
}

class FileProcessor {
  /**
   * Process uploaded file and extract text content
   */
  async processFile(file: File): Promise<ProcessedFile> {
    const metadata = this.generateMetadata(file);
    
    try {
      let extractedText: string;
      
      switch (file.type) {
        case 'application/pdf':
          try {
            extractedText = await this.extractFromPDF(file);
          } catch (pdfError) {
            console.error('PDF extraction failed:', pdfError);
            // Provide helpful fallback message
            throw new Error(
              'PDF processing failed. This could be due to: ' +
              '(1) The PDF is image-based/scanned, ' +
              '(2) The PDF is password-protected, or ' +
              '(3) Technical limitations. ' +
              'Please try: Converting to TXT format, or using a different PDF with selectable text.'
            );
          }
          break;
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        case 'application/msword':
          extractedText = await this.extractFromDOCX(file);
          break;
        case 'text/plain':
          extractedText = await this.extractFromTXT(file);
          break;
        default:
          throw new Error(`Unsupported file type: ${file.type}`);
      }

      // Clean and validate extracted text
      extractedText = this.cleanExtractedText(extractedText);
      
      if (!extractedText.trim()) {
        throw new Error('No text content could be extracted from the file');
      }

      // Update metadata with extracted content info
      const updatedMetadata = {
        ...metadata,
        wordCount: this.countWords(extractedText),
      };

      return {
        extractedText,
        metadata: updatedMetadata,
      };
    } catch (error) {
      throw new Error(`Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract text from PDF files using unpdf
   */
  private async extractFromPDF(file: File): Promise<string> {
    try {
      console.log('Starting PDF processing with unpdf for file:', file.name, 'Size:', file.size);
      const result = await pdfProcessor.extractText(file);
      
      console.log('PDF processing completed successfully using:', result.metadata?.processingMethod);
      return result.text;
    } catch (error) {
      console.error('PDF processing failed:', error);
      
      // The PDFProcessor now provides comprehensive error messages
      // Just pass them through as they already include helpful instructions
      throw error;
    }
  }

  /**
   * Extract text from DOCX files
   */
  private async extractFromDOCX(file: File): Promise<string> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const mammothLib = await loadMammoth();
      
      const result = await mammothLib.extractRawText({ arrayBuffer });
      
      if (result.messages.length > 0) {
        console.warn('DOCX extraction warnings:', result.messages);
      }
      
      return result.value;
    } catch (error) {
      console.error('DOCX extraction failed:', error);
      throw new Error('Unable to process DOCX file. Please convert to PDF or TXT format and try again.');
    }
  }

  /**
   * Extract text from TXT files
   */
  private async extractFromTXT(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        const text = event.target?.result as string;
        resolve(text);
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to read text file'));
      };
      
      reader.readAsText(file, 'UTF-8');
    });
  }

  /**
   * Clean and normalize extracted text
   */
  private cleanExtractedText(text: string): string {
    return text
      // Normalize whitespace
      .replace(/\\s+/g, ' ')
      // Remove excessive line breaks
      .replace(/\\n{3,}/g, '\\n\\n')
      // Remove non-printable characters except newlines and tabs
      .replace(/[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]/g, '')
      // Trim leading/trailing whitespace
      .trim();
  }

  /**
   * Generate file metadata
   */
  private generateMetadata(file: File): ResumeMetadata {
    return {
      fileSize: file.size,
      wordCount: 0, // Will be updated after text extraction
      pageCount: this.estimatePageCount(file),
      language: 'en', // Default to English, could be enhanced with language detection
    };
  }

  /**
   * Estimate page count based on file size and type
   */
  private estimatePageCount(file: File): number | undefined {
    // Rough estimation based on file type and size
    if (file.type === 'application/pdf') {
      // PDFs: approximately 50KB per page for text-heavy documents
      return Math.max(1, Math.round(file.size / 50000));
    }
    
    if (file.type.includes('word')) {
      // DOCX: approximately 30KB per page
      return Math.max(1, Math.round(file.size / 30000));
    }
    
    // For TXT files, estimate based on character count
    // Assuming ~500 words per page and ~5 characters per word
    if (file.type === 'text/plain') {
      return Math.max(1, Math.round(file.size / 2500));
    }
    
    return undefined;
  }

  /**
   * Count words in text
   */
  private countWords(text: string): number {
    return text
      .trim()
      .split(/\\s+/)
      .filter(word => word.length > 0)
      .length;
  }

  /**
   * Validate file before processing
   */
  validateFile(file: File): { isValid: boolean; error?: string } {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ];

    if (file.size > maxSize) {
      return {
        isValid: false,
        error: `File size (${this.formatFileSize(file.size)}) exceeds the maximum limit of ${this.formatFileSize(maxSize)}`
      };
    }

    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: `File type "${file.type}" is not supported. Please upload PDF, DOCX, or TXT files.`
      };
    }

    if (file.size === 0) {
      return {
        isValid: false,
        error: 'File appears to be empty'
      };
    }

    return { isValid: true };
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Get supported file extensions
   */
  getSupportedExtensions(): string[] {
    return ['.pdf', '.docx', '.doc', '.txt'];
  }

  /**
   * Get MIME types for file input
   */
  getSupportedMimeTypes(): string[] {
    return [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ];
  }
}

// Create singleton instance
export const fileProcessor = new FileProcessor();
export default FileProcessor;