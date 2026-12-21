import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { X, Play, Pause, RotateCcw, Check, Clock } from 'lucide-react';
import { soundPlayer } from '../utils/audio';

export const FocusTimerModal: React.FC = () => {
  const {
    isFocusTimerOpen,
    setFocusTimerOpen,
    activeTaskForTimer,
    tasks,
    logTime,
    timeLogs
  } = useWorkspace();

  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(activeTaskForTimer?.id || tasks[0]?.id || '');

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeTaskForTimer) {
      setSelectedTaskId(activeTaskForTimer.id);
    } else if (!selectedTaskId || !tasks.some((t) => t.id === selectedTaskId)) {
      setSelectedTaskId(tasks[0]?.id || '');
    }
  }, [activeTaskForTimer, tasks, selectedTaskId]);

  const handleComplete = useCallback(() => {
    setIsRunning(false);
    if (mode === 'focus' && selectedTaskId) {
      // logTime plays the completion chime once
      logTime(selectedTaskId, durationMinutes, 'Focus session successfully completed');
    } else {
      soundPlayer.playComplete();
    }
    setTimeLeft(durationMinutes * 60);
  }, [mode, selectedTaskId, durationMinutes, logTime]);

  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  // Trigger completion outside the state updater to avoid stale closures and StrictMode double-invocations
  useEffect(() => {
    if (isRunning && timeLeft === 0) {
      handleComplete();
    }
  }, [isRunning, timeLeft, handleComplete]);

  const handleStart = () => {
    if (timeLeft === 0) setTimeLeft(durationMinutes * 60);
    soundPlayer.playStart();
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = (mins = durationMinutes) => {
    setIsRunning(false);
    setTimeLeft(mins * 60);
  };

  const handleSetMode = (newMode: 'focus' | 'break') => {
    setMode(newMode);
    const mins = newMode === 'focus' ? 25 : 5;
    setDurationMinutes(mins);
    handleReset(mins);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const totalSecs = Math.max(1, durationMinutes * 60);
  const progressRatio = timeLeft / totalSecs;
  const strokeDashoffset = 440 * (1 - progressRatio);

  return (
    <AnimatePresence>
      {isFocusTimerOpen && (
        <motion.div
          key="focus-timer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFocusTimerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Deep Work Session Timer"
        >
          <motion.div
            key="focus-timer-panel"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[var(--bg-surface)] rounded-md border border-[var(--border-hairline)] max-w-sm w-full p-6 shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="w-full flex items-center justify-between pb-3 border-b border-[var(--border-hairline)] mb-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Deep Work Session</span>
              </div>
              <button
                onClick={() => setFocusTimerOpen(false)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded transition-colors"
                aria-label="Close timer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Selector Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-md mb-6">
              {(['focus', 'break'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => handleSetMode(m)}
                  className={`relative px-3 py-1 text-xs font-medium rounded transition-colors ${
                    mode === m
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {mode === m && (
                    <motion.span
                      layoutId="timer-mode-indicator"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{m === 'focus' ? '25m Focus' : '5m Rest'}</span>
                </button>
              ))}
            </div>

            {/* Circular Countdown Progress Ring */}
            <div className="relative w-44 h-44 flex items-center justify-center mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="var(--border-hairline)"
                  strokeWidth="5"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke={mode === 'focus' ? 'var(--accent)' : 'var(--state-success)'}
                  strokeWidth="5"
                  strokeDasharray="440"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-500"
                />
              </svg>

              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold font-mono tabular-nums text-[var(--ink-primary)]">
                  {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] mt-0.5">
                  {mode}
                </span>
              </div>
            </div>

            {/* Task Assignment Dropdown */}
            <div className="w-full mb-6">
              <label className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1.5 text-center">
                Logging hours to work item
              </label>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                disabled={tasks.length === 0}
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded text-[var(--ink-primary)] truncate focus:outline-none focus:border-[var(--accent)]"
              >
                {tasks.length === 0 ? (
                  <option value="">No tasks available</option>
                ) : (
                  tasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id}: {t.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => handleReset()}
                className="p-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded-full hover:bg-[var(--bg-hover)] transition-colors"
                title="Reset Timer"
                aria-label="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {isRunning ? (
                <button
                  onClick={handlePause}
                  className="w-12 h-12 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] flex items-center justify-center shadow-md transition-transform active:scale-95"
                  aria-label="Pause Timer"
                >
                  <Pause className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={handleStart}
                  className="w-12 h-12 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] flex items-center justify-center shadow-md transition-transform active:scale-95"
                  aria-label="Start Timer"
                >
                  <Play className="w-5 h-5 ml-0.5" />
                </button>
              )}

              <button
                onClick={handleComplete}
                disabled={mode === 'focus' && !selectedTaskId}
                className="p-2 text-[var(--ink-muted)] hover:text-[var(--state-success)] disabled:opacity-30 rounded-full hover:bg-[var(--bg-hover)] transition-colors"
                title="Complete & Log Session"
                aria-label="Complete and Log Session"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>

            {/* Recent Session Logs */}
            {timeLogs.length > 0 && (
              <div className="w-full pt-3 border-t border-[var(--border-hairline)] text-[11px] text-[var(--ink-muted)]">
                <span className="block mb-1.5 text-[var(--ink-secondary)] font-medium">
                  Recent sessions
                </span>
                <div className="max-h-20 overflow-y-auto space-y-1">
                  {timeLogs.slice(0, 3).map((tl) => (
                    <div key={tl.id} className="flex justify-between font-mono tabular-nums">
                      <span className="truncate max-w-[190px]">{tl.taskTitle}</span>
                      <span className="text-[var(--accent)]">+{tl.minutes}m</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
