/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { LandingPage } from './components/LandingPage';
import { AuthView } from './components/AuthView';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { KanbanBoard } from './components/KanbanBoard';
import { SpreadsheetView } from './components/SpreadsheetView';
import { RoadmapView } from './components/RoadmapView';
import { DocsHub } from './components/DocsHub';
import { AnalyticsView } from './components/AnalyticsView';
import { TaskModal } from './components/TaskModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { CommandPalette } from './components/CommandPalette';
import { ToastContainer } from './components/Toast';
import { ConfirmDialog } from './components/ConfirmDialog';
import { TeamRosterModal } from './components/TeamRosterModal';
import { PreferencesModal } from './components/PreferencesModal';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const AppContent: React.FC = () => {
  const { activeView, appMode } = useWorkspace();
  const { user } = useAuth();

  return (
    <>
      <AnimatePresence mode="wait">
        {appMode === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <LandingPage />
          </motion.div>
        )}

        {appMode === 'auth' && !user && (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <AuthView />
          </motion.div>
        )}

        {(appMode === 'workspace' || (appMode === 'auth' && user)) && (
          <motion.div
            key={`workspace-${user?.id ?? 'active'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors overflow-hidden"
          >
            <Header />

            <div className="flex-1 flex overflow-hidden">
              <Sidebar />

              <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeView}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="flex-1 flex flex-col min-w-0 h-full overflow-hidden"
                  >
                    {activeView === 'board' && <KanbanBoard />}
                    {activeView === 'spreadsheet' && <SpreadsheetView />}
                    {activeView === 'roadmap' && <RoadmapView />}
                    {activeView === 'docs' && <DocsHub />}
                    {activeView === 'analytics' && <AnalyticsView />}
                  </motion.div>
                </AnimatePresence>
              </main>
            </div>

            <TaskModal />
            <FocusTimerModal />
            <TeamRosterModal />
            <PreferencesModal />
            <CommandPalette />
            <ConfirmDialog />
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer />
    </>
  );
};

const ScopedWorkspace: React.FC = () => {
  const { user } = useAuth();
  return (
    <WorkspaceProvider key={user ? `user-${user.id}` : 'preview'}>
      <AppContent />
    </WorkspaceProvider>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ScopedWorkspace />
      </AuthProvider>
    </MotionConfig>
  );
}
