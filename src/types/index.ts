// Core data models and type definitions

export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'executive';
export type AnalysisStep = 'upload' | 'preview' | 'analyzing' | 'completed' | 'error';
export type RecommendationCategory = 'content' | 'formatting' | 'skills' | 'experience' | 'ats';
export type Priority = 'high' | 'medium' | 'low';
export type ExportFormat = 'pdf' | 'docx' | 'json';

// Resume-related types
export interface Resume {
  id: string;
  fileName: string;
  fileType: string;
  uploadedAt: Date;
  extractedText: string;
  metadata: ResumeMetadata;
}

export interface ResumeMetadata {
  fileSize: number;
  wordCount: number;
  pageCount?: number;
  language: string;
  processingMethod?: 'text_extraction' | 'ocr';
  ocrConfidence?: number;
}

// Analysis-related types
export interface AnalysisResults {
  sessionId: string;
  overallScore: number;
  categoryScores: CategoryScores;
  recommendations: Recommendation[];
  skillsAnalysis: SkillsAnalysis;
  atsReport: ATSReport;
  industryInsights: IndustryInsights;
  createdAt: Date;
}

export interface CategoryScores {
  content: number;
  formatting: number;
  atsCompatibility: number;
  skills: number;
  experience: number;
}

export interface Recommendation {
  id: string;
  category: RecommendationCategory;
  priority: Priority;
  title: string;
  description: string;
  example?: string;
  impact: string;
  isApplied?: boolean;
}

