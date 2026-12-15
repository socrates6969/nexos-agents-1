import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import {
  cloneDefaultPermissionTiers,
  DEFAULT_CUSTOM_CAPABILITIES,
  PERMISSION_TIERS,
  resolveTierSpec,
  type AgentChatMessage,
  type ApprovalRequest,
  type BuiltInPermissionKey,
  type ConsensusProtocol,
  type CustomCapabilitySpec,
  type CustomTrainingDataset,
  type LiveTelemetryEvent,
  type PermissionRole,
  type QueenType,
  type RolePermissionSpec,
  type SubAgentSpec,
  type SwarmTopology,
  type WorkspaceApiKey,
  type WorkspaceMember,
} from "./platform-types";
import { pickNeuralMeshProgramsForTask } from "./neural-mesh-catalog";

export type PlanTier = "free_locked" | "builder" | "growth" | "scale" | "enterprise";

export interface SharedMemoryEntry {
  key: string;
  value: string;
  sourceAgent: string;
  verified: boolean;
  updatedAt: string;
}

export interface UserAgentRecord {
  id: string;
  name: string;
  architecture: "deep-agent" | "nexos-graph" | "swarm" | "hive-mind";
  routingPolicy:
    | "auto-frontier-cascade"
    | "gemini-4-stack"
    | "claude-5-5-stack"
    | "gpt-astra-stack"
    | "flagship-only";
  tools: string[];
  repoSource?: string;
  status: "running" | "paused" | "deploying";
  monthlyRuns: number;
  monthlyCostUsd: number;
  monthlySavedUsd: number;
  cacheHitPct: number;
  createdAt: string;
  companySector?: string;
  useCase?: string;
  topology?: SwarmTopology;
  queenType?: QueenType;
  consensus?: ConsensusProtocol;
  workerCount?: number;
  subAgents?: SubAgentSpec[];
  trainingPacks?: string[];
  trainedRepos?: string[];
  connectedApis?: string[];
  harnessTrained?: boolean;
  lastActiveAt?: string;
}

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  orgName: string;
  role: "admin" | "member";
  passwordHash: string;
  plan: PlanTier;
  billingCycle: "monthly" | "annual";
  seats: number;
  apiKey: string;
  createdAt: string;
  upgradedAt?: string;
  agents: UserAgentRecord[];
  sharedMemory: SharedMemoryEntry[];
  apiKeys?: WorkspaceApiKey[];
  members?: WorkspaceMember[];
  permissionTiers?: RolePermissionSpec[];
  customCapabilities?: CustomCapabilitySpec[];
  approvals?: ApprovalRequest[];
  messages?: AgentChatMessage[];
  liveEvents?: LiveTelemetryEvent[];
  trainingDatasets?: CustomTrainingDataset[];
  routingConfig: {
    reflexCacheEnabled: boolean;
    piiRedactionEnabled: boolean;
    monthlyBudgetCapUsd: number;
    easyModel: string;
    mediumModel: string;
    hardModel: string;
  };
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  orgName: string;
  role: "admin" | "member";
  isAdmin: boolean;
  allTiersAccess: boolean;
  plan: PlanTier;
  billingCycle: "monthly" | "annual";
  seats: number;
  paid: boolean;
  apiKeyPreview: string;
  apiKeyFull?: string;
  createdAt: string;
  upgradedAt?: string;
  entitlements: {
    dashboard: boolean;
    swarms: boolean;
    hiveMind: boolean;
    dynamicRouting: boolean;
    sandboxes: boolean;
    engineRedTeam: boolean;
    customTraining: boolean;
    enterpriseGovernance: boolean;
    cloudMcp: boolean;
  };
}

// Neural Mesh Pareto-Optimal 2x Lowered Pricing Catalog (Cand_C_Sub100_PLG)
export const PLAN_CATALOG: Record<
  Exclude<PlanTier, "free_locked">,
  {
    name: string;
    monthlyPriceUsd: number;
    annualMonthlyUsd: number;
    perSeat: boolean;
    includedSeats: number;
    includedTracesK: number;
    badge?: string;
  }
> = {
  builder: {
    name: "Builder",
    monthlyPriceUsd: 99,
    annualMonthlyUsd: 79,
    perSeat: false,
    includedSeats: 1,
    includedTracesK: 50,
  },
  growth: {
    name: "Growth Team",
    monthlyPriceUsd: 199,
    annualMonthlyUsd: 159,
    perSeat: true,
    includedSeats: 3,
    includedTracesK: 250,
    badge: "Most Popular · Max ROI",
  },
  scale: {
    name: "Scale",
    monthlyPriceUsd: 699,
    annualMonthlyUsd: 559,
    perSeat: false,
    includedSeats: 10,
    includedTracesK: 1500,
  },
  enterprise: {
    name: "Enterprise",
    monthlyPriceUsd: 4400,
    annualMonthlyUsd: 3520,
    perSeat: false,
    includedSeats: 50,
    includedTracesK: 10000,
  },
};

