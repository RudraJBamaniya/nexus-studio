import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  Project,
  Task,
  TeamMember,
  Milestone,
  DocumentNote,
  TimeLog,
  ActiveView,
  TaskStatus,
  TaskPriority,
  ConfirmDialogState,
  AppMode,
  AuthUser,
  WorkspacePreferences
} from '../types';
import {
  SEED_PROJECTS,
  SEED_TASKS,
  SEED_MEMBERS,
  SEED_MILESTONES,
  SEED_DOCS
} from '../data/seedData';
import { soundPlayer } from '../utils/audio';
import { useAuth } from './AuthContext';

function cloneData<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

function buildInitialMembers(user: AuthUser | null): TeamMember[] {
  const base = cloneData(SEED_MEMBERS);
  if (!user) return base;
  const ownerMember: TeamMember = {
    id: user.id,
    name: user.name,
    role: 'Workspace Owner',
    email: user.email,
    avatarBg: user.avatarBg,
    initials: user.initials
  };
  return [ownerMember, ...base.filter((m) => m.id !== user.id)];
}

interface ToastItem {
  id: string;
  message: string;
  type?: 'info' | 'success' | 'warn';
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const DEFAULT_PREFERENCES: WorkspacePreferences = {
  accentTheme: 'cobalt',
  density: 'comfortable',
  showCardTags: true,
  showCardSubtasks: true,
  showCardHours: false,
  startOnWorkspace: false
};

interface WorkspaceContextType {
  projects: Project[];
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;
  tasks: Task[];
  filteredTasks: Task[];
  members: TeamMember[];
  milestones: Milestone[];
  docs: DocumentNote[];
  timeLogs: TimeLog[];
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterPriority: string;
  setFilterPriority: (priority: string) => void;
  filterStatus: string;
  setFilterStatus: (status: string) => void;
  filterAssignee: string;
  setFilterAssignee: (assignee: string) => void;
  filterTag: string;
  setFilterTag: (tag: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  isFocusTimerOpen: boolean;
  setFocusTimerOpen: (open: boolean) => void;
  activeTaskForTimer: Task | null;
  setActiveTaskForTimer: (task: Task | null) => void;
  isTaskModalOpen: boolean;
  setTaskModalOpen: (open: boolean) => void;
  editingTask: Task | null;
  setEditingTask: (task: Task | null) => void;
  isDocModalOpen: boolean;
  setDocModalOpen: (open: boolean) => void;
  editingDoc: DocumentNote | null;
  setEditingDoc: (doc: DocumentNote | null) => void;
  isTeamModalOpen: boolean;
  setTeamModalOpen: (open: boolean) => void;
  isPreferencesOpen: boolean;
  setPreferencesOpen: (open: boolean) => void;
  appMode: AppMode;
  enterWorkspace: (view?: ActiveView) => void;
  goToLanding: () => void;
  preferences: WorkspacePreferences;
  updatePreferences: (updates: Partial<WorkspacePreferences>) => void;
  isSidebarCollapsed: boolean;
  toggleSidebarCollapsed: () => void;
  isMobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  activeMemberId: string;
  setActiveMemberId: (id: string) => void;
  confirmDialog: ConfirmDialogState | null;
  requestConfirm: (config: ConfirmDialogState) => void;
  closeConfirm: () => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: 'info' | 'success' | 'warn') => void;
  createTask: (data: Partial<Task>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTaskStatus: (id: string, newStatus: TaskStatus) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  createProject: (name: string, description: string, category: string, color: string) => void;
  addMember: (data: { name: string; role: string; email: string; avatarBg: string }) => void;
  updateMember: (id: string, updates: Partial<Omit<TeamMember, 'id'>>) => void;
  deleteMember: (id: string) => void;
  createDoc: (title: string, content: string, tags: string[], projectId: string) => string;
  updateDoc: (id: string, updates: Partial<DocumentNote>) => void;
  deleteDoc: (id: string) => void;
  createMilestone: (data: {
    projectId: string;
    title: string;
    description?: string;
    targetDate: string;
    status: Milestone['status'];
    deliverables: { id: string; text: string; completed: boolean }[];
    linkedTaskIds: string[];
  }) => void;
  updateMilestone: (id: string, updates: Partial<Omit<Milestone, 'id'>>) => void;
  deleteMilestone: (id: string) => void;
  addMilestoneDeliverable: (milestoneId: string, text: string) => void;
  deleteMilestoneDeliverable: (milestoneId: string, deliverableId: string) => void;
  toggleMilestoneDeliverable: (milestoneId: string, deliverableId: string) => void;
  toggleMilestoneTaskLink: (milestoneId: string, taskId: string) => void;
  logTime: (taskId: string, minutes: number, notes?: string) => void;
  exportWorkspaceJSON: () => void;
  importWorkspaceJSON: (content: string) => boolean;
  resetToSeedData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

const GLOBAL_STORAGE_PREFIX = 'nexus_studio_v1_';

export const WorkspaceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const {
    user,
    appMode,
    pendingView,
    clearPendingView,
    requestEnterWorkspace,
    navigateToLanding
  } = useAuth();

  const STORAGE_KEY_PREFIX = user
    ? `${GLOBAL_STORAGE_PREFIX}user_${user.id}_`
    : `${GLOBAL_STORAGE_PREFIX}preview_`;

  // Projects (guard against empty/corrupt stored arrays)
  const [projects, setProjects] = useState<Project[]>(() => {
    const loaded = readStorage<Project[]>(`${STORAGE_KEY_PREFIX}projects`, []);
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : cloneData(SEED_PROJECTS);
  });

  const [activeProjectId, setActiveProjectId] = useState<string>('all');

  // Members (editable, local-first, always at least one member)
  const [members, setMembers] = useState<TeamMember[]>(() => {
    const loaded = readStorage<TeamMember[]>(`${STORAGE_KEY_PREFIX}members`, []);
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : buildInitialMembers(user);
  });

  const [activeMemberId, setActiveMemberId] = useState<string>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}active_member`);
    const loadedMembers = readStorage<TeamMember[]>(`${STORAGE_KEY_PREFIX}members`, []);
    const pool =
      Array.isArray(loadedMembers) && loadedMembers.length > 0
        ? loadedMembers
        : buildInitialMembers(user);
    return saved && pool.some((m) => m.id === saved) ? saved : pool[0].id;
  });

  // Tasks
  const [tasks, setTasks] = useState<Task[]>(() => {
    const loaded = readStorage<Task[] | null>(`${STORAGE_KEY_PREFIX}tasks`, null);
    return Array.isArray(loaded) ? loaded : cloneData(SEED_TASKS);
  });

  // Milestones (ensure linkedTaskIds exists for older localStorage payloads)
  const [milestones, setMilestones] = useState<Milestone[]>(() => {
    const loaded = readStorage<Milestone[] | null>(`${STORAGE_KEY_PREFIX}milestones`, null);
    const source = Array.isArray(loaded) ? loaded : cloneData(SEED_MILESTONES);
    return source.map((m) => ({
      ...m,
      linkedTaskIds: Array.isArray(m.linkedTaskIds) ? m.linkedTaskIds : []
    }));
  });

  // Docs
  const [docs, setDocs] = useState<DocumentNote[]>(() => {
    const loaded = readStorage<DocumentNote[] | null>(`${STORAGE_KEY_PREFIX}docs`, null);
    return Array.isArray(loaded) ? loaded : cloneData(SEED_DOCS);
  });

  // Time Logs
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>(() => {
    const loaded = readStorage<TimeLog[]>(`${STORAGE_KEY_PREFIX}timelogs`, []);
    return Array.isArray(loaded) ? loaded : [];
  });

  // UI State
  const [activeView, setActiveView] = useState<ActiveView>(() => pendingView || 'board');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterAssignee, setFilterAssignee] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('all');

  // Dark mode is shared across landing, auth, and workspace so polarity stays seamless
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${GLOBAL_STORAGE_PREFIX}dark_mode`);
    return saved !== null ? saved === 'true' : false;
  });

  const [preferences, setPreferences] = useState<WorkspacePreferences>(() => {
    const saved = readStorage<Partial<WorkspacePreferences>>(
      `${STORAGE_KEY_PREFIX}preferences`,
      {}
    );
    return { ...DEFAULT_PREFERENCES, ...saved };
  });

  const [isSidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}sidebar_collapsed`);
    return saved === 'true';
  });

  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isFocusTimerOpen, setFocusTimerOpen] = useState(false);
  const [activeTaskForTimer, setActiveTaskForTimer] = useState<Task | null>(null);

  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isDocModalOpen, setDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentNote | null>(null);

  const [isTeamModalOpen, setTeamModalOpen] = useState(false);
  const [isPreferencesOpen, setPreferencesOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}projects`, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}members`, JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}active_member`, activeMemberId);
  }, [activeMemberId]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}tasks`, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}milestones`, JSON.stringify(milestones));
  }, [milestones]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}docs`, JSON.stringify(docs));
  }, [docs]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}timelogs`, JSON.stringify(timeLogs));
  }, [timeLogs]);

  useEffect(() => {
    if (pendingView && appMode === 'workspace') {
      setActiveView(pendingView);
      clearPendingView();
    }
  }, [pendingView, appMode, clearPendingView]);

  useEffect(() => {
    localStorage.setItem(`${GLOBAL_STORAGE_PREFIX}dark_mode`, String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}preferences`, JSON.stringify(preferences));
    document.documentElement.setAttribute('data-accent', preferences.accentTheme);
  }, [preferences, STORAGE_KEY_PREFIX]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}sidebar_collapsed`, String(isSidebarCollapsed));
  }, [isSidebarCollapsed, STORAGE_KEY_PREFIX]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (confirmDialog) {
          setConfirmDialog(null);
        } else if (isPreferencesOpen) {
          setPreferencesOpen(false);
        } else if (isCommandPaletteOpen) {
          setCommandPaletteOpen(false);
        } else if (isTeamModalOpen) {
          setTeamModalOpen(false);
        } else if (isTaskModalOpen) {
          setTaskModalOpen(false);
        } else if (isDocModalOpen) {
          setDocModalOpen(false);
        } else if (isFocusTimerOpen) {
          setFocusTimerOpen(false);
        } else if (isMobileSidebarOpen) {
          setMobileSidebarOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    confirmDialog,
    isPreferencesOpen,
    isCommandPaletteOpen,
    isTeamModalOpen,
    isTaskModalOpen,
    isDocModalOpen,
    isFocusTimerOpen,
    isMobileSidebarOpen
  ]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const enterWorkspace = (view?: ActiveView) => {
    if (user && view) setActiveView(view);
    requestEnterWorkspace(view);
  };

  const goToLanding = () => {
    navigateToLanding();
  };

  const updatePreferences = (updates: Partial<WorkspacePreferences>) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
  };

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  const requestConfirm = (config: ConfirmDialogState) => {
    setConfirmDialog(config);
  };

  const closeConfirm = () => {
    setConfirmDialog(null);
  };

  const showToast = (message: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (activeProjectId !== 'all' && task.projectId !== activeProjectId) {
        return false;
      }
      if (filterPriority !== 'all' && task.priority !== filterPriority) {
        return false;
      }
      if (filterStatus !== 'all' && task.status !== filterStatus) {
        return false;
      }
      if (filterAssignee !== 'all' && task.assigneeId !== filterAssignee) {
        return false;
      }
      if (filterTag !== 'all' && !(task.tags || []).includes(filterTag)) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description.toLowerCase().includes(query);
        const matchesId = task.id.toLowerCase().includes(query);
        const matchesTags = (task.tags || []).some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesId && !matchesTags) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, activeProjectId, filterPriority, filterStatus, filterAssignee, filterTag, searchQuery]);

  // Task actions
  const createTask = (data: Partial<Task>) => {
    const targetProject = projects.find((p) => p.id === (data.projectId || (activeProjectId !== 'all' ? activeProjectId : projects[0].id))) || projects[0];
    const projectCode = targetProject.code || 'NEX';
    const existingIds = new Set(tasks.map((t) => t.id));
    let nextNum = Math.floor(100 + Math.random() * 900);
    while (existingIds.has(`${projectCode}-${nextNum}`)) {
      nextNum = Math.floor(100 + Math.random() * 900);
    }
    const newTask: Task = {
      id: `${projectCode}-${nextNum}`,
      projectId: targetProject.id,
      title: data.title || 'Untitled Task',
      description: data.description || '',
      status: (data.status as TaskStatus) || 'todo',
      priority: (data.priority as TaskPriority) || 'medium',
      assigneeId: data.assigneeId || members[0].id,
      dueDate: data.dueDate || new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
      estimatedHours: Number(data.estimatedHours) || 8,
      loggedHours: 0,
      tags: data.tags && data.tags.length > 0 ? data.tags : ['General'],
      subtasks: data.subtasks || [],
      createdAt: new Date().toISOString().split('T')[0]
    };

    setTasks((prev) => [newTask, ...prev]);
    showToast(`Created task ${newTask.id}`, 'success');
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
    showToast(`Task ${id} updated`, 'info');
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setMilestones((prev) =>
      prev.map((m) =>
        m.linkedTaskIds.includes(id)
          ? { ...m, linkedTaskIds: m.linkedTaskIds.filter((tid) => tid !== id) }
          : m
      )
    );
    if (activeTaskForTimer?.id === id) {
      setActiveTaskForTimer(null);
    }
    if (editingTask?.id === id) {
      setEditingTask(null);
      setTaskModalOpen(false);
    }
    showToast(`Deleted task ${id}`, 'warn');
  };

  const moveTaskStatus = (id: string, newStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
    const statusLabels: Record<TaskStatus, string> = {
      backlog: 'Backlog',
      todo: 'To Do',
      in_progress: 'In Progress',
      in_review: 'In Review',
      done: 'Completed'
    };
    showToast(`Moved to ${statusLabels[newStatus]}`, 'info');
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const updatedSubtasks = t.subtasks.map((st) =>
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        return { ...t, subtasks: updatedSubtasks };
      })
    );
  };

  const createProject = (name: string, description: string, category: string, color: string) => {
    const words = name.trim().split(/\s+/);
    const code = words.map((w) => w[0]).join('').toUpperCase().substring(0, 3) || 'PRJ';
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name,
      code,
      description,
      category: category || 'General',
      color: color || '#3B82F6',
      dueDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]
    };
    setProjects((prev) => [...prev, newProject]);
    setActiveProjectId(newProject.id);
    showToast(`Created project ${name}`, 'success');
  };

  const addMember = (data: { name: string; role: string; email: string; avatarBg: string }) => {
    const newMember: TeamMember = {
      id: `m-${Date.now()}`,
      name: data.name.trim(),
      role: data.role.trim() || 'Team Member',
      email: data.email.trim(),
      avatarBg: data.avatarBg || 'bg-indigo-600',
      initials: computeInitials(data.name)
    };
    setMembers((prev) => [...prev, newMember]);
    showToast(`Added ${newMember.name} to team`, 'success');
  };

  const updateMember = (id: string, updates: Partial<Omit<TeamMember, 'id'>>) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextName = updates.name !== undefined ? updates.name.trim() : m.name;
        return {
          ...m,
          ...updates,
          name: nextName,
          initials: computeInitials(nextName)
        };
      })
    );
    showToast('Updated team member', 'success');
  };

  const deleteMember = (id: string) => {
    if (members.length <= 1) {
      showToast('Workspace requires at least one team member', 'warn');
      return;
    }
    const fallback = members.find((m) => m.id !== id)!;
    const removed = members.find((m) => m.id === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setTasks((prev) => prev.map((t) => (t.assigneeId === id ? { ...t, assigneeId: fallback.id } : t)));
    setDocs((prev) => prev.map((d) => (d.authorId === id ? { ...d, authorId: fallback.id } : d)));
    if (activeMemberId === id) setActiveMemberId(fallback.id);
    if (filterAssignee === id) setFilterAssignee('all');
    showToast(`Removed ${removed?.name || 'member'} (reassigned work to ${fallback.name})`, 'warn');
  };

  const createDoc = (title: string, content: string, tags: string[], projectId: string): string => {
    const id = `doc-${Date.now()}`;
    const newDoc: DocumentNote = {
      id,
      projectId: projectId && projectId !== 'all' ? projectId : projects[0].id,
      title,
      content,
      tags: tags.length ? tags : ['General'],
      isPinned: false,
      authorId: activeMemberId || members[0].id,
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setDocs((prev) => [newDoc, ...prev]);
    showToast(`Saved note "${title}"`, 'success');
    return id;
  };

  const updateDoc = (id: string, updates: Partial<DocumentNote>) => {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : d))
    );
    showToast('Document saved', 'success');
  };

  const deleteDoc = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    showToast('Document deleted', 'warn');
  };

  const createMilestone = (data: {
    projectId: string;
    title: string;
    description?: string;
    targetDate: string;
    status: Milestone['status'];
    deliverables: { id: string; text: string; completed: boolean }[];
    linkedTaskIds: string[];
  }) => {
    const newMilestone: Milestone = {
      id: `ms-${Date.now()}`,
      projectId: data.projectId || projects[0].id,
      title: data.title.trim(),
      description: data.description?.trim() || '',
      targetDate: data.targetDate,
      status: data.status,
      deliverables: data.deliverables,
      linkedTaskIds: data.linkedTaskIds
    };
    setMilestones((prev) => [...prev, newMilestone]);
    showToast(`Created milestone "${newMilestone.title}"`, 'success');
  };

  const updateMilestone = (id: string, updates: Partial<Omit<Milestone, 'id'>>) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
    showToast('Milestone updated', 'success');
  };

  const deleteMilestone = (id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    showToast('Milestone deleted', 'warn');
  };

  const addMilestoneDeliverable = (milestoneId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== milestoneId) return m;
        return {
          ...m,
          status: m.status === 'completed' ? 'on_track' : m.status,
          deliverables: [
            ...m.deliverables,
            { id: `del-${Date.now()}`, text: trimmed, completed: false }
          ]
        };
      })
    );
    showToast('Added acceptance criterion', 'success');
  };

  const deleteMilestoneDeliverable = (milestoneId: string, deliverableId: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== milestoneId) return m;
        const remaining = m.deliverables.filter((d) => d.id !== deliverableId);
        return { ...m, deliverables: remaining };
      })
    );
  };

  const toggleMilestoneDeliverable = (milestoneId: string, deliverableId: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== milestoneId) return m;
        const updated = m.deliverables.map((d) =>
          d.id === deliverableId ? { ...d, completed: !d.completed } : d
        );
        const allDeliverablesDone = updated.length > 0 && updated.every((d) => d.completed);
        return {
          ...m,
          deliverables: updated,
          status: allDeliverablesDone ? 'completed' : m.status === 'completed' ? 'on_track' : m.status
        };
      })
    );
  };

  const toggleMilestoneTaskLink = (milestoneId: string, taskId: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== milestoneId) return m;
        const exists = m.linkedTaskIds.includes(taskId);
        return {
          ...m,
          linkedTaskIds: exists
            ? m.linkedTaskIds.filter((id) => id !== taskId)
            : [...m.linkedTaskIds, taskId]
        };
      })
    );
  };

  const logTime = (taskId: string, minutes: number, notes?: string) => {
    const task = tasks.find((t) => t.id === taskId);
    const log: TimeLog = {
      id: `tl-${Date.now()}`,
      taskId,
      taskTitle: task ? task.title : 'Focus Session',
      minutes,
      date: new Date().toISOString().split('T')[0],
      notes: notes || 'Completed Pomodoro focus session'
    };
    setTimeLogs((prev) => [log, ...prev]);

    if (task) {
      const addedHours = Number((minutes / 60).toFixed(1));
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, loggedHours: Number((t.loggedHours + addedHours).toFixed(1)) } : t
        )
      );
    }
    soundPlayer.playComplete();
    showToast(`Logged ${minutes}m focus time`, 'success');
  };

  const exportWorkspaceJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      projects,
      members,
      tasks,
      milestones,
      docs,
      timeLogs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-workspace-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Workspace exported successfully', 'success');
  };

  const importWorkspaceJSON = (content: string): boolean => {
    try {
      const parsed = JSON.parse(content);
      if (
        Array.isArray(parsed.projects) &&
        parsed.projects.length > 0 &&
        Array.isArray(parsed.tasks)
      ) {
        setProjects(parsed.projects);
        setTasks(parsed.tasks);
        setActiveProjectId('all');
        if (Array.isArray(parsed.members) && parsed.members.length > 0) {
          setMembers(parsed.members);
          setActiveMemberId(parsed.members[0].id);
        }
        if (Array.isArray(parsed.milestones)) {
          setMilestones(
            parsed.milestones.map((m: Milestone) => ({
              ...m,
              linkedTaskIds: Array.isArray(m.linkedTaskIds) ? m.linkedTaskIds : []
            }))
          );
        }
        if (Array.isArray(parsed.docs)) setDocs(parsed.docs);
        if (Array.isArray(parsed.timeLogs)) setTimeLogs(parsed.timeLogs);
        showToast('Workspace data imported successfully', 'success');
        return true;
      }
      showToast('Invalid workspace schema format', 'warn');
      return false;
    } catch {
      showToast('Error parsing JSON file', 'warn');
      return false;
    }
  };

  const resetToSeedData = () => {
    const initialMembers = buildInitialMembers(user);
    setProjects(cloneData(SEED_PROJECTS));
    setMembers(initialMembers);
    setActiveMemberId(initialMembers[0].id);
    setTasks(cloneData(SEED_TASKS));
    setMilestones(cloneData(SEED_MILESTONES));
    setDocs(cloneData(SEED_DOCS));
    setTimeLogs([]);
    setActiveProjectId('all');
    setFilterPriority('all');
    setFilterStatus('all');
    setFilterAssignee('all');
    setFilterTag('all');
    setSearchQuery('');
    showToast('Reset workspace to sample state', 'info');
  };

  return (
    <WorkspaceContext.Provider
      value={{
        projects,
        activeProjectId,
        setActiveProjectId,
        tasks,
        filteredTasks,
        members,
        milestones,
        docs,
        timeLogs,
        activeView,
        setActiveView,
        searchQuery,
        setSearchQuery,
        filterPriority,
        setFilterPriority,
        filterStatus,
        setFilterStatus,
        filterAssignee,
        setFilterAssignee,
        filterTag,
        setFilterTag,
        darkMode,
        toggleDarkMode,
        isCommandPaletteOpen,
        setCommandPaletteOpen,
        isFocusTimerOpen,
        setFocusTimerOpen,
        activeTaskForTimer,
        setActiveTaskForTimer,
        isTaskModalOpen,
        setTaskModalOpen,
        editingTask,
        setEditingTask,
        isDocModalOpen,
        setDocModalOpen,
        editingDoc,
        setEditingDoc,
        isTeamModalOpen,
        setTeamModalOpen,
        isPreferencesOpen,
        setPreferencesOpen,
        appMode,
        enterWorkspace,
        goToLanding,
        preferences,
        updatePreferences,
        isSidebarCollapsed,
        toggleSidebarCollapsed,
        isMobileSidebarOpen,
        setMobileSidebarOpen,
        activeMemberId,
        setActiveMemberId,
        confirmDialog,
        requestConfirm,
        closeConfirm,
        toasts,
        showToast,
        createTask,
        updateTask,
        deleteTask,
        moveTaskStatus,
        toggleSubtask,
        createProject,
        addMember,
        updateMember,
        deleteMember,
        createDoc,
        updateDoc,
        deleteDoc,
        createMilestone,
        updateMilestone,
        deleteMilestone,
        addMilestoneDeliverable,
        deleteMilestoneDeliverable,
        toggleMilestoneDeliverable,
        toggleMilestoneTaskLink,
        logTime,
        exportWorkspaceJSON,
        importWorkspaceJSON,
        resetToSeedData
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
