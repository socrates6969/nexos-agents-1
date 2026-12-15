"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  Cpu,
  Crown,
  Download,
  GraduationCap,
  Layers,
  Link2,
  MessageSquare,
  Network,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingDown,
  Users,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useDashboard, type DashboardAgent } from "@/components/dashboard/DashboardContext";
import {
  buildAgentCommandSlug,
  buildAgentPromptName,
  LLM_PROVIDER_CATALOG,
  type LlmProviderId,
  type SwarmRunRecord,
  type SwarmWorkerState,
} from "@/lib/platform-types";

const QUICK_STEERING_CHIPS = [
  "Pause before writing to prod",
  "Use cheapest routed model for remaining tasks",
  "Summarize what each worker completed",
  "Verify security invariants",
];

function formatUsd(amount: number, digits = 2): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function formatCompactSpend(amount: number): string {
  if (amount > 0 && amount < 0.01) {
    return formatUsd(amount, 4);
  }
  return formatUsd(amount, 2);
}

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

function formatPercent(n: number, maxFractionDigits = 1): string {
  return `${n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  })}%`;
}

function formatShortTime(iso?: string): string {
  if (!iso) return "just now";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "just now";
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getArchitectureMeta(arch: DashboardAgent["architecture"]) {
  switch (arch) {
    case "hive-mind":
      return {
        label: "Hive-Mind",
        icon: Crown,
        bg: "var(--dash-purple-bg)",
        color: "var(--dash-purple)",
      };
    case "swarm":
      return {
        label: "CRDT Swarm",
        icon: Network,
        bg: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
      };
    case "deep-agent":
      return {
        label: "Deep Agent",
        icon: Bot,
        bg: "var(--dash-green-bg)",
        color: "var(--dash-green)",
      };
    default:
      return {
        label: "Nexos Graph",
        icon: Layers,
        bg: "var(--dash-surface-2)",
        color: "var(--dash-text-muted)",
      };
  }
}

function getRunStatusMeta(status: SwarmRunRecord["status"]) {
  switch (status) {
    case "running":
      return {
        label: "Running",
        bg: "var(--dash-green-bg)",
        color: "var(--dash-green)",
        pulse: true,
      };
    case "paused":
      return {
        label: "Paused",
        bg: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
        pulse: false,
      };
    case "completed":
      return {
        label: "Completed",
        bg: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
        pulse: false,
      };
    case "awaiting_approval":
    default:
      return {
        label: "Awaiting Approval",
        bg: "var(--dash-red-bg)",
        color: "var(--dash-red)",
        pulse: true,
      };
  }
}

function getWorkerStatusMeta(status: SwarmWorkerState["status"]) {
  switch (status) {
    case "working":
      return {
        label: "Working",
        bg: "var(--dash-green-bg)",
        color: "var(--dash-green)",
        pulse: true,
      };
    case "completed":
      return {
        label: "Completed",
        bg: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
        pulse: false,
      };
    case "paused":
      return {
        label: "Paused",
        bg: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
        pulse: false,
      };
    case "blocked":
      return {
        label: "Blocked",
        bg: "var(--dash-red-bg)",
        color: "var(--dash-red)",
        pulse: false,
      };
    case "waiting":
    default:
      return {
        label: "Waiting",
        bg: "var(--dash-surface)",
        color: "var(--dash-text-muted)",
        pulse: false,
      };
  }
}

function getProviderShortLabel(provider: LlmProviderId | "nexos-mesh" | undefined): string {
  if (!provider || provider === "nexos-mesh") return "Neural Mesh";
  const found = LLM_PROVIDER_CATALOG.find((p) => p.id === provider);
  if (!found) return provider;
  return found.id === "ollama" ? "Ollama" : found.shortName;
}

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const {
    data,
    loading,
    syncing,
    lastSyncedAt,
    error,
    refresh,
    postAction,
    showToast,
    startTour,
    pendingApprovalsCount,
    runningSwarmsCount,
  } = useDashboard();

  // Live Swarm Console state
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [launcherOpen, setLauncherOpen] = useState<boolean>(false);
  const [launchAgentId, setLaunchAgentId] = useState<string>("");
  const [launchProvider, setLaunchProvider] = useState<string>("");
  const [launchObjective, setLaunchObjective] = useState<string>("");
  const [launchingRun, setLaunchingRun] = useState<boolean>(false);
  const [launchingAgentId, setLaunchingAgentId] = useState<string | null>(null);

  // Selected Run Control & Real-Time Steering state
  const [controlBusy, setControlBusy] = useState<string | null>(null);
  const [steerInput, setSteerInput] = useState<string>("");
  const [steerProvider, setSteerProvider] = useState<string>("");
  const [steeringBusy, setSteeringBusy] = useState<boolean>(false);

  // Agent Fleet state
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [copiedAgentId, setCopiedAgentId] = useState<string | null>(null);

  const connectedProvidersMap = useMemo(() => {
    const map = new Map<LlmProviderId, (typeof data.llmProviders)[number]>();
    for (const p of data.llmProviders) {
      map.set(p.id, p);
    }
    return map;
  }, [data.llmProviders]);

  const enabledLlmProviders = useMemo(
    () => data.llmProviders.filter((p) => p.enabled),
    [data.llmProviders]
  );

  const selectedRun = useMemo<SwarmRunRecord | null>(() => {
    if (data.swarmRuns.length === 0) return null;
    if (selectedRunId) {
      const match = data.swarmRuns.find((r) => r.id === selectedRunId);
      if (match) return match;
    }
    return data.swarmRuns.find((r) => r.status === "running") || data.swarmRuns[0] || null;
  }, [data.swarmRuns, selectedRunId]);

  const metrics = useMemo(() => {
    const totalAgents = data.agents.length;
    const monthlySpend = data.agents.reduce((sum, a) => sum + (Number(a.monthlyCostUsd) || 0), 0);
    const monthlySaved = data.agents.reduce((sum, a) => sum + (Number(a.monthlySavedUsd) || 0), 0);
    const flagshipBaseline = monthlySpend + monthlySaved;
    const savingsReductionPct =
      flagshipBaseline > 0 ? (monthlySaved / flagshipBaseline) * 100 : 0;

    const activeRuns = data.swarmRuns.filter((r) => r.status === "running");
    const runsForCost = activeRuns.length > 0 ? activeRuns : data.swarmRuns;
    const liveRunsCost = runsForCost.reduce((sum, r) => sum + (Number(r.totalCostUsd) || 0), 0);
    const liveRunsSaved = runsForCost.reduce((sum, r) => sum + (Number(r.totalSavedUsd) || 0), 0);

    const avgCachePct =
      totalAgents > 0
        ? data.agents.reduce((sum, a) => sum + (Number(a.cacheHitPct) || 0), 0) / totalAgents
        : 0;
    const totalPrograms = data.neuralMeshStats?.totalPrograms || 1541;
    const linkedProvidersCount = data.llmProviders.filter((p) => p.enabled).length;
    const verifiedProvidersCount = data.llmProviders.filter((p) => p.enabled && p.verified).length;

    return {
      totalAgents,
      monthlySpend,
      monthlySaved,
      savingsReductionPct,
      liveRunsCost,
      liveRunsSaved,
      hasActiveRuns: activeRuns.length > 0,
      avgCachePct,
      totalPrograms,
      linkedProvidersCount,
      verifiedProvidersCount,
    };
  }, [data.agents, data.swarmRuns, data.llmProviders, data.neuralMeshStats]);

  const firstPendingApproval = useMemo(
    () => data.approvals.find((a) => a.status === "pending") || null,
    [data.approvals]
  );

  const openLauncher = () => {
    if (!launcherOpen && !launchAgentId && data.agents.length > 0) {
      setLaunchAgentId(data.agents[0].id);
      if (!launchObjective.trim() && data.agents[0].useCase) {
        setLaunchObjective(data.agents[0].useCase);
      }
    }
    setLauncherOpen((prev) => !prev);
  };

  const handleLaunchAgentChange = (nextAgentId: string) => {
    const prevAgent = data.agents.find((a) => a.id === launchAgentId);
    const nextAgent = data.agents.find((a) => a.id === nextAgentId);
    setLaunchAgentId(nextAgentId);
    if (
      nextAgent?.useCase &&
      (!launchObjective.trim() || launchObjective.trim() === (prevAgent?.useCase || "").trim())
    ) {
      setLaunchObjective(nextAgent.useCase);
    }
  };

  const handleLaunchLiveRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (launchingRun) return;
    const pickedAgent =
      data.agents.find((a) => a.id === launchAgentId) || data.agents[0] || null;
    const objective =
      launchObjective.trim() ||
      pickedAgent?.useCase ||
      "Coordinate specialist workers and verify repository invariants";

    setLaunchingRun(true);
    const res = await postAction<{ swarmRun?: SwarmRunRecord }>("start_swarm_run", {
      agentId: pickedAgent?.id,
      objective,
      preferredProvider: launchProvider || undefined,
      originEditor: "Nexos Dashboard",
    });
    if (res.ok) {
      const createdId = res.data?.swarmRun?.id;
      if (createdId) setSelectedRunId(createdId);
      setLauncherOpen(false);
      setLaunchObjective("");
      showToast(
        `Launched live swarm "${res.data?.swarmRun?.agentName || pickedAgent?.name || "Neural Mesh Swarm"}".`
      );
    }
    setLaunchingRun(false);
  };

  const handleRunAgentLiveNow = async (ag: DashboardAgent) => {
    if (launchingAgentId) return;
    setLaunchingAgentId(ag.id);
    const res = await postAction<{ swarmRun?: SwarmRunRecord }>("start_swarm_run", {
      agentId: ag.id,
      objective: ag.useCase || `Execute ${ag.name} mission`,
      originEditor: "Nexos Dashboard",
    });
    if (res.ok) {
      const createdId = res.data?.swarmRun?.id;
      if (createdId) setSelectedRunId(createdId);
      showToast(`${ag.name} is now running live in the Swarm Monitor.`);
      const el = document.getElementById("live-swarm-console");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    setLaunchingAgentId(null);
  };

  const handleControlSwarmRun = async (
    runId: string,
    command: "pause" | "resume" | "complete"
  ) => {
    if (controlBusy) return;
    setControlBusy(command);
    const res = await postAction("control_swarm_run", { runId, command });
    if (res.ok) {
      const verb =
        command === "resume" ? "resumed" : command === "complete" ? "marked completed" : "paused";
      showToast(`Live swarm ${verb} & synced to connected editor.`);
    }
    setControlBusy(null);
  };

  const handleSteerSwarm = async (messageOverride?: string) => {
    if (!selectedRun || steeringBusy) return;
    const text = (messageOverride ?? steerInput).trim();
    if (!text) return;
    setSteeringBusy(true);
    const res = await postAction<{ usedLiveLlm?: boolean }>("steer_swarm_run", {
      runId: selectedRun.id,
      message: text,
      preferredProvider: steerProvider || undefined,
    });
    if (res.ok) {
      if (!messageOverride) setSteerInput("");
      showToast(
        res.data?.usedLiveLlm
          ? "Live BYOK steering response recorded & synced via MCP."
          : "Real-time steering instruction queued & synced via MCP."
      );
    }
    setSteeringBusy(false);
  };

  const handleSteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSteerSwarm();
  };

  const handleToggleAgent = async (ag: DashboardAgent) => {
    setTogglingId(ag.id);
    const nextStatus = ag.status === "running" ? "paused" : "running";
    const res = await postAction("toggle_agent", { id: ag.id });
    if (res.ok) {
      showToast(`${ag.name} is now ${nextStatus}.`);
    }
    setTogglingId(null);
  };

  const handleCopyAgentCommand = async (ag: DashboardAgent) => {
    const slug = buildAgentCommandSlug(ag.name);
    const promptName = buildAgentPromptName(ag.name);
    const snippet = `/nexos:${slug}\n# MCP Prompt: ${promptName} | Tool: nexos_invoke_agent(agentId="${ag.id}")`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedAgentId(ag.id);
      showToast(`Copied /nexos:${slug} & MCP prompt for ${ag.name}.`);
      setTimeout(() => {
        setCopiedAgentId((curr) => (curr === ag.id ? null : curr));
      }, 2200);
    } catch {
      showToast("Unable to access clipboard — copy directly from the command strip.", "err");
    }
  };

  const pillarCards = [
    {
      step: "01",
      tag: "Create",
      href: "/dashboard/studio",
      title: "Create Agents & Swarms",
      description:
        "Design custom Deep Agents, CRDT Swarms, and Quadratic Hive-Minds with specialist roles and consensus.",
      cta: "Open Build Studio",
      icon: Wand2,
      accentBg: "var(--dash-accent-bg)",
      accentColor: "var(--dash-accent)",
    },
    {
      step: "02",
      tag: "Communicate",
      href: "/dashboard/approvals",
      title: "Communicate & Approve",
      description:
        "Chat directly with live agents and swarms over Cloud MCP, inspect traces, and approve critical gates.",
      cta: "Open Live Chat & Approvals",
      icon: MessageSquare,
      accentBg: "var(--dash-amber-bg)",
      accentColor: "var(--dash-amber)",
    },
    {
      step: "03",
      tag: "Download & Train",
      href: "/dashboard/studio/train",
      title: "Train Harness & Export ZIPs",
      description:
        "Train agent harnesses on repos, domain packs, and live APIs — then download ready-to-run ZIP codebases.",
      cta: "Train & Download ZIPs",
      icon: GraduationCap,
      accentBg: "var(--dash-purple-bg)",
      accentColor: "var(--dash-purple)",
    },
    {
      step: "04",
      tag: "Neural Mesh",
      href: "/dashboard/neural-mesh",
      title: "Neural Mesh Engine",
      description: `Recall verified Cognitive Engrams in 3.1 µs for $0, predict hazards, and run ${metrics.totalPrograms.toLocaleString("en-US")} Mesh programs.`,
      cta: "Explore Neural Mesh",
      icon: Cpu,
      accentBg: "var(--dash-green-bg)",
      accentColor: "var(--dash-green)",
    },
  ];

  const selectedRunTotalTokens = selectedRun
    ? (selectedRun.totalPromptTokens || 0) + (selectedRun.totalCompletionTokens || 0)
    : 0;
  const selectedRunSavingsPct =
    selectedRun && selectedRun.baselineFlagshipCostUsd > 0
      ? (selectedRun.totalSavedUsd / selectedRun.baselineFlagshipCostUsd) * 100
      : 0;

  return (
    <div className="space-y-6">
      {/* 1. Clean Header & Connected BYOK LLM APIs Status Ribbon */}
      <section className="dash-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  color: "var(--dash-green)",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: "var(--dash-green)" }}
                />
                Live 4s Sync · {lastSyncedAt || "Connecting..."}
              </span>
              {user?.orgName && (
                <span
                  className="inline-flex items-center px-2.5 py-1 rounded-full font-mono text-[11px] border"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border)",
                    color: "var(--dash-text-muted)",
                  }}
                >
                  {user.orgName}
                </span>
              )}
            </div>

            <h1 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-tight leading-tight">
              Live Swarm Control &amp; Agent Workspace
            </h1>

            <p className="text-[14px] sm:text-[14.5px] dash-text-muted max-w-2xl leading-relaxed">
              Launch and steer editor-connected swarms in real time over MCP, link your Gemini,
              Claude, or OpenAI / Codex API keys, export ready-to-run agent ZIPs, and save up to
              95% with Neural Mesh.
            </p>
          </div>

          {/* 3 Crisp CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/dashboard/studio" className="dash-btn-primary">
              <Plus className="w-4 h-4" />
              <span>Create Agent / Swarm</span>
            </Link>
            <Link href="/dashboard/setup#llm-providers" className="dash-btn-secondary">
              <Link2 className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
              <span>Connect LLM APIs &amp; Setup</span>
            </Link>
            <button
              type="button"
              onClick={() => startTour(0)}
              className="dash-btn-secondary"
            >
              <Compass className="w-4 h-4" style={{ color: "var(--dash-green)" }} />
              <span>Guided Tour</span>
            </button>
          </div>
        </div>

        {/* Connected BYOK LLM Providers Strip */}
        <div
          className="rounded-xl border px-4 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3"
          style={{
            backgroundColor: "var(--dash-surface-2)",
            borderColor: "var(--dash-border)",
          }}
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold dash-text-subtle mr-1">
              BYOK LLM APIs:
            </span>
            {LLM_PROVIDER_CATALOG.map((spec) => {
              const conn = connectedProvidersMap.get(spec.id);
              const isConnected = Boolean(conn && conn.enabled);
              const isPaused = Boolean(conn && !conn.enabled);
              const label = spec.id === "ollama" ? "Ollama" : spec.shortName;

              if (isConnected && conn) {
                return (
                  <Link
                    key={spec.id}
                    href="/dashboard/setup#llm-providers"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: "var(--dash-green-bg)",
                      borderColor: "var(--dash-green)",
                      color: "var(--dash-green)",
                    }}
                    title={`${spec.name} · ${conn.defaultModel} · ${
                      conn.verified ? "Verified" : "Connected"
                    }`}
                  >
                    {conn.verified ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: "var(--dash-green)" }}
                      />
                    )}
                    <span className="font-semibold">{label}</span>
                    <span className="opacity-85 hidden sm:inline">· {conn.defaultModel}</span>
                    <span className="font-semibold">
                      · {formatCompactSpend(conn.monthlySpendUsd || 0)}
                    </span>
                  </Link>
                );
              }

              if (isPaused && conn) {
                return (
                  <Link
                    key={spec.id}
                    href="/dashboard/setup#llm-providers"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: "var(--dash-amber-bg)",
                      borderColor: "var(--dash-amber)",
                      color: "var(--dash-amber)",
                    }}
                    title={`${spec.name} is paused`}
                  >
                    <Pause className="w-3 h-3 shrink-0" />
                    <span className="font-semibold">{label}</span>
                    <span className="opacity-80">Paused</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={spec.id}
                  href="/dashboard/setup#llm-providers"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-colors"
                  style={{
                    backgroundColor: "var(--dash-surface)",
                    borderColor: "var(--dash-border)",
                    color: "var(--dash-text-muted)",
                  }}
                  title={`Connect your ${spec.name} key`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: "var(--dash-text-subtle)" }}
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>

          <Link
            href="/dashboard/setup#llm-providers"
            className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold shrink-0 hover:underline self-start xl:self-center"
            style={{ color: "var(--dash-accent)" }}
          >
            <span>Link Gemini / Claude / Codex API →</span>
          </Link>
        </div>
      </section>

      {/* Sync Error Banner */}
      {error && (
        <div
          className="rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--dash-red-bg)",
            borderColor: "var(--dash-red)",
            color: "var(--dash-red)",
          }}
        >
          <div className="flex items-center gap-2.5 text-[13.5px] font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refresh(false)}
            className="dash-btn-secondary py-1.5 px-3 text-[12px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            <span>Retry Sync</span>
          </button>
        </div>
      )}

      {/* Pending Human Approvals Banner */}
      {pendingApprovalsCount > 0 && (
        <Link
          href="/dashboard/approvals"
          className="block rounded-2xl border px-5 py-4 transition-opacity hover:opacity-95"
          style={{
            backgroundColor: "var(--dash-amber-bg)",
            borderColor: "var(--dash-amber)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  color: "var(--dash-amber)",
                }}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div
                  className="font-semibold text-[15px]"
                  style={{ color: "var(--dash-amber)" }}
                >
                  {pendingApprovalsCount.toLocaleString("en-US")} agent{" "}
                  {pendingApprovalsCount === 1 ? "action" : "actions"} waiting for your approval
                </div>
                <p className="text-[13px] dash-text-muted mt-0.5">
                  {firstPendingApproval
                    ? `Latest: "${firstPendingApproval.title}" requested by ${firstPendingApproval.agentName}`
                    : "Review high-risk actions and push your decision straight back over MCP."}
                </p>
              </div>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-[12px] font-semibold shrink-0 self-start sm:self-center"
              style={{
                backgroundColor: "var(--dash-surface)",
                color: "var(--dash-amber)",
              }}
            >
              <span>Review &amp; Approve</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>
      )}

      {/* 2. Four Straightforward KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Live Running Swarms */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">Live Running Swarms</span>
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "var(--dash-green-bg)",
                color: "var(--dash-green)",
              }}
            >
              <Radio className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="font-display text-[28px] font-semibold tracking-tight leading-none">
              {runningSwarmsCount.toLocaleString("en-US")}{" "}
              <span className="text-[16px] font-normal dash-text-subtle">
                running / {data.swarmRuns.length.toLocaleString("en-US")} total
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[11.5px] dash-text-muted">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  runningSwarmsCount > 0 ? "animate-pulse" : ""
                }`}
                style={{
                  backgroundColor:
                    runningSwarmsCount > 0 ? "var(--dash-green)" : "var(--dash-text-subtle)",
                }}
              />
              <span>Streaming from connected editors</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Live Spend & Run Cost */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">
              Live Spend &amp; Run Cost
            </span>
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "var(--dash-amber-bg)",
                color: "var(--dash-amber)",
              }}
            >
              <Activity className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="font-display text-[28px] font-semibold tracking-tight leading-none">
              {formatUsd(metrics.monthlySpend, 2)}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] dash-text-muted">
              <span
                className="inline-flex items-center px-2 py-0.5 rounded-md font-semibold"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  color: "var(--dash-text)",
                }}
              >
                {metrics.hasActiveRuns ? "Active runs:" : "Recent runs:"}{" "}
                {formatUsd(metrics.liveRunsCost, 4)}
              </span>
              <span className="dash-text-subtle">monthly total</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Saved by Neural Mesh */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">Saved by Neural Mesh</span>
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "var(--dash-green-bg)",
                color: "var(--dash-green)",
              }}
            >
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div
              className="font-display text-[28px] font-semibold tracking-tight leading-none"
              style={{ color: "var(--dash-green)" }}
            >
              {formatUsd(metrics.monthlySaved, 2)}
            </div>
            <div className="mt-2.5 font-mono text-[11.5px] dash-text-muted">
              <strong style={{ color: "var(--dash-green)" }}>
                {formatPercent(metrics.savingsReductionPct, 1)} reduction
              </strong>{" "}
              vs flagship-only
            </div>
          </div>
        </div>

        {/* KPI 4: Connected LLM APIs & Reflex Cache */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">
              Connected LLM APIs &amp; Reflex Cache
            </span>
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "var(--dash-purple-bg)",
                color: "var(--dash-purple)",
              }}
            >
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="font-display text-[26px] sm:text-[28px] font-semibold tracking-tight leading-none">
              {metrics.linkedProvidersCount.toLocaleString("en-US")}{" "}
              <span className="text-[15px] font-normal dash-text-subtle">
                linked {metrics.linkedProvidersCount === 1 ? "provider" : "providers"}
              </span>
            </div>
            <div className="mt-2.5 font-mono text-[11.5px] dash-text-muted">
              <strong style={{ color: "var(--dash-purple)" }}>
                {formatPercent(metrics.avgCachePct, 1)}
              </strong>{" "}
              Reflex Hit Rate · {metrics.totalPrograms.toLocaleString("en-US")} Mesh programs
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRIMARY HERO SECTION — Real-Time Editor-Connected Swarm Monitor & Live Communication */}
      <section id="live-swarm-console" className="dash-card p-5 sm:p-6 space-y-5">
        {/* Hero Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full animate-pulse shrink-0"
                style={{ backgroundColor: "var(--dash-green)" }}
              />
              <h2 className="font-display text-[19px] sm:text-[21px] font-semibold tracking-tight">
                Real-Time Active Swarms &amp; Agents (Connected via MCP)
              </h2>
            </div>
            <p className="text-[13.5px] dash-text-muted">
              Inspect every running worker, live token burn, Neural Mesh savings, and send
              bidirectional steering instructions straight back to your connected IDE.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => refresh(false)}
              disabled={syncing}
              className="dash-btn-secondary py-2 px-3 text-[12px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span>Sync Now</span>
            </button>
            <button
              type="button"
              onClick={openLauncher}
              className="dash-btn-primary py-2 px-3.5 text-[12.5px]"
            >
              {launcherOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{launcherOpen ? "Close Launcher" : "+ Launch Live Run"}</span>
            </button>
          </div>
        </div>

        {/* Toggleable Mini-Launcher */}
        {launcherOpen && (
          <form
            onSubmit={handleLaunchLiveRun}
            className="dash-card-muted p-4 sm:p-5 space-y-4 border"
            style={{ borderColor: "var(--dash-border-strong)" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Rocket className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                <span className="font-semibold text-[14.5px]">
                  Launch a New Live Swarm Run
                </span>
              </div>
              <span className="font-mono text-[11px] dash-text-subtle">
                Streams live worker telemetry &amp; accepts MCP steering immediately
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div className="md:col-span-4 space-y-1.5">
                <label
                  htmlFor="launch-agent-select"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                >
                  Workspace Agent / Swarm
                </label>
                <select
                  id="launch-agent-select"
                  value={launchAgentId}
                  onChange={(e) => handleLaunchAgentChange(e.target.value)}
                  className="dash-input font-mono text-[12.5px] cursor-pointer"
                >
                  {data.agents.length === 0 ? (
                    <option value="">Neural Mesh Live Swarm (Default)</option>
                  ) : (
                    data.agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name} ({ag.architecture})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="md:col-span-3 space-y-1.5">
                <label
                  htmlFor="launch-provider-select"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                >
                  LLM Provider (Optional)
                </label>
                <select
                  id="launch-provider-select"
                  value={launchProvider}
                  onChange={(e) => setLaunchProvider(e.target.value)}
                  className="dash-input font-mono text-[12.5px] cursor-pointer"
                >
                  <option value="">Auto Neural Mesh Cascade</option>
                  {enabledLlmProviders.map((p) => (
                    <option key={p.id} value={p.id}>
                      {getProviderShortLabel(p.id)} · {p.defaultModel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-5 space-y-1.5">
                <label
                  htmlFor="launch-objective-input"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                >
                  Mission Objective
                </label>
                <input
                  id="launch-objective-input"
                  type="text"
                  value={launchObjective}
                  onChange={(e) => setLaunchObjective(e.target.value)}
                  placeholder="e.g. Audit checkout idempotency and generate regression tests..."
                  className="dash-input"
                  disabled={launchingRun}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-[12px] dash-text-muted">
                {enabledLlmProviders.length > 0 ? (
                  <span>
                    {enabledLlmProviders.length.toLocaleString("en-US")} connected BYOK{" "}
                    {enabledLlmProviders.length === 1 ? "provider" : "providers"} ready for live
                    execution.
                  </span>
                ) : (
                  <span>
                    No BYOK key linked yet — runs on Neural Mesh router, or{" "}
                    <Link
                      href="/dashboard/setup#llm-providers"
                      className="underline font-medium"
                      style={{ color: "var(--dash-accent)" }}
                    >
                      link Gemini / Claude / Codex
                    </Link>
                    .
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLauncherOpen(false)}
                  className="dash-btn-secondary py-2 px-3 text-[12px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={launchingRun}
                  className="dash-btn-primary py-2 px-4 text-[12.5px]"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{launchingRun ? "Launching..." : "Launch Live Run"}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Two-Pane Live Swarm Console */}
        {loading && data.swarmRuns.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 space-y-3">
              {[0, 1].map((idx) => (
                <div key={idx} className="dash-card-muted h-32 animate-pulse" />
              ))}
            </div>
            <div className="lg:col-span-8 dash-card-muted h-96 animate-pulse" />
          </div>
        ) : data.swarmRuns.length === 0 || !selectedRun ? (
          <div className="dash-card-muted p-8 text-center space-y-4">
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              <Radio className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-[17px] font-semibold">No live swarm runs yet</h3>
              <p className="text-[13.5px] dash-text-muted leading-relaxed">
                Launch a live swarm run directly from this control room or invoke any agent from
                Antigravity, Cursor, or Claude Code over Cloud MCP.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button type="button" onClick={openLauncher} className="dash-btn-primary">
                <Plus className="w-4 h-4" />
                <span>Launch First Live Swarm</span>
              </button>
              <Link href="/dashboard/setup" className="dash-btn-secondary">
                <Link2 className="w-4 h-4" />
                <span>Connect Editor via MCP</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT (4 cols): Active & Recent Swarm Runs List */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="font-mono text-[11px] uppercase tracking-wider font-semibold dash-text-subtle">
                  Active &amp; Recent Runs ({data.swarmRuns.length.toLocaleString("en-US")})
                </span>
                <span className="font-mono text-[11px] dash-text-subtle">Click to inspect</span>
              </div>

              <div className="space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
                {data.swarmRuns.map((run) => {
                  const isSelected = run.id === selectedRun.id;
                  const statusMeta = getRunStatusMeta(run.status);
                  const totalTokens =
                    (run.totalPromptTokens || 0) + (run.totalCompletionTokens || 0);

                  return (
                    <button
                      key={run.id}
                      type="button"
                      onClick={() => setSelectedRunId(run.id)}
                      className="w-full text-left rounded-xl border p-4 space-y-3 transition-all"
                      style={{
                        backgroundColor: isSelected
                          ? "var(--dash-accent-bg)"
                          : "var(--dash-surface-2)",
                        borderColor: isSelected
                          ? "var(--dash-border-strong)"
                          : "var(--dash-border)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10.5px] font-semibold"
                          style={{
                            backgroundColor: statusMeta.bg,
                            color: statusMeta.color,
                          }}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              statusMeta.pulse ? "animate-pulse" : ""
                            }`}
                            style={{ backgroundColor: statusMeta.color }}
                          />
                          {statusMeta.label}
                        </span>

                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10.5px] border truncate max-w-[165px]"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: "var(--dash-border)",
                            color: "var(--dash-text-muted)",
                          }}
                          title={run.originEditor}
                        >
                          <Terminal className="w-3 h-3 shrink-0" />
                          <span className="truncate">{run.originEditor}</span>
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="font-semibold text-[14.5px] leading-snug line-clamp-1">
                          {run.agentName}
                        </div>
                        <p className="text-[12.5px] dash-text-muted line-clamp-2 leading-relaxed">
                          {run.objective}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] dash-text-subtle">
                        <span
                          className="px-2 py-0.5 rounded border"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: "var(--dash-border)",
                            color: "var(--dash-text-muted)",
                          }}
                        >
                          {run.topology}
                        </span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5">
                          <Users className="w-3 h-3" />
                          {run.workers.length.toLocaleString("en-US")}{" "}
                          {run.workers.length === 1 ? "worker" : "workers"}
                        </span>
                      </div>

                      <div
                        className="grid grid-cols-3 gap-2 pt-2.5 border-t font-mono text-[11px]"
                        style={{ borderColor: "var(--dash-border)" }}
                      >
                        <div>
                          <div className="text-[10px] uppercase dash-text-subtle">Live Cost</div>
                          <div className="font-semibold mt-0.5">
                            {formatUsd(run.totalCostUsd || 0, 4)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase dash-text-subtle">Saved</div>
                          <div
                            className="font-semibold mt-0.5"
                            style={{ color: "var(--dash-green)" }}
                          >
                            {formatUsd(run.totalSavedUsd || 0, 4)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase dash-text-subtle">Tokens</div>
                          <div className="font-semibold mt-0.5">
                            {formatNumber(totalTokens)}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT (8 cols): Selected Live Swarm Detail, Worker Grid, Steering & Step Timeline */}
            <div
              className="lg:col-span-8 rounded-2xl border p-4 sm:p-5 space-y-5"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
              }}
            >
              {/* Top Run Bar */}
              <div
                className="rounded-xl border p-4 space-y-4"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-[17.5px] font-semibold tracking-tight">
                        {selectedRun.agentName}
                      </h3>
                      {(() => {
                        const st = getRunStatusMeta(selectedRun.status);
                        return (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                            style={{ backgroundColor: st.bg, color: st.color }}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                st.pulse ? "animate-pulse" : ""
                              }`}
                              style={{ backgroundColor: st.color }}
                            />
                            {st.label}
                          </span>
                        );
                      })()}
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] border"
                        style={{
                          backgroundColor: "var(--dash-surface-2)",
                          borderColor: "var(--dash-border)",
                          color: "var(--dash-text-muted)",
                        }}
                      >
                        <Terminal className="w-3 h-3" />
                        {selectedRun.originEditor}
                      </span>
                    </div>

                    <p className="text-[13.5px] dash-text-muted leading-relaxed">
                      {selectedRun.objective}
                    </p>
                  </div>

                  {/* Pause / Resume / Complete Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {selectedRun.status === "running" ||
                    selectedRun.status === "awaiting_approval" ? (
                      <button
                        type="button"
                        disabled={Boolean(controlBusy)}
                        onClick={() => handleControlSwarmRun(selectedRun.id, "pause")}
                        className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                      >
                        <Pause className="w-3.5 h-3.5" style={{ color: "var(--dash-amber)" }} />
                        <span>{controlBusy === "pause" ? "Pausing..." : "Pause"}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(controlBusy)}
                        onClick={() => handleControlSwarmRun(selectedRun.id, "resume")}
                        className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                      >
                        <Play className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                        <span>{controlBusy === "resume" ? "Resuming..." : "Resume"}</span>
                      </button>
                    )}

                    {selectedRun.status !== "completed" && (
                      <button
                        type="button"
                        disabled={Boolean(controlBusy)}
                        onClick={() => handleControlSwarmRun(selectedRun.id, "complete")}
                        className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                      >
                        <CheckCircle2
                          className="w-3.5 h-3.5"
                          style={{ color: "var(--dash-accent)" }}
                        />
                        <span>{controlBusy === "complete" ? "Finishing..." : "Complete"}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Cost vs Flagship, Savings %, and Token Totals */}
                <div
                  className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t"
                  style={{ borderColor: "var(--dash-border)" }}
                >
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                      Live Run Cost
                    </div>
                    <div className="font-mono text-[16px] font-semibold mt-0.5">
                      {formatUsd(selectedRun.totalCostUsd || 0, 4)}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                      vs Flagship Baseline
                    </div>
                    <div className="font-mono text-[16px] font-semibold mt-0.5 dash-text-muted">
                      {formatUsd(selectedRun.baselineFlagshipCostUsd || 0, 4)}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                      Saved by Mesh
                    </div>
                    <div
                      className="font-mono text-[16px] font-semibold mt-0.5 flex flex-wrap items-baseline gap-1.5"
                      style={{ color: "var(--dash-green)" }}
                    >
                      <span>{formatUsd(selectedRun.totalSavedUsd || 0, 4)}</span>
                      <span className="text-[11.5px] font-medium">
                        (-{formatPercent(selectedRunSavingsPct, 1)})
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                      Total Tokens
                    </div>
                    <div className="font-mono text-[16px] font-semibold mt-0.5">
                      {formatNumber(selectedRunTotalTokens)}
                    </div>
                    <div className="font-mono text-[10.5px] dash-text-subtle">
                      {formatNumber(selectedRun.totalPromptTokens || 0)} in +{" "}
                      {formatNumber(selectedRun.totalCompletionTokens || 0)} out
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Worker Activity Grid */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <h4 className="font-semibold text-[14.5px]">
                      Live Worker Activity ({selectedRun.workers.length.toLocaleString("en-US")}{" "}
                      {selectedRun.workers.length === 1 ? "Worker" : "Workers"})
                    </h4>
                  </div>
                  <span className="font-mono text-[11px] dash-text-subtle">
                    {selectedRun.architecture} · {selectedRun.topology}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedRun.workers.map((worker) => {
                    const wStatus = getWorkerStatusMeta(worker.status);
                    const workerTokens =
                      (worker.promptTokens || 0) + (worker.completionTokens || 0);
                    return (
                      <div
                        key={worker.id}
                        className="rounded-xl border p-3.5 space-y-2.5 flex flex-col justify-between"
                        style={{
                          backgroundColor: "var(--dash-surface)",
                          borderColor: "var(--dash-border)",
                        }}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-semibold text-[13.5px] truncate">
                                {worker.name}
                              </div>
                              <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                                {worker.role}
                              </div>
                            </div>
                            <span
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold shrink-0"
                              style={{
                                backgroundColor: wStatus.bg,
                                color: wStatus.color,
                              }}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  wStatus.pulse ? "animate-pulse" : ""
                                }`}
                                style={{ backgroundColor: wStatus.color }}
                              />
                              {wStatus.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10.5px] font-medium"
                              style={{
                                backgroundColor:
                                  worker.provider === "nexos-mesh"
                                    ? "var(--dash-green-bg)"
                                    : "var(--dash-accent-bg)",
                                color:
                                  worker.provider === "nexos-mesh"
                                    ? "var(--dash-green)"
                                    : "var(--dash-accent)",
                              }}
                            >
                              <span>{getProviderShortLabel(worker.provider)}</span>
                              <span className="opacity-75">·</span>
                              <span className="truncate max-w-[160px]">{worker.model}</span>
                            </span>
                          </div>

                          <p className="text-[12.5px] dash-text-muted leading-snug break-words">
                            {worker.currentTask}
                          </p>
                        </div>

                        <div
                          className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t font-mono text-[11px]"
                          style={{ borderColor: "var(--dash-border)" }}
                        >
                          <span className="dash-text-subtle">
                            {formatNumber(workerTokens)} tok
                          </span>
                          <div className="flex items-center gap-2.5">
                            <span>Cost {formatUsd(worker.costUsd || 0, 4)}</span>
                            <span
                              className="font-semibold"
                              style={{ color: "var(--dash-green)" }}
                            >
                              Saved {formatUsd(worker.savedUsd || 0, 4)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Real-Time Bidirectional Steering & Chat Box */}
              <div
                className="rounded-xl border p-4 space-y-3"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border-strong)",
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--dash-accent)" }}
                    />
                    <h4 className="font-semibold text-[14.5px]">
                      Real-Time Bidirectional Steering &amp; Live Chat
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="steer-provider-select" className="sr-only">
                      Preferred LLM Provider for Steering
                    </label>
                    <select
                      id="steer-provider-select"
                      value={steerProvider}
                      onChange={(e) => setSteerProvider(e.target.value)}
                      className="dash-input py-1.5 px-2.5 font-mono text-[11.5px] w-auto min-w-[190px] cursor-pointer"
                    >
                      <option value="">Auto Neural Mesh</option>
                      {enabledLlmProviders.map((p) => (
                        <option key={p.id} value={p.id}>
                          {getProviderShortLabel(p.id)} · {p.defaultModel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <form
                  onSubmit={handleSteerSubmit}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <label htmlFor="steer-swarm-input" className="sr-only">
                    Send real-time steering instruction to active swarm
                  </label>
                  <input
                    id="steer-swarm-input"
                    type="text"
                    value={steerInput}
                    onChange={(e) => setSteerInput(e.target.value)}
                    placeholder="Send a real-time instruction or question to this running swarm (synced to editor via MCP)..."
                    className="dash-input flex-1"
                    disabled={steeringBusy}
                  />
                  <button
                    type="submit"
                    disabled={steeringBusy || !steerInput.trim()}
                    className="dash-btn-primary shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{steeringBusy ? "Steering..." : "Steer Swarm"}</span>
                  </button>
                </form>

                {/* Quick Steering Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle mr-1">
                    Quick steer:
                  </span>
                  {QUICK_STEERING_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      disabled={steeringBusy}
                      onClick={() => handleSteerSwarm(chip)}
                      className="px-2.5 py-1 rounded-full border font-mono text-[11px] transition-colors disabled:opacity-50"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Step-by-Step Activity Timeline */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" style={{ color: "var(--dash-purple)" }} />
                    <h4 className="font-semibold text-[14.5px]">
                      Live Step-by-Step Activity Timeline (
                      {selectedRun.steps.length.toLocaleString("en-US")})
                    </h4>
                  </div>
                  <span className="font-mono text-[11px] dash-text-subtle">
                    Updated {formatShortTime(selectedRun.updatedAt)}
                  </span>
                </div>

                {selectedRun.steps.length === 0 ? (
                  <div
                    className="rounded-xl border p-4 text-center text-[13px] dash-text-muted"
                    style={{
                      backgroundColor: "var(--dash-surface)",
                      borderColor: "var(--dash-border)",
                    }}
                  >
                    Waiting for first execution step from connected editor...
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {selectedRun.steps.map((step, idx) => {
                      const stepTokens =
                        (step.promptTokens || 0) + (step.completionTokens || 0);
                      const stepNumber = selectedRun.steps.length - idx;
                      return (
                        <div
                          key={step.id}
                          className="rounded-xl border p-3.5 space-y-2"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: step.engramHit
                              ? "var(--dash-green)"
                              : "var(--dash-border)",
                          }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span
                                className="px-1.5 py-0.5 rounded font-mono text-[10.5px] font-semibold"
                                style={{
                                  backgroundColor: "var(--dash-surface-2)",
                                  color: "var(--dash-text-subtle)",
                                }}
                              >
                                #{stepNumber.toLocaleString("en-US")}
                              </span>
                              <span className="font-semibold text-[13px]">
                                {step.workerName}
                              </span>
                              <span className="text-[13px] dash-text-muted">·</span>
                              <span className="text-[13px] font-medium break-words">
                                {step.action}
                              </span>
                            </div>

                            <span className="font-mono text-[10.5px] dash-text-subtle shrink-0">
                              {formatShortTime(step.timestamp)}
                            </span>
                          </div>

                          {step.detail && (
                            <p className="text-[12.5px] dash-text-muted leading-relaxed break-words">
                              {step.detail}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2 pt-0.5 font-mono text-[11px]">
                            <span
                              className="px-2 py-0.5 rounded-md"
                              style={{
                                backgroundColor: "var(--dash-surface-2)",
                                color: "var(--dash-accent)",
                              }}
                            >
                              {step.model}
                            </span>

                            {step.engramHit && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold"
                                style={{
                                  backgroundColor: "var(--dash-green-bg)",
                                  color: "var(--dash-green)",
                                }}
                              >
                                <Zap className="w-3 h-3" />
                                3.1 µs Reflex $0
                              </span>
                            )}

                            <span className="dash-text-subtle">
                              {formatNumber(stepTokens)} tok
                            </span>

                            <span className="dash-text-muted">
                              Cost {formatUsd(step.costUsd || 0, 4)}
                            </span>

                            {(step.savedUsd || 0) > 0 && (
                              <span
                                className="font-medium"
                                style={{ color: "var(--dash-green)" }}
                              >
                                Saved {formatUsd(step.savedUsd || 0, 4)}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4. Your Created Agents, Swarms & Hive-Minds — Dedicated Editor Commands & Instant ZIP Download */}
      <section className="dash-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-[19px] sm:text-[21px] font-semibold tracking-tight">
              Your Created Agents, Swarms &amp; Hive-Minds
            </h2>
            <p className="text-[13.5px] dash-text-muted mt-0.5">
              Copy each agent&apos;s dedicated slash command for Antigravity, Cursor, or Claude Code,
              launch it live, train its harness, or download ready-to-run TypeScript ZIPs.
            </p>
          </div>
          <Link href="/dashboard/studio" className="dash-btn-primary py-2 px-3.5 text-[12.5px] shrink-0">
            <Plus className="w-4 h-4" />
            <span>Create New Agent</span>
          </Link>
        </div>

        {loading && data.agents.length === 0 ? (
          <div className="space-y-3">
            {[0, 1].map((idx) => (
              <div key={idx} className="dash-card-muted p-4 h-36 animate-pulse" />
            ))}
          </div>
        ) : data.agents.length === 0 ? (
          <div className="dash-card-muted p-8 text-center space-y-4">
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-[17px] font-semibold">
                Create your first Agent, Swarm, or Hive-Mind
              </h3>
              <p className="text-[13.5px] dash-text-muted leading-relaxed">
                Configure roles, topology, and harness training in Build Studio — get an instant
                editor slash command and downloadable ZIP codebase.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Link href="/dashboard/studio" className="dash-btn-primary">
                <Wand2 className="w-4 h-4" />
                <span>Launch Build Studio</span>
              </Link>
              <Link href="/dashboard/setup#llm-providers" className="dash-btn-secondary">
                <Link2 className="w-4 h-4" />
                <span>Connect LLM APIs</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {data.agents.map((ag) => {
              const arch = getArchitectureMeta(ag.architecture);
              const ArchIcon = arch.icon;
              const isRunning = ag.status === "running";
              const isBusy = togglingId === ag.id;
              const isLaunchingThis = launchingAgentId === ag.id;
              const workers = ag.workerCount || ag.subAgents?.length || 1;
              const cmdSlug = buildAgentCommandSlug(ag.name);
              const promptName = buildAgentPromptName(ag.name);
              const isCopied = copiedAgentId === ag.id;

              return (
                <article
                  key={ag.id}
                  className="dash-card-muted p-4 sm:p-5 space-y-4 transition-colors"
                >
                  {/* Top Row: Identity, Badges & Monthly Metrics */}
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[16px] font-semibold tracking-tight">{ag.name}</h3>

                        {/* Status Pill */}
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold capitalize"
                          style={{
                            backgroundColor: isRunning
                              ? "var(--dash-green-bg)"
                              : "var(--dash-amber-bg)",
                            color: isRunning ? "var(--dash-green)" : "var(--dash-amber)",
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{
                              backgroundColor: isRunning
                                ? "var(--dash-green)"
                                : "var(--dash-amber)",
                            }}
                          />
                          {ag.status}
                        </span>

                        {/* Architecture Badge */}
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-medium"
                          style={{
                            backgroundColor: arch.bg,
                            color: arch.color,
                          }}
                        >
                          <ArchIcon className="w-3 h-3" />
                          {arch.label}
                        </span>

                        {/* Topology & Worker Count */}
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] border"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: "var(--dash-border)",
                            color: "var(--dash-text-muted)",
                          }}
                        >
                          {ag.topology || "mesh"} · {workers.toLocaleString("en-US")}{" "}
                          {workers === 1 ? "worker" : "workers"}
                        </span>

                        {/* Harness Trained Pill */}
                        {ag.harnessTrained && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-medium"
                            style={{
                              backgroundColor: "var(--dash-green-bg)",
                              color: "var(--dash-green)",
                            }}
                          >
                            <ShieldCheck className="w-3 h-3" />
                            Harness Trained
                          </span>
                        )}
                      </div>

                      {ag.useCase && (
                        <p className="text-[13.5px] dash-text-muted leading-relaxed">
                          {ag.useCase}
                        </p>
                      )}
                    </div>

                    {/* Runs / Cost / Saved Metrics */}
                    <div
                      className="grid grid-cols-3 gap-4 rounded-xl px-4 py-2.5 border shrink-0"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                          Runs / mo
                        </div>
                        <div className="font-mono text-[14px] font-semibold mt-0.5">
                          {(ag.monthlyRuns || 0).toLocaleString("en-US")}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                          Cost
                        </div>
                        <div className="font-mono text-[14px] font-semibold mt-0.5">
                          {formatUsd(ag.monthlyCostUsd || 0, 2)}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                          Saved
                        </div>
                        <div
                          className="font-mono text-[14px] font-semibold mt-0.5"
                          style={{ color: "var(--dash-green)" }}
                        >
                          {formatUsd(ag.monthlySavedUsd || 0, 2)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dedicated Editor Command Strip inside .dash-code */}
                  <div className="dash-code px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] min-w-0">
                      <span
                        className="inline-flex items-center gap-1.5 font-semibold shrink-0"
                        style={{ color: "var(--_v-2-colors---c-blue-light--900)" }}
                      >
                        <Terminal className="w-3.5 h-3.5" />
                        <span>/nexos:{cmdSlug}</span>
                      </span>
                      <span className="opacity-45 hidden sm:inline">|</span>
                      <span className="opacity-80 truncate">
                        MCP prompt:{" "}
                        <strong style={{ color: "var(--_v-2-colors---c-blue-light--400)" }}>
                          {promptName}
                        </strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAgentCommand(ag)}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[11.5px] font-medium shrink-0 transition-opacity hover:opacity-90 self-start sm:self-center"
                      style={{
                        backgroundColor: "var(--_v-2-colors---c-white--8-p)",
                        borderColor: "var(--_v-2-colors---c-white--16-p)",
                        color: "var(--_v-2-colors---c-blue-light--400)",
                      }}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied Command</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Command</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Clean Action Buttons Row */}
                  <div
                    className="flex flex-wrap items-center gap-2 pt-3 border-t"
                    style={{ borderColor: "var(--dash-border)" }}
                  >
                    <button
                      type="button"
                      disabled={isLaunchingThis}
                      onClick={() => handleRunAgentLiveNow(ag)}
                      className="dash-btn-primary py-1.5 px-3 text-[12px]"
                    >
                      <Rocket className="w-3.5 h-3.5" />
                      <span>{isLaunchingThis ? "Launching..." : "Run Live Now"}</span>
                    </button>

                    <Link
                      href={`/dashboard/approvals?agentId=${encodeURIComponent(ag.id)}`}
                      className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                      style={{
                        borderColor: "var(--dash-accent)",
                        color: "var(--dash-accent)",
                      }}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Communicate</span>
                    </Link>

                    <Link
                      href={`/dashboard/studio/train?agentId=${encodeURIComponent(ag.id)}`}
                      className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                    >
                      <GraduationCap
                        className="w-3.5 h-3.5"
                        style={{ color: "var(--dash-purple)" }}
                      />
                      <span>Train Harness</span>
                    </Link>

                    <a
                      href={`/api/agents/${encodeURIComponent(
                        ag.id
                      )}/download?mode=with-harness&lang=ts`}
                      download
                      className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                      title="Download full TypeScript agent codebase including Neural Mesh harness"
                    >
                      <Download
                        className="w-3.5 h-3.5"
                        style={{ color: "var(--dash-accent)" }}
                      />
                      <span>Download ZIP (With Harness)</span>
                    </a>

                    <a
                      href={`/api/agents/${encodeURIComponent(
                        ag.id
                      )}/download?mode=standalone&lang=ts`}
                      download
                      className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                      title="Download standalone TypeScript agent codebase without harness dependency"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Standalone ZIP</span>
                    </a>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleAgent(ag)}
                      className="dash-btn-secondary py-1.5 px-3 text-[12px] sm:ml-auto"
                    >
                      {isRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>{isBusy ? "Updating..." : "Pause"}</span>
                        </>
                      ) : (
                        <>
                          <Play
                            className="w-3.5 h-3.5"
                            style={{ color: "var(--dash-green)" }}
                          />
                          <span>{isBusy ? "Updating..." : "Resume"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Bottom 4-Pillar Dashboard Map (Create · Communicate · Download & Train · Neural Mesh) */}
      <section className="space-y-4 pt-1">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-[19px] font-semibold tracking-tight">
              Your Four Core Nexos Workspaces
            </h2>
            <p className="text-[13.5px] dash-text-muted mt-0.5">
              Everything centers on Creating agents, Communicating with live swarms, Downloading
              &amp; Training harnesses, and running Neural Mesh.
            </p>
          </div>
          <button
            type="button"
            onClick={() => startTour(0)}
            className="font-mono text-[12px] font-medium hover:underline"
            style={{ color: "var(--dash-accent)" }}
          >
            Walk me through step-by-step →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillarCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="dash-card p-5 flex flex-col justify-between gap-4 group hover:-translate-y-0.5 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: card.accentBg,
                        color: card.accentColor,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider dash-text-subtle">
                      {card.step} · {card.tag}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[15.5px] font-semibold tracking-tight">{card.title}</h3>
                    <p className="text-[13px] dash-text-muted mt-1.5 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div
                  className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold"
                  style={{ color: card.accentColor }}
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
