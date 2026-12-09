import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  FileSearch,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react';
import { deleteAnalysisRecord } from '../lib/firestoreService';
import { AnalysisDetailView } from './AnalysisDetailView';
import { getFitTier } from './MatchCharts';
import type { AnalysisRecord } from '../types/career';

interface HistoryViewProps {
  analyses: AnalysisRecord[];
  loading: boolean;
  onAnalysisDeleted: (id: string) => void;
  onGoToAnalyzer: () => void;
  onGenerateCoverLetter: (record: AnalysisRecord) => void;
}

type ScoreFilter = 'all' | 'strong' | 'moderate' | 'needs_work';

export function HistoryView({
  analyses,
  loading,
  onAnalysisDeleted,
  onGoToAnalyzer,
  onGenerateCoverLetter,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<ScoreFilter>('all');
  const [selectedRecord, setSelectedRecord] = useState<AnalysisRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return analyses.filter((item) => {
      const matchesQuery =
        !q ||
        item.jobTitle.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q) ||
        item.resumeFileName.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (filter === 'strong') return item.matchScore >= 80;
      if (filter === 'moderate') return item.matchScore >= 60 && item.matchScore < 80;
      if (filter === 'needs_work') return item.matchScore < 60;
      return true;
    });
  }, [analyses, searchQuery, filter]);

  const handleConfirmDelete = async (id: string) => {
    setError('');
    setDeletingId(id);
    try {
      await deleteAnalysisRecord(id);
      onAnalysisDeleted(id);
      if (selectedRecord?.id === id) {
        setSelectedRecord(null);
      }
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete analysis record.');
    } finally {
      setDeletingId(null);
    }
  };

  if (selectedRecord) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSelectedRecord(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Analysis History
          </button>
        </div>

        <AnalysisDetailView
          analysis={selectedRecord}
          onGenerateCoverLetter={() => onGenerateCoverLetter(selectedRecord)}
        />
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Analysis History</h2>
          <p className="text-sm text-slate-600 mt-1">
            Review past resume comparisons, inspect roadmaps, or remove outdated entries.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search role, company, or PDF..."
              className="pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: 'all', label: 'All' },
              { id: 'strong', label: '80%+' },
              { id: 'moderate', label: '60–79%' },
              { id: 'needs_work', label: '<60%' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as ScoreFilter)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-12 bg-slate-100 rounded-lg" />
          <div className="h-12 bg-slate-100 rounded-lg" />
          <div className="h-12 bg-slate-100 rounded-lg" />
        </div>
      ) : analyses.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-slate-200 rounded-xl">
          <FileSearch className="w-9 h-9 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">No Saved Analyses Yet</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            Run your first resume comparison to begin building your career fit history.
          </p>
          <button
            type="button"
            onClick={onGoToAnalyzer}
            className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
          >
            Analyze First Resume
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          No analyses match your current search or score filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">Target Role</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Resume File</th>
                <th className="py-3 px-4 text-right">Match Score</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item) => {
                const tier = getFitTier(item.matchScore);
                const isConfirming = confirmDeleteId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">{item.jobTitle}</td>
                    <td className="py-3.5 px-4 text-slate-600">{item.companyName}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 max-w-[180px] truncate">
                      {item.resumeFileName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {item.matchScore}%
                    </td>
                    <td className={`py-3.5 px-4 text-xs font-semibold ${tier.colorClass}`}>
                      {tier.label}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {item.createdAtIso ? new Date(item.createdAtIso).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(item.id)}
                            disabled={deletingId === item.id}
                            className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                          >
                            {deletingId === item.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              'Confirm'
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Delete analysis for ${item.jobTitle}`}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
