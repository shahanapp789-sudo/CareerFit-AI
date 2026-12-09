import type { CoverLetterResult, CoverLetterTone, ResumeAnalysisResult } from '../types/career';

export const BLUEPRINT_LIMITS = {
  ID_MAX: 128,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 200,
  PHOTO_URL_MAX: 500,
  TARGET_ROLE_MAX: 120,
  JOB_TITLE_MAX: 160,
  COMPANY_NAME_MAX: 160,
  EXECUTIVE_SUMMARY_MAX: 2000,
  MATCHING_SKILLS_MAX: 25,
  MISSING_SKILLS_MAX: 20,
  STRENGTHS_GAPS_MAX: 12,
  IMPROVEMENTS_MAX: 12,
  ROADMAP_MAX: 10,
  FILE_NAME_MAX: 160,
  EXCERPT_MAX: 1200,
  SUBJECT_LINE_MAX: 240,
  COVER_LETTER_MAX: 12000,
  HIGHLIGHTS_MAX: 10,
  ISO_MAX: 64,
};

function clampScore(val: unknown): number {
  const num = Math.round(Number(val) || 0);
  return Math.max(0, Math.min(100, num));
}

function clampString(val: unknown, max: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : fallback;
  return str.slice(0, max);
}

export function sanitizeAnalysisPayload(
  ownerId: string,
  result: ResumeAnalysisResult,
  resumeFileName: string,
  resumeText: string,
  jobDescription: string,
) {
  return {
    ownerId: clampString(ownerId, BLUEPRINT_LIMITS.ID_MAX),
    jobTitle: clampString(result.jobTitle || 'Target Role', BLUEPRINT_LIMITS.JOB_TITLE_MAX) || 'Target Role',
    companyName: clampString(result.companyName || 'Target Employer', BLUEPRINT_LIMITS.COMPANY_NAME_MAX) || 'Target Employer',
    matchScore: clampScore(result.matchScore),
    scoreBreakdown: {
      technicalSkills: clampScore(result.scoreBreakdown?.technicalSkills),
      experienceRelevance: clampScore(result.scoreBreakdown?.experienceRelevance),
      educationAndDomain: clampScore(result.scoreBreakdown?.educationAndDomain),
      atsKeywords: clampScore(result.scoreBreakdown?.atsKeywords),
    },
    executiveSummary: clampString(result.executiveSummary || 'Analysis completed.', BLUEPRINT_LIMITS.EXECUTIVE_SUMMARY_MAX) || 'Analysis completed.',
    matchingSkills: (Array.isArray(result.matchingSkills) ? result.matchingSkills : [])
      .map((s) => clampString(s, 100))
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.MATCHING_SKILLS_MAX),
    missingSkills: (Array.isArray(result.missingSkills) ? result.missingSkills : [])
      .slice(0, BLUEPRINT_LIMITS.MISSING_SKILLS_MAX)
      .map((item) => ({
        skill: clampString(item?.skill, 100) || 'Skill',
        priority: (['high', 'medium', 'low'].includes(item?.priority) ? item.priority : 'medium') as 'high' | 'medium' | 'low',
        reason: clampString(item?.reason, 300) || 'Relevant to target job requirements.',
      })),
    experienceAnalysis: {
      yearsDetected: clampString(result.experienceAnalysis?.yearsDetected || 'Not specified', 120) || 'Not specified',
      seniorityAlignment: clampString(result.experienceAnalysis?.seniorityAlignment || 'Evaluated', 500) || 'Evaluated',
      strengths: (Array.isArray(result.experienceAnalysis?.strengths) ? result.experienceAnalysis.strengths : [])
        .map((s) => clampString(s, 300))
        .filter(Boolean)
        .slice(0, BLUEPRINT_LIMITS.STRENGTHS_GAPS_MAX),
      gaps: (Array.isArray(result.experienceAnalysis?.gaps) ? result.experienceAnalysis.gaps : [])
        .map((s) => clampString(s, 300))
        .filter(Boolean)
        .slice(0, BLUEPRINT_LIMITS.STRENGTHS_GAPS_MAX),
    },
    resumeImprovements: (Array.isArray(result.resumeImprovements) ? result.resumeImprovements : [])
      .slice(0, BLUEPRINT_LIMITS.IMPROVEMENTS_MAX)
      .map((imp) => ({
        section: clampString(imp?.section, 80) || 'Resume',
        issue: clampString(imp?.issue, 300) || 'Optimization opportunity',
        suggestion: clampString(imp?.suggestion, 500) || 'Tailor bullet points with measurable outcomes.',
        impact: (imp?.impact === 'high' ? 'high' : 'medium') as 'high' | 'medium',
      })),
    learningRoadmap: (Array.isArray(result.learningRoadmap) ? result.learningRoadmap : [])
      .slice(0, BLUEPRINT_LIMITS.ROADMAP_MAX)
      .map((step) => ({
        phase: clampString(step?.phase, 100) || 'Phase',
        duration: clampString(step?.duration, 60) || '2 weeks',
        focusSkill: clampString(step?.focusSkill, 100) || 'Core Skill',
        actionItems: (Array.isArray(step?.actionItems) ? step.actionItems : [])
          .map((a) => clampString(a, 240))
          .filter(Boolean)
          .slice(0, 6),
        resourceType: clampString(step?.resourceType, 80) || 'Hands-on Project',
      })),
    resumeFileName: clampString(resumeFileName || 'resume.pdf', BLUEPRINT_LIMITS.FILE_NAME_MAX) || 'resume.pdf',
    resumeExcerpt: clampString(resumeText, BLUEPRINT_LIMITS.EXCERPT_MAX),
    jobDescriptionExcerpt: clampString(jobDescription, BLUEPRINT_LIMITS.EXCERPT_MAX),
    createdAtIso: new Date().toISOString().slice(0, BLUEPRINT_LIMITS.ISO_MAX),
  };
}