export const ADMIN_EMAIL = (process.env.NEXOS_ADMIN_EMAIL || "admin@nexos.ai").trim().toLowerCase();
export const ADMIN_PASSWORD = process.env.NEXOS_ADMIN_PASSWORD || "NexosAdmin2026!";
export const ADMIN_API_KEY = process.env.NEXOS_ADMIN_API_KEY || "nx_admin_all_tiers_master_2026";

const SESSION_COOKIE = "nexos_session";
const SECRET = process.env.NEXOS_AUTH_SECRET || "nexos-agents-sovereign-hmac-key-2026-dev";
const DATA_DIR = path.join(process.cwd(), ".nexos_data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

const globalStore = globalThis as unknown as { __nexosUsers?: Record<string, StoredUser> };

function maskKey(k: string): string {
  if (k.length <= 14) return `${k.slice(0, 6)}••••`;
  return `${k.slice(0, 12)}••••${k.slice(-4)}`;
}

function defaultSeedAgents(): UserAgentRecord[] {
  return [
    {
      id: "ag_swarm_finops",
      name: "FinOps Billing Reconciliation Swarm",
      architecture: "swarm",
      routingPolicy: "auto-frontier-cascade",
      tools: ["asc606_revenue_validator", "decimal_ledger_verifier", "stripe_mcp"],
      repoSource: "github.com/acme/billing-core",
      status: "running",
      monthlyRuns: 412000,
      monthlyCostUsd: 598,
      monthlySavedUsd: 9810,
      cacheHitPct: 68.4,
      createdAt: "2026-12-01T09:00:00Z",
      companySector: "FinTech & Banking",
      useCase: "Automated ASC-606 ledger verification, Stripe refund reconciliation & FX audit",
      topology: "mesh",
      consensus: "gossip-crdt",
      workerCount: 4,
      subAgents: [
        { id: "w_fin1", name: "Ledger Auditor", role: "finance", useCase: "Decimal(ROUND_HALF_EVEN) validation" },
        { id: "w_fin2", name: "Stripe Sync", role: "backend", useCase: "Idempotent webhook reconciliation" },
        { id: "w_fin3", name: "Compliance Guard", role: "legal", useCase: "SOX-404 & ASC-606 evidence logs" },
        { id: "w_fin4", name: "QA Verifier", role: "qa", useCase: "Zero-drift balance assertions" },
      ],
      trainingPacks: ["pack_finance_quant", "pack_backend_systems", "pack_legal_compliance"],
      trainedRepos: ["github.com/acme/billing-core"],
      connectedApis: ["finance_macro", "github_packages"],
      harnessTrained: true,
      lastActiveAt: new Date().toISOString(),
    },
    {
      id: "ag_hive_sec",
      name: "Autonomous Security Audit Hive-Mind",
      architecture: "hive-mind",
      routingPolicy: "claude-5-5-stack",
      tools: ["sandbox_pytest", "ast_code_linter", "github_pr_creator"],
      repoSource: "github.com/acme/platform-infra",
      status: "running",
      monthlyRuns: 185000,
      monthlyCostUsd: 334,
      monthlySavedUsd: 5490,
      cacheHitPct: 61.2,
      createdAt: "2026-12-05T14:30:00Z",
      companySector: "Cybersecurity & Cloud Infra",
      useCase: "Pre-merge vulnerability auditing, RBAC checks & quadratic patch approval",
      topology: "hierarchical-mesh",
      queenType: "strategic",
      consensus: "quadratic",
      workerCount: 5,
      subAgents: [
        { id: "w_sec1", name: "Security Queen", role: "security", useCase: "Decompose threat model & enforce PBFT/QV" },
        { id: "w_sec2", name: "AppSec Scanner", role: "security", useCase: "OWASP & OSV CVE audit" },
        { id: "w_sec3", name: "Patch Coder", role: "backend", useCase: "Synthesize minimal verified patches" },
        { id: "w_sec4", name: "Test Runner", role: "qa", useCase: "Execute Firecracker regression tests" },
        { id: "w_sec5", name: "Infra Reviewer", role: "devops", useCase: "Zero-trust IAM & secret checks" },
      ],
      trainingPacks: ["pack_security_appsec", "pack_backend_systems", "pack_devops_sre"],
      trainedRepos: ["github.com/acme/platform-infra"],
      connectedApis: ["osv_security", "github_packages"],
      harnessTrained: true,
      lastActiveAt: new Date().toISOString(),
    },
    {
      id: "ag_deep_support",
      name: "L2 Code & Incident Triage Deep Agent",
      architecture: "deep-agent",
      routingPolicy: "gpt-astra-stack",
      tools: ["prometheus_metrics_query", "redis_lock_inspector", "slack_mcp"],
      repoSource: "github.com/acme/sre-runbooks",
      status: "running",
      monthlyRuns: 640000,
      monthlyCostUsd: 685,
      monthlySavedUsd: 16240,
      cacheHitPct: 74.1,
      createdAt: "2026-12-09T11:15:00Z",
      companySector: "B2B SaaS & Enterprise",
      useCase: "Sub-second production incident triage, log correlation & automated hotfix drafts",
      topology: "star",
      consensus: "raft",
      workerCount: 3,
      subAgents: [
        { id: "w_sre1", name: "Incident Router", role: "devops", useCase: "Correlate alerts & runbooks" },
        { id: "w_sre2", name: "Root-Cause Coder", role: "backend", useCase: "Pinpoint stack trace regressions" },
        { id: "w_sre3", name: "Comms Drafter", role: "email_ops", useCase: "Draft customer status updates" },
      ],
      trainingPacks: ["pack_devops_sre", "pack_backend_systems", "pack_email_outbound"],
      trainedRepos: ["github.com/acme/sre-runbooks"],
      connectedApis: ["github_packages", "osv_security"],
      harnessTrained: true,
      lastActiveAt: new Date().toISOString(),
    },
  ];
}

function defaultSeedMemory(): SharedMemoryEntry[] {
  return [
    {
      key: "engram:asc606_revenue_cutoff",
      value: "Use Decimal(ROUND_HALF_EVEN) and recognize revenue strictly at control-transfer timestamp.",
      sourceAgent: "FinOps Billing Reconciliation Swarm",
      verified: true,
      updatedAt: "2026-12-14T08:00:00Z",
    },
    {
      key: "hazard:distributed_lock_order",
      value: "Always acquire account locks in deterministic sorted(account_id) order to eliminate AB-BA deadlocks.",
      sourceAgent: "Autonomous Security Audit Hive-Mind",
      verified: true,
      updatedAt: "2026-12-14T10:15:00Z",
    },
    {
      key: "route:easy_triage_tier",
      value: "Route ticket classification & JSON extraction to gemini-4-hydrogen ($1.50/$7.50) — 85% cheaper than GPT-6.3 Astra with 100% accuracy.",
      sourceAgent: "Nexos Dynamic LLM Router",
      verified: true,
      updatedAt: "2026-12-14T12:40:00Z",
    },
    {
      key: "engram:nextjs_tailwind_v3_scrim",
      value: "In Tailwind CSS v3.4, use 5%-increment opacity utilities (/80, /45) or arbitrary /[0.72] syntax; non-5% steps like /72 are silently dropped.",
      sourceAgent: "Neural Mesh Frontend Specialist",
      verified: true,
      updatedAt: "2026-12-14T19:15:00Z",
    },
  ];
}

function defaultSeedApprovals(): ApprovalRequest[] {
  return [
    {
      id: "apr_prod_pr_482",
      agentId: "ag_hive_sec",
      agentName: "Autonomous Security Audit Hive-Mind",
      title: "Merge Security Patch PR #482 (Timing-Safe HMAC)",
      actionType: "code_merge",
      riskLevel: "high",
      summary: "All 5 Hive-Mind specialists voted +10.0 (Quadratic Consensus) to patch auth token verification with crypto.timingSafeEqual.",
      estimatedCostUsd: 0.04,
      payloadPreview: "git merge --squash fix/timing-safe-hmac -> main (6/6 Firecracker tests passed)",
      status: "pending",
      requestedAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    },
    {
      id: "apr_stripe_refund_batch",
      agentId: "ag_swarm_finops",
      agentName: "FinOps Billing Reconciliation Swarm",
      title: "Issue 3 Duplicate-Charge Refunds ($477.00 total)",
      actionType: "refund",
      riskLevel: "critical",
      summary: "Detected 3 duplicate HTTP-429 retry charges on Stripe invoices #4421, #4429, #4435. Idempotency keys verified.",
      estimatedCostUsd: 477.0,
      payloadPreview: "stripe.refunds.create({ invoices: ['in_4421', 'in_4429', 'in_4435'], reason: 'duplicate' })",
      status: "pending",
      requestedAt: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
    },
  ];
}

function defaultSeedMessages(): AgentChatMessage[] {
  return [
    {
      id: "msg_welcome_mesh",
      agentId: "neural-mesh",
      agentName: "Nexos Neural Mesh",
      sender: "neural-mesh",
      senderLabel: "Neural Mesh Core (Hebbwise + 1,541 Programs)",
      content:
        "Real-time bridge online. Connect Antigravity or any LLM via MCP — I will intercept known hazards, recall verified engrams at $0, route every turn optimally, and stream live agent activity here.",
      routedModel: "hebbwise-kan-router",
      tokensSavedPct: 95.6,
      costUsd: 0,
      timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    },
    {
      id: "msg_sec_hive_ready",
      agentId: "ag_hive_sec",
      agentName: "Autonomous Security Audit Hive-Mind",
      sender: "agent",
      senderLabel: "Security Queen (Quadratic Hive-Mind)",
      content:
        "PR #482 passed 6/6 sandbox tests and reached +10.0 quadratic consensus. Waiting for your approval in the Approvals tab before merging.",
      routedModel: "claude-sonnet-5-5",
      tokensSavedPct: 80.0,
      costUsd: 0.0042,
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    },
  ];
}

function defaultSeedLiveEvents(): LiveTelemetryEvent[] {
  const now = Date.now();
  return [
    {
      id: "evt_01",
      agentId: "ag_swarm_finops",
      agentName: "FinOps Billing Reconciliation Swarm",
      source: "mcp",
      action: "Verified ASC-606 cutoff batch via Reflex Cache engram",
      routedModel: "neural-mesh-reflex-cache",
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      savedUsd: 0.084,
      latencyMs: 3.1,
      engramHit: true,
      status: "completed",
      timestamp: new Date(now - 1000 * 95).toISOString(),
    },
    {
      id: "evt_02",
      agentId: "ag_hive_sec",
      agentName: "Autonomous Security Audit Hive-Mind",
      source: "mcp",
      action: "Requested approval for PR #482 (Timing-Safe HMAC)",
      routedModel: "claude-sonnet-5-5",
      promptTokens: 340,
      completionTokens: 210,
      costUsd: 0.0028,
      savedUsd: 0.0112,
      latencyMs: 412,
      engramHit: false,
      status: "awaiting_approval",
      timestamp: new Date(now - 1000 * 240).toISOString(),
    },
    {
      id: "evt_03",
      agentId: "ag_deep_support",
      agentName: "L2 Code & Incident Triage Deep Agent",
      source: "neural-mesh",
      action: "Classified 42 support tickets via Gemini 4 Hydrogen (-85%)",
      routedModel: "gemini-4-hydrogen",
      promptTokens: 280,
      completionTokens: 95,
      costUsd: 0.0011,
      savedUsd: 0.0076,
      latencyMs: 188,
      engramHit: false,
      status: "completed",
      timestamp: new Date(now - 1000 * 480).toISOString(),
    },
  ];
}

export function ensureWorkspaceDefaults(u: StoredUser): StoredUser {
  if (!u.role) u.role = u.email === ADMIN_EMAIL ? "admin" : "member";
  if (!Array.isArray(u.sharedMemory)) u.sharedMemory = defaultSeedMemory();
  if (!Array.isArray(u.apiKeys) || u.apiKeys.length === 0) {
    u.apiKeys = [
      {
        id: "key_primary_workspace",
        name: u.role === "admin" ? "Master Admin Key (Antigravity)" : "Primary Workspace Key",
        key: u.apiKey,
        preview: maskKey(u.apiKey),
        role: "owner",
        createdBy: u.name,
        createdAt: u.createdAt,
        lastUsedAt: new Date().toISOString(),
        monthlySpendCapUsd: u.routingConfig?.monthlyBudgetCapUsd || 5000,
        revoked: false,
        clientHint: "Antigravity / Cloud MCP",
      },
    ];
  }
  if (!Array.isArray(u.permissionTiers) || u.permissionTiers.length === 0) {
    u.permissionTiers = cloneDefaultPermissionTiers();
  } else {
    // Guarantee all 5 built-in tiers exist and owner cannot be locked out of billing/team governance
    const existingIds = new Set(u.permissionTiers.map((t) => t.id));
    for (const base of cloneDefaultPermissionTiers()) {
      if (!existingIds.has(base.id)) {
        u.permissionTiers.push(base);
      }
    }
    const ownerTier = u.permissionTiers.find((t) => t.id === "owner");
    if (ownerTier) {
      ownerTier.isBuiltIn = true;
      ownerTier.permissions.manageBilling = true;
      ownerTier.permissions.manageTeamAndAllKeys = true;
    }
  }
  if (!Array.isArray(u.customCapabilities)) {
    u.customCapabilities = DEFAULT_CUSTOM_CAPABILITIES.map((c) => ({
      ...c,
      enforcedOnMcpTools: [...(c.enforcedOnMcpTools || [])],
    }));
  }
  if (!Array.isArray(u.members) || u.members.length === 0) {
    u.members = [
      {
        id: "mem_owner_01",
        name: u.name,
        email: u.email,
        title: "Workspace Owner",
        department: "Leadership",
        role: "owner",
        status: "active",
        capabilityOverrides: {},
        addedAt: u.createdAt,
      },
      {
        id: "mem_arch_02",
        name: "Maya Lin",
        email: "maya@workspace.ai",
        title: "Principal Agent Architect",
        department: "AI Engineering",
        role: "architect",
        status: "active",
        capabilityOverrides: {},
        addedAt: u.createdAt,
      },
      {
        id: "mem_ops_03",
        name: "Jordan Patel",
        email: "ops@workspace.ai",
        title: "Swarm Operations Lead",
        department: "Operations & FinOps",
        role: "operator",
        status: "active",
        capabilityOverrides: {},
        addedAt: u.createdAt,
      },
    ];
  } else {
    u.members.forEach((m) => {
      if (!m.capabilityOverrides) m.capabilityOverrides = {};
      if (!m.title) {
        m.title = m.role === "owner" ? "Workspace Owner" : resolveTierSpec(m.role, u.permissionTiers).label;
      }
      if (!m.department) m.department = "Engineering";
    });
  }
  if (!Array.isArray(u.approvals)) u.approvals = defaultSeedApprovals();
  if (!Array.isArray(u.messages)) u.messages = defaultSeedMessages();
  if (!Array.isArray(u.liveEvents)) u.liveEvents = defaultSeedLiveEvents();
  if (!Array.isArray(u.trainingDatasets)) {
    u.trainingDatasets = [
      {
        id: "ds_seed_repo",
        name: "billing-core & platform-infra repos",
        kind: "repo",
        source: "github.com/acme/billing-core",
        bytes: 4_820_000,
        linkedAgentIds: ["ag_swarm_finops", "ag_hive_sec"],
        createdAt: u.createdAt,
      },
    ];
  }
  return u;
}

export function getWorkspacePermissionTiers(user: StoredUser): RolePermissionSpec[] {
  ensureWorkspaceDefaults(user);
  return user.permissionTiers || cloneDefaultPermissionTiers();
}

export function getWorkspaceCustomCapabilities(user: StoredUser): CustomCapabilitySpec[] {
  ensureWorkspaceDefaults(user);
  return user.customCapabilities || [];
}

export function findWorkspaceTier(user: StoredUser, roleId: string): RolePermissionSpec {
  return resolveTierSpec(roleId, getWorkspacePermissionTiers(user));
}

export function hasRolePermission(
  role: PermissionRole,
  permission: BuiltInPermissionKey,
  user?: StoredUser,
  memberId?: string
): boolean {
  if (user) {
    ensureWorkspaceDefaults(user);
    if (memberId) {
      const mem = (user.members || []).find((m) => m.id === memberId);
      if (mem && mem.capabilityOverrides && typeof mem.capabilityOverrides[permission] === "boolean") {
        return mem.capabilityOverrides[permission];
      }
    }
    const tier = findWorkspaceTier(user, role);
    return Boolean(tier && tier.permissions[permission]);
  }
  const tier = resolveTierSpec(role);
  return Boolean(tier && tier.permissions[permission]);
}

export function hasCustomCapability(
  user: StoredUser,
  role: PermissionRole,
  capKey: string,
  memberId?: string
): boolean {
  ensureWorkspaceDefaults(user);
  if (memberId) {
    const mem = (user.members || []).find((m) => m.id === memberId);
    if (mem && mem.capabilityOverrides && typeof mem.capabilityOverrides[capKey] === "boolean") {
      return mem.capabilityOverrides[capKey];
    }
  }
  const tier = findWorkspaceTier(user, role);
  if (tier.customCapabilities && typeof tier.customCapabilities[capKey] === "boolean") {
    return tier.customCapabilities[capKey];
  }
  return tier.id === "owner";
}

export function checkMcpToolCustomGates(
  user: StoredUser,
  role: PermissionRole,
  toolName: string
): { allowed: boolean; missingCapability?: CustomCapabilitySpec } {
  const caps = getWorkspaceCustomCapabilities(user);
  for (const cap of caps) {
    if (Array.isArray(cap.enforcedOnMcpTools) && cap.enforcedOnMcpTools.includes(toolName)) {
      if (!hasCustomCapability(user, role, cap.key)) {
        return { allowed: false, missingCapability: cap };
      }
    }
  }
  return { allowed: true };
}

function loadUsers(): Record<string, StoredUser> {
  if (!globalStore.__nexosUsers) {
    globalStore.__nexosUsers = {};
    try {
      if (fs.existsSync(USERS_FILE)) {
        globalStore.__nexosUsers = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
      }
    } catch {
      // Ignore read errors on ephemeral filesystem
    }
  }
  const map = globalStore.__nexosUsers ?? (globalStore.__nexosUsers = {});
  Object.values(map).forEach((u) => ensureWorkspaceDefaults(u));
  return map;
}

function saveUsers(users: Record<string, StoredUser>): void {
  globalStore.__nexosUsers = users;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  } catch {
    // Graceful in-memory persistence on read-only serverless environments
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 32);
  const keyBuf = Buffer.from(key, "hex");
  return keyBuf.length === derived.length && crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ uid: userId, iat: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    return typeof parsed.uid === "string" ? parsed.uid : null;
  } catch {
    return null;
  }
}

