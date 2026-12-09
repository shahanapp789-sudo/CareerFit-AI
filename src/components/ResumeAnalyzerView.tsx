import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { analyzeResumeWithAi, extractResumePdf } from '../lib/api';
import { saveAnalysisRecord } from '../lib/firestoreService';
import { AnalysisDetailView } from './AnalysisDetailView';
import type { AnalysisRecord } from '../types/career';

interface ResumeAnalyzerViewProps {
  uid: string;
  onAnalysisSaved: (record: AnalysisRecord) => void;
  onOpenCoverLetterWithAnalysis: (record: AnalysisRecord, fullResumeText: string, fullJobDescription: string) => void;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export function ResumeAnalyzerView({
  uid,
  onAnalysisSaved,
  onOpenCoverLetterWithAnalysis,
}: ResumeAnalyzerViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [fileName, setFileName] = useState('');
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [error, setError] = useState('');
  const [latestResult, setLatestResult] = useState<AnalysisRecord | null>(null);

  const processPdfFile = async (file: File) => {
    setError('');
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Invalid file format. Please upload a valid PDF (.pdf) resume.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('PDF exceeds the 5 MB limit. Please upload a smaller file.');
      return;
    }

    setExtracting(true);
    try {
      const extracted = await extractResumePdf(file);
      setResumeText(extracted.text);
      setFileName(extracted.fileName);
      setPageCount(extracted.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract text from PDF.');
    } finally {
      setExtracting(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processPdfFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processPdfFile(file);
    }
  };

  const handleRunAnalysis = async () => {
    setError('');
    const trimmedResume = resumeText.trim();
    const trimmedJd = jobDescription.trim();

    if (trimmedResume.length < 50) {
      setError('Please upload a PDF resume or enter at least 50 characters of resume text.');
      return;
    }
    if (trimmedJd.length < 50) {
      setError('Please paste a job description of at least 50 characters to compare against.');
      return;
    }

    setAnalyzing(true);
    try {
      const aiResult = await analyzeResumeWithAi({
        resumeText: trimmedResume,
        jobDescription: trimmedJd,
        jobTitle: jobTitle.trim() || undefined,
        companyName: companyName.trim() || undefined,
      });

      const savedRecord = await saveAnalysisRecord(
        uid,
        aiResult,
        fileName || 'pasted-resume.txt',
        trimmedResume,
        trimmedJd,
      );

      setLatestResult(savedRecord);
      onAnalysisSaved(savedRecord);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resume analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClearResume = () => {
    setFileName('');
    setPageCount(null);
    setResumeText('');
    setError('');
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-slate-900">Resume &amp; Job Fit Analyzer</h2>
          <p className="text-sm text-slate-600 mt-1">
            Upload your PDF resume and paste the target job description for a structured AI diagnostic.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: PDF Upload + Extracted Text */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900">1. Upload Resume (PDF)</label>
              {fileName && (
                <button
                  type="button"
                  onClick={handleClearResume}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
                dragActive
                  ? 'border-blue-600 bg-blue-50/70'
                  : 'border-slate-300 hover:border-blue-500 bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              {extracting ? (
                <div className="flex flex-col items-center py-2">
                  <Loader2 className="w-7 h-7 text-blue-700 animate-spin mb-2" />
                  <p className="text-sm font-medium text-slate-800">Validating &amp; extracting PDF text...</p>
                </div>
              ) : fileName ? (
                <div className="flex flex-col items-center py-1">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 mb-2" />
                  <p className="text-sm font-semibold text-slate-900">{fileName}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {pageCount ? `${pageCount} page${pageCount > 1 ? 's' : ''} extracted` : 'Text extracted'} &middot; Click to replace PDF
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center py-2">
                  <FileUp className="w-7 h-7 text-blue-700 mb-2" />
                  <p className="text-sm font-semibold text-slate-800">Drop PDF resume here or click to browse</p>
                  <p className="text-xs text-slate-500 mt-1">PDF only &middot; Maximum 5 MB</p>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="resume-text-area" className="text-xs font-medium text-slate-700">
                  Extracted Resume Text (editable)
                </label>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {resumeText.length.toLocaleString()} / 30,000
                </span>
              </div>
              <textarea
                id="resume-text-area"
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value.slice(0, 30000))}
                rows={9}
                placeholder="Extracted text from your uploaded PDF will appear here. You can also paste or refine resume text directly."
                className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          {/* Right Column: Target Role & Job Description */}
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-900">2. Target Job Description</label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="target-job-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Role Title (optional)
                </label>
                <input
                  id="target-job-title"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value.slice(0, 120))}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label htmlFor="target-company" className="block text-xs font-medium text-slate-700 mb-1">
                  Company Name (optional)
                </label>
                <input
                  id="target-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value.slice(0, 120))}
                  placeholder="e.g. Stripe"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="job-desc-area" className="text-xs font-medium text-slate-700">
                  Job Description
                </label>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {jobDescription.length.toLocaleString()} / 15,000
                </span>
              </div>
              <textarea
                id="job-desc-area"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value.slice(0, 15000))}
                rows={12}
                placeholder="Paste the complete job posting responsibilities, required skills, and preferred qualifications..."
                className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Completed analyses are saved automatically to your private Firestore history.
          </p>
          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={analyzing || extracting}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Resume Fit...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Run AI Resume Analysis
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {analyzing && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4 animate-pulse">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-4 bg-slate-100 rounded w-2/3" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="h-32 bg-slate-100 rounded-lg" />
            <div className="h-32 bg-slate-100 rounded-lg" />
            <div className="h-32 bg-slate-100 rounded-lg" />
          </div>
        </div>
      )}

      {/* Result View */}
      {!analyzing && latestResult && (
        <AnalysisDetailView
          analysis={latestResult}
          onGenerateCoverLetter={() =>
            onOpenCoverLetterWithAnalysis(latestResult, resumeText, jobDescription)
          }
        />
      )}
    </div>
  );
}
