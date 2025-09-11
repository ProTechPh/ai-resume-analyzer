import type { AnalysisResults } from '../types';
import { exportAnalysisResultsAsPDF } from './pdfExportUtils';

export interface ExportOptions {
  format: 'json' | 'pdf' | 'txt';
  includeRecommendations: boolean;
  includeSkillsAnalysis: boolean;
  includeATSReport: boolean;
  includeIndustryInsights: boolean;
  addWatermark?: boolean;
}

export const exportAnalysisResults = async (
  analysisResults: AnalysisResults,
  sessionId: string,
  options: ExportOptions = {
    format: 'json',
    includeRecommendations: true,
    includeSkillsAnalysis: true,
    includeATSReport: true,
    includeIndustryInsights: true,
    addWatermark: true
  }
) => {
  const { format, includeRecommendations, includeSkillsAnalysis, includeATSReport, includeIndustryInsights, addWatermark = true } = options;

  // Build the export data based on options
  const exportData: any = {
    sessionId,
    overallScore: analysisResults.overallScore,
    categoryScores: analysisResults.categoryScores,
    createdAt: analysisResults.createdAt,
  };

  if (includeRecommendations) {
    exportData.recommendations = analysisResults.recommendations;
  }

  if (includeSkillsAnalysis) {
    exportData.skillsAnalysis = analysisResults.skillsAnalysis;
  }

  if (includeATSReport) {
    exportData.atsReport = analysisResults.atsReport;
  }

  if (includeIndustryInsights) {
    exportData.industryInsights = analysisResults.industryInsights;
  }

  switch (format) {
    case 'json':
      exportAsJSON(exportData, sessionId);
      break;
    case 'txt':
      exportAsText(exportData, sessionId);
      break;
    case 'pdf':
      // Use the new PDF export utility
      await exportAnalysisResultsAsPDF(analysisResults, sessionId, {
        includeRecommendations,
        includeSkillsAnalysis,
        includeATSReport,
        includeIndustryInsights,
        addWatermark
      });
      break;
    default:
      exportAsJSON(exportData, sessionId);
  }
};

const exportAsJSON = (data: any, sessionId: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadFile(blob, `resume-analysis-${sessionId}.json`);
};

const exportAsText = (data: any, sessionId: string) => {
  const textContent = generateTextReport(data);
  const blob = new Blob([textContent], { type: 'text/plain' });
  downloadFile(blob, `resume-analysis-${sessionId}.txt`);
};