export function computeEntitlements(plan: PlanTier, role: "admin" | "member" = "member"): PublicUser["entitlements"] {
  if (role === "admin") {
    return {
      dashboard: true,
      swarms: true,
      hiveMind: true,
      dynamicRouting: true,
      sandboxes: true,
      engineRedTeam: true,
      customTraining: true,
      enterpriseGovernance: true,
      cloudMcp: true,
    };
  }
  const paid = plan !== "free_locked";
  return {
    dashboard: paid,
    swarms: paid,
    hiveMind: plan === "growth" || plan === "scale" || plan === "enterprise",
    dynamicRouting: paid,
    sandboxes: plan === "growth" || plan === "scale" || plan === "enterprise",
    engineRedTeam: plan === "growth" || plan === "scale" || plan === "enterprise",
    customTraining: plan === "scale" || plan === "enterprise",
    enterpriseGovernance: plan === "scale" || plan === "enterprise",
    cloudMcp: paid,
  };
}

export function toPublicUser(u: StoredUser): PublicUser {
  const isAdmin = u.role === "admin";
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    orgName: u.orgName,
    role: u.role || "member",
    isAdmin,
    allTiersAccess: isAdmin,
    plan: u.plan,
    billingCycle: u.billingCycle,
    seats: u.seats,
    paid: isAdmin || u.plan !== "free_locked",
    apiKeyPreview: maskKey(u.apiKey),
    apiKeyFull: u.apiKey,
    createdAt: u.createdAt,
    upgradedAt: u.upgradedAt,
    entitlements: computeEntitlements(u.plan, u.role),
  };
}

