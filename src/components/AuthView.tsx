import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const AuthView: React.FC = () => {
  const {
    authTab,
    setAuthTab,
    login,
    register,
    navigateToLanding,
    accountCount,
    pendingView
  } = useAuth();
  const { darkMode, toggleDarkMode } = useWorkspace();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setError(null);
    setPassword('');
    setConfirmPassword('');
  }, [authTab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (authTab === 'signup') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setIsSubmitting(true);
      const result = await register(name, email, password);
      setIsSubmitting(false);
      if (!result.ok) {
        setError(result.error || 'Could not create account.');
      }
    } else {
      setIsSubmitting(true);
      const result = await login(email, password);
      setIsSubmitting(false);
      if (!result.ok) {
        setError(result.error || 'Invalid email or password.');
      }
    }
  };

  const targetLabel =
    pendingView === 'spreadsheet'
      ? 'Work Ledger'
      : pendingView === 'roadmap'
        ? 'Sprint Roadmap'
        : pendingView === 'docs'
          ? 'Docs & RFCs'
          : pendingView === 'analytics'
            ? 'Analytics'
            : 'Workspace Board';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] relative flex flex-col transition-colors">
      <div className="drafting-grid absolute inset-0 opacity-40 pointer-events-none" />

      {/* Minimal Top Bar */}
      <header className="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <button
          onClick={navigateToLanding}
          className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to overview</span>
        </button>

        <button
          onClick={toggleDarkMode}
          className="p-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] border border-transparent hover:border-[var(--border-hairline)] rounded-md transition-colors"
          title={darkMode ? 'Switch to Light Paper' : 'Switch to Blueprint Dark'}
          aria-label="Toggle color theme"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Split Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-8 lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="w-full max-w-4xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm"
        >
          {/* Left Architectural Context Column */}
          <div className="lg:col-span-5 p-7 sm:p-9 bg-[var(--bg-subtle)]/55 border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <span
                className="block text-base font-bold tracking-tight text-[var(--ink-primary)]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Nexus Studio
              </span>
              <h1
                className="text-2xl sm:text-[26px] font-bold leading-[1.15] tracking-tight text-[var(--ink-primary)]"
                style={{ textWrap: 'balance' }}
              >
                Your own local workspace, separated by account.
              </h1>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                Sign in or create an account to open your{' '}
                <span className="font-medium text-[var(--ink-primary)]">{targetLabel}</span>. Each
                profile keeps its own projects, tasks, milestones, docs, and layout preferences.
              </p>
            </div>

            <div className="space-y-3 pt-5 border-t border-[var(--border-hairline)] text-xs text-[var(--ink-secondary)]">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[var(--ink-muted)]">Storage</span>
                <span className="font-mono text-[11px] text-right text-[var(--ink-primary)]">
                  Browser localStorage
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[var(--ink-muted)]">Password protection</span>
                <span className="font-mono text-[11px] text-right text-[var(--ink-primary)]">
                  PBKDF2 · Salted SHA-256
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[var(--ink-muted)]">Local accounts</span>
                <span className="font-mono tabular-nums text-[11px] text-right text-[var(--ink-primary)]">
                  {accountCount}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--ink-muted)] pt-2">
                No external database is connected. Accounts live only in this browser and are meant
                for local isolation and demos rather than multi-device production security.
              </p>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
            {/* Segmented Mode Switcher */}
            <div
              className="flex items-center gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md mb-6"
              role="tablist"
              aria-label="Authentication mode"
            >
              {(['login', 'signup'] as const).map((tab) => {
                const active = authTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAuthTab(tab)}
                    className={`relative flex-1 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                      active
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-tab-indicator"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded shadow-xs"
                      />
                    )}
                    <span className="relative z-10">
                      {tab === 'login' ? 'Sign In' : 'Create Account'}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={authTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                onSubmit={handleSubmit}
                className="space-y-4"
                noValidate
              >
                {authTab === 'signup' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      Full name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Alex Morgan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                      required
                      minLength={authTab === 'signup' ? 8 : undefined}
                      placeholder={
                        authTab === 'signup' ? 'At least 8 characters' : 'Enter your password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-3 pr-10 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {authTab === 'signup' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      Confirm password
                    </label>
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 px-3 py-2.5 rounded-md bg-[color-mix(in_srgb,var(--state-danger)_10%,transparent)] border border-[color-mix(in_srgb,var(--state-danger)_30%,transparent)] text-xs text-[var(--state-danger)]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] disabled:opacity-60 transition-all active:scale-[0.99] mt-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {authTab === 'signup' ? 'Creating workspace...' : 'Verifying...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        {authTab === 'signup' ? 'Create Account & Enter' : 'Sign In to Workspace'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.form>
            </AnimatePresence>

            <div className="pt-5 mt-5 border-t border-[var(--border-hairline)] text-center text-xs text-[var(--ink-muted)]">
              {authTab === 'login' ? (
                <span>
                  New to Nexus Studio?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthTab('signup')}
                    className="font-medium text-[var(--accent)] hover:underline underline-offset-2"
                  >
                    Create a local account
                  </button>
                </span>
              ) : (
                <span>
                  Already have an account on this browser?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthTab('login')}
                    className="font-medium text-[var(--accent)] hover:underline underline-offset-2"
                  >
                    Sign in
                  </button>
                </span>
              )}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
