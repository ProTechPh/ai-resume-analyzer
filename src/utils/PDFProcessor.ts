import { extractText } from 'unpdf';

export class PDFProcessor {
  /**
   * Extract text from PDF using unpdf library
   */
  async extractText(
    file: File
  ): Promise<{ text: string; metadata: any }> {
    try {
      console.log('Starting PDF text extraction with unpdf...');
      
      // Convert file to array buffer
      const arrayBuffer = await file.arrayBuffer();
      
      // Extract text using unpdf with mergePages option
      const result = await extractText(new Uint8Array(arrayBuffer), { mergePages: true });
      const { text, totalPages } = result;
      
      console.log(`PDF processed successfully: ${text?.length || 0} characters from ${totalPages} pages`);
      
      // Ensure text is a string and has meaningful content
      if (!text || typeof text !== 'string' || text.trim().length < 10) {
        throw new Error('No readable text found in PDF. This may be an image-based or scanned PDF.');
      }
      
      return {
        text: text.trim(),
        metadata: {
          processingMethod: 'unpdf',
          pageCount: totalPages,
          originalMetadata: result,
          processingTime: Date.now()
        }
      };
    } catch (error) {
      console.error('PDF processing failed:', error);
      
      // Provide specific error messages
      if (error instanceof Error) {
        const errorMessage = error.message.toLowerCase();
        
        if (errorMessage.includes('password') || errorMessage.includes('encrypted')) {
          throw new Error('This PDF is password-protected. Please remove the password protection and try again.');
        }
        
        if (errorMessage.includes('corrupted') || errorMessage.includes('invalid')) {
          throw new Error('This PDF file appears to be corrupted or invalid. Please try with a different PDF file.');
        }
        
        if (errorMessage.includes('no readable text')) {
          throw new Error(
            'This PDF appears to be image-based or scanned. Please try: ' +
            '(1) Converting to TXT format: Open PDF → Select All (Ctrl+A) → Copy → Paste to text editor → Save as .txt, ' +
            'or (2) Use a PDF with selectable text.'
          );
        }
      }
      
      // Generic fallback error
      throw new Error(
        'PDF processing failed. This could be due to: (1) The PDF is image-based/scanned, ' +
        '(2) The PDF is password-protected, or (3) Technical limitations. ' +
        'Please try: Converting to TXT format, or using a different PDF with selectable text.'
      );
    }
  }

  /**
   * Legacy method for backward compatibility
   */
  async extractWithPDFjs(file: File): Promise<string> {
    const result = await this.extractText(file);
    return result.text;
  }

  /**
   * Check if PDF processing is supported
   */
  isSupported(): boolean {
    return true; // unpdf works in all environments
  }
}

export const pdfProcessor = new PDFProcessor();