export function ensureAdminAccount(): StoredUser {
  const users = loadUsers();
  let admin = Object.values(users).find((u) => u.email === ADMIN_EMAIL);
  if (!admin) {
    admin = ensureWorkspaceDefaults({
      id: "usr_nexos_admin_root",
      email: ADMIN_EMAIL,
      name: "Nexos Founder Admin",
      orgName: "Nexos HQ · All-Tiers Master",
      role: "admin",
      passwordHash: hashPassword(ADMIN_PASSWORD),
      plan: "enterprise",
      billingCycle: "annual",
      seats: 100,
      apiKey: ADMIN_API_KEY,
      createdAt: "2026-12-01T00:00:00Z",
      upgradedAt: "2026-12-01T00:00:00Z",
      agents: defaultSeedAgents(),
      sharedMemory: defaultSeedMemory(),
      routingConfig: {
        reflexCacheEnabled: true,
        piiRedactionEnabled: true,
        monthlyBudgetCapUsd: 25000,
        easyModel: "gemini-4-hydrogen",
        mediumModel: "claude-sonnet-5-5",
        hardModel: "gpt-6-3-astra",
      },
    });
    users[admin.id] = admin;
    saveUsers(users);
  } else {
    ensureWorkspaceDefaults(admin);
    if (admin.role !== "admin") {
      admin.role = "admin";
      admin.plan = "enterprise";
      saveUsers(users);
    }
  }
  return admin;
}

