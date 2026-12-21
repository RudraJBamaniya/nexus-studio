import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { AlertTriangle, X } from 'lucide-react';

export const ConfirmDialog: React.FC = () => {
  const { confirmDialog, closeConfirm } = useWorkspace();

  const handleConfirm = () => {
    if (!confirmDialog) return;
    const action = confirmDialog.onConfirm;
    closeConfirm();
    action();
  };

  return (
    <AnimatePresence>
      {confirmDialog && (
        <motion.div
          key="confirm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeConfirm}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          <motion.div
            key="confirm-panel"
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-md max-w-sm w-full p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                {confirmDialog.destructive && (
                  <div className="w-8 h-8 rounded bg-[color-mix(in_srgb,var(--state-danger)_12%,transparent)] text-[var(--state-danger)] flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                )}
                <h3
                  id="confirm-dialog-title"
                  className="text-sm font-semibold text-[var(--ink-primary)]"
                >
                  {confirmDialog.title}
                </h3>
              </div>
              <button
                onClick={closeConfirm}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded transition-colors"
                aria-label="Close confirmation dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed mb-5">
              {confirmDialog.description}
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={closeConfirm}
                className="px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] rounded transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  confirmDialog.destructive
                    ? 'bg-[var(--state-danger)] hover:opacity-90 text-white'
                    : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)]'
                }`}
              >
                {confirmDialog.confirmLabel || 'Confirm'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
