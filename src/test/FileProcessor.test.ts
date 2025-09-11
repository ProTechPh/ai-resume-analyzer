import { describe, it, expect } from 'vitest';
import FileProcessor from '../utils/FileProcessor';

describe('FileProcessor', () => {
  const fileProcessor = new FileProcessor();

  describe('validateFile', () => {
    it('validates file size correctly', () => {
      const largeFile = new File(['content'], 'large.pdf', { type: 'application/pdf' });
      Object.defineProperty(largeFile, 'size', { value: 15 * 1024 * 1024 }); // 15MB
      
      const result = fileProcessor.validateFile(largeFile);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('exceeds the maximum limit');
    });

    it('validates file type correctly', () => {
      const invalidFile = new File(['content'], 'resume.txt', { type: 'text/html' });
      
      const result = fileProcessor.validateFile(invalidFile);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('not supported');
    });

    it('accepts valid files', () => {
      const validFile = new File(['content'], 'resume.pdf', { type: 'application/pdf' });
      Object.defineProperty(validFile, 'size', { value: 1024 * 1024 }); // 1MB
      
      const result = fileProcessor.validateFile(validFile);
      
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('rejects empty files', () => {
      const emptyFile = new File([], 'empty.pdf', { type: 'application/pdf' });
      
      const result = fileProcessor.validateFile(emptyFile);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('empty');
    });
  });

  describe('formatFileSize', () => {
    it('formats bytes correctly', () => {
      expect(fileProcessor.formatFileSize(0)).toBe('0 Bytes');
      expect(fileProcessor.formatFileSize(1024)).toBe('1 KB');
      expect(fileProcessor.formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(fileProcessor.formatFileSize(1536)).toBe('1.5 KB');
    });
  });

  describe('getSupportedExtensions', () => {
    it('returns correct extensions', () => {
      const extensions = fileProcessor.getSupportedExtensions();
      
      expect(extensions).toContain('.pdf');
      expect(extensions).toContain('.docx');
      expect(extensions).toContain('.txt');
    });
  });

  describe('getSupportedMimeTypes', () => {
    it('returns correct MIME types', () => {
      const mimeTypes = fileProcessor.getSupportedMimeTypes();
      
      expect(mimeTypes).toContain('application/pdf');
      expect(mimeTypes).toContain('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      expect(mimeTypes).toContain('text/plain');
    });
  });
});