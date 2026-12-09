import { auth } from './firebase';
import type { CoverLetterResult, CoverLetterTone, ResumeAnalysisResult } from '../types/career';

async function getBearerToken(): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in before running AI features.');
  }
  return currentUser.getIdToken();
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    const errMsg = data?.error || `Request failed with status ${response.status}.`;
    throw new Error(errMsg);
  }
  return data as T;
}

export interface PdfExtractionResponse {
  text: string;
  pageCount: number;
  fileName: string;
  fileSizeBytes: number;
}

export async function extractResumePdf(file: File): Promise<PdfExtractionResponse> {
  const token = await getBearerToken();
  const formData = new FormData();
  formData.append('resume', file);

  const response = await fetch('/api/resume/extract', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return parseApiResponse<PdfExtractionResponse>(response);
}

export async function analyzeResumeWithAi(params: {
  resumeText: string;
  jobDescription: string;
  jobTitle?: string;
  companyName?: string;
}): Promise<ResumeAnalysisResult> {
  const token = await getBearerToken();
  const response = await fetch('/api/ai/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  });

  return parseApiResponse<ResumeAnalysisResult>(response);
}

export async function generateCoverLetterWithAi(params: {
  resumeText: string;
  jobDescription: string;
  jobTitle?: string;
  companyName?: string;
  candidateName?: string;
  tone: CoverLetterTone;
}): Promise<CoverLetterResult> {
  const token = await getBearerToken();
  const response = await fetch('/api/ai/cover-letter', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  });

  return parseApiResponse<CoverLetterResult>(response);
}
