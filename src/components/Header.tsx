import React from 'react';
import { motion } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ActiveView } from '../types';
import {
  Kanban,
  Table,
  Milestone as MilestoneIcon,
  FileText,
  BarChart3,
  Search,
  Timer,
  Sun,
  Moon,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  SlidersHorizontal
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeView,
    setActiveView,
    darkMode,
    toggleDarkMode,
    setCommandPaletteOpen,
    setFocusTimerOpen,
    setPreferencesOpen,
    setTaskModalOpen,
    setEditingTask,
    activeProjectId,
    projects,
    isSidebarCollapsed,
    toggleSidebarCollapsed,
    setMobileSidebarOpen,
    goToLanding
  } = useWorkspace();

  const navItems: { id: ActiveView; label: string; icon: React.ReactNode }[] = [
    { id: 'board', label: 'Board', icon: <Kanban className="w-3.5 h-3.5" /> },
    { id: 'spreadsheet', label: 'Ledger', icon: <Table className="w-3.5 h-3.5" /> },
    { id: 'roadmap', label: 'Roadmap', icon: <MilestoneIcon className="w-3.5 h-3.5" /> },
    { id: 'docs', label: 'Docs', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> }
  ];

  const currentProject = projects.find((p) => p.id === activeProjectId);

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-hairline)] transition-colors">
      <div className="w-full px-3 sm:px-5 h-14 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4 min-w-0">
        {/* Zone 1: Brand Wordmark + Sidebar Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
            title="Open navigation menu"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <button
            onClick={toggleSidebarCollapsed}
            className="hidden lg:inline-flex p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={goToLanding}
            className="text-[17px] font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap hover:text-[var(--accent)] transition-colors"
            style={{ fontFamily: 'var(--font-display)' }}
            title="Back to overview page"
          >
            Nexus Studio
          </button>
          <span
            className="hidden 2xl:inline-block text-[var(--border-strong)]"
            aria-hidden="true"
          >
            /
          </span>
          <span className="hidden 2xl:inline-block text-xs font-medium text-[var(--ink-muted)] truncate max-w-[160px]">
            {activeProjectId === 'all' ? 'All Workspaces' : currentProject?.name}
          </span>
        </div>

        {/* Zone 2: Primary View Navigation with shared layoutId indicator */}
        <nav
          className="hidden md:flex items-center gap-0.5 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg shrink-0"
          aria-label="Main Navigation"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`relative flex items-center gap-1.5 px-2 lg:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="workspace-nav-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md shadow-xs"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions & Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-[var(--ink-muted)] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] rounded-md transition-colors whitespace-nowrap shrink-0"
            title="Search Workspace (⌘K / Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Find</span>
            <kbd className="hidden lg:inline text-[10px] font-mono text-[var(--ink-muted)] px-1 border border-[var(--border-hairline)] rounded">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={() => setFocusTimerOpen(true)}
            className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
            title="Open Focus Timer"
            aria-label="Open Focus Timer"
          >
            <Timer className="w-4 h-4" />
          </button>

          <button
            onClick={() => setPreferencesOpen(true)}
            className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
            title="Workspace Preferences"
            aria-label="Workspace Preferences"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            onClick={toggleDarkMode}
            className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
            title={darkMode ? 'Switch to Light Paper' : 'Switch to Blueprint Dark'}
            aria-label="Toggle color theme"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={handleOpenNewTask}
            className="flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-md transition-all whitespace-nowrap shrink-0 ml-0.5 active:scale-[0.97]"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">New Task</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Row */}
      <div className="md:hidden flex items-center justify-around border-t border-[var(--border-hairline)] px-2 py-1.5 overflow-x-auto bg-[var(--bg-canvas)]">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-hairline)] shadow-xs'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