export function sanitizeCoverLetterPayload(
  ownerId: string,
  result: CoverLetterResult,
  meta: {
    analysisId?: string;
    jobTitle: string;
    companyName: string;
    tone: CoverLetterTone;
  },
) {
  const safeTone: CoverLetterTone = ['executive', 'confident', 'collaborative', 'concise'].includes(meta.tone)
    ? meta.tone
    : 'confident';
  const body = clampString(result.coverLetter, BLUEPRINT_LIMITS.COVER_LETTER_MAX);
  return {
    ownerId: clampString(ownerId, BLUEPRINT_LIMITS.ID_MAX),
    ...(meta.analysisId && BLUEPRINT_LIMITS.ID_REGEX.test(meta.analysisId)
      ? { analysisId: clampString(meta.analysisId, BLUEPRINT_LIMITS.ID_MAX) }
      : {}),
    jobTitle: clampString(meta.jobTitle || 'Target Role', BLUEPRINT_LIMITS.JOB_TITLE_MAX) || 'Target Role',
    companyName: clampString(meta.companyName || 'Target Employer', BLUEPRINT_LIMITS.COMPANY_NAME_MAX) || 'Target Employer',
    tone: safeTone,
    subjectLine: clampString(result.subjectLine || `Application for ${meta.jobTitle}`, BLUEPRINT_LIMITS.SUBJECT_LINE_MAX) || 'Job Application',
    coverLetter: body.length >= 20 ? body : `${body}\n\nThank you for your consideration.`.trim(),
    keyHighlightsUsed: (Array.isArray(result.keyHighlightsUsed) ? result.keyHighlightsUsed : [])
      .map((h) => clampString(h, 240))
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.HIGHLIGHTS_MAX),
    createdAtIso: new Date().toISOString().slice(0, BLUEPRINT_LIMITS.ISO_MAX),
  };
}
