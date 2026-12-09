export interface ScoreBreakdown {
  technicalSkills: number;
  experienceRelevance: number;
  educationAndDomain: number;
  atsKeywords: number;
}

export interface MissingSkillItem {
  skill: string;
  priority: 'high' | 'medium' | 'low';
  reason: string;
}

export interface ExperienceAnalysis {
  yearsDetected: string;
  seniorityAlignment: string;
  strengths: string[];
  gaps: string[];
}

export interface ResumeImprovement {
  section: string;
  issue: string;
  suggestion: string;
  impact: 'high' | 'medium';
}

export interface LearningRoadmapStep {
  phase: string;
  duration: string;
  focusSkill: string;
  actionItems: string[];
  resourceType: string;
}

export interface ResumeAnalysisResult {
  jobTitle: string;
  companyName: string;
  matchScore: number;
  scoreBreakdown: ScoreBreakdown;
  executiveSummary: string;
  matchingSkills: string[];
  missingSkills: MissingSkillItem[];
  experienceAnalysis: ExperienceAnalysis;
  resumeImprovements: ResumeImprovement[];
  learningRoadmap: LearningRoadmapStep[];
}

export interface AnalysisRecord extends ResumeAnalysisResult {
  id: string;
  ownerId: string;
  resumeFileName: string;
  resumeExcerpt: string;
  jobDescriptionExcerpt: string;
  createdAt?: unknown;
  createdAtIso: string;
}

export type CoverLetterTone = 'executive' | 'confident' | 'collaborative' | 'concise';

export interface CoverLetterResult {
  subjectLine: string;
  coverLetter: string;
  keyHighlightsUsed: string[];
}

export interface CoverLetterRecord extends CoverLetterResult {
  id: string;
  ownerId: string;
  analysisId?: string;
  jobTitle: string;
  companyName: string;
  tone: CoverLetterTone;
  createdAt?: unknown;
  createdAtIso: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  targetRole?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
