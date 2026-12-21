export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  avatarBg: string;
  initials: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: string;
  estimatedHours: number;
  loggedHours: number;
  tags: string[];
  subtasks: Subtask[];
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  description: string;
  category: string;
  color: string;
  dueDate: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  targetDate: string;
  status: 'on_track' | 'at_risk' | 'completed';
  deliverables: { id: string; text: string; completed: boolean }[];
  linkedTaskIds: string[];
}

export interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export interface DocumentNote {
  id: string;
  projectId: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  authorId: string;
  updatedAt: string;
}

export interface TimeLog {
  id: string;
  taskId: string;
  taskTitle: string;
  minutes: number;
  date: string;
  notes: string;
}

export type ActiveView = 'board' | 'spreadsheet' | 'roadmap' | 'docs' | 'analytics';

export type AppMode = 'landing' | 'auth' | 'workspace';

export type AuthTab = 'login' | 'signup';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarBg: string;
  createdAt: string;
}

export interface StoredAccountRecord extends AuthUser {
  salt: string;
  passwordHash: string;
}

export type AccentTheme = 'cobalt' | 'forest' | 'amber' | 'graphite';

export type DensityMode = 'comfortable' | 'compact';

export interface WorkspacePreferences {
  accentTheme: AccentTheme;
  density: DensityMode;
  showCardTags: boolean;
  showCardSubtasks: boolean;
  showCardHours: boolean;
  startOnWorkspace: boolean;
}
