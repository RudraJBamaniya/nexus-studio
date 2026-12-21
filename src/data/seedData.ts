import { Project, Task, TeamMember, Milestone, DocumentNote } from '../types';

export const SEED_MEMBERS: TeamMember[] = [
  {
    id: 'm1',
    name: 'Alex Rivera',
    role: 'Lead Architect',
    email: 'alex.rivera@example.com',
    avatarBg: 'bg-indigo-600',
    initials: 'AR'
  },
  {
    id: 'm2',
    name: 'Sarah Chen',
    role: 'Staff Product Designer',
    email: 'sarah.chen@example.com',
    avatarBg: 'bg-emerald-600',
    initials: 'SC'
  },
  {
    id: 'm3',
    name: 'Marcus Vance',
    role: 'Principal Product Manager',
    email: 'marcus.vance@example.com',
    avatarBg: 'bg-amber-600',
    initials: 'MV'
  },
  {
    id: 'm4',
    name: 'Elena Rostova',
    role: 'Senior Systems Engineer',
    email: 'elena.rostova@example.com',
    avatarBg: 'bg-rose-600',
    initials: 'ER'
  }
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Mobile Core Platform v2.4',
    code: 'MCP',
    description: 'Biometric authorization, offline-first sync cache, and multi-currency checkout pipeline.',
    category: 'Engineering',
    color: '#3B82F6',
    dueDate: '2026-11-15'
  },
  {
    id: 'proj-2',
    name: 'Design System & Token Sync',
    code: 'DST',
    description: 'Unified cross-platform primitives, WCAG 2.2 AA contrast compliance, and automated Figma-to-code token generator.',
    category: 'Design & DX',
    color: '#10B981',
    dueDate: '2026-12-01'
  },
  {
    id: 'proj-3',
    name: 'Telemetry & Event Pipeline',
    code: 'TEP',
    description: 'High-throughput telemetry collector, partition-aware event compaction, and p99 latency alerts.',
    category: 'Infrastructure',
    color: '#8B5CF6',
    dueDate: '2026-11-30'
  }
];

