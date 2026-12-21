# Nexus Studio

A local-first engineering workspace built with React, TypeScript, Vite, Tailwind CSS v4, and Motion. It includes a landing page, local email/password authentication with per-account isolated workspaces, and five synchronized views: **Kanban Board**, **Work Ledger**, **Sprint Roadmap**, **Docs & RFCs**, and **Workload Analytics**.

All accounts and workspace records live in the browser via `localStorage` with JSON export/import and sample data reset built in. No backend server, external database, or API keys are required to run the app locally.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Scripts](#scripts)
- [Project Structure](#project-structure)
- [Local Authentication & Security Notes](#local-authentication--security-notes)
- [Architecture Overview](#architecture-overview)
  - [Entry Flow & App Modes](#entry-flow--app-modes)
  - [State Management (`AuthContext` & `WorkspaceContext`)](#state-management-authcontext--workspacecontext)
  - [Data Models](#data-models)
  - [Persistence (`localStorage`)](#persistence-localstorage)
- [Features & Views](#features--views)
- [Theming & Design Tokens](#theming--design-tokens)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [GitHub Actions CI & Contributing](#github-actions-ci--contributing)
- [Environment & Build Notes](#environment--build-notes)
- [Extending the Codebase](#extending-the-codebase)

---

## Tech Stack

| Layer | Technology | Version |
| --- | --- | --- |
| UI Framework | React | `^19.0.1` |
| Language | TypeScript | `^7.0.2` |
| Bundler / Dev Server | Vite | `^8.3.0` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | `^4.3.3` |
| Motion / Transitions | `motion` (`motion/react`) | `^12.23.24` |
| Icons | `lucide-react` | `^0.546.0` |
| Password Hashing | Web Crypto API (`PBKDF2` + `SHA-256`) | Native browser API |
| Audio Cues | Web Audio API (`src/utils/audio.ts`) | Native browser API |
| Fonts | `IBM Plex Sans`, `IBM Plex Mono` | Google Fonts (`index.html`) |

> **Note on template dependencies:** `package.json` also lists `@google/genai`, `express`, `dotenv`, and `tsx` from the starter template. The current `src/` code is purely client-side and does not import or run them.

---

## Quick Start

```bash
# Windows shortcut (auto-installs dependencies if needed and opens browser)
start.cmd

# Or manually:
# 1. Install dependencies
npm install

# 2. Start the development server on http://localhost:3000
npm run dev

# 3. Type-check and build for production
npm run lint
npm run build
```

---

## Scripts

Defined in `package.json`:

| Command | Action |
| --- | --- |
| `npm run dev` | Starts Vite dev server on `0.0.0.0:3000` |
| `npm run build` | Builds the production bundle to `dist/` |
| `npm run preview` | Serves the production build locally via Vite |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist/` and `server.js` |

---

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions workflow (typecheck + build)
├── public/
│   └── hero-studio.jpg         # Landing hero architectural studio visual
├── .env.example                # Optional template env vars (not required locally)
├── .gitignore                  # Ignores build output, dependencies, logs, env files, .aistudio
├── index.html                  # Document metadata, OpenGraph tags, Google Fonts
├── metadata.json               # App name and description metadata
├── package.json                # Dependencies and npm scripts
├── start.cmd                   # Windows one-click launcher
├── tsconfig.json               # TypeScript compiler configuration (ES2022, bundler)
├── vercel.json                 # Vercel SPA routing and Vite build configuration
├── vite.config.ts              # Vite + React + Tailwind v4 plugin config
└── src/
    ├── main.tsx                # React root mount
    ├── index.css               # Tailwind v4 import, dark variant, CSS design tokens
    ├── App.tsx                 # MotionConfig, AuthProvider, user-scoped WorkspaceProvider
    ├── types/
    │   └── index.ts            # Shared TypeScript interfaces and union types
    ├── data/
    │   └── seedData.ts         # Default starter projects, members, tasks, milestones, docs
    ├── utils/
    │   ├── authCrypto.ts       # Web Crypto PBKDF2 hashing, salting, constant-time verify
    │   └── audio.ts            # Zero-dependency Web Audio chime synthesizer
    ├── context/
    │   ├── AuthContext.tsx     # Local account registry, session state, mode routing
    │   └── WorkspaceContext.tsx# Per-account state, CRUD actions, filters, storage sync
    └── components/
        ├── LandingPage.tsx     # Public overview page + live interactive workbench
        ├── AuthView.tsx        # Split-card Sign In / Create Account screen
        ├── Header.tsx          # Top bar, view switcher, search, theme/prefs triggers
        ├── Sidebar.tsx         # Project switcher, data controls, account & sign-out footer
        ├── KanbanBoard.tsx     # Drag-and-drop status columns with inline quick-add
        ├── SpreadsheetView.tsx # Inline-editable tabular Work Ledger
        ├── RoadmapView.tsx     # Milestones CRUD, acceptance criteria, linked tasks
        ├── DocsHub.tsx         # Technical notes & RFCs with pinning
        ├── AnalyticsView.tsx   # Live KPIs, SVG effort burndown, contributor workload
        ├── TaskModal.tsx       # Create/edit task dialog with subtasks & tags
        ├── FocusTimerModal.tsx # Pomodoro timer that logs time back to tasks
        ├── TeamRosterModal.tsx # Add/edit/remove members & switch active member
        ├── PreferencesModal.tsx# Accent palette, light/dark, density, card fields
        ├── CommandPalette.tsx  # Cmd/Ctrl+K quick navigation, actions, and sign-out
        ├── ConfirmDialog.tsx   # In-app replacement for window.confirm
        └── Toast.tsx           # Animated transient notification stack
```

---

## Local Authentication & Security Notes

Nexus Studio includes a **browser-only** email/password login system so multiple users or personas can maintain separate workspaces without connecting a database:

- **Password hashing (`src/utils/authCrypto.ts`)**: Passwords are never saved in plaintext. On registration, a random 16-byte salt is generated via `crypto.getRandomValues`, and the password is derived using **Web Crypto `PBKDF2` (`SHA-256`, `100,000` iterations, 256-bit key)**. Sign-in verification uses a constant-time byte comparison.
- **Public profile boundary**: `AuthContext` stores `{ id, name, email, initials, avatarBg, createdAt, salt, passwordHash }` internally in `localStorage`, while React components only ever receive the public `AuthUser` object (without `salt` or `passwordHash`).
- **Validation**: Registration checks for non-empty names (2+ chars), valid email format, 8+ character passwords, matching confirmation passwords, and duplicate emails. Failed logins return a neutral `"Invalid email or password."` message.
- **Session & routing**: Visitors browse `LandingPage` freely. Clicking to enter the workspace saves the intended view (`pendingView`) and opens `AuthView` if signed out; once signed in, the user lands directly on that requested view.
- **Per-account isolation**: `WorkspaceProvider` is keyed by the active user ID (`user-${user.id}` when signed in, `preview` when signed out), so signing out and switching accounts cleanly unmounts the previous workspace and loads the next account's separate data. Each new account gets a deep-cloned starter workspace with the user added as the active **Workspace Owner**.

> **Important security boundary:** Client-side authentication stored in `localStorage` is intended for **local workflows, multi-persona separation, and demos**. Anyone with access to the browser or DevTools can inspect or clear local storage, and accounts do not sync across devices. Replace `AuthContext` and `WorkspaceContext` storage adapters with a real backend (such as server-side auth and a hosted database) before deploying for untrusted multi-user production use.

---

## Architecture Overview

### Entry Flow & App Modes

`src/App.tsx` wraps the tree in:

```text
MotionConfig (reducedMotion="user")
  └─ AuthProvider (manages user, appMode, authTab, pendingView)
       └─ WorkspaceProvider (keyed by active user ID or "preview")
            ├─ appMode === "landing"   → LandingPage
            ├─ appMode === "auth"      → AuthView (when signed out)
            └─ appMode === "workspace" → Header + Sidebar + Active View + Modals
```

- **`landing`**: Public overview page with a live interactive preview workbench backed by the isolated `preview_` storage namespace.
- **`auth`**: Full-screen Sign In / Create Account view matching the Swiss Architectural Drafting theme.
- **`workspace`**: Full workspace shell with `Header`, collapsible `Sidebar` (with signed-in user profile and Sign Out action), mobile slide-over drawer, five views, and overlays.

If a signed-in user enables **Skip landing page on next visit** (`preferences.startOnWorkspace`), subsequent page reloads open directly in `workspace` mode. Signed-out visitors always start on `landing`.

### State Management (`AuthContext` & `WorkspaceContext`)

- **`AuthContext` (`src/context/AuthContext.tsx`)**:
  - `user`, `appMode`, `authTab`, `pendingView`, `accountCount`
  - `openAuth(tab?, targetView?)`, `requestEnterWorkspace(view?)`, `navigateToLanding()`
  - `register(name, email, password)`, `login(email, password)`, `logout()`
- **`WorkspaceContext` (`src/context/WorkspaceContext.tsx`)**:
  - Domain collections: `projects`, `members`, `tasks`, `milestones`, `docs`, `timeLogs`
  - Navigation & filters: `activeView`, `activeProjectId`, `searchQuery`, `filterPriority`, `filterStatus`, `filterAssignee`, `filterTag`, `filteredTasks`
  - UI & preferences: `darkMode` (global across landing/auth/workspace), `preferences`, `isSidebarCollapsed`, `isMobileSidebarOpen`, `activeMemberId`, modal states, `confirmDialog`, `toasts`
  - Full CRUD for tasks (unique `{PROJECT_CODE}-{NUM}` IDs, cascading milestone unlink on delete), projects, team members (prevents removing last member and reassigns orphaned tasks/docs), milestones (deliverables + linked tasks), docs, focus time logging, and JSON export/import/reset.

> Avoid native browser popups (`window.alert`, `window.confirm`, `window.prompt`, `window.open`). Use `requestConfirm(...)` and `showToast(...)` instead.

### Data Models

Defined in `src/types/index.ts`:

- **`AppMode`**: `'landing' | 'auth' | 'workspace'`
- **`AuthTab`**: `'login' | 'signup'`
- **`AuthUser`** / **`StoredAccountRecord`**: Public user profile vs internal stored credential record (`salt`, `passwordHash`)
- **`TaskStatus`**: `'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done'`
- **`TaskPriority`**: `'urgent' | 'high' | 'medium' | 'low'`
- **`ActiveView`**: `'board' | 'spreadsheet' | 'roadmap' | 'docs' | 'analytics'`
- **`AccentTheme`**: `'cobalt' | 'forest' | 'amber' | 'graphite'`
- **`DensityMode`**: `'comfortable' | 'compact'`
- **`WorkspacePreferences`**: `accentTheme`, `density`, `showCardTags`, `showCardSubtasks`, `showCardHours`, `startOnWorkspace`

### Persistence (`localStorage`)

All keys use the prefix `nexus_studio_v1_`:

| Scope | Key | Contents |
| --- | --- | --- |
| Global | `nexus_studio_v1_auth_accounts` | `StoredAccountRecord[]` (salted PBKDF2 hashes, no plaintext passwords) |
| Global | `nexus_studio_v1_auth_session` | Currently signed-in account ID |
| Global | `nexus_studio_v1_dark_mode` | `'true' \| 'false'` (shared across landing, auth, and workspace) |
| Per-account (`<prefix>`) | `<prefix>projects` | `Project[]` (falls back to cloned `SEED_PROJECTS`) |
| Per-account (`<prefix>`) | `<prefix>members` | `TeamMember[]` (seeded with the user as Workspace Owner) |
| Per-account (`<prefix>`) | `<prefix>active_member` | Active member ID (validated against loaded `members`) |
| Per-account (`<prefix>`) | `<prefix>tasks` | `Task[]` |
| Per-account (`<prefix>`) | `<prefix>milestones` | `Milestone[]` (normalizes `linkedTaskIds` array) |
| Per-account (`<prefix>`) | `<prefix>docs` | `DocumentNote[]` |
| Per-account (`<prefix>`) | `<prefix>timelogs` | `TimeLog[]` |
| Per-account (`<prefix>`) | `<prefix>preferences` | `WorkspacePreferences` JSON object |
| Per-account (`<prefix>`) | `<prefix>sidebar_collapsed` | `'true' \| 'false'` |

Where `<prefix>` is:
- `nexus_studio_v1_user_<userId>_` when signed in
- `nexus_studio_v1_preview_` when browsing the landing page signed out

---

## Features & Views

- **Landing Page (`LandingPage.tsx`)**: Overview of the platform with an interactive preview workbench wired to live `preview_` state and live theme/density controls. Top bar shows **Sign In** when signed out and **Open Workspace** when signed in.
- **Sign In & Create Account (`AuthView.tsx`)**: Two-column drafting-grid card with animated tab switching, show/hide password toggle, inline validation feedback, and loading states during password derivation.
- **Kanban Board (`KanbanBoard.tsx`)**: Five status columns with HTML5 drag-and-drop, inline quick-add, and preference-controlled density and visible card fields.
- **Work Ledger (`SpreadsheetView.tsx`)**: High-density tabular view (`activeView === 'spreadsheet'`) supporting row density toggles and inline editing.
- **Sprint Roadmap (`RoadmapView.tsx`)**: Full milestone CRUD with filter tabs, acceptance criteria checklists, and direct task linking/unlinking.
- **Docs & RFCs (`DocsHub.tsx`)**: Project-scoped documentation hub with pinned-first sorting, author attribution, and markdown heading rendering.
- **Workload Analytics (`AnalyticsView.tsx`)**: Real-time KPI cards, interactive SVG remaining-effort burndown chart computed from live tasks/hours/due dates, status & priority distributions, contributor capacity bars, project comparisons, and focus session logs.
- **Focus Timer (`FocusTimerModal.tsx`)**: 25m focus / 5m rest countdown with Web Audio chimes (`soundPlayer`) and automatic hour logging to the selected task.
- **Team Roster (`TeamRosterModal.tsx`)**: Local contributor management with safe deletion/reassignment and active-user switching.

---

## Theming & Design Tokens

Styling uses **Tailwind CSS v4** with class-based dark mode in `src/index.css`:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```

Core CSS custom properties on `:root` and `.dark`:

- **Surfaces:** `--bg-canvas`, `--bg-surface`, `--bg-subtle`, `--bg-hover`
- **Borders:** `--border-hairline`, `--border-strong`
- **Typography ink:** `--ink-primary`, `--ink-secondary`, `--ink-muted`
- **Accent:** `--accent`, `--accent-hover`, `--accent-soft`, `--accent-ink`, `--accent-ring`
- **Semantic states:** `--state-success`, `--state-warn`, `--state-danger`
- **Typography stacks:** `--font-display` (`IBM Plex Sans`), `--font-body` (`IBM Plex Sans`), `--font-mono` (`IBM Plex Mono`)

Accent presets (`cobalt`, `forest`, `amber`, `graphite`) toggle via `data-accent` on `document.documentElement`. Use the semantic CSS variables in new components so both light/dark polarity and all accent presets apply cleanly.

---

## Keyboard Shortcuts

Registered globally in `WorkspaceContext.tsx`:

| Shortcut | Action |
| --- | --- |
| `Cmd + K` / `Ctrl + K` | Toggle Command Palette |
| `Escape` | Close topmost open overlay (`ConfirmDialog` → `PreferencesModal` → `CommandPalette` → `TeamRosterModal` → `TaskModal` → `DocModal` → `FocusTimerModal` → mobile `Sidebar`) |

---

## GitHub Actions CI & Contributing

This repository includes `.github/workflows/ci.yml`, which runs automatically on every push and pull request targeting `main`:

1. Sets up Node.js 22
2. Installs dependencies (`npm install --no-audit --no-fund`)
3. Runs TypeScript type-checking (`npm run lint`)
4. Builds the production bundle (`npm run build`)

Before opening a pull request, run the same checks locally:

```bash
npm run lint && npm run build
```

---

## Environment & Build Notes

- **`vite.config.ts`**: Configures the `@` path alias to the repo root. When `DISABLE_HMR=true` is set, HMR and file watching are disabled.
- **`.env.example`**: Contains `GEMINI_API_KEY` and `APP_URL` placeholders from the starter template. Neither is required to run or build the client-only app.
- **`tsconfig.json`**: Targets `ES2022` with `moduleResolution: "bundler"`, `jsx: "react-jsx"`, and `allowImportingTsExtensions: true`.
- **Secure context for Web Crypto**: `crypto.subtle` requires `https://` or `http://localhost` (standard in modern browsers and Vite dev server).
- **Reduced motion**: Handled both by `<MotionConfig reducedMotion="user">` in `App.tsx` and `@media (prefers-reduced-motion: reduce)` in `src/index.css`.

---

## Extending the Codebase

- **Adding a new view**
  1. Add the view key to `ActiveView` in `src/types/index.ts`.
  2. Create your component under `src/components/`.
  3. Render it inside `<main>` in `src/App.tsx`.
  4. Add navigation entries in `src/components/Header.tsx` and `src/components/CommandPalette.tsx`.
- **Adding a new workspace preference**
  1. Add the field to `WorkspacePreferences` in `src/types/index.ts`.
  2. Add its default in `DEFAULT_PREFERENCES` in `src/context/WorkspaceContext.tsx`.
  3. Expose a toggle/control in `src/components/PreferencesModal.tsx` (and optionally in `src/components/LandingPage.tsx`).
- **Adding a new accent preset**
  1. Add the key to `AccentTheme` in `src/types/index.ts`.
  2. Define light and dark `[data-accent="<name>"]` CSS variable overrides in `src/index.css`.
  3. Add the swatch option in `src/components/PreferencesModal.tsx` and `src/components/LandingPage.tsx`.
- **Connecting a real backend**
  - Swap the `localStorage` account registry inside `src/context/AuthContext.tsx` and the scoped `readStorage` / `useEffect` sync blocks inside `src/context/WorkspaceContext.tsx` with API calls while keeping the `useAuth()` and `useWorkspace()` interfaces stable so view components remain unchanged.
