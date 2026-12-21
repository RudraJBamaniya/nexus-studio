import React, { useMemo, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { TaskPriority } from '../types';

export const AnalyticsView: React.FC = () => {
  const {
    tasks,
    members,
    projects,
    milestones,
    timeLogs,
    activeProjectId,
    setFilterAssignee,
    setActiveView,
    setTeamModalOpen
  } = useWorkspace();

  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  const activeTasks = useMemo(
    () => tasks.filter((t) => (activeProjectId === 'all' ? true : t.projectId === activeProjectId)),
    [tasks, activeProjectId]
  );

  const activeMilestones = useMemo(
    () =>
      milestones.filter((m) =>
        activeProjectId === 'all' ? true : m.projectId === activeProjectId
      ),
    [milestones, activeProjectId]
  );

  const totalTasks = activeTasks.length;
  const completedTasks = activeTasks.filter((t) => t.status === 'done').length;
  const inProgressTasks = activeTasks.filter((t) => t.status === 'in_progress').length;
  const urgentOpenTasks = activeTasks.filter((t) => t.priority === 'urgent' && t.status !== 'done').length;
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const overdueOpenTasks = activeTasks.filter(
    (t) => t.status !== 'done' && t.dueDate < todayStr
  ).length;

  const totalEstimatedHours = activeTasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);
  const totalLoggedHours = Number(
    activeTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0).toFixed(1)
  );
  const hoursUtilization = totalEstimatedHours
    ? Math.round((totalLoggedHours / totalEstimatedHours) * 100)
    : 0;

  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const allSubtasks = activeTasks.flatMap((t) => t.subtasks || []);
  const completedSubtasks = allSubtasks.filter((s) => s.completed).length;

  const statusCounts = {
    backlog: activeTasks.filter((t) => t.status === 'backlog').length,
    todo: activeTasks.filter((t) => t.status === 'todo').length,
    in_progress: inProgressTasks,
    in_review: activeTasks.filter((t) => t.status === 'in_review').length,
    done: completedTasks
  };

  const priorityCounts: Record<TaskPriority, number> = {
    urgent: activeTasks.filter((t) => t.priority === 'urgent').length,
    high: activeTasks.filter((t) => t.priority === 'high').length,
    medium: activeTasks.filter((t) => t.priority === 'medium').length,
    low: activeTasks.filter((t) => t.priority === 'low').length
  };

  // Compute live schedule burndown series from actual task dueDates and done states
  const burndownSeries = useMemo(() => {
    if (activeTasks.length === 0) return [];

    const sortedDates = Array.from(
      new Set([
        ...activeTasks.map((t) => t.createdAt),
        ...activeTasks.map((t) => t.dueDate)
      ])
    )
      .filter(Boolean)
      .sort();

    if (sortedDates.length === 0) return [];

    // Sample up to 7 evenly spaced checkpoints across the actual workspace timeline
    const checkpoints: string[] = [];
    if (sortedDates.length <= 7) {
      checkpoints.push(...sortedDates);
    } else {
      for (let i = 0; i < 6; i++) {
        const idx = Math.round((i * (sortedDates.length - 1)) / 5);
        checkpoints.push(sortedDates[idx]);
      }
    }

    const total = activeTasks.length;
    const totalEst = totalEstimatedHours || total;

    return checkpoints.map((dateStr, idx) => {
      // Ideal linear burn across timeline checkpoints
      const idealRatio = checkpoints.length > 1 ? 1 - idx / (checkpoints.length - 1) : 0;
      const idealHours = Number((totalEst * idealRatio).toFixed(1));

      // Actual remaining work by that due date: tasks NOT done whose dueDate > dateStr stay open,
      // plus tasks already open past their due date count as remaining load
      const openTasksRemaining = activeTasks.filter((t) => {
        if (t.status === 'done') {
          // Done tasks burn off by their due date
          return t.dueDate > dateStr;
        }
        return true;
      });

      const actualHours = Number(
        openTasksRemaining
          .reduce((sum, t) => sum + (totalEstimatedHours > 0 ? Math.max(0, (t.estimatedHours || 0) - (t.loggedHours || 0)) : 1), 0)
          .toFixed(1)
      );

      // Total planned load due after this checkpoint vs completed
      const label = dateStr.slice(5); // MM-DD
      return {
        dateStr,
        label,
        idealHours,
        actualHours: idx === 0 ? totalEst : actualHours,
        remainingCount: openTasksRemaining.length
      };
    });
  }, [activeTasks, totalEstimatedHours]);

  // SVG chart geometry
  const chartW = 420;
  const chartH = 160;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxY = useMemo(() => {
    if (burndownSeries.length === 0) return 10;
    return Math.max(
      1,
      ...burndownSeries.map((d) => Math.max(d.idealHours, d.actualHours))
    );
  }, [burndownSeries]);

  const toX = (idx: number) =>
    burndownSeries.length > 1
      ? padL + (idx / (burndownSeries.length - 1)) * plotW
      : padL + plotW / 2;

  const toY = (val: number) => padT + plotH - (val / maxY) * plotH;

  const idealPolyline = burndownSeries
    .map((d, i) => `${toX(i).toFixed(1)},${toY(d.idealHours).toFixed(1)}`)
    .join(' ');

  const actualPolyline = burndownSeries
    .map((d, i) => `${toX(i).toFixed(1)},${toY(d.actualHours).toFixed(1)}`)
    .join(' ');

  const activeTimeLogs = useMemo(() => {
    const activeIds = new Set(activeTasks.map((t) => t.id));
    return timeLogs.filter((tl) => activeProjectId === 'all' || activeIds.has(tl.taskId));
  }, [timeLogs, activeTasks, activeProjectId]);

  const focusMinutesTotal = activeTimeLogs.reduce((sum, tl) => sum + tl.minutes, 0);

  const activeProject = projects.find((p) => p.id === activeProjectId);

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full bg-[var(--bg-canvas)] overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Sprint Metrics & Capacity Analytics
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Live metrics for {activeProjectId === 'all' ? 'all workspaces' : activeProject?.name} ·{' '}
              <span className="font-mono tabular-nums">{activeMilestones.length}</span> roadmap milestones
            </p>
          </div>
          {focusMinutesTotal > 0 && (
            <div className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
              Focus sessions logged: {focusMinutesTotal}m
            </div>
          )}
        </div>

        {/* 4 Quantitative KPI Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-4">
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              Total Work Items
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-primary)] mt-1">
              {totalTasks}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              {completedTasks} completed · {inProgressTasks} in progress
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-4">
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              Completion Rate
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-primary)] mt-1">
              {completionRate}%
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              {completedSubtasks} of {allSubtasks.length} subtasks done
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-4">
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              Engineering Hours
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-primary)] mt-1">
              {totalLoggedHours}h
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              of {totalEstimatedHours}h estimated ({hoursUtilization}%)
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-4">
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              Open Urgent Items
            </span>
            <div
              className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                urgentOpenTasks > 0
                  ? 'text-[var(--state-danger)]'
                  : 'text-[var(--ink-primary)]'
              }`}
            >
              {urgentOpenTasks}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              {overdueOpenTasks} overdue across active work
            </div>
          </div>
        </div>

        {/* Live Burndown & Status Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Live SVG Burndown Curve */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="text-xs font-semibold text-[var(--ink-primary)] uppercase tracking-wider">
                  Remaining Effort Burndown
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Calculated live from task estimates, logged hours, and due dates.
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-neutral-500 shrink-0">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[var(--border-strong)] inline-block" />
                  Ideal
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[var(--accent)] inline-block" />
                  Remaining
                </span>
              </div>
            </div>

            {burndownSeries.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-xs text-neutral-400 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-md">
                Add tasks with due dates to generate the burndown curve.
              </div>
            ) : (
              <div>
                <svg
                  className="w-full h-44 overflow-visible"
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  fill="none"
                  role="img"
                  aria-label="Live remaining effort burndown chart"
                >
                  {/* Y-axis gridlines */}
                  {[0, 0.5, 1].map((ratio) => {
                    const y = padT + plotH * (1 - ratio);
                    const val = Math.round(maxY * ratio);
                    return (
                      <g key={ratio}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartW - padR}
                          y2={y}
                          stroke="currentColor"
                          className="text-neutral-100 dark:text-neutral-800"
                          strokeDasharray={ratio === 0 ? undefined : '3 3'}
                        />
                        <text
                          x={padL - 6}
                          y={y + 3}
                          textAnchor="end"
                          className="fill-neutral-400 text-[9px] font-mono"
                        >
                          {totalEstimatedHours > 0 ? `${val}h` : val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Ideal baseline */}
                  <polyline
                    points={idealPolyline}
                    stroke="currentColor"
                    className="text-neutral-300 dark:text-neutral-700"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Actual remaining curve */}
                  <polyline
                    points={actualPolyline}
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Interactive points & X-axis labels */}
                  {burndownSeries.map((pt, idx) => {
                    const cx = toX(idx);
                    const cy = toY(pt.actualHours);
                    const isHovered = hoveredPointIdx === idx;
                    return (
                      <g
                        key={pt.dateStr}
                        onMouseEnter={() => setHoveredPointIdx(idx)}
                        onMouseLeave={() => setHoveredPointIdx(null)}
                        className="cursor-pointer"
                      >
                        <circle cx={cx} cy={cy} r={12} fill="transparent" />
                        {isHovered && (
                          <circle cx={cx} cy={cy} r={7} fill="var(--accent-soft)" />
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isHovered ? 4.5 : 3}
                          fill="var(--accent)"
                          className="transition-all"
                        />
                        <text
                          x={cx}
                          y={chartH - 6}
                          textAnchor="middle"
                          className="fill-[var(--ink-muted)] text-[9px] font-mono"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Live hovered readout bar */}
                <div className="h-5 mt-1 flex items-center justify-between text-[11px] font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                  {hoveredPointIdx !== null && burndownSeries[hoveredPointIdx] ? (
                    <>
                      <span>{burndownSeries[hoveredPointIdx].dateStr}</span>
                      <span>
                        Remaining: {burndownSeries[hoveredPointIdx].actualHours}
                        {totalEstimatedHours > 0 ? 'h' : ' tasks'} · Ideal:{' '}
                        {burndownSeries[hoveredPointIdx].idealHours}
                        {totalEstimatedHours > 0 ? 'h' : ''} ({burndownSeries[hoveredPointIdx].remainingCount} open)
                      </span>
                    </>
                  ) : (
                    <>
                      <span>Hover a point to inspect checkpoint effort</span>
                      <span>
                        Remaining now:{' '}
                        {totalEstimatedHours > 0
                          ? `${Math.max(0, Number((totalEstimatedHours - totalLoggedHours).toFixed(1)))}h`
                          : `${totalTasks - completedTasks} tasks`}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Status & Priority Distribution */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-5 space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-[var(--ink-primary)] uppercase tracking-wider mb-3.5">
                Status Distribution
              </h3>
              <div className="space-y-2.5">
                {[
                  { label: 'Backlog', count: statusCounts.backlog, color: 'bg-neutral-300 dark:bg-neutral-700' },
                  { label: 'To Do', count: statusCounts.todo, color: 'bg-neutral-400 dark:bg-neutral-600' },
                  { label: 'In Progress', count: statusCounts.in_progress, color: 'bg-amber-500' },
                  { label: 'In Review', count: statusCounts.in_review, color: 'bg-indigo-500' },
                  { label: 'Completed', count: statusCounts.done, color: 'bg-emerald-500' }
                ].map((item) => {
                  const percent = totalTasks ? Math.round((item.count / totalTasks) * 100) : 0;
                  return (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-300 mb-1 font-mono tabular-nums">
                        <span>{item.label}</span>
                        <span>
                          {item.count} ({percent}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${item.color} rounded-full transition-all duration-300`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider mb-3">
                Priority Breakdown
              </h3>
              <div className="grid grid-cols-4 gap-3 text-center">
                {(
                  [
                    { key: 'urgent', label: 'Urgent', cls: 'text-rose-600 dark:text-rose-400' },
                    { key: 'high', label: 'High', cls: 'text-amber-600 dark:text-amber-400' },
                    { key: 'medium', label: 'Medium', cls: 'text-neutral-700 dark:text-neutral-300' },
                    { key: 'low', label: 'Low', cls: 'text-neutral-500 dark:text-neutral-400' }
                  ] as const
                ).map((p) => (
                  <div
                    key={p.key}
                    className="py-2 px-1 bg-neutral-50 dark:bg-neutral-800/50 rounded-md border border-neutral-100 dark:border-neutral-800"
                  >
                    <div className={`text-lg font-bold font-mono tabular-nums ${p.cls}`}>
                      {priorityCounts[p.key]}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {p.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Workload Allocation per Team Member */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-xs font-semibold text-[var(--ink-primary)] uppercase tracking-wider">
                Workload Allocation by Contributor
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Click a contributor to view their tasks on the Board.
              </p>
            </div>
            <button
              onClick={() => setTeamModalOpen(true)}
              className="text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline whitespace-nowrap"
            >
              Manage Roster ({members.length})
            </button>
          </div>

          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {members.map((member) => {
              const assigned = activeTasks.filter((t) => t.assigneeId === member.id);
              const logged = Number(
                assigned.reduce((sum, t) => sum + (t.loggedHours || 0), 0).toFixed(1)
              );
              const estimated = assigned.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
              const doneCount = assigned.filter((t) => t.status === 'done').length;
              const loadRatio =
                estimated > 0 ? Math.min(100, Math.round((logged / estimated) * 100)) : 0;

              return (
                <button
                  key={member.id}
                  onClick={() => {
                    setFilterAssignee(member.id);
                    setActiveView('board');
                  }}
                  className="w-full py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40 px-2 -mx-2 rounded-md transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-[200px]">
                    <div
                      className={`w-7 h-7 rounded-full ${member.avatarBg} text-white flex items-center justify-center text-xs font-semibold shrink-0`}
                    >
                      {member.initials}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        {member.name}
                      </h4>
                      <p className="text-[11px] text-neutral-400">{member.role}</p>
                    </div>
                  </div>

                  <div className="flex-1 max-w-xs w-full">
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-neutral-500 mb-1">
                      <span>
                        {logged}h logged / {estimated}h planned
                      </span>
                      <span>{loadRatio}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          loadRatio >= 90 ? 'bg-[var(--state-warn)]' : 'bg-[var(--accent)]'
                        }`}
                        style={{ width: `${loadRatio}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-right text-xs font-mono tabular-nums text-neutral-500 shrink-0">
                    <span>
                      {assigned.length} item{assigned.length === 1 ? '' : 's'} ({doneCount} done)
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Breakdown (when All Workspaces is active) */}
        {activeProjectId === 'all' && projects.length > 0 && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-5">
            <h3 className="text-xs font-semibold text-[var(--ink-primary)] uppercase tracking-wider mb-4">
              Project Progress Comparison
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {projects.map((proj) => {
                const pTasks = tasks.filter((t) => t.projectId === proj.id);
                const pDone = pTasks.filter((t) => t.status === 'done').length;
                const pPct = pTasks.length ? Math.round((pDone / pTasks.length) * 100) : 0;
                const pLogged = Number(
                  pTasks.reduce((s, t) => s + (t.loggedHours || 0), 0).toFixed(1)
                );
                const pEst = pTasks.reduce((s, t) => s + (t.estimatedHours || 0), 0);

                return (
                  <div
                    key={proj.id}
                    className="p-3.5 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200/80 dark:border-neutral-800 rounded-md space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: proj.color }}
                        />
                        <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                          {proj.name}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-neutral-500">
                        {pPct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pPct}%`, backgroundColor: proj.color }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-neutral-400">
                      <span>
                        {pDone}/{pTasks.length} tasks done
                      </span>
                      <span>
                        {pLogged}h / {pEst}h
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Focus Time Logs */}
        {activeTimeLogs.length > 0 && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md p-5">
            <h3 className="text-xs font-semibold text-[var(--ink-primary)] uppercase tracking-wider mb-3">
              Logged Focus Sessions
            </h3>
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {activeTimeLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] text-neutral-400 shrink-0">
                      {log.taskId}
                    </span>
                    <span className="text-neutral-800 dark:text-neutral-200 truncate">
                      {log.taskTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono tabular-nums text-[11px] text-neutral-500 shrink-0">
                    <span>{log.date}</span>
                    <span className="text-neutral-900 dark:text-neutral-100 font-semibold">
                      +{log.minutes}m
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
