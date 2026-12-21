import React from 'react';
import { motion } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';
import { AccentTheme, ActiveView } from '../types';
import {
  ArrowRight,
  Kanban,
  Table,
  Milestone,
  FileText,
  BarChart3,
  Timer,
  Sun,
  Moon
} from 'lucide-react';

const ACCENT_OPTIONS: { id: AccentTheme; label: string; swatch: string }[] = [
  { id: 'cobalt', label: 'Cobalt', swatch: '#1D4ED8' },
  { id: 'forest', label: 'Teal', swatch: '#0F766E' },
  { id: 'amber', label: 'Ochre', swatch: '#B45309' },
  { id: 'graphite', label: 'Graphite', swatch: '#1E293B' }
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const LandingPage: React.FC = () => {
  const {
    projects,
    tasks,
    docs,
    enterWorkspace,
    darkMode,
    toggleDarkMode,
    preferences,
    updatePreferences
  } = useWorkspace();
  const { user, openAuth } = useAuth();

  const modules: {
    id: string;
    title: string;
    description: string;
    meta: string;
    icon: React.ReactNode;
    view: ActiveView;
  }[] = [
    {
      id: 'board',
      title: 'Sprint board',
      description:
        'Organize work across Backlog, To do, In progress, In review, and Done with drag-and-drop columns and inline task creation.',
      meta: 'Kanban · Subtasks · Quick add',
      icon: <Kanban className="w-4 h-4" strokeWidth={1.5} />,
      view: 'board'
    },
    {
      id: 'ledger',
      title: 'Work ledger',
      description:
        'Review every task in one sortable table. Update status and priority inline, and compare logged hours against estimates.',
      meta: 'Sortable grid · Inline edits',
      icon: <Table className="w-4 h-4" strokeWidth={1.5} />,
      view: 'spreadsheet'
    },
    {
      id: 'roadmap',
      title: 'Milestone roadmap',
      description:
        'Set target dates, track acceptance criteria, and link tasks directly to releases so progress stays accurate automatically.',
      meta: 'Linked tasks · Target dates',
      icon: <Milestone className="w-4 h-4" strokeWidth={1.5} />,
      view: 'roadmap'
    },
    {
      id: 'docs',
      title: 'Specs and docs',
      description:
        'Write technical notes, architecture decisions, and runbooks in Markdown right beside the work they support.',
      meta: 'Markdown · Pinning · Search',
      icon: <FileText className="w-4 h-4" strokeWidth={1.5} />,
      view: 'docs'
    },
    {
      id: 'analytics',
      title: 'Capacity analytics',
      description:
        'See completion rates, effort burndown, priority breakdown, and workload per teammate derived live from your tasks.',
      meta: 'Burndown · Workload',
      icon: <BarChart3 className="w-4 h-4" strokeWidth={1.5} />,
      view: 'analytics'
    },
    {
      id: 'timer',
      title: 'Focus timer',
      description:
        'Run 25-minute work sessions or 5-minute breaks that log time straight onto the active task when finished.',
      meta: 'Pomodoro · Audio cues',
      icon: <Timer className="w-4 h-4" strokeWidth={1.5} />,
      view: 'board'
    }
  ];

  const shortcuts: { keys: string[]; label: string }[] = [
    { keys: ['Ctrl', 'K'], label: 'Search tasks, docs, milestones, and actions' },
    { keys: ['Enter'], label: 'Save a quick-add task inside any board lane' },
    { keys: ['Esc'], label: 'Close the active dialog, palette, or drawer' }
  ];

  const specs: { label: string; value: string }[] = [
    { label: 'Storage', value: 'Browser localStorage' },
    { label: 'Account isolation', value: 'Salted PBKDF2 SHA-256' },
    { label: 'Backup format', value: 'JSON export and import' },
    { label: 'External servers', value: 'None required' }
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
      {/* Navigation */}
      <header className="sticky top-0 z-40 h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="max-w-[1280px] h-full mx-auto px-6 sm:px-8 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-[16px] font-semibold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="1.5"
                y="1.5"
                width="17"
                height="17"
                rx="4"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M6.5 13.5V6.5L13.5 13.5V6.5"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Nexus Studio</span>
          </a>

          <nav
            aria-label="Landing Navigation"
            className="hidden md:flex items-center gap-8 text-[14px] text-[var(--ink-secondary)]"
          >
            <a
              href="#modules"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
            >
              Modules
            </a>
            <a
              href="#preferences"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
            >
              Appearance
            </a>
            <a
              href="#architecture"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
            >
              Architecture
            </a>
            <a
              href="#shortcuts"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
            >
              Shortcuts
            </a>
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            {!user && (
              <button
                onClick={() => openAuth('login', 'board')}
                className="hidden sm:inline-block text-[14px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
              >
                Sign in
              </button>
            )}
            <button
              onClick={() => (user ? enterWorkspace('board') : openAuth('signup', 'board'))}
              className="h-9 px-4 text-[13px] font-medium rounded-lg bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:opacity-90 transition-opacity whitespace-nowrap active:scale-[0.98]"
            >
              {user ? 'Open workspace' : 'Get started'}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero with edge-to-edge architectural scene */}
        <section className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          {/* Background architectural image */}
          <div className="absolute inset-0 pointer-events-none select-none">
            <img
              src="/hero-studio.jpg"
              alt=""
              aria-hidden="true"
              className={`w-full h-full object-cover object-right transition-opacity duration-300 ${
                darkMode ? 'opacity-20 invert-[0.92] hue-rotate-180' : 'opacity-90'
              }`}
            />
            <div
              className="absolute inset-0"
              style={{
                background: darkMode
                  ? 'linear-gradient(90deg, var(--bg-canvas) 0%, var(--bg-canvas) 44%, rgba(11,13,20,0.45) 100%)'
                  : 'linear-gradient(90deg, var(--bg-canvas) 0%, var(--bg-canvas) 40%, rgba(245,247,250,0.18) 100%)'
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-28"
              style={{
                background: 'linear-gradient(to top, var(--bg-canvas) 0%, transparent 100%)'
              }}
            />
          </div>

          <div className="relative max-w-[1280px] mx-auto px-6 sm:px-8 pt-20 pb-20 sm:pt-28 sm:pb-24 lg:pt-32 lg:pb-28">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: EASE_OUT }}
              className="max-w-2xl"
            >
              <p className="text-[13px] font-medium text-[var(--ink-muted)] mb-5">
                Local-first project workspace
              </p>

              <h1
                className="text-[clamp(2.25rem,4.6vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]"
                style={{ textWrap: 'balance' }}
              >
                Plan sprints, track work, and write specs in one place
              </h1>

              <p className="mt-6 text-[17px] sm:text-[18px] leading-[1.6] text-[var(--ink-secondary)] max-w-[50ch]">
                A simple workspace built for software teams. Keep tasks, roadmaps, docs, and focus
                sessions together right in your browser with no external setup.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => enterWorkspace('board')}
                  className="h-12 px-6 inline-flex items-center gap-2 text-[14px] font-medium rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] transition-colors whitespace-nowrap active:scale-[0.98]"
                >
                  <span>{user ? 'Open workspace' : 'Get started'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>

                <button
                  onClick={() => enterWorkspace('roadmap')}
                  className="h-12 px-5 inline-flex items-center text-[14px] font-medium rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap"
                >
                  Explore roadmap
                </button>
              </div>
            </motion.div>

            {/* Quiet workspace inventory strip */}
            <div className="mt-16 pt-8 border-t border-[var(--border-hairline)] grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="text-[28px] font-medium leading-none font-mono tabular-nums text-[var(--ink-primary)]">
                  {projects.length}
                </div>
                <div className="mt-2 text-[13px] text-[var(--ink-muted)]">Sample projects</div>
              </div>
              <div>
                <div className="text-[28px] font-medium leading-none font-mono tabular-nums text-[var(--ink-primary)]">
                  {tasks.length}
                </div>
                <div className="mt-2 text-[13px] text-[var(--ink-muted)]">Ready tasks</div>
              </div>
              <div>
                <div className="text-[28px] font-medium leading-none font-mono tabular-nums text-[var(--ink-primary)]">
                  {docs.length}
                </div>
                <div className="mt-2 text-[13px] text-[var(--ink-muted)]">Spec templates</div>
              </div>
            </div>
          </div>
        </section>

        {/* Modules section */}
        <section id="modules" className="max-w-[1280px] mx-auto px-6 sm:px-8 py-20 lg:py-24">
          <div className="max-w-xl mb-12">
            <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
              Everything connects to the same work
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
              Update a task once on the board and it reflects immediately in the ledger, milestone
              roadmap, and capacity analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--border-hairline)] rounded-xl overflow-hidden bg-[var(--bg-surface)]">
            {modules.map((mod) => (
              <button
                key={mod.id}
                onClick={() => enterWorkspace(mod.view)}
                className="group text-left p-6 sm:p-8 border-r border-b border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)]/70 transition-colors flex flex-col justify-between gap-8"
              >
                <div>
                  <div className="w-9 h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--ink-secondary)] mb-5">
                    {mod.icon}
                  </div>
                  <h3 className="text-[16px] font-medium text-[var(--ink-primary)]">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                    {mod.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-4 border-t border-[var(--border-hairline)] text-[12px]">
                  <span className="font-mono text-[var(--ink-muted)] truncate">{mod.meta}</span>
                  <ArrowRight
                    className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)] group-hover:translate-x-0.5 transition-[transform,color] shrink-0"
                    strokeWidth={1.5}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Appearance / Workspace customization */}
        <section
          id="preferences"
          className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          <div className="max-w-[1280px] mx-auto px-6 sm:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-[clamp(1.6rem,2.6vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
                Set the workspace to fit your eyes
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-secondary)] max-w-[44ch]">
                Choose a theme, accent color, and row density here. Your choices stay saved across
                every view.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <div className="text-[13px] font-medium text-[var(--ink-secondary)] mb-3">
                  Accent color
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ACCENT_OPTIONS.map((opt) => {
                    const active = preferences.accentTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => updatePreferences({ accentTheme: opt.id })}
                        className={`h-10 px-3 flex items-center gap-2.5 rounded-lg border text-[13px] font-medium transition-colors text-left ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: opt.swatch }}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="text-[13px] font-medium text-[var(--ink-secondary)] mb-3">
                    Surface
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                    <button
                      onClick={() => darkMode && toggleDarkMode()}
                      className={`h-8 inline-flex items-center justify-center gap-1.5 rounded-md text-[13px] font-medium transition-colors ${
                        !darkMode
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Light</span>
                    </button>
                    <button
                      onClick={() => !darkMode && toggleDarkMode()}
                      className={`h-8 inline-flex items-center justify-center gap-1.5 rounded-md text-[13px] font-medium transition-colors ${
                        darkMode
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.2)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Dark</span>
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-[13px] font-medium text-[var(--ink-secondary)] mb-3">
                    Density
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                    {(['comfortable', 'compact'] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => updatePreferences({ density: d })}
                        className={`h-8 rounded-md text-[13px] font-medium capitalize transition-colors ${
                          preferences.density === d
                            ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture & Keyboard Shortcuts */}
        <section
          id="architecture"
          className="max-w-[1280px] mx-auto px-6 sm:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16"
        >
          <div className="lg:col-span-6">
            <h2 className="text-[clamp(1.6rem,2.6vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
              Private by default
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-secondary)] max-w-[50ch]">
              Your projects stay on your device. There are no background trackers, no mandatory
              cloud sign-ups, and you can export or import your entire workspace as JSON anytime.
            </p>
            <dl className="mt-8 border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
              {specs.map((item) => (
                <div key={item.label} className="py-4 flex items-center justify-between gap-4">
                  <dt className="text-[14px] text-[var(--ink-secondary)]">{item.label}</dt>
                  <dd className="text-[13px] font-mono text-[var(--ink-primary)] text-right">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div id="shortcuts" className="lg:col-span-6">
            <h2 className="text-[clamp(1.6rem,2.6vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
              Keyboard shortcuts
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-secondary)] max-w-[50ch]">
              Move across views, find records, and manage dialogs without lifting your hands from
              the keyboard.
            </p>
            <div className="mt-8 border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
              {shortcuts.map((s) => (
                <div key={s.label} className="py-4 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-[var(--ink-secondary)]">{s.label}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {s.keys.map((k) => (
                      <kbd
                        key={k}
                        className="px-2 py-1 text-[11px] font-mono text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-md"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="max-w-[1280px] mx-auto px-6 sm:px-8 py-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                Start with the sample workspace
              </h2>
              <p className="mt-1.5 text-[15px] text-[var(--ink-secondary)]">
                Create a local account in seconds or sign in to continue where you left off.
              </p>
            </div>
            <button
              onClick={() => (user ? enterWorkspace('board') : openAuth('signup', 'board'))}
              className="h-12 px-6 inline-flex items-center justify-center gap-2 text-[14px] font-medium rounded-lg bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 active:scale-[0.98]"
            >
              <span>{user ? 'Open workspace' : 'Create local account'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--ink-muted)]">
          <span className="font-medium text-[var(--ink-primary)]">Nexus Studio</span>
          <div className="flex flex-wrap items-center gap-6">
            <button
              onClick={() => enterWorkspace('board')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Board
            </button>
            <button
              onClick={() => enterWorkspace('spreadsheet')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Ledger
            </button>
            <button
              onClick={() => enterWorkspace('roadmap')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Roadmap
            </button>
            <button
              onClick={() => enterWorkspace('docs')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Docs
            </button>
            <button
              onClick={() => enterWorkspace('analytics')}
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Analytics
            </button>
          </div>
          <span>Local-first engineering workspace</span>
        </div>
      </footer>
    </div>
  );
};