export const SEED_TASKS: Task[] = [
  {
    id: 'MCP-101',
    projectId: 'proj-1',
    title: 'Migrate biometric auth to Secure Enclave hardware key store',
    description: 'Ensure iOS FaceID / Android BiometricPrompt fallback handles keychain invalidation upon OS passcode update.',
    status: 'in_progress',
    priority: 'urgent',
    assigneeId: 'm4',
    dueDate: '2026-10-28',
    estimatedHours: 16,
    loggedHours: 10,
    tags: ['Security', 'Mobile', 'iOS/Android'],
    subtasks: [
      { id: 'st-1', title: 'Implement KeyStore wrapper for Android 14 API level 34', completed: true },
      { id: 'st-2', title: 'Configure iOS LocalAuthentication context evaluation flags', completed: true },
      { id: 'st-3', title: 'Add telemetry for biometric failure fallback rate', completed: false },
      { id: 'st-4', title: 'Verify biometric invalidation behavior during backup restore', completed: false }
    ],
    createdAt: '2026-10-20'
  },
  {
    id: 'MCP-102',
    projectId: 'proj-1',
    title: 'Offline write-ahead SQLite cache & conflict resolution',
    description: 'Queue mutating network calls in an encrypted local log and replay with exponential backoff on reconnection.',
    status: 'in_review',
    priority: 'high',
    assigneeId: 'm1',
    dueDate: '2026-10-30',
    estimatedHours: 24,
    loggedHours: 22,
    tags: ['Offline', 'Database', 'Sync'],
    subtasks: [
      { id: 'st-5', title: 'Design deterministic UUID v7 generation for offline drafts', completed: true },
      { id: 'st-6', title: 'Write idempotent batch reconciliation RPC endpoint', completed: true },
      { id: 'st-7', title: 'Simulate 30-minute airplane mode flight reconnect scenario', completed: true }
    ],
    createdAt: '2026-10-18'
  },
  {
    id: 'MCP-103',
    projectId: 'proj-1',
    title: 'Stripe 3DS2 checkout authentication sheet redesign',
    description: 'Streamline the challenge flow overlay into a non-intrusive sheet with localized error prompts.',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'm2',
    dueDate: '2026-11-04',
    estimatedHours: 12,
    loggedHours: 2,
    tags: ['Payments', 'UX', 'Mobile'],
    subtasks: [
      { id: 'st-8', title: 'Audit current checkout drop-off rate at 3DS challenge', completed: true },
      { id: 'st-9', title: 'Prototype spring transition bottom sheet modal', completed: false },
      { id: 'st-10', title: 'Coordinate test cards with payment gateway sandbox', completed: false }
    ],
    createdAt: '2026-10-22'
  },
  {
    id: 'MCP-104',
    projectId: 'proj-1',
    title: 'Profile startup latency across low-memory Android handsets',
    description: 'Trace cold startup flame graphs to identify blocking dependency injection modules.',
    status: 'backlog',
    priority: 'low',
    assigneeId: 'm4',
    dueDate: '2026-11-12',
    estimatedHours: 18,
    loggedHours: 0,
    tags: ['Performance', 'Telemetry'],
    subtasks: [
      { id: 'st-11', title: 'Set up Macrobenchmark automated test harness', completed: false },
      { id: 'st-12', title: 'Defer analytics initialization to background thread pool', completed: false }
    ],
    createdAt: '2026-10-24'
  },
  {
    id: 'MCP-105',
    projectId: 'proj-1',
    title: 'Release candidate build signing and internal alpha test track',
    description: 'Automate build notarization, fastlane certificate renewal, and internal distribution.',
    status: 'done',
    priority: 'high',
    assigneeId: 'm1',
    dueDate: '2026-10-24',
    estimatedHours: 8,
    loggedHours: 8,
    tags: ['DevOps', 'CI/CD'],
    subtasks: [
      { id: 'st-13', title: 'Rotate CI signing keys', completed: true },
      { id: 'st-14', title: 'Verify symbol upload to crash reporting stack', completed: true }
    ],
    createdAt: '2026-10-15'
  },
  {
    id: 'DST-201',
    projectId: 'proj-2',
    title: 'Color token contrast matrix audit for WCAG 2.2 AA',
    description: 'Ensure every foreground text token paired with surface backgrounds exceeds 4.5:1 luminous contrast ratio.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'm2',
    dueDate: '2026-10-31',
    estimatedHours: 14,
    loggedHours: 9,
    tags: ['Accessibility', 'Design System'],
    subtasks: [
      { id: 'st-15', title: 'Generate automated contrast matrix in CI script', completed: true },
      { id: 'st-16', title: 'Adjust muted body slate-500 to slate-600 in dark mode', completed: true },
      { id: 'st-17', title: 'Review focus ring outline width across keyboard navigation', completed: false }
    ],
    createdAt: '2026-10-21'
  },
  {
    id: 'DST-202',
    projectId: 'proj-2',
    title: 'Figma Token Studio API webhook bridge',
    description: 'Convert published design variable JSON commits into type-safe CSS and Tailwind utility configs.',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'm1',
    dueDate: '2026-11-08',
    estimatedHours: 20,
    loggedHours: 4,
    tags: ['DX', 'Automation'],
    subtasks: [
      { id: 'st-18', title: 'Parse typography scale clamp() functions', completed: true },
      { id: 'st-19', title: 'Add schema validation for shadow and border radius tokens', completed: false }
    ],
    createdAt: '2026-10-23'
  },
  {
    id: 'DST-203',
    projectId: 'proj-2',
    title: 'Composable Data Table component with column virtualization',
    description: 'Build virtualized tabular grid supporting 10,000+ rows with pinned left checkbox and sticky header.',
    status: 'backlog',
    priority: 'medium',
    assigneeId: 'm4',
    dueDate: '2026-11-20',
    estimatedHours: 30,
    loggedHours: 0,
    tags: ['Components', 'Frontend'],
    subtasks: [
      { id: 'st-20', title: 'Measure DOM node overhead with windowing', completed: false },
      { id: 'st-21', title: 'Support keyboard arrow key grid navigation', completed: false }
    ],
    createdAt: '2026-10-25'
  },
  {
    id: 'TEP-301',
    projectId: 'proj-3',
    title: 'Partition compaction worker for raw telemetry event streams',
    description: 'Deduplicate duplicate client heartbeat packets and aggregate hourly metrics before long-term warehouse storage.',
    status: 'in_progress',
    priority: 'urgent',
    assigneeId: 'm4',
    dueDate: '2026-11-02',
    estimatedHours: 22,
    loggedHours: 15,
    tags: ['Backend', 'BigData', 'Kafka'],
    subtasks: [
      { id: 'st-22', title: 'Implement sliding window sliding tumble interval', completed: true },
      { id: 'st-23', title: 'Write dead-letter queue recovery replay script', completed: true },
      { id: 'st-24', title: 'Stress test consumer group rebalancing under 80k rps', completed: false }
    ],
    createdAt: '2026-10-19'
  },
  {
    id: 'TEP-302',
    projectId: 'proj-3',
    title: 'Establish p99 alert threshold runbooks for on-call engineers',
    description: 'Document escalation paths, diagnostic CLI commands, and database replica failover procedures.',
    status: 'done',
    priority: 'high',
    assigneeId: 'm3',
    dueDate: '2026-10-22',
    estimatedHours: 10,
    loggedHours: 10,
    tags: ['SRE', 'Docs'],
    subtasks: [
      { id: 'st-25', title: 'Draft Slack incident webhook templates', completed: true },
      { id: 'st-26', title: 'Validate runbook drill with secondary on-call engineer', completed: true }
    ],
    createdAt: '2026-10-14'
  }
];

