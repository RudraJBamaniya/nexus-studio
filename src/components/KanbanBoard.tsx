import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Task, TaskStatus, TaskPriority } from '../types';
import {
  CheckSquare,
  Plus,
  ChevronRight,
  ChevronLeft,
  Search,
  X,
  Play,
  Clock
} from 'lucide-react';

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'todo', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'in_review', label: 'In Review' },
  { id: 'done', label: 'Completed' }
];

export const KanbanBoard: React.FC = () => {
  const {
    filteredTasks,
    members,
    moveTaskStatus,
    setEditingTask,
    setTaskModalOpen,
    setActiveTaskForTimer,
    setFocusTimerOpen,
    createTask,
    activeProjectId,
    searchQuery,
    setSearchQuery,
    filterPriority,
    setFilterPriority,
    filterTag,
    setFilterTag,
    filterAssignee,
    setFilterAssignee,
    activeMemberId,
    preferences,
    tasks
  } = useWorkspace();

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [quickAddColumn, setQuickAddColumn] = useState<TaskStatus | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');

  const isCompact = preferences.density === 'compact';
  const allTags = Array.from(new Set(tasks.flatMap((t) => t.tags || [])));

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTaskId(id);
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (dragOverColumn !== status) setDragOverColumn(status);
  };

  const handleDragLeave = (e: React.DragEvent, status: TaskStatus) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    if (dragOverColumn === status) setDragOverColumn(null);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      moveTaskStatus(taskId, status);
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return 'text-[var(--state-danger)] font-semibold';
      case 'high':
        return 'text-[var(--state-warn)] font-medium';
      case 'medium':
        return 'text-[var(--ink-secondary)] font-normal';
      case 'low':
        return 'text-[var(--ink-muted)] font-normal';
    }
  };

  const getNextStatus = (current: TaskStatus): TaskStatus | null => {
    const order: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];
    const idx = order.indexOf(current);
    return idx < order.length - 1 ? order[idx + 1] : null;
  };

  const getPrevStatus = (current: TaskStatus): TaskStatus | null => {
    const order: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];
    const idx = order.indexOf(current);
    return idx > 0 ? order[idx - 1] : null;
  };

  const openQuickAdd = (status: TaskStatus) => {
    setQuickAddColumn(status);
    setQuickAddTitle('');
  };

  const submitQuickAdd = (status: TaskStatus, e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddTitle.trim()) return;
    createTask({
      title: quickAddTitle.trim(),
      status,
      priority: 'medium',
      assigneeId: activeMemberId || members[0]?.id,
      projectId: activeProjectId !== 'all' ? activeProjectId : undefined
    });
    setQuickAddTitle('');
    setQuickAddColumn(null);
  };

  const handleStartTimer = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveTaskForTimer(task);
    setFocusTimerOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
      {/* Filter and Search Bar */}
      <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              placeholder="Filter tasks by title, ID, tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-8 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[var(--ink-muted)] hidden sm:inline">Priority:</span>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {allTags.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--ink-muted)] hidden sm:inline">Tag:</span>
              <select
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="all">All Tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </span>
          {(searchQuery || filterPriority !== 'all' || filterTag !== 'all' || filterAssignee !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterPriority('all');
                setFilterTag('all');
                setFilterAssignee('all');
              }}
              className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Kanban Lanes */}
      <div className="flex-1 overflow-x-auto p-4 md:p-5 bg-[var(--bg-canvas)]">
        <div className="flex gap-3.5 min-w-[1100px] h-full items-stretch">
          {COLUMNS.map((column) => {
            const colTasks = filteredTasks.filter((t) => t.status === column.id);
            const isDropTarget = dragOverColumn === column.id;

            return (
              <div
                key={column.id}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={(e) => handleDragLeave(e, column.id)}
                onDrop={(e) => handleDrop(e, column.id)}
                className={`flex-1 flex flex-col rounded-lg border min-w-[220px] max-w-[300px] transition-colors ${
                  isDropTarget
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)]/65 border-[var(--border-hairline)]'
                }`}
              >
                {/* Column Header */}
                <div className="px-3.5 py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                      {column.label}
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => openQuickAdd(column.id)}
                    className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
                    title={`Add card to ${column.label}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Cards Container */}
                <div className={`flex-1 overflow-y-auto ${isCompact ? 'p-2 space-y-1.5' : 'p-2.5 space-y-2.5'}`}>
                  {quickAddColumn === column.id && (
                    <form
                      onSubmit={(e) => submitQuickAdd(column.id, e)}
                      className="bg-[var(--bg-surface)] border border-[var(--accent)] rounded-md p-2.5 shadow-sm space-y-2"
                    >
                      <input
                        type="text"
                        autoFocus
                        placeholder="Task title..."
                        value={quickAddTitle}
                        onChange={(e) => setQuickAddTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            e.stopPropagation();
                            setQuickAddColumn(null);
                            setQuickAddTitle('');
                          }
                        }}
                        className="w-full px-2 py-1 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickAddColumn(null);
                            setQuickAddTitle('');
                          }}
                          className="px-2 py-1 text-[11px] text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] rounded"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[var(--accent)] text-[var(--accent-ink)] rounded hover:bg-[var(--accent-hover)]"
                        >
                          Add
                        </button>
                      </div>
                    </form>
                  )}

                  {colTasks.length === 0 && quickAddColumn !== column.id ? (
                    <div className="h-28 flex flex-col items-center justify-center text-center p-3 border border-dashed border-[var(--border-strong)] rounded-md">
                      <p className="text-xs text-[var(--ink-muted)]">No tasks in this lane</p>
                      <button
                        onClick={() => openQuickAdd(column.id)}
                        className="mt-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        Add task
                      </button>
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const assignee = members.find((m) => m.id === task.assigneeId);
                      const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
                      const nextStatus = getNextStatus(task.status);
                      const prevStatus = getPrevStatus(task.status);

                      return (
                        <motion.div
                          key={task.id}
                          layout="position"
                          whileHover={{ y: -1 }}
                          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                          draggable
                          onDragStart={(e) =>
                            handleDragStart(e as unknown as React.DragEvent, task.id)
                          }
                          onDragEnd={handleDragEnd}
                          onClick={() => {
                            setEditingTask(task);
                            setTaskModalOpen(true);
                          }}
                          className={`group relative bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] rounded-md shadow-xs transition-colors cursor-pointer active:cursor-grabbing ${
                            isCompact ? 'p-2.5' : 'p-3'
                          }`}
                        >
                          {/* ID & Priority */}
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                              {task.id}
                            </span>
                            <span className={`text-[11px] capitalize ${getPriorityStyle(task.priority)}`}>
                              {task.priority}
                            </span>
                          </div>

                          {/* Title */}
                          <h4
                            className={`text-xs font-semibold text-[var(--ink-primary)] line-clamp-2 leading-snug ${
                              isCompact ? 'mb-1.5' : 'mb-2'
                            }`}
                          >
                            {task.title}
                          </h4>

                          {/* Optional Tags */}
                          {preferences.showCardTags && task.tags && task.tags.length > 0 && (
                            <div className="flex items-center flex-wrap gap-1 text-[11px] text-[var(--ink-muted)] mb-2">
                              {task.tags.map((tag, idx) => (
                                <React.Fragment key={tag}>
                                  <span>{tag}</span>
                                  {idx < task.tags.length - 1 && (
                                    <span aria-hidden="true" className="opacity-40">
                                      ·
                                    </span>
                                  )}
                                </React.Fragment>
                              ))}
                            </div>
                          )}

                          {/* Optional Subtasks & Hours */}
                          {(preferences.showCardSubtasks && task.subtasks.length > 0) ||
                          preferences.showCardHours ? (
                            <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-[var(--ink-muted)] mb-2">
                              {preferences.showCardSubtasks && task.subtasks.length > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <CheckSquare className="w-3 h-3" />
                                  {completedSubtasks}/{task.subtasks.length}
                                </span>
                              )}
                              {preferences.showCardHours && (
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {task.loggedHours}h/{task.estimatedHours}h
                                </span>
                              )}
                            </div>
                          ) : null}

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-hairline)] text-xs">
                            <div className="flex items-center gap-2">
                              {assignee && (
                                <div
                                  className={`w-5 h-5 rounded-full ${assignee.avatarBg} text-white flex items-center justify-center text-[10px] font-medium shrink-0`}
                                  title={`${assignee.name} (${assignee.role})`}
                                >
                                  {assignee.initials}
                                </div>
                              )}
                              <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                                {task.dueDate.substring(5)}
                              </span>
                            </div>

                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => handleStartTimer(task, e)}
                                className="p-1 text-[var(--ink-muted)] hover:text-[var(--accent)] rounded hover:bg-[var(--bg-subtle)]"
                                title="Start Focus Timer on this task"
                              >
                                <Play className="w-3 h-3" />
                              </button>

                              {prevStatus && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveTaskStatus(task.id, prevStatus);
                                  }}
                                  className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded hover:bg-[var(--bg-subtle)]"
                                  title={`Shift left to ${prevStatus.replace('_', ' ')}`}
                                >
                                  <ChevronLeft className="w-3 h-3" />
                                </button>
                              )}

                              {nextStatus && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveTaskStatus(task.id, nextStatus);
                                  }}
                                  className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded hover:bg-[var(--bg-subtle)]"
                                  title={`Shift right to ${nextStatus.replace('_', ' ')}`}
                                >
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