const generateTextReport = (data: any): string => {
  let report = '';
  
  report += '='.repeat(60) + '\n';
  report += '           RESUME ANALYSIS REPORT\n';
  report += '='.repeat(60) + '\n\n';
  
  // Basic Information
  report += `Session ID: ${data.sessionId}\n`;
  report += `Generated: ${new Date(data.createdAt).toLocaleString()}\n\n`;
  
  // Overall Score
  report += 'OVERALL SCORE\n';
  report += '-'.repeat(20) + '\n';
  report += `Overall Score: ${data.overallScore}/100\n\n`;
  
  // Category Scores
  report += 'CATEGORY BREAKDOWN\n';
  report += '-'.repeat(20) + '\n';
  Object.entries(data.categoryScores).forEach(([category, score]: [string, any]) => {
    const categoryName = category.charAt(0).toUpperCase() + category.slice(1).replace(/([A-Z])/g, ' $1');
    report += `${categoryName}: ${score}/100\n`;
  });
  report += '\n';
  
  // Recommendations
  if (data.recommendations) {
    report += 'RECOMMENDATIONS\n';
    report += '-'.repeat(20) + '\n';
    
    const highPriority = data.recommendations.filter((r: any) => r.priority === 'high');
    const mediumPriority = data.recommendations.filter((r: any) => r.priority === 'medium');
    const lowPriority = data.recommendations.filter((r: any) => r.priority === 'low');
    
    if (highPriority.length > 0) {
      report += '\nHIGH PRIORITY:\n';
      highPriority.forEach((rec: any, index: number) => {
        report += `${index + 1}. ${rec.title}\n`;
        report += `   ${rec.description}\n`;
        if (rec.impact) {
          report += `   Impact: ${rec.impact}\n`;
        }
        report += '\n';
      });
    }
    
    if (mediumPriority.length > 0) {
      report += '\nMEDIUM PRIORITY:\n';
      mediumPriority.forEach((rec: any, index: number) => {
        report += `${index + 1}. ${rec.title}\n`;
        report += `   ${rec.description}\n`;
        if (rec.impact) {
          report += `   Impact: ${rec.impact}\n`;
        }
        report += '\n';
      });
    }
    
    if (lowPriority.length > 0) {
      report += '\nLOW PRIORITY:\n';
      lowPriority.forEach((rec: any, index: number) => {
        report += `${index + 1}. ${rec.title}\n`;
        report += `   ${rec.description}\n`;
        if (rec.impact) {
          report += `   Impact: ${rec.impact}\n`;
        }
        report += '\n';
      });
    }
  }
  
  // Skills Analysis
  if (data.skillsAnalysis) {
    report += 'SKILLS ANALYSIS\n';
    report += '-'.repeat(20) + '\n';
    
    if (data.skillsAnalysis.detectedSkills?.length > 0) {
      report += '\nDetected Skills:\n';
      data.skillsAnalysis.detectedSkills.forEach((skill: any) => {
        report += `- ${skill.name} (${skill.relevance}% relevance)\n`;
      });
    }
    
    if (data.skillsAnalysis.missingSkills?.length > 0) {
      report += '\nRecommended Skills to Add:\n';
      data.skillsAnalysis.missingSkills.forEach((skill: any) => {
        report += `- ${skill.name} (${skill.relevance}% relevance)\n`;
      });
    }
    report += '\n';
  }
  
  // ATS Report
  if (data.atsReport) {
    report += 'ATS COMPATIBILITY\n';
    report += '-'.repeat(20) + '\n';
    report += `Compatibility Score: ${data.atsReport.compatibilityScore}%\n`;
    
    if (data.atsReport.formatting) {
      report += '\nFormatting Check:\n';
      report += `- Has Headers: ${data.atsReport.formatting.hasHeaders ? 'Yes' : 'No'}\n`;
      report += `- Has Bullet Points: ${data.atsReport.formatting.hasBulletPoints ? 'Yes' : 'No'}\n`;
      report += `- Has Contact Info: ${data.atsReport.formatting.hasContactInfo ? 'Yes' : 'No'}\n`;
      report += `- Consistent Formatting: ${data.atsReport.formatting.hasConsistentFormatting ? 'Yes' : 'No'}\n`;
    }
    report += '\n';
  }
  
  // Industry Insights
  if (data.industryInsights) {
    report += 'INDUSTRY INSIGHTS\n';
    report += '-'.repeat(20) + '\n';
    report += `Target Industry: ${data.industryInsights.targetIndustry}\n`;
    report += `Industry Alignment: ${data.industryInsights.industryScore}%\n`;
    
    if (data.industryInsights.trendingSkills?.length > 0) {
      report += '\nTrending Skills in Your Industry:\n';
      data.industryInsights.trendingSkills.forEach((skill: string) => {
        report += `- ${skill}\n`;
      });
    }
    report += '\n';
  }
  
  report += '='.repeat(60) + '\n';
  report += 'End of Report\n';
  report += '='.repeat(60) + '\n';
  
  return report;
};

const downloadFile = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Helper function to generate a basic PDF report using print
export const generatePDFReport = () => {
  // Add print styles to hide navigation and buttons
  const printStyles = `
    @media print {
      .print\\:hidden { display: none !important; }
      .print\\:block { display: block !important; }
      .print\\:space-y-6 > * + * { margin-top: 1.5rem; }
      body { font-size: 12px; }
      .card { border: 1px solid #e5e7eb; margin-bottom: 1rem; padding: 1rem; }
    }
  `;
  
  // Create style element if it doesn't exist
  let styleSheet = document.getElementById('print-styles');
  if (!styleSheet) {
    styleSheet = document.createElement('style');
    styleSheet.id = 'print-styles';
    styleSheet.innerHTML = printStyles;
    document.head.appendChild(styleSheet);
  }
  
  // Trigger print
  window.print();
};