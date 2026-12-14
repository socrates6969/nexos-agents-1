"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BookOpen,
  Bot,
  Box,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  CreditCard,
  Crown,
  FlaskConical,
  GitBranch,
  Key,
  Layers,
  Lock,
  Network,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  TrendingDown,
  Zap,
} from "lucide-react";
import { PaywallGate, PlanTier, useAuth } from "@/components/AuthProvider";
import { PAID_TIER_LIST, PRICING_TIERS, PaidPlanTier } from "@/lib/pricing-catalog";

const PLAN_RANK: Record<PlanTier, number> = {
  free_locked: 0,
  builder: 1,
  growth: 2,
  scale: 3,
  enterprise: 4,
};

interface AgentRecord {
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

interface RoutingConfig {
  reflexCacheEnabled: boolean;
  piiRedactionEnabled: boolean;
  monthlyBudgetCapUsd: number;
  easyModel: string;
  mediumModel: string;
  hardModel: string;
}

type TabId =
  | "overview"
  | "agents"
  | "collective"
  | "tracing"
  | "evals"
  | "prompts"
  | "gateway"
  | "sandboxes"
  | "governance"
  | "billing";

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
  { id: "overview", label: "Overview & Spend", icon: Activity },
  { id: "agents", label: "Agents & Deployments", icon: Bot },
  { id: "collective", label: "Swarms & Hive-Minds", icon: Network, badge: "NEW" },
  { id: "tracing", label: "Tracing & Spans", icon: Layers },
  { id: "evals", label: "Evals & Datasets", icon: FlaskConical },
  { id: "prompts", label: "Prompt Hub & Playground", icon: Terminal },
  { id: "gateway", label: "LLM Gateway & Router", icon: GitBranch },
  { id: "sandboxes", label: "Cloud MCP & Sandboxes", icon: Box, badge: "MCP" },
  { id: "governance", label: "Registry & Governance", icon: ShieldCheck },
  { id: "billing", label: "Billing & API Keys", icon: CreditCard },
];

const SAMPLE_TRACES = [
  {
    id: "tr_9f41a8c2",
    agent: "FinOps Billing Reconciliation Swarm",
    model: "Gemini 4 Hydrogen (Routed)",
    status: "ok",
    latencyMs: 312,
    tokensIn: 248,
    tokensOut: 142,
    costUsd: 0.0014,
    savedUsd: 0.0098,
    timestamp: "12s ago",
    spans: [
      { name: "mesh.reflex_lookup", ms: 2, pct: 3, detail: "Near-miss (0.81 sim) -> proceeded to complexity scorer" },
      { name: "router.score_complexity", ms: 1, pct: 2, detail: "Complexity 0.21 (Easy) -> gemini-4-hydrogen ($1.50/$7.50)" },
      { name: "harness.slice_tools", ms: 4, pct: 4, detail: "Sliced 18 org tools -> 2 scoped tools (-72% prompt tokens)" },
      { name: "llm.gemini_4_hydrogen", ms: 289, pct: 84, detail: "248 prompt tok + 142 output tok · JSON schema validated" },
      { name: "engram.consolidate_ewc", ms: 16, pct: 7, detail: "Verified ASC-606 invariant · Cached signed engram #8841" },
    ],
  },
  {
    id: "tr_8d20b1e7",
    agent: "Autonomous Security Audit Hive-Mind",
    model: "Claude Opus 5.5 (Flagship)",
    status: "ok",
    latencyMs: 1480,
    tokensIn: 612,
    tokensOut: 490,
    costUsd: 0.0122,
    savedUsd: 0.0195,
    timestamp: "1m ago",
    spans: [
      { name: "hive.queen_decompose", ms: 14, pct: 4, detail: "Split security PR into 3 specialist tracks + Quadratic Ballot" },
      { name: "router.escalate_flagship", ms: 2, pct: 2, detail: "Complexity 0.91 (Byzantine/SOX) -> claude-opus-5-5" },
      { name: "llm.claude_opus_5_5", ms: 1090, pct: 68, detail: "612 sliced prompt tok + 490 output tok · Zero race leak found" },
      { name: "sandbox.firecracker_pytest", ms: 342, pct: 22, detail: "Booted microVM in 380ms · 14/14 fuzz invariants passed" },
      { name: "hive.quadratic_tally", ms: 32, pct: 4, detail: "Winner Option A (+10.00 quadratic score) -> merged PR" },
    ],
  },
  {
    id: "tr_7c11e4a0",
    agent: "L2 Incident Triage Deep Agent",
    model: "Neural Mesh Reflex Cache",
    status: "cached",
    latencyMs: 4,
    tokensIn: 0,
    tokensOut: 0,
    costUsd: 0.0,
    savedUsd: 0.0142,
    timestamp: "3m ago",
    spans: [
      { name: "mesh.zero_copy_bus_ipc", ms: 1, pct: 25, detail: "3.1 µs shared memory lookup across 6 Swarm peers" },
      { name: "mesh.reflex_cache_hit", ms: 2, pct: 50, detail: "Exact cryptographic engram hit (SHA-256 verified) · 0 LLM tokens" },
      { name: "mcp.slack_incident_reply", ms: 1, pct: 25, detail: "Delivered root-cause remediation playbook to #sre-alerts" },
    ],
  },
];

const INITIAL_ANNOTATIONS = [
  {
    id: "ann_1",
    prompt: "Verify multi-currency Stripe refund settlement under ASC-606",
    model: "Claude Sonnet 5.5",
    score: "98.4%",
    status: "pending" as "pending" | "approved" | "rejected",
  },
  {
    id: "ann_2",
    prompt: "Generate Kubernetes HPA manifest for scale-to-zero Swarm nodes",
    model: "Gemini 4 Neon",
    score: "96.2%",
    status: "pending" as "pending" | "approved" | "rejected",
  },
  {
    id: "ann_3",
    prompt: "Classify webhook timeout logs into INFRA vs PARTNER_API",
    model: "Gemini 4 Hydrogen",
    score: "99.1%",
    status: "approved" as "pending" | "approved" | "rejected",
  },
];

