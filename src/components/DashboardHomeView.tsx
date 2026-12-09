import { ArrowRight, FileSearch, FileText } from 'lucide-react';
import { getFitTier, MatchTrendChart, SkillGapOverviewChart } from './MatchCharts';
import type { AnalysisRecord, CoverLetterRecord } from '../types/career';

interface DashboardHomeViewProps {
  analyses: AnalysisRecord[];
  coverLetters: CoverLetterRecord[];
  loading: boolean;
  onStartAnalysis: () => void;
  onOpenHistory: () => void;
  onOpenCoverLetters: () => void;
}

export function DashboardHomeView({
  analyses,
  coverLetters,
  loading,
  onStartAnalysis,
  onOpenHistory,
  onOpenCoverLetters,
}: DashboardHomeViewProps) {
  const totalAnalyses = analyses.length;
  const avgScore =
    totalAnalyses > 0
      ? Math.round(analyses.reduce((sum, item) => sum + item.matchScore, 0) / totalAnalyses)
      : 0;
  const topScore =
    totalAnalyses > 0 ? Math.max(...analyses.map((item) => item.matchScore)) : 0;

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Resume Analyses</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-2">
            {loading ? '—' : totalAnalyses}
          </p>
          <p className="text-xs text-slate-500 mt-1">Stored in private workspace</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Average Match Score</p>
          <p className="font-mono text-3xl font-bold text-blue-700 tabular-nums mt-2">
            {loading ? '—' : `${avgScore}%`}
          </p>
          <p className="text-xs text-slate-500 mt-1">Across evaluated job postings</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Best Role Fit</p>
          <p className="font-mono text-3xl font-bold text-purple-700 tabular-nums mt-2">
            {loading ? '—' : `${topScore}%`}
          </p>
          <p className="text-xs text-slate-500 mt-1">Peak resume alignment score</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Saved Cover Letters</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-2">
            {loading ? '—' : coverLetters.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Tailored application drafts</p>
        </div>
      </div>

      {/* Empty Onboarding Banner if no data */}
      {!loading && totalAnalyses === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 lg:p-10 text-center">
          <FileSearch className="w-10 h-10 text-blue-700 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
            Start Your First Resume Fit Analysis
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed">
            Upload your PDF resume and paste a target job description to unlock match score charts, missing skill diagnostics, and personalized learning roadmaps.
          </p>
          <button
            type="button"
            onClick={onStartAnalysis}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
          >
            Analyze Resume Now
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">Match Score Trajectory</h3>
                  <p className="text-xs text-slate-500">Hover any data point to inspect role details</p>
                </div>
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  View All
                </button>
              </div>
              <MatchTrendChart analyses={analyses} />
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
              <div className="mb-4">
                <h3 className="font-display text-base font-bold text-slate-900">Skill Gap Visualization</h3>
                <p className="text-xs text-slate-500">Verified matching skills vs missing requirements</p>
              </div>
              <SkillGapOverviewChart analyses={analyses} />
            </div>
          </div>

          {/* Recent Activity Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base font-bold text-slate-900">Recent Resume Analyses</h3>
                <button
                  type="button"
                  onClick={onStartAnalysis}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  New Analysis
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {analyses.slice(0, 5).map((item) => {
                  const tier = getFitTier(item.matchScore);
                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{item.jobTitle}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {item.companyName} &middot;{' '}
                          {item.createdAtIso ? new Date(item.createdAtIso).toLocaleDateString() : 'Recent'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                          {item.matchScore}%
                        </p>
                        <p className={`text-xs font-medium ${tier.colorClass}`}>{tier.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base font-bold text-slate-900">Recent Cover Letters</h3>
                <button
                  type="button"
                  onClick={onOpenCoverLetters}
                  className="text-xs font-semibold text-purple-700 hover:underline cursor-pointer"
                >
                  Open Studio
                </button>
              </div>
              {coverLetters.length === 0 ? (
                <div className="py-8 text-center">
                  <FileText className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 mb-3">No cover letters drafted yet.</p>
                  <button
                    type="button"
                    onClick={onOpenCoverLetters}
                    className="text-xs font-semibold text-purple-700 hover:underline cursor-pointer"
                  >
                    Draft First Cover Letter
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {coverLetters.slice(0, 4).map((letter) => (
                    <div key={letter.id} className="py-3">
                      <p className="text-sm font-semibold text-slate-900 truncate">{letter.jobTitle}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {letter.companyName} &middot; {letter.tone} tone
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