export const SEED_MILESTONES: Milestone[] = [
  {
    id: 'ms-1',
    projectId: 'proj-1',
    title: 'Internal Alpha Release (v2.4.0-rc1)',
    description: 'Core security, offline reliability, and checkout readiness before internal dogfooding.',
    targetDate: '2026-10-31',
    status: 'on_track',
    deliverables: [
      { id: 'del-1', text: 'Secure Enclave Biometric migration complete', completed: true },
      { id: 'del-2', text: 'Offline sync write-ahead queue verified in airplane mode', completed: true },
      { id: 'del-3', text: 'Stripe 3DS2 challenge flow responsive sheet approved', completed: false },
      { id: 'del-4', text: 'Zero blocker P0/P1 crash reports in sandbox telemetry', completed: false }
    ],
    linkedTaskIds: ['MCP-101', 'MCP-102', 'MCP-103', 'MCP-105']
  },
  {
    id: 'ms-2',
    projectId: 'proj-2',
    title: 'WCAG 2.2 AA Certification & Figma Sync',
    description: 'Audit semantic contrast ratios and automate token publishing across platforms.',
    targetDate: '2026-11-15',
    status: 'on_track',
    deliverables: [
      { id: 'del-5', text: 'All color tokens exceed 4.5:1 contrast in light & dark modes', completed: true },
      { id: 'del-6', text: 'Figma webhook auto-generates Tailwind CSS v4 variables', completed: false },
      { id: 'del-7', text: 'Full screen-reader accessibility walkthrough video recorded', completed: false }
    ],
    linkedTaskIds: ['DST-201', 'DST-202']
  },
  {
    id: 'ms-3',
    projectId: 'proj-3',
    title: 'Telemetry Cluster Scale to 100k RPS',
    description: 'Eliminate ingestion lag spikes and validate automated runbooks under peak load.',
    targetDate: '2026-11-25',
    status: 'at_risk',
    deliverables: [
      { id: 'del-8', text: 'Sliding window compaction latency below 450ms', completed: true },
      { id: 'del-9', text: 'Multi-region failover tested under synthetic traffic injection', completed: false },
      { id: 'del-10', text: 'Long-term warehouse cold storage cost reduced by 35%', completed: false }
    ],
    linkedTaskIds: ['TEP-301', 'TEP-302']
  }
];

