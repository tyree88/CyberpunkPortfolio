export interface LinkedPerkRef {
  attr: AttrKey;
  perkId: string;
  label: string;
}

export type AttrKey = 'int' | 'cool' | 'tech' | 'ref' | 'body';
export type HackKey = 'profile' | 'projects' | 'experience' | 'skills' | 'ping';
export type ProjCategory = 'all' | 'civic-consumer' | 'agent-security' | 'rust-3d';
export type PresetKey = 'all' | 'fde' | 'sa' | 'founder';
export type CwFacet = 'all' | 'ideas-phil' | 'int-insp' | 'why';

export interface ProjectEntry {
  id: string;
  title: string;
  badge: string;
  category: Exclude<ProjCategory, 'all'>;
  domain: string;
  url: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  img: string;
  summary: string;
  stack: string[];
  ownership: string[];
  linkedPerks: LinkedPerkRef[];
}

export interface PerkNode {
  id: string;
  code: string;
  label: string;
  tier: 'legend' | 'phenom' | 'pro' | 'rookie';
  kind: 'legend' | 'keystone' | 'satellite';
  x: number;
  y: number;
  rank: string;
  pips: number;
  glyph: string;
  accent?: 'red';
  desc: string;
  ranks: string[];
  projects: string[];
}

export interface SkillTreeDef {
  name: string;
  level: number;
  subtitle: string;
  xp: string;
  defaultPerk: string;
  nodes: PerkNode[];
  edges: Array<[string, string, boolean]>;
}

export interface GigEntry {
  id: string;
  company: string;
  dates: string;
  status: string;
  statusCls: '' | 'live' | 'founder';
  role: string;
  scope: string;
  objectives: string[];
  projects: string[];
  perk: LinkedPerkRef;
  cw: string;
}

export interface CwImplant {
  id: string;
  short: string;
  name: string;
  rarity: string;
  tierClass: 'iconic' | 'tier5' | 'tier4' | 'crimson';
  isOS?: boolean;
  facet: 'ideas' | 'philosophy' | 'interests' | 'inspirations' | 'why';
  facetLabel: string;
  cost: number;
  arm: number;
  glyph: string;
  body: string;
  mods: string[];
  projects: string[];
  perkJump: LinkedPerkRef;
}

export interface CwSystem {
  id: string;
  side: 'left' | 'right';
  name: string;
  sub: string;
  anchor: [number, number];
  implants: CwImplant[];
}

export interface FlatCwImplant extends CwImplant {
  sysId: string;
  sysName: string;
  sub: string;
  anchor: [number, number];
  side: 'left' | 'right';
}

export interface LoadoutPreset {
  label: string;
  projFilter: ProjCategory;
  attr: AttrKey;
  perk: string;
  implants: string[] | null;
}

export const PROJECTS_DATA: ProjectEntry[] = [
  {
    id: 'guessers',
    title: 'GUESSERS',
    badge: 'LIVE BETA · 30-50 USERS',
    category: 'civic-consumer',
    domain: 'guessers.app',
    url: 'https://guessers.app/',
    img: '/media/projects/proj-guessers.webp',
    summary:
      'Solo-founded social prediction PWA with private play-token pools, Google Workspace OAuth, Postgres RLS consent and block rules, and manual schema gates across 10 beta events.',
    stack: ['NEXT.JS 16', 'REACT 19', 'TYPESCRIPT', 'SUPABASE RLS', 'PLAYWRIGHT'],
    ownership: [
      'Built the full consumer PWA solo, including pool locking, commissioner queues, and mobile-first leaderboards.',
      'Wrote Postgres row-level security (RLS) policies enforcing player consent, block lists, and tenant isolation.',
      'Added manual approval gates on schema migrations plus Playwright end-to-end verification before beta rollouts.'
    ],
    linkedPerks: [
      { attr: 'ref', perkId: 'ref-legend', label: 'NEXT.JS 16 / PWA' },
      { attr: 'cool', perkId: 'cool-rls', label: 'POSTGRES RLS' }
    ]
  },
  {
    id: 'pennie',
    title: 'PENNIE (+ PENHOLE)',
    badge: 'AUSTIN CIVIC · 2K+ LEGACY',
    category: 'civic-consumer',
    domain: 'mypennie.app',
    url: 'https://mypennie.app/',
    secondaryUrl: 'https://penhole.com/',
    secondaryLabel: 'PENHOLE.COM',
    img: '/media/projects/proj-pennie.webp',
    summary:
      'Local-first Austin civic workspace succeeding Penhole (2,000+ users, Capital Factory accelerator). Pairs Fastify, React 19, PostgreSQL 17, MCP adapters, and a Tauri desktop client.',
    stack: ['FASTIFY', 'REACT 19', 'POSTGRES 17', 'MCP', 'TAURI'],
    ownership: [
      'Designed the Austin civic zoning and agenda workspace as the modern local-first successor to Penhole.',
      'Earlier co-founded Penhole and led 5 developers on GCP (App Engine, Cloud Run, Firebase, BigQuery) to 2,000+ users.',
      'Shipped MCP server adapters and bring-your-own-agent hooks so residents inspect cited public filings locally.'
    ],
    linkedPerks: [
      { attr: 'int', perkId: 'int-mcp', label: 'MCP SERVER BUS' },
      { attr: 'body', perkId: 'body-postgres', label: 'POSTGRES 17' }
    ]
  },
  {
    id: 'ephemeral-agents',
    title: 'EPHEMERAL AGENTS',
    badge: 'REF ARCHITECTURE',
    category: 'agent-security',
    domain: 'github.com/tyree88',
    url: 'https://github.com/tyree88',
    img: '/media/projects/proj-ephemeral-agents.webp',
    summary:
      'Task-scoped AI agent authorization core with mid-session revocation, Unix socket PID/UID checks, dual pre-read and pre-release gates, React Flow playground, and SPIFFE/SPIRE mTLS lab.',
    stack: ['PYTHON', 'NODE 26', 'SPIFFE/SPIRE', 'REACT FLOW', 'QWEN3'],
    ownership: [
      'Built the Python authority core and Node 26 supervisor enforcing short-lived task grants and mid-session kill switches.',
      'Implemented dual pre-read and pre-release verification gates over Unix sockets checking caller PID and UID.',
      'Paired local networkless Qwen3 workers with a Next.js + React Flow playground showing live revocation traces.'
    ],
    linkedPerks: [
      { attr: 'cool', perkId: 'cool-legend', label: 'ZERO-TRUST AUTHORITY' },
      { attr: 'cool', perkId: 'cool-revoke', label: 'MID-SESSION REVOCATION' }
    ]
  },
  {
    id: 'ruleshift',
    title: 'RULESHIFT',
    badge: 'SOC 2 & HIPAA AI',
    category: 'agent-security',
    domain: 'ruleshift.ai',
    url: 'https://www.ruleshift.ai/',
    img: '/media/projects/proj-ruleshift.webp',
    summary:
      'Conversation-first compliance readiness workspace where cited agents propose evidence from Supabase pgvector and humans confirm. Enforces per-org MCP permissions, WorkOS, and refusal rules.',
    stack: ['LANGGRAPH', 'MCP', 'SUPABASE PGVECTOR', 'WORKOS', 'OAUTH'],
    ownership: [
      'Built the internal MCP server and pgvector search console prototype with Google Workspace OAuth and WorkOS.',
      'Enforced per-organization tool permissions and LangGraph refusal rules to block cross-tenant data access.',
      'Grounded every proposed status update in cited source artifacts so humans confirm before state changes.'
    ],
    linkedPerks: [
      { attr: 'int', perkId: 'int-legend', label: 'AGENT ORCHESTRATION' },
      { attr: 'int', perkId: 'int-pgvector', label: 'PGVECTOR RAG' }
    ]
  },
  {
    id: 'patientlxa',
    title: 'PATIENTLXA',
    badge: 'REGULATED BAA',
    category: 'agent-security',
    domain: 'patientlxa.com',
    url: 'https://patientlxa.com/',
    img: '/media/projects/proj-patientlxa.webp',
    summary:
      'Analytical healthcare data workbench comparing de-identified records against drug label criteria to highlight consistent findings, gaps identified, and partial data under AWS BAA controls.',
    stack: ['VUE 3.5', 'FASTAPI', 'POSTGRES', 'METRIPORT FHIR', 'AWS BAA'],
    ownership: [
      'Hardened FastAPI and Postgres with per-org isolation, fail-closed auth, webhook TLS verification, and redacted logs.',
      'Directed 4 contracted engineers on de-identification and data tokenization through pilot vendor security review.',
      'Added automated CI checks enforcing strict PHI grep protection and analytical-only vocabulary boundaries.'
    ],
    linkedPerks: [
      { attr: 'cool', perkId: 'cool-failclosed', label: 'FAIL-CLOSED AUTH' },
      { attr: 'int', perkId: 'int-evals', label: 'LANGFUSE EVALS' }
    ]
  },
  {
    id: 'tempered-labs',
    title: 'TEMPERED LABS',
    badge: 'STUDIO FLAGSHIP',
    category: 'rust-3d',
    domain: 'temperedlabs.io',
    url: 'https://temperedlabs.io/',
    img: '/media/projects/proj-tempered-labs.webp',
    summary:
      'Continuous scroll-scrubbed 3D diorama web experience powered by a custom 1,700-line vanilla JS scrub engine driving 46 Blender/KTX2 24fps clips alongside an AI services workbench.',
    stack: ['NEXT.JS 15', 'REACT 19', 'KTX2 / WEBGL', 'CUSTOM SCRUB'],
    ownership: [
      'Shipped the flagship studio portal pairing smooth frame-accurate video scrubbing with technical services pages.',
      'Built the custom ~1,700-line vanilla JS timeline scrub engine driving 46 Blender/KTX2 24fps clips.',
      'Delivers Claude Enterprise and Gemini rollout blueprints, Slack support agents, and security audits out of Austin.'
    ],
    linkedPerks: [
      { attr: 'ref', perkId: 'ref-scrub', label: 'SCROLL-SCRUB 3D' },
      { attr: 'ref', perkId: 'ref-motion', label: 'GSAP / THREE.JS' }
    ]
  },
  {
    id: 'home-engine',
    title: 'HOME ENGINE V3',
    badge: 'LOCAL-FIRST RUST',
    category: 'rust-3d',
    domain: 'he CLI · Rust 1.97',
    url: 'https://github.com/tyree88',
    img: '/media/projects/proj-home-engine.webp',
    summary:
      'Supervised multi-agent CLI orchestrator written in Rust 1.97 and SQLite featuring a tamper-evident SHA-256 hash-chained event ledger and byte-exact TypeScript oracle parity.',
    stack: ['RUST 1.97', 'SQLITE', 'SHA-256 LEDGER', 'CLI'],
    ownership: [
      'Architected the local-first Rust he CLI daemon coordinating multi-agent tasks with deterministic state replay.',
      'Implemented a tamper-evident SHA-256 hash-chained SQLite event ledger auditing every agent step.',
      'Maintained byte-exact parity against the TypeScript reference oracle across automated verification suites.'
    ],
    linkedPerks: [
      { attr: 'body', perkId: 'body-legend', label: 'RUST SYSTEMS CORE' },
      { attr: 'body', perkId: 'body-ledger', label: 'HASH-CHAIN LEDGER' }
    ]
  },
  {
    id: 'inventory',
    title: 'INVENTORY (RESLLR)',
    badge: 'NATIVE MACOS APP',
    category: 'rust-3d',
    domain: 'Tauri 2 · Apple Silicon',
    url: 'https://github.com/tyree88',
    img: '/media/projects/proj-inventory.webp',
    summary:
      'Native macOS multi-marketplace inventory and pricing workbench built in Tauri 2, Rust, React, SQLite, Keychain auth, and a Python 3.12 JSON-lines sidecar tested under SIGKILL crashes.',
    stack: ['TAURI 2', 'RUST', 'SQLITE', 'PYTHON 3.12', 'KEYCHAIN'],
    ownership: [
      'Replaced early prototype concepts with a native Apple Silicon desktop app running local SQLite and Rust IPC.',
      'Built the Python 3.12 JSON-lines sidecar bridge with macOS Keychain secret storage for zero plaintext tokens.',
      'Verified durability with automated SIGKILL crash-recovery suites and 10-minute zero-network soak tests.'
    ],
    linkedPerks: [
      { attr: 'body', perkId: 'body-tauri', label: 'TAURI 2 DESKTOP' },
      { attr: 'body', perkId: 'body-sqlite', label: 'LOCAL SQLITE IPC' }
    ]
  }
];

