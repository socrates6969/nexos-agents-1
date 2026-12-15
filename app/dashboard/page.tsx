"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Crown,
  Download,
  ExternalLink,
  FileCode,
  FileText,
  GitBranch,
  History,
  Layers,
  Link2,
  ListChecks,
  MessageSquare,
  Network,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Send,
  Sparkles,
  StepForward,
  Terminal,
  Wand2,
  Zap,
} from "lucide-react";
import { useDashboard, type DashboardAgent } from "@/components/dashboard/DashboardContext";
import {
  buildAgentCommandSlug,
  buildAgentPromptName,
  LLM_PROVIDER_CATALOG,
  SWARM_TOPOLOGIES,
  type LlmProviderId,
  type SwarmRunRecord,
  type SwarmTopology,
  type SwarmWorkArtifact,
  type SwarmWorkerState,
} from "@/lib/platform-types";

type WorkspaceView = "live" | "launch" | "history";

const REPO_MISSION_PRESETS = [
  "Find bugs & security flaws in repo",
  "Audit race conditions & error handling",
  "Review code quality & TypeScript types",
  "Generate test plan & fix checklist",
];

const QUICK_INSTRUCTION_CHIPS = [
  "Summarize findings & blockers so far",
  "Prioritize critical security & race-condition bugs",
  "Use cheapest connected model for routine checks",
];

function formatNumber(n: number | undefined): string {
  return Math.round(Number(n) || 0).toLocaleString("en-US");
}

function formatRunCost(amount: number | undefined): string {
  const val = Number(amount) || 0;
  if (val > 0 && val < 0.01) {
    return `$${val.toLocaleString("en-US", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    })}`;
  }
  return `$${val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatRate(per1M: number): string {
  if (per1M <= 0) return "$0";
  return `$${per1M.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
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

function formatDateTime(iso?: string): string {
  if (!iso) return "Just now";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Just now";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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
        label: "Swarm",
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
        label: "Working",
        shortTag: "Working",
        bg: "var(--dash-green-bg)",
        color: "var(--dash-green)",
        border: "var(--dash-green)",
        pulse: true,
      };
    case "idle":
      return {
        label: "Idle",
        shortTag: "Idle",
        bg: "var(--dash-surface-2)",
        color: "var(--dash-text-muted)",
        border: "var(--dash-border)",
        pulse: false,
      };
    case "paused":
      return {
        label: "Paused",
        shortTag: "Paused",
        bg: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
        border: "var(--dash-amber)",
        pulse: false,
      };
    case "completed":
      return {
        label: "Completed",
        shortTag: "Completed",
        bg: "var(--dash-green-bg)",
        color: "var(--dash-green)",
        border: "var(--dash-green)",
        pulse: false,
      };
    case "awaiting_approval":
    default:
      return {
        label: "Awaiting Approval",
        shortTag: "Awaiting Approval",
        bg: "var(--dash-red-bg)",
        color: "var(--dash-red)",
        border: "var(--dash-red)",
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
        border: "var(--dash-green)",
        pulse: true,
      };
    case "completed":
      return {
        label: "Completed",
        bg: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
        border: "var(--dash-accent)",
        pulse: false,
      };
    case "paused":
      return {
        label: "Paused",
        bg: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
        border: "var(--dash-amber)",
        pulse: false,
      };
    case "blocked":
      return {
        label: "Blocked",
        bg: "var(--dash-red-bg)",
        color: "var(--dash-red)",
        border: "var(--dash-red)",
        pulse: false,
      };
    case "idle":
    case "waiting":
    default:
      return {
        label: "Idle",
        bg: "var(--dash-surface)",
        color: "var(--dash-text-muted)",
        border: "var(--dash-border)",
        pulse: false,
      };
  }
}

function getProviderLabel(provider: LlmProviderId | "nexos-mesh" | undefined): string {
  if (!provider || provider === "nexos-mesh") return "Neural Mesh";
  const spec = LLM_PROVIDER_CATALOG.find((p) => p.id === provider);
  return spec?.shortName || provider;
}

function getArtifactIcon(kind: SwarmWorkArtifact["kind"]) {
  switch (kind) {
    case "code":
    case "diff":
      return FileCode;
    case "checklist":
      return ListChecks;
    default:
      return FileText;
  }
}

function getActiveModelsForRun(run: SwarmRunRecord): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const w of run.workers || []) {
    if (w.model && !seen.has(w.model)) {
      seen.add(w.model);
      list.push(w.model);
    }
  }
  for (const m of run.routingModelsUsed || []) {
    if (m && !seen.has(m)) {
      seen.add(m);
      list.push(m);
    }
  }
  return list;
}

function buildFallbackHistoryBullets(run: SwarmRunRecord): string[] {
  if (run.completionSummary && run.completionSummary.length > 0) {
    return run.completionSummary;
  }
  const bullets: string[] = [];
  if (run.repoSnapshot) {
    bullets.push(
      `Indexed GitHub repository ${run.repoSnapshot.fullName} (${formatNumber(run.repoSnapshot.fileCount)} files on branch ${run.repoSnapshot.branch}).`
    );
  }
  for (const w of run.workers || []) {
    if (w.workOutput && w.workOutput.trim()) {
      const clean = w.workOutput.replace(/\s+/g, " ").trim();
      const firstSentence = clean.length > 180 ? `${clean.slice(0, 177)}...` : clean;
      bullets.push(`${w.name} (${w.role}): ${firstSentence}`);
    } else if (w.currentTask && w.currentTask.trim()) {
      bullets.push(`${w.name} (${w.role}): ${w.currentTask}`);
    }
  }
  if (bullets.length === 0) {
    bullets.push(`Mission: ${run.objective}`);
  }
  return bullets.slice(0, 8);
}

export default function DashboardOverviewPage() {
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

  // Top-level minimalistic 3-view navigation
  const [activeView, setActiveView] = useState<WorkspaceView>("live");

  // My Agents dropdown menu state
  const [agentsMenuOpen, setAgentsMenuOpen] = useState(false);
  const [copiedAgentId, setCopiedAgentId] = useState<string | null>(null);
  const agentsMenuRef = useRef<HTMLDivElement | null>(null);

  // Connected-provider routing strip expandable details
  const [routingDetailsOpen, setRoutingDetailsOpen] = useState(false);

  // Live Activity view state
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [expandedWorkers, setExpandedWorkers] = useState<Record<string, boolean>>({});
  const [expandedArtifacts, setExpandedArtifacts] = useState<Record<string, boolean>>({});
  const [stepsExpanded, setStepsExpanded] = useState(false);
  const [copiedArtifactId, setCopiedArtifactId] = useState<string | null>(null);
  const [controlBusy, setControlBusy] = useState<string | null>(null);
  const [advanceBusy, setAdvanceBusy] = useState(false);

  // Live Instruction Chat state
  const [steerTargetRaw, setSteerTargetRaw] = useState<string>("");
  const [steerProvider, setSteerProvider] = useState<string>("");
  const [steerInput, setSteerInput] = useState<string>("");
  const [steeringBusy, setSteeringBusy] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Run on Repo (Launch) view state
  const [launchMode, setLaunchMode] = useState<"existing" | "new">("existing");
  const [launchAgentId, setLaunchAgentId] = useState<string>("");
  const [newArchitecture, setNewArchitecture] = useState<DashboardAgent["architecture"]>("swarm");
  const [newName, setNewName] = useState<string>("");
  const [newWorkerCount, setNewWorkerCount] = useState<number>(4);
  const [newTopology, setNewTopology] = useState<SwarmTopology>("hierarchical-mesh");
  const [repoUrl, setRepoUrl] = useState<string>("");
  const [repoOptionsOpen, setRepoOptionsOpen] = useState(false);
  const [repoBranch, setRepoBranch] = useState<string>("");
  const [githubToken, setGithubToken] = useState<string>("");
  const [missionText, setMissionText] = useState<string>("");
  const [launchProvider, setLaunchProvider] = useState<string>("");
  const [launchingRun, setLaunchingRun] = useState(false);

  // Task History view state
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>("all");
  const [historyStatusFilter, setHistoryStatusFilter] = useState<string>("all");
  const [historySearch, setHistorySearch] = useState<string>("");
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [expandedHistoryItems, setExpandedHistoryItems] = useState<Record<string, boolean>>({});

  // Close My Agents dropdown on outside click or Escape
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (agentsMenuRef.current && !agentsMenuRef.current.contains(e.target as Node)) {
        setAgentsMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAgentsMenuOpen(false);
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const enabledLlmProviders = useMemo(
    () => data.llmProviders.filter((p) => p.enabled),
    [data.llmProviders]
  );

  const routingPlan = data.routingPlan;

  // Group swarm runs cleanly for Active Run <select>
  const groupedRuns = useMemo(() => {
    const sorted = [...data.swarmRuns].sort(
      (a, b) => new Date(b.updatedAt || b.startedAt).getTime() - new Date(a.updatedAt || a.startedAt).getTime()
    );
    return {
      hiveMind: sorted.filter((r) => r.architecture === "hive-mind"),
      swarm: sorted.filter((r) => r.architecture === "swarm"),
      single: sorted.filter((r) => r.architecture === "deep-agent"),
      graph: sorted.filter((r) => r.architecture === "nexos-graph"),
      all: sorted,
    };
  }, [data.swarmRuns]);

  const selectedRun = useMemo<SwarmRunRecord | null>(() => {
    if (groupedRuns.all.length === 0) return null;
    if (selectedRunId) {
      const exact = groupedRuns.all.find((r) => r.id === selectedRunId);
      if (exact) return exact;
    }
    return groupedRuns.all.find((r) => r.status === "running") || groupedRuns.all[0] || null;
  }, [groupedRuns.all, selectedRunId]);

  // Default expanded worker for currently selected run (working or lead worker)
  const defaultExpandedWorkerId = useMemo(() => {
    if (!selectedRun || !selectedRun.workers.length) return null;
    const workingWithOutput = selectedRun.workers.find((w) => w.status === "working" && w.workOutput);
    if (workingWithOutput) return workingWithOutput.id;
    const leadWithOutput = selectedRun.workers.find((w) => w.isLeader && w.workOutput);
    if (leadWithOutput) return leadWithOutput.id;
    const anyWithOutput = selectedRun.workers.find((w) => w.workOutput);
    if (anyWithOutput) return anyWithOutput.id;
    const working = selectedRun.workers.find((w) => w.status === "working");
    if (working) return working.id;
    return selectedRun.workers[0].id;
  }, [selectedRun]);

  // Dynamically build Target Dropdown options for Real-Time Instructions
  const chatTargetOptions = useMemo(() => {
    if (!selectedRun) return [];
    const workers = selectedRun.workers || [];
    const leaderWorker = workers.find((w) => w.isLeader) || workers[0];

    if (selectedRun.architecture === "hive-mind") {
      const opts: { value: string; label: string; scope: "leader" | "all" | "worker"; workerId?: string }[] = [
        {
          value: "leader",
          label: `Hive-Mind Leader (${leaderWorker?.name || "Queen"})`,
          scope: "leader",
          workerId: leaderWorker?.id,
        },
        {
          value: "all",
          label: `Entire Hive-Mind (All ${workers.length.toLocaleString("en-US")} Workers)`,
          scope: "all",
        },
      ];
      for (const w of workers) {
        opts.push({
          value: `worker:${w.id}`,
          label: `Individual Agent: ${w.name} (${w.role})`,
          scope: "worker",
          workerId: w.id,
        });
      }
      return opts;
    }

    if (workers.length > 1) {
      const groupName = selectedRun.architecture === "nexos-graph" ? "Graph" : "Swarm";
      const opts: { value: string; label: string; scope: "leader" | "all" | "worker"; workerId?: string }[] = [
        {
          value: "all",
          label: `Entire ${groupName} (All ${workers.length.toLocaleString("en-US")} Agents)`,
          scope: "all",
        },
      ];
      for (const w of workers) {
        opts.push({
          value: `worker:${w.id}`,
          label: `Individual Agent: ${w.name} (${w.role})`,
          scope: "worker",
          workerId: w.id,
        });
      }
      return opts;
    }

    const solo = workers[0];
    return [
      {
        value: `worker:${solo?.id || "solo"}`,
        label: `${selectedRun.agentName} (Direct)`,
        scope: "worker" as const,
        workerId: solo?.id,
      },
    ];
  }, [selectedRun]);

  const effectiveSteerTarget = useMemo(() => {
    if (chatTargetOptions.some((o) => o.value === steerTargetRaw)) {
      return steerTargetRaw;
    }
    return chatTargetOptions[0]?.value || "all";
  }, [chatTargetOptions, steerTargetRaw]);

  const activeRunMessages = useMemo(() => {
    if (!selectedRun) return [];
    return data.messages.filter(
      (m) =>
        (selectedRun.agentId && m.agentId === selectedRun.agentId) ||
        m.agentId === selectedRun.id ||
        m.agentName === selectedRun.agentName
    );
  }, [data.messages, selectedRun]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeRunMessages.length, selectedRun?.id]);

  // Effective launch selection
  const effectiveLaunchMode = data.agents.length === 0 ? "new" : launchMode;
  const effectiveLaunchAgentId = useMemo(() => {
    if (data.agents.some((a) => a.id === launchAgentId)) return launchAgentId;
    return data.agents[0]?.id || "";
  }, [data.agents, launchAgentId]);

  const selectedTopologySpec = useMemo(
    () => SWARM_TOPOLOGIES.find((t) => t.id === newTopology) || SWARM_TOPOLOGIES[0],
    [newTopology]
  );

  // Filtered Task History runs
  const filteredHistoryRuns = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return groupedRuns.all.filter((run) => {
      if (historyTypeFilter !== "all" && run.architecture !== historyTypeFilter) return false;
      if (historyStatusFilter === "completed" && run.status !== "completed") return false;
      if (historyStatusFilter === "running" && run.status !== "running") return false;
      if (
        historyStatusFilter === "idle_paused" &&
        run.status !== "idle" &&
        run.status !== "paused" &&
        run.status !== "awaiting_approval"
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        run.agentName,
        run.objective,
        run.repoSnapshot?.fullName || "",
        run.repoUrl || "",
        ...(run.workers || []).map((w) => `${w.name} ${w.role}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [groupedRuns.all, historyTypeFilter, historyStatusFilter, historySearch]);

  const selectedHistoryRun = useMemo<SwarmRunRecord | null>(() => {
    if (filteredHistoryRuns.length === 0) return null;
    if (selectedHistoryId) {
      const found = filteredHistoryRuns.find((r) => r.id === selectedHistoryId);
      if (found) return found;
    }
    return filteredHistoryRuns[0] || null;
  }, [filteredHistoryRuns, selectedHistoryId]);

  const firstPendingApproval = useMemo(
    () => data.approvals.find((a) => a.status === "pending") || null,
    [data.approvals]
  );

  // Handlers
  const handleCopyAgentCommand = async (ag: DashboardAgent) => {
    const slug = buildAgentCommandSlug(ag.name);
    const promptName = buildAgentPromptName(ag.name);
    const snippet = `/nexos:${slug}\n# MCP Prompt: ${promptName} | Tool: nexos_invoke_agent(agentId="${ag.id}")`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedAgentId(ag.id);
      showToast(`Copied /nexos:${slug} command for ${ag.name}.`);
      setTimeout(() => {
        setCopiedAgentId((curr) => (curr === ag.id ? null : curr));
      }, 2000);
    } catch {
      showToast("Clipboard unavailable — copy manually from Setup.", "err");
    }
  };

  const handleCopyArtifact = async (art: SwarmWorkArtifact) => {
    try {
      await navigator.clipboard.writeText(art.content);
      setCopiedArtifactId(art.id);
      showToast(`Copied "${art.title}".`);
      setTimeout(() => {
        setCopiedArtifactId((curr) => (curr === art.id ? null : curr));
      }, 1800);
    } catch {
      showToast("Unable to access clipboard.", "err");
    }
  };

  const isWorkerExpanded = (runId: string, workerId: string) => {
    const key = `${runId}:${workerId}`;
    if (expandedWorkers[key] !== undefined) return expandedWorkers[key];
    return workerId === defaultExpandedWorkerId;
  };

  const toggleWorkerExpanded = (runId: string, workerId: string) => {
    const key = `${runId}:${workerId}`;
    const current = isWorkerExpanded(runId, workerId);
    setExpandedWorkers((prev) => ({ ...prev, [key]: !current }));
  };

  const handleAdvanceStep = async () => {
    if (!selectedRun || advanceBusy) return;
    setAdvanceBusy(true);
    const res = await postAction<{ swarmRun?: SwarmRunRecord }>("advance_swarm_run", {
      runId: selectedRun.id,
    });
    if (res.ok && res.data?.swarmRun) {
      const updated = res.data.swarmRun;
      const latestStep = updated.steps?.[0];
      if (latestStep) {
        const actedWorker = updated.workers.find((w) => w.name === latestStep.workerName);
        if (actedWorker) {
          setExpandedWorkers((prev) => ({
            ...prev,
            [`${updated.id}:${actedWorker.id}`]: true,
          }));
        }
      }
      showToast(
        updated.status === "completed"
          ? `Completed "${updated.agentName}" & generated bullet-point summary.`
          : `Executed next step on "${updated.agentName}".`
      );
    }
    setAdvanceBusy(false);
  };

  const handleControlRun = async (command: "pause" | "resume" | "idle" | "complete") => {
    if (!selectedRun || controlBusy) return;
    setControlBusy(command);
    const res = await postAction<{ swarmRun?: SwarmRunRecord }>("control_swarm_run", {
      runId: selectedRun.id,
      command,
    });
    if (res.ok) {
      const verb =
        command === "resume"
          ? "resumed"
          : command === "idle"
          ? "set to Idle"
          : command === "complete"
          ? "finished & summarized"
          : "paused";
      showToast(`Run ${verb}.`);
    }
    setControlBusy(null);
  };

  const handleSendInstruction = async (overrideMessage?: string) => {
    if (!selectedRun || steeringBusy) return;
    const message = (overrideMessage ?? steerInput).trim();
    if (!message) return;

    const targetOpt =
      chatTargetOptions.find((o) => o.value === effectiveSteerTarget) || chatTargetOptions[0];

    setSteeringBusy(true);
    const res = await postAction<{ swarmRun?: SwarmRunRecord; usedLiveLlm?: boolean }>(
      "steer_swarm_run",
      {
        runId: selectedRun.id,
        message,
        targetScope: targetOpt?.scope || "all",
        targetWorkerId: targetOpt?.workerId,
        preferredProvider: steerProvider || undefined,
      }
    );
    if (res.ok) {
      if (!overrideMessage) setSteerInput("");
      if (res.data?.swarmRun && targetOpt?.workerId) {
        setExpandedWorkers((prev) => ({
          ...prev,
          [`${res.data!.swarmRun!.id}:${targetOpt.workerId}`]: true,
        }));
      }
      showToast(
        res.data?.usedLiveLlm
          ? "Instruction executed live via connected LLM."
          : "Instruction delivered to live run."
      );
    }
    setSteeringBusy(false);
  };

  const handleLaunchOnRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (launchingRun) return;

    const isCreate = effectiveLaunchMode === "new";
    const chosenExisting = data.agents.find((a) => a.id === effectiveLaunchAgentId) || data.agents[0];
    const objective =
      missionText.trim() ||
      (!isCreate && chosenExisting?.useCase) ||
      "Audit repository architecture, find bugs & security flaws, and produce an actionable fix plan";

    setLaunchingRun(true);
    const payload: Record<string, unknown> = {
      createNew: isCreate,
      objective,
      repoUrl: repoUrl.trim() || undefined,
      repoBranch: repoBranch.trim() || undefined,
      githubToken: githubToken.trim() || undefined,
      preferredProvider: launchProvider || undefined,
      originEditor: "Nexos Web Dashboard",
    };

    if (isCreate) {
      payload.newArchitecture = newArchitecture;
      payload.newName =
        newName.trim() ||
        `Web ${
          newArchitecture === "hive-mind"
            ? "Hive-Mind"
            : newArchitecture === "deep-agent"
            ? "Deep Agent"
            : newArchitecture === "nexos-graph"
            ? "Nexos Graph"
            : "Swarm"
        }`;
      payload.newWorkerCount = newArchitecture === "deep-agent" ? 1 : newWorkerCount;
      payload.newTopology = newTopology;
    } else {
      payload.agentId = chosenExisting?.id;
    }

    const res = await postAction<{ swarmRun?: SwarmRunRecord; repoAnalysisOk?: boolean }>(
      "start_swarm_run",
      payload
    );
    if (res.ok) {
      const createdRun = res.data?.swarmRun;
      if (createdRun) {
        setSelectedRunId(createdRun.id);
        const lead = createdRun.workers[0];
        if (lead) {
          setExpandedWorkers((prev) => ({
            ...prev,
            [`${createdRun.id}:${lead.id}`]: true,
          }));
        }
      }
      setGithubToken("");
      setActiveView("live");
      showToast(
        createdRun?.repoSnapshot
          ? `Launched "${createdRun.agentName}" on ${createdRun.repoSnapshot.fullName}.`
          : `Launched "${createdRun?.agentName || "Agent Run"}" live.`
      );
    }
    setLaunchingRun(false);
  };

  const openQuickRunForAgent = (ag: DashboardAgent) => {
    setLaunchMode("existing");
    setLaunchAgentId(ag.id);
    if (!missionText.trim() && ag.useCase) {
      setMissionText(ag.useCase);
    }
    setAgentsMenuOpen(false);
    setActiveView("launch");
  };

  const selectedRunModels = useMemo(
    () => (selectedRun ? getActiveModelsForRun(selectedRun) : []),
    [selectedRun]
  );

  return (
    <div className="space-y-5">
      {/* 1. Minimalistic Top Header Bar */}
      <header className="dash-card p-4 sm:px-5 sm:py-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3.5">
          {/* Left: Workspace Title, Live Status Pill, Connected Provider Pill */}
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <h1 className="font-display text-[21px] sm:text-[23px] font-semibold tracking-tight leading-none mr-1">
              Workspace
            </h1>

            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium"
              style={{
                backgroundColor: "var(--dash-green-bg)",
                color: "var(--dash-green)",
              }}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${runningSwarmsCount > 0 ? "animate-pulse" : ""}`}
                style={{ backgroundColor: "var(--dash-green)" }}
              />
              <span>Live · {lastSyncedAt || "syncing"}</span>
            </span>

            <Link
              href="/dashboard/setup#llm-providers"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium border transition-opacity hover:opacity-90"
              style={{
                backgroundColor:
                  routingPlan.connectedProviderCount > 0
                    ? "var(--dash-accent-bg)"
                    : "var(--dash-amber-bg)",
                borderColor:
                  routingPlan.connectedProviderCount > 0
                    ? "var(--dash-border-strong)"
                    : "var(--dash-amber)",
                color:
                  routingPlan.connectedProviderCount > 0
                    ? "var(--dash-accent)"
                    : "var(--dash-amber)",
              }}
            >
              <Link2 className="w-3 h-3 shrink-0" />
              <span>
                {routingPlan.connectedProviderCount.toLocaleString("en-US")} LLM{" "}
                {routingPlan.connectedProviderCount === 1 ? "API" : "APIs"} Connected
                {routingPlan.connectedProviderCount > 0 && (
                  <>
                    {" "}
                    · {routingPlan.connectedProviderNames.slice(0, 3).join(", ")}
                    {routingPlan.connectedProviderNames.length > 3
                      ? ` +${(routingPlan.connectedProviderNames.length - 3).toLocaleString("en-US")}`
                      : ""}
                  </>
                )}
              </span>
            </Link>
          </div>

          {/* Right: 3-View Switcher, My Agents Dropdown, + Start Task */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Clean 3-View Segmented Switcher */}
            <div
              role="tablist"
              aria-label="Workspace Views"
              className="inline-flex items-center p-1 rounded-xl border"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
              }}
            >
              {(
                [
                  {
                    id: "live" as const,
                    label: "Live Activity",
                    icon: Activity,
                    badge: runningSwarmsCount > 0 ? runningSwarmsCount : undefined,
                  },
                  { id: "launch" as const, label: "Run on Repo", icon: Rocket },
                  {
                    id: "history" as const,
                    label: "Task History",
                    icon: History,
                    badge: data.swarmRuns.length > 0 ? data.swarmRuns.length : undefined,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveView(tab.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-all whitespace-nowrap"
                    style={{
                      backgroundColor: active ? "var(--dash-surface)" : "transparent",
                      color: active ? "var(--dash-text)" : "var(--dash-text-muted)",
                      boxShadow: active ? "var(--dash-shadow)" : "none",
                    }}
                  >
                    <Icon
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: active ? "var(--dash-accent)" : "var(--dash-text-subtle)" }}
                    />
                    <span>{tab.label}</span>
                    {"badge" in tab && tab.badge !== undefined && (
                      <span
                        className="px-1.5 py-0.5 rounded-full font-mono text-[10px] font-semibold leading-none"
                        style={{
                          backgroundColor:
                            tab.id === "live" ? "var(--dash-green-bg)" : "var(--dash-surface-2)",
                          color: tab.id === "live" ? "var(--dash-green)" : "var(--dash-text-subtle)",
                        }}
                      >
                        {tab.badge.toLocaleString("en-US")}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Clean My Agents Dropdown Menu */}
            <div ref={agentsMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={agentsMenuOpen}
                onClick={() => setAgentsMenuOpen((v) => !v)}
                className="dash-btn-secondary py-2 px-3 text-[12.5px]"
              >
                <Bot className="w-3.5 h-3.5" style={{ color: "var(--dash-accent)" }} />
                <span>My Agents ({data.agents.length.toLocaleString("en-US")})</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    agentsMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {agentsMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-[330px] sm:w-[400px] max-h-[72vh] overflow-y-auto rounded-2xl border p-2.5 shadow-2xl z-40 space-y-2"
                  style={{
                    backgroundColor: "var(--dash-surface)",
                    borderColor: "var(--dash-border-strong)",
                  }}
                >
                  <div
                    className="flex items-center justify-between px-2 pb-2 border-b"
                    style={{ borderColor: "var(--dash-border)" }}
                  >
                    <span className="font-mono text-[11px] uppercase tracking-wider font-semibold dash-text-subtle">
                      Saved Agents, Swarms &amp; Hive-Minds
                    </span>
                    <Link
                      href="/dashboard/studio"
                      onClick={() => setAgentsMenuOpen(false)}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold hover:underline"
                      style={{ color: "var(--dash-accent)" }}
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>Studio</span>
                    </Link>
                  </div>

                  {data.agents.length === 0 ? (
                    <div className="p-4 text-center space-y-2.5">
                      <p className="text-[13px] dash-text-muted">
                        No agents created yet. Build one in Studio or create &amp; launch directly.
                      </p>
                      <Link
                        href="/dashboard/studio"
                        onClick={() => setAgentsMenuOpen(false)}
                        className="dash-btn-primary py-1.5 px-3 text-[12px]"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Create New in Studio</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {data.agents.map((ag) => {
                        const arch = getArchitectureMeta(ag.architecture);
                        const ArchIcon = arch.icon;
                        const slug = buildAgentCommandSlug(ag.name);
                        const workers = ag.workerCount || ag.subAgents?.length || 1;
                        const isCopied = copiedAgentId === ag.id;

                        return (
                          <div key={ag.id} className="dash-card-muted p-3 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[13.5px] font-semibold truncate">
                                    {ag.name}
                                  </span>
                                  <span
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[10px] font-medium"
                                    style={{ backgroundColor: arch.bg, color: arch.color }}
                                  >
                                    <ArchIcon className="w-2.5 h-2.5" />
                                    {arch.label}
                                  </span>
                                </div>
                                <div className="font-mono text-[11px] dash-text-subtle mt-0.5 truncate">
                                  /nexos:{slug} · {workers.toLocaleString("en-US")}{" "}
                                  {workers === 1 ? "worker" : "workers"}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => openQuickRunForAgent(ag)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-mono text-[10.5px] font-semibold shrink-0 transition-opacity hover:opacity-90"
                                style={{
                                  backgroundColor: "var(--dash-accent-bg)",
                                  color: "var(--dash-accent)",
                                }}
                                title="Run this agent on a repo"
                              >
                                <Rocket className="w-3 h-3" />
                                <span>Run</span>
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              <button
                                type="button"
                                onClick={() => handleCopyAgentCommand(ag)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border font-mono text-[10.5px] transition-colors"
                                style={{
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: isCopied ? "var(--dash-green)" : "var(--dash-text)",
                                }}
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    <span>Copied /nexos:{slug}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy /nexos:{slug}</span>
                                  </>
                                )}
                              </button>

                              <a
                                href={`/api/agents/${encodeURIComponent(
                                  ag.id
                                )}/download?mode=with-harness&lang=ts`}
                                download
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border font-mono text-[10.5px] transition-colors"
                                style={{
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: "var(--dash-accent)",
                                }}
                              >
                                <Download className="w-3 h-3" />
                                <span>ZIP (With Harness)</span>
                              </a>

                              <a
                                href={`/api/agents/${encodeURIComponent(
                                  ag.id
                                )}/download?mode=standalone&lang=ts`}
                                download
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border font-mono text-[10.5px] transition-colors"
                                style={{
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: "var(--dash-text-muted)",
                                }}
                              >
                                <Download className="w-3 h-3" />
                                <span>Standalone ZIP</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-1.5 border-t" style={{ borderColor: "var(--dash-border)" }}>
                    <Link
                      href="/dashboard/studio"
                      onClick={() => setAgentsMenuOpen(false)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[12.5px] font-medium transition-colors"
                      style={{
                        backgroundColor: "var(--dash-accent-bg)",
                        color: "var(--dash-accent)",
                      }}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create New in Studio</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Compact + Start Task Primary Button */}
            <button
              type="button"
              onClick={() => setActiveView("launch")}
              className="dash-btn-primary py-2 px-3.5 text-[12.5px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Start Task</span>
            </button>
          </div>
        </div>
      </header>

      {/* Sync Error Banner */}
      {error && (
        <div
          className="rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[13px]"
          style={{
            backgroundColor: "var(--dash-red-bg)",
            borderColor: "var(--dash-red)",
            color: "var(--dash-red)",
          }}
        >
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refresh(false)}
            className="dash-btn-secondary py-1 px-2.5 text-[11.5px]"
          >
            <RefreshCw className={`w-3 h-3 ${syncing ? "animate-spin" : ""}`} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Slim 1-Line Pending Approvals Notification Bar */}
      {pendingApprovalsCount > 0 && (
        <Link
          href="/dashboard/approvals"
          className="rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] transition-opacity hover:opacity-95"
          style={{
            backgroundColor: "var(--dash-amber-bg)",
            borderColor: "var(--dash-amber)",
            color: "var(--dash-amber)",
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">
              {pendingApprovalsCount.toLocaleString("en-US")}{" "}
              {pendingApprovalsCount === 1 ? "approval" : "approvals"} pending
            </span>
            {firstPendingApproval && (
              <span className="dash-text-muted truncate hidden sm:inline">
                · {firstPendingApproval.title} ({firstPendingApproval.agentName})
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11.5px] font-semibold shrink-0">
            <span>Review</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      )}

      {/* 2. Minimalistic Connected-Provider-Only LLM Routing Bar */}
      {routingPlan.connectedProviderCount === 0 ? (
        <section
          className="rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{
            backgroundColor: "var(--dash-surface)",
            borderColor: "var(--dash-border)",
          }}
        >
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--dash-amber-bg)",
                color: "var(--dash-amber)",
              }}
            >
              <Zap className="w-3.5 h-3.5" />
            </span>
            <p className="text-[13px] dash-text-muted leading-snug">
              No LLM API connected yet. Connect as many LLM APIs as possible (Gemini, Claude,
              OpenAI/Codex, Grok, DeepSeek) in Setup so your agents can route across more models and
              spend fewer tokens.
            </p>
          </div>
          <Link
            href="/dashboard/setup#llm-providers"
            className="dash-btn-primary py-1.5 px-3 text-[12px] shrink-0 self-start sm:self-center"
          >
            <span>Connect LLM APIs →</span>
          </Link>
        </section>
      ) : (
        <section
          className="rounded-xl border px-4 py-2.5 space-y-2.5"
          style={{
            backgroundColor: "var(--dash-surface)",
            borderColor: "var(--dash-border)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {routingPlan.connectedProviderCount === 1 ? (
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--dash-accent-bg)",
                    color: "var(--dash-accent)",
                  }}
                >
                  <span>
                    1 LLM connected ({routingPlan.connectedProviderNames[0]}) · Add more APIs in
                    Setup for cross-provider savings
                  </span>
                </span>
              ) : (
                <>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: "var(--dash-green-bg)",
                      color: "var(--dash-green)",
                    }}
                  >
                    <Zap className="w-3 h-3" />
                    <span>
                      -{routingPlan.estimatedSavingsPct.toLocaleString("en-US")}% est. savings
                    </span>
                  </span>
                  <span className="font-mono text-[11px] dash-text-subtle">
                    Routing across {routingPlan.connectedProviderNames.join(" + ")}
                  </span>
                </>
              )}

              {/* Compact Tier Pills (STRICTLY connected provider models only) */}
              <div className="flex flex-wrap items-center gap-1.5">
                {routingPlan.tiers.map((slot) => (
                  <span
                    key={slot.tier}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[11px]"
                    style={{
                      backgroundColor: "var(--dash-surface-2)",
                      borderColor: "var(--dash-border)",
                      color: "var(--dash-text)",
                    }}
                  >
                    <span className="uppercase text-[10px] font-semibold dash-text-subtle">
                      {slot.tier}:
                    </span>
                    <span>{slot.model.modelId}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setRoutingDetailsOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-mono text-[11px] dash-text-muted hover:underline"
              >
                <span>{routingDetailsOpen ? "Hide Tiers" : "Routing Tiers"}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${routingDetailsOpen ? "rotate-180" : ""}`}
                />
              </button>
              <Link
                href="/dashboard/setup#llm-providers"
                className="font-mono text-[11px] font-semibold hover:underline"
                style={{ color: "var(--dash-accent)" }}
              >
                Manage APIs →
              </Link>
            </div>
          </div>

          {routingDetailsOpen && (
            <div
              className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2.5 border-t"
              style={{ borderColor: "var(--dash-border)" }}
            >
              {routingPlan.tiers.map((slot) => (
                <div key={slot.tier} className="dash-card-muted p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider font-semibold dash-text-subtle">
                      {slot.tier} tier
                    </span>
                    <span
                      className="font-mono text-[10.5px] font-medium"
                      style={{ color: "var(--dash-accent)" }}
                    >
                      {slot.model.providerShortName}
                    </span>
                  </div>
                  <div className="font-mono text-[12.5px] font-semibold truncate">
                    {slot.model.modelId}
                  </div>
                  <p className="text-[11.5px] dash-text-muted leading-snug">{slot.useCase}</p>
                  <div className="font-mono text-[10.5px] dash-text-subtle pt-0.5">
                    {formatRate(slot.model.inputPer1M)} in / {formatRate(slot.model.outputPer1M)}{" "}
                    out per 1M tok
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ========================================================================
          VIEW 1 — LIVE ACTIVITY (Real-Time Status, Live Work & Targeted Chat)
          ======================================================================== */}
      {activeView === "live" && (
        <div className="space-y-5">
          {loading && !selectedRun ? (
            <div className="dash-card p-8 animate-pulse space-y-4">
              <div
                className="h-6 w-52 rounded-lg"
                style={{ backgroundColor: "var(--dash-surface-2)" }}
              />
              <div
                className="h-32 w-full rounded-xl"
                style={{ backgroundColor: "var(--dash-surface-2)" }}
              />
            </div>
          ) : !selectedRun ? (
            <section className="dash-card p-10 text-center max-w-xl mx-auto space-y-4">
              <div
                className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: "var(--dash-accent-bg)",
                  color: "var(--dash-accent)",
                }}
              >
                <Activity className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-[19px] font-semibold tracking-tight">
                  No live agent or swarm runs yet
                </h2>
                <p className="text-[13.5px] dash-text-muted leading-relaxed">
                  Launch a Single/Deep Agent, Swarm, or Hive-Mind directly on any GitHub repository
                  or trigger one from your connected editor over MCP.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveView("launch")}
                  className="dash-btn-primary"
                >
                  <Rocket className="w-4 h-4" />
                  <span>Run on Repo →</span>
                </button>
                <button
                  type="button"
                  onClick={() => startTour(0)}
                  className="dash-btn-secondary"
                >
                  <Compass className="w-4 h-4" style={{ color: "var(--dash-green)" }} />
                  <span>Guided Tour</span>
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* Clean Top Control Strip: Active Run Dropdown + Run Action Buttons */}
              <section className="dash-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <label
                    htmlFor="active-run-selector"
                    className="font-mono text-[11px] uppercase tracking-wider font-semibold dash-text-subtle shrink-0 hidden sm:inline"
                  >
                    Active Run
                  </label>
                  <select
                    id="active-run-selector"
                    value={selectedRun.id}
                    onChange={(e) => {
                      setSelectedRunId(e.target.value);
                      setStepsExpanded(false);
                    }}
                    className="dash-input py-2 text-[13px] font-medium cursor-pointer"
                  >
                    {groupedRuns.hiveMind.length > 0 && (
                      <optgroup label="Hive-Minds">
                        {groupedRuns.hiveMind.map((r) => (
                          <option key={r.id} value={r.id}>
                            [{getRunStatusMeta(r.status).shortTag}] {r.agentName}
                            {r.repoSnapshot ? ` · ${r.repoSnapshot.fullName}` : ""}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {groupedRuns.swarm.length > 0 && (
                      <optgroup label="Swarms">
                        {groupedRuns.swarm.map((r) => (
                          <option key={r.id} value={r.id}>
                            [{getRunStatusMeta(r.status).shortTag}] {r.agentName}
                            {r.repoSnapshot ? ` · ${r.repoSnapshot.fullName}` : ""}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {groupedRuns.single.length > 0 && (
                      <optgroup label="Single & Deep Agents">
                        {groupedRuns.single.map((r) => (
                          <option key={r.id} value={r.id}>
                            [{getRunStatusMeta(r.status).shortTag}] {r.agentName}
                            {r.repoSnapshot ? ` · ${r.repoSnapshot.fullName}` : ""}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {groupedRuns.graph.length > 0 && (
                      <optgroup label="Nexos Graphs">
                        {groupedRuns.graph.map((r) => (
                          <option key={r.id} value={r.id}>
                            [{getRunStatusMeta(r.status).shortTag}] {r.agentName}
                            {r.repoSnapshot ? ` · ${r.repoSnapshot.fullName}` : ""}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {/* Compact Run Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {selectedRun.status === "running" || selectedRun.status === "idle" ? (
                    <>
                      <button
                        type="button"
                        disabled={advanceBusy || Boolean(controlBusy)}
                        onClick={handleAdvanceStep}
                        className="dash-btn-primary py-2 px-3.5 text-[12px]"
                      >
                        <StepForward className="w-3.5 h-3.5" />
                        <span>{advanceBusy ? "Running Step..." : "Run Next Step"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(controlBusy) || advanceBusy}
                        onClick={() => handleControlRun("pause")}
                        className="dash-btn-secondary py-2 px-3 text-[12px]"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>{controlBusy === "pause" ? "Pausing..." : "Pause"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          selectedRun.status === "idle" || Boolean(controlBusy) || advanceBusy
                        }
                        onClick={() => handleControlRun("idle")}
                        className="dash-btn-secondary py-2 px-3 text-[12px]"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{controlBusy === "idle" ? "Setting..." : "Set Idle"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(controlBusy) || advanceBusy}
                        onClick={() => handleControlRun("complete")}
                        className="dash-btn-secondary py-2 px-3 text-[12px]"
                        style={{
                          borderColor: "var(--dash-green)",
                          color: "var(--dash-green)",
                        }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {controlBusy === "complete" ? "Finishing..." : "Finish & Summarize"}
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={Boolean(controlBusy)}
                        onClick={() => handleControlRun("resume")}
                        className="dash-btn-primary py-2 px-3.5 text-[12px]"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{controlBusy === "resume" ? "Resuming..." : "Resume"}</span>
                      </button>

                      {selectedRun.status === "paused" && (
                        <button
                          type="button"
                          disabled={Boolean(controlBusy)}
                          onClick={() => handleControlRun("complete")}
                          className="dash-btn-secondary py-2 px-3 text-[12px]"
                          style={{
                            borderColor: "var(--dash-green)",
                            color: "var(--dash-green)",
                          }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {controlBusy === "complete" ? "Finishing..." : "Finish & Summarize"}
                          </span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </section>

              {/* Two Clean Minimalistic Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT COLUMN (7/12): Real-Time Status, Worker Roster & Work Showcase */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Run Summary Card */}
                  {(() => {
                    const statusMeta = getRunStatusMeta(selectedRun.status);
                    const archMeta = getArchitectureMeta(selectedRun.architecture);
                    const ArchIcon = archMeta.icon;
                    const repoHref = selectedRun.repoSnapshot?.repoUrl || selectedRun.repoUrl;

                    return (
                      <section className="dash-card p-5 space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Explicit Status Pill */}
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold border"
                            style={{
                              backgroundColor: statusMeta.bg,
                              color: statusMeta.color,
                              borderColor: statusMeta.border,
                            }}
                          >
                            {selectedRun.status === "completed" ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  statusMeta.pulse ? "animate-pulse" : ""
                                }`}
                                style={{ backgroundColor: statusMeta.color }}
                              />
                            )}
                            <span>{statusMeta.label}</span>
                          </span>

                          {/* Architecture Badge */}
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium"
                            style={{ backgroundColor: archMeta.bg, color: archMeta.color }}
                          >
                            <ArchIcon className="w-3 h-3" />
                            <span>{archMeta.label}</span>
                          </span>

                          {/* Origin Badge */}
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[11px] border"
                            style={{
                              backgroundColor: "var(--dash-surface-2)",
                              borderColor: "var(--dash-border)",
                              color: "var(--dash-text-muted)",
                            }}
                          >
                            <Terminal className="w-3 h-3" />
                            <span>{selectedRun.originEditor || "Nexos Web Dashboard"}</span>
                          </span>

                          {/* Clickable GitHub Repo Badge */}
                          {selectedRun.repoSnapshot ? (
                            <a
                              href={repoHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium border transition-opacity hover:opacity-85"
                              style={{
                                backgroundColor: "var(--dash-accent-bg)",
                                borderColor: "var(--dash-border-strong)",
                                color: "var(--dash-accent)",
                              }}
                            >
                              <GitBranch className="w-3 h-3 shrink-0" />
                              <span>
                                {selectedRun.repoSnapshot.fullName} ·{" "}
                                {formatNumber(selectedRun.repoSnapshot.fileCount)} files
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ) : repoHref ? (
                            <a
                              href={repoHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium border hover:opacity-85"
                              style={{
                                backgroundColor: "var(--dash-accent-bg)",
                                borderColor: "var(--dash-border-strong)",
                                color: "var(--dash-accent)",
                              }}
                            >
                              <GitBranch className="w-3 h-3 shrink-0" />
                              <span className="truncate max-w-[220px]">{repoHref}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ) : null}
                        </div>

                        <div className="space-y-1">
                          <h2 className="font-display text-[18px] font-semibold tracking-tight">
                            {selectedRun.agentName}
                          </h2>
                          <p className="text-[14px] dash-text-muted leading-relaxed">
                            {selectedRun.objective}
                          </p>
                        </div>

                        {/* Compact 3-Stat Inline Row */}
                        <div
                          className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3.5 border-t"
                          style={{ borderColor: "var(--dash-border)" }}
                        >
                          <div className="space-y-0.5">
                            <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                              Live Cost
                            </div>
                            <div className="font-mono text-[14.5px] font-semibold">
                              {formatRunCost(selectedRun.totalCostUsd)}
                              {(selectedRun.totalSavedUsd || 0) > 0 && (
                                <span
                                  className="ml-2 text-[11px] font-medium"
                                  style={{ color: "var(--dash-green)" }}
                                >
                                  saved {formatRunCost(selectedRun.totalSavedUsd)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-0.5">
                            <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                              Tokens
                            </div>
                            <div className="font-mono text-[13.5px] font-semibold">
                              {formatNumber(selectedRun.totalPromptTokens)} in /{" "}
                              {formatNumber(selectedRun.totalCompletionTokens)} out
                            </div>
                          </div>

                          <div className="space-y-0.5">
                            <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                              Active Models
                            </div>
                            <div className="font-mono text-[12px] font-medium truncate">
                              {selectedRunModels.length > 0
                                ? selectedRunModels.slice(0, 2).join(", ") +
                                  (selectedRunModels.length > 2
                                    ? ` +${(selectedRunModels.length - 2).toLocaleString("en-US")}`
                                    : "")
                                : "Neural Mesh"}
                            </div>
                          </div>
                        </div>
                      </section>
                    );
                  })()}

                  {/* Completed Task Bullet-Point Summary Card */}
                  {selectedRun.completionSummary && selectedRun.completionSummary.length > 0 && (
                    <section
                      className="rounded-2xl border p-5 space-y-3"
                      style={{
                        backgroundColor: "var(--dash-green-bg)",
                        borderColor: "var(--dash-green)",
                      }}
                    >
                      <div
                        className="flex items-center gap-2 font-display text-[15.5px] font-semibold"
                        style={{ color: "var(--dash-green)" }}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>What Was Done — Task Summary</span>
                      </div>
                      <ul
                        className="list-disc pl-5 space-y-1.5 text-[13.5px] leading-relaxed"
                        style={{ color: "var(--dash-text)" }}
                      >
                        {selectedRun.completionSummary.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Live Agents / Workers Status List */}
                  <section className="dash-card p-5 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-[15.5px] font-semibold tracking-tight">
                        {selectedRun.workers.length === 1
                          ? "Active Agent & Live Work"
                          : `Live Workers (${selectedRun.workers.length.toLocaleString("en-US")})`}
                      </h3>
                      <span className="font-mono text-[11px] dash-text-subtle">
                        {selectedRun.workers
                          .filter((w) => w.status === "working")
                          .length.toLocaleString("en-US")}{" "}
                        working ·{" "}
                        {selectedRun.workers
                          .filter((w) => w.status === "idle" || w.status === "waiting")
                          .length.toLocaleString("en-US")}{" "}
                        idle ·{" "}
                        {selectedRun.workers
                          .filter((w) => w.status === "completed")
                          .length.toLocaleString("en-US")}{" "}
                        done
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {selectedRun.workers.map((worker) => {
                        const wMeta = getWorkerStatusMeta(worker.status);
                        const expanded = isWorkerExpanded(selectedRun.id, worker.id);
                        const hasOutput = Boolean(worker.workOutput && worker.workOutput.trim());
                        const activityText =
                          worker.currentTask && worker.currentTask.trim()
                            ? worker.currentTask
                            : worker.status === "idle" || worker.status === "waiting"
                            ? "Idle — ready for next instruction"
                            : "Standing by";

                        return (
                          <div key={worker.id} className="dash-card-muted p-3.5 sm:p-4 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="text-[14px] font-semibold">{worker.name}</span>

                                {worker.isLeader && (
                                  <span
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold"
                                    style={{
                                      backgroundColor: "var(--dash-purple-bg)",
                                      color: "var(--dash-purple)",
                                    }}
                                  >
                                    <Crown className="w-2.5 h-2.5" />
                                    <span>Leader / Queen</span>
                                  </span>
                                )}

                                {/* Explicit Worker Status Badge */}
                                <span
                                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold border"
                                  style={{
                                    backgroundColor: wMeta.bg,
                                    color: wMeta.color,
                                    borderColor: wMeta.border,
                                  }}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      wMeta.pulse ? "animate-pulse" : ""
                                    }`}
                                    style={{ backgroundColor: wMeta.color }}
                                  />
                                  <span>{wMeta.label}</span>
                                </span>
                              </div>

                              {/* Active Model & Provider Pill */}
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[10.5px] shrink-0"
                                style={{
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: "var(--dash-text-muted)",
                                }}
                              >
                                <span style={{ color: "var(--dash-accent)" }}>
                                  {getProviderLabel(worker.provider)}
                                </span>
                                <span>·</span>
                                <span>{worker.model}</span>
                              </span>
                            </div>

                            <p className="text-[13px] dash-text-muted leading-snug">
                              {activityText}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                              <div className="flex items-center gap-3 font-mono text-[11px] dash-text-subtle">
                                <span className="capitalize">{worker.role}</span>
                                {(worker.promptTokens > 0 || worker.completionTokens > 0) && (
                                  <span>
                                    {formatNumber(worker.promptTokens + worker.completionTokens)}{" "}
                                    tok
                                  </span>
                                )}
                                {worker.costUsd > 0 && (
                                  <span>{formatRunCost(worker.costUsd)}</span>
                                )}
                              </div>

                              {hasOutput ? (
                                <button
                                  type="button"
                                  onClick={() => toggleWorkerExpanded(selectedRun.id, worker.id)}
                                  className="inline-flex items-center gap-1 font-mono text-[11.5px] font-semibold hover:underline"
                                  style={{ color: "var(--dash-accent)" }}
                                >
                                  <span>{expanded ? "Hide Work" : "Show Work"}</span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                      expanded ? "rotate-180" : ""
                                    }`}
                                  />
                                </button>
                              ) : (
                                <span className="font-mono text-[11px] dash-text-subtle">
                                  Awaiting output
                                </span>
                              )}
                            </div>

                            {hasOutput && expanded && (
                              <div
                                className="rounded-xl border p-3.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words"
                                style={{
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: "var(--dash-text)",
                                }}
                              >
                                {worker.workOutput}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Saved Work Artifacts Dropdowns */}
                  {selectedRun.artifacts && selectedRun.artifacts.length > 0 && (
                    <section className="dash-card p-5 space-y-3">
                      <h3 className="font-display text-[15.5px] font-semibold tracking-tight">
                        Saved Work Artifacts ({selectedRun.artifacts.length.toLocaleString("en-US")}
                        )
                      </h3>

                      <div className="space-y-2">
                        {selectedRun.artifacts.map((art) => {
                          const ArtIcon = getArtifactIcon(art.kind);
                          const isOpen = Boolean(expandedArtifacts[art.id]);
                          const isCopied = copiedArtifactId === art.id;

                          return (
                            <div
                              key={art.id}
                              className="rounded-xl border overflow-hidden"
                              style={{
                                backgroundColor: "var(--dash-surface-2)",
                                borderColor: "var(--dash-border)",
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedArtifacts((prev) => ({
                                    ...prev,
                                    [art.id]: !prev[art.id],
                                  }))
                                }
                                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <ArtIcon
                                    className="w-4 h-4 shrink-0"
                                    style={{ color: "var(--dash-accent)" }}
                                  />
                                  <div className="min-w-0">
                                    <div className="text-[13px] font-semibold truncate">
                                      {art.title}
                                    </div>
                                    <div className="font-mono text-[10.5px] dash-text-subtle truncate">
                                      {art.workerName}
                                      {art.filePath ? ` · ${art.filePath}` : ""} · {art.model}
                                    </div>
                                  </div>
                                </div>
                                <ChevronRight
                                  className={`w-4 h-4 shrink-0 dash-text-subtle transition-transform ${
                                    isOpen ? "rotate-90" : ""
                                  }`}
                                />
                              </button>

                              {isOpen && (
                                <div
                                  className="px-3.5 pb-3.5 pt-2.5 border-t space-y-2"
                                  style={{
                                    borderColor: "var(--dash-border)",
                                    backgroundColor: "var(--dash-surface)",
                                  }}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                                      {art.kind} · {formatShortTime(art.createdAt)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyArtifact(art)}
                                      className="inline-flex items-center gap-1 font-mono text-[11px] hover:underline"
                                      style={{
                                        color: isCopied
                                          ? "var(--dash-green)"
                                          : "var(--dash-accent)",
                                      }}
                                    >
                                      {isCopied ? (
                                        <>
                                          <Check className="w-3 h-3" />
                                          <span>Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3 h-3" />
                                          <span>Copy</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <pre
                                    className={`text-[12.5px] leading-relaxed whitespace-pre-wrap break-words ${
                                      art.kind === "code" || art.kind === "diff"
                                        ? "dash-code p-3.5 text-[12px]"
                                        : "font-sans"
                                    }`}
                                  >
                                    {art.content}
                                  </pre>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Collapsible Activity Log Dropdown (Closed by Default) */}
                  <section className="dash-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setStepsExpanded((v) => !v)}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-display text-[14.5px] font-semibold">
                          Steps ({selectedRun.steps.length.toLocaleString("en-US")})
                        </span>
                        {!stepsExpanded && selectedRun.steps[0] && (
                          <span className="text-[12.5px] dash-text-subtle truncate">
                            · Latest: {selectedRun.steps[0].workerName} — {selectedRun.steps[0].action}
                          </span>
                        )}
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 dash-text-subtle transition-transform duration-150 ${
                          stepsExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {stepsExpanded && (
                      <div
                        className="px-5 pb-5 pt-3 border-t space-y-2.5"
                        style={{ borderColor: "var(--dash-border)" }}
                      >
                        {selectedRun.steps.length === 0 ? (
                          <p className="text-[13px] dash-text-muted">No execution steps logged yet.</p>
                        ) : (
                          selectedRun.steps.map((step, idx) => {
                            const stepNum = selectedRun.steps.length - idx;
                            const stepTok = (step.promptTokens || 0) + (step.completionTokens || 0);
                            return (
                              <div key={step.id} className="dash-card-muted p-3 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-1.5 text-[13px] min-w-0">
                                    <span className="font-mono text-[10.5px] dash-text-subtle">
                                      #{stepNum.toLocaleString("en-US")}
                                    </span>
                                    <span className="font-semibold">{step.workerName}</span>
                                    <span className="dash-text-subtle">·</span>
                                    <span className="dash-text-muted break-words">{step.action}</span>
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

                                <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] dash-text-subtle">
                                  <span style={{ color: "var(--dash-accent)" }}>{step.model}</span>
                                  {step.engramHit && (
                                    <span style={{ color: "var(--dash-green)" }}>
                                      · Reflex Cache $0
                                    </span>
                                  )}
                                  <span>· {formatNumber(stepTok)} tok</span>
                                  <span>· {formatRunCost(step.costUsd)}</span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </section>
                </div>

                {/* RIGHT COLUMN (5/12): Real-Time Instruction Chat */}
                <aside className="lg:col-span-5 dash-card p-5 flex flex-col space-y-4 lg:sticky lg:top-20">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MessageSquare
                        className="w-4 h-4 shrink-0"
                        style={{ color: "var(--dash-accent)" }}
                      />
                      <h3 className="font-display text-[16px] font-semibold tracking-tight">
                        Real-Time Instructions
                      </h3>
                    </div>
                    <p className="text-[12.5px] dash-text-muted leading-snug">
                      Guide the whole group, the Hive-Mind Leader, or any individual agent live.
                    </p>
                  </div>

                  {/* Target + Connected LLM Selectors */}
                  <div className="grid grid-cols-1 gap-2.5">
                    <div className="space-y-1">
                      <label
                        htmlFor="steer-target-select"
                        className="block font-mono text-[10.5px] uppercase tracking-wider font-semibold dash-text-subtle"
                      >
                        Send to
                      </label>
                      <select
                        id="steer-target-select"
                        value={effectiveSteerTarget}
                        onChange={(e) => setSteerTargetRaw(e.target.value)}
                        className="dash-input py-2 text-[12.5px] cursor-pointer"
                      >
                        {chatTargetOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="steer-provider-select"
                        className="block font-mono text-[10.5px] uppercase tracking-wider font-semibold dash-text-subtle"
                      >
                        Model
                      </label>
                      <select
                        id="steer-provider-select"
                        value={steerProvider}
                        onChange={(e) => setSteerProvider(e.target.value)}
                        className="dash-input py-2 text-[12.5px] cursor-pointer"
                      >
                        <option value="">
                          Auto (
                          {enabledLlmProviders.length > 0
                            ? "Connected Providers"
                            : "Neural Mesh"}
                          )
                        </option>
                        {enabledLlmProviders.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label} · {p.defaultModel}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Scrollable Chat Feed */}
                  <div
                    ref={chatScrollRef}
                    className="rounded-xl border p-3.5 space-y-3 min-h-[220px] max-h-[360px] overflow-y-auto"
                    style={{
                      backgroundColor: "var(--dash-surface-2)",
                      borderColor: "var(--dash-border)",
                    }}
                  >
                    {activeRunMessages.length === 0 ? (
                      <div className="h-[180px] flex flex-col items-center justify-center text-center px-3 space-y-1.5">
                        <Sparkles
                          className="w-5 h-5"
                          style={{ color: "var(--dash-accent)" }}
                        />
                        <p className="text-[13px] font-medium">Ready for live instructions</p>
                        <p className="text-[12px] dash-text-subtle max-w-xs">
                          Messages sent here immediately update the selected worker or swarm and
                          return live work output.
                        </p>
                      </div>
                    ) : (
                      activeRunMessages.map((msg) => {
                        const isUser = msg.sender === "user";
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                          >
                            <div
                              className="max-w-[92%] rounded-xl border px-3.5 py-2.5 space-y-1"
                              style={{
                                backgroundColor: isUser
                                  ? "var(--dash-accent-bg)"
                                  : "var(--dash-surface)",
                                borderColor: isUser
                                  ? "var(--dash-border-strong)"
                                  : "var(--dash-border)",
                                color: "var(--dash-text)",
                              }}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] dash-text-subtle">
                                <span
                                  className="font-semibold"
                                  style={{
                                    color: isUser ? "var(--dash-accent)" : "var(--dash-text-muted)",
                                  }}
                                >
                                  {msg.senderLabel}
                                </span>
                                <span>{formatShortTime(msg.timestamp)}</span>
                              </div>
                              <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                                {msg.content}
                              </p>
                              {!isUser && (msg.routedModel || msg.costUsd !== undefined) && (
                                <div className="flex flex-wrap items-center gap-2 pt-0.5 font-mono text-[10px] dash-text-subtle">
                                  {msg.routedModel && (
                                    <span style={{ color: "var(--dash-accent)" }}>
                                      {msg.routedModel}
                                    </span>
                                  )}
                                  {msg.costUsd !== undefined && (
                                    <span>· {formatRunCost(msg.costUsd)}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* 3 Quick Instruction Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_INSTRUCTION_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={steeringBusy}
                        onClick={() => handleSendInstruction(chip)}
                        className="px-2.5 py-1 rounded-full border text-[11.5px] transition-colors text-left"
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

                  {/* Instruction Input & Submit */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendInstruction();
                    }}
                    className="space-y-2.5"
                  >
                    <textarea
                      rows={2}
                      value={steerInput}
                      onChange={(e) => setSteerInput(e.target.value)}
                      placeholder="Give a live instruction (e.g., inspect auth middleware for race conditions)..."
                      className="dash-input resize-none text-[13px]"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendInstruction();
                        }
                      }}
                    />
                    <button
                      type="submit"
                      disabled={steeringBusy || !steerInput.trim()}
                      className="dash-btn-primary w-full py-2.5 text-[12.5px]"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{steeringBusy ? "Sending..." : "Send Instruction"}</span>
                    </button>
                  </form>
                </aside>
              </div>
            </>
          )}
        </div>
      )}

      {/* ========================================================================
          VIEW 2 — RUN ON REPO (Launch Single/Deep Agent, Swarm, or Hive-Mind)
          ======================================================================== */}
      {activeView === "launch" && (
        <section className="max-w-3xl mx-auto dash-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-semibold tracking-tight">
                Run on GitHub Repo
              </h2>
              <p className="text-[13.5px] dash-text-muted mt-0.5">
                Start an existing or new Single/Deep Agent, Swarm, or Hive-Mind live right here.
              </p>
            </div>

            {/* Clean Segmented Toggle: Use Existing vs Create New & Launch */}
            <div
              className="inline-flex items-center p-1 rounded-xl border self-start"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
              }}
            >
              <button
                type="button"
                disabled={data.agents.length === 0}
                onClick={() => setLaunchMode("existing")}
                className="px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all disabled:opacity-45"
                style={{
                  backgroundColor:
                    effectiveLaunchMode === "existing" ? "var(--dash-surface)" : "transparent",
                  color:
                    effectiveLaunchMode === "existing"
                      ? "var(--dash-text)"
                      : "var(--dash-text-muted)",
                }}
              >
                Use Existing
              </button>
              <button
                type="button"
                onClick={() => setLaunchMode("new")}
                className="px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all"
                style={{
                  backgroundColor:
                    effectiveLaunchMode === "new" ? "var(--dash-surface)" : "transparent",
                  color:
                    effectiveLaunchMode === "new" ? "var(--dash-text)" : "var(--dash-text-muted)",
                }}
              >
                Create New &amp; Launch
              </button>
            </div>
          </div>

          <form onSubmit={handleLaunchOnRepo} className="space-y-5">
            {effectiveLaunchMode === "existing" ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="launch-existing-agent"
                  className="block text-[13px] font-medium"
                >
                  Select Agent, Swarm, or Hive-Mind
                </label>
                <select
                  id="launch-existing-agent"
                  value={effectiveLaunchAgentId}
                  onChange={(e) => setLaunchAgentId(e.target.value)}
                  className="dash-input cursor-pointer"
                >
                  {data.agents.map((ag) => {
                    const arch = getArchitectureMeta(ag.architecture);
                    const count = ag.workerCount || ag.subAgents?.length || 1;
                    return (
                      <option key={ag.id} value={ag.id}>
                        {ag.name} · {arch.label} ({count.toLocaleString("en-US")}{" "}
                        {count === 1 ? "worker" : "workers"})
                      </option>
                    );
                  })}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="launch-new-type" className="block text-[13px] font-medium">
                    Type
                  </label>
                  <select
                    id="launch-new-type"
                    value={newArchitecture}
                    onChange={(e) =>
                      setNewArchitecture(e.target.value as DashboardAgent["architecture"])
                    }
                    className="dash-input cursor-pointer"
                  >
                    <option value="swarm">Swarm</option>
                    <option value="hive-mind">Hive-Mind</option>
                    <option value="deep-agent">Single / Deep Agent</option>
                    <option value="nexos-graph">Nexos Graph</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="launch-new-name" className="block text-[13px] font-medium">
                    Name
                  </label>
                  <input
                    id="launch-new-name"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Security & Bug Audit Swarm"
                    className="dash-input"
                  />
                </div>

                {newArchitecture !== "deep-agent" && (
                  <div className="space-y-1.5">
                    <label htmlFor="launch-worker-count" className="block text-[13px] font-medium">
                      Worker Count
                    </label>
                    <select
                      id="launch-worker-count"
                      value={newWorkerCount}
                      onChange={(e) => setNewWorkerCount(Number(e.target.value))}
                      className="dash-input cursor-pointer"
                    >
                      {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          {n.toLocaleString("en-US")} Specialist Workers
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div
                  className={`space-y-1.5 ${
                    newArchitecture === "deep-agent" ? "sm:col-span-2" : ""
                  }`}
                >
                  <label htmlFor="launch-topology" className="block text-[13px] font-medium">
                    Topology
                  </label>
                  <select
                    id="launch-topology"
                    value={newTopology}
                    onChange={(e) => setNewTopology(e.target.value as SwarmTopology)}
                    className="dash-input cursor-pointer"
                  >
                    {SWARM_TOPOLOGIES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.scale})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11.5px] dash-text-subtle">{selectedTopologySpec.summary}</p>
                </div>
              </div>
            )}

            {/* GitHub Repository Input + Optional Branch & Private Token */}
            <div className="space-y-2.5">
              <div className="space-y-1.5">
                <label htmlFor="launch-repo-url" className="block text-[13px] font-medium">
                  GitHub Repository URL{" "}
                  <span className="font-normal dash-text-subtle">(optional)</span>
                </label>
                <input
                  id="launch-repo-url"
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo"
                  className="dash-input"
                />
              </div>

              <button
                type="button"
                onClick={() => setRepoOptionsOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono text-[11.5px] dash-text-muted hover:underline"
              >
                <span>Branch &amp; Private Repo Token (Optional)</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    repoOptionsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {repoOptionsOpen && (
                <div className="dash-card-muted p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label htmlFor="launch-repo-branch" className="block text-[12px] font-medium">
                        Branch
                      </label>
                      <input
                        id="launch-repo-branch"
                        type="text"
                        value={repoBranch}
                        onChange={(e) => setRepoBranch(e.target.value)}
                        placeholder="main (auto-detected if blank)"
                        className="dash-input py-2 text-[12.5px]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="launch-repo-token" className="block text-[12px] font-medium">
                        GitHub Personal Access Token
                      </label>
                      <input
                        id="launch-repo-token"
                        type="password"
                        autoComplete="off"
                        value={githubToken}
                        onChange={(e) => setGithubToken(e.target.value)}
                        placeholder="ghp_... or github_pat_..."
                        className="dash-input py-2 text-[12.5px]"
                      />
                    </div>
                  </div>
                  <p className="text-[11.5px] dash-text-subtle">
                    Used one-time to fetch your private repository files for this run — never saved
                    or logged.
                  </p>
                </div>
              )}
            </div>

            {/* Task / Mission Textarea + 4 Preset Chips */}
            <div className="space-y-2">
              <label htmlFor="launch-mission" className="block text-[13px] font-medium">
                Task / Mission
              </label>
              <textarea
                id="launch-mission"
                rows={3}
                value={missionText}
                onChange={(e) => setMissionText(e.target.value)}
                placeholder="Describe what you want your agent, swarm, or hive-mind to inspect, fix, or build..."
                className="dash-input resize-y"
              />
              <div className="flex flex-wrap gap-1.5">
                {REPO_MISSION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMissionText(preset)}
                    className="px-2.5 py-1 rounded-full border text-[11.5px] transition-colors"
                    style={{
                      backgroundColor:
                        missionText === preset ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                      borderColor:
                        missionText === preset ? "var(--dash-accent)" : "var(--dash-border)",
                      color:
                        missionText === preset ? "var(--dash-accent)" : "var(--dash-text-muted)",
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Active LLM Routing Preview (Strictly connected providers only) */}
            {routingPlan.connectedProviderCount === 0 ? (
              <div
                className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                style={{
                  backgroundColor: "var(--dash-amber-bg)",
                  borderColor: "var(--dash-amber)",
                }}
              >
                <div className="space-y-0.5">
                  <div
                    className="text-[13px] font-semibold"
                    style={{ color: "var(--dash-amber)" }}
                  >
                    No external LLM API connected
                  </div>
                  <p className="text-[12px] dash-text-muted">
                    You can still index the repo with Neural Mesh, or connect your LLM APIs in Setup
                    for live model reasoning.
                  </p>
                </div>
                <Link
                  href="/dashboard/setup#llm-providers"
                  className="dash-btn-secondary py-1.5 px-3 text-[12px] shrink-0"
                >
                  <span>Connect in Setup →</span>
                </Link>
              </div>
            ) : (
              <div className="dash-card-muted p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                    <span className="text-[12.5px] font-semibold">
                      Active LLM Routing ({routingPlan.connectedProviderNames.join(", ")})
                    </span>
                    {routingPlan.connectedProviderCount >= 2 && (
                      <span
                        className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold"
                        style={{
                          backgroundColor: "var(--dash-green-bg)",
                          color: "var(--dash-green)",
                        }}
                      >
                        -{routingPlan.estimatedSavingsPct.toLocaleString("en-US")}% est.
                      </span>
                    )}
                  </div>

                  {enabledLlmProviders.length > 1 && (
                    <select
                      aria-label="Preferred LLM provider"
                      value={launchProvider}
                      onChange={(e) => setLaunchProvider(e.target.value)}
                      className="rounded-lg border px-2.5 py-1 font-mono text-[11px] cursor-pointer"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text)",
                      }}
                    >
                      <option value="">Auto Route (All Connected)</option>
                      {enabledLlmProviders.map((p) => (
                        <option key={p.id} value={p.id}>
                          Prefer {p.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {routingPlan.tiers.map((slot) => (
                    <div
                      key={slot.tier}
                      className="rounded-lg border px-3 py-2 space-y-0.5"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase dash-text-subtle">
                        <span>{slot.tier}</span>
                        <span style={{ color: "var(--dash-accent)" }}>
                          {slot.model.providerShortName}
                        </span>
                      </div>
                      <div className="font-mono text-[12px] font-medium truncate">
                        {slot.model.modelId}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveView("live")}
                className="dash-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" disabled={launchingRun} className="dash-btn-primary px-5 py-2.5">
                <Rocket className="w-4 h-4" />
                <span>{launchingRun ? "Launching & Running..." : "Launch & Run Live →"}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ========================================================================
          VIEW 3 — TASK HISTORY (Saved Work Archive & Bullet-Point Summaries)
          ======================================================================== */}
      {activeView === "history" && (
        <div className="space-y-5">
          {/* Clean 3-Control Filter Bar */}
          <section className="dash-card p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="history-type-filter" className="sr-only">
                Filter by type
              </label>
              <select
                id="history-type-filter"
                value={historyTypeFilter}
                onChange={(e) => setHistoryTypeFilter(e.target.value)}
                className="dash-input py-2 text-[13px] cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="deep-agent">Single / Deep Agents</option>
                <option value="swarm">Swarms</option>
                <option value="hive-mind">Hive-Minds</option>
                <option value="nexos-graph">Nexos Graphs</option>
              </select>
            </div>

            <div>
              <label htmlFor="history-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="history-status-filter"
                value={historyStatusFilter}
                onChange={(e) => setHistoryStatusFilter(e.target.value)}
                className="dash-input py-2 text-[13px] cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="running">Working / Running</option>
                <option value="idle_paused">Idle / Paused</option>
              </select>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 dash-text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search mission, agent, or GitHub repo..."
                className="dash-input py-2 pl-9 text-[13px]"
              />
            </div>
          </section>

          {filteredHistoryRuns.length === 0 ? (
            <section className="dash-card p-10 text-center max-w-xl mx-auto space-y-3">
              <History className="w-7 h-7 mx-auto dash-text-subtle" />
              <h3 className="font-display text-[17px] font-semibold">No matching saved runs</h3>
              <p className="text-[13.5px] dash-text-muted">
                Adjust your filters or start a new agent or swarm task to build your saved history.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setActiveView("launch")}
                  className="dash-btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  <span>Start New Task</span>
                </button>
              </div>
            </section>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Run List (5/12) */}
              <div className="lg:col-span-5 space-y-2.5">
                {filteredHistoryRuns.map((run) => {
                  const statusMeta = getRunStatusMeta(run.status);
                  const archMeta = getArchitectureMeta(run.architecture);
                  const ArchIcon = archMeta.icon;
                  const models = getActiveModelsForRun(run);
                  const isSelected = selectedHistoryRun?.id === run.id;

                  return (
                    <button
                      key={run.id}
                      type="button"
                      onClick={() => setSelectedHistoryId(run.id)}
                      className="w-full text-left rounded-2xl border p-4 space-y-2 transition-all"
                      style={{
                        backgroundColor: isSelected
                          ? "var(--dash-accent-bg)"
                          : "var(--dash-surface)",
                        borderColor: isSelected ? "var(--dash-accent)" : "var(--dash-border)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold border"
                            style={{
                              backgroundColor: statusMeta.bg,
                              color: statusMeta.color,
                              borderColor: statusMeta.border,
                            }}
                          >
                            {statusMeta.label}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-medium"
                            style={{ backgroundColor: archMeta.bg, color: archMeta.color }}
                          >
                            <ArchIcon className="w-2.5 h-2.5" />
                            <span>{archMeta.label}</span>
                          </span>
                        </div>
                        <span className="font-mono text-[10.5px] dash-text-subtle">
                          {formatDateTime(run.completedAt || run.updatedAt || run.startedAt)}
                        </span>
                      </div>

                      <div>
                        <div className="text-[14.5px] font-semibold leading-snug">
                          {run.agentName}
                        </div>
                        <p className="text-[12.5px] dash-text-muted line-clamp-2 mt-0.5">
                          {run.objective}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] dash-text-subtle">
                        <span className="truncate max-w-[200px]">
                          {run.repoSnapshot
                            ? run.repoSnapshot.fullName
                            : models[0] || "Neural Mesh"}
                        </span>
                        <span className="font-semibold" style={{ color: "var(--dash-text)" }}>
                          {formatRunCost(run.totalCostUsd)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Saved Reference Report (7/12) */}
              {selectedHistoryRun && (() => {
                const statusMeta = getRunStatusMeta(selectedHistoryRun.status);
                const archMeta = getArchitectureMeta(selectedHistoryRun.architecture);
                const ArchIcon = archMeta.icon;
                const bullets = buildFallbackHistoryBullets(selectedHistoryRun);
                const models = getActiveModelsForRun(selectedHistoryRun);
                const workersWithOutput = (selectedHistoryRun.workers || []).filter(
                  (w) => w.workOutput && w.workOutput.trim()
                );

                return (
                  <article className="lg:col-span-7 dash-card p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border"
                            style={{
                              backgroundColor: statusMeta.bg,
                              color: statusMeta.color,
                              borderColor: statusMeta.border,
                            }}
                          >
                            {statusMeta.label}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-medium"
                            style={{ backgroundColor: archMeta.bg, color: archMeta.color }}
                          >
                            <ArchIcon className="w-3 h-3" />
                            <span>{archMeta.label}</span>
                          </span>
                          {selectedHistoryRun.repoSnapshot && (
                            <a
                              href={selectedHistoryRun.repoSnapshot.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium hover:underline"
                              style={{ color: "var(--dash-accent)" }}
                            >
                              <GitBranch className="w-3 h-3" />
                              <span>{selectedHistoryRun.repoSnapshot.fullName}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <h3 className="font-display text-[19px] font-semibold tracking-tight">
                          {selectedHistoryRun.agentName}
                        </h3>
                        <p className="text-[13.5px] dash-text-muted leading-relaxed">
                          {selectedHistoryRun.objective}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRunId(selectedHistoryRun.id);
                          setActiveView("live");
                        }}
                        className="dash-btn-primary py-2 px-3.5 text-[12px] shrink-0 self-start"
                      >
                        <span>Open in Live Activity / Send Follow-Up →</span>
                      </button>
                    </div>

                    {/* Compact Saved Metadata Row */}
                    <div
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 border-y font-mono text-[12px]"
                      style={{ borderColor: "var(--dash-border)" }}
                    >
                      <div>
                        <span className="block text-[10px] uppercase dash-text-subtle">
                          Recorded
                        </span>
                        <span>
                          {formatDateTime(
                            selectedHistoryRun.completedAt ||
                              selectedHistoryRun.updatedAt ||
                              selectedHistoryRun.startedAt
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase dash-text-subtle">
                          Models Used
                        </span>
                        <span className="truncate block">
                          {models.length > 0 ? models.join(", ") : "Neural Mesh"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase dash-text-subtle">
                          Total Cost &amp; Tokens
                        </span>
                        <span>
                          {formatRunCost(selectedHistoryRun.totalCostUsd)} ·{" "}
                          {formatNumber(
                            (selectedHistoryRun.totalPromptTokens || 0) +
                              (selectedHistoryRun.totalCompletionTokens || 0)
                          )}{" "}
                          tok
                        </span>
                      </div>
                    </div>

                    {/* Bullet-Point Summary (What It Did) */}
                    <div
                      className="rounded-xl border p-4 space-y-2.5"
                      style={{
                        backgroundColor: "var(--dash-green-bg)",
                        borderColor: "var(--dash-green)",
                      }}
                    >
                      <div
                        className="flex items-center gap-2 font-display text-[14.5px] font-semibold"
                        style={{ color: "var(--dash-green)" }}
                      >
                        <ListChecks className="w-4 h-4 shrink-0" />
                        <span>What It Did — Bullet-Point Summary</span>
                      </div>
                      <ul
                        className="list-disc pl-5 space-y-1.5 text-[13.5px] leading-relaxed"
                        style={{ color: "var(--dash-text)" }}
                      >
                        {bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Expandable Saved Work Artifacts & Worker Outputs */}
                    {((selectedHistoryRun.artifacts && selectedHistoryRun.artifacts.length > 0) ||
                      workersWithOutput.length > 0) && (
                      <div className="space-y-2.5">
                        <h4 className="font-display text-[14.5px] font-semibold">
                          Saved Work Artifacts &amp; Worker Outputs
                        </h4>

                        {(selectedHistoryRun.artifacts || []).map((art) => {
                          const key = `art:${art.id}`;
                          const open = Boolean(expandedHistoryItems[key]);
                          const ArtIcon = getArtifactIcon(art.kind);
                          return (
                            <div
                              key={art.id}
                              className="rounded-xl border overflow-hidden"
                              style={{
                                backgroundColor: "var(--dash-surface-2)",
                                borderColor: "var(--dash-border)",
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedHistoryItems((prev) => ({
                                    ...prev,
                                    [key]: !prev[key],
                                  }))
                                }
                                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <ArtIcon
                                    className="w-3.5 h-3.5 shrink-0"
                                    style={{ color: "var(--dash-accent)" }}
                                  />
                                  <span className="text-[13px] font-medium truncate">
                                    {art.title}
                                  </span>
                                  <span className="font-mono text-[10.5px] dash-text-subtle hidden sm:inline">
                                    · {art.model}
                                  </span>
                                </div>
                                <ChevronRight
                                  className={`w-4 h-4 shrink-0 dash-text-subtle transition-transform ${
                                    open ? "rotate-90" : ""
                                  }`}
                                />
                              </button>
                              {open && (
                                <div
                                  className="px-3.5 py-3 border-t text-[13px] leading-relaxed whitespace-pre-wrap break-words"
                                  style={{
                                    backgroundColor: "var(--dash-surface)",
                                    borderColor: "var(--dash-border)",
                                  }}
                                >
                                  {art.content}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {workersWithOutput.map((w) => {
                          const key = `worker:${selectedHistoryRun.id}:${w.id}`;
                          const open = Boolean(expandedHistoryItems[key]);
                          return (
                            <div
                              key={w.id}
                              className="rounded-xl border overflow-hidden"
                              style={{
                                backgroundColor: "var(--dash-surface-2)",
                                borderColor: "var(--dash-border)",
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedHistoryItems((prev) => ({
                                    ...prev,
                                    [key]: !prev[key],
                                  }))
                                }
                                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <Bot
                                    className="w-3.5 h-3.5 shrink-0"
                                    style={{ color: "var(--dash-green)" }}
                                  />
                                  <span className="text-[13px] font-medium truncate">
                                    {w.name} ({w.role})
                                  </span>
                                  <span className="font-mono text-[10.5px] dash-text-subtle hidden sm:inline">
                                    · {w.model}
                                  </span>
                                </div>
                                <ChevronRight
                                  className={`w-4 h-4 shrink-0 dash-text-subtle transition-transform ${
                                    open ? "rotate-90" : ""
                                  }`}
                                />
                              </button>
                              {open && (
                                <div
                                  className="px-3.5 py-3 border-t text-[13px] leading-relaxed whitespace-pre-wrap break-words"
                                  style={{
                                    backgroundColor: "var(--dash-surface)",
                                    borderColor: "var(--dash-border)",
                                  }}
                                >
                                  {w.workOutput}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
