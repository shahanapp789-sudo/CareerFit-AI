# CAREERFIT AI

An intelligent full-stack career assistant that analyzes PDF resumes against target job descriptions, scores role alignment across four dimensions, identifies prioritized skill gaps, generates personalized learning roadmaps, and drafts tailored cover letters.

## Features

- **Landing Page & Auth**: Responsive SaaS landing page with Google Sign-In and Email/Password authentication backed by Firebase Auth.
- **PDF Resume Extraction**: Secure server-side PDF upload validation (extension, MIME type, `%PDF-` signature check, and 5 MB size cap) with text extraction via `unpdf` and Gemini multimodal PDF fallback.
- **AI Resume Intelligence**: Structured JSON analysis powered by Gemini (`gemini-4-hydrogen`) returning:
  - Overall Match Score (`0–100%`) and 4-axis breakdown (Technical Skills, Experience Relevance, Domain & Education, ATS Keywords)
  - Matching Skills and prioritized Missing Skills
  - Experience Analysis (detected years, seniority alignment, strengths, gaps)
  - Section-specific Resume Improvement Suggestions
  - Phased Personalized Learning Roadmap
- **AI Cover Letter Studio**: Generates tailored cover letters in four tones (`confident`, `executive`, `collaborative`, `concise`) with one-click clipboard copy and saved history.
- **Analytics Dashboard & History**: Interactive match score trend chart, skill gap visualization, KPI summary, and searchable/filterable analysis history stored per user in Cloud Firestore.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express 4, Multer, `unpdf`, `@google/genai`, `firebase-admin` (ID token verification)
- **Database & Auth**: Firebase Authentication, Cloud Firestore with strict owner-isolated security rules

## Environment Variables

Configure the following variables in your server environment (see `.env.example`):

- `GEMINI_API_KEY`: Google Gemini API key (server-side only; never exposed to the browser)
- `APP_URL`: Public application URL

Firebase client configuration is stored in `firebase-applet-config.json`.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the full-stack development server (Express + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Security Highlights

- All `/api/*` AI and PDF extraction endpoints verify Firebase ID tokens via `Authorization: Bearer <token>`.
- `GEMINI_API_KEY` is accessed strictly on the Node.js server.
- Uploaded PDFs are processed in memory with strict type, signature, and 5 MB limits (never persisted to disk).
- `firestore.rules` enforces per-user document isolation (`ownerId == request.auth.uid`), schema validation, and verified-email writes.
