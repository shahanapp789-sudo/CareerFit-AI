import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { generateCoverLetterWithAi } from '../lib/api';
import { deleteCoverLetterRecord, saveCoverLetterRecord } from '../lib/firestoreService';
import type { AnalysisRecord, CoverLetterRecord, CoverLetterTone } from '../types/career';

interface CoverLetterViewProps {
  uid: string;
  defaultCandidateName?: string;
  analyses: AnalysisRecord[];
  coverLetters: CoverLetterRecord[];
  prefillData?: {
    analysisId?: string;
    jobTitle: string;
    companyName: string;
    resumeText: string;
    jobDescription: string;
  } | null;
  onCoverLetterSaved: (record: CoverLetterRecord) => void;
  onCoverLetterDeleted: (id: string) => void;
}

const TONES: { value: CoverLetterTone; label: string }[] = [
  { value: 'confident', label: 'Confident' },
  { value: 'executive', label: 'Executive' },
  { value: 'collaborative', label: 'Collaborative' },
  { value: 'concise', label: 'Concise' },
];

export function CoverLetterView({
  uid,
  defaultCandidateName,
  analyses,
  coverLetters,
  prefillData,
  onCoverLetterSaved,
  onCoverLetterDeleted,
}: CoverLetterViewProps) {
  const [selectedAnalysisId, setSelectedAnalysisId] = useState(prefillData?.analysisId || '');
  const [candidateName, setCandidateName] = useState(defaultCandidateName || '');
  const [jobTitle, setJobTitle] = useState(prefillData?.jobTitle || '');
  const [companyName, setCompanyName] = useState(prefillData?.companyName || '');
  const [resumeText, setResumeText] = useState(prefillData?.resumeText || '');
  const [jobDescription, setJobDescription] = useState(prefillData?.jobDescription || '');
  const [tone, setTone] = useState<CoverLetterTone>('confident');

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [activeLetter, setActiveLetter] = useState<CoverLetterRecord | null>(
    coverLetters[0] || null,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (prefillData) {
      setSelectedAnalysisId(prefillData.analysisId || '');
      setJobTitle(prefillData.jobTitle);
      setCompanyName(prefillData.companyName);
      setResumeText(prefillData.resumeText);
      setJobDescription(prefillData.jobDescription);
    }
  }, [prefillData]);

  const handleLoadFromAnalysis = (analysisId: string) => {
    setSelectedAnalysisId(analysisId);
    const match = analyses.find((a) => a.id === analysisId);
    if (match) {
      setJobTitle(match.jobTitle);
      setCompanyName(match.companyName);
      if (match.resumeExcerpt) setResumeText(match.resumeExcerpt);
      if (match.jobDescriptionExcerpt) setJobDescription(match.jobDescriptionExcerpt);
    }
  };

  const handleGenerate = async () => {
    setError('');
    if (resumeText.trim().length < 50) {
      setError('Please provide at least 50 characters of resume text (or load from a previous analysis).');
      return;
    }
    if (jobDescription.trim().length < 50) {
      setError('Please provide at least 50 characters of job description text.');
      return;
    }

    setGenerating(true);
    try {
      const result = await generateCoverLetterWithAi({
        resumeText: resumeText.trim(),
        jobDescription: jobDescription.trim(),
        jobTitle: jobTitle.trim() || undefined,
        companyName: companyName.trim() || undefined,
        candidateName: candidateName.trim() || undefined,
        tone,
      });

      const saved = await saveCoverLetterRecord(uid, result, {
        analysisId: selectedAnalysisId || undefined,
        jobTitle: jobTitle.trim() || 'Target Role',
        companyName: companyName.trim() || 'Target Employer',
        tone,
      });

      setActiveLetter(saved);
      onCoverLetterSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate cover letter.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setError('Clipboard access was denied. Please select and copy the text manually.');
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteCoverLetterRecord(id);
      onCoverLetterDeleted(id);
      if (activeLetter?.id === id) {
        setActiveLetter(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete cover letter.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Generator Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">AI Cover Letter Studio</h2>
            <p className="text-sm text-slate-600 mt-1">
              Craft tailored cover letters anchored in your verified resume achievements.
            </p>
          </div>

          {analyses.length > 0 && (
            <div className="sm:w-72">
              <label htmlFor="load-analysis-select" className="sr-only">
                Pre-fill from saved analysis
              </label>
              <select
                id="load-analysis-select"
                value={selectedAnalysisId}
                onChange={(e) => handleLoadFromAnalysis(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="">Load context from saved analysis...</option>
                {analyses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.jobTitle} — {a.companyName} ({a.matchScore}%)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div>
            <label htmlFor="cl-name" className="block text-xs font-medium text-slate-700 mb-1">
              Your Name
            </label>
            <input
              id="cl-name"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value.slice(0, 100))}
              placeholder="Alex Morgan"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="cl-role" className="block text-xs font-medium text-slate-700 mb-1">
              Target Role
            </label>
            <input
              id="cl-role"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value.slice(0, 160))}
              placeholder="Product Manager"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="cl-company" className="block text-xs font-medium text-slate-700 mb-1">
              Target Company
            </label>
            <input
              id="cl-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value.slice(0, 160))}
              placeholder="Acme Corp"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
          <div>
            <label htmlFor="cl-resume" className="block text-xs font-medium text-slate-700 mb-1">
              Resume Summary / Text
            </label>
            <textarea
              id="cl-resume"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value.slice(0, 30000))}
              rows={6}
              placeholder="Paste your resume text or load from an analysis above..."
              className="w-full rounded-lg border border-slate-300 p-3 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="cl-jd" className="block text-xs font-medium text-slate-700 mb-1">
              Target Job Description
            </label>
            <textarea
              id="cl-jd"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value.slice(0, 15000))}
              rows={6}
              placeholder="Paste the job description..."
              className="w-full rounded-lg border border-slate-300 p-3 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-slate-600 mr-1">Tone:</span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {TONES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTone(t.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tone === t.value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Drafting Letter...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Cover Letter
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Active Letter Viewer + Saved Letters List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
            Saved Cover Letters ({coverLetters.length})
          </h3>
          {coverLetters.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Generated cover letters will be saved here for easy copying.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {coverLetters.map((item) => {
                const isSelected = activeLetter?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`py-3 flex items-start justify-between gap-2 ${
                      isSelected ? 'bg-blue-50/50 -mx-2 px-2 rounded-lg' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveLetter(item)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-slate-900 truncate">{item.jobTitle}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {item.companyName} &middot; {item.tone}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      aria-label={`Delete cover letter for ${item.jobTitle}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 transition-colors shrink-0 cursor-pointer"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          {activeLetter ? (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 mb-5">
                <div>
                  <p className="text-xs text-slate-500">
                    {activeLetter.companyName} &middot; {activeLetter.tone} tone
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {activeLetter.subjectLine}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(activeLetter.coverLetter, activeLetter.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === activeLetter.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied to Clipboard
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Cover Letter
                    </>
                  )}
                </button>
              </div>

              <div className="whitespace-pre-wrap text-sm text-slate-800 leading-relaxed font-sans">
                {activeLetter.coverLetter}
              </div>

              {activeLetter.keyHighlightsUsed?.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-200">
                  <p className="text-xs font-semibold text-slate-700 mb-2">Resume Highlights Referenced</p>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {activeLetter.keyHighlightsUsed.map((h, i) => (
                      <li key={i}>&bull; {h}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center">
              <FileText className="w-9 h-9 text-slate-300 mx-auto mb-3" />
              <p className="font-display text-base font-semibold text-slate-800">No Cover Letter Selected</p>
              <p className="text-xs text-slate-500 mt-1">
                Generate a new cover letter above or pick a saved draft from the left list.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
