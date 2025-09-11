import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ScoreCard from '../components/results/ScoreCard';

describe('ScoreCard Component', () => {
  const mockProps = {
    overallScore: 85,
    categoryScores: {
      content: 88,
      formatting: 82,
      atsCompatibility: 90,
      skills: 85,
      experience: 80,
    },
    showDetails: true,
  };

  it('renders overall score correctly', () => {
    render(<ScoreCard {...mockProps} />);
    
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('/ 100')).toBeInTheDocument();
    expect(screen.getByText('Overall Score')).toBeInTheDocument();
    expect(screen.getByText('Excellent')).toBeInTheDocument();
  });

  it('renders category breakdown when showDetails is true', () => {
    render(<ScoreCard {...mockProps} />);
    
    expect(screen.getByText('Category Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Formatting')).toBeInTheDocument();
    expect(screen.getByText('Ats Compatibility')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
    expect(screen.getByText('Experience')).toBeInTheDocument();
  });

  it('does not render category breakdown when showDetails is false', () => {
    render(<ScoreCard {...mockProps} showDetails={false} />);
    
    expect(screen.queryByText('Category Breakdown')).not.toBeInTheDocument();
  });

  it('renders action buttons', () => {
    const mockViewReport = vi.fn();
    const mockExport = vi.fn();
    
    render(
      <ScoreCard 
        {...mockProps} 
        onViewDetailedReport={mockViewReport}
        onExportResults={mockExport}
      />
    );
    
    expect(screen.getByText('View Detailed Report')).toBeInTheDocument();
    expect(screen.getByText('Export Results')).toBeInTheDocument();
  });

  it('displays correct score description for different ranges', () => {
    // Test excellent score (85+)
    const { rerender } = render(<ScoreCard {...mockProps} overallScore={90} />);
    expect(screen.getByText('Excellent')).toBeInTheDocument();
    
    // Test good score (70-84)
    rerender(<ScoreCard {...mockProps} overallScore={75} />);
    expect(screen.getByText('Good')).toBeInTheDocument();
    
    // Test average score (55-69)
    rerender(<ScoreCard {...mockProps} overallScore={60} />);
    expect(screen.getByText('Average')).toBeInTheDocument();
    
    // Test needs improvement (below 55)
    rerender(<ScoreCard {...mockProps} overallScore={45} />);
    expect(screen.getByText('Needs Improvement')).toBeInTheDocument();
  });

  it('renders trend information when provided', () => {
    const propsWithTrend = {
      ...mockProps,
      trend: {
        direction: 'up' as const,
        percentage: 5,
        previousScore: 80,
      },
    };
    
    render(<ScoreCard {...propsWithTrend} />);
    
    expect(screen.getByText('+5% from previous version')).toBeInTheDocument();
  });
});