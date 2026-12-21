import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { AccentTheme } from '../types';
import { X, Sun, Moon, SlidersHorizontal } from 'lucide-react';

const ACCENT_PRESETS: { id: AccentTheme; label: string; desc: string; swatch: string }[] = [
  { id: 'cobalt', label: 'Signal Cobalt', desc: 'Blueprint blue', swatch: '#1D4ED8' },
  { id: 'forest', label: 'Drafting Teal', desc: 'Calm technical green', swatch: '#0F766E' },
  { id: 'amber', label: 'Warm Ochre', desc: 'Editorial bronze', swatch: '#B45309' },
  { id: 'graphite', label: 'Pure Graphite', desc: 'High-contrast ink', swatch: '#1E293B' }
];

export const PreferencesModal: React.FC = () => {
  const {
    isPreferencesOpen,
    setPreferencesOpen,
    preferences,
    updatePreferences,
    darkMode,
    toggleDarkMode
  } = useWorkspace();

  return (
    <AnimatePresence>
      {isPreferencesOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreferencesOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="prefs-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg max-w-md w-full p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" />
                <div>
                  <h3
                    id="prefs-modal-title"
                    className="text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Workspace Preferences
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Personalize accent palette, density, and board display.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPreferencesOpen(false)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded transition-colors"
                aria-label="Close preferences"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Accent Palette */}
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Accent palette
              </span>
              <div className="grid grid-cols-2 gap-2">
                {ACCENT_PRESETS.map((opt) => {
                  const active = preferences.accentTheme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => updatePreferences({ accentTheme: opt.id })}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-md border text-left transition-all ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: opt.swatch }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--ink-primary)] truncate">
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-[var(--ink-muted)] truncate">
                          {opt.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Surface Polarity & Density */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--ink-secondary)]">
                  Surface
                </span>
                <div className="flex items-center gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md">
                  <button
                    onClick={() => darkMode && toggleDarkMode()}
                    className={`flex-1 inline-flex items-center justify-center gap-1 py-1 text-xs font-medium rounded transition-colors ${
                      !darkMode
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <Sun className="w-3 h-3" />
                    Light
                  </button>
                  <button
                    onClick={() => !darkMode && toggleDarkMode()}
                    className={`flex-1 inline-flex items-center justify-center gap-1 py-1 text-xs font-medium rounded transition-colors ${
                      darkMode
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <Moon className="w-3 h-3" />
                    Dark
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--ink-secondary)]">
                  Density
                </span>
                <div className="flex items-center gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md">
                  {(['comfortable', 'compact'] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => updatePreferences({ density: d })}
                      className={`flex-1 py-1 text-xs font-medium rounded capitalize transition-colors ${
                        preferences.density === d
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {d === 'comfortable' ? 'Roomy' : 'Compact'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Display Toggles */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
              <span className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Board card fields & launch
              </span>
              {(
                [
                  {
                    key: 'showCardTags',
                    label: 'Show tags on Kanban cards'
                  },
                  {
                    key: 'showCardSubtasks',
                    label: 'Show subtask progress counter'
                  },
                  {
                    key: 'showCardHours',
                    label: 'Show logged / estimated hours on cards'
                  },
                  {
                    key: 'startOnWorkspace',
                    label: 'Skip landing page on next visit'
                  }
                ] as const
              ).map((item) => {
                const checked = preferences[item.key];
                return (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none"
                  >
                    <span className="text-xs text-[var(--ink-secondary)]">{item.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      onClick={() => updatePreferences({ [item.key]: !checked })}
                      className={`relative w-9 h-5 rounded-full transition-colors shrink-0 ${
                        checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 550, damping: 35 }}
                        className={`block w-3.5 h-3.5 rounded-full bg-white shadow-xs mt-[3px] ${
                          checked ? 'ml-[19px]' : 'ml-[3px]'
                        }`}
                      />
                    </button>
                  </label>
                );
              })}
            </div>

            <div className="flex justify-end pt-3 border-t border-[var(--border-hairline)]">
              <button
                onClick={() => setPreferencesOpen(false)}
                className="px-4 py-1.5 text-xs font-semibold rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] transition-colors"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