export function findUserByEmail(email: string): StoredUser | null {
  const norm = email.trim().toLowerCase();
  if (norm === ADMIN_EMAIL) {
    return ensureAdminAccount();
  }
  const users = loadUsers();
  return Object.values(users).find((u) => u.email === norm) || null;
}

export function findUserAndKeyByApiKey(
  apiKey: string
): { user: StoredUser; keyRecord: WorkspaceApiKey | null; role: PermissionRole } | null {
  const clean = apiKey.trim();
  if (!clean) return null;
  if (clean === ADMIN_API_KEY) {
    const admin = ensureAdminAccount();
    const rec = admin.apiKeys?.find((k) => k.key === clean && !k.revoked) || null;
    return { user: admin, keyRecord: rec, role: "owner" };
  }
  const users = loadUsers();
  for (const u of Object.values(users)) {
    ensureWorkspaceDefaults(u);
    const matchedKey = (u.apiKeys || []).find((k) => !k.revoked && k.key === clean);
    if (matchedKey) {
      matchedKey.lastUsedAt = new Date().toISOString();
      return { user: u, keyRecord: matchedKey, role: matchedKey.role };
    }
    if (u.apiKey === clean) {
      return { user: u, keyRecord: u.apiKeys?.[0] || null, role: "owner" };
    }
  }
  return null;
}