export const SVG_GLYPHS: Record<string, string> = {
  brain:
    '<path d="M9.5 4a2.5 2.5 0 0 0-2.5 2.5c-1.7.3-3 1.8-3 3.5a3.5 3.5 0 0 0 1 2.5A3 3 0 0 0 7 18c.6 1.2 1.8 2 3 2h1V4H9.5z"/><path d="M14.5 4A2.5 2.5 0 0 1 17 6.5c1.7.3 3 1.8 3 3.5a3.5 3.5 0 0 1-1 2.5A3 3 0 0 1 17 18c-.6 1.2-1.8 2-3 2h-1V4h1.5z"/>',
  hand: '<path d="M8 13V6a1.5 1.5 0 1 1 3 0v5"/><path d="M11 11V4.5a1.5 1.5 0 1 1 3 0V11"/><path d="M14 11V6a1.5 1.5 0 1 1 3 0v6"/><path d="M17 12v3a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-3l2-1"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="1"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="15.5" r="1"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M19 4l2 2"/>',
  skull:
    '<path d="M12 3c-4.4 0-7 3.1-7 7 0 2.5 1.1 4.2 2.5 5.2V18h9v-2.8C17.9 14.2 19 12.5 19 10c0-3.9-2.6-7-7-7z"/><circle cx="9.5" cy="10.5" r="1.4"/><circle cx="14.5" cy="10.5" r="1.4"/><path d="M10 18v3M14 18v3"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 8.5 3.8 3.8 0 0 0 7 18z"/><path d="M9 14l2-2 2 2M11 12v4"/>',
  server: '<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
  db: '<ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13"/><path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/>',
  chain: '<rect x="3" y="8" width="7" height="8" rx="1.5"/><rect x="14" y="8" width="7" height="8" rx="1.5"/><path d="M10 12h4"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6.2-6.2"/><circle cx="12" cy="12" r="1"/>',
  layers: '<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5l9 4.5 9-4.5"/>'
};

export const ATTR_ORDER: AttrKey[] = ['int', 'cool', 'tech', 'ref', 'body'];

