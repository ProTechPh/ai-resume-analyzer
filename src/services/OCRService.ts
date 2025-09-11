import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import type { OCROptions, OCRProgress, PDFProcessingOptions, ProcessingResult } from '../types';

// Dynamic import for Tesseract to avoid build issues
const loadTesseract = async () => {
  const { createWorker } = await import('tesseract.js');
  return { createWorker };
};

// Set up PDF.js worker
GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`;

/**
 * OCR Service for processing image-based PDFs and scanned documents
 * Uses Tesseract.js for OCR and PDF.js for PDF to image conversion
 */
export class OCRService {
  private static instance: OCRService;
  private workers: Map<string, Tesseract.Worker> = new Map();

  private constructor() {}

  public static getInstance(): OCRService {
    if (!OCRService.instance) {
      OCRService.instance = new OCRService();
    }
    return OCRService.instance;
  }

  /**
   * Process a PDF file with OCR fallback
   */
  public async processPDF(
    file: File,
    options: PDFProcessingOptions = { enableOCR: true }
  ): Promise<ProcessingResult> {
    const startTime = Date.now();
    
    try {
      // First try text extraction
      console.log('Attempting traditional PDF text extraction...');
      const textResult = await this.extractTextFromPDF(file);
      
      // Check if text extraction was successful (more than 50 characters)
      if (textResult.text.trim().length > 50) {
        console.log('Traditional text extraction successful:', textResult.text.length, 'characters');
        return {
          text: textResult.text,
          method: 'text_extraction',
          pageCount: textResult.pageCount,
          processingTime: Date.now() - startTime
        };
      }

      console.log('Traditional text extraction returned minimal text, trying OCR fallback...');

      // If text extraction failed or returned minimal text, use OCR
      if (options.enableOCR) {
        console.log('Starting OCR processing...');
        options.onProgress?.({ status: 'processing image', progress: 10 });
        
        // Check if OCR is supported before attempting
        if (!OCRService.isSupported()) {
          throw new Error('OCR is not supported in this browser environment');
        }
        
        const ocrResult = await this.performOCROnPDF(file, options);
        
        console.log('OCR processing completed:', ocrResult.text.length, 'characters, confidence:', ocrResult.confidence);
        
        return {
          text: ocrResult.text,
          method: 'ocr',
          confidence: ocrResult.confidence,
          pageCount: ocrResult.pageCount,
          processingTime: Date.now() - startTime
        };
      }

      throw new Error('Text extraction failed and OCR is disabled');
    } catch (error) {
      console.error('PDF processing error:', error);
      
      // More specific error handling
      if (error instanceof Error) {
        if (error.message.includes('OCR is not supported')) {
          throw new Error('OCR processing is not available in this browser. Please use a modern browser that supports WebAssembly and Web Workers.');
        }
        if (error.message.includes('Failed to initialize')) {
          throw new Error('Failed to initialize OCR engine. Please refresh the page and try again.');
        }
      }
      
      throw new Error(`PDF processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract text directly from PDF (traditional method)
   */
  private async extractTextFromPDF(file: File): Promise<{ text: string; pageCount: number }> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    const pageCount = pdf.numPages;

    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .filter((item): item is any => 'str' in item)
        .map((item: any) => item.str)
        .join(' ');
      
      fullText += pageText + '\n\n';
    }

    return { text: fullText.trim(), pageCount };
  }

  /**
   * Convert PDF pages to images and perform OCR
   */
  private async performOCROnPDF(
    file: File, 
    options: PDFProcessingOptions
  ): Promise<{ text: string; confidence: number; pageCount: number }> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await getDocument({ data: arrayBuffer }).promise;
    
    const pageCount = pdf.numPages;
    let fullText = '';
    let totalConfidence = 0;
    
    // Process each page
    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const progress = Math.round((pageNum / pageCount) * 90) + 10;
      options.onProgress?.({ 
        status: 'recognizing text', 
        progress 
      });

      const page = await pdf.getPage(pageNum);
      
      // Convert page to image
      const scale = options.imageScale || 2.0;
      const viewport = page.getViewport({ scale });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderTask = page.render({
        canvasContext: context,
        viewport: viewport,
        canvas: canvas
      });
      await renderTask.promise;

      // Perform OCR on the image
      const imageData = canvas.toDataURL('image/png');
      const result = await this.performOCROnImage(imageData, options.ocrOptions);
      
      fullText += result.text + '\n\n';
      totalConfidence += result.confidence;
    }

    options.onProgress?.({ status: 'completed', progress: 100 });

    return {
      text: fullText.trim(),
      confidence: totalConfidence / pageCount,
      pageCount
    };
  }

  /**
   * Perform OCR on a single image
   */
  private async performOCROnImage(
    imageData: string, 
    ocrOptions?: OCROptions
  ): Promise<{ text: string; confidence: number }> {
    const workerId = `worker_${Date.now()}_${Math.random()}`;
    
    try {
      console.log('Loading Tesseract.js...');
      const { createWorker } = await loadTesseract();
      
      console.log('Creating OCR worker...');
      const worker = await createWorker('eng', 1, {
        logger: m => console.log('Tesseract:', m),
        errorHandler: err => console.error('Tesseract Error:', err)
      });

      this.workers.set(workerId, worker);

      // Configure OCR parameters
      if (ocrOptions) {
        try {
          if (ocrOptions.psm !== undefined) {
            await worker.setParameters({ tessedit_pageseg_mode: ocrOptions.psm as any });
          }
          if (ocrOptions.oem !== undefined) {
            await worker.setParameters({ tessedit_ocr_engine_mode: ocrOptions.oem as any });
          }
          if (ocrOptions.preserveInterword) {
            await worker.setParameters({ preserve_interword_spaces: '1' });
          }
        } catch (paramError) {
          console.warn('Failed to set OCR parameters:', paramError);
          // Continue without custom parameters
        }
      }

      // Perform OCR
      console.log('Starting OCR recognition...');
      const { data } = await worker.recognize(imageData);
      console.log('OCR recognition completed. Text length:', data.text?.length || 0);
      
      // Clean up worker
      await worker.terminate();
      this.workers.delete(workerId);

      return {
        text: data.text || '',
        confidence: data.confidence || 0
      };
    } catch (error) {
      console.error('OCR processing error:', error);
      
      // Clean up worker on error
      const worker = this.workers.get(workerId);
      if (worker) {
        try {
          await worker.terminate();
        } catch (cleanupError) {
          console.error('Worker cleanup error:', cleanupError);
        }
        this.workers.delete(workerId);
      }
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch')) {
          throw new Error('Failed to load OCR engine. Please check your internet connection.');
        }
        if (error.message.includes('WebAssembly')) {
          throw new Error('OCR requires WebAssembly support. Please use a modern browser.');
        }
      }
      
      throw new Error(`OCR failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Process an image file directly with OCR
   */
  public async processImage(
    file: File, 
    ocrOptions?: OCROptions,
    onProgress?: (progress: OCRProgress) => void
  ): Promise<ProcessingResult> {
    const startTime = Date.now();
    
    try {
      onProgress?.({ status: 'processing image', progress: 20 });
      
      const imageData = await this.fileToDataURL(file);
      
      onProgress?.({ status: 'recognizing text', progress: 50 });
      
      const result = await this.performOCROnImage(imageData, ocrOptions);
      
      onProgress?.({ status: 'completed', progress: 100 });

      return {
        text: result.text,
        method: 'ocr',
        confidence: result.confidence,
        processingTime: Date.now() - startTime
      };
    } catch (error) {
      throw new Error(`Image processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Convert file to data URL
   */
  private fileToDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Cleanup all active workers
   */
  public async cleanup(): Promise<void> {
    const promises = Array.from(this.workers.values()).map(worker => worker.terminate());
    await Promise.all(promises);
    this.workers.clear();
  }

  /**
   * Check if OCR is supported in the current environment
   */
  public static isSupported(): boolean {
    return typeof window !== 'undefined' && 
           typeof Worker !== 'undefined' && 
           typeof WebAssembly !== 'undefined';
  }

  /**
   * Get available OCR languages
   */
  public static getSupportedLanguages(): string[] {
    return [
      'eng', 'chi_sim', 'chi_tra', 'fra', 'deu', 'ita', 'jpn', 'kor', 
      'por', 'rus', 'spa', 'ara', 'hin', 'tha', 'vie'
    ];
  }
}

export default OCRService;