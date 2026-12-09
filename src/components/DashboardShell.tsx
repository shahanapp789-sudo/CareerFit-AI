import { useCallback, useEffect, useState } from 'react';
import {
  FileSearch,
  FileText,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  MailCheck,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchUserAnalyses, fetchUserCoverLetters } from '../lib/firestoreService';
import { CoverLetterView } from './CoverLetterView';
import { DashboardHomeView } from './DashboardHomeView';
import { HistoryView } from './HistoryView';
import { ResumeAnalyzerView } from './ResumeAnalyzerView';
import type { AnalysisRecord, CoverLetterRecord } from '../types/career';

type TabId = 'overview' | 'analyzer' | 'cover-letters' | 'history';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analyzer', label: 'Resume Analyzer', icon: FileSearch },
  { id: 'cover-letters', label: 'Cover Letters', icon: FileText },
  { id: 'history', label: 'Analysis History', icon: History },
];

export function DashboardShell() {
  const { user, logout, resendVerification, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [coverLetters, setCoverLetters] = useState<CoverLetterRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');

  const [coverLetterPrefill, setCoverLetterPrefill] = useState<{
    analysisId?: string;
    jobTitle: string;
    companyName: string;
    resumeText: string;
    jobDescription: string;
  } | null>(null);

  const [verifyingCheck, setVerifyingCheck] = useState(false);
  const [verificationMsg, setVerificationMsg] = useState('');

  const loadWorkspaceData = useCallback(async () => {
    if (!user?.uid || !user.emailVerified) {
      setDataLoading(false);
      return;
    }
    setDataLoading(true);
    setDataError('');
    try {
      const [fetchedAnalyses, fetchedLetters] = await Promise.all([
        fetchUserAnalyses(user.uid),
        fetchUserCoverLetters(user.uid),
      ]);
      setAnalyses(fetchedAnalyses);
      setCoverLetters(fetchedLetters);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load workspace history.');
    } finally {
      setDataLoading(false);
    }
  }, [user?.uid, user?.emailVerified]);

  useEffect(() => {
    void loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleOpenCoverLetterFromAnalysis = (
    record: AnalysisRecord,
    fullResumeText?: string,
    fullJobDescription?: string,
  ) => {
    setCoverLetterPrefill({
      analysisId: record.id,
      jobTitle: record.jobTitle,
      companyName: record.companyName,
      resumeText: fullResumeText || record.resumeExcerpt || '',
      jobDescription: fullJobDescription || record.jobDescriptionExcerpt || '',
    });
    setActiveTab('cover-letters');
  };

  const handleCheckVerification = async () => {
    setVerifyingCheck(true);
    setVerificationMsg('');
    try {
      await refreshUser();
      setVerificationMsg('Checked account verification status.');
    } catch (err) {
      setVerificationMsg(err instanceof Error ? err.message : 'Could not refresh account.');
    } finally {
      setVerifyingCheck(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyingCheck(true);
    setVerificationMsg('');
    try {
      await resendVerification();
      setVerificationMsg('Verification email sent. Check your inbox and click the verification link.');
    } catch (err) {
      setVerificationMsg(err instanceof Error ? err.message : 'Failed to send verification email.');
    } finally {
      setVerifyingCheck(false);
    }
  };

  if (!user) return null;

  const currentTabLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Overview';
  const displayName = user.displayName || user.email?.split('@')[0] || 'Candidate';

  // Email verification gate for unverified email/password signups
  if (!user.emailVerified) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto mb-4">
            <MailCheck className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
            Verify your email to access your workspace
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            We require verified email addresses before creating private resume records for{' '}
            <span className="font-medium text-slate-900">{user.email}</span>. Check your inbox and click the confirmation link.
          </p>

          {verificationMsg && (
            <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
              {verificationMsg}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleCheckVerification}
              disabled={verifyingCheck}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {verifyingCheck ? 'Checking...' : "I've Verified My Email"}
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={verifyingCheck}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Resend Verification Email
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-20">
        <div className="px-6 py-5 border-b border-slate-200">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            CAREERFIT AI
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-3 px-1">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{displayName}</p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-white h-full flex flex-col border-r border-slate-200 z-50">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-display text-base font-bold text-slate-900">CAREERFIT AI</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 hidden sm:inline">Workspace</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-display font-bold text-slate-900 truncate">{currentTabLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeTab !== 'analyzer' && (
              <button
                type="button"
                onClick={() => setActiveTab('analyzer')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Analysis
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 lg:py-8">
          {dataError && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between gap-4">
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => void loadWorkspaceData()}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {dataLoading && analyses.length === 0 && activeTab === 'overview' ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-500">
              <Loader2 className="w-7 h-7 animate-spin text-blue-700 mb-3" />
              <p className="text-sm">Loading your career workspace...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <DashboardHomeView
                  analyses={analyses}
                  coverLetters={coverLetters}
                  loading={dataLoading}
                  onStartAnalysis={() => setActiveTab('analyzer')}
                  onOpenHistory={() => setActiveTab('history')}
                  onOpenCoverLetters={() => setActiveTab('cover-letters')}
                />
              )}

              {activeTab === 'analyzer' && (
                <ResumeAnalyzerView
                  uid={user.uid}
                  onAnalysisSaved={(record) => setAnalyses((prev) => [record, ...prev])}
                  onOpenCoverLetterWithAnalysis={handleOpenCoverLetterFromAnalysis}
                />
              )}

              {activeTab === 'cover-letters' && (
                <CoverLetterView
                  uid={user.uid}
                  defaultCandidateName={displayName}
                  analyses={analyses}
                  coverLetters={coverLetters}
                  prefillData={coverLetterPrefill}
                  onCoverLetterSaved={(record) => setCoverLetters((prev) => [record, ...prev])}
                  onCoverLetterDeleted={(id) =>
                    setCoverLetters((prev) => prev.filter((item) => item.id !== id))
                  }
                />
              )}

              {activeTab === 'history' && (
                <HistoryView
                  analyses={analyses}
                  loading={dataLoading}
                  onAnalysisDeleted={(id) =>
                    setAnalyses((prev) => prev.filter((item) => item.id !== id))
                  }
                  onGoToAnalyzer={() => setActiveTab('analyzer')}
                  onGenerateCoverLetter={(record) => handleOpenCoverLetterFromAnalysis(record)}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
