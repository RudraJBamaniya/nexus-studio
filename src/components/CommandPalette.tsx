import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Kanban,
  Table,
  Milestone as MilestoneIcon,
  FileText,
  BarChart3,
  Plus,
  Timer,
  Moon,
  Sun,
  Download,
  ArrowRight,
  Users,
  PanelLeft,
  SlidersHorizontal,
  Home,
  LogOut
} from 'lucide-react';
import { ActiveView, Task } from '../types';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    setActiveView,
    tasks,
    docs,
    milestones,
    setEditingTask,
    setTaskModalOpen,
    setFocusTimerOpen,
    toggleDarkMode,
    darkMode,
    exportWorkspaceJSON,
    setTeamModalOpen,
    setPreferencesOpen,
    goToLanding,
    toggleSidebarCollapsed,
    isSidebarCollapsed
  } = useWorkspace();
  const { user, logout } = useAuth();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isCommandPaletteOpen]);

  const views: { id: ActiveView; label: string; icon: React.ReactNode }[] = [
    { id: 'board', label: 'Go to Kanban Board', icon: <Kanban className="w-4 h-4" /> },
    { id: 'spreadsheet', label: 'Go to Work Ledger', icon: <Table className="w-4 h-4" /> },
    { id: 'roadmap', label: 'Go to Sprint Roadmap', icon: <MilestoneIcon className="w-4 h-4" /> },
    { id: 'docs', label: 'Go to Documentation & RFCs', icon: <FileText className="w-4 h-4" /> },
    { id: 'analytics', label: 'Go to Workload Analytics', icon: <BarChart3 className="w-4 h-4" /> }
  ];

  const q = query.trim().toLowerCase();

  const filteredViews = views.filter((v) => v.label.toLowerCase().includes(q));

  const matchedTasks = q
    ? tasks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q) ||
            (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
        )
        .slice(0, 5)
    : [];

  const matchedDocs = q
    ? docs
        .filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            (d.tags || []).some((tag) => tag.toLowerCase().includes(q))
        )
        .slice(0, 3)
    : [];

  const matchedMilestones = q
    ? milestones.filter((m) => m.title.toLowerCase().includes(q)).slice(0, 3)
    : [];

  const actions = [
    {
      label: 'Create New Task',
      icon: <Plus className="w-4 h-4" />,
      run: () => {
        setEditingTask(null);
        setTaskModalOpen(true);
      }
    },
    {
      label: 'Open Focus Timer',
      icon: <Timer className="w-4 h-4" />,
      run: () => setFocusTimerOpen(true)
    },
    {
      label: darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme',
      icon: darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
      run: () => toggleDarkMode()
    },
    {
      label: 'Manage Team Roster',
      icon: <Users className="w-4 h-4" />,
      run: () => setTeamModalOpen(true)
    },
    {
      label: isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar',
      icon: <PanelLeft className="w-4 h-4" />,
      run: () => toggleSidebarCollapsed()
    },
    {
      label: 'Open Workspace Preferences',
      icon: <SlidersHorizontal className="w-4 h-4" />,
      run: () => setPreferencesOpen(true)
    },
    {
      label: 'Back to Overview Page',
      icon: <Home className="w-4 h-4" />,
      run: () => goToLanding()
    },
    {
      label: 'Export Workspace JSON',
      icon: <Download className="w-4 h-4" />,
      run: () => exportWorkspaceJSON()
    },
    ...(user
      ? [
          {
            label: `Sign Out (${user.email})`,
            icon: <LogOut className="w-4 h-4" />,
            run: () => logout()
          }
        ]
      : [])
  ].filter((a) => a.label.toLowerCase().includes(q));

  const hasResults =
    filteredViews.length > 0 ||
    matchedTasks.length > 0 ||
    matchedDocs.length > 0 ||
    matchedMilestones.length > 0 ||
    actions.length > 0;

  const handleSelectView = (v: ActiveView) => {
    setActiveView(v);
    setCommandPaletteOpen(false);
  };

  const handleSelectTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
    setCommandPaletteOpen(false);
  };

  const handleSelectAction = (actionRun: () => void) => {
    actionRun();
    setCommandPaletteOpen(false);
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <motion.div
          key="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
          onClick={() => setCommandPaletteOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
        >
          <motion.div
            key="cmd-panel"
            initial={{ opacity: 0, scale: 0.97, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[var(--bg-surface)] rounded-md border border-[var(--border-hairline)] max-w-lg w-full shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Bar */}
            <div className="flex items-center px-4 py-3 border-b border-[var(--border-hairline)]">
              <Search className="w-4 h-4 text-[var(--ink-muted)] mr-3 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search commands, views, or work item ID..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full text-xs bg-transparent focus:outline-none text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
              <kbd className="text-[10px] font-mono text-[var(--ink-muted)] border border-[var(--border-strong)] rounded px-1.5 py-0.5 shrink-0">
                ESC
              </kbd>
            </div>

            {/* Results List */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-3">
              {!hasResults && (
                <div className="py-8 text-center text-xs text-[var(--ink-muted)]">
                  No commands or work items match "{query}".
                </div>
              )}

              {/* Views */}
              {filteredViews.length > 0 && (
                <div>
                  <span className="text-[10px] font-semibold font-mono tracking-wider text-[var(--ink-muted)] uppercase px-2 mb-1 block">
                    Views
                  </span>
                  <div className="space-y-0.5">
                    {filteredViews.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => handleSelectView(v.id)}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[var(--ink-muted)]">{v.icon}</span>
                          <span>{v.label}</span>
                        </div>
                        <ArrowRight className="w-3 h-3 text-[var(--ink-muted)]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Tasks */}
              {matchedTasks.length > 0 && (
                <div>
                  <span className="text-[10px] font-semibold font-mono tracking-wider text-[var(--ink-muted)] uppercase px-2 mb-1 block">
                    Work Items
                  </span>
                  <div className="space-y-0.5">
                    {matchedTasks.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => handleSelectTask(t)}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="font-mono text-[10px] text-[var(--accent)] shrink-0">
                            {t.id}
                          </span>
                          <span className="truncate">{t.title}</span>
                        </div>
                        <span className="text-[10px] font-mono capitalize text-[var(--ink-muted)] shrink-0 ml-2">
                          {t.status.replace('_', ' ')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Docs */}
              {matchedDocs.length > 0 && (
                <div>
                  <span className="text-[10px] font-semibold font-mono tracking-wider text-[var(--ink-muted)] uppercase px-2 mb-1 block">
                    Documentation
                  </span>
                  <div className="space-y-0.5">
                    {matchedDocs.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => handleSelectView('docs')}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                          <span className="truncate">{d.title}</span>
                        </div>
                        <ArrowRight className="w-3 h-3 text-[var(--ink-muted)] shrink-0 ml-2" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Milestones */}
              {matchedMilestones.length > 0 && (
                <div>
                  <span className="text-[10px] font-semibold font-mono tracking-wider text-[var(--ink-muted)] uppercase px-2 mb-1 block">
                    Milestones
                  </span>
                  <div className="space-y-0.5">
                    {matchedMilestones.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => handleSelectView('roadmap')}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <MilestoneIcon className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                          <span className="truncate">{m.title}</span>
                        </div>
                        <span className="text-[10px] font-mono text-[var(--ink-muted)] shrink-0 ml-2">
                          {m.targetDate}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              {actions.length > 0 && (
                <div>
                  <span className="text-[10px] font-semibold font-mono tracking-wider text-[var(--ink-muted)] uppercase px-2 mb-1 block">
                    Actions
                  </span>
                  <div className="space-y-0.5">
                    {actions.map((a, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectAction(a.run)}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
                      >
                        <span className="text-[var(--ink-muted)]">{a.icon}</span>
                        <span>{a.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
