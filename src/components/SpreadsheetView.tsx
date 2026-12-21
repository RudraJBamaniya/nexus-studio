import React, { useState, useMemo } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Task, TaskStatus, TaskPriority } from '../types';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  CheckCircle2,
  Clock,
  ExternalLink,
  Trash2
} from 'lucide-react';

type SortField = 'id' | 'title' | 'status' | 'priority' | 'assignee' | 'loggedHours' | 'dueDate';

export const SpreadsheetView: React.FC = () => {
  const {
    filteredTasks,
    members,
    updateTask,
    deleteTask,
    setEditingTask,
    setTaskModalOpen,
    searchQuery,
    setSearchQuery,
    filterPriority,
    setFilterPriority,
    filterTag,
    setFilterTag,
    filterAssignee,
    setFilterAssignee,
    requestConfirm,
    preferences
  } = useWorkspace();

  const isCompact = preferences.density === 'compact';
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const hasActiveFilters = Boolean(
    searchQuery || filterPriority !== 'all' || filterTag !== 'all' || filterAssignee !== 'all'
  );

  const [sortField, setSortField] = useState<SortField>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      let valA: string | number = '';
      let valB: string | number = '';

      switch (sortField) {
        case 'id':
          valA = a.id;
          valB = b.id;
          break;
        case 'title':
          valA = a.title.toLowerCase();
          valB = b.title.toLowerCase();
          break;
        case 'status':
          valA = a.status;
          valB = b.status;
          break;
        case 'priority': {
          const priorityWeights: Record<TaskPriority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
          valA = priorityWeights[a.priority];
          valB = priorityWeights[b.priority];
          break;
        }
        case 'assignee': {
          const mA = members.find((m) => m.id === a.assigneeId)?.name || '';
          const mB = members.find((m) => m.id === b.assigneeId)?.name || '';
          valA = mA.toLowerCase();
          valB = mB.toLowerCase();
          break;
        }
        case 'loggedHours':
          valA = a.loggedHours;
          valB = b.loggedHours;
          break;
        case 'dueDate':
          valA = a.dueDate;
          valB = b.dueDate;
          break;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredTasks, sortField, sortDirection, members]);

  const renderSortIndicator = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-neutral-900 dark:text-neutral-100" />
    ) : (
      <ArrowDown className="w-3 h-3 text-neutral-900 dark:text-neutral-100" />
    );
  };

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case 'urgent': return 'text-rose-600 dark:text-rose-400 font-semibold';
      case 'high': return 'text-amber-600 dark:text-amber-400 font-medium';
      case 'medium': return 'text-neutral-700 dark:text-neutral-300';
      case 'low': return 'text-neutral-500 dark:text-neutral-400';
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full bg-[var(--bg-surface)] overflow-hidden">
      {/* Top Bar for Spreadsheet View */}
      <div className="p-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Work Ledger
          </h2>
          <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            {sortedTasks.length} entries
          </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterPriority('all');
                setFilterTag('all');
                setFilterAssignee('all');
              }}
              className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
            >
              Clear filters
            </button>
          )}
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>
      </div>

      {/* High-Density Tabular Grid */}
      <div className="flex-1 min-w-0 overflow-auto">
        <table className="w-full min-w-[820px] text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/75 sticky top-0 z-10 text-[var(--ink-muted)] text-[11px] font-medium select-none">
              <th
                onClick={() => handleSort('id')}
                className="py-2.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-neutral-100 group w-28"
              >
                <div className="flex items-center gap-1.5 font-mono">
                  <span>ID</span>
                  {renderSortIndicator('id')}
                </div>
              </th>

              <th
                onClick={() => handleSort('title')}
                className="py-2.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-neutral-100 group min-w-[280px]"
              >
                <div className="flex items-center gap-1.5">
                  <span>Task Summary</span>
                  {renderSortIndicator('title')}
                </div>
              </th>

              <th
                onClick={() => handleSort('status')}
                className="py-2.5 px-3 cursor-pointer hover:text-neutral-900 dark:hover:text-neutral-100 group w-36"
              >
                <div className="flex items-center gap-1.5">
                  <span>Status</span>
                  {renderSortIndicator('status')}
                </div>
              </th>

              <th
                onClick={() => handleSort('priority')}
                className="py-2.5 px-3 cursor-pointer hover:text-neutral-900 dark:hover:text-neutral-100 group w-28"
              >
                <div className="flex items-center gap-1.5">
                  <span>Priority</span>
                  {renderSortIndicator('priority')}
                </div>
              </th>

              <th
                onClick={() => handleSort('assignee')}
                className="py-2.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-neutral-100 group w-44"
              >
                <div className="flex items-center gap-1.5">
                  <span>Assignee</span>
                  {renderSortIndicator('assignee')}
                </div>
              </th>

              <th
                onClick={() => handleSort('loggedHours')}
                className="py-2.5 px-3 cursor-pointer hover:text-neutral-900 dark:hover:text-neutral-100 group w-28 text-right"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Hours</span>
                  {renderSortIndicator('loggedHours')}
                </div>
              </th>

              <th
                onClick={() => handleSort('dueDate')}
                className="py-2.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-neutral-100 group w-32 text-right"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Due Date</span>
                  {renderSortIndicator('dueDate')}
                </div>
              </th>

              <th className="py-2.5 px-3 w-16 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
            {sortedTasks.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-neutral-400 dark:text-neutral-500">
                  No records match your criteria.
                </td>
              </tr>
            ) : (
              sortedTasks.map((task) => {
                const assignee = members.find((m) => m.id === task.assigneeId);
                const isOverdue = task.dueDate < todayStr && task.status !== 'done';

                return (
                  <tr
                    key={task.id}
                    className={`hover:bg-[var(--bg-subtle)]/55 transition-colors ${
                      isCompact ? 'h-9' : 'h-12'
                    }`}
                  >
                    {/* ID */}
                    <td className="py-2 px-4 font-mono text-[11px] text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                      {task.id}
                    </td>

                    {/* Title & Tags */}
                    <td className="py-2 px-4">
                      <div className="flex flex-col">
                        <button
                          onClick={() => {
                            setEditingTask(task);
                            setTaskModalOpen(true);
                          }}
                          className="text-left font-medium text-neutral-900 dark:text-neutral-100 hover:text-indigo-600 dark:hover:text-indigo-400 truncate max-w-md"
                        >
                          {task.title}
                        </button>
                        {task.tags && task.tags.length > 0 && (
                          <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 dark:text-neutral-500">
                            {task.tags.join(' · ')}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Inline Status Selector */}
                    <td className="py-2 px-3 whitespace-nowrap">
                      <select
                        value={task.status}
                        onChange={(e) => updateTask(task.id, { status: e.target.value as TaskStatus })}
                        className="text-xs bg-transparent border-0 text-neutral-800 dark:text-neutral-200 cursor-pointer focus:ring-0 p-0 font-medium whitespace-nowrap"
                      >
                        <option value="backlog">Backlog</option>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="in_review">In Review</option>
                        <option value="done">Completed</option>
                      </select>
                    </td>

                    {/* Inline Priority Selector */}
                    <td className="py-2 px-3 whitespace-nowrap">
                      <select
                        value={task.priority}
                        onChange={(e) => updateTask(task.id, { priority: e.target.value as TaskPriority })}
                        className={`text-xs bg-transparent border-0 cursor-pointer focus:ring-0 p-0 capitalize ${getPriorityColor(task.priority)}`}
                      >
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </td>

                    {/* Assignee */}
                    <td className="py-2 px-4">
                      {assignee && (
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-4.5 h-4.5 rounded-full ${assignee.avatarBg} text-white flex items-center justify-center text-[9px] font-semibold`}
                          >
                            {assignee.initials}
                          </span>
                          <span className="text-neutral-700 dark:text-neutral-300 truncate">
                            {assignee.name}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Logged / Est Hours */}
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-neutral-600 dark:text-neutral-400 text-[11px] whitespace-nowrap">
                      <span>{task.loggedHours}h</span>
                      <span className="text-neutral-400 dark:text-neutral-600"> / {task.estimatedHours}h</span>
                    </td>

                    {/* Due Date */}
                    <td
                      className={`py-2 px-4 text-right font-mono tabular-nums text-[11px] whitespace-nowrap ${
                        isOverdue
                          ? 'text-rose-600 dark:text-rose-400 font-medium'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {task.dueDate}
                    </td>

                    {/* Action */}
                    <td className="py-2 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditingTask(task);
                            setTaskModalOpen(true);
                          }}
                          className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 rounded"
                          title="View Details"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            requestConfirm({
                              title: `Delete ${task.id}?`,
                              description: `Permanently remove "${task.title}" and unlink it from any roadmap milestones.`,
                              confirmLabel: 'Delete Task',
                              destructive: true,
                              onConfirm: () => deleteTask(task.id)
                            })
                          }
                          className="p-1 text-neutral-400 hover:text-rose-600 rounded"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