export const SKILL_TREES: Record<AttrKey, SkillTreeDef> = {
  int: {
    name: 'INTELLIGENCE',
    level: 20,
    subtitle: 'Applied AI & Agents',
    xp: '2048 / 2048',
    defaultPerk: 'int-legend',
    nodes: [
      {
        id: 'int-legend', code: 'FNC_9001', label: 'AGENT ORCHESTRATION', tier: 'legend', kind: 'legend', x: 50, y: 14, rank: '1/1', pips: 1, glyph: 'hand',
        desc: 'Designs and ships multi-agent systems with strict human-in-the-loop checkpoints, cost visibility, and deterministic refusal paths.',
        ranks: ['LV.1: Parallel agent design handling 10k claims/day vs 3k manual baseline.', 'LV.2: Routes uncertain outputs to humans before EHR or system-of-record writes.'],
        projects: ['ruleshift', 'ephemeral-agents', 'patientlxa']
      },
      {
        id: 'int-langgraph', code: 'FNC_7410', label: 'LANGGRAPH FLOWS', tier: 'phenom', kind: 'keystone', x: 50, y: 38, rank: '3/3', pips: 3, glyph: 'brain',
        desc: 'Builds stateful agent graphs with branching tool policies, refusal gates, and strict per-org context isolation.',
        ranks: ['LV.1: Graph routing with typed state schemas.', 'LV.2: Hard refusal rules stopping cross-tenant retrieval.', 'LV.3: Retry and checkpoint recovery for production runs.'],
        projects: ['ruleshift', 'ephemeral-agents']
      },
      {
        id: 'int-evals', code: 'FNC_7422', label: 'LANGFUSE EVALS', tier: 'phenom', kind: 'satellite', x: 24, y: 38, rank: '2/2', pips: 2, glyph: 'radar',
        desc: 'Wires evaluation traces and confidence thresholds ahead of sensitive production writes and vendor reviews.',
        ranks: ['LV.1: Full step-level trace logging for executive and security walkthroughs.', 'LV.2: Automated CI gates flagging PHI leaks and vocabulary drift.'],
        projects: ['patientlxa', 'ruleshift']
      },
      {
        id: 'int-gemini', code: 'FNC_7458', label: 'GEMINI / CLAUDE ENT', tier: 'phenom', kind: 'satellite', x: 76, y: 38, rank: '2/2', pips: 2, glyph: 'bolt',
        desc: 'Configures enterprise Claude and Gemini workspaces with role-based skills, plugins, and zero cross-team leakage.',
        ranks: ['LV.1: Sales and ops Slack agents resolving 5-10 requests/week.', 'LV.2: Bug triage agents opening draft GitHub PRs for review.'],
        projects: ['tempered-labs', 'patientlxa']
      },
      {
        id: 'int-mcp', code: 'FNC_5120', label: 'MCP SERVER BUS', tier: 'pro', kind: 'keystone', x: 30, y: 63, rank: '2/2', pips: 2, glyph: 'chip',
        desc: 'Builds Model Context Protocol servers linking local and cloud tools with scoped OAuth and per-org tool authorization.',
        ranks: ['LV.1: Internal MCP servers bridged to Google Workspace OAuth & WorkOS.', 'LV.2: Bring-your-own-agent adapters for local civic evidence inspection.'],
        projects: ['ruleshift', 'pennie']
      },
      {
        id: 'int-pgvector', code: 'FNC_5144', label: 'PGVECTOR RAG', tier: 'pro', kind: 'keystone', x: 70, y: 63, rank: '2/2', pips: 2, glyph: 'db',
        desc: 'Grounds agent responses in cited Postgres pgvector embeddings so every compliance or civic claim traces to a source.',
        ranks: ['LV.1: Hybrid metadata + vector search scoped per org.', 'LV.2: Citation-required output contracts preventing unsupported claims.'],
        projects: ['ruleshift', 'pennie']
      },
      {
        id: 'int-qwen', code: 'FNC_5180', label: 'LOCAL MODELS', tier: 'pro', kind: 'satellite', x: 50, y: 63, rank: '1/1', pips: 1, glyph: 'server', accent: 'red',
        desc: 'Runs networkless local Qwen3 inference workers inside sandboxed test rigs for deterministic security verification.',
        ranks: ['LV.1: Offline worker execution with zero egress.'],
        projects: ['ephemeral-agents']
      },
      {
        id: 'int-python', code: 'FNC_3011', label: 'PYTHON / FASTAPI', tier: 'rookie', kind: 'keystone', x: 30, y: 86, rank: '1/1', pips: 1, glyph: 'code',
        desc: 'Core backend stack for OCR bridges, identity automation, scikit-learn rule consolidation, and BAA-hardened APIs.',
        ranks: ['LV.1: Consolidated 500+ claims rules into 13 maintainable Python formulas.'],
        projects: ['patientlxa', 'ephemeral-agents', 'inventory']
      },
      {
        id: 'int-prompt', code: 'FNC_3040', label: 'SERVER OVERRIDES', tier: 'rookie', kind: 'keystone', x: 70, y: 86, rank: '1/1', pips: 1, glyph: 'layers',
        desc: 'Enforces server-side system prompt overrides, output redaction, and schema validation instead of trusting client inputs.',
        ranks: ['LV.1: Strips tracebacks and enforces strict JSON schemas at API boundary.'],
        projects: ['patientlxa', 'ruleshift']
      },
      {
        id: 'int-slack', code: 'FNC_3092', label: 'AGENT WORKFLOWS', tier: 'rookie', kind: 'satellite', x: 11, y: 86, rank: '1/1', pips: 1, glyph: 'bolt',
        desc: 'Connects n8n, Slack, and Google Drive PDFs via service-account APIs into daily operations.',
        ranks: ['LV.1: Automated intake and routing with human sign-off.'],
        projects: ['tempered-labs']
      },
      {
        id: 'int-sklearn', code: 'FNC_3098', label: 'DATA & SCIKIT-LEARN', tier: 'rookie', kind: 'satellite', x: 89, y: 86, rank: '1/1', pips: 1, glyph: 'radar',
        desc: 'Denial analytics, insurer ranking in Python, and QuickSight SQL dashboards measuring agent cost vs staff hours.',
        ranks: ['LV.1: Backed expansion contracts across 2 of 4 enterprise accounts.'],
        projects: ['patientlxa']
      }
    ],
    edges: [
      ['int-python', 'int-mcp', true],
      ['int-prompt', 'int-pgvector', true],
      ['int-slack', 'int-python', false],
      ['int-sklearn', 'int-prompt', false],
      ['int-mcp', 'int-qwen', false],
      ['int-pgvector', 'int-qwen', false],
      ['int-mcp', 'int-langgraph', true],
      ['int-pgvector', 'int-langgraph', true],
      ['int-evals', 'int-langgraph', false],
      ['int-gemini', 'int-langgraph', false],
      ['int-langgraph', 'int-legend', true]
    ]
  },
  cool: {
    name: 'COOL',
    level: 20,
    subtitle: 'Zero-Trust & Identity',
    xp: '2048 / 2048',
    defaultPerk: 'cool-legend',
    nodes: [
      {
        id: 'cool-legend', code: 'FNC_8001', label: 'ZERO-TRUST AUTHORITY', tier: 'legend', kind: 'legend', x: 50, y: 14, rank: '1/1', pips: 1, glyph: 'eye',
        desc: 'Traces every system for where an agent can fail open, leak data, or hold a stale token. Ships enforceable identity boundaries.',
        ranks: ['LV.1: Authority core with task-scoped grants, audit trails, and live kill switches.'],
        projects: ['ephemeral-agents', 'patientlxa', 'ruleshift']
      },
      {
        id: 'cool-revoke', code: 'FNC_8120', label: 'MID-SESSION REVOCATION', tier: 'phenom', kind: 'keystone', x: 30, y: 38, rank: '3/3', pips: 3, glyph: 'skull', accent: 'red',
        desc: 'Invalidates running agent permissions immediately via dual pre-read and pre-release checks before sensitive output leaves.',
        ranks: ['LV.1: Unix socket PID/UID caller validation.', 'LV.2: Dual pre-read / pre-release check gates.', 'LV.3: Instant kill-switch trace in React Flow playground.'],
        projects: ['ephemeral-agents']
      },
      {
        id: 'cool-failclosed', code: 'FNC_8145', label: 'FAIL-CLOSED AUTH', tier: 'phenom', kind: 'keystone', x: 70, y: 38, rank: '3/3', pips: 3, glyph: 'lock',
        desc: 'Hardens backends for sponsor security reviews: default-deny routing, TLS webhook verification, and redacted logs.',
        ranks: ['LV.1: Per-organization isolation across API and DB.', 'LV.2: Automated outbound-allowlist CI enforcement.', 'LV.3: Zero plaintext tracebacks or PHI in logs.'],
        projects: ['patientlxa', 'ruleshift']
      },
      {
        id: 'cool-spiffe', code: 'FNC_8202', label: 'SPIFFE / SPIRE MTLS', tier: 'phenom', kind: 'satellite', x: 11, y: 38, rank: '2/2', pips: 2, glyph: 'shield',
        desc: 'Short-lived cryptographic workload identities eliminating static secrets between distributed agent processes.',
        ranks: ['LV.1: Local mTLS workload lab.', 'LV.2: Zero stored static keys on disk.'],
        projects: ['ephemeral-agents']
      },
      {
        id: 'cool-rls', code: 'FNC_6014', label: 'POSTGRES RLS', tier: 'pro', kind: 'keystone', x: 50, y: 63, rank: '2/2', pips: 2, glyph: 'db',
        desc: 'Moves consent, block rules, and multi-tenant boundaries straight into PostgreSQL row-level security policies.',
        ranks: ['LV.1: Enforced player consent & block isolation in Guessers.', 'LV.2: Manual approval gates blocking unintended schema drift.'],
        projects: ['guessers', 'ruleshift']
      },
      {
        id: 'cool-oidc', code: 'FNC_6055', label: 'OIDC & WORKLOAD ID', tier: 'pro', kind: 'satellite', x: 22, y: 63, rank: '2/2', pips: 2, glyph: 'key',
        desc: 'Exchanges signed OIDC tokens for short-lived credentials across Terraform Cloud, Azure AKS, and GCP clusters.',
        ranks: ['LV.1: Eliminated stored static keys across field demos.', 'LV.2: Azure workload identity for 2,300+ user AKS gateway.'],
        projects: ['ephemeral-agents']
      },
      {
        id: 'cool-sso', code: 'FNC_6088', label: 'SAML SSO / WORKOS', tier: 'pro', kind: 'satellite', x: 78, y: 63, rank: '2/2', pips: 2, glyph: 'lock',
        desc: 'Enterprise identity onboarding covering Google Workspace OAuth, WorkOS, SAML SSO, SCIM provisioning, and RBAC.',
        ranks: ['LV.1: Production SSO/SCIM workspace rollouts.', 'LV.2: Scoped Google OAuth sessions in consumer & compliance apps.'],
        projects: ['ruleshift', 'guessers']
      },
      {
        id: 'cool-vault', code: 'FNC_4010', label: 'VAULT / AKEYLESS', tier: 'rookie', kind: 'keystone', x: 30, y: 86, rank: '1/1', pips: 1, glyph: 'shield',
        desc: 'HashiCorp Certified Vault Associate. Dynamic secrets, Sentinel policy-as-code, HCL policies, and PAM/KMS rotation.',
        ranks: ['LV.1: Trained 20+ partner architects on CipherTrust Manager integration.'],
        projects: ['ephemeral-agents']
      },
      {
        id: 'cool-siem', code: 'FNC_4040', label: 'SPLUNK / DATADOG', tier: 'rookie', kind: 'keystone', x: 70, y: 86, rank: '1/1', pips: 1, glyph: 'radar',
        desc: 'Streams Vault, Akeyless, and API audit logs into Splunk and Datadog during POCs to prove telemetry integrity.',
        ranks: ['LV.1: Verified end-to-end audit log delivery ahead of sign-off.'],
        projects: ['patientlxa']
      },
      {
        id: 'cool-keychain', code: 'FNC_4082', label: 'MACOS KEYCHAIN', tier: 'rookie', kind: 'satellite', x: 50, y: 86, rank: '1/1', pips: 1, glyph: 'key',
        desc: 'Stores desktop app credentials securely in the OS Keychain instead of config files or environment dumps.',
        ranks: ['LV.1: Used in native Inventory desktop workbench.'],
        projects: ['inventory']
      }
    ],
    edges: [
      ['cool-vault', 'cool-oidc', false],
      ['cool-vault', 'cool-rls', true],
      ['cool-keychain', 'cool-rls', false],
      ['cool-siem', 'cool-rls', true],
      ['cool-siem', 'cool-sso', false],
      ['cool-oidc', 'cool-revoke', false],
      ['cool-rls', 'cool-revoke', true],
      ['cool-rls', 'cool-failclosed', true],
      ['cool-sso', 'cool-failclosed', false],
      ['cool-spiffe', 'cool-revoke', false],
      ['cool-revoke', 'cool-legend', true],
      ['cool-failclosed', 'cool-legend', true]
    ]
  },
  tech: {
    name: 'TECH ABILITY',
    level: 20,
    subtitle: 'Cloud & Kubernetes',
    xp: '2048 / 2048',
    defaultPerk: 'tech-legend',
    nodes: [
      {
        id: 'tech-legend', code: 'FNC_6001', label: 'CLOUD ARCHITECT', tier: 'legend', kind: 'legend', x: 50, y: 14, rank: '1/1', pips: 1, glyph: 'cloud',
        desc: '7 years turning enterprise cloud POCs into daily production across GCP, Azure AKS, and OCI under strict IAM controls.',
        ranks: ['LV.1: 30+ closed deals year one at HashiCorp, 4 straight quarters over quota.'],
        projects: ['patientlxa', 'pennie']
      },
      {
        id: 'tech-k8s', code: 'FNC_6110', label: 'GKE / AKS / VCLUSTER', tier: 'phenom', kind: 'keystone', x: 50, y: 38, rank: '3/3', pips: 3, glyph: 'server',
        desc: 'Standardizes Kubernetes clusters with Helm, External Secrets Operator, and vCluster to maximize isolation and slash spend.',
        ranks: ['LV.1: Cut shared GKE demo cloud costs by 50%.', 'LV.2: Deployed 2,300+ user AKS secrets gateway.', 'LV.3: Debugged broken upgrades, Helm configs, and TLS certs live.'],
        projects: ['patientlxa']
      },
      {
        id: 'tech-kms', code: 'FNC_6140', label: 'CLOUD IAM & KMS', tier: 'phenom', kind: 'satellite', x: 22, y: 38, rank: '2/2', pips: 2, glyph: 'lock',
        desc: 'Job-specific service accounts, Cloud KMS Vault auto-unseal, and prospect-isolated encryption key shares.',
        ranks: ['LV.1: Zero shared god-mode service accounts.', 'LV.2: Customer-owned KMS shares preventing vendor decryption.'],
        projects: ['patientlxa', 'ephemeral-agents']
      },
      {
        id: 'tech-hadr', code: 'FNC_6190', label: 'HA / DR & FAILOVER', tier: 'phenom', kind: 'satellite', x: 78, y: 38, rank: '2/2', pips: 2, glyph: 'shield',
        desc: 'Authors dynamic-secrets failover test plans validating RTO/RPO resilience before enterprise expansion.',
        ranks: ['LV.1: Reproducible failover demos for executive stakeholders.', 'LV.2: Production upgrade rollback playbooks.'],
        projects: ['home-engine']
      },
      {
        id: 'tech-tf', code: 'FNC_5201', label: 'TERRAFORM & GITOPS', tier: 'pro', kind: 'keystone', x: 30, y: 63, rank: '2/2', pips: 2, glyph: 'layers',
        desc: 'HashiCorp Certified Terraform Associate. Builds reusable IaC modules, Sentinel guardrails, and CI/CD delivery lanes.',
        ranks: ['LV.1: Workshops delivered to 100+ enterprise engineers.', 'LV.2: Automated AKS/GKE environment bootstrap pipelines.'],
        projects: ['patientlxa']
      },
      {
        id: 'tech-run', code: 'FNC_5240', label: 'CLOUD RUN & SERVERLESS', tier: 'pro', kind: 'keystone', x: 70, y: 63, rank: '2/2', pips: 2, glyph: 'bolt',
        desc: 'Deploys short-lived batch jobs, APIs, and civic backends on Cloud Run, App Engine, and Firebase.',
        ranks: ['LV.1: Job-specific runtime credentials for Prefect workflow POCs.', 'LV.2: Scaled Penhole civic backend to 2,000+ users.'],
        projects: ['pennie', 'tempered-labs']
      },
      {
        id: 'tech-oci', code: 'FNC_3110', label: 'ORACLE CLOUD (OCI)', tier: 'rookie', kind: 'keystone', x: 30, y: 86, rank: '1/1', pips: 1, glyph: 'server',
        desc: 'Enterprise discovery and Python identity automation across OCI and Oracle Identity Cloud APIs.',
        ranks: ['LV.1: Automated 70,000-user cleanup from 1 week to 2 hours.'],
        projects: ['ephemeral-agents']
      },
      {
        id: 'tech-net', code: 'FNC_3150', label: 'PRIVATELINK & TLS', tier: 'rookie', kind: 'keystone', x: 70, y: 86, rank: '1/1', pips: 1, glyph: 'chip',
        desc: 'Troubleshoots DNS, firewalls, PrivateLink tunnels, and certificate chains alongside customer network teams.',
        ranks: ['LV.1: Fast root-cause isolation on blocked enterprise rollouts.'],
        projects: ['patientlxa']
      },
      {
        id: 'tech-bq', code: 'FNC_3195', label: 'BIGQUERY & ETL', tier: 'rookie', kind: 'satellite', x: 50, y: 86, rank: '1/1', pips: 1, glyph: 'db',
        desc: 'SQL/Python analytics pipelines powering product release prioritization and executive ROI tracking.',
        ranks: ['LV.1: Built civic engagement pipelines for Penhole.'],
        projects: ['pennie']
      }
    ],
    edges: [
      ['tech-oci', 'tech-tf', true],
      ['tech-bq', 'tech-tf', false],
      ['tech-bq', 'tech-run', false],
      ['tech-net', 'tech-run', true],
      ['tech-tf', 'tech-k8s', true],
      ['tech-run', 'tech-k8s', true],
      ['tech-kms', 'tech-k8s', false],
      ['tech-hadr', 'tech-k8s', false],
      ['tech-k8s', 'tech-legend', true]
    ]
  },
  ref: {
    name: 'REFLEXES',
    level: 19,
    subtitle: 'Full-Stack & 3D UI',
    xp: '1920 / 2048',
    defaultPerk: 'ref-legend',
    nodes: [
      {
        id: 'ref-legend', code: 'FNC_5001', label: 'NEXT.JS 16 / PWA', tier: 'legend', kind: 'legend', x: 50, y: 14, rank: '1/1', pips: 1, glyph: 'cube',
        desc: 'Builds fast, tactile web apps with zero bloat, combining Next.js, React 19, Vue 3.5, and SvelteKit with crisp HUD choreography.',
        ranks: ['LV.1: Live beta consumer PWA (Guessers) & studio flagship (Tempered Labs).'],
        projects: ['guessers', 'tempered-labs', 'pennie']
      },
      {
        id: 'ref-scrub', code: 'FNC_5111', label: 'SCROLL-SCRUB 3D', tier: 'phenom', kind: 'keystone', x: 30, y: 38, rank: '3/3', pips: 3, glyph: 'layers',
        desc: 'Engineered a ~1,700-line vanilla JS scroll-scrubbing engine driving 46 Blender/KTX2 24fps diorama clips.',
        ranks: ['LV.1: Frame-accurate scroll timelines.', 'LV.2: Progressive KTX2/video buffering.', 'LV.3: Direct integration with Next.js 15 App Router.'],
        projects: ['tempered-labs']
      },
      {
        id: 'ref-flow', code: 'FNC_5150', label: 'REACT FLOW GRAPHS', tier: 'phenom', kind: 'keystone', x: 70, y: 38, rank: '2/2', pips: 2, glyph: 'chip',
        desc: 'Turns complex agent permissions, revocation states, and compliance evidence chains into clear interactive schematics.',
        ranks: ['LV.1: Live Ephemeral Agents revocation playground.', 'LV.2: Visual node-edge diagnostics for non-technical reviewers.'],
        projects: ['ephemeral-agents', 'ruleshift']
      },
      {
        id: 'ref-motion', code: 'FNC_5210', label: 'GSAP / THREE.JS', tier: 'pro', kind: 'keystone', x: 50, y: 63, rank: '2/2', pips: 2, glyph: 'bolt',
        desc: 'Choreographs reduced-motion-safe neural transitions, parallax cyberspace particles, and GPU-composited micro-interactions.',
        ranks: ['LV.1: 60fps canvas FX & WebGL shaders.', 'LV.2: Accessible prefers-reduced-motion fallbacks.'],
        projects: ['tempered-labs']
      },
      {
        id: 'ref-vue', code: 'FNC_5230', label: 'VUE 3.5 / STRICT TS', tier: 'pro', kind: 'satellite', x: 20, y: 63, rank: '2/2', pips: 2, glyph: 'code',
        desc: 'Analytical regulated clinical workbench UI built with strict TypeScript contracts and zero clinical decision verbs.',
        ranks: ['LV.1: 3-column synthetic label comparison grid.', 'LV.2: Automated vocabulary gate in CI.'],
        projects: ['patientlxa']
      },
      {
        id: 'ref-pw', code: 'FNC_5270', label: 'PLAYWRIGHT E2E', tier: 'pro', kind: 'satellite', x: 80, y: 63, rank: '2/2', pips: 2, glyph: 'shield',
        desc: 'Tests real desktop and mobile user flows end-to-end before shipping consumer betas or enterprise releases.',
        ranks: ['LV.1: Automated commissioner & mobile flows on Guessers.', 'LV.2: Console error and broken-asset zero-tolerance checks.'],
        projects: ['guessers', 'patientlxa']
      },
      {
        id: 'ref-react', code: 'FNC_3210', label: 'REACT 19 / SVELTE 5', tier: 'rookie', kind: 'keystone', x: 32, y: 86, rank: '1/1', pips: 1, glyph: 'code',
        desc: 'Comfortable across React 19, SvelteKit, Tailwind, and custom CSS design systems without leaning on generic templates.',
        ranks: ['LV.1: Production design systems tuned per product brand.'],
        projects: ['pennie', 'guessers']
      },
      {
        id: 'ref-gis', code: 'FNC_3260', label: 'GIS & CARTOGRAPHY', tier: 'rookie', kind: 'keystone', x: 68, y: 86, rank: '1/1', pips: 1, glyph: 'radar',
        desc: 'UT Austin Geography (GIS) degree foundation applied to parcel maps, civic rezoning feeds, and spatial data UX.',
        ranks: ['LV.1: Austin civic spatial intel in Pennie.'],
        projects: ['pennie']
      }
    ],
    edges: [
      ['ref-react', 'ref-vue', false],
      ['ref-react', 'ref-motion', true],
      ['ref-gis', 'ref-motion', true],
      ['ref-gis', 'ref-pw', false],
      ['ref-vue', 'ref-scrub', false],
      ['ref-motion', 'ref-scrub', true],
      ['ref-motion', 'ref-flow', true],
      ['ref-pw', 'ref-flow', false],
      ['ref-scrub', 'ref-legend', true],
      ['ref-flow', 'ref-legend', true]
    ]
  },
  body: {
    name: 'BODY',
    level: 18,
    subtitle: 'Local-First Rust & Data',
    xp: '1860 / 2048',
    defaultPerk: 'body-legend',
    nodes: [
      {
        id: 'body-legend', code: 'FNC_4001', label: 'RUST SYSTEMS CORE', tier: 'legend', kind: 'legend', x: 50, y: 14, rank: '1/1', pips: 1, glyph: 'gear',
        desc: 'Builds fast, crash-resilient local-first tools in Rust 1.97, SQLite, and Tauri 2 that verify state offline with zero cloud lock-in.',
        ranks: ['LV.1: Powers both Home Engine v3 CLI and native macOS Inventory app.'],
        projects: ['home-engine', 'inventory']
      },
      {
        id: 'body-ledger', code: 'FNC_4110', label: 'HASH-CHAIN LEDGER', tier: 'phenom', kind: 'keystone', x: 30, y: 38, rank: '3/3', pips: 3, glyph: 'chain',
        desc: 'Tamper-evident SHA-256 hash-chained SQLite event log with byte-exact TypeScript reference oracle parity.',
        ranks: ['LV.1: Append-only cryptographic event chain.', 'LV.2: Deterministic state replay on restart.', 'LV.3: Byte-exact cross-language parity checks.'],
        projects: ['home-engine']
      },
      {
        id: 'body-tauri', code: 'FNC_4144', label: 'TAURI 2 DESKTOP', tier: 'phenom', kind: 'keystone', x: 70, y: 38, rank: '2/2', pips: 2, glyph: 'cube',
        desc: 'Ships native Apple Silicon macOS workbenches combining Rust IPC cores with crisp React frontends and zero Electron bloat.',
        ranks: ['LV.1: Inventory multi-marketplace desktop app.', 'LV.2: Pennie local-first desktop client shell.'],
        projects: ['inventory', 'pennie']
      },
      {
        id: 'body-postgres', code: 'FNC_4210', label: 'POSTGRES 17', tier: 'pro', kind: 'keystone', x: 30, y: 63, rank: '2/2', pips: 2, glyph: 'db',
        desc: 'Relational schema design, RLS isolation, pgvector indexes, and Fastify/FastAPI migrations for regulated and civic workloads.',
        ranks: ['LV.1: Multi-tenant database architecture.', 'LV.2: Safe manual migration gates.'],
        projects: ['pennie', 'guessers', 'patientlxa']
      },
      {
        id: 'body-sqlite', code: 'FNC_4245', label: 'LOCAL SQLITE IPC', tier: 'pro', kind: 'keystone', x: 70, y: 63, rank: '2/2', pips: 2, glyph: 'server',
        desc: 'Pairs local SQLite storage with Python 3.12 JSON-lines sidecar bridges tested under forced crashes.',
        ranks: ['LV.1: SIGKILL crash-recovery verification.', 'LV.2: 10-minute zero-network soak testing.'],
        projects: ['inventory', 'home-engine']
      },
      {
        id: 'body-fastify', code: 'FNC_3310', label: 'FASTIFY & NODE 26', tier: 'rookie', kind: 'keystone', x: 50, y: 86, rank: '1/1', pips: 1, glyph: 'code',
        desc: 'Low-overhead TypeScript backend services and supervisor processes connecting UI, DB, and MCP adapters.',
        ranks: ['LV.1: Drives Pennie API and Ephemeral Agents supervisor.'],
        projects: ['pennie', 'ephemeral-agents']
      },
      {
        id: 'body-soak', code: 'FNC_3360', label: 'CHAOS & SOAK TESTS', tier: 'rookie', kind: 'satellite', x: 16, y: 86, rank: '1/1', pips: 1, glyph: 'skull', accent: 'red',
        desc: 'Kills worker processes mid-write and cuts network links to prove recovery guarantees hold outside demos.',
        ranks: ['LV.1: Automated recovery suites on Inventory and Home Engine.'],
        projects: ['inventory', 'home-engine']
      },
      {
        id: 'body-etl', code: 'FNC_3390', label: 'FHIR & CIVIC ETL', tier: 'rookie', kind: 'satellite', x: 84, y: 86, rank: '1/1', pips: 1, glyph: 'layers',
        desc: 'Ingests structured FHIR/CCD health records and municipal agendas cleanly with provenance metadata.',
        ranks: ['LV.1: Metriport/Flexpa synthetic flows & Penhole ETL history.'],
        projects: ['patientlxa', 'pennie']
      }
    ],
    edges: [
      ['body-soak', 'body-postgres', false],
      ['body-fastify', 'body-postgres', true],
      ['body-fastify', 'body-sqlite', true],
      ['body-etl', 'body-sqlite', false],
      ['body-postgres', 'body-ledger', true],
      ['body-sqlite', 'body-tauri', true],
      ['body-ledger', 'body-legend', true],
      ['body-tauri', 'body-legend', true]
    ]
  }
};

