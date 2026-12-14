import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";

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
      updatedAt: "2026-12-13T08:00:00Z",
    },
    {
      key: "hazard:distributed_lock_order",
      value: "Always acquire account locks in deterministic sorted(account_id) order to eliminate AB-BA deadlocks.",
      sourceAgent: "Autonomous Security Audit Hive-Mind",
      verified: true,
      updatedAt: "2026-12-13T10:15:00Z",
    },
    {
      key: "route:easy_triage_tier",
      value: "Route ticket classification & JSON extraction to gemini-4-hydrogen ($1.50/$7.50) — 95.3% cheaper than GPT-6.3 Astra.",
      sourceAgent: "Nexos Dynamic LLM Router",
      verified: true,
      updatedAt: "2026-12-13T12:40:00Z",
    },
  ];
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
  // Backfill new fields for any legacy users stored prior to v2.2
  Object.values(map).forEach((u) => {
    if (!u.role) u.role = u.email === ADMIN_EMAIL ? "admin" : "member";
    if (!Array.isArray(u.sharedMemory)) u.sharedMemory = defaultSeedMemory();
  });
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
    apiKeyPreview: `${u.apiKey.slice(0, 12)}••••${u.apiKey.slice(-4)}`,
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
    admin = {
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
    };
    users[admin.id] = admin;
    saveUsers(users);
  } else if (admin.role !== "admin") {
    admin.role = "admin";
    admin.plan = "enterprise";
    saveUsers(users);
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

export function findUserByApiKey(apiKey: string): StoredUser | null {
  const clean = apiKey.trim();
  if (!clean) return null;
  if (clean === ADMIN_API_KEY) {
    return ensureAdminAccount();
  }
  const users = loadUsers();
  return Object.values(users).find((u) => u.apiKey === clean) || null;
}

export function findUserById(id: string): StoredUser | null {
  if (id === "usr_nexos_admin_root") {
    return ensureAdminAccount();
  }
  return loadUsers()[id] || null;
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
  const user: StoredUser = {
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
  };
  users[id] = user;
  saveUsers(users);
  return user;
}

export function updateUser(user: StoredUser): StoredUser {
  const users = loadUsers();
  users[user.id] = user;
  saveUsers(users);
  return user;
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
