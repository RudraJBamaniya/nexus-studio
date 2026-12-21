import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Download,
  Upload,
  RotateCcw,
  Layers,
  Flame,
  CheckCircle2,
  Users,
  X,
  SlidersHorizontal,
  LogOut
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    projects,
    activeProjectId,
    setActiveProjectId,
    tasks,
    filterPriority,
    setFilterPriority,
    filterAssignee,
    setFilterAssignee,
    members,
    activeMemberId,
    setTeamModalOpen,
    setPreferencesOpen,
    createProject,
    exportWorkspaceJSON,
    importWorkspaceJSON,
    resetToSeedData,
    requestConfirm,
    isSidebarCollapsed,
    isMobileSidebarOpen,
    setMobileSidebarOpen
  } = useWorkspace();
  const { user, logout } = useAuth();

  const [isNewProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectCategory, setNewProjectCategory] = useState('Engineering');
  const [newProjectColor, setNewProjectColor] = useState('#1D4ED8');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeMember = members.find((m) => m.id === activeMemberId) || members[0];
  const scopedTasks =
    activeProjectId === 'all' ? tasks : tasks.filter((t) => t.projectId === activeProjectId);

  useEffect(() => {
    if (!isNewProjectModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setNewProjectModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isNewProjectModalOpen]);

  const handleSignOut = () => {
    requestConfirm({
      title: 'Sign out of Nexus Studio?',
      description:
        'Your local workspace data remains saved in this browser for your account and will be ready when you sign back in.',
      confirmLabel: 'Sign Out',
      destructive: false,
      onConfirm: () => {
        setMobileSidebarOpen(false);
        logout();
      }
    });
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    createProject(newProjectName.trim(), newProjectDesc.trim(), newProjectCategory, newProjectColor);
    setNewProjectName('');
    setNewProjectDesc('');
    setNewProjectModalOpen(false);
    setMobileSidebarOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        importWorkspaceJSON(content);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleResetClick = () => {
    requestConfirm({
      title: 'Reset Workspace Data?',
      description:
        'This restores the default sample projects, team roster, tasks, milestones, and documentation. Any local edits will be replaced.',
      confirmLabel: 'Reset Data',
      destructive: true,
      onConfirm: () => {
        resetToSeedData();
        setMobileSidebarOpen(false);
      }
    });
  };

  const selectProject = (id: string) => {
    setActiveProjectId(id);
    setMobileSidebarOpen(false);
  };

  const renderSidebarBody = (collapsed: boolean, isMobile = false) => (
    <div className="flex flex-col justify-between h-full py-4 px-2.5 select-none overflow-y-auto">
      <div className="space-y-6">
        {isMobile && (
          <div className="flex items-center justify-between px-1.5 pb-2 border-b border-[var(--border-hairline)]">
            <span
              className="text-sm font-bold tracking-tight text-[var(--ink-primary)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Nexus Studio
            </span>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Projects */}
        <div>
          {!collapsed ? (
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                Projects
              </span>
              <button
                onClick={() => setNewProjectModalOpen(true)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded transition-colors"
                title="Add New Project"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center mb-2">
              <button
                onClick={() => setNewProjectModalOpen(true)}
                className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded transition-colors"
                title="Add New Project"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="space-y-0.5">
            <button
              onClick={() => selectProject('all')}
              title="All Workspaces"
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
              } rounded-md text-xs font-medium transition-colors ${
                activeProjectId === 'all'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-3.5 h-3.5 shrink-0" />
                {!collapsed && <span className="truncate">All Workspaces</span>}
              </div>
              {!collapsed && (
                <span className="text-[11px] font-mono tabular-nums opacity-75">
                  {tasks.length}
                </span>
              )}
            </button>

            {projects.map((proj) => {
              const projectTasks = tasks.filter((t) => t.projectId === proj.id);
              const isSelected = activeProjectId === proj.id;
              return (
                <button
                  key={proj.id}
                  onClick={() => selectProject(proj.id)}
                  title={`${proj.name} (${projectTasks.length})`}
                  className={`w-full flex items-center ${
                    collapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
                  } rounded-md text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: proj.color }}
                      aria-hidden="true"
                    />
                    {!collapsed && <span className="truncate">{proj.name}</span>}
                  </div>
                  {!collapsed && (
                    <span className="text-[11px] font-mono tabular-nums opacity-75 shrink-0 ml-2">
                      {projectTasks.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Focus Filters */}
        <div>
          {!collapsed && (
            <div className="px-2 mb-2">
              <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                Quick Focus
              </span>
            </div>
          )}

          <div className="space-y-0.5">
            <button
              onClick={() => {
                setFilterPriority(filterPriority === 'urgent' ? 'all' : 'urgent');
                setMobileSidebarOpen(false);
              }}
              title="Urgent Only"
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
              } rounded-md text-xs font-medium transition-colors ${
                filterPriority === 'urgent'
                  ? 'bg-rose-500/10 text-[var(--state-danger)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                {!collapsed && <span>Urgent Only</span>}
              </div>
              {!collapsed && (
                <span className="text-[11px] font-mono tabular-nums opacity-75">
                  {scopedTasks.filter((t) => t.priority === 'urgent').length}
                </span>
              )}
            </button>

            {activeMember && (
              <button
                onClick={() => {
                  setFilterAssignee(filterAssignee === activeMember.id ? 'all' : activeMember.id);
                  setMobileSidebarOpen(false);
                }}
                title={`Assigned to ${activeMember.name}`}
                className={`w-full flex items-center ${
                  collapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
                } rounded-md text-xs font-medium transition-colors ${
                  filterAssignee === activeMember.id
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {!collapsed && (
                    <span className="truncate">Assigned to {activeMember.name.split(' ')[0]}</span>
                  )}
                </div>
                {!collapsed && (
                  <span className="text-[11px] font-mono tabular-nums opacity-75 shrink-0 ml-2">
                    {scopedTasks.filter((t) => t.assigneeId === activeMember.id).length}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Team & Preferences */}
        <div>
          {!collapsed && (
            <div className="px-2 mb-2">
              <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                Workspace
              </span>
            </div>
          )}
          <div className="space-y-0.5">
            <button
              onClick={() => {
                setTeamModalOpen(true);
                setMobileSidebarOpen(false);
              }}
              title={`Manage Team Roster (${members.length})`}
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-1.5'
              } rounded-md text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors`}
            >
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 shrink-0" />
                {!collapsed && <span>Team Roster</span>}
              </div>
              {!collapsed && (
                <span className="text-[11px] font-mono tabular-nums opacity-75">
                  {members.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setPreferencesOpen(true);
                setMobileSidebarOpen(false);
              }}
              title="Preferences"
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-0 py-2' : 'gap-2 px-2.5 py-1.5'
              } rounded-md text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              {!collapsed && <span>Preferences</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Data Controls */}
      <div className="pt-4 border-t border-[var(--border-hairline)] space-y-0.5">
        <button
          onClick={exportWorkspaceJSON}
          title="Export JSON"
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-0 py-2' : 'gap-2 px-2.5 py-1.5'
          } rounded-md text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Export JSON</span>}
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          title="Import Workspace"
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-0 py-2' : 'gap-2 px-2.5 py-1.5'
          } rounded-md text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors`}
        >
          <Upload className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Import Workspace</span>}
        </button>

        <button
          onClick={handleResetClick}
          title="Reset Sample Data"
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-0 py-2' : 'gap-2 px-2.5 py-1.5'
          } rounded-md text-xs text-[var(--ink-muted)] hover:text-[var(--state-danger)] hover:bg-rose-500/10 transition-colors`}
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Reset Sample Data</span>}
        </button>

        {user && (
          <div className="pt-3 mt-2 border-t border-[var(--border-hairline)]">
            {collapsed ? (
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full ${user.avatarBg} text-white flex items-center justify-center text-[11px] font-semibold`}
                  title={`${user.name} (${user.email})`}
                >
                  {user.initials}
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 px-1.5 py-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full ${user.avatarBg} text-white flex items-center justify-center text-[11px] font-semibold shrink-0`}
                  >
                    {user.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-[width] duration-200 ${
          isSidebarCollapsed ? 'w-14' : 'w-64'
        }`}
      >
        {renderSidebarBody(isSidebarCollapsed, false)}
      </aside>

      {/* Mobile Slide-over Drawer with AnimatePresence */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[82vw] h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] shadow-2xl"
            >
              {renderSidebarBody(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* New Project Modal */}
      <AnimatePresence>
        {isNewProjectModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setNewProjectModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[var(--bg-surface)] rounded-lg border border-[var(--border-hairline)] max-w-sm w-full p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                id="new-project-modal-title"
                className="text-sm font-semibold text-[var(--ink-primary)] mb-1"
              >
                Create New Project
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mb-4">
                Add a dedicated track for tasks, roadmap milestones, and documentation.
              </p>

              <form onSubmit={handleCreateProject} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="e.g. Identity & SSO Gateway"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Primary objective, scope, or delivery milestones..."
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Category
                    </label>
                    <select
                      value={newProjectCategory}
                      onChange={(e) => setNewProjectCategory(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)]"
                    >
                      <option value="Engineering">Engineering</option>
                      <option value="Design & DX">Design & DX</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Security">Security</option>
                      <option value="Product">Product</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Marker Color
                    </label>
                    <div className="flex items-center gap-1.5 pt-1">
                      {['#1D4ED8', '#0F766E', '#B45309', '#7C3AED', '#B91C1C'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNewProjectColor(c)}
                          className={`w-5 h-5 rounded-full transition-transform ${
                            newProjectColor === c
                              ? 'scale-125 ring-2 ring-[var(--border-strong)]'
                              : 'opacity-80'
                          }`}
                          style={{ backgroundColor: c }}
                          aria-label={`Color ${c}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
                  <button
                    type="button"
                    onClick={() => setNewProjectModalOpen(false)}
                    className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-md transition-colors"
                  >
                    Create Project
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