export const HACK_VIEWS: Record<HackKey, { ram: number; chip: string; title: string; lead: string }> = {
  profile: { ram: 2, chip: 'AUSTIN, TX · READY', title: 'KIROSHI TARGET SCAN // PROFILE', lead: '' },
  projects: {
    ram: 5,
    chip: '8 DEPLOYMENTS',
    title: 'PROJECT DATABASE // ALL 8 BREACHED NODES',
    lead: 'Full 2026 roster across consumer PWAs, Austin civic tools, agent security, regulated healthcare, local-first Rust tooling, and 3D web engineering. Click any card for its schematic and live system trace.'
  },
  experience: { ram: 6, chip: '7 GIGS · 7 YEARS', title: 'JOURNAL // COMPLETED & ACTIVE GIGS', lead: '' },
  skills: { ram: 3, chip: '5 ATTRIBUTES · 46 PERKS', title: 'CHARACTER PERKS // INTERACTIVE SKILL TREE', lead: '' },
  ping: { ram: 1, chip: 'UPLINK OPEN', title: 'ENCRYPTED HOLO-UPLINK // PING', lead: '' }
};

export const LOADOUT_PRESETS: Record<PresetKey, LoadoutPreset> = {
  all: { label: 'ALL 5-TO-9', projFilter: 'all', attr: 'int', perk: 'int-legend', implants: null },
  fde: {
    label: 'FDE / AI', projFilter: 'agent-security', attr: 'int', perk: 'int-legend',
    implants: ['cw-earned', 'cw-leashes', 'cw-tinkerer', 'cw-ownership', 'cw-honesty', 'cw-calm', 'cw-deck', 'cw-kiroshi', 'cw-meet', 'cw-why-ea-he', 'cw-why-inv-rs', 'cw-antislop']
  },
  sa: {
    label: 'CLOUD / SEC SA', projFilter: 'agent-security', attr: 'cool', perk: 'cool-legend',
    implants: ['cw-earned', 'cw-leashes', 'cw-ownership', 'cw-honesty', 'cw-calm', 'cw-kiroshi', 'cw-meet', 'cw-austin', 'cw-9to5', 'cw-deck', 'cw-why-ea-he']
  },
  founder: {
    label: 'FOUNDER & 3D', projFilter: 'civic-consumer', attr: 'ref', perk: 'ref-legend',
    implants: ['cw-local', 'cw-tinkerer', 'cw-point', 'cw-9to5', 'cw-gis', 'cw-diegetic', 'cw-brackets', 'cw-antislop', 'cw-deck', 'cw-insp', 'cw-why-guessers', 'cw-why-pennie', 'cw-austin', 'cw-pace']
  }
};

