import {
  AlertCircle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileEdit,
  FileText,
  Sparkles,
} from 'lucide-react';
import { BreakdownBars, ScoreRing } from './MatchCharts';
import type { ResumeAnalysisResult } from '../types/career';

interface AnalysisDetailViewProps {
  analysis: ResumeAnalysisResult & {
    id?: string;
    resumeFileName?: string;
    createdAtIso?: string;
  };
  onGenerateCoverLetter?: () => void;
}

export function AnalysisDetailView({ analysis, onGenerateCoverLetter }: AnalysisDetailViewProps) {
  const priorityLabel = (priority: string) => {
    if (priority === 'high') return 'High Priority';
    if (priority === 'medium') return 'Medium Priority';
    return 'Low Priority';
  };

  const priorityTextClass = (priority: string) => {
    if (priority === 'high') return 'text-red-700';
    if (priority === 'medium') return 'text-amber-700';
    return 'text-slate-600';
  };

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              {analysis.companyName}
              {analysis.resumeFileName ? ` · ${analysis.resumeFileName}` : ''}
              {analysis.createdAtIso ? ` · ${new Date(analysis.createdAtIso).toLocaleDateString()}` : ''}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900">{analysis.jobTitle}</h2>
          </div>

          {onGenerateCoverLetter && (
            <button
              type="button"
              onClick={onGenerateCoverLetter}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Generate Cover Letter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
          <div className="lg:col-span-3 flex justify-center">
            <ScoreRing score={analysis.matchScore} size={140} />
          </div>
          <div className="lg:col-span-5">
            <h3 className="font-display text-sm font-semibold text-slate-900 mb-2">Executive Assessment</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{analysis.executiveSummary}</p>
          </div>
          <div className="lg:col-span-4">
            <BreakdownBars breakdown={analysis.scoreBreakdown} />
          </div>
        </div>
      </div>

      {/* Skills Alignment Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-display text-base font-bold text-slate-900">Matching Skills</h3>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              {analysis.matchingSkills.length} verified
            </span>
          </div>

          {analysis.matchingSkills.length === 0 ? (
            <p className="text-sm text-slate-500">No direct overlapping skills detected.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {analysis.matchingSkills.map((skill) => (
                <li key={skill} className="py-2.5 text-sm text-slate-800 flex items-center justify-between">
                  <span>{skill}</span>
                  <span className="text-xs font-medium text-emerald-700">Verified</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-purple-700" />
              <h3 className="font-display text-base font-bold text-slate-900">Missing &amp; Gap Skills</h3>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              {analysis.missingSkills.length} gaps
            </span>
          </div>

          {analysis.missingSkills.length === 0 ? (
            <p className="text-sm text-emerald-700">No critical skill gaps identified for this job description.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {analysis.missingSkills.map((item) => (
                <li key={item.skill} className="py-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-900">{item.skill}</span>
                    <span className={`text-xs font-semibold ${priorityTextClass(item.priority)}`}>
                      {priorityLabel(item.priority)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Experience & Resume Improvements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Briefcase className="w-5 h-5 text-blue-700" />
            <h3 className="font-display text-base font-bold text-slate-900">Experience Analysis</h3>
          </div>

          <div className="space-y-4 text-sm">
            <div className="pb-3 border-b border-slate-100">
              <p className="text-xs text-slate-500 mb-0.5">Detected Experience</p>
              <p className="font-medium text-slate-900">{analysis.experienceAnalysis.yearsDetected}</p>
            </div>
            <div className="pb-3 border-b border-slate-100">
              <p className="text-xs text-slate-500 mb-0.5">Seniority Alignment</p>
              <p className="text-slate-700 leading-relaxed">{analysis.experienceAnalysis.seniorityAlignment}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1.5">Key Strengths</p>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {analysis.experienceAnalysis.strengths.map((s, idx) => (
                  <li key={idx}>&bull; {s}</li>
                ))}
              </ul>
            </div>
            {analysis.experienceAnalysis.gaps.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-amber-700 mb-1.5">Experience Gaps</p>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {analysis.experienceAnalysis.gaps.map((g, idx) => (
                    <li key={idx}>&bull; {g}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileEdit className="w-5 h-5 text-purple-700" />
            <h3 className="font-display text-base font-bold text-slate-900">Resume Improvement Suggestions</h3>
          </div>

          <div className="divide-y divide-slate-100">
            {analysis.resumeImprovements.map((imp, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-blue-700">{imp.section}</span>
                  <span className="text-xs text-slate-500">
                    {imp.impact === 'high' ? 'High Impact' : 'Medium Impact'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-1">{imp.issue}</p>
                <p className="text-sm text-slate-800 leading-relaxed">{imp.suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Personalized Learning Roadmap */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <BookOpen className="w-5 h-5 text-blue-700" />
          <h3 className="font-display text-base font-bold text-slate-900">Personalized Learning Roadmap</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {analysis.learningRoadmap.map((step, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg p-5 bg-slate-50/70">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                <span className="font-mono font-semibold text-blue-700">{step.phase}</span>
                <span>{step.duration} &middot; {step.resourceType}</span>
              </div>
              <h4 className="font-display text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                {step.focusSkill}
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                {step.actionItems.map((action, aIdx) => (
                  <li key={aIdx}>&bull; {action}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
