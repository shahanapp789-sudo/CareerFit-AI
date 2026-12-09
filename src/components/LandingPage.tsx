import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileText,
  Lock,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

interface LandingPageProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export function LandingPage({ onOpenAuth }: LandingPageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [editorialImgError, setEditorialImgError] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CAREERFIT AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#capabilities"
              className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#intelligence"
              className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Intelligence
            </a>
            <a
              href="#security"
              className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Security
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-700 mb-3">
                Resume Intelligence &middot; Skill Gap Analysis &middot; Cover Letter Studio
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight text-slate-900 leading-[1.1] text-balance mb-5">
                Measure how closely your resume fits every role before you apply.
              </h1>
              <p className="text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Upload your PDF resume, paste a target job description, and receive a structured match score, verified skill gap breakdown, phased learning roadmap, and tailored cover letter in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Resume Analysis
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white border border-slate-300 text-slate-800 text-sm font-semibold hover:border-purple-400 hover:text-purple-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In to Workspace
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_career_workspace_1796812654720.jpg"
                    alt="Executive workspace displaying career fit analytics charts"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col items-center justify-center p-8 text-center">
                    <TrendingUp className="w-10 h-10 text-blue-700 mb-3" />
                    <p className="font-display font-semibold text-slate-800">CAREERFIT AI Analytics Workspace</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column Capability Strip below Hero Split */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-white p-6">
              <p className="text-xs font-medium text-slate-500 mb-1">01. Ingestion</p>
              <p className="font-display text-base font-semibold text-slate-900">PDF Resume Extraction</p>
              <p className="text-sm text-slate-600 mt-1.5">
                Server-validated PDF parsing up to 5 MB with automatic text recovery.
              </p>
            </div>
            <div className="bg-white p-6">
              <p className="text-xs font-medium text-slate-500 mb-1">02. Evaluation</p>
              <p className="font-display text-base font-semibold text-slate-900">Four-Axis Match Scoring</p>
              <p className="text-sm text-slate-600 mt-1.5">
                Technical skills, experience relevance, domain context, and ATS keywords.
              </p>
            </div>
            <div className="bg-white p-6">
              <p className="text-xs font-medium text-slate-500 mb-1">03. Progression</p>
              <p className="font-display text-base font-semibold text-slate-900">Phased Learning Roadmap</p>
              <p className="text-sm text-slate-600 mt-1.5">
                Prioritized study plan targeting missing requirements from the job post.
              </p>
            </div>
            <div className="bg-white p-6">
              <p className="text-xs font-medium text-slate-500 mb-1">04. Outreach</p>
              <p className="font-display text-base font-semibold text-slate-900">Tailored Cover Letters</p>
              <p className="text-sm text-slate-600 mt-1.5">
                Role-specific letters built from your verified achievements in four tones.
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Section */}
        <section id="capabilities" className="bg-white border-y border-slate-200 py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-medium text-purple-700 mb-2">Core Capabilities</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Structured career diagnostics instead of generic templates.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-700 text-white flex items-center justify-center">
                      <FileSearch className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      01. Resume-to-Role Diagnostic Matrix
                    </h3>
                  </div>
                  <p className="text-slate-600 leading-relaxed max-w-2xl mb-6">
                    Every evaluation compares your extracted resume content line-by-line against the target job description. You receive an honest overall fit percentage alongside separate sub-scores for technical capability, seniority alignment, domain depth, and keyword coverage.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200">
                  <div>
                    <p className="font-mono text-sm font-semibold text-blue-700 tabular-nums">Matching Skills</p>
                    <p className="text-xs text-slate-600 mt-1">Verified directly from your resume history</p>
                  </div>
                  <div>
                    <p className="font-mono text-sm font-semibold text-purple-700 tabular-nums">Missing Skills</p>
                    <p className="text-xs text-slate-600 mt-1">Ranked by high, medium, and low priority</p>
                  </div>
                  <div>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">Rewrite Guidance</p>
                    <p className="text-xs text-slate-600 mt-1">Section-by-section bullet improvements</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-200">
                  {!editorialImgError ? (
                    <img
                      src="/src/assets/images/career_strategy_editorial_1796812655597.jpg"
                      alt="Printed resume sheets and planning notebook"
                      referrerPolicy="no-referrer"
                      onError={() => setEditorialImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
                      <FileText className="w-10 h-10 text-purple-700" />
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                      02. AI Cover Letter Studio
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Generate concise, executive, confident, or collaborative cover letters anchored in your real achievements and ready to copy or archive.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow & Intelligence Section */}
        <section id="workflow" className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div id="intelligence" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-blue-700 mb-2">Workflow</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 text-balance mb-4">
                Three focused steps from PDF upload to tailored application.
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                Every analysis and cover letter is automatically saved to your personal cloud workspace so you can track fit improvements across multiple applications.
              </p>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors cursor-pointer"
              >
                Open Your Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
              <div className="p-6 flex gap-4">
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0 mt-0.5">01</span>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Upload PDF Resume &amp; Verify Extracted Text
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Your PDF is checked for file type, signature, and size limits on the backend before clean text is extracted for your review.
                  </p>
                </div>
              </div>
              <div className="p-6 flex gap-4">
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0 mt-0.5">02</span>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Inspect Match Scores, Skill Gaps &amp; Learning Roadmap
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Review matching skills, prioritized gaps, experience alignment, concrete bullet-point suggestions, and a multi-phase upskilling plan.
                  </p>
                </div>
              </div>
              <div className="p-6 flex gap-4">
                <span className="font-mono text-sm font-semibold text-purple-700 tabular-nums shrink-0 mt-0.5">03</span>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Generate Cover Letters &amp; Track History
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Draft a custom cover letter in one click, copy it to your clipboard, and compare historical match trends on your dashboard.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section id="security" className="bg-white border-t border-slate-200 py-14">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex items-start gap-3.5">
                <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">Private User Isolation</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Firestore security rules strictly isolate all saved analyses and cover letters to your verified account ID.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Lock className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">Server-Side AI Processing</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    AI inference runs exclusively on authenticated backend routes with API credentials stored securely on the server.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">Validated PDF Uploads</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Uploads are verified by extension, MIME type, PDF header signature, and a 5 MB limit without storing files on disk.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-display text-sm font-bold text-white tracking-tight">CAREERFIT AI</span>
          <div className="flex items-center gap-6 text-xs text-slate-400">
            <a href="#capabilities" className="hover:text-white transition-colors">Capabilities</a>
            <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
            <a href="#security" className="hover:text-white transition-colors">Security</a>
          </div>
          <p className="text-xs text-slate-400">&copy; {new Date().getFullYear()} CAREERFIT AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