export const GIGS_DATA: GigEntry[] = [
  {
    id: 'tempered-labs', company: 'TEMPERED LABS', dates: 'JAN 2026 - PRESENT', status: 'ACTIVE GIG', statusCls: 'live',
    role: 'Technical Lead & Founder · Austin, TX',
    scope: 'Builds secure AI applications, regulated healthcare data tools, and enterprise workspace rollouts.',
    objectives: [
      "Hardened PatientLXA's FastAPI and Postgres backend with per-org isolation, fail-closed auth, webhook TLS verification, redacted audit logs, and outbound allowlists.",
      "Built RuleShift's internal MCP server and Supabase pgvector search console with Google Workspace OAuth, WorkOS, and LangGraph refusal rules.",
      'Configured Claude Enterprise and Gemini workspaces with role-based MCP permissions, plus Slack and GitHub PR triage agents.'
    ],
    projects: ['patientlxa', 'ruleshift', 'tempered-labs'],
    perk: { attr: 'int', perkId: 'int-legend', label: 'AGENT ORCHESTRATION' },
    cw: 'cw-deck'
  },
  {
    id: 'smarter-tech', company: 'SMARTER TECHNOLOGIES', dates: 'APR 2025 - APR 2026', status: 'COMPLETED ✓', statusCls: '',
    role: 'Technical Product Manager',
    scope: 'Led delivery for 7 AI agent projects in healthcare revenue workflows across 4 clients.',
    objectives: [
      'Built a FastAPI OCR bridge for legacy EHR workflows with Langfuse evaluation gates routing uncertain outputs to humans, clearing 3 agents at 2 accounts for launch.',
      'Designed a parallel multi-agent architecture handling up to 10,000 claims/day vs a 3,000-claim manual baseline; consolidated 500+ rules into 13 core Python formulas.',
      'Walked client security leaders, executives, and clinic staff through step-by-step agent traces to earn production EHR security sign-off.',
      'Built Amazon QuickSight SQL dashboards tracking agent cost vs staff time, supporting expansion contracts at 2 of 4 clients.'
    ],
    projects: ['patientlxa'],
    perk: { attr: 'int', perkId: 'int-evals', label: 'LANGFUSE EVALS' },
    cw: 'cw-meet'
  },
  {
    id: 'prefect', company: 'PREFECT', dates: 'JUN 2024 - APR 2025', status: 'COMPLETED ✓', statusCls: '',
    role: 'Solutions Architect',
    scope: 'Architected GCP workflow environments and unblocked enterprise data engineering rollouts.',
    objectives: [
      'Deployed GKE, Cloud Run, Cloud IAM, and service-account POCs where batch jobs ran with short-lived runtime credentials.',
      'Debugged Python SDK, SQL/ETL pipeline, and PrivateLink networking issues alongside customer data engineers.',
      'Configured SSO, SCIM provisioning, and RBAC for customer workspaces and authored Customer Success reference blueprints.'
    ],
    projects: ['tempered-labs'],
    perk: { attr: 'tech', perkId: 'tech-run', label: 'CLOUD RUN & SERVERLESS' },
    cw: 'cw-calm'
  },
  {
    id: 'akeyless', company: 'AKEYLESS', dates: 'APR 2023 - JUN 2024', status: 'COMPLETED ✓', statusCls: '',
    role: 'Professional Services & Solutions Architect',
    scope: 'Delivered enterprise secrets management, workload identity, and GKE demo automation.',
    objectives: [
      'Deployed AKS gateways via Helm and Terraform for 2,300+ users enforcing SAML SSO, dynamic secret rotation, and Azure workload identity with zero static cluster keys.',
      'Standardized shared GKE demo clusters with Terraform, Cloud IAM, and vCluster to cut demo cloud costs 50% while isolating prospect key shares in Cloud KMS.',
      'Engineered a keyless OIDC non-human identity integration for Terraform Cloud and trained 20+ partner architects at Thales.'
    ],
    projects: ['ephemeral-agents'],
    perk: { attr: 'cool', perkId: 'cool-oidc', label: 'OIDC & WORKLOAD ID' },
    cw: 'cw-kiroshi'
  },
  {
    id: 'hashicorp', company: 'HASHICORP', dates: 'JUL 2021 - APR 2023', status: 'COMPLETED ✓', statusCls: '',
    role: 'Solutions Engineer II',
    scope: 'Led Terraform and Vault enterprise technical presales across financial services, energy, and university teams.',
    objectives: [
      'Architected GCP deployments with Terraform, Cloud KMS Vault auto-unseal, and Splunk/Datadog audit streaming; supported 30+ closed deals in year one and beat quota 4 straight quarters.',
      'Built policy-as-code demos in HashiCorp Sentinel, wrote Vault HCL policies, and led 10+ workshops for 100+ engineers.'
    ],
    projects: ['ephemeral-agents'],
    perk: { attr: 'tech', perkId: 'tech-tf', label: 'TERRAFORM & GITOPS' },
    cw: 'cw-honesty'
  },
  {
    id: 'oracle', company: 'ORACLE', dates: 'JUL 2019 - JUL 2021', status: 'COMPLETED ✓', statusCls: '',
    role: 'Enterprise Cloud Architect',
    scope: 'OCI cloud discovery, proofs of concept, and Python identity directory automation.',
    objectives: [
      "Automated a 70,000-user identity directory cleanup in Python via Oracle Identity Cloud APIs, cutting 1 week of manual work down to 2 hours; adopted by Oracle's product team."
    ],
    projects: ['home-engine'],
    perk: { attr: 'tech', perkId: 'tech-oci', label: 'ORACLE CLOUD (OCI)' },
    cw: 'cw-tinkerer'
  },
  {
    id: 'penhole', company: 'PENHOLE', dates: 'JUN 2019 - JAN 2025', status: 'FOUNDER GIG', statusCls: 'founder',
    role: 'Co-Founder & CTO · Capital Factory',
    scope: 'Civic-information mobile and analytics platform connecting residents with primary legislative records.',
    objectives: [
      'Hired and led 5 developers to ship a React Native civic app on GCP (App Engine, Cloud Run, Firebase), scaling to 2,000+ users and Capital Factory accelerator acceptance.',
      'Designed auth and database schemas and built Python/SQL BigQuery engagement pipelines that later inspired local-first Pennie.'
    ],
    projects: ['pennie'],
    perk: { attr: 'tech', perkId: 'tech-bq', label: 'BIGQUERY & ETL' },
    cw: 'cw-why-pennie'
  }
];

