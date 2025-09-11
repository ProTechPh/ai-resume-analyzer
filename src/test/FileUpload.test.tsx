import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FileUpload from '../components/upload/FileUpload';

// Mock file for testing
const createMockFile = (name: string, size: number, type: string) => {
  const file = new File(['mock content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('FileUpload Component', () => {
  const mockOnFileSelect = vi.fn();
  const defaultProps = {
    onFileSelect: mockOnFileSelect,
    acceptedTypes: ['.pdf', '.docx', '.txt'],
    maxSize: 10 * 1024 * 1024, // 10MB
    isLoading: false,
  };

  beforeEach(() => {
    mockOnFileSelect.mockClear();
  });

  it('renders correctly', () => {
    render(<FileUpload {...defaultProps} />);
    
    expect(screen.getByText('Upload your resume')).toBeInTheDocument();
    expect(screen.getByText('Choose File')).toBeInTheDocument();
    expect(screen.getByText('Supported formats: PDF, DOCX, TXT')).toBeInTheDocument();
  });

  it('shows loading state when isLoading is true', () => {
    render(<FileUpload {...defaultProps} isLoading={true} />);
    
    expect(screen.getByText('Processing your resume...')).toBeInTheDocument();
  });

  it('displays error message when provided', () => {
    render(<FileUpload {...defaultProps} error="Upload failed" />);
    
    expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
  });

  it('accepts valid file types', async () => {
    const user = userEvent.setup();
    render(<FileUpload {...defaultProps} />);
    
    const file = createMockFile('resume.pdf', 1024, 'application/pdf');
    const input = screen.getByRole('textbox', { hidden: true });
    
    await user.upload(input, file);
    
    expect(mockOnFileSelect).toHaveBeenCalledWith(file);
  });

  it('shows file requirements', () => {
    render(<FileUpload {...defaultProps} />);
    
    expect(screen.getByText('File Requirements')).toBeInTheDocument();
    expect(screen.getByText(/Resume should be in PDF, DOCX, or TXT format/)).toBeInTheDocument();
    expect(screen.getByText(/File size should be less than/)).toBeInTheDocument();
  });

  it('shows privacy notice', () => {
    render(<FileUpload {...defaultProps} />);
    
    expect(screen.getByText('Privacy & Security')).toBeInTheDocument();
    expect(screen.getByText(/Your resume data is processed securely/)).toBeInTheDocument();
  });
});

describe('FileUpload Integration', () => {
  it('handles file upload workflow', async () => {
    const user = userEvent.setup();
    const mockOnFileSelect = vi.fn();
    
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        acceptedTypes={['.pdf']}
        maxSize={10 * 1024 * 1024}
        isLoading={false}
      />
    );
    
    // Create a valid PDF file
    const file = createMockFile('test-resume.pdf', 5000, 'application/pdf');
    
    // Upload the file
    const input = screen.getByRole('textbox', { hidden: true });
    await user.upload(input, file);
    
    // Verify the callback was called
    expect(mockOnFileSelect).toHaveBeenCalledWith(file);
  });
});