import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkspace } from '../context/WorkspaceContext';
import { CheckCircle, AlertTriangle, Info } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts } = useWorkspace();

  return (
    <div
      className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 max-w-sm pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-[var(--ink-primary)] text-[var(--bg-surface)] px-3.5 py-2.5 rounded-md shadow-xl flex items-center gap-2.5 text-xs font-medium"
          >
            {toast.type === 'success' && (
              <CheckCircle className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            )}
            {toast.type === 'warn' && (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            )}
            {(!toast.type || toast.type === 'info') && (
              <Info className="w-3.5 h-3.5 opacity-70 shrink-0" />
            )}
            <span className="leading-tight">{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
