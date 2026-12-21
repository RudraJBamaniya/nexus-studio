import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Milestone, TaskStatus } from '../types';
import {
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  Plus,
  CheckSquare,
  Square,
  Edit3,
  Trash2,
  Link2,
  X,
  Unlink
} from 'lucide-react';

const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Completed'
};

export const RoadmapView: React.FC = () => {
  const {
    milestones,
    projects,
    tasks,
    members,
    activeProjectId,
    createMilestone,
    updateMilestone,
    deleteMilestone,
    addMilestoneDeliverable,
    deleteMilestoneDeliverable,
    toggleMilestoneDeliverable,
    toggleMilestoneTaskLink,
    setEditingTask,
    setTaskModalOpen,
    requestConfirm
  } = useWorkspace();

  const [statusFilter, setStatusFilter] = useState<'all' | Milestone['status']>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);

  // Inline inputs per milestone
  const [newDeliverableByMs, setNewDeliverableByMs] = useState<Record<string, string>>({});
  const [linkingMsId, setLinkingMsId] = useState<string | null>(null);

  // Modal form state
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formProjectId, setFormProjectId] = useState(projects[0]?.id || '');
  const [formTargetDate, setFormTargetDate] = useState('');
  const [formStatus, setFormStatus] = useState<Milestone['status']>('on_track');

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const displayedMilestones = useMemo(() => {
    return milestones
      .filter((m) => (activeProjectId === 'all' ? true : m.projectId === activeProjectId))
      .filter((m) => (statusFilter === 'all' ? true : m.status === statusFilter))
      .sort((a, b) => a.targetDate.localeCompare(b.targetDate));
  }, [milestones, activeProjectId, statusFilter]);

  const openCreateModal = () => {
    setEditingMilestoneId(null);
    setFormTitle('');
    setFormDesc('');
    setFormProjectId(activeProjectId !== 'all' ? activeProjectId : projects[0]?.id || '');
    setFormTargetDate(new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0]);
    setFormStatus('on_track');
    setIsModalOpen(true);
  };

  const openEditModal = (ms: Milestone) => {
    setEditingMilestoneId(ms.id);
    setFormTitle(ms.title);
    setFormDesc(ms.description || '');
    setFormProjectId(ms.projectId);
    setFormTargetDate(ms.targetDate);
    setFormStatus(ms.status);
    setIsModalOpen(true);
  };

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (editingMilestoneId) {
      updateMilestone(editingMilestoneId, {
        title: formTitle.trim(),
        description: formDesc.trim(),
        projectId: formProjectId,
        targetDate: formTargetDate,
        status: formStatus
      });
    } else {
      createMilestone({
        title: formTitle.trim(),
        description: formDesc.trim(),
        projectId: formProjectId,
        targetDate: formTargetDate,
        status: formStatus,
        deliverables: [],
        linkedTaskIds: []
      });
    }
    setIsModalOpen(false);
  };

  const handleDeleteMilestone = (ms: Milestone) => {
    requestConfirm({
      title: `Delete "${ms.title}"?`,
      description:
        'This removes the milestone and its acceptance criteria. Linked tasks remain intact in your workspace.',
      confirmLabel: 'Delete Milestone',
      destructive: true,
      onConfirm: () => deleteMilestone(ms.id)
    });
  };

  const handleAddDeliverable = (msId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = (newDeliverableByMs[msId] || '').trim();
    if (!text) return;
    addMilestoneDeliverable(msId, text);
    setNewDeliverableByMs((prev) => ({ ...prev, [msId]: '' }));
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full bg-[var(--bg-canvas)] overflow-y-auto p-4 md:p-8">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Header & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Sprint Roadmap & Deliverables
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Track phased delivery targets, acceptance criteria, and linked work items.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-md transition-colors whitespace-nowrap active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Milestone</span>
          </button>
        </div>

        {/* Filter Segmented Control with shared layoutId */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'on_track', label: 'On Track' },
                { id: 'at_risk', label: 'At Risk' },
                { id: 'completed', label: 'Delivered' }
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="roadmap-filter-tab"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            {displayedMilestones.length} milestone{displayedMilestones.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Empty State */}
        {displayedMilestones.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-dashed border-neutral-300 dark:border-neutral-800 rounded-lg p-12 text-center">
            <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              No milestones match this view
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
              Create a delivery milestone and connect tasks from your board to track real progress.
            </p>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-100 dark:text-neutral-950 rounded-md hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Milestone</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedMilestones.map((ms, index) => {
              const project = projects.find((p) => p.id === ms.projectId);
              const linkedTasks = ms.linkedTaskIds
                .map((id) => tasks.find((t) => t.id === id))
                .filter((t): t is NonNullable<typeof t> => Boolean(t));

              const completedDeliverables = ms.deliverables.filter((d) => d.completed).length;
              const completedTasks = linkedTasks.filter((t) => t.status === 'done').length;

              const totalUnits = ms.deliverables.length + linkedTasks.length;
              const completedUnits = completedDeliverables + completedTasks;
              const progress =
                totalUnits > 0
                  ? Math.round((completedUnits / totalUnits) * 100)
                  : ms.status === 'completed'
                    ? 100
                    : 0;

              const isDone = ms.status === 'completed' || (totalUnits > 0 && completedUnits === totalUnits);
              const isLinkingOpen = linkingMsId === ms.id;

              const candidateTasks = tasks.filter(
                (t) => t.projectId === ms.projectId || ms.linkedTaskIds.includes(t.id)
              );

              return (
                <div
                  key={ms.id}
                  className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5 shadow-xs space-y-4"
                >
                  {/* Milestone Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 mb-1">
                        <span>{project?.name || 'Workspace Core'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Phase {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {ms.title}
                      </h3>
                      {ms.description && (
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          {ms.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Status Selector */}
                      <div className="flex items-center gap-1.5 text-xs">
                        {isDone ? (
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : ms.status === 'at_risk' ? (
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                        )}
                        <select
                          value={ms.status}
                          onChange={(e) =>
                            updateMilestone(ms.id, {
                              status: e.target.value as Milestone['status']
                            })
                          }
                          aria-label={`Status for ${ms.title}`}
                          className={`text-xs font-medium bg-transparent border-0 p-0 cursor-pointer focus:outline-none ${
                            isDone
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : ms.status === 'at_risk'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-neutral-700 dark:text-neutral-300'
                          }`}
                        >
                          <option value="on_track">On Track</option>
                          <option value="at_risk">At Risk</option>
                          <option value="completed">Delivered</option>
                        </select>
                      </div>

                      <div className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{ms.targetDate}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(ms)}
                          className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
                          title="Edit Milestone"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteMilestone(ms)}
                          className="p-1 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded transition-colors"
                          title="Delete Milestone"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-neutral-500 font-mono tabular-nums">
                      <span>
                        {completedDeliverables}/{ms.deliverables.length} criteria · {completedTasks}/{linkedTasks.length} linked tasks
                      </span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          isDone
                            ? 'bg-[var(--state-success)]'
                            : ms.status === 'at_risk'
                            ? 'bg-[var(--state-danger)]'
                            : 'bg-[var(--accent)]'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Acceptance Criteria Checklist */}
                  <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                        Acceptance Criteria
                      </span>
                    </div>

                    <div className="space-y-1">
                      {ms.deliverables.map((del) => (
                        <div
                          key={del.id}
                          className="flex items-center justify-between gap-2 p-1 rounded hover:bg-neutral-50 dark:hover:bg-neutral-800/50 group"
                        >
                          <button
                            onClick={() => toggleMilestoneDeliverable(ms.id, del.id)}
                            className="flex items-start gap-2.5 text-left text-xs flex-1 min-w-0"
                          >
                            {del.completed ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-neutral-300 dark:text-neutral-600 shrink-0 mt-0.5" />
                            )}
                            <span
                              className={
                                del.completed
                                  ? 'line-through text-neutral-400 dark:text-neutral-500'
                                  : 'text-neutral-700 dark:text-neutral-300'
                              }
                            >
                              {del.text}
                            </span>
                          </button>
                          <button
                            onClick={() => deleteMilestoneDeliverable(ms.id, del.id)}
                            className="p-1 text-neutral-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity rounded"
                            title="Remove criterion"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Inline Add Criterion Form */}
                    <form
                      onSubmit={(e) => handleAddDeliverable(ms.id, e)}
                      className="flex items-center gap-2 mt-2.5"
                    >
                      <input
                        type="text"
                        placeholder="Add acceptance criterion..."
                        value={newDeliverableByMs[ms.id] || ''}
                        onChange={(e) =>
                          setNewDeliverableByMs((prev) => ({ ...prev, [ms.id]: e.target.value }))
                        }
                        className="flex-1 px-2.5 py-1.5 text-xs bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-100"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-md transition-colors whitespace-nowrap"
                      >
                        Add
                      </button>
                    </form>
                  </div>

                  {/* Linked Tasks Section */}
                  <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                        Linked Work Items
                      </span>
                      <button
                        onClick={() => setLinkingMsId(isLinkingOpen ? null : ms.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 transition-colors"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>{isLinkingOpen ? 'Done Linking' : 'Link Tasks'}</span>
                      </button>
                    </div>

                    {linkedTasks.length === 0 ? (
                      <p className="text-xs text-neutral-400 dark:text-neutral-500 italic py-1">
                        No tasks linked yet. Connect work items to track live sprint completion.
                      </p>
                    ) : (
                      <div className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                        {linkedTasks.map((t) => {
                          const assignee = members.find((m) => m.id === t.assigneeId);
                          return (
                            <div
                              key={t.id}
                              className="py-1.5 flex items-center justify-between gap-3 group text-xs"
                            >
                              <button
                                onClick={() => {
                                  setEditingTask(t);
                                  setTaskModalOpen(true);
                                }}
                                className="flex items-center gap-2.5 min-w-0 text-left flex-1 hover:opacity-80"
                              >
                                <span className="font-mono text-[11px] text-neutral-400 shrink-0">
                                  {t.id}
                                </span>
                                <span
                                  className={`truncate ${
                                    t.status === 'done'
                                      ? 'line-through text-neutral-400'
                                      : 'text-neutral-800 dark:text-neutral-200 font-medium'
                                  }`}
                                >
                                  {t.title}
                                </span>
                              </button>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <span
                                  className={`text-[11px] ${
                                    t.status === 'done'
                                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                                      : 'text-neutral-500 dark:text-neutral-400'
                                  }`}
                                >
                                  {STATUS_LABELS[t.status]}
                                </span>
                                {assignee && (
                                  <span
                                    className={`w-5 h-5 rounded-full ${assignee.avatarBg} text-white flex items-center justify-center text-[9px] font-semibold`}
                                    title={assignee.name}
                                  >
                                    {assignee.initials}
                                  </span>
                                )}
                                <button
                                  onClick={() => toggleMilestoneTaskLink(ms.id, t.id)}
                                  className="p-1 text-neutral-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity rounded"
                                  title="Unlink task"
                                >
                                  <Unlink className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Inline Task Link Picker */}
                    {isLinkingOpen && (
                      <div className="mt-3 p-3 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-md space-y-1.5 max-h-48 overflow-y-auto">
                        <div className="text-[11px] text-neutral-500 mb-1">
                          Select tasks from {project?.name || 'this project'} to link:
                        </div>
                        {candidateTasks.length === 0 ? (
                          <div className="text-xs text-neutral-400 py-2">
                            No tasks available in this project yet.
                          </div>
                        ) : (
                          candidateTasks.map((t) => {
                            const isLinked = ms.linkedTaskIds.includes(t.id);
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => toggleMilestoneTaskLink(ms.id, t.id)}
                                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left transition-colors"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {isLinked ? (
                                    <CheckSquare className="w-3.5 h-3.5 text-neutral-900 dark:text-neutral-100 shrink-0" />
                                  ) : (
                                    <Square className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                                  )}
                                  <span className="font-mono text-[11px] text-neutral-400 shrink-0">
                                    {t.id}
                                  </span>
                                  <span className="truncate text-neutral-700 dark:text-neutral-200">
                                    {t.title}
                                  </span>
                                </div>
                                <span className="text-[11px] text-neutral-400 shrink-0">
                                  {STATUS_LABELS[t.status]}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Milestone Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800 mb-4">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {editingMilestoneId ? 'Edit Milestone' : 'New Roadmap Milestone'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMilestone} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Milestone Title
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Public Beta Launch (v2.5)"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Release objective, scope, or key exit criteria..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Project Track
                  </label>
                  <select
                    value={formProjectId}
                    onChange={(e) => setFormProjectId(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as Milestone['status'])}
                    className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md"
                  >
                    <option value="on_track">On Track</option>
                    <option value="at_risk">At Risk</option>
                    <option value="completed">Delivered</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  required
                  value={formTargetDate}
                  onChange={(e) => setFormTargetDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 rounded-md"
                >
                  {editingMilestoneId ? 'Save Changes' : 'Create Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
