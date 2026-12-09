import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { DashboardShell } from './components/DashboardShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function AppContent() {
  const { user, authReady } = useAuth();
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <Loader2 className="w-7 h-7 text-blue-700 animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600">Initializing CAREERFIT AI...</p>
      </div>
    );
  }

  if (user) {
    return <DashboardShell />;
  }

  return (
    <>
      <LandingPage onOpenAuth={(mode) => setAuthModalMode(mode)} />
      {authModalMode && (
        <AuthModal initialMode={authModalMode} onClose={() => setAuthModalMode(null)} />
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