export const CW_ICONS: Record<string, string> = {
  cortex: '<path d="M12 4a5 5 0 0 0-5 5c0 1.4.5 2.5 1.4 3.4V17h7.2v-4.6A5 5 0 0 0 12 4z"/><path d="M9.5 17v3h5v-3M9 9h6M12 6v6"/>',
  leash: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M8.5 12h7M12 8v8"/>',
  local: '<rect x="4" y="6" width="16" height="12" rx="1"/><path d="M8 10h8M8 14h4"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2-2 2.6-2.6z"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  spine: '<path d="M12 3v18M8 6h8M7 10h10M8 14h8M9 18h6"/>',
  scale: '<path d="M12 3v17M6 7h12M6 7l-2.5 6h5L6 7zM18 7l-2.5 6h5L18 7z"/>',
  fuel: '<path d="M4 17l5-5 4 4 7-7"/><path d="M15 9h5v5"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/>',
  wave: '<path d="M2 12h3l2-6 4 12 3-8 2 4 2-2h4"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/>',
  deck: '<rect x="2" y="7" width="20" height="10" rx="1"/><path d="M6 10h4M6 14h7M16 10l2 2-2 2"/>',
  optic: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>',
  synth: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M7 5v9M11 5v9M15 5v9M17 14h1"/>',
  hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v5M10 11V5a1.5 1.5 0 0 1 3 0v6M13 11V6a1.5 1.5 0 0 1 3 0v6M16 12v3a4.5 4.5 0 0 1-4.5 4.5h-1A4.5 4.5 0 0 1 6 15v-3"/>',
  token: '<circle cx="12" cy="12" r="8"/><path d="M10 9.5a2 2 0 1 1 3.3 1.5c-.6.5-1.3 1-1.3 2v.5M12 16.5h.01"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/><path d="M8 12h2l1.5-2.5L13 14l1.5-2H16"/>',
  chain: '<rect x="3" y="8" width="7" height="8" rx="1.5"/><rect x="14" y="8" width="7" height="8" rx="1.5"/><path d="M10 12h4"/>',
  layers: '<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5l9 4.5 9-4.5"/>',
  city: '<path d="M4 21V10l5-3v14M9 21V4l6 3v14M15 21v-8l5 2v6M2 21h20"/>',
  boot: '<path d="M7 4v9l-2 4v3h14v-3l-3-2V4H7z"/><path d="M7 13h9"/>'
};