export function findUserByApiKey(apiKey: string): StoredUser | null {
  return findUserAndKeyByApiKey(apiKey)?.user || null;
}

export function findUserById(id: string): StoredUser | null {
  if (id === "usr_nexos_admin_root") {
    return ensureAdminAccount();
  }
  const users = loadUsers();
  return Object.prototype.hasOwnProperty.call(users, id) ? ensureWorkspaceDefaults(users[id]) : null;
}

export function createUserAccount(input: {
  email: string;
  password: string;
  name: string;
  orgName?: string;
}): StoredUser {
  const users = loadUsers();
  const normEmail = input.email.trim().toLowerCase();
  if (normEmail === ADMIN_EMAIL) {
    throw new Error("This admin email is reserved. Sign in directly with your admin credentials.");
  }
  const existing = Object.values(users).find((u) => u.email === normEmail);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }
  const id = `usr_${crypto.randomBytes(8).toString("hex")}`;
  const user = ensureWorkspaceDefaults({
    id,
    email: normEmail,
    name: input.name.trim() || normEmail.split("@")[0],
    orgName: input.orgName?.trim() || `${input.name.trim() || "Nexos"} Workspace`,
    role: "member",
    passwordHash: hashPassword(input.password),
    plan: "free_locked",
    billingCycle: "annual",
    seats: 1,
    apiKey: `nx_live_${crypto.randomBytes(16).toString("hex")}`,
    createdAt: new Date().toISOString(),
    agents: defaultSeedAgents(),
    sharedMemory: defaultSeedMemory(),
    routingConfig: {
      reflexCacheEnabled: true,
      piiRedactionEnabled: true,
      monthlyBudgetCapUsd: 10000,
      easyModel: "gemini-4-hydrogen",
      mediumModel: "claude-sonnet-5-5",
      hardModel: "claude-opus-5-5",
    },
  });
  users[id] = user;
  saveUsers(users);
  return user;
}

