import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  ActiveView,
  AppMode,
  AuthTab,
  AuthUser,
  StoredAccountRecord,
  WorkspacePreferences
} from '../types';
import {
  computeInitials,
  generateAccountId,
  generateSalt,
  hashPassword,
  pickAvatarColor,
  verifyPassword
} from '../utils/authCrypto';

const STORAGE_PREFIX = 'nexus_studio_v1_';
const ACCOUNTS_KEY = `${STORAGE_PREFIX}auth_accounts`;
const SESSION_KEY = `${STORAGE_PREFIX}auth_session`;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  appMode: AppMode;
  authTab: AuthTab;
  setAuthTab: (tab: AuthTab) => void;
  pendingView: ActiveView | null;
  clearPendingView: () => void;
  accountCount: number;
  openAuth: (tab?: AuthTab, targetView?: ActiveView) => void;
  requestEnterWorkspace: (view?: ActiveView) => void;
  navigateToLanding: () => void;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function toPublicUser(record: StoredAccountRecord): AuthUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    initials: record.initials,
    avatarBg: record.avatarBg,
    createdAt: record.createdAt
  };
}

function readAccounts(): StoredAccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredAccountRecord =>
        item &&
        typeof item.id === 'string' &&
        typeof item.email === 'string' &&
        typeof item.name === 'string' &&
        typeof item.salt === 'string' &&
        typeof item.passwordHash === 'string'
    );
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccountRecord[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function readInitialUser(): AuthUser | null {
  try {
    const sessionId = localStorage.getItem(SESSION_KEY);
    if (!sessionId) return null;
    const match = readAccounts().find((acc) => acc.id === sessionId);
    return match ? toPublicUser(match) : null;
  } catch {
    return null;
  }
}

function userPrefersDirectWorkspace(userId: string): boolean {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}user_${userId}_preferences`);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<WorkspacePreferences>;
    return parsed.startOnWorkspace === true;
  } catch {
    return false;
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => readInitialUser());
  const [accountCount, setAccountCount] = useState<number>(() => readAccounts().length);
  const [appMode, setAppMode] = useState<AppMode>(() => {
    const initialUser = readInitialUser();
    if (initialUser && userPrefersDirectWorkspace(initialUser.id)) {
      return 'workspace';
    }
    return 'landing';
  });
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [pendingView, setPendingView] = useState<ActiveView | null>(null);

  // Clear orphaned session pointer if stored account no longer exists
  useEffect(() => {
    try {
      const sessionId = localStorage.getItem(SESSION_KEY);
      if (sessionId && !user) {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [user]);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuth = useCallback((tab: AuthTab = 'login', targetView?: ActiveView) => {
    setAuthTab(tab);
    if (targetView) setPendingView(targetView);
    setAppMode('auth');
    scrollTop();
  }, []);

  const requestEnterWorkspace = useCallback(
    (view?: ActiveView) => {
      if (view) setPendingView(view);
      if (user) {
        setAppMode('workspace');
      } else {
        setAuthTab(readAccounts().length > 0 ? 'login' : 'signup');
        setAppMode('auth');
      }
      scrollTop();
    },
    [user]
  );

  const navigateToLanding = useCallback(() => {
    setAppMode('landing');
    scrollTop();
  }, []);

  const clearPendingView = useCallback(() => {
    setPendingView(null);
  }, []);

  const register = useCallback(
    async (rawName: string, rawEmail: string, password: string): Promise<AuthResult> => {
      const name = rawName.trim();
      const email = rawEmail.trim().toLowerCase();

      if (name.length < 2) {
        return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
      }
      if (!EMAIL_REGEX.test(email)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (password.length < 8) {
        return { ok: false, error: 'Password must be at least 8 characters long.' };
      }

      const accounts = readAccounts();
      if (accounts.some((acc) => acc.email === email)) {
        return {
          ok: false,
          error: 'An account with this email already exists on this browser.'
        };
      }

      try {
        const salt = generateSalt();
        const passwordHash = await hashPassword(password, salt);
        const record: StoredAccountRecord = {
          id: generateAccountId(),
          name,
          email,
          initials: computeInitials(name),
          avatarBg: pickAvatarColor(email),
          createdAt: new Date().toISOString().split('T')[0],
          salt,
          passwordHash
        };

        const updated = [...accounts, record];
        saveAccounts(updated);
        localStorage.setItem(SESSION_KEY, record.id);

        setAccountCount(updated.length);
        setUser(toPublicUser(record));
        setAppMode('workspace');
        scrollTop();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to create account right now.'
        };
      }
    },
    []
  );

  const login = useCallback(
    async (rawEmail: string, password: string): Promise<AuthResult> => {
      const email = rawEmail.trim().toLowerCase();
      if (!EMAIL_REGEX.test(email) || !password) {
        return { ok: false, error: 'Invalid email or password.' };
      }

      const accounts = readAccounts();
      const match = accounts.find((acc) => acc.email === email);
      if (!match) {
        return { ok: false, error: 'Invalid email or password.' };
      }

      try {
        const valid = await verifyPassword(password, match.salt, match.passwordHash);
        if (!valid) {
          return { ok: false, error: 'Invalid email or password.' };
        }

        localStorage.setItem(SESSION_KEY, match.id);
        setUser(toPublicUser(match));
        setAppMode('workspace');
        scrollTop();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to sign in right now.'
        };
      }
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setPendingView(null);
    setAppMode('landing');
    scrollTop();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        appMode,
        authTab,
        setAuthTab,
        pendingView,
        clearPendingView,
        accountCount,
        openAuth,
        requestEnterWorkspace,
        navigateToLanding,
        register,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