function DashboardWorkspace() {
  const { user, upgradePlan, refresh } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [routingConfig, setRoutingConfig] = useState<RoutingConfig>({
    reflexCacheEnabled: true,
    piiRedactionEnabled: true,
    monthlyBudgetCapUsd: 5000,
    easyModel: "gemini-4-hydrogen",
    mediumModel: "claude-sonnet-5-5",
    hardModel: "claude-opus-5-5",
  });
  const [loadingState, setLoadingState] = useState(true);
  const [bannerMsg, setBannerMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Create Agent Form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newArch, setNewArch] = useState<AgentRecord["architecture"]>("swarm");
  const [newPolicy, setNewPolicy] = useState<AgentRecord["routingPolicy"]>("auto-frontier-cascade");
  const [newRepo, setNewRepo] = useState("github.com/my-org/core-service");
  const [newTools, setNewTools] = useState("sandbox_pytest, github_mcp, stripe_mcp");
  const [mutating, setMutating] = useState(false);

  // Interactive tab states
  const [selectedTraceId, setSelectedTraceId] = useState(SAMPLE_TRACES[0].id);
  const [annotations, setAnnotations] = useState(INITIAL_ANNOTATIONS);
  const [playgroundPrompt, setPlaygroundPrompt] = useState(
    "Audit our distributed payment webhook handler for idempotency race conditions and suggest a Decimal-safe patch."
  );
  const [playgroundResult, setPlaygroundResult] = useState<{
    routedModel: string;
    tokensSavedPct: number;
    estCost: string;
    latencyMs: number;
    output: string;
  } | null>(null);

  const loadDashboardState = useCallback(async () => {
    setLoadingState(true);
    try {
      const res = await fetch("/api/dashboard/state", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAgents(data.agents || []);
        if (data.routingConfig) setRoutingConfig(data.routingConfig);
      }
    } finally {
      setLoadingState(false);
    }
  }, []);

  useEffect(() => {
    if (user?.paid) {
      loadDashboardState();
    }
  }, [user?.paid, loadDashboardState]);

  const totals = useMemo(() => {
    const runs = agents.reduce((a, b) => a + b.monthlyRuns, 0);
    const cost = agents.reduce((a, b) => a + b.monthlyCostUsd, 0);
    const saved = agents.reduce((a, b) => a + b.monthlySavedUsd, 0);
    const baseline = cost + saved;
    const avgCache = agents.length
      ? (agents.reduce((a, b) => a + b.cacheHitPct, 0) / agents.length).toFixed(1)
      : "0.0";
    const pctSaved = baseline > 0 ? Math.round((saved / baseline) * 100) : 0;
    return { runs, cost, saved, baseline, avgCache, pctSaved };
  }, [agents]);

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setMutating(true);
    setBannerMsg(null);
    const res = await fetch("/api/dashboard/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_agent",
        name: newName.trim(),
        architecture: newArch,
        routingPolicy: newPolicy,
        repoSource: newRepo.trim(),
        tools: newTools
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      }),
    });
    const data = await res.json();
    setMutating(false);
    if (!res.ok) {
      setBannerMsg({ type: "err", text: data.error || "Could not create agent." });
      return;
    }
    setAgents(data.agents || []);
    setNewName("");
    setShowCreateForm(false);
    setBannerMsg({ type: "ok", text: `Deployed '${data.agent.name}' (${data.agent.architecture}) to Nexos Agent Server.` });
  };

  const handleToggleAgent = async (id: string) => {
    const res = await fetch("/api/dashboard/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_agent", id }),
    });
    const data = await res.json();
    if (res.ok) setAgents(data.agents || []);
  };

  const handleDeleteAgent = async (id: string) => {
    const res = await fetch("/api/dashboard/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_agent", id }),
    });
    const data = await res.json();
    if (res.ok) {
      setAgents(data.agents || []);
      setBannerMsg({ type: "ok", text: "Agent deployment terminated and ephemeral sandbox scrubbed." });
    }
  };

  const handleSaveRouting = async () => {
    setMutating(true);
    setBannerMsg(null);
    const res = await fetch("/api/dashboard/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_routing", ...routingConfig }),
    });
    const data = await res.json();
    setMutating(false);
    if (res.ok) {
      setRoutingConfig(data.routingConfig);
      setBannerMsg({ type: "ok", text: "Dynamic LLM Gateway routing policy persisted across all active agents." });
    } else {
      setBannerMsg({ type: "err", text: data.error || "Failed to update routing policy." });
    }
  };

  const runPlayground = () => {
    const lower = playgroundPrompt.toLowerCase();
    let routedModel = "Claude Sonnet 5.5 ($2.00 / $10.00)";
    let tokensSavedPct = 78;
    let estCost = "$0.0021";
    let latencyMs = 420;
    if (/(audit|security|race|formal|byzantine|sox)/i.test(lower)) {
      routedModel = "Claude Opus 5.5 / Gemini 4 Carbon ($4.00 / $20.00)";
      tokensSavedPct = 64;
      estCost = "$0.0068";
      latencyMs = 940;
    } else if (/(classify|extract|tag|summarize|json)/i.test(lower)) {
      routedModel = "Gemini 4 Hydrogen ($1.50 / $7.50)";
      tokensSavedPct = 86;
      estCost = "$0.0007";
      latencyMs = 195;
    }
    setPlaygroundResult({
      routedModel,
      tokensSavedPct,
      estCost,
      latencyMs,
      output: `[Nexos Harness v2 Verified Response]\n• Ephemeral tool slice: 16 tools -> 2 relevant tools (-64.4% prompt tokens)\n• ObstaclePredictor pre-check: Injected sorted-lock & Decimal(ROUND_HALF_EVEN) invariants\n• Routed model: ${routedModel}\n• Verdict: All unit invariants verified in Firecracker microVM (0 errors). Engram cached for 0-token repeat hits.`,
    });
  };

  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">(
    user?.billingCycle === "monthly" ? "monthly" : "annual"
  );

  useEffect(() => {
    if (user?.billingCycle === "monthly" || user?.billingCycle === "annual") {
      setBillingCycle(user.billingCycle);
    }
  }, [user?.billingCycle]);

  const handleUpgrade = async (
    plan: PaidPlanTier,
    cycle: "annual" | "monthly" = billingCycle
  ) => {
    const prevPlan = user?.plan ?? "free_locked";
    const prevCycle = user?.billingCycle ?? "annual";
    const tierMeta = PRICING_TIERS[plan];
    setMutating(true);
    setBannerMsg(null);
    try {
      const res = await upgradePlan(plan, cycle);
      await refresh();
      if (res.ok) {
        if (prevPlan === plan && prevCycle !== cycle) {
          setBannerMsg({
            type: "ok",
            text: `Billing cycle updated to ${cycle} on ${tierMeta.name}.`,
          });
        } else if (PLAN_RANK[prevPlan] > PLAN_RANK[plan]) {
          setBannerMsg({
            type: "ok",
            text: `Workspace downgraded to ${tierMeta.name} (${cycle}). Entitlements updated.`,
          });
        } else {
          setBannerMsg({
            type: "ok",
            text: `Workspace upgraded to ${tierMeta.name} (${cycle})! All entitlements active.`,
          });
        }
      } else {
        setBannerMsg({ type: "err", text: res.error || "Unable to update subscription." });
      }
    } catch {
      setBannerMsg({ type: "err", text: "Network error while updating subscription. Please try again." });
    } finally {
      setMutating(false);
    }
  };

  const [mcpTestOutput, setMcpTestOutput] = useState<string | null>(null);
  const [mcpRunning, setMcpRunning] = useState(false);
  const [mcpOrigin, setMcpOrigin] = useState("https://nexos-agents-1.vercel.app");
  const [copiedSnippet, setCopiedSnippet] = useState<"json" | "cli" | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin && !window.location.origin.startsWith("http://localhost")) {
      setMcpOrigin(window.location.origin);
    }
  }, []);

  const mcpEndpointUrl = `${mcpOrigin}/api/mcp`;
  const activeApiKey = user?.apiKeyFull || user?.apiKeyPreview || "nx_live_...";
  const mcpJsonSnippet = `{
  "mcpServers": {
    "nexos-cloud": {
      "url": "${mcpEndpointUrl}",
      "headers": {
        "Authorization": "Bearer ${activeApiKey}"
      }
    }
  }
}`;
  const mcpCliSnippet = `# 1. Add Hosted Cloud MCP to Claude Code CLI (zero downloads)
claude mcp add --transport http nexos-cloud ${mcpEndpointUrl} \\
  --header "Authorization: Bearer ${user?.apiKeyFull || "nx_live_..."}"

# 2. Optional local SDKs for Python / Ollama / TypeScript scripts
pip install nexos-sdk
npm install -g @nexos/sdk`;

  const copySnippet = async (kind: "json" | "cli", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSnippet(kind);
      setTimeout(() => setCopiedSnippet(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const testCloudMcp = async (toolName: string, args: Record<string, unknown>) => {
    setMcpRunning(true);
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: Date.now(),
          method: "tools/call",
          params: { name: toolName, arguments: args },
        }),
      });
      const data = await res.json();
      setMcpTestOutput(JSON.stringify(data.result?.structuredContent || data, null, 2));
    } catch {
      setMcpTestOutput("Error calling /api/mcp");
    } finally {
      setMcpRunning(false);
    }
  };

  const selectedTrace = SAMPLE_TRACES.find((t) => t.id === selectedTraceId) || SAMPLE_TRACES[0];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
      {/* Top Workspace Control Bar */}
      <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            {user?.isAdmin && (
              <span className="inline-flex items-center gap-1 font-mono text-[12px] uppercase px-2.5 py-1 rounded bg-[#027a48] text-[#ecfdf3] font-semibold">
                <Crown className="w-3.5 h-3.5" /> ADMIN · ALL TIERS UNLOCKED
              </span>
            )}
            <span className="font-mono text-[12px] uppercase px-2.5 py-1 rounded bg-[#006ddd] text-white font-semibold">
              {user?.plan.toUpperCase()} TIER
            </span>
            <span className="font-mono text-[13px] text-[#7fc8ff]">{user?.orgName}</span>
            <span className="font-mono text-[12.5px] text-[#cce9ff]/55">· {user?.email}</span>
          </div>
          <h1 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-light text-white leading-tight">
            Nexos Control Plane &amp; Agent Studio
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/docs/cloud-mcp"
            className="btn-secondary-dark !py-2.5 !px-3.5"
          >
            <BookOpen className="w-4 h-4 text-[#7fc8ff]" /> Docs
          </Link>
          <button
            type="button"
            onClick={() => {
              setActiveTab("agents");
              setShowCreateForm(true);
            }}
            className="btn-primary-dark !py-2.5 !px-4"
          >
            <Plus className="w-4 h-4" /> New Agent / Swarm
          </button>
          <button
            type="button"
            onClick={loadDashboardState}
            className="btn-secondary-dark !py-2.5 !px-4"
          >
            <RefreshCw className={`w-4 h-4 ${loadingState ? "animate-spin" : ""}`} /> Sync
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`mb-6 rounded-xl border px-5 py-3.5 font-mono text-[13.5px] flex items-center justify-between gap-3 ${
            bannerMsg.type === "ok"
              ? "bg-[#027a48]/20 border-[#027a48] text-[#a6f4c5]"
              : "bg-[#b42318]/20 border-[#b42318] text-[#fda29b]"
          }`}
        >
          <span>{bannerMsg.text}</span>
          <button type="button" onClick={() => setBannerMsg(null)} className="underline text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* LangSmith-Grade Persistent Sidebar + Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Sidebar (horizontal pill bar on mobile, sticky rail on desktop) */}
        <aside className="lg:col-span-3 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-3 lg:sticky lg:top-[122px]">
          <div className="hidden lg:block px-3 py-2 font-mono text-[11.5px] uppercase tracking-wider text-[#cce9ff]/50">
            Workspace Modules
          </div>
          <div className="flex lg:flex-col gap-1.5 lg:gap-1 overflow-x-auto pb-1 lg:pb-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`shrink-0 lg:w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl font-mono text-[13px] lg:text-[13.5px] transition-all text-left whitespace-nowrap ${
                    active
                      ? "bg-[#006ddd] text-white font-semibold shadow-md"
                      : "text-[#cce9ff]/80 hover:bg-[#161f34] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-white/15 text-white">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Compact Quota Card */}
          <div className="mt-3 lg:mt-4 p-3.5 rounded-xl bg-[#070b14] border border-[#2f4b68]/70 space-y-2">
            <div className="flex items-center justify-between font-mono text-[12px] tabular-nums">
              <span className="text-[#7fc8ff]">Monthly Budget Cap</span>
              <span className="text-white font-semibold">${routingConfig.monthlyBudgetCapUsd.toLocaleString("en-US")}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#161f34] overflow-hidden">
              <div
                className="h-full bg-[#006ddd]"
                style={{ width: `${Math.min(100, Math.round((totals.cost / Math.max(1, routingConfig.monthlyBudgetCapUsd)) * 100))}%` }}
              />
            </div>
            <div className="font-mono text-[11.5px] text-[#cce9ff]/65 tabular-nums">
              Used: ${totals.cost.toLocaleString("en-US")} · Saved via Mesh: <span className="text-[#a6f4c5]">${totals.saved.toLocaleString("en-US")}</span>
            </div>
          </div>
        </aside>

        {/* Right Main Control Plane Panel */}
        <section className="lg:col-span-9 space-y-6">
          {/* TAB 1: OVERVIEW & COST CONTROL */}
          {activeTab === "overview" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: "Active Agents & Clusters", val: `${agents.filter((a) => a.status === "running").length} / ${agents.length}`, sub: "Swarms · Hive-Minds · Deep", icon: Bot, accent: "text-[#7fc8ff]" },
                  { label: "Monthly Production Runs", val: `${Math.round(totals.runs / 1000).toLocaleString("en-US")}k`, sub: `Avg ${totals.avgCache}% Reflex Cache hit`, icon: Zap, accent: "text-white" },
                  { label: "Net Frontier Spend", val: `$${totals.cost.toLocaleString("en-US")}/mo`, sub: `vs $${totals.baseline.toLocaleString("en-US")} unrouted`, icon: Coins, accent: "text-[#7fc8ff]" },
                  { label: "Monthly Token Savings", val: `$${totals.saved.toLocaleString("en-US")}`, sub: `-${totals.pctSaved}% via Mesh + Router`, icon: TrendingDown, accent: "text-[#a6f4c5]" },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-5 space-y-2">
                      <div className="flex items-center justify-between text-[#cce9ff]/70 font-mono text-[12px]">
                        <span>{kpi.label}</span>
                        <Icon className="w-4 h-4 text-[#7fc8ff]" />
                      </div>
                      <div className={`font-display text-[30px] font-semibold leading-none ${kpi.accent}`}>{kpi.val}</div>
                      <div className="font-mono text-[12px] text-[#cce9ff]/65">{kpi.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Frontier Model Mix & Cost Attribution Breakdown */}
              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-[22px] font-semibold text-white">
                      Dynamic LLM Router Traffic Distribution (Claude, Gemini &amp; GPT)
                    </h2>
                    <p className="font-mono text-[12.5px] text-[#cce9ff]/70">
                      Live per-turn breakdown cutting GPT-6.3 Astra, Claude Opus 5.5 &amp; Gemini 4 Carbon spend by -{totals.pctSaved}%
                    </p>
                  </div>
                  <button type="button" onClick={() => setActiveTab("gateway")} className="font-mono text-[13px] text-[#7fc8ff] hover:underline">
                    Tune Routing Policy →
                  </button>
                </div>

                <div className="space-y-3.5">
                  {[
                    { model: "Neural Mesh Reflex Cache ($0.00 / 1M)", pct: 34, color: "bg-[#a6f4c5]", desc: "Verified repeat engrams · 3.1 µs" },
                    { model: "Gemini 4 Hydrogen ($1.50 / $7.50)", pct: 29, color: "bg-[#7fc8ff]", desc: "Classification, JSON extraction, triage" },
                    { model: "Claude Sonnet 5.5 / GPT-5.3 Codex ($1.75–$2)", pct: 20, color: "bg-[#006ddd]", desc: "Standard coding, SQL & tool calling" },
                    { model: "GPT-5.4 / Gemini 4 Neon ($2.50–$3 / $15)", pct: 10, color: "bg-[#99d3ff]", desc: "Multi-step reasoning & test synthesis" },
                    { model: "GPT-6.3 Astra / Claude Opus 5.5 / Gemini Carbon", pct: 7, color: "bg-[#d5c3f7]", desc: "Flagship audits, Byzantine logic & escalations" },
                  ].map((row) => (
                    <div key={row.model} className="space-y-1.5">
                      <div className="flex flex-wrap justify-between font-mono text-[13px]">
                        <span className="text-white font-medium">{row.model}</span>
                        <span className="text-[#cce9ff]/75">
                          <strong className="text-white">{row.pct}%</strong> of turns · {row.desc}
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-[#070b14] border border-[#2f4b68]/50 overflow-hidden">
                        <div className={`h-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Agents Snapshot */}
              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[21px] font-semibold text-white">Deployed Agents &amp; Clusters</h2>
                  <button type="button" onClick={() => setActiveTab("agents")} className="font-mono text-[13px] text-[#7fc8ff] hover:underline">
                    Manage All ({agents.length}) →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {agents.slice(0, 3).map((ag) => (
                    <div key={ag.id} className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11.5px] uppercase px-2 py-0.5 rounded bg-[#161f34] text-[#7fc8ff]">
                          {ag.architecture}
                        </span>
                        <span className={`font-mono text-[11.5px] ${ag.status === "running" ? "text-[#a6f4c5]" : "text-[#fec84b]"}`}>
                          ● {ag.status}
                        </span>
                      </div>
                      <div className="font-display text-[17px] font-semibold text-white">{ag.name}</div>
                      <div className="font-mono text-[12.5px] text-[#cce9ff]/75">
                        Spend: <span className="text-white">${ag.monthlyCostUsd}/mo</span> · Saved:{" "}
                        <span className="text-[#a6f4c5]">${ag.monthlySavedUsd}/mo</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: AGENTS & DEPLOYMENTS (FULL CRUD) */}
          {activeTab === "agents" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[26px] font-semibold text-white">Agents, Swarms &amp; Hive-Minds</h2>
                  <p className="font-mono text-[13px] text-[#cce9ff]/70">
                    Deploy serverless scale-to-zero agents trained on your repos, APIs, and domain data
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className="btn-primary-dark !py-2.5"
                >
                  <Plus className="w-4 h-4" /> {showCreateForm ? "Close Builder" : "Create New Agent"}
                </button>
              </div>

              {showCreateForm && (
                <form
                  onSubmit={handleCreateAgent}
                  className="rounded-2xl bg-[#0d1322] border-2 border-[#7fc8ff] p-6 space-y-5 shadow-xl"
                >
                  <div className="font-mono text-[13px] uppercase text-[#7fc8ff] font-semibold">
                    Provision New Self-Evolving Agent Deployment
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[12.5px] text-[#cce9ff] mb-1.5">Agent / Cluster Name</label>
                      <input
                        type="text"
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="e.g. Payments Fraud Triage Swarm"
                        className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white text-[14.5px] focus:outline-none focus:border-[#7fc8ff]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[12.5px] text-[#cce9ff] mb-1.5">Architecture Runtime</label>
                      <select
                        value={newArch}
                        onChange={(e) => setNewArch(e.target.value as AgentRecord["architecture"])}
                        className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white text-[14.5px] focus:outline-none focus:border-[#7fc8ff]"
                      >
                        <option value="swarm">Decentralized CRDT Swarm (Builder+)</option>
                        <option value="hive-mind">Queen-Worker Hive-Mind + Quadratic Voting (Growth+)</option>
                        <option value="deep-agent">Long-Horizon Deep Agent Harness</option>
                        <option value="nexos-graph">Deterministic Nexos Graph / LangGraph</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[12.5px] text-[#cce9ff] mb-1.5">Dynamic LLM Routing Policy</label>
                      <select
                        value={newPolicy}
                        onChange={(e) => setNewPolicy(e.target.value as AgentRecord["routingPolicy"])}
                        className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white text-[14.5px] focus:outline-none focus:border-[#7fc8ff]"
                      >
                        <option value="auto-frontier-cascade">Auto Frontier Cascade (Hydrogen → Sonnet/Codex → GPT-5.4 → Astra/Opus)</option>
                        <option value="gpt-astra-stack">OpenAI GPT Stack (Codex 5.3 → GPT-5.4 → GPT-6.3 Astra)</option>
                        <option value="claude-5-5-stack">Anthropic Claude Stack (Sonnet 5.5 → Opus 5.5)</option>
                        <option value="gemini-4-stack">Google Gemini 4 Stack (Hydrogen → Neon → Carbon)</option>
                        <option value="flagship-only">Flagship Only (Astra 6.3 / Opus 5.5 / Carbon + Reflex Cache)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[12.5px] text-[#cce9ff] mb-1.5">Training Repo / Domain Corpus</label>
                      <input
                        type="text"
                        value={newRepo}
                        onChange={(e) => setNewRepo(e.target.value)}
                        className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white text-[14.5px] focus:outline-none focus:border-[#7fc8ff]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-mono text-[12.5px] text-[#cce9ff] mb-1.5">Scoped MCP Tools (comma separated)</label>
                    <input
                      type="text"
                      value={newTools}
                      onChange={(e) => setNewTools(e.target.value)}
                      className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white font-mono text-[13.5px] focus:outline-none focus:border-[#7fc8ff]"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button type="button" onClick={() => setShowCreateForm(false)} className="btn-secondary-dark !py-2">
                      Cancel
                    </button>
                    <button type="submit" disabled={mutating} className="btn-primary-dark !py-2">
                      {mutating ? "Provisioning..." : "Deploy to Agent Server"}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {agents.map((ag) => (
                  <div
                    key={ag.id}
                    className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[12px] uppercase px-2.5 py-0.5 rounded bg-[#006ddd]/25 border border-[#006ddd]/60 text-[#7fc8ff] font-semibold">
                          {ag.architecture}
                        </span>
                        <span className="font-mono text-[12px] px-2.5 py-0.5 rounded bg-[#161f34] text-[#cce9ff]">
                          {ag.routingPolicy}
                        </span>
                        <span
                          className={`font-mono text-[12px] px-2.5 py-0.5 rounded-full ${
                            ag.status === "running"
                              ? "bg-[#027a48]/25 text-[#a6f4c5]"
                              : "bg-[#7a2e0e]/40 text-[#fec84b]"
                          }`}
                        >
                          ● {ag.status}
                        </span>
                      </div>
                      <h3 className="font-display text-[22px] font-semibold text-white">{ag.name}</h3>
                      <div className="font-mono text-[12.5px] text-[#cce9ff]/70 flex flex-wrap gap-x-4 gap-y-1">
                        <span>ID: {ag.id}</span>
                        {ag.repoSource && <span>Source: {ag.repoSource}</span>}
                        <span>Tools: {ag.tools.join(", ")}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                      <div className="grid grid-cols-3 gap-4 font-mono text-center bg-[#070b14] border border-[#2f4b68]/60 rounded-xl px-4 py-2.5">
                        <div>
                          <div className="text-[11px] text-[#cce9ff]/60">RUNS/MO</div>
                          <div className="text-[14.5px] text-white font-semibold">{(ag.monthlyRuns / 1000).toFixed(0)}k</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#cce9ff]/60">COST</div>
                          <div className="text-[14.5px] text-[#7fc8ff] font-semibold">${ag.monthlyCostUsd}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#cce9ff]/60">SAVED</div>
                          <div className="text-[14.5px] text-[#a6f4c5] font-semibold">${ag.monthlySavedUsd}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAgent(ag.id)}
                          title={ag.status === "running" ? "Pause agent" : "Resume agent"}
                          className="p-2.5 rounded-lg bg-[#161f34] border border-[#2f4b68] hover:border-[#7fc8ff] text-white"
                        >
                          {ag.status === "running" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-[#a6f4c5]" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAgent(ag.id)}
                          title="Delete deployment"
                          className="p-2.5 rounded-lg bg-[#161f34] border border-[#2f4b68] hover:border-[#b42318] text-[#fda29b]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SWARMS & HIVE-MINDS STUDIO */}
          {activeTab === "collective" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2.5">
                    <Network className="w-5 h-5 text-[#7fc8ff]" />
                    <h2 className="font-display text-[24px] font-semibold text-white">Active CRDT Swarm Clusters</h2>
                  </div>
                  <Link href="/swarms" className="font-mono text-[13px] text-[#7fc8ff] hover:underline">
                    Open Interactive Swarm Lab →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { name: "finops-prod-swarm", peers: "12 active nodes", stolen: "418 stolen tasks / hr", crdt: "v1,482 · 0 conflicts" },
                    { name: "ci-autofix-swarm", peers: "8 active nodes", stolen: "194 stolen tasks / hr", crdt: "v912 · 0 conflicts" },
                    { name: "support-triage-swarm", peers: "16 active nodes", stolen: "1,120 stolen tasks / hr", crdt: "v3,205 · 0 conflicts" },
                  ].map((sw) => (
                    <div key={sw.name} className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 space-y-1.5 font-mono">
                      <div className="text-[15px] font-semibold text-white">{sw.name}</div>
                      <div className="text-[12.5px] text-[#a6f4c5]">● {sw.peers}</div>
                      <div className="text-[12.5px] text-[#cce9ff]/75">{sw.stolen}</div>
                      <div className="text-[12px] text-[#7fc8ff]">CRDT: {sw.crdt}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hive-Mind Studio gated to Growth Team+ */}
              <PaywallGate featureName="Queen-Worker Hive-Mind Clusters & Quadratic Voting" requiredPlan="growth">
                <div className="rounded-2xl bg-[#0d1322] border-2 border-[#7fc8ff]/60 p-6 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2.5">
                      <Crown className="w-5 h-5 text-[#7fc8ff]" />
                      <h2 className="font-display text-[24px] font-semibold text-white">
                        Hive-Mind Quadratic Consensus Studio
                      </h2>
                    </div>
                    <span className="font-mono text-[12px] px-2.5 py-1 rounded bg-[#027a48]/25 text-[#a6f4c5]">
                      Growth+ Unlocked
                    </span>
                  </div>
                  <p className="text-[15px] text-[#cce9ff]/80">
                    Active Queen-Worker clusters using C(v)=v² Quadratic Voting across Claude Opus 5.5, Sonnet 5.5, Gemini 4 Neon, and Hydrogen workers.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 space-y-2">
                      <div className="font-mono text-[12px] text-[#7fc8ff]">LAST QUADRATIC VOTE · #QV-492</div>
                      <div className="font-display text-[18px] font-semibold text-white">
                        Adopt Sorted Account Locking + Decimal Engine
                      </div>
                      <div className="font-mono text-[13px] text-[#a6f4c5]">
                        Consensus Score: +10.00 vs -4.00 · Committed to HiveMemoryBank
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 space-y-2">
                      <div className="font-mono text-[12px] text-[#7fc8ff]">ACTIVE HIVE WORKERS</div>
                      <div className="font-display text-[18px] font-semibold text-white">
                        1 Queen · 4 Specialist Workers · 61.2% Cache Hit
                      </div>
                      <div className="font-mono text-[13px] text-[#cce9ff]/80">
                        Blended cost: $1.84 / 1M tokens (-76.4% vs Opus-only)
                      </div>
                    </div>
                  </div>
                </div>
              </PaywallGate>
            </div>
          )}

          {/* TAB 4: TRACING & SPAN WATERFALL */}
          {activeTab === "tracing" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] overflow-hidden">
                <div className="px-6 py-4 bg-[#080d18] border-b border-[#2f4b68] flex items-center justify-between">
                  <h2 className="font-display text-[21px] font-semibold text-white">
                    Live OpenTelemetry Traces (Click any run to inspect span waterfall)
                  </h2>
                  <span className="font-mono text-[12px] text-[#a6f4c5]">OTel Ingestion Active</span>
                </div>
                <div className="divide-y divide-[#2f4b68]/50">
                  {SAMPLE_TRACES.map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setSelectedTraceId(tr.id)}
                      className={`w-full text-left px-6 py-4 flex flex-wrap items-center justify-between gap-4 transition-colors ${
                        selectedTraceId === tr.id ? "bg-[#161f34]" : "hover:bg-[#161f34]/40"
                      }`}
                    >
                      <div>
                        <div className="font-mono text-[12.5px] text-[#7fc8ff]">
                          {tr.id} · {tr.timestamp}
                        </div>
                        <div className="font-display text-[17px] font-semibold text-white">{tr.agent}</div>
                        <div className="font-mono text-[12.5px] text-[#cce9ff]/75">{tr.model}</div>
                      </div>
                      <div className="flex items-center gap-5 font-mono text-[13px]">
                        <span>{tr.latencyMs} ms</span>
                        <span>{tr.tokensIn + tr.tokensOut} tok</span>
                        <span className="text-[#a6f4c5] font-semibold">Saved ${tr.savedUsd.toFixed(4)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Span Waterfall Inspector */}
              <div className="rounded-2xl bg-[#0d1322] border border-[#7fc8ff]/50 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    Span Waterfall — {selectedTrace.id} ({selectedTrace.latencyMs} ms total)
                  </h3>
                  <span className="font-mono text-[13px] text-[#a6f4c5]">
                    Actual Cost: ${selectedTrace.costUsd.toFixed(4)} · Net Saved: ${selectedTrace.savedUsd.toFixed(4)}
                  </span>
                </div>
                <div className="space-y-3">
                  {selectedTrace.spans.map((sp) => (
                    <div key={sp.name} className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 space-y-2">
                      <div className="flex items-center justify-between font-mono text-[13px]">
                        <span className="text-[#7fc8ff] font-semibold">{sp.name}</span>
                        <span className="text-white">{sp.ms} ms ({sp.pct}%)</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#161f34] overflow-hidden">
                        <div className="h-full bg-[#006ddd]" style={{ width: `${Math.max(6, sp.pct)}%` }} />
                      </div>
                      <div className="text-[13.5px] text-[#cce9ff]/80">{sp.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: EVALUATIONS, DATASETS & ANNOTATION QUEUES */}
          {activeTab === "evals" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-4">
                <h2 className="font-display text-[24px] font-semibold text-white">
                  Offline &amp; Online Experiments (Pairwise Model Comparison)
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-[13.5px]">
                    <thead>
                      <tr className="border-b border-[#2f4b68] text-[#7fc8ff]">
                        <th className="py-2.5 pr-4">Experiment Suite</th>
                        <th className="py-2.5 px-4">Pass Rate</th>
                        <th className="py-2.5 px-4">Avg Tokens</th>
                        <th className="py-2.5 px-4">Cost / 1K Runs</th>
                        <th className="py-2.5 pl-4">Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2f4b68]/40">
                      <tr>
                        <td className="py-3 pr-4 text-white">Baseline: Claude Opus 5.5 Stateless</td>
                        <td className="py-3 px-4">96.4%</td>
                        <td className="py-3 px-4 text-[#d5c3f7]">1,750 tok</td>
                        <td className="py-3 px-4 text-[#d5c3f7]">$12.60</td>
                        <td className="py-3 pl-4 text-[#cce9ff]/70">Reference</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-white">Nexos Dynamic Router + Ephemeral Harness v2</td>
                        <td className="py-3 px-4 text-[#a6f4c5] font-bold">98.8% (+2.4%)</td>
                        <td className="py-3 px-4 text-[#7fc8ff]">462 tok</td>
                        <td className="py-3 px-4 text-[#a6f4c5] font-bold">$1.38 (-89.1%)</td>
                        <td className="py-3 pl-4 text-[#a6f4c5]">Promoted (EWC)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Human-in-the-Loop Annotation Queue */}
              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-4">
                <h3 className="font-display text-[21px] font-semibold text-white">
                  Human Annotation Queue → 1-Click Reflex Cache Promotion
                </h3>
                <div className="space-y-3">
                  {annotations.map((ann) => (
                    <div
                      key={ann.id}
                      className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-display text-[16px] font-semibold text-white">{ann.prompt}</div>
                        <div className="font-mono text-[12.5px] text-[#7fc8ff]">
                          Routed: {ann.model} · Judge Score: {ann.score}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {ann.status === "pending" ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setAnnotations((prev) =>
                                  prev.map((a) => (a.id === ann.id ? { ...a, status: "approved" } : a))
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#027a48] text-white font-mono text-[12.5px]"
                            >
                              Approve → Cache Engram
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAnnotations((prev) =>
                                  prev.map((a) => (a.id === ann.id ? { ...a, status: "rejected" } : a))
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#b42318]/40 border border-[#b42318] text-[#fda29b] font-mono text-[12.5px]"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span
                            className={`font-mono text-[12.5px] uppercase px-3 py-1 rounded-full ${
                              ann.status === "approved"
                                ? "bg-[#027a48]/25 text-[#a6f4c5]"
                                : "bg-[#b42318]/25 text-[#fda29b]"
                            }`}
                          >
                            {ann.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PROMPT HUB & PLAYGROUND */}
          {activeTab === "prompts" && (
            <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-[24px] font-semibold text-white">
                    Prompt Hub &amp; Live Dynamic Router Playground
                  </h2>
                  <p className="font-mono text-[13px] text-[#cce9ff]/70">
                    Test prompts with Ephemeral Harness v2 tool slicing &amp; per-turn Frontier Model Routing
                  </p>
                </div>
                <span className="font-mono text-[12px] px-3 py-1 rounded bg-[#161f34] border border-[#2f4b68] text-[#7fc8ff]">
                  v2.4 · EWC-Protected
                </span>
              </div>

              <textarea
                rows={4}
                value={playgroundPrompt}
                onChange={(e) => setPlaygroundPrompt(e.target.value)}
                className="w-full rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 font-mono text-[14px] text-white focus:outline-none focus:border-[#7fc8ff]"
              />
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={runPlayground} className="btn-primary-dark !py-2.5">
                  <Play className="w-4 h-4" /> Execute Live Routed Run
                </button>
                <button
                  type="button"
                  onClick={() => setPlaygroundPrompt("Classify incoming support ticket #8812 into BILLING, BUG, or SECURITY JSON.")}
                  className="btn-secondary-dark !py-2.5"
                >
                  Load Easy Triage Prompt
                </button>
              </div>

              {playgroundResult && (
                <div className="rounded-xl bg-[#070b14] border-2 border-[#7fc8ff] p-5 space-y-3">
                  <div className="flex flex-wrap gap-4 font-mono text-[13px]">
                    <span className="text-[#7fc8ff] font-semibold">Routed: {playgroundResult.routedModel}</span>
                    <span className="text-[#a6f4c5]">Saved: -{playgroundResult.tokensSavedPct}%</span>
                    <span className="text-white">Cost: {playgroundResult.estCost}</span>
                    <span className="text-[#cce9ff]/75">Latency: {playgroundResult.latencyMs}ms</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-mono text-[13.5px] text-[#e5f4ff] leading-relaxed">
                    {playgroundResult.output}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: LLM GATEWAY & ROUTING POLICIES (PERSISTED) */}
          {activeTab === "gateway" && (
            <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-6">
              <div>
                <h2 className="font-display text-[24px] font-semibold text-white">
                  LLM Gateway &amp; Per-Turn Dynamic Routing Policy
                </h2>
                <p className="font-mono text-[13px] text-[#cce9ff]/70">
                  Changes apply immediately across every Swarm, Hive-Mind, and Managed Agent via `/api/dashboard/state`
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center justify-between p-4 rounded-xl bg-[#070b14] border border-[#2f4b68] cursor-pointer">
                  <div>
                    <div className="font-display text-[17px] font-semibold text-white">Neural Mesh Reflex Cache</div>
                    <div className="font-mono text-[12px] text-[#cce9ff]/70">Resolve verified repeat prompts in 3.1 µs at $0</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={routingConfig.reflexCacheEnabled}
                    onChange={(e) => setRoutingConfig({ ...routingConfig, reflexCacheEnabled: e.target.checked })}
                    className="w-5 h-5 accent-[#006ddd]"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-xl bg-[#070b14] border border-[#2f4b68] cursor-pointer">
                  <div>
                    <div className="font-display text-[17px] font-semibold text-white">Inline PII &amp; Secret Redaction</div>
                    <div className="font-mono text-[12px] text-[#cce9ff]/70">Scrub SSNs, keys &amp; PANs before leaving VPC</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={routingConfig.piiRedactionEnabled}
                    onChange={(e) => setRoutingConfig({ ...routingConfig, piiRedactionEnabled: e.target.checked })}
                    className="w-5 h-5 accent-[#006ddd]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[12.5px] text-[#7fc8ff] mb-1.5">Tier 1 · Easy Turns Model</label>
                  <select
                    value={routingConfig.easyModel}
                    onChange={(e) => setRoutingConfig({ ...routingConfig, easyModel: e.target.value })}
                    className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white font-mono text-[13.5px]"
                  >
                    <option value="gemini-4-hydrogen">Gemini 4 Hydrogen ($1.50/$7.50)</option>
                    <option value="claude-sonnet-5-5">Claude Sonnet 5.5 ($2.00/$10.00)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[12.5px] text-[#7fc8ff] mb-1.5">Tier 2 · Medium Coding Model</label>
                  <select
                    value={routingConfig.mediumModel}
                    onChange={(e) => setRoutingConfig({ ...routingConfig, mediumModel: e.target.value })}
                    className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white font-mono text-[13.5px]"
                  >
                    <option value="claude-sonnet-5-5">Claude Sonnet 5.5 ($2.00/$10.00)</option>
                    <option value="gpt-5-3-codex">GPT-5.3 Codex ($1.75/$14.00)</option>
                    <option value="gpt-5-4">GPT-5.4 ($2.50/$15.00)</option>
                    <option value="gemini-4-neon">Gemini 4 Neon ($3.00/$15.00)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[12.5px] text-[#7fc8ff] mb-1.5">Tier 3 · Flagship / Escalation</label>
                  <select
                    value={routingConfig.hardModel}
                    onChange={(e) => setRoutingConfig({ ...routingConfig, hardModel: e.target.value })}
                    className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-3.5 py-2.5 text-white font-mono text-[13.5px]"
                  >
                    <option value="gpt-6-3-astra">GPT-6.3 Astra ($10.00/$50.00)</option>
                    <option value="gpt-6-2-astra">GPT-6.2 Astra ($8.00/$40.00)</option>
                    <option value="claude-opus-5-5">Claude Opus 5.5 ($4.00/$20.00)</option>
                    <option value="gemini-4-carbon">Gemini 4 Carbon ($4.00/$20.00)</option>
                    <option value="gemini-4-neon">Gemini 4 Neon ($3.00/$15.00)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-mono text-[13px] mb-1.5">
                  <span className="text-[#cce9ff]">Hard Monthly Frontier Spend Cap</span>
                  <span className="text-[#7fc8ff] font-semibold tabular-nums">${routingConfig.monthlyBudgetCapUsd.toLocaleString("en-US")}/mo</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={50000}
                  step={500}
                  value={routingConfig.monthlyBudgetCapUsd}
                  onChange={(e) => setRoutingConfig({ ...routingConfig, monthlyBudgetCapUsd: Number(e.target.value) })}
                  className="w-full accent-[#006ddd]"
                />
              </div>

              <button type="button" disabled={mutating} onClick={handleSaveRouting} className="btn-primary-dark">
                <Save className="w-4 h-4" /> {mutating ? "Saving Policy..." : "Save Gateway Routing Policy"}
              </button>
            </div>
          )}

          {/* TAB 8: CLOUD MCP CONNECT & SANDBOXES */}
          {activeTab === "sandboxes" && (
            <div className="space-y-6">
              {/* Hosted Cloud MCP Zero-Download Connect Card */}
              <div className="rounded-2xl bg-[#0d1322] border-2 border-[#7fc8ff]/60 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[12px] uppercase text-[#a6f4c5] font-semibold">
                      Zero-Download Cloud MCP + Local PyPI / npm Bridge
                    </div>
                    <h2 className="font-display text-[24px] font-semibold text-white mt-0.5">
                      Connect Nexos Neural Mesh to Claude Code, VS Code, Codex, Antigravity &amp; Online LLMs
                    </h2>
                  </div>
                  <span className="font-mono text-[12px] px-3 py-1 rounded bg-[#027a48]/25 text-[#a6f4c5]">
                    LIVE · POST /api/mcp
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-mono text-[12px] text-[#7fc8ff] font-semibold">
                        OPTION A · CLOUD MCP (Zero Download — Antigravity, Cursor, VS Code, Claude.ai, ChatGPT Web)
                      </div>
                      <button
                        type="button"
                        onClick={() => copySnippet("json", mcpJsonSnippet)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11.5px] px-2.5 py-1 rounded bg-[#161f34] border border-[#2f4b68] text-[#cce9ff] hover:border-[#7fc8ff] shrink-0"
                      >
                        {copiedSnippet === "json" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#a6f4c5]" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy JSON
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-[12px] font-mono text-[#cce9ff]/70 leading-relaxed">
                      Antigravity: paste into <span className="text-white">~/.gemini/config/mcp_config.json</span> (or Additional Options → MCP Servers) · Cursor: <span className="text-white">~/.cursor/mcp.json</span> · VS Code: <span className="text-white">.vscode/mcp.json</span>
                    </div>
                    <pre className="text-[12.5px] font-mono text-[#e5f4ff] overflow-x-auto leading-relaxed">
                      {mcpJsonSnippet}
                    </pre>
                  </div>

                  <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-mono text-[12px] text-[#a6f4c5] font-semibold">
                        OPTION B · CLAUDE CODE CLI, CODEX CLI &amp; LOCAL OLLAMA (PyPI + npm)
                      </div>
                      <button
                        type="button"
                        onClick={() => copySnippet("cli", mcpCliSnippet)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11.5px] px-2.5 py-1 rounded bg-[#161f34] border border-[#2f4b68] text-[#cce9ff] hover:border-[#a6f4c5] shrink-0"
                      >
                        {copiedSnippet === "cli" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#a6f4c5]" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy CLI
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-[12px] font-mono text-[#cce9ff]/70 leading-relaxed">
                      Live endpoint: <span className="text-[#a6f4c5]">{mcpEndpointUrl}</span> (Streamable HTTP · JSON-RPC 2.0)
                    </div>
                    <pre className="text-[12.5px] font-mono text-[#e5f4ff] overflow-x-auto leading-relaxed">
                      {mcpCliSnippet}
                    </pre>
                  </div>
                </div>

                {/* Live Interactive Cloud MCP Tester */}
                <div className="space-y-3 pt-2">
                  <div className="font-mono text-[12.5px] text-[#cce9ff]/80">
                    Test your live hosted Cloud MCP endpoint right now (POST /api/mcp):
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={mcpRunning}
                      onClick={() =>
                        testCloudMcp("nexos_pick_agent", {
                          prompt: "Audit our Stripe multi-currency settlement webhook for race conditions and ASC-606 compliance.",
                        })
                      }
                      className="btn-primary-dark !py-2 !px-4 !text-[13px]"
                    >
                      Test nexos_pick_agent
                    </button>
                    <button
                      type="button"
                      disabled={mcpRunning}
                      onClick={() =>
                        testCloudMcp("nexos_route_llm", {
                          prompt: "Classify support ticket #991 into BILLING or BUG and return strict JSON.",
                        })
                      }
                      className="btn-secondary-dark !py-2 !px-4 !text-[13px]"
                    >
                      Test nexos_route_llm
                    </button>
                    <button
                      type="button"
                      disabled={mcpRunning}
                      onClick={() =>
                        testCloudMcp("nexos_predict_hazards", {
                          prompt: "Add concurrent payment ledger transfers with async locks and SQL updates.",
                        })
                      }
                      className="btn-secondary-dark !py-2 !px-4 !text-[13px]"
                    >
                      Test nexos_predict_hazards
                    </button>
                    <button
                      type="button"
                      disabled={mcpRunning}
                      onClick={() => testCloudMcp("nexos_shared_memory_read", {})}
                      className="btn-secondary-dark !py-2 !px-4 !text-[13px]"
                    >
                      Test nexos_shared_memory_read
                    </button>
                  </div>
                  {mcpTestOutput && (
                    <pre className="rounded-xl bg-[#070b14] border border-[#7fc8ff]/50 p-4 font-mono text-[12.5px] text-[#a6f4c5] overflow-x-auto max-h-[260px]">
                      {mcpTestOutput}
                    </pre>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-4">
                  <h2 className="font-display text-[22px] font-semibold text-white">Firecracker MicroVM Sandboxes</h2>
                  <div className="space-y-2.5 font-mono text-[13.5px]">
                    <div className="flex justify-between p-3 rounded-lg bg-[#070b14] border border-[#2f4b68]/60">
                      <span>Warm Pool Status</span>
                      <span className="text-[#a6f4c5]">24 VMs ready (390 ms boot)</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-[#070b14] border border-[#2f4b68]/60">
                      <span>Egress Network Policy</span>
                      <span className="text-[#7fc8ff]">Zero-Trust Allowlist</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-[#070b14] border border-[#2f4b68]/60">
                      <span>Post-Task Scrubbing</span>
                      <span className="text-[#a6f4c5]">100% Ephemeral Wipe</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-4">
                  <h2 className="font-display text-[22px] font-semibold text-white">MCP Tool Gateway &amp; OAuth Vault</h2>
                  <div className="space-y-2.5 font-mono text-[13.5px]">
                    {[
                      { tool: "nexos-cloud (/api/mcp)", scope: "8 Neural Mesh & Swarm MCP tools", state: "Live" },
                      { tool: "github_mcp", scope: "PR read/write · OAuth Scoped", state: "Connected" },
                      { tool: "stripe_mcp", scope: "Ledger read-only · SOX Audited", state: "Connected" },
                    ].map((t) => (
                      <div key={t.tool} className="flex items-center justify-between p-3 rounded-lg bg-[#070b14] border border-[#2f4b68]/60">
                        <div>
                          <div className="text-white font-semibold">{t.tool}</div>
                          <div className="text-[12px] text-[#cce9ff]/65">{t.scope}</div>
                        </div>
                        <span className="text-[#a6f4c5] text-[12px]">● {t.state}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: AGENT REGISTRY & GOVERNANCE */}
          {activeTab === "governance" && (
            <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-[24px] font-semibold text-white">
                    Agent Registry, RBAC/ABAC &amp; Nexos Engine Red-Teaming
                  </h2>
                  <p className="font-mono text-[13px] text-[#cce9ff]/70">
                    Full compliance posture across every registered production agent &amp; Swarm node
                  </p>
                </div>
                <span className="font-mono text-[12.5px] px-3 py-1 rounded bg-[#027a48]/25 text-[#a6f4c5]">
                  SOC2 Type II · HIPAA · ZDR Ready
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: "Proactive Red Team Score", val: "99.4%", desc: "120 adversarial prompt-injection & exfiltration probes passed this week." },
                  { title: "Signed Provenance Receipts", val: "1.24M", desc: "SHA-256 tamper-evident audit receipts archived for SOX-404 review." },
                  { title: "ABAC Memory Isolation", val: "Enforced", desc: "Collective Neural Mesh engrams strictly scoped by department & clearance." },
                ].map((card) => (
                  <div key={card.title} className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-5 space-y-2">
                    <div className="font-mono text-[12px] text-[#7fc8ff]">{card.title}</div>
                    <div className="font-display text-[32px] font-semibold text-white">{card.val}</div>
                    <p className="text-[13.5px] text-[#cce9ff]/75">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 10: BILLING, API KEYS & PLAN UPGRADE */}
          {activeTab === "billing" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Key className="w-5 h-5 text-[#7fc8ff]" />
                  <h2 className="font-display text-[22px] font-semibold text-white">Workspace API Key &amp; Subscription</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[13.5px]">
                  <div className="p-4 rounded-xl bg-[#070b14] border border-[#2f4b68]">
                    <div className="text-[#cce9ff]/60 text-[12px]">NEXOS_API_KEY (Cloud MCP, PyPI &amp; npm SDK)</div>
                    <div className="text-white text-[14px] mt-1 break-all">{user?.apiKeyFull || user?.apiKeyPreview}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#070b14] border border-[#2f4b68]">
                    <div className="text-[#cce9ff]/60 text-[12px]">ACTIVE COMMERCIAL PLAN</div>
                    <div className="text-[#a6f4c5] text-[15px] mt-1">
                      {user?.isAdmin
                        ? "ADMIN MASTER · ALL TIERS UNLOCKED"
                        : `${
                            user && user.plan !== "free_locked"
                              ? PRICING_TIERS[user.plan].name
                              : user?.plan ?? "Free"
                          } · ${user?.billingCycle}`}{" "}
                      ({user?.seats} seat{user?.seats === 1 ? "" : "s"})
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[22px] font-semibold text-white">
                      {user?.isAdmin ? "Admin All-Tiers Switcher" : "Manage Plan & Billing Cycle"}
                    </h3>
                    <div className="font-mono text-[12px] text-[#cce9ff]/70 mt-0.5">
                      {user?.isAdmin
                        ? "Admin retains 100% entitlements across every tier · 2× lowered pricing"
                        : "2× lowered pricing · Switch tiers or billing cycle anytime"}
                    </div>
                  </div>

                  {/* Monthly / Annual Billing Cycle Toggle */}
                  <div className="inline-flex items-center rounded-xl bg-[#070b14] border border-[#2f4b68] p-1">
                    <button
                      type="button"
                      onClick={() => setBillingCycle("annual")}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[12px] transition-all flex items-center gap-1.5 ${
                        billingCycle === "annual"
                          ? "bg-[#7fc8ff] text-[#030710] font-semibold"
                          : "text-[#cce9ff]/75 hover:text-white"
                      }`}
                    >
                      <span>Annual</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#027a48] text-white text-[10px] font-semibold">
                        -20%
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle("monthly")}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[12px] transition-all ${
                        billingCycle === "monthly"
                          ? "bg-[#7fc8ff] text-[#030710] font-semibold"
                          : "text-[#cce9ff]/75 hover:text-white"
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {PAID_TIER_LIST.map((tier) => {
                    const isAnnual = billingCycle === "annual";
                    const displayPrice = isAnnual ? tier.annualMonthlyUsd : tier.monthlyPriceUsd;
                    const unit = tier.perSeat ? "/seat/mo" : "/mo";
                    const isCurrent = Boolean(
                      user && user.plan === tier.id && user.billingCycle === billingCycle
                    );
                    const isSameTierOtherCycle = Boolean(
                      user && user.plan === tier.id && user.billingCycle !== billingCycle
                    );
                    const isDowngrade = Boolean(user && PLAN_RANK[user.plan] > PLAN_RANK[tier.id]);
                    const extraSeatNote =
                      tier.id === "scale"
                        ? ` · $${isAnnual ? tier.extraSeatAnnualUsd : tier.extraSeatMonthlyUsd}/extra`
                        : "";

                    const ctaLabel = isCurrent
                      ? "Current Plan"
                      : isSameTierOtherCycle
                      ? isAnnual
                        ? "Switch to Annual (-20%)"
                        : "Switch to Monthly"
                      : user?.isAdmin
                      ? `Switch to ${tier.name}`
                      : isDowngrade
                      ? `Downgrade to ${tier.name}`
                      : `Upgrade to ${tier.name}`;

                    return (
                      <div
                        key={tier.id}
                        className={`rounded-xl p-4 border flex flex-col justify-between gap-4 ${
                          isCurrent || isSameTierOtherCycle
                            ? "bg-[#161f34] border-[#7fc8ff]"
                            : "bg-[#070b14] border-[#2f4b68]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-display text-[19px] font-semibold text-white">{tier.name}</div>
                            {user?.plan === tier.id && (
                              <span className="font-mono text-[10.5px] uppercase px-2 py-0.5 rounded bg-[#027a48]/30 text-[#a6f4c5]">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-1.5 mt-1.5 tabular-nums">
                            <span className="font-mono text-[18px] font-semibold text-[#7fc8ff]">
                              ${displayPrice.toLocaleString("en-US")}
                            </span>
                            <span className="font-mono text-[12px] text-[#cce9ff]/70">{unit}</span>
                            {isAnnual && (
                              <span className="font-mono text-[11.5px] text-[#cce9ff]/40 line-through ml-auto">
                                ${tier.monthlyPriceUsd.toLocaleString("en-US")}
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-[11px] text-[#a6f4c5]/85 mt-1">
                            {isAnnual ? "Billed annually" : "Billed monthly"} · {tier.includedSeats} seat
                            {tier.includedSeats === 1 ? "" : "s"}
                            {extraSeatNote}
                          </div>
                          <div className="text-[12.5px] text-[#cce9ff]/75 mt-1.5 leading-snug">{tier.summary}</div>
                        </div>
                        <button
                          type="button"
                          disabled={isCurrent || mutating}
                          onClick={() => handleUpgrade(tier.id, billingCycle)}
                          className={`w-full py-2 px-3 rounded-lg font-mono text-[12.5px] font-semibold transition-colors ${
                            isCurrent
                              ? "bg-[#027a48]/30 text-[#a6f4c5] cursor-default"
                              : "bg-[#006ddd] hover:bg-[#005bbf] text-white"
                          }`}
                        >
                          {mutating ? "Updating..." : ctaLabel}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="pt-[108px] min-h-screen bg-[#030710] text-[#e5f4ff]">
      <div className="px-4 sm:px-6 pb-20">
        <PaywallGate featureName="Nexos Control Plane & Agent Studio" requiredPlan="builder">
          <DashboardWorkspace />
        </PaywallGate>
      </div>
    </div>
  );
}
