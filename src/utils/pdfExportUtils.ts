import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { AnalysisResults } from '../types';

export interface PDFExportOptions {
  includeRecommendations: boolean;
  includeSkillsAnalysis: boolean;
  includeATSReport: boolean;
  includeIndustryInsights: boolean;
  addWatermark: boolean;
}

export const exportAnalysisResultsAsPDF = async (
  analysisResults: AnalysisResults,
  sessionId: string,
  options: PDFExportOptions = {
    includeRecommendations: true,
    includeSkillsAnalysis: true,
    includeATSReport: true,
    includeIndustryInsights: true,
    addWatermark: true
  }
): Promise<void> => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 25; // Increased margin for better spacing
  const contentWidth = pageWidth - (margin * 2);
  let currentY = margin + 10; // Start with some top margin

  // Helper function to add watermark
  const addWatermark = () => {
    if (!options.addWatermark) return;
    
    // Save current state
    const currentTextColor = pdf.getTextColor();
    const currentFont = pdf.getFont();
    const currentFontSize = pdf.getFontSize();
    
    // Set watermark style
    pdf.setTextColor(220, 220, 220); // Very light gray
    pdf.setFontSize(50);
    pdf.setFont('helvetica', 'bold');
    
    // Calculate center position
    const centerX = pageWidth / 2;
    const centerY = pageHeight / 2;
    
    // Add watermark text with rotation
    pdf.text('AI Resume Analyzer', centerX, centerY, {
      angle: -45,
      align: 'center',
      baseline: 'middle',
      maxWidth: pageWidth * 0.8
    });
    
    // Restore previous state
    pdf.setTextColor(currentTextColor);
    pdf.setFont(currentFont.fontName, currentFont.fontStyle);
    pdf.setFontSize(currentFontSize);
  };

  // Helper function to check if we need a new page
  const checkNewPage = (requiredHeight: number): boolean => {
    if (currentY + requiredHeight > pageHeight - margin) {
      pdf.addPage();
      addWatermark();
      currentY = margin;
      return true;
    }
    return false;
  };

  // Helper function to add text with word wrap
  const addText = (text: string, fontSize: number = 12, fontStyle: string = 'normal', color: [number, number, number] = [0, 0, 0], indent: number = 0) => {
    pdf.setFontSize(fontSize);
    pdf.setFont('helvetica', fontStyle);
    pdf.setTextColor(color[0], color[1], color[2]);
    
    const effectiveWidth = contentWidth - indent;
    const lines = pdf.splitTextToSize(text, effectiveWidth);
    const lineHeight = fontSize * 0.5;
    
    checkNewPage(lines.length * lineHeight + 8);
    
    lines.forEach((line: string) => {
      pdf.text(line, margin + indent, currentY);
      currentY += lineHeight;
    });
    
    currentY += 6; // Add some spacing after text
  };

  // Helper function to add a section header
  const addSectionHeader = (title: string) => {
    checkNewPage(20);
    currentY += 8;
    
    // Add section header background
    pdf.setFillColor(59, 130, 246); // Blue color
    pdf.rect(margin, currentY - 10, contentWidth, 15, 'F');
    
    // Add section title
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, margin + 8, currentY - 2);
    
    currentY += 12;
    pdf.setTextColor(0, 0, 0);
  };

  // Helper function to create a score bar
  const addScoreBar = (label: string, score: number, maxWidth: number = contentWidth - 50) => {
    checkNewPage(15);
    
    // Label on the left
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(0, 0, 0);
    pdf.text(label, margin, currentY);
    
    // Score on the right (properly aligned)
    const scoreText = `${score}/100`;
    const scoreWidth = pdf.getTextWidth(scoreText);
    pdf.text(scoreText, pageWidth - margin - scoreWidth, currentY);
    
    currentY += 5;
    
    // Progress bar background
    pdf.setFillColor(229, 231, 235); // Light gray
    pdf.rect(margin, currentY, maxWidth, 6, 'F');
    
    // Progress bar fill
    const fillWidth = (score / 100) * maxWidth;
    const color = score >= 85 ? [34, 197, 94] : score >= 70 ? [251, 191, 36] : [239, 68, 68];
    pdf.setFillColor(color[0], color[1], color[2]);
    pdf.rect(margin, currentY, fillWidth, 6, 'F');
    
    currentY += 15;
  };

  // Start building the PDF
  addWatermark();

  // Header
  pdf.setFontSize(28);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(31, 41, 55); // Dark gray
  const titleWidth = pdf.getTextWidth('Resume Analysis Report');
  pdf.text('Resume Analysis Report', (pageWidth - titleWidth) / 2, currentY); // Center the title
  currentY += 20;

  // Subtitle - centered
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(107, 114, 128); // Medium gray
  const dateText = `Generated on ${new Date().toLocaleDateString()}`;
  const dateWidth = pdf.getTextWidth(dateText);
  pdf.text(dateText, (pageWidth - dateWidth) / 2, currentY);
  currentY += 8;
  
  const sessionText = `Session ID: ${sessionId}`;
  const sessionWidth = pdf.getTextWidth(sessionText);
  pdf.text(sessionText, (pageWidth - sessionWidth) / 2, currentY);
  currentY += 20;

  // Executive Summary
  addSectionHeader('Executive Summary');
  
  // Overall Score Circle (simplified as text with better alignment)
  checkNewPage(40);
  
  // Create a visual score display
  pdf.setFillColor(248, 250, 252); // Light background
  pdf.rect(margin, currentY - 5, contentWidth, 35, 'F');
  
  // Score number
  pdf.setFontSize(42);
  pdf.setFont('helvetica', 'bold');
  const scoreColor = analysisResults.overallScore >= 85 ? [34, 197, 94] : 
                     analysisResults.overallScore >= 70 ? [251, 191, 36] : [239, 68, 68];
  pdf.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  pdf.text(`${analysisResults.overallScore}`, margin + 15, currentY + 20);
  
  // "/100" text
  pdf.setFontSize(16);
  pdf.setTextColor(107, 114, 128);
  const scoreNumberWidth = pdf.getTextWidth(`${analysisResults.overallScore}`);
  pdf.text('/100', margin + 15 + scoreNumberWidth + 5, currentY + 20);
  
  // "Overall Score" label
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text('Overall Score', margin + 80, currentY + 10);
  
  // Score description
  const scoreDescription = analysisResults.overallScore >= 85 ? 'Excellent' :
                          analysisResults.overallScore >= 70 ? 'Good' :
                          analysisResults.overallScore >= 55 ? 'Average' : 'Needs Improvement';
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  pdf.text(scoreDescription, margin + 80, currentY + 25);
  
  currentY += 45;

  // Category Scores
  addSectionHeader('Category Breakdown');
  
  Object.entries(analysisResults.categoryScores).forEach(([category, score]) => {
    const categoryName = category.charAt(0).toUpperCase() + category.slice(1).replace(/([A-Z])/g, ' $1');
    addScoreBar(categoryName, score);
  });

  // Recommendations
  if (options.includeRecommendations && analysisResults.recommendations.length > 0) {
    addSectionHeader('Key Recommendations');
    
    const highPriority = analysisResults.recommendations.filter(r => r.priority === 'high');
    const mediumPriority = analysisResults.recommendations.filter(r => r.priority === 'medium');
    
    if (highPriority.length > 0) {
      addText('High Priority Actions:', 13, 'bold', [220, 38, 38]);
      currentY += 3;
      highPriority.forEach((rec, index) => {
        addText(`${index + 1}. ${rec.title}`, 12, 'bold', [0, 0, 0], 5);
        addText(rec.description, 11, 'normal', [0, 0, 0], 10);
        if (rec.impact) {
          addText(`Impact: ${rec.impact}`, 10, 'italic', [107, 114, 128], 10);
        }
        currentY += 5;
      });
    }
    
    if (mediumPriority.length > 0) {
      addText('Medium Priority Improvements:', 13, 'bold', [217, 119, 6]);
      currentY += 3;
      mediumPriority.forEach((rec, index) => {
        addText(`${index + 1}. ${rec.title}`, 12, 'bold', [0, 0, 0], 5);
        addText(rec.description, 11, 'normal', [0, 0, 0], 10);
        if (rec.impact) {
          addText(`Impact: ${rec.impact}`, 10, 'italic', [107, 114, 128], 10);
        }
        currentY += 5;
      });
    }
  }

  // Skills Analysis
  if (options.includeSkillsAnalysis && analysisResults.skillsAnalysis) {
    addSectionHeader('Skills Analysis');
    
    if (analysisResults.skillsAnalysis.detectedSkills.length > 0) {
      addText('Detected Skills:', 12, 'bold');
      currentY += 2;
      const skillsText = analysisResults.skillsAnalysis.detectedSkills
        .slice(0, 10)
        .map(skill => `• ${skill.name} (${skill.relevance}%)`)
        .join('  ');
      addText(skillsText, 10, 'normal', [0, 0, 0], 5);
      currentY += 8;
    }
    
    if (analysisResults.skillsAnalysis.missingSkills.length > 0) {
      addText('Recommended Skills to Add:', 12, 'bold');
      currentY += 2;
      const missingSkillsText = analysisResults.skillsAnalysis.missingSkills
        .slice(0, 8)
        .map(skill => `• ${skill.name} (${skill.relevance}%)`)
        .join('  ');
      addText(missingSkillsText, 10, 'normal', [0, 0, 0], 5);
      currentY += 8;
    }
  }

  // ATS Compatibility
  if (options.includeATSReport && analysisResults.atsReport) {
    addSectionHeader('ATS Compatibility Report');
    
    addScoreBar('ATS Compatibility Score', analysisResults.atsReport.compatibilityScore);
    
    addText('Formatting Check:', 12, 'bold');
    currentY += 2;
    const checks = [
      `• Has Section Headers: ${analysisResults.atsReport.formatting.hasHeaders ? '✓ Yes' : '✗ No'}`,
      `• Uses Bullet Points: ${analysisResults.atsReport.formatting.hasBulletPoints ? '✓ Yes' : '✗ No'}`,
      `• Has Contact Information: ${analysisResults.atsReport.formatting.hasContactInfo ? '✓ Yes' : '✗ No'}`,
      `• Consistent Formatting: ${analysisResults.atsReport.formatting.hasConsistentFormatting ? '✓ Yes' : '✗ No'}`
    ];
    
    checks.forEach(check => {
      addText(check, 10, 'normal', [0, 0, 0], 5);
    });
  }

  // Industry Insights
  if (options.includeIndustryInsights && analysisResults.industryInsights) {
    addSectionHeader('Industry Insights');
    
    addText(`Target Industry: ${analysisResults.industryInsights.targetIndustry}`, 11, 'bold');
    addScoreBar('Industry Alignment', analysisResults.industryInsights.industryScore);
    
    if (analysisResults.industryInsights.trendingSkills.length > 0) {
      addText('Trending Skills in Your Industry:', 12, 'bold');
      currentY += 2;
      const trendingSkillsText = analysisResults.industryInsights.trendingSkills
        .slice(0, 10)
        .map(skill => `• ${skill}`)
        .join('  ');
      addText(trendingSkillsText, 10, 'normal', [0, 0, 0], 5);
    }
  }

  // Footer
  checkNewPage(25);
  currentY = pageHeight - margin - 15;
  
  // Add a subtle line above footer
  pdf.setDrawColor(229, 231, 235);
  pdf.setLineWidth(0.5);
  pdf.line(margin, currentY - 5, pageWidth - margin, currentY - 5);
  
  pdf.setFontSize(9);
  pdf.setTextColor(107, 114, 128);
  pdf.text('Generated by AI Resume Analyzer', margin, currentY);
  pdf.text('https://ai-resume-analyzer.protech.works', pageWidth - margin - pdf.getTextWidth('https://ai-resume-analyzer.protech.works/'), currentY);

  // Save the PDF
  pdf.save(`resume-analysis-report-${sessionId}.pdf`);
};

// Alternative method using HTML to Canvas for more complex layouts
export const exportDetailedReportAsPDF = async (elementId: string, filename: string): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Element not found');
  }

  // Configure html2canvas options
  const canvas = await html2canvas(element, {
    scale: 2, // Higher resolution
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    width: element.scrollWidth,
    height: element.scrollHeight,
    scrollX: 0,
    scrollY: 0
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pdfWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
  let heightLeft = imgHeight;
  let position = 0;

  // Add watermark to first page
  pdf.setTextColor(200, 200, 200);
  pdf.setFontSize(40);
  pdf.setFont('helvetica', 'bold');
  pdf.text('AI Resume Analyzer', pdfWidth / 2, pdfHeight / 2, {
    angle: -45,
    align: 'center',
    baseline: 'middle'
  });

  // Add the image
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pdfHeight;

  // Add additional pages if needed
  while (heightLeft >= 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    
    // Add watermark to each page
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(40);
    pdf.setFont('helvetica', 'bold');
    pdf.text('AI Resume Analyzer', pdfWidth / 2, pdfHeight / 2, {
      angle: -45,
      align: 'center',
      baseline: 'middle'
    });
    
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;
  }

  pdf.save(filename);
};