export const SEED_DOCS: DocumentNote[] = [
  {
    id: 'doc-1',
    projectId: 'proj-1',
    title: 'Architecture RFC: Offline-First Replicated State Cache',
    authorId: 'm1',
    updatedAt: '2026-10-24',
    isPinned: true,
    tags: ['Architecture', 'RFC', 'Core'],
    content: `# Architecture RFC: Offline-First Replicated State Cache

## Summary
Mobile clients frequently encounter patchy cellular networks during checkout transit. This RFC outlines our client-side write-ahead log strategy ensuring 100% order capture without data corruption.

## Technical Specifications
- **Local Store**: Embedded encrypted SQLite partition with AES-256 GCM key stored in OS hardware keystore.
- **Queue Mechanics**:
  - Each mutate operation generates a time-ordered UUID v7 record.
  - Transactions append synchronously to local SQLite prior to dispatching network payloads.
  - On network reconnection, an idempotent sync broker streams queued records in FIFO sequence.
- **Conflict Strategy**:
  - Server maintains monotonic vector clocks.
  - If a resource version mismatch is detected, non-destructive merge callbacks trigger client UI resolution.

## Performance Budget
- SQLite disk write overhead: < 4ms per transaction.
- Reconnection batch size: Maximum 25 records per RPC frame.`
  },
  {
    id: 'doc-2',
    projectId: 'proj-2',
    title: 'Design System Spacing, Radius & Typographic Scales',
    authorId: 'm2',
    updatedAt: '2026-10-23',
    isPinned: true,
    tags: ['Design System', 'Tokens', 'UI'],
    content: `# Design System Guidelines: Tokens & Math

## Spatial Ratios
- **Outer Container Padding**: 24px (1.5rem) on tablet, 32px (2rem) on desktop.
- **Nested Corner Radii Math**: \`r_inner = r_outer − padding\`.
  - Container radius: 12px
  - Child element radius: 8px (when padding is 4px)

## Typographic Pairings
- **Display Headings**: Plus Jakarta Sans (Weight: 600 SemiBold, -0.02em tracking).
- **Body & Controls**: DM Sans (Weight: 400 Regular and 500 Medium, 1.55 line height).
- **Metrics, Tables & Telemetry**: JetBrains Mono (with font-variant-numeric: tabular-nums).

## Zero-Pill & Clean Metadata Rule
Do not enclose timestamps, read times, or status tags in rounded pill capsules. Use subtle typographical separators (·) and quiet muted text.`
  },
  {
    id: 'doc-3',
    projectId: 'proj-3',
    title: 'Incident Runbook: High Ingestion Latency & Dead-Letter Replay',
    authorId: 'm4',
    updatedAt: '2026-10-20',
    isPinned: false,
    tags: ['Runbook', 'SRE', 'Operations'],
    content: `# Incident Runbook: Ingestion Pipeline Health

## Critical Symptoms
1. **Consumer Lag**: Lag exceeding 50,000 uncommitted messages across active consumer partitions.
2. **P99 API Latency**: Telemetry intake HTTP endpoint exceeding 180ms for 3 consecutive minutes.

## Immediate Action Steps
1. Inspect worker CPU saturation via the Grafana cluster dashboard.
2. Check partition skew:
   \`\`\`bash
   nexus-telemetry-cli partitions check --cluster=prod-us-east
   \`\`\`
3. If memory pressure exceeds 85%, spin up two reserve worker pods.
4. Execute dead-letter queue replay once target datastore writes recover:
   \`\`\`bash
   nexus-telemetry-cli dlq replay --batch-size=500 --rate-limit=200/s
   \`\`\``
  }
];