export const CW_SYSTEMS: CwSystem[] = [
  {
    id: 'frontal-cortex', side: 'left', name: 'FRONTAL CORTEX', sub: 'GENERAL IDEAS', anchor: [50, 19],
    implants: [
      {
        id: 'cw-earned', short: 'EARNED', name: 'STATUS IS EARNED, NOT ASSERTED', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'ideas', facetLabel: 'GENERAL IDEAS', cost: 24, arm: 60, glyph: 'cortex',
        body: 'Black-box AI paragraphs fall apart fast in healthcare, compliance, and city meetings. I want software that shows its receipts first and waits for a human to sign off before changing real records.',
        mods: ['+24% Signal Clarity: every claim ties back to a source citation', '+18% Human Gate Discipline: blocks silent status flips', 'Refuses fake confidence scores or filler summaries'],
        projects: ['ruleshift', 'patientlxa', 'pennie'], perkJump: { attr: 'int', perkId: 'int-pgvector', label: 'PGVECTOR RAG' }
      },
      {
        id: 'cw-leashes', short: 'LEASHES', name: 'AGENTS NEED LEASHES, NOT HALOS', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'ideas', facetLabel: 'GENERAL IDEAS', cost: 18, arm: 52, glyph: 'leash',
        body: 'Giving an agent a long-lived token and asking politely in a prompt is wishful thinking. I design for short-lived grants, checked callers, and a switch that cuts access mid-run.',
        mods: ['+20% Revocation Speed: dual pre-read and pre-release checks', '+15% Blast-Radius Containment per task grant'],
        projects: ['ephemeral-agents', 'home-engine'], perkJump: { attr: 'cool', perkId: 'cool-revoke', label: 'MID-SESSION REVOCATION' }
      },
      {
        id: 'cw-local', short: 'LOCAL', name: 'LOCAL-FIRST SOVEREIGNTY', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'ideas', facetLabel: 'GENERAL IDEAS', cost: 16, arm: 46, glyph: 'local',
        body: 'Civic filings, shop inventory, and personal agent logs work better when they live fast on your own machine. Cloud sync helps, yet software stays yours when it runs offline first.',
        mods: ['+25% Offline Resilience: SQLite & local IPC stay up with no network', 'Zero vendor lock-in on personal archives'],
        projects: ['home-engine', 'inventory', 'pennie'], perkJump: { attr: 'body', perkId: 'body-sqlite', label: 'LOCAL SQLITE IPC' }
      }
    ]
  },
  {
    id: 'arms', side: 'left', name: 'ARMS', sub: 'BUILDER HABITS', anchor: [28, 39],
    implants: [
      {
        id: 'cw-tinkerer', short: 'TINKERER', name: 'THE TOOL TINKERER REFLEX', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 22, arm: 48, glyph: 'wrench',
        body: 'Whenever a model, runtime, or CLI drops, I learn by picking it up and pushing it past toy demos. That habit turns curiosity into habits I can actually explain in a room full of engineers.',
        mods: ['+30% Ramp Speed on unfamiliar stacks and SDKs', 'Skips hype decks in favor of tested prototypes'],
        projects: ['tempered-labs', 'home-engine'], perkJump: { attr: 'int', perkId: 'int-mcp', label: 'MCP SERVER BUS' }
      },
      {
        id: 'cw-point', short: 'SHIPPED', name: 'POINT AT WHAT I BUILT', rarity: 'TIER 4+', tierClass: 'tier4',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 14, arm: 38, glyph: 'target',
        body: 'I care way more about software people open every day than glossy strategy decks. Small shipped slices beat endless planning notes every time.',
        mods: ['+22% Delivery Focus: prefers clickable proof over abstract specs', '+12% Bias toward end-to-end polish'],
        projects: ['guessers', 'inventory'], perkJump: { attr: 'ref', perkId: 'ref-legend', label: 'NEXT.JS 16 / PWA' }
      }
    ]
  },
  {
    id: 'skeleton', side: 'left', name: 'SKELETON', sub: 'CORE PHILOSOPHY', anchor: [50, 39],
    implants: [
      {
        id: 'cw-ownership', short: 'OWN IT', name: 'CLEAR OWNERSHIP', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 25, arm: 62, glyph: 'spine',
        body: 'Most of my career boils down to owning the build and the customer lifecycle from first whiteboard to daily use. I hate sitting on the sidelines throwing tickets over a wall.',
        mods: ['+28% End-to-End Accountability across product & infra', '+18% Customer Trust retention past pilot handoff'],
        projects: ['patientlxa', 'ruleshift'], perkJump: { attr: 'tech', perkId: 'tech-legend', label: 'CLOUD ARCHITECT' }
      },
      {
        id: 'cw-honesty', short: 'NO HYPE', name: 'ZERO-HYPE HONESTY', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 16, arm: 45, glyph: 'scale',
        body: 'AI is not magic out of a box. Being upfront with security leaders and clinic staff about scale, limits, and failure modes gets you approved faster than pretending a demo never breaks.',
        mods: ['+25% Security Review Pass Rate via candid tradeoffs', 'Eliminates inflated claim multipliers'],
        projects: ['patientlxa', 'ephemeral-agents'], perkJump: { attr: 'int', perkId: 'int-evals', label: 'LANGFUSE EVALS' }
      },
      {
        id: 'cw-9to5', short: '5-TO-9', name: '9-TO-5 FUNDS THE 5-TO-9', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 20, arm: 50, glyph: 'fuel',
        body: 'Seven years across Oracle, HashiCorp, Akeyless, Prefect, and Smarter Technologies taught me how real enterprise systems stay standing. That day job funds my nights building independent ideas at Tempered Labs.',
        mods: ['+20% Cross-Pollination between enterprise rigor & indie speed', '+15% Long-Horizon Builder Patience'],
        projects: ['tempered-labs', 'guessers', 'pennie'], perkJump: { attr: 'ref', perkId: 'ref-scrub', label: 'SCROLL-SCRUB 3D' }
      }
    ]
  },
  {
    id: 'nervous-system', side: 'left', name: 'NERVOUS SYSTEM', sub: 'INTERESTS', anchor: [48, 29],
    implants: [
      {
        id: 'cw-gis', short: 'GIS MAPS', name: 'GIS & URBAN TOPOGRAPHY', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'interests', facetLabel: 'INTERESTS', cost: 18, arm: 36, glyph: 'map',
        body: 'My UT Austin Geography (GIS) degree stuck with me. I still think in neighborhoods, parcel lines, transit corridors, and how zoning choices reshape a block over ten years.',
        mods: ['+24% Spatial Intuition for civic & map-based interfaces', 'Turns messy municipal datasets into visual maps'],
        projects: ['pennie'], perkJump: { attr: 'ref', perkId: 'ref-gis', label: 'GIS & CARTOGRAPHY' }
      },
      {
        id: 'cw-diegetic', short: 'TACTILE UI', name: 'DIEGETIC & TACTILE UI', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'interests', facetLabel: 'INTERESTS', cost: 15, arm: 34, glyph: 'wave',
        body: 'I love software that feels like a real instrument instead of a blank white form: SCADA control boards, 3D scroll worlds, and Cyberdeck glass that responds as you move.',
        mods: ['+22% Interface Craft: choreographed motion with reduced-motion respect', 'High signal density without visual clutter'],
        projects: ['tempered-labs'], perkJump: { attr: 'ref', perkId: 'ref-motion', label: 'GSAP / THREE.JS' }
      },
      {
        id: 'cw-brackets', short: 'BRACKETS', name: 'GROUP BRACKETS & GAME DESIGN', rarity: 'TIER 4+', tierClass: 'tier4',
        facet: 'interests', facetLabel: 'INTERESTS', cost: 14, arm: 30, glyph: 'dice',
        body: 'I geek out on how friend groups make calls, keep score, and talk trash around live events. Fun social loops do not need predatory odds or real-money hooks.',
        mods: ['+18% Playful Product Instinct for private social loops', 'Keeps stakes social, consent-first, and reversible'],
        projects: ['guessers'], perkJump: { attr: 'cool', perkId: 'cool-rls', label: 'POSTGRES RLS' }
      }
    ]
  },
  {
    id: 'integumentary-system', side: 'left', name: 'INTEGUMENTARY SYSTEM', sub: 'BOUNDARIES & TASTE', anchor: [39, 53],
    implants: [
      {
        id: 'cw-calm', short: 'CALM OPS', name: 'CALM IN THE INCIDENT ROOM', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 15, arm: 54, glyph: 'shield',
        body: 'When an upgrade breaks a live gateway or a TLS chain fails, panic wastes an hour. I slow the room down, cross off DNS and firewall assumptions one by one, and fix the root cause.',
        mods: ['+26% Composure under live cutover pressure', '+16% Root-Cause Precision before escalating'],
        projects: ['patientlxa'], perkJump: { attr: 'tech', perkId: 'tech-net', label: 'PRIVATELINK & TLS' }
      },
      {
        id: 'cw-antislop', short: 'NO SLOP', name: 'ANTI-SLOP FILTER', rarity: 'TIER 4+', tierClass: 'crimson',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 14, arm: 36, glyph: 'filter',
        body: 'I have zero patience for bloated buzzwords, fake percentage bars, or copy-paste templates. If a word or box does not carry weight for the reader, cut it.',
        mods: ['Blocks corporate AI filler copy automatically', '+20% Signal-to-Noise on docs, UI, and reviews'],
        projects: ['tempered-labs'], perkJump: { attr: 'ref', perkId: 'ref-vue', label: 'VUE 3.5 / STRICT TS' }
      }
    ]
  },
  {
    id: 'operating-system', side: 'right', name: 'OPERATING SYSTEM', sub: 'STUDIO CORE', anchor: [50, 16],
    implants: [
      {
        id: 'cw-deck', short: 'MK.26 DECK', name: 'TEMPERED LABS MK.26 DECK', rarity: 'ICONIC TIER 5++', tierClass: 'iconic', isOS: true,
        facet: 'why', facetLabel: 'SIDE PROJECTS & WHY', cost: 35, arm: 78, glyph: 'deck',
        body: 'I run Tempered Labs in Austin as one workshop where consulting teaches real constraints and side builds let me push ideas all the way to code. Regulated healthcare work, agent security research, and 3D web experiments all sharpen each other.',
        mods: ['+6 Composable Project Slots: links consulting & indie builds', '+32% Rapid Prototyping Velocity across AI, Rust, and 3D', 'Powered by plainspoken ownership and Austin roots'],
        projects: ['tempered-labs', 'patientlxa', 'ruleshift'], perkJump: { attr: 'int', perkId: 'int-legend', label: 'AGENT ORCHESTRATION' }
      }
    ]
  },
  {
    id: 'face', side: 'right', name: 'FACE', sub: 'OPTICS & INSPIRATIONS', anchor: [50, 22],
    implants: [
      {
        id: 'cw-kiroshi', short: 'SECURITY', name: 'KIROSHI SECURITY LENS', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 20, arm: 56, glyph: 'optic',
        body: 'Years working around Vault and Akeyless changed how I read any diagram. I trace the token first, look for where an agent fails open, and lock the exit before talking features.',
        mods: ['+28% Threat-Path Visibility in architecture reviews', 'Spots static secrets and cross-tenant leaks early'],
        projects: ['ephemeral-agents', 'patientlxa'], perkJump: { attr: 'cool', perkId: 'cool-legend', label: 'ZERO-TRUST AUTHORITY' }
      },
      {
        id: 'cw-insp', short: 'SCI-FI UI', name: 'NIGHT CITY, OBLIVION & SYNTHS', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'inspirations', facetLabel: 'INSPIRATIONS', cost: 15, arm: 32, glyph: 'synth',
        body: "My visual taste pulls from Cyberpunk 2077 menus, Oblivion's glass light-table telemetry, hardware synths, and web engineers who treat a browser viewport like a game engine.",
        mods: ['+24% Atmospheric Polish without sacrificing legibility', 'Pairs retro amber/cyan contrast with dark obsidian glass'],
        projects: ['tempered-labs'], perkJump: { attr: 'ref', perkId: 'ref-motion', label: 'GSAP / THREE.JS' }
      }
    ]
  },
  {
    id: 'hands', side: 'right', name: 'HANDS', sub: 'CONNECTION & GUESSERS', anchor: [79, 55],
    implants: [
      {
        id: 'cw-meet', short: 'TRANSLATE', name: 'MEET PEOPLE WHERE THEY ARE', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'philosophy', facetLabel: 'PHILOSOPHY', cost: 20, arm: 46, glyph: 'hand',
        body: 'I can talk through a clinic workflow in plain English at 9 AM, walk a CISO through failure modes at noon, and dig into FastAPI or Kubernetes code at 4 PM. Calm translation beats jargon every time.',
        mods: ['+26% Alignment across executives, clinicians & engineers', 'Reduces handoff friction from whiteboard to code'],
        projects: ['ruleshift', 'patientlxa'], perkJump: { attr: 'int', perkId: 'int-gemini', label: 'GEMINI / CLAUDE ENT' }
      },
      {
        id: 'cw-why-guessers', short: 'GUESSERS', name: 'WHY I BUILT GUESSERS', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'why', facetLabel: 'SIDE PROJECTS & WHY', cost: 18, arm: 38, glyph: 'token',
        body: 'Group chats love calling games and big cultural moments, yet almost every prediction app shoves real-money gambling in your face. I built Guessers solo so friends get private play-token pools, consent rules, and bragging rights.',
        mods: ['Solo-built from Postgres RLS schema up to mobile PWA', 'Beta-tested across 30-50 friends and 10 live events'],
        projects: ['guessers'], perkJump: { attr: 'ref', perkId: 'ref-pw', label: 'PLAYWRIGHT E2E' }
      }
    ]
  },
  {
    id: 'circulatory-system', side: 'right', name: 'CIRCULATORY SYSTEM', sub: 'SIDE PROJECTS & WHY', anchor: [53, 35],
    implants: [
      {
        id: 'cw-why-pennie', short: 'PENNIE', name: 'WHY I BUILT PENHOLE & PENNIE', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'why', facetLabel: 'SIDE PROJECTS & WHY', cost: 22, arm: 48, glyph: 'heart',
        body: 'Local zoning votes and city budgets shape your neighborhood way more than national headlines, yet the real filings sit buried in 400-page PDFs. Penhole grew to 2,000+ users, and Pennie rebuilds that mission as a local-first Austin workspace.',
        mods: ['Bridges UT Austin GIS roots with MCP civic evidence feeds', 'Built so residents inspect primary records without bias'],
        projects: ['pennie'], perkJump: { attr: 'body', perkId: 'body-postgres', label: 'POSTGRES 17' }
      },
      {
        id: 'cw-why-ea-he', short: 'EA + HE V3', name: 'WHY EPHEMERAL AGENTS & HOME ENGINE', rarity: 'TIER 4+', tierClass: 'crimson',
        facet: 'why', facetLabel: 'SIDE PROJECTS & WHY', cost: 18, arm: 48, glyph: 'chain',
        body: 'Running multiple AI agents made one question unavoidable: how do you revoke one worker mid-run and prove in a hash-chained log what it touched? I built both repos to prove the answer in working code, not blog posts.',
        mods: ['Connects Unix socket PID/UID gates to SHA-256 event ledgers', 'Maintains byte-exact parity against TypeScript reference oracle'],
        projects: ['ephemeral-agents', 'home-engine'], perkJump: { attr: 'body', perkId: 'body-ledger', label: 'HASH-CHAIN LEDGER' }
      },
      {
        id: 'cw-why-inv-rs', short: 'INV + RS', name: 'WHY INVENTORY & RULESHIFT', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'why', facetLabel: 'SIDE PROJECTS & WHY', cost: 16, arm: 42, glyph: 'layers',
        body: 'Both started from watching people drown in tab-juggling. Sellers needed a fast native macOS app to track stock across marketplaces (Inventory in Tauri 2 and Rust), while startups needed cited compliance readiness instead of spreadsheet hunts (RuleShift).',
        mods: ['Replaces manual tab chasing with verified local/cited workflows', 'Crash-tested with SIGKILL recovery & LangGraph refusal rules'],
        projects: ['inventory', 'ruleshift'], perkJump: { attr: 'body', perkId: 'body-tauri', label: 'TAURI 2 DESKTOP' }
      }
    ]
  },
  {
    id: 'legs', side: 'right', name: 'LEGS', sub: 'ROOTS & PACE', anchor: [50, 74],
    implants: [
      {
        id: 'cw-austin', short: 'AUSTIN', name: 'AUSTIN ROOTS & CAPITAL FACTORY', rarity: 'ICONIC TIER 5++', tierClass: 'iconic',
        facet: 'inspirations', facetLabel: 'INSPIRATIONS', cost: 18, arm: 34, glyph: 'city',
        body: 'Austin shaped how I build. Between UT Austin Geography/CS classes, Capital Factory founder rooms, and local civic builders, I picked up a bias for practical shipping and generous community feedback.',
        mods: ['+20% Civic & Local Builder Network energy', 'Rooted in ATX community across 7+ years of shipping'],
        projects: ['pennie', 'tempered-labs'], perkJump: { attr: 'tech', perkId: 'tech-run', label: 'CLOUD RUN & SERVERLESS' }
      },
      {
        id: 'cw-pace', short: 'PACE', name: 'MARATHON PACE OUTSIDE CODE', rarity: 'TIER 5', tierClass: 'tier5',
        facet: 'interests', facetLabel: 'INTERESTS', cost: 13, arm: 22, glyph: 'boot',
        body: 'After-hours building only lasts when life outside the screen stays full. Getting outside, Austin food and music, good friends, and steady energy keep the tinkerer streak healthy.',
        mods: ['+24% Burnout Resistance across 9-to-5 + 5-to-9 sprints', 'Refuels creative ideas away from the terminal'],
        projects: ['guessers'], perkJump: { attr: 'ref', perkId: 'ref-react', label: 'REACT 19 / SVELTE 5' }
      }
    ]
  }
];

