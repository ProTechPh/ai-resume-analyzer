import { OCRService } from '../services/OCRService';

/**
 * Simple OCR test utility
 */
export class OCRTest {
  static async testOCRAvailability(): Promise<boolean> {
    try {
      console.log('Testing OCR availability...');
      
      // Check if OCR is supported
      if (!OCRService.isSupported()) {
        console.error('OCR not supported in this environment');
        return false;
      }
      
      // Try to create a simple test canvas with text
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      canvas.width = 200;
      canvas.height = 50;
      
      // White background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Black text
      ctx.fillStyle = 'black';
      ctx.font = '20px Arial';
      ctx.fillText('Test OCR', 20, 30);
      
      // Try to create OCR service and process the test image
      const ocrService = OCRService.getInstance();
            
      // Convert canvas to blob for file creation
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob!);
        }, 'image/png');
      });
            
      const result = await ocrService.processImage(
        new File([blob], 'test.png', { type: 'image/png' }),
        { language: 'eng' },
        (progress) => console.log('OCR Progress:', progress)
      );
      
      console.log('OCR Test Result:', result);
      return result.text.toLowerCase().includes('test');
      
    } catch (error) {
      console.error('OCR Test Failed:', error);
      return false;
    }
  }
  
  static async testPDFProcessing(file: File): Promise<void> {
    try {
      console.log('Testing PDF processing with OCR fallback...');
      
      const ocrService = OCRService.getInstance();
      const result = await ocrService.processPDF(file, {
        enableOCR: true,
        imageScale: 1.5,
        onProgress: (progress) => {
          console.log(`PDF Processing Progress: ${progress.status} - ${progress.progress}%`);
        }
      });
      
      console.log('PDF Processing Result:', {
        method: result.method,
        textLength: result.text.length,
        confidence: result.confidence,
        processingTime: result.processingTime
      });
      
    } catch (error) {
      console.error('PDF Processing Test Failed:', error);
      throw error;
    }
  }
}

export default OCRTest;