"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Compass,
  Cpu,
  Crown,
  Download,
  GraduationCap,
  KeyRound,
  Layers,
  MessageSquare,
  Network,
  Pause,
  Play,
  PlayCircle,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Wand2,
  Zap,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useDashboard, type DashboardAgent } from "@/components/dashboard/DashboardContext";
import type { LiveTelemetryEvent } from "@/lib/platform-types";

function formatUsd(amount: number, digits = 2): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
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

function getSourceBadgeStyle(source: LiveTelemetryEvent["source"]) {
  switch (source) {
    case "mcp":
      return {
        label: "MCP",
        bg: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
      };
    case "neural-mesh":
      return {
        label: "Neural Mesh",
        bg: "var(--dash-purple-bg)",
        color: "var(--dash-purple)",
      };
    case "swarm":
      return {
        label: "Swarm",
        bg: "var(--dash-green-bg)",
        color: "var(--dash-green)",
      };
    default:
      return {
        label: "Dashboard",
        bg: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
      };
  }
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
  } = useDashboard();

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [chatTarget, setChatTarget] = useState<string>("neural-mesh");
  const [chatInput, setChatInput] = useState<string>("");
  const [sendingChat, setSendingChat] = useState<boolean>(false);

  const metrics = useMemo(() => {
    const totalCount = data.agents.length;
    const runningCount = data.agents.filter((a) => a.status === "running").length;
    const monthlySpend = data.agents.reduce((sum, a) => sum + (Number(a.monthlyCostUsd) || 0), 0);
    const monthlySaved = data.agents.reduce((sum, a) => sum + (Number(a.monthlySavedUsd) || 0), 0);
    const budgetCap = data.routingConfig?.monthlyBudgetCapUsd || 2500;
    const budgetUsedPct = budgetCap > 0 ? Math.min(100, (monthlySpend / budgetCap) * 100) : 0;
    const flagshipBaseline = monthlySpend + monthlySaved;
    const savingsReductionPct =
      flagshipBaseline > 0 ? (monthlySaved / flagshipBaseline) * 100 : 0;
    const avgCachePct =
      totalCount > 0
        ? data.agents.reduce((sum, a) => sum + (Number(a.cacheHitPct) || 0), 0) / totalCount
        : 0;
    const totalPrograms = data.neuralMeshStats?.totalPrograms || 1541;

    return {
      totalCount,
      runningCount,
      monthlySpend,
      monthlySaved,
      budgetCap,
      budgetUsedPct,
      savingsReductionPct,
      avgCachePct,
      totalPrograms,
    };
  }, [data.agents, data.routingConfig, data.neuralMeshStats]);

  const latestMessages = useMemo(() => data.messages.slice(-4), [data.messages]);
  const latestEvents = useMemo(() => data.liveEvents.slice(0, 6), [data.liveEvents]);
  const firstPendingApproval = useMemo(
    () => data.approvals.find((a) => a.status === "pending") || null,
    [data.approvals]
  );

  const handleToggleAgent = async (ag: DashboardAgent) => {
    setTogglingId(ag.id);
    const nextStatus = ag.status === "running" ? "paused" : "running";
    const res = await postAction("toggle_agent", { id: ag.id });
    if (res.ok) {
      showToast(`${ag.name} is now ${nextStatus}.`);
    }
    setTogglingId(null);
  };

  const handleSendQuickChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || sendingChat) return;
    setSendingChat(true);
    const res = await postAction("send_chat", {
      agentId: chatTarget,
      content: trimmed,
    });
    if (res.ok) {
      setChatInput("");
      showToast("Command dispatched & synced to MCP inbox.");
    }
    setSendingChat(false);
  };

  const quickMapCards = [
    {
      step: "01",
      href: "/dashboard/setup",
      title: "Setup & Video Guide",
      description:
        "Watch the 1-minute Antigravity walkthrough, copy your MCP config, and verify live tool sync.",
      cta: "Connect MCP",
      icon: PlayCircle,
      accentBg: "var(--dash-accent-bg)",
      accentColor: "var(--dash-accent)",
    },
    {
      step: "02",
      href: "/dashboard/studio",
      title: "Agent & Swarm Studio",
      description:
        "Design specialist Agents, CRDT Swarms, or Hive-Minds, train on domain packs, and export ZIP code.",
      cta: "Open Studio",
      icon: Wand2,
      accentBg: "var(--dash-purple-bg)",
      accentColor: "var(--dash-purple)",
    },
    {
      step: "03",
      href: "/dashboard/neural-mesh",
      title: "Neural Mesh Engine",
      description: `Recall verified Cognitive Engrams in 3.1 µs for $0, predict hazards, and tap ${metrics.totalPrograms.toLocaleString("en-US")} programs.`,
      cta: "Explore Mesh",
      icon: Cpu,
      accentBg: "var(--dash-green-bg)",
      accentColor: "var(--dash-green)",
    },
    {
      step: "04",
      href: "/dashboard/keys",
      title: "API Keys & 5-Tier RBAC",
      description:
        "Mint scoped keys for Antigravity, CI, or teammates with individual spend caps and permission tiers.",
      cta: "Manage Keys",
      icon: KeyRound,
      accentBg: "var(--dash-amber-bg)",
      accentColor: "var(--dash-amber)",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Control Bar */}
      <section className="dash-card p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  color: "var(--dash-green)",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: "var(--dash-green)" }}
                />
                MCP Live Sync Active
              </span>
              {lastSyncedAt && (
                <span className="font-mono text-[11.5px] dash-text-subtle">
                  Last synced {lastSyncedAt}
                </span>
              )}
            </div>
            <h1 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-tight leading-tight">
              {user?.orgName || "Nexos Workspace"} · Live Control Room
            </h1>
            <p className="text-[14.5px] dash-text-muted max-w-2xl leading-relaxed">
              Monitor every deployed Agent, CRDT Swarm, and Hive-Mind streaming through Cloud MCP,
              track live Neural Mesh cost savings, and send real-time commands directly to your
              connected IDE.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => startTour(0)}
              className="dash-btn-secondary"
            >
              <Compass className="w-4 h-4" style={{ color: "var(--dash-green)" }} />
              <span>Start Guided Tour</span>
            </button>
            <Link href="/dashboard/setup" className="dash-btn-secondary">
              <PlayCircle className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
              <span>Watch Setup Video</span>
            </Link>
            <Link href="/dashboard/studio" className="dash-btn-primary">
              <Plus className="w-4 h-4" />
              <span>Build New Agent / Swarm</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Error Alert if sync failed */}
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
            Retry Sync
          </button>
        </div>
      )}

      {/* Pending Human Approvals Banner */}
      {pendingApprovalsCount > 0 && (
        <Link
          href="/dashboard/approvals"
          className="block rounded-2xl border px-5 py-4 transition-all hover:opacity-95"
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
              Review &amp; Approve
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>
      )}

      {/* 4 Clean KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Active Agents & Swarms */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">
              Active Agents &amp; Swarms
            </span>
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              <Bot className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="font-display text-[28px] font-semibold tracking-tight leading-none">
              {metrics.runningCount.toLocaleString("en-US")}{" "}
              <span className="text-[18px] font-normal dash-text-subtle">
                / {metrics.totalCount.toLocaleString("en-US")}
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[11.5px]">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  color: "var(--dash-green)",
                }}
              >
                <ShieldCheck className="w-3 h-3" />
                Synced to MCP
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Live Monthly AI Spend */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">
              Live Monthly AI Spend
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
              {formatUsd(metrics.monthlySpend)}
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11.5px] dash-text-muted">
                <span>Cap: {formatUsd(metrics.budgetCap, 0)}</span>
                <span>
                  {metrics.budgetUsedPct.toLocaleString("en-US", {
                    maximumFractionDigits: 1,
                  })}
                  % used
                </span>
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: "var(--dash-surface-2)" }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(2, metrics.budgetUsedPct)}%`,
                    backgroundColor:
                      metrics.budgetUsedPct > 85
                        ? "var(--dash-red)"
                        : metrics.budgetUsedPct > 65
                        ? "var(--dash-amber)"
                        : "var(--dash-accent)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* KPI 3: Saved by Neural Mesh */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">
              Saved by Neural Mesh
            </span>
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
              {formatUsd(metrics.monthlySaved)}
            </div>
            <div className="mt-2.5 font-mono text-[11.5px] dash-text-muted">
              <strong style={{ color: "var(--dash-green)" }}>
                {metrics.savingsReductionPct.toLocaleString("en-US", {
                  maximumFractionDigits: 1,
                })}
                % reduction
              </strong>{" "}
              vs flagship-only
            </div>
          </div>
        </div>

        {/* KPI 4: Reflex Cache Hit Rate */}
        <div className="dash-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium dash-text-muted">
              Reflex Cache Hit Rate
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
            <div className="font-display text-[28px] font-semibold tracking-tight leading-none">
              {metrics.avgCachePct.toLocaleString("en-US", {
                maximumFractionDigits: 1,
              })}
              %
            </div>
            <div className="mt-2.5 font-mono text-[11.5px] dash-text-muted">
              <strong style={{ color: "var(--dash-purple)" }}>
                {metrics.totalPrograms.toLocaleString("en-US")}
              </strong>{" "}
              Neural Mesh programs active
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Control Room Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left (7 cols): Active Agents, Swarms & Hive-Minds */}
        <div className="xl:col-span-7 dash-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold tracking-tight">
                Your Active Agents, Swarms &amp; Hive-Minds
              </h2>
              <p className="text-[13px] dash-text-muted mt-0.5">
                Live on Cloud MCP — pause, train harnesses, export ready-to-run ZIPs, or chat in
                real time.
              </p>
            </div>
            <Link
              href="/dashboard/studio"
              className="dash-btn-secondary py-1.5 px-3 text-[12px]"
            >
              <Plus className="w-3.5 h-3.5" />
              New Agent
            </Link>
          </div>

          {loading && data.agents.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="dash-card-muted p-4 h-28 animate-pulse"
                />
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
                  Deploy your first Agent, Swarm, or Hive-Mind
                </h3>
                <p className="text-[13.5px] dash-text-muted leading-relaxed">
                  Answer 5 simple questions in Build Studio to configure roles, topology, and
                  harness training — your agent goes live on Cloud MCP in seconds.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Link href="/dashboard/studio" className="dash-btn-primary">
                  <Wand2 className="w-4 h-4" />
                  Launch Build Studio
                </Link>
                <Link href="/dashboard/setup" className="dash-btn-secondary">
                  <PlayCircle className="w-4 h-4" />
                  Watch 1-Min Setup Video
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {data.agents.map((ag) => {
                const arch = getArchitectureMeta(ag.architecture);
                const ArchIcon = arch.icon;
                const isRunning = ag.status === "running";
                const isBusy = togglingId === ag.id;
                const workers = ag.workerCount || ag.subAgents?.length;

                return (
                  <article
                    key={ag.id}
                    className="dash-card-muted p-4 sm:p-5 space-y-4 transition-colors"
                  >
                    {/* Top Row: Name + Badges */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[15.5px] font-semibold tracking-tight truncate">
                            {ag.name}
                          </h3>
                          {/* Status pill */}
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold capitalize"
                            style={{
                              backgroundColor: isRunning
                                ? "var(--dash-green-bg)"
                                : "var(--dash-amber-bg)",
                              color: isRunning
                                ? "var(--dash-green)"
                                : "var(--dash-amber)",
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
                        </div>

                        {ag.useCase && (
                          <p className="text-[13px] dash-text-muted line-clamp-2">
                            {ag.useCase}
                          </p>
                        )}

                        {/* Metadata badges */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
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

                          {(ag.topology || workers) && (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] border"
                              style={{
                                backgroundColor: "var(--dash-surface)",
                                borderColor: "var(--dash-border)",
                                color: "var(--dash-text-muted)",
                              }}
                            >
                              {ag.topology || "mesh"}
                              {workers
                                ? ` · ${workers.toLocaleString("en-US")} ${
                                    workers === 1 ? "worker" : "workers"
                                  }`
                                : ""}
                            </span>
                          )}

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
                      </div>

                      {/* Monthly metrics */}
                      <div
                        className="grid grid-cols-3 gap-3 sm:gap-4 rounded-xl px-3.5 py-2.5 border shrink-0"
                        style={{
                          backgroundColor: "var(--dash-surface)",
                          borderColor: "var(--dash-border)",
                        }}
                      >
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                            Runs / mo
                          </div>
                          <div className="font-mono text-[13.5px] font-semibold mt-0.5">
                            {(ag.monthlyRuns || 0).toLocaleString("en-US")}
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                            Cost
                          </div>
                          <div className="font-mono text-[13.5px] font-semibold mt-0.5">
                            {formatUsd(ag.monthlyCostUsd || 0)}
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                            Saved
                          </div>
                          <div
                            className="font-mono text-[13.5px] font-semibold mt-0.5"
                            style={{ color: "var(--dash-green)" }}
                          >
                            {formatUsd(ag.monthlySavedUsd || 0)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div
                      className="flex flex-wrap items-center gap-2 pt-3 border-t"
                      style={{ borderColor: "var(--dash-border)" }}
                    >
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleAgent(ag)}
                        className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                      >
                        {isRunning ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>{isBusy ? "Updating..." : "Pause"}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                            <span>{isBusy ? "Updating..." : "Resume"}</span>
                          </>
                        )}
                      </button>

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
                        <span>With Harness (.zip)</span>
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
                        <span>Standalone (.zip)</span>
                      </a>

                      <Link
                        href={`/dashboard/approvals?agentId=${encodeURIComponent(ag.id)}`}
                        className="dash-btn-secondary py-1.5 px-3 text-[12px] sm:ml-auto"
                        style={{
                          borderColor: "var(--dash-accent)",
                          color: "var(--dash-accent)",
                        }}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right (5 cols): Quick Command & Chat + Live MCP Activity Feed */}
        <div className="xl:col-span-5 space-y-6">
          {/* Quick Command & Chat Box */}
          <div className="dash-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-semibold tracking-tight flex items-center gap-2">
                  <MessageSquare
                    className="w-4 h-4 shrink-0"
                    style={{ color: "var(--dash-accent)" }}
                  />
                  <span>Real-Time Agent &amp; Mesh Quick Chat</span>
                </h2>
                <p className="text-[12.5px] dash-text-muted mt-0.5">
                  Send a live command to any agent or Neural Mesh — synced straight to MCP.
                </p>
              </div>
              <Link
                href="/dashboard/approvals"
                className="font-mono text-[11.5px] font-medium hover:underline shrink-0"
                style={{ color: "var(--dash-accent)" }}
              >
                Open Full Chat &amp; Approvals →
              </Link>
            </div>

            {/* Target selector */}
            <div className="space-y-1.5">
              <label
                htmlFor="quick-chat-target"
                className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
              >
                Target Agent or Core
              </label>
              <select
                id="quick-chat-target"
                value={chatTarget}
                onChange={(e) => setChatTarget(e.target.value)}
                className="dash-input font-mono text-[12.5px] cursor-pointer"
              >
                <option value="neural-mesh">Nexos Neural Mesh Core</option>
                {data.agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.name} ({ag.architecture})
                  </option>
                ))}
              </select>
            </div>

            {/* Latest 4 Messages */}
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {latestMessages.length === 0 ? (
                <div className="dash-card-muted p-4 text-center text-[13px] dash-text-muted">
                  No messages yet. Ask Neural Mesh to route a task, recall a saved solution, or
                  coordinate your active swarm.
                </div>
              ) : (
                latestMessages.map((msg) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div
                      key={msg.id}
                      className="rounded-xl p-3 border text-[13px] space-y-1.5"
                      style={{
                        backgroundColor: isUser
                          ? "var(--dash-accent-bg)"
                          : "var(--dash-surface-2)",
                        borderColor: isUser
                          ? "var(--dash-border-strong)"
                          : "var(--dash-border)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold truncate">
                          {msg.senderLabel}
                          {!isUser && msg.agentName && !msg.senderLabel.includes(msg.agentName)
                            ? ` · ${msg.agentName}`
                            : ""}
                        </span>
                        <span className="font-mono text-[10.5px] dash-text-subtle shrink-0">
                          {formatShortTime(msg.timestamp)}
                        </span>
                      </div>
                      <p className="leading-relaxed dash-text-muted break-words">
                        {msg.content}
                      </p>
                      {(msg.routedModel || typeof msg.tokensSavedPct === "number") && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {msg.routedModel && (
                            <span
                              className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[10.5px]"
                              style={{
                                backgroundColor: "var(--dash-surface)",
                                color: "var(--dash-accent)",
                              }}
                            >
                              {msg.routedModel}
                            </span>
                          )}
                          {typeof msg.tokensSavedPct === "number" && (
                            <span
                              className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[10.5px] font-medium"
                              style={{
                                backgroundColor: "var(--dash-green-bg)",
                                color: "var(--dash-green)",
                              }}
                            >
                              -{msg.tokensSavedPct.toLocaleString("en-US", {
                                maximumFractionDigits: 1,
                              })}
                              % tokens saved
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Input Form */}
            <form onSubmit={handleSendQuickChat} className="flex items-center gap-2">
              <label htmlFor="quick-chat-input" className="sr-only">
                Message or command for selected agent
              </label>
              <input
                id="quick-chat-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Send a command or ask Neural Mesh..."
                className="dash-input flex-1"
                disabled={sendingChat}
              />
              <button
                type="submit"
                disabled={sendingChat || !chatInput.trim()}
                className="dash-btn-primary shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingChat ? "Sending..." : "Send"}</span>
              </button>
            </form>
          </div>

          {/* Live MCP & Neural Mesh Feed */}
          <div className="dash-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full animate-pulse shrink-0"
                  style={{ backgroundColor: "var(--dash-green)" }}
                />
                <h2 className="text-[17px] font-semibold tracking-tight truncate">
                  Live MCP &amp; Neural Mesh Feed
                </h2>
              </div>
              <button
                type="button"
                onClick={() => refresh(false)}
                disabled={syncing}
                className="dash-btn-secondary py-1.5 px-2.5 text-[11.5px] shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            {latestEvents.length === 0 ? (
              <div className="dash-card-muted p-4 text-center text-[13px] dash-text-muted">
                No live telemetry events recorded yet. Connect Antigravity on{" "}
                <Link
                  href="/dashboard/setup"
                  className="underline font-medium"
                  style={{ color: "var(--dash-accent)" }}
                >
                  Setup &amp; Video
                </Link>{" "}
                or send a quick chat above to watch live traces appear.
              </div>
            ) : (
              <div className="space-y-2.5">
                {latestEvents.map((ev) => {
                  const badge = getSourceBadgeStyle(ev.source);
                  return (
                    <div
                      key={ev.id}
                      className="dash-card-muted p-3.5 space-y-2 text-[12.5px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold uppercase shrink-0"
                            style={{
                              backgroundColor: badge.bg,
                              color: badge.color,
                            }}
                          >
                            {badge.label}
                          </span>
                          <span className="font-semibold truncate">{ev.agentName}</span>
                        </div>
                        <span className="font-mono text-[10.5px] dash-text-subtle shrink-0">
                          {formatShortTime(ev.timestamp)}
                        </span>
                      </div>

                      <p className="dash-text-muted leading-snug break-words">{ev.action}</p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] dash-text-subtle pt-0.5">
                        <span style={{ color: "var(--dash-accent)" }}>{ev.routedModel}</span>
                        <span
                          className="inline-flex items-center gap-1"
                          style={{
                            color: ev.engramHit ? "var(--dash-green)" : "var(--dash-text-muted)",
                          }}
                        >
                          {ev.engramHit && <Zap className="w-3 h-3" />}
                          {ev.engramHit
                            ? "3.1 µs"
                            : `${(ev.latencyMs || 0).toLocaleString("en-US")} ms`}
                        </span>
                        <span>Cost {formatUsd(ev.costUsd || 0, 4)}</span>
                        <span style={{ color: "var(--dash-green)" }}>
                          Saved {formatUsd(ev.savedUsd || 0, 4)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom 4-Card "How Nexos Works Together" Quick Map */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[19px] font-semibold tracking-tight">
              How Nexos Works Together
            </h2>
            <p className="text-[13.5px] dash-text-muted mt-0.5">
              Four connected workspaces take you from MCP setup to governed multi-agent execution.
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
          {quickMapCards.map((card) => {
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
                    <span className="font-mono text-[11px] font-semibold dash-text-subtle">
                      STEP {card.step}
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