// Skills-related types
export interface Skill {
  name: string;
  category: string;
  relevance: number;
  proficiencyLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

export interface SkillsAnalysis {
  detectedSkills: Skill[];
  missingSkills: Skill[];
  skillGaps: SkillGap[];
  industryAlignment: number;
  recommendedSkills: Skill[];
}

export interface SkillGap {
  skill: string;
  importance: number;
  currentLevel: number;
  requiredLevel: number;
  suggestions: string[];
}

// ATS-related types
export interface ATSReport {
  compatibilityScore: number;
  issues: ATSIssue[];
  recommendations: string[];
  keywordDensity: KeywordAnalysis;
  formatting: FormattingAnalysis;
}

export interface ATSIssue {
  type: 'formatting' | 'content' | 'structure' | 'keywords';
  severity: 'high' | 'medium' | 'low';
  description: string;
  suggestion: string;
  location?: string;
}

export interface KeywordAnalysis {
  totalKeywords: number;
  relevantKeywords: string[];
  missingKeywords: string[];
  keywordDensity: { [keyword: string]: number };
}

export interface FormattingAnalysis {
  hasHeaders: boolean;
  hasBulletPoints: boolean;
  hasContactInfo: boolean;
  hasConsistentFormatting: boolean;
  issues: string[];
}

// Industry-related types
export interface IndustryInsights {
  targetIndustry: string;
  industryScore: number;
  commonRequirements: string[];
  trendingSkills: string[];
  salaryInsights?: SalaryInsights;
  careerPath?: string[];
}

export interface SalaryInsights {
  averageSalary: number;
  salaryRange: {
    min: number;
    max: number;
  };
  experienceLevel: ExperienceLevel;
  location?: string;
}

// Upload and form types
export interface UploadFormData {
  file: File;
  jobDescription?: string;
  targetIndustry?: string;
  experienceLevel: ExperienceLevel;
}

export interface FileUploadOptions {
  acceptedTypes: string[];
  maxSize: number;
  multiple?: boolean;
}

// Analysis session types
export interface AnalysisSession {
  sessionId: string;
  status: AnalysisStep;
  progress: number;
  estimatedTimeRemaining?: number;
  startedAt: Date;
  completedAt?: Date;
  error?: string;
  processingMethod?: 'text_extraction' | 'ocr';
  ocrProgress?: number;
}

export interface AnalysisOptions {
  includeSkillsAnalysis: boolean;
  includeATSCheck: boolean;
  includeIndustryInsights: boolean;
  targetIndustry?: string;
  jobDescription?: string;
  experienceLevel: ExperienceLevel;
}

// API response types
export interface UploadResponse {
  sessionId: string;
  extractedText: string;
  metadata: ResumeMetadata;
  message: string;
  processingMethod?: 'text_extraction' | 'ocr';
  ocrConfidence?: number;
}

export interface AnalysisStatus {
  sessionId: string;
  status: AnalysisStep;
  progress: number;
  currentTask?: string;
  estimatedTimeRemaining?: number;
  error?: string;
}

export interface APIError {
  code: string;
  message: string;
  details?: any;
}

// Component prop types
export interface FileUploadProps {
  onFileSelect: (file: File) => void;
  acceptedTypes: string[];
  maxSize: number;
  isLoading: boolean;
  error?: string;
}

export interface FilePreviewProps {
  file: File;
  extractedText: string;
  onConfirm: () => void;
  onReject: () => void;
  isLoading?: boolean;
}

export interface AnalysisProgressProps {
  currentStep: AnalysisStep;
  progress: number;
  estimatedTime?: number;
  currentTask?: string;
}

export interface ScoreCardProps {
  overallScore: number;
  categoryScores: CategoryScores;
  trend?: ScoreTrend;
  showDetails?: boolean;
  onViewDetailedReport?: () => void;
  onExportResults?: () => void;
}

export interface ScoreTrend {
  direction: 'up' | 'down' | 'stable';
  percentage: number;
  previousScore?: number;
}

export interface RecommendationsListProps {
  recommendations: Recommendation[];
  priority?: Priority;
  onApplyRecommendation?: (id: string) => void;
  showPriority?: boolean;
  maxItems?: number;
}

export interface SkillsAnalysisProps {
  skillsAnalysis: SkillsAnalysis;
  showGaps?: boolean;
  showRecommendations?: boolean;
}

export interface ATSCompatibilityProps {
  atsReport: ATSReport;
  showIssues?: boolean;
  showRecommendations?: boolean;
}

// State management types
export interface AnalysisState {
  sessionId: string | null;
  uploadedFile: File | null;
  extractedText: string;
  analysisResults: AnalysisResults | null;
  currentStep: AnalysisStep;
  progress: number;
  error: string | null;
  isLoading: boolean;
}

export type AnalysisAction =
  | { type: 'SET_FILE'; payload: { file: File; extractedText: string } }
  | { type: 'START_ANALYSIS'; payload: { sessionId: string } }
  | { type: 'UPDATE_PROGRESS'; payload: { progress: number; step?: AnalysisStep } }
  | { type: 'ANALYSIS_COMPLETED'; payload: AnalysisResults }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'RESET_STATE' };

// Context types
export interface AnalysisContextType {
  state: AnalysisState;
  dispatch: React.Dispatch<AnalysisAction>;
  startAnalysis: (options: AnalysisOptions) => Promise<void>;
  uploadFile: (file: File) => Promise<void>;
  resetAnalysis: () => void;
}

// Theme and UI types
export interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

// Utility types
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// OCR-related types
export interface OCROptions {
  language?: string;
  psm?: number; // Page segmentation mode
  oem?: number; // OCR engine mode
  preserveInterword?: boolean;
}

export interface OCRProgress {
  status: 'recognizing text' | 'processing image' | 'completed';
  progress: number;
}

export interface PDFProcessingOptions {
  enableOCR: boolean;
  ocrOptions?: OCROptions;
  imageScale?: number;
  onProgress?: (progress: OCRProgress) => void;
}

export interface ProcessingResult {
  text: string;
  method: 'text_extraction' | 'ocr';
  confidence?: number;
  pageCount?: number;
  processingTime: number;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  total: number;
}

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}

export interface FilterOptions {
  category?: RecommendationCategory;
  priority?: Priority;
  applied?: boolean;
}