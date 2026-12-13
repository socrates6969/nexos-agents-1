import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";

export type PlanTier = "free_locked" | "builder" | "growth" | "scale" | "enterprise";

export interface UserAgentRecord {
  id: string;
  name: string;
  architecture: "deep-agent" | "nexos-graph" | "swarm" | "hive-mind";
  routingPolicy: "auto-frontier-cascade" | "gemini-4-stack" | "claude-5-5-stack" | "flagship-only";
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
  passwordHash: string;
  plan: PlanTier;
  billingCycle: "monthly" | "annual";
  seats: number;
  apiKey: string;
  createdAt: string;
  upgradedAt?: string;
  agents: UserAgentRecord[];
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
  plan: PlanTier;
  billingCycle: "monthly" | "annual";
  seats: number;
  paid: boolean;
  apiKeyPreview: string;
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
  };
}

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
    monthlyPriceUsd: 79,
    annualMonthlyUsd: 63,
    perSeat: false,
    includedSeats: 1,
    includedTracesK: 50,
  },
  growth: {
    name: "Growth Team",
    monthlyPriceUsd: 149,
    annualMonthlyUsd: 119,
    perSeat: true,
    includedSeats: 3,
    includedTracesK: 250,
    badge: "Most Popular · Max ROI",
  },
  scale: {
    name: "Scale Business",
    monthlyPriceUsd: 499,
    annualMonthlyUsd: 399,
    perSeat: false,
    includedSeats: 10,
    includedTracesK: 1500,
  },
  enterprise: {
    name: "Enterprise Sovereign",
    monthlyPriceUsd: 2950,
    annualMonthlyUsd: 2360,
    perSeat: false,
    includedSeats: 50,
    includedTracesK: 10000,
  },
};

const SESSION_COOKIE = "nexos_session";
const SECRET = process.env.NEXOS_AUTH_SECRET || "nexos-agents-sovereign-hmac-key-2026-dev";
const DATA_DIR = path.join(process.cwd(), ".nexos_data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

// Fallback in-memory store for read-only serverless runtimes (e.g. Vercel)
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
      monthlyCostUsd: 568,
      monthlySavedUsd: 4620,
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
      monthlyCostUsd: 312,
      monthlySavedUsd: 2019,
      cacheHitPct: 61.2,
      createdAt: "2026-12-05T14:30:00Z",
    },
    {
      id: "ag_deep_support",
      name: "L2 Incident Triage Deep Agent",
      architecture: "deep-agent",
      routingPolicy: "gemini-4-stack",
      tools: ["prometheus_metrics_query", "redis_lock_inspector", "slack_mcp"],
      status: "running",
      monthlyRuns: 640000,
      monthlyCostUsd: 622,
      monthlySavedUsd: 5426,
      cacheHitPct: 74.1,
      createdAt: "2026-12-09T11:15:00Z",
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
  return globalStore.__nexosUsers ?? (globalStore.__nexosUsers = {});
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

export function computeEntitlements(plan: PlanTier): PublicUser["entitlements"] {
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
  };
}

export function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    orgName: u.orgName,
    plan: u.plan,
    billingCycle: u.billingCycle,
    seats: u.seats,
    paid: u.plan !== "free_locked",
    apiKeyPreview: `${u.apiKey.slice(0, 10)}••••${u.apiKey.slice(-4)}`,
    createdAt: u.createdAt,
    upgradedAt: u.upgradedAt,
    entitlements: computeEntitlements(u.plan),
  };
}

export function findUserByEmail(email: string): StoredUser | null {
  const norm = email.trim().toLowerCase();
  const users = loadUsers();
  return Object.values(users).find((u) => u.email === norm) || null;
}

export function findUserById(id: string): StoredUser | null {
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
    passwordHash: hashPassword(input.password),
    plan: "free_locked", // Strict paywall: all products locked until active subscription
    billingCycle: "annual",
    seats: 1,
    apiKey: `nx_live_${crypto.randomBytes(16).toString("hex")}`,
    createdAt: new Date().toISOString(),
    agents: defaultSeedAgents(),
    routingConfig: {
      reflexCacheEnabled: true,
      piiRedactionEnabled: true,
      monthlyBudgetCapUsd: 5000,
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
    maxAge: 60 * 60 * 24 * 14, // 14 days
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