export function updateUser(user: StoredUser): StoredUser {
  ensureWorkspaceDefaults(user);
  const users = loadUsers();
  users[user.id] = user;
  saveUsers(users);
  return user;
}

export function recordLiveTelemetry(
  user: StoredUser,
  event: Omit<LiveTelemetryEvent, "id" | "timestamp">
): LiveTelemetryEvent {
  ensureWorkspaceDefaults(user);
  const item: LiveTelemetryEvent = {
    ...event,
    id: `evt_${crypto.randomBytes(5).toString("hex")}`,
    timestamp: new Date().toISOString(),
  };
  user.liveEvents = [item, ...(user.liveEvents || [])].slice(0, 60);
  const ag = user.agents.find((a) => a.id === event.agentId);
  if (ag) {
    ag.monthlyRuns += 1;
    ag.monthlyCostUsd = Number((ag.monthlyCostUsd + event.costUsd).toFixed(4));
    ag.monthlySavedUsd = Number((ag.monthlySavedUsd + event.savedUsd).toFixed(4));
    ag.lastActiveAt = item.timestamp;
  }
  updateUser(user);
  return item;
}

/**
 * Real-Time Neural Mesh Solver:
 * Recalls verified past solutions from CRDT Shared Memory, runs ObstaclePredictor hazards,
 * selects matching Rust & Python programs from the 1,541-program Neural Mesh + Hebbwise catalog,
 * and synthesizes an optimized prompt + LLM route.
 */