export const ALL_CW_IMPLANTS: FlatCwImplant[] = CW_SYSTEMS.flatMap((sys) =>
  sys.implants.map((imp) => ({
    ...imp,
    sysId: sys.id,
    sysName: sys.name,
    sub: sys.sub,
    anchor: sys.anchor,
    side: sys.side
  }))
);

export const CW_ANCHORS: Record<string, [number, number]> = {
  'frontal-cortex': [50, 19],
  'operating-system': [50, 16],
  face: [50, 22],
  'nervous-system': [48, 29],
  arms: [28, 39],
  skeleton: [50, 39],
  'circulatory-system': [53, 35],
  hands: [79, 55],
  'integumentary-system': [39, 53],
  legs: [50, 74]
};

export function createSfxPlayer() {
  let ctx: AudioContext | null = null;
  return (enabled: boolean, type: 'tick' | 'click' | 'dive' | 'equip' | 'alert') => {
    if (!enabled || typeof window === 'undefined') return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (type === 'tick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1900, now);
        osc.frequency.exponentialRampToValueAtTime(2400, now + 0.018);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
        osc.start(now);
        osc.stop(now + 0.025);
      } else if (type === 'click') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'dive') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.34);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === 'equip') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.setValueAtTime(980, now + 0.05);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.1);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      }
    } catch {
      // Ignore blocked audio contexts safely
    }
  };
}
