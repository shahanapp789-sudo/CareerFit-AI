import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { extractText } from 'unpdf';
import { GoogleGenAI, Type } from '@google/genai';
import { getApp, getApps, initializeApp as initializeAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase projectId for stateless ID token verification (no IAM required)
let firebaseProjectId = '';
const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
if (fs.existsSync(firebaseConfigPath)) {
  try {
    const rawConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8')) as { projectId?: string };
    if (rawConfig.projectId && rawConfig.projectId !== 'remixed-project-id') {
      firebaseProjectId = rawConfig.projectId;
    }
  } catch (err) {
    console.error('Failed to read firebase-applet-config.json:', err);
  }
}

const adminApp = firebaseProjectId
  ? getApps().length
    ? getApp()
    : initializeAdminApp({ projectId: firebaseProjectId })
  : null;

interface AuthenticatedRequest extends Request {
  authUser?: DecodedIdToken;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient = msg.includes('429') || msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('RESOURCE_EXHAUSTED');
      if (!isTransient || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  if (!adminApp) {
    res.status(503).json({ error: 'Authentication service is not configured yet.' });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 8192) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  try {
    const decoded = await getAdminAuth(adminApp).verifyIdToken(idToken);
    req.authUser = decoded;
    next();
  } catch (err) {
    console.error('Token verification failed:', err instanceof Error ? err.message : 'Unknown error');
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
}

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdfMime || !isPdfExt) {
      cb(new Error('INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

function isValidPdfBuffer(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(/\u0000/g, '').trim().slice(0, maxLen);
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      message: 'AI service is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 502,
      message: 'AI service credentials were rejected. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: 'AI processing failed. Please review your inputs and try again.',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Protected PDF upload & text extraction route
  app.post('/api/resume/extract', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    upload.single('resume')(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        if (uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({ error: 'PDF file exceeds the 5 MB maximum size limit.' });
          return;
        }
        if (uploadErr instanceof Error && uploadErr.message === 'INVALID_FILE_TYPE') {
          res.status(400).json({ error: 'Only valid PDF (.pdf) files are accepted.' });
          return;
        }
        res.status(400).json({ error: 'Failed to process uploaded file.' });
        return;
      }

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please select a PDF file to upload.' });
        return;
      }

      if (!isValidPdfBuffer(file.buffer)) {
        res.status(400).json({ error: 'Invalid PDF file signature. Please upload an authentic PDF document.' });
        return;
      }

      try {
        const extracted = await extractText(new Uint8Array(file.buffer), { mergePages: true });
        let text = sanitizeText(extracted.text, 30000);
        const pageCount = typeof extracted.totalPages === 'number' ? extracted.totalPages : 1;

        // Fallback to Gemini multimodal PDF transcription if PDF is image-based / scanned
        if (text.length < 60) {
          const ai = getGeminiClient();
          const base64Pdf = file.buffer.toString('base64');
          const response = await withRetry(() =>
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: {
                parts: [
                  {
                    inlineData: {
                      mimeType: 'application/pdf',
                      data: base64Pdf,
                    },
                  },
                  {
                    text: 'Extract and return all readable text from this resume PDF verbatim in clean plain text preserving section headings and bullet points. Do not add commentary.',
                  },
                ],
              },
            }),
          );
          text = sanitizeText(response.text ?? '', 30000);
        }

        if (text.length < 40) {
          res.status(422).json({
            error: 'Could not extract enough readable text from this PDF. Please verify the document is a text-readable resume.',
          });
          return;
        }

        res.json({
          text,
          pageCount,
          fileName: path.basename(file.originalname).slice(0, 120),
          fileSizeBytes: file.size,
        });
      } catch (err) {
        const mapped = mapGeminiError(err);
        res.status(mapped.status).json({ error: mapped.message });
      }
    });
  });

  // Protected AI Resume vs Job Description Analysis route
  app.post('/api/ai/analyze', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const resumeText = sanitizeText(req.body?.resumeText, 30000);
    const jobDescription = sanitizeText(req.body?.jobDescription, 15000);
    const jobTitleHint = sanitizeText(req.body?.jobTitle, 120);
    const companyHint = sanitizeText(req.body?.companyName, 120);

    if (resumeText.length < 50) {
      res.status(400).json({ error: 'Resume text must be at least 50 characters.' });
      return;
    }
    if (jobDescription.length < 50) {
      res.status(400).json({ error: 'Job description must be at least 50 characters.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const prompt = [
        'Evaluate the candidate resume against the target job description objectively and rigorously.',
        jobTitleHint ? `Target Job Title provided by user: ${jobTitleHint}` : 'Infer the target job title from the job description.',
        companyHint ? `Target Company provided by user: ${companyHint}` : 'Infer the company name from the job description, or use "Target Employer" if not stated.',
        '',
        '--- RESUME TEXT ---',
        resumeText,
        '',
        '--- JOB DESCRIPTION ---',
        jobDescription,
      ].join('\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a senior technical recruiter and career strategist. Analyze only the actual skills, experience, metrics, and requirements present in the provided resume and job description. Never invent experience the candidate does not have. Give an honest, well-calibrated matchScore (0-100) and scoreBreakdown (each 0-100). Provide actionable, specific resume improvements referencing real resume sections and a realistic phased learning roadmap.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                jobTitle: { type: Type.STRING, description: 'Target role title.' },
                companyName: { type: Type.STRING, description: 'Target company name or "Target Employer".' },
                matchScore: { type: Type.INTEGER, description: 'Overall fit score from 0 to 100.' },
                scoreBreakdown: {
                  type: Type.OBJECT,
                  properties: {
                    technicalSkills: { type: Type.INTEGER, description: '0-100 score for technical/hard skill alignment.' },
                    experienceRelevance: { type: Type.INTEGER, description: '0-100 score for work history and seniority relevance.' },
                    educationAndDomain: { type: Type.INTEGER, description: '0-100 score for domain context and qualifications.' },
                    atsKeywords: { type: Type.INTEGER, description: '0-100 score for ATS keyword coverage.' },
                  },
                  required: ['technicalSkills', 'experienceRelevance', 'educationAndDomain', 'atsKeywords'],
                },
                executiveSummary: {
                  type: Type.STRING,
                  description: '2-3 sentence concise assessment grounded in the actual resume and JD.',
                },
                matchingSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Skills explicitly verified in both the resume and job description (up to 20).',
                },
                missingSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      skill: { type: Type.STRING },
                      priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                      reason: { type: Type.STRING, description: 'Why this skill matters for the job description.' },
                    },
                    required: ['skill', 'priority', 'reason'],
                  },
                  description: 'Missing or under-evidenced skills required by the job description (up to 15).',
                },
                experienceAnalysis: {
                  type: Type.OBJECT,
                  properties: {
                    yearsDetected: { type: Type.STRING, description: 'Estimated relevant experience found in resume.' },
                    seniorityAlignment: { type: Type.STRING, description: 'How candidate seniority compares to the role.' },
                    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                    gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['yearsDetected', 'seniorityAlignment', 'strengths', 'gaps'],
                },
                resumeImprovements: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      section: { type: Type.STRING, description: 'Resume section to revise (e.g., Summary, Experience, Skills).' },
                      issue: { type: Type.STRING },
                      suggestion: { type: Type.STRING, description: 'Specific rewrite or addition advice.' },
                      impact: { type: Type.STRING, enum: ['high', 'medium'] },
                    },
                    required: ['section', 'issue', 'suggestion', 'impact'],
                  },
                  description: 'Specific improvements tailored to this resume and job description (up to 8).',
                },
                learningRoadmap: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      phase: { type: Type.STRING, description: 'Phase label, e.g., "Week 1-2: Core Foundations".' },
                      duration: { type: Type.STRING },
                      focusSkill: { type: Type.STRING },
                      actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
                      resourceType: { type: Type.STRING, description: 'Recommended study format such as Hands-on Project, Official Docs, or Certification.' },
                    },
                    required: ['phase', 'duration', 'focusSkill', 'actionItems', 'resourceType'],
                  },
                  description: 'Personalized multi-step learning roadmap addressing missing skills (3-6 phases).',
                },
              },
              required: [
                'jobTitle',
                'companyName',
                'matchScore',
                'scoreBreakdown',
                'executiveSummary',
                'matchingSkills',
                'missingSkills',
                'experienceAnalysis',
                'resumeImprovements',
                'learningRoadmap',
              ],
            },
          },
        }),
      );

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);

      // Clamp numeric scores safely between 0 and 100
      const clamp = (val: unknown) => Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
      parsed.matchScore = clamp(parsed.matchScore);
      if (parsed.scoreBreakdown) {
        parsed.scoreBreakdown.technicalSkills = clamp(parsed.scoreBreakdown.technicalSkills);
        parsed.scoreBreakdown.experienceRelevance = clamp(parsed.scoreBreakdown.experienceRelevance);
        parsed.scoreBreakdown.educationAndDomain = clamp(parsed.scoreBreakdown.educationAndDomain);
        parsed.scoreBreakdown.atsKeywords = clamp(parsed.scoreBreakdown.atsKeywords);
      }

      res.json(parsed);
    } catch (err) {
      console.error('Resume analysis error:', err instanceof Error ? err.message : err);
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Protected AI Cover Letter Generator route
  app.post('/api/ai/cover-letter', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const resumeText = sanitizeText(req.body?.resumeText, 30000);
    const jobDescription = sanitizeText(req.body?.jobDescription, 15000);
    const jobTitle = sanitizeText(req.body?.jobTitle, 120) || 'the target role';
    const companyName = sanitizeText(req.body?.companyName, 120) || 'your organization';
    const candidateName = sanitizeText(req.body?.candidateName, 100);
    const rawTone = sanitizeText(req.body?.tone, 30);
    const allowedTones = ['executive', 'confident', 'collaborative', 'concise'];
    const tone = allowedTones.includes(rawTone) ? rawTone : 'confident';

    if (resumeText.length < 50) {
      res.status(400).json({ error: 'Resume text must be at least 50 characters.' });
      return;
    }
    if (jobDescription.length < 50) {
      res.status(400).json({ error: 'Job description must be at least 50 characters.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const prompt = [
        `Write a tailored cover letter for ${jobTitle} at ${companyName}.`,
        candidateName ? `Candidate name: ${candidateName}` : 'Extract candidate name from resume if present; otherwise sign off cleanly.',
        `Requested tone: ${tone}.`,
        '',
        '--- RESUME TEXT ---',
        resumeText,
        '',
        '--- JOB DESCRIPTION ---',
        jobDescription,
      ].join('\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are an expert executive career writer. Write a crisp, persuasive, authentic cover letter grounded strictly in concrete achievements and skills found in the candidate resume, mapped to the priorities of the job description. Avoid generic buzzwords and clichés. Do not fabricate metrics or roles.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                subjectLine: { type: Type.STRING, description: 'Compelling email subject line for the application.' },
                coverLetter: { type: Type.STRING, description: 'Complete formatted cover letter ready to copy and send.' },
                keyHighlightsUsed: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3-5 specific achievements from the resume featured in the letter.',
                },
              },
              required: ['subjectLine', 'coverLetter', 'keyHighlightsUsed'],
            },
          },
        }),
      );

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      console.error('Cover letter generation error:', err instanceof Error ? err.message : err);
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CAREERFIT AI server listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