export function runNeuralMeshEngine(user: StoredUser, problem: string, roleHint?: string) {
  ensureWorkspaceDefaults(user);
  const low = problem.toLowerCase();
  const words = low.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);

  const matchedEngrams = user.sharedMemory.filter((m) => {
    const hay = `${m.key} ${m.value} ${m.sourceAgent}`.toLowerCase();
    return words.some((w) => hay.includes(w));
  });

  const hazards: { id: string; severity: string; mitigation: string }[] = [];
  if (/(billing|payment|invoice|decimal|stripe|ledger|price|revenue|refund)/i.test(low)) {
    hazards.push({
      id: "HZ-FIN-01",
      severity: "HIGH",
      mitigation: "Use Decimal(ROUND_HALF_EVEN) for all monetary math and enforce atomic idempotency keys.",
    });
  }
  if (/(lock|thread|async|concurrent|race|deadlock|queue|worker|swarm)/i.test(low)) {
    hazards.push({
      id: "HZ-CONC-02",
      severity: "HIGH",
      mitigation: "Enforce deterministic sorted lock ordering and bounded backpressure queues.",
    });
  }
  if (/(auth|token|secret|key|rbac|sql|permission|security|xss|csrf|eval)/i.test(low)) {
    hazards.push({
      id: "HZ-SEC-03",
      severity: "CRITICAL",
      mitigation: "Use crypto.timingSafeEqual, strict RBAC role checks, and Object.hasOwn guards.",
    });
  }

  const matchedPrograms = pickNeuralMeshProgramsForTask(problem, 5);
  const isEasy = /(classify|extract|tag|summarize|triage|format|json)/i.test(low) && !/(audit|formal|deadlock|security)/i.test(low);
  const isFlagship = /(formal|security audit|byzantine|architecture|proof|sox|crdt)/i.test(low);
  const isCoding = /(refactor|typescript|python|rust|api|component|sql|bug|fix)/i.test(low);

  const engramHit = matchedEngrams.length > 0 && user.routingConfig.reflexCacheEnabled;
  const routedModel = engramHit
    ? "neural-mesh-reflex-cache"
    : isEasy
    ? user.routingConfig.easyModel || "gemini-4-hydrogen"
    : isFlagship
    ? user.routingConfig.hardModel || "gpt-6-3-astra"
    : isCoding
    ? user.routingConfig.mediumModel || "claude-sonnet-5-5"
    : "gpt-5-4";
  const savingsPct = engramHit ? 100 : isEasy ? 85 : isCoding ? 80 : isFlagship ? 64.4 : 72.2;

  const craftedPrompt = [
    `[NEXOS NEURAL MESH · EPHEMERAL HARNESS v2 · HEBBWISE ROUTER]`,
    `Role: ${roleHint || "Autonomous Specialist"} | Routed Tier: ${routedModel} (-${savingsPct}% spend)`,
    `Objective: ${problem.trim()}`,
    matchedEngrams.length > 0
      ? `Recalled Verified Past Solutions (${matchedEngrams.length}):\n${matchedEngrams
          .slice(0, 3)
          .map((e) => `- [${e.key}] ${e.value}`)
          .join("\n")}`
      : `Recalled Solutions: None exact — distilling new engram upon verification.`,
    hazards.length > 0
      ? `Pre-Flight Invariants:\n${hazards.map((h) => `- ${h.id} (${h.severity}): ${h.mitigation}`).join("\n")}`
      : `Pre-Flight Invariants: Verify deterministic output schema and zero regressions.`,
    `Active Neural Mesh Programs: ${matchedPrograms.map((p) => `${p.name} [${p.path}]`).join(" · ")}`,
  ].join("\n\n");

  return {
    engramHit,
    routedModel,
    savingsPct,
    matchedEngrams: matchedEngrams.slice(0, 5),
    hazards,
    matchedPrograms,
    craftedPrompt,
  };
}

export async function getSessionUser(): Promise<StoredUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const uid = verifySessionToken(raw);
  if (!uid) return null;
  return findUserById(uid);
}

export async function setSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const token = signSessionToken(userId);
  const isHttpsProd = process.env.VERCEL === "1" || process.env.NEXOS_COOKIE_SECURE === "true";
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsProd,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
