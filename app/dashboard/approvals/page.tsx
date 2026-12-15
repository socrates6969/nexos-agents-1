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
  Clock,
  Cpu,
  Crown,
  Database,
  DollarSign,
  GitMerge,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  MessageSquare,
  Plus,
  Radio,
  RefreshCw,
  Rocket,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  User,
  Users,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import {
  type AgentChatMessage,
  type ApprovalRequest,
  type PublicConnectedLlmProvider,
  type SwarmRunRecord,
} from "@/lib/platform-types";

type ApprovalFilter = "pending" | "approved" | "rejected" | "all";

interface SendChatResponse {
  ok: boolean;
  messages: AgentChatMessage[];
  usedLiveLlm?: boolean;
  neuralMeshAnalysis?: {
    engramHit: boolean;
    routedModel: string;
    savingsPct: number;
    hazards: { id: string; severity: string; mitigation: string }[];
  };
}

interface SteerSwarmResponse {
  ok: boolean;
  swarmRun?: SwarmRunRecord;
  swarmRuns?: SwarmRunRecord[];
  messages?: AgentChatMessage[];
  usedLiveLlm?: boolean;
}

const ACTION_TYPE_META: Record<
  ApprovalRequest["actionType"],
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  deploy: { label: "Deploy", icon: Rocket },
  database_mutation: { label: "Database Mutation", icon: Database },
  spend_override: { label: "Spend Override", icon: DollarSign },
  code_merge: { label: "Code Merge", icon: GitMerge },
  external_api: { label: "External API", icon: Globe },
  refund: { label: "Refund", icon: RotateCcw },
};

const QUICK_PROMPTS = [
  "Find saved solution for our auth bug",
  "Route this refactor to the cheapest model",
  "Check hazards before deploy",
  "Sync status to Antigravity MCP",
];

const SWARM_QUICK_PROMPTS = [
  "Report live worker status & remaining subtasks",
  "Route next step through the lowest-cost model",
  "Check ObstaclePredictor hazards before applying edits",
  "Pause after current verification step for review",
];

const SIMULATION_PRESETS: {
  label: string;
  title: string;
  actionType: ApprovalRequest["actionType"];
  riskLevel: ApprovalRequest["riskLevel"];
  estimatedCostUsd: string;
  summary: string;
  payloadPreview: string;
}[] = [
  {
    label: "Prod Deploy (High)",
    title: "Deploy Billing API v2.14 to Production Cluster",
    actionType: "deploy",
    riskLevel: "high",
    estimatedCostUsd: "0.18",
    summary:
      "All 18 Firecracker integration tests passed. Swarm requests human approval before rolling zero-downtime deployment to prod-us-east.",
    payloadPreview:
      "kubectl rollout restart deploy/billing-api -n production --revision=214",
  },
  {
    label: "DB Migration (Critical)",
    title: "Run Schema Migration: Add Idempotency Index on invoices",
    actionType: "database_mutation",
    riskLevel: "critical",
    estimatedCostUsd: "1.45",
    summary:
      "Creates a concurrent unique index on invoices(org_id, idempotency_key) to prevent duplicate webhook retries under high load.",
    payloadPreview:
      "CREATE UNIQUE INDEX CONCURRENTLY idx_invoices_idemp ON invoices (org_id, idempotency_key);",
  },
  {
    label: "Budget Override (Medium)",
    title: "Raise Daily Benchmark Routing Cap by $45.00",
    actionType: "spend_override",
    riskLevel: "medium",
    estimatedCostUsd: "45.00",
    summary:
      "Security evaluation suite needs temporary burst quota for flagship formal verification pass across 120 pull requests.",
    payloadPreview:
      "nexos.gateway.setBurstCap({ scope: 'sec-eval', deltaUsd: 45.0, ttlHours: 6 })",
  },
];

function formatTimestamp(iso?: string): string {
  if (!iso) return "Just now";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatUsd(amount: number, digits = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function riskStyle(risk: ApprovalRequest["riskLevel"]): {
  bg: string;
  fg: string;
  border: string;
  label: string;
} {
  switch (risk) {
    case "critical":
      return {
        bg: "var(--dash-red-bg)",
        fg: "var(--dash-red)",
        border: "var(--dash-red)",
        label: "Critical Risk",
      };
    case "high":
      return {
        bg: "var(--dash-amber-bg)",
        fg: "var(--dash-amber)",
        border: "var(--dash-amber)",
        label: "High Risk",
      };
    case "medium":
      return {
        bg: "var(--dash-accent-bg)",
        fg: "var(--dash-accent)",
        border: "var(--dash-accent)",
        label: "Medium Risk",
      };
    case "low":
    default:
      return {
        bg: "var(--dash-green-bg)",
        fg: "var(--dash-green)",
        border: "var(--dash-green)",
        label: "Low Risk",
      };
  }
}

function statusStyle(status: ApprovalRequest["status"]): {
  bg: string;
  fg: string;
  label: string;
} {
  if (status === "approved") {
    return { bg: "var(--dash-green-bg)", fg: "var(--dash-green)", label: "Approved" };
  }
  if (status === "rejected") {
    return { bg: "var(--dash-red-bg)", fg: "var(--dash-red)", label: "Rejected" };
  }
  return { bg: "var(--dash-amber-bg)", fg: "var(--dash-amber)", label: "Pending Review" };
}

function swarmStatusStyle(status: SwarmRunRecord["status"]): {
  bg: string;
  fg: string;
  border: string;
  label: string;
} {
  switch (status) {
    case "running":
      return {
        bg: "var(--dash-green-bg)",
        fg: "var(--dash-green)",
        border: "var(--dash-green)",
        label: "Running Live",
      };
    case "awaiting_approval":
      return {
        bg: "var(--dash-amber-bg)",
        fg: "var(--dash-amber)",
        border: "var(--dash-amber)",
        label: "Awaiting Approval",
      };
    case "paused":
      return {
        bg: "var(--dash-amber-bg)",
        fg: "var(--dash-amber)",
        border: "var(--dash-amber)",
        label: "Paused",
      };
    case "idle":
      return {
        bg: "var(--dash-surface-2)",
        fg: "var(--dash-text-muted)",
        border: "var(--dash-border-strong)",
        label: "Idle",
      };
    case "completed":
    default:
      return {
        bg: "var(--dash-accent-bg)",
        fg: "var(--dash-accent)",
        border: "var(--dash-accent)",
        label: "Completed",
      };
  }
}

function messageMatchesSwarmRun(msg: AgentChatMessage, run: SwarmRunRecord): boolean {
  if (msg.agentId === run.id || msg.content.includes(run.id)) return true;
  if (run.agentId && msg.agentId === run.agentId) {
    const tagMatch = msg.content.match(/\[SWARM (run_[^\]]+)\]/);
    if (tagMatch && tagMatch[1] !== run.id) return false;
    return true;
  }
  return false;
}

export default function ApprovalsAndChatPage() {
  const { data, syncing, refresh, postAction, showToast, activeRoleSpec } = useDashboard();
  const roleSpec = activeRoleSpec;

  // Approvals state
  const [filter, setFilter] = useState<ApprovalFilter>("pending");
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Simulate Approval mini-form state
  const [simOpen, setSimOpen] = useState(false);
  const [simSubmitting, setSimSubmitting] = useState(false);
  const [simAgentId, setSimAgentId] = useState<string>("neural-mesh");
  const [simTitle, setSimTitle] = useState(SIMULATION_PRESETS[0].title);
  const [simActionType, setSimActionType] = useState<ApprovalRequest["actionType"]>(
    SIMULATION_PRESETS[0].actionType
  );
  const [simRiskLevel, setSimRiskLevel] = useState<ApprovalRequest["riskLevel"]>(
    SIMULATION_PRESETS[0].riskLevel
  );
  const [simCost, setSimCost] = useState(SIMULATION_PRESETS[0].estimatedCostUsd);
  const [simSummary, setSimSummary] = useState(SIMULATION_PRESETS[0].summary);
  const [simPayload, setSimPayload] = useState(SIMULATION_PRESETS[0].payloadPreview);

  // Chat state
  const [selectedChannel, setSelectedChannel] = useState<string>("neural-mesh");
  const [steerTarget, setSteerTarget] = useState<string>("all");
  const [preferredProvider, setPreferredProvider] = useState<string>("auto");
  const [showAllChannels, setShowAllChannels] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>("");
  const [sendingChat, setSendingChat] = useState<boolean>(false);
  const [lastQueuedFeedback, setLastQueuedFeedback] = useState<{
    channelName: string;
    targetLabel?: string;
    routedModel?: string;
    savingsPct?: number;
    engramHit?: boolean;
    isSwarmRun?: boolean;
    originEditor?: string;
    usedLiveLlm?: boolean;
    at: string;
  } | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Read ?runId= or ?agentId= safely from window.location.search on mount for static prerender compatibility
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlRunId = params.get("runId");
      const urlAgentId = params.get("agentId");
      if (urlRunId && urlRunId.trim()) {
        setSelectedChannel(urlRunId.trim());
        setShowAllChannels(false);
      } else if (urlAgentId && urlAgentId.trim()) {
        setSelectedChannel(urlAgentId.trim());
        setShowAllChannels(false);
      }
    } catch {
      // Ignore URL parsing issues
    }
  }, []);

  // Keep simulation agent synced to first workspace agent once loaded if still default
  useEffect(() => {
    if (simAgentId === "neural-mesh" && data.agents.length > 0) {
      setSimAgentId(data.agents[0].id);
    }
  }, [data.agents, simAgentId]);

  const approvalCounts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const a of data.approvals) {
      if (a.status === "pending") pending += 1;
      else if (a.status === "approved") approved += 1;
      else if (a.status === "rejected") rejected += 1;
    }
    return { pending, approved, rejected, all: data.approvals.length };
  }, [data.approvals]);

  const filteredApprovals = useMemo(() => {
    if (filter === "all") return data.approvals;
    return data.approvals.filter((a) => a.status === filter);
  }, [data.approvals, filter]);

  const sortedSwarmRuns = useMemo(() => {
    const rank: Record<SwarmRunRecord["status"], number> = {
      running: 0,
      awaiting_approval: 1,
      paused: 2,
      idle: 3,
      completed: 4,
    };
    return [...data.swarmRuns].sort((a, b) => rank[a.status] - rank[b.status]);
  }, [data.swarmRuns]);

  const runningSwarmsCount = useMemo(
    () => data.swarmRuns.filter((r) => r.status === "running").length,
    [data.swarmRuns]
  );

  const activeSwarmRun: SwarmRunRecord | null = useMemo(() => {
    return data.swarmRuns.find((r) => r.id === selectedChannel) || null;
  }, [data.swarmRuns, selectedChannel]);

  const steerTargetOptions = useMemo(() => {
    if (!activeSwarmRun) {
      return {
        defaultValue: "all",
        primaryOptions: [] as { value: string; label: string }[],
        workerOptions: [] as { value: string; label: string }[],
      };
    }

    const workers = activeSwarmRun.workers || [];
    const leaderWorker = workers.find((w) => w.isLeader);

    if (activeSwarmRun.architecture === "hive-mind") {
      const nonLeaderWorkers = leaderWorker
        ? workers.filter((w) => w.id !== leaderWorker.id)
        : workers;
      return {
        defaultValue: "leader",
        primaryOptions: [
          {
            value: "leader",
            label: leaderWorker
              ? `Hive-Mind Leader (Queen) — ${leaderWorker.name}`
              : "Hive-Mind Leader (Queen)",
          },
          {
            value: "all",
            label: `Entire Hive-Mind (${workers.length.toLocaleString("en-US")} ${
              workers.length === 1 ? "agent" : "agents"
            })`,
          },
        ],
        workerOptions: nonLeaderWorkers.map((w) => ({
          value: `worker:${w.id}`,
          label: `${w.name} (${w.role} · ${w.status})`,
        })),
      };
    }

    if (activeSwarmRun.architecture === "deep-agent" && workers.length <= 1) {
      const singleWorker = workers[0];
      const directValue = singleWorker ? `worker:${singleWorker.id}` : "all";
      return {
        defaultValue: directValue,
        primaryOptions: [
          {
            value: directValue,
            label: singleWorker
              ? `${singleWorker.name} (Direct Agent · ${singleWorker.status})`
              : `${activeSwarmRun.agentName} (Direct Agent)`,
          },
        ],
        workerOptions: [],
      };
    }

    if (activeSwarmRun.architecture === "deep-agent") {
      return {
        defaultValue: "all",
        primaryOptions: [
          {
            value: "all",
            label: `${activeSwarmRun.agentName} (Direct Agent · ${workers.length.toLocaleString("en-US")} units)`,
          },
        ],
        workerOptions: workers.map((w) => ({
          value: `worker:${w.id}`,
          label: `${w.name} (${w.role} · ${w.status})`,
        })),
      };
    }

    // Swarm or multi-node Nexos Graph
    return {
      defaultValue: "all",
      primaryOptions: [
        {
          value: "all",
          label: `Entire Swarm (${workers.length.toLocaleString("en-US")} ${
            workers.length === 1 ? "worker" : "workers"
          })`,
        },
      ],
      workerOptions: workers.map((w) => ({
        value: `worker:${w.id}`,
        label: `${w.name} (${w.role} · ${w.status})`,
      })),
    };
  }, [activeSwarmRun]);

  useEffect(() => {
    if (!activeSwarmRun) return;
    const validValues = new Set([
      ...steerTargetOptions.primaryOptions.map((o) => o.value),
      ...steerTargetOptions.workerOptions.map((o) => o.value),
    ]);
    if (!validValues.has(steerTarget)) {
      setSteerTarget(steerTargetOptions.defaultValue);
    }
  }, [activeSwarmRun, steerTargetOptions, steerTarget]);

  // Reset to architecture default whenever switching to a different live run
  useEffect(() => {
    if (!activeSwarmRun) return;
    setSteerTarget(steerTargetOptions.defaultValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSwarmRun?.id]);

  const resolvedSteerTarget = useMemo(() => {
    if (!activeSwarmRun) {
      return {
        targetScope: "all" as "all" | "leader" | "worker",
        targetWorkerId: undefined as string | undefined,
        displayLabel: "",
      };
    }
    const workers = activeSwarmRun.workers || [];
    const leaderWorker = workers.find((w) => w.isLeader);

    if (steerTarget === "leader" && activeSwarmRun.architecture === "hive-mind") {
      return {
        targetScope: "leader" as const,
        targetWorkerId: leaderWorker?.id,
        displayLabel: leaderWorker
          ? `Hive-Mind Leader (Queen) — ${leaderWorker.name}`
          : "Hive-Mind Leader (Queen)",
      };
    }

    if (steerTarget.startsWith("worker:")) {
      const wid = steerTarget.slice("worker:".length);
      const matched = workers.find((w) => w.id === wid);
      if (matched) {
        return {
          targetScope: "worker" as const,
          targetWorkerId: matched.id,
          displayLabel:
            activeSwarmRun.architecture === "deep-agent" && workers.length <= 1
              ? `${matched.name} (Direct Agent)`
              : matched.name,
        };
      }
    }

    return {
      targetScope: "all" as const,
      targetWorkerId: undefined,
      displayLabel:
        activeSwarmRun.architecture === "hive-mind"
          ? "Entire Hive-Mind"
          : activeSwarmRun.architecture === "deep-agent"
          ? `${activeSwarmRun.agentName} (Direct Agent)`
          : "Entire Swarm",
    };
  }, [activeSwarmRun, steerTarget]);

  const enabledLlmProviders: PublicConnectedLlmProvider[] = useMemo(
    () => data.llmProviders.filter((p) => p.enabled),
    [data.llmProviders]
  );

  const selectedProviderObj: PublicConnectedLlmProvider | null = useMemo(() => {
    if (preferredProvider === "auto") return null;
    return enabledLlmProviders.find((p) => p.id === preferredProvider) || null;
  }, [preferredProvider, enabledLlmProviders]);

  useEffect(() => {
    if (
      preferredProvider !== "auto" &&
      !enabledLlmProviders.some((p) => p.id === preferredProvider)
    ) {
      setPreferredProvider("auto");
    }
  }, [preferredProvider, enabledLlmProviders]);

  const channels = useMemo(() => {
    const base: {
      id: string;
      name: string;
      subtitle: string;
      architecture: string;
      status: "running" | "paused" | "deploying";
    }[] = [
      {
        id: "neural-mesh",
        name: "Nexos Neural Mesh Core",
        subtitle: "Hebbwise Router · 1,541 Programs",
        architecture: "neural-mesh",
        status: "running",
      },
    ];
    for (const ag of data.agents) {
      base.push({
        id: ag.id,
        name: ag.name,
        subtitle: `${ag.architecture}${ag.topology ? ` · ${ag.topology}` : ""}`,
        architecture: ag.architecture,
        status: ag.status,
      });
    }
    return base;
  }, [data.agents]);

  const activeChannelObj = useMemo(() => {
    if (activeSwarmRun) {
      return {
        id: activeSwarmRun.id,
        name: activeSwarmRun.agentName,
        subtitle: `${activeSwarmRun.originEditor} · ${activeSwarmRun.workers.length.toLocaleString("en-US")} workers`,
        architecture: activeSwarmRun.architecture,
        status: activeSwarmRun.status === "paused" ? ("paused" as const) : ("running" as const),
      };
    }
    return (
      channels.find((c) => c.id === selectedChannel) || {
        id: selectedChannel,
        name:
          selectedChannel === "neural-mesh"
            ? "Nexos Neural Mesh Core"
            : data.agents.find((a) => a.id === selectedChannel)?.name || "Selected Agent",
        subtitle: "Connected MCP Channel",
        architecture: "agent",
        status: "running" as const,
      }
    );
  }, [activeSwarmRun, channels, selectedChannel, data.agents]);

  const messageCountsByChannel = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of data.messages) {
      counts[m.agentId] = (counts[m.agentId] || 0) + 1;
    }
    for (const run of data.swarmRuns) {
      counts[run.id] = data.messages.filter((m) => messageMatchesSwarmRun(m, run)).length;
    }
    return counts;
  }, [data.messages, data.swarmRuns]);

  const visibleMessages = useMemo(() => {
    if (showAllChannels) return data.messages;
    if (activeSwarmRun) {
      return data.messages.filter((m) => messageMatchesSwarmRun(m, activeSwarmRun));
    }
    return data.messages.filter((m) => m.agentId === selectedChannel);
  }, [data.messages, selectedChannel, showAllChannels, activeSwarmRun]);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [visibleMessages.length, selectedChannel, showAllChannels]);

  const applyPreset = (preset: (typeof SIMULATION_PRESETS)[number]) => {
    setSimTitle(preset.title);
    setSimActionType(preset.actionType);
    setSimRiskLevel(preset.riskLevel);
    setSimCost(preset.estimatedCostUsd);
    setSimSummary(preset.summary);
    setSimPayload(preset.payloadPreview);
  };

  const handleCreateSimulatedApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simTitle.trim()) {
      showToast("Please enter an approval title.", "err");
      return;
    }
    setSimSubmitting(true);
    const parsedCost = Number(simCost);
    const res = await postAction("create_approval", {
      agentId: simAgentId,
      title: simTitle.trim(),
      actionType: simActionType,
      riskLevel: simRiskLevel,
      summary: simSummary.trim() || "Agent requested human sign-off before execution.",
      estimatedCostUsd: Number.isFinite(parsedCost) && parsedCost >= 0 ? parsedCost : 0,
      payloadPreview: simPayload.trim() || "mcp://tools/call",
    });
    setSimSubmitting(false);
    if (res.ok) {
      showToast("Simulated agent approval request added to queue.");
      setFilter("pending");
      setSimOpen(false);
    }
  };

  const handleResolveApproval = async (
    item: ApprovalRequest,
    decision: "approved" | "rejected"
  ) => {
    setResolvingId(item.id);
    const note = (notesById[item.id] || "").trim();
    const res = await postAction("resolve_approval", {
      id: item.id,
      decision,
      note: note || undefined,
    });
    setResolvingId(null);
    if (res.ok) {
      showToast(
        `${decision === "approved" ? "Approved" : "Rejected"}: ${item.title} — synced to MCP inbox.`
      );
      setNotesById((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  };

  const sendMessageContent = async (rawContent: string) => {
    const content = rawContent.trim();
    if (!content || sendingChat) return;
    if (!roleSpec.permissions.chatAndInvokeAgents) {
      showToast(
        `Tier '${roleSpec.label}' does not have permission to send commands to agents.`,
        "err"
      );
      return;
    }
    setSendingChat(true);
    const providerPayload =
      preferredProvider !== "auto" && selectedProviderObj
        ? { preferredProvider: selectedProviderObj.id }
        : {};

    if (activeSwarmRun) {
      const res = await postAction<SteerSwarmResponse>("steer_swarm_run", {
        runId: activeSwarmRun.id,
        message: content,
        targetScope: resolvedSteerTarget.targetScope,
        targetWorkerId: resolvedSteerTarget.targetWorkerId,
        preferredProvider: selectedProviderObj?.id,
      });
      setSendingChat(false);
      if (res.ok) {
        setChatInput("");
        const latestReply = res.data?.messages?.slice(-1)[0];
        setLastQueuedFeedback({
          channelName: activeSwarmRun.agentName,
          targetLabel: resolvedSteerTarget.displayLabel,
          routedModel: latestReply?.routedModel,
          savingsPct: latestReply?.tokensSavedPct,
          engramHit: !res.data?.usedLiveLlm && latestReply?.costUsd === 0,
          isSwarmRun: true,
          originEditor: activeSwarmRun.originEditor,
          usedLiveLlm: Boolean(res.data?.usedLiveLlm),
          at: new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
        });
        showToast(
          `Sent instruction to ${resolvedSteerTarget.displayLabel} in "${activeSwarmRun.agentName}" (${activeSwarmRun.originEditor}).`
        );
      }
      return;
    }

    const res = await postAction<SendChatResponse>("send_chat", {
      agentId: selectedChannel,
      content,
      ...providerPayload,
    });
    setSendingChat(false);
    if (res.ok) {
      setChatInput("");
      const analysis = res.data?.neuralMeshAnalysis;
      const latestReply = res.data?.messages?.slice(-1)[0];
      setLastQueuedFeedback({
        channelName: activeChannelObj.name,
        routedModel: res.data?.usedLiveLlm
          ? latestReply?.routedModel || analysis?.routedModel
          : analysis?.routedModel,
        savingsPct: res.data?.usedLiveLlm
          ? latestReply?.tokensSavedPct ?? analysis?.savingsPct
          : analysis?.savingsPct,
        engramHit: !res.data?.usedLiveLlm && Boolean(analysis?.engramHit),
        isSwarmRun: false,
        usedLiveLlm: Boolean(res.data?.usedLiveLlm),
        at: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      });
      showToast(`Sent to ${activeChannelObj.name} & queued in nexos_agent_inbox.`);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessageContent(chatInput);
  };

  const roleAuthoritySummary =
    roleSpec.permissions.approveCriticalActions && roleSpec.permissions.approveOperationalActions
      ? roleSpec.permissions.chatAndInvokeAgents
        ? "Can approve & reject all risk levels (Critical, High, Medium, Low) and send live commands."
        : "Can approve & reject all risk levels (Critical, High, Medium, Low). Agent chat is disabled for this tier."
      : roleSpec.permissions.approveCriticalActions
      ? roleSpec.permissions.chatAndInvokeAgents
        ? "Can approve High & Critical risk actions and send live commands. Operational approvals are disabled for this tier."
        : "Can approve High & Critical risk actions. Operational approvals and agent chat are disabled for this tier."
      : roleSpec.permissions.approveOperationalActions
      ? roleSpec.permissions.chatAndInvokeAgents
        ? "Can approve Medium & Low operational actions and chat with agents. High & Critical actions require Critical Approval permission."
        : "Can approve Medium & Low operational actions. High & Critical actions and agent chat are disabled for this tier."
      : roleSpec.permissions.chatAndInvokeAgents
      ? "Can chat with agents and inspect queues, but cannot resolve approval requests."
      : "Read-only compliance access: can inspect queues and traces, but cannot resolve approvals or dispatch agent commands.";

  const roleBadgeTokens = roleSpec.permissions.approveCriticalActions
    ? { bg: "var(--dash-green-bg)", fg: "var(--dash-green)", border: "var(--dash-green)" }
    : roleSpec.permissions.approveOperationalActions
    ? { bg: "var(--dash-accent-bg)", fg: "var(--dash-accent)", border: "var(--dash-accent)" }
    : { bg: "var(--dash-amber-bg)", fg: "var(--dash-amber)", border: "var(--dash-amber)" };

  return (
    <div className="space-y-6">
      {/* Page Header + Active Permission Tier Governance Banner */}
      <section className="dash-card p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--dash-accent-bg)",
                  color: "var(--dash-accent)",
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Human-in-the-Loop Governance &amp; MCP Bridge
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium"
                style={{
                  backgroundColor:
                    approvalCounts.pending > 0
                      ? "var(--dash-amber-bg)"
                      : "var(--dash-green-bg)",
                  color:
                    approvalCounts.pending > 0
                      ? "var(--dash-amber)"
                      : "var(--dash-green)",
                }}
              >
                <Clock className="w-3 h-3" />
                {approvalCounts.pending.toLocaleString("en-US")} Pending
                {runningSwarmsCount > 0
                  ? ` · ${runningSwarmsCount.toLocaleString("en-US")} Live Swarm${runningSwarmsCount === 1 ? "" : "s"}`
                  : ""}{" "}
                · {data.messages.length.toLocaleString("en-US")} Messages
              </span>
            </div>

            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">
              Approvals Queue &amp; Real-Time Agent Chat
            </h1>
            <p className="text-[14px] leading-relaxed dash-text-muted">
              Approve high-risk actions paused by your MCP agents, and communicate directly with
              any agent, swarm, hive-mind, or the Neural Mesh in real time.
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
              <span>{syncing ? "Syncing..." : "Sync Now"}</span>
            </button>
            <Link href="/dashboard/keys" className="dash-btn-secondary py-2 px-3 text-[12px]">
              <Lock className="w-3.5 h-3.5" />
              <span>Manage Roles &amp; Keys</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Acting Role Permission Tier Strip */}
        <div
          className="mt-4 rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--dash-surface-2)",
            borderColor: "var(--dash-border)",
          }}
        >
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11.5px] font-semibold border shrink-0"
              style={{
                backgroundColor: roleBadgeTokens.bg,
                color: roleBadgeTokens.fg,
                borderColor: roleBadgeTokens.border,
              }}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Active Tier: {roleSpec.label}
              {roleSpec.isBuiltIn === false ? " · Custom" : ""}
            </span>
            <p className="text-[13px] dash-text-muted">{roleAuthoritySummary}</p>
          </div>
          <Link
            href="/dashboard/keys"
            className="font-mono text-[12px] font-medium hover:underline shrink-0 inline-flex items-center gap-1"
            style={{ color: "var(--dash-accent)" }}
          >
            <span>RBAC Matrix</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Main Two-Column Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (6 cols): Human-in-the-Loop Approvals Queue */}
        <section className="lg:col-span-6 space-y-4">
          <div className="dash-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-semibold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                  <span>Human-in-the-Loop Approvals Queue</span>
                </h2>
                <p className="text-[12.5px] dash-text-muted mt-0.5">
                  Paused tool calls from <code className="font-mono">nexos_request_approval</code>{" "}
                  awaiting human verification.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSimOpen((v) => !v)}
                className={
                  simOpen
                    ? "dash-btn-secondary py-2 px-3 text-[12px]"
                    : "dash-btn-primary py-2 px-3 text-[12px]"
                }
              >
                {simOpen ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Close Simulator</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Simulate Agent Approval Request</span>
                  </>
                )}
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "pending", label: "Pending", count: approvalCounts.pending },
                  { id: "approved", label: "Approved", count: approvalCounts.approved },
                  { id: "rejected", label: "Rejected", count: approvalCounts.rejected },
                  { id: "all", label: "All", count: approvalCounts.all },
                ] as { id: ApprovalFilter; label: string; count: number }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[12px] font-medium border transition-colors"
                    style={{
                      backgroundColor: active ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                      borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                      color: active ? "var(--dash-accent)" : "var(--dash-text-muted)",
                    }}
                  >
                    <span>{tab.label}</span>
                    <span
                      className="px-1.5 py-0.5 rounded-full text-[10.5px] leading-none"
                      style={{
                        backgroundColor: active ? "var(--dash-surface)" : "var(--dash-border)",
                        color: active ? "var(--dash-accent)" : "var(--dash-text)",
                      }}
                    >
                      {tab.count.toLocaleString("en-US")}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Expandable Simulate Agent Approval Request Mini-Form */}
            {simOpen && (
              <form
                onSubmit={handleCreateSimulatedApproval}
                className="dash-card-muted p-4 space-y-3.5"
                style={{ borderColor: "var(--dash-border-strong)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <span className="font-mono text-[12px] font-semibold uppercase tracking-wider">
                      Test Governance Flow · Simulate MCP Pause
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {SIMULATION_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className="px-2 py-1 rounded-md font-mono text-[10.5px] border transition-colors"
                        style={{
                          backgroundColor: "var(--dash-surface)",
                          borderColor: "var(--dash-border)",
                          color: "var(--dash-text-muted)",
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="sim-agent"
                      className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                    >
                      Requesting Agent
                    </label>
                    <select
                      id="sim-agent"
                      value={simAgentId}
                      onChange={(e) => setSimAgentId(e.target.value)}
                      className="dash-input"
                    >
                      {data.agents.map((ag) => (
                        <option key={ag.id} value={ag.id}>
                          {ag.name}
                        </option>
                      ))}
                      <option value="neural-mesh">Nexos Neural Mesh</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="sim-cost"
                      className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                    >
                      Estimated Cost (USD)
                    </label>
                    <input
                      id="sim-cost"
                      type="number"
                      step="0.01"
                      min="0"
                      value={simCost}
                      onChange={(e) => setSimCost(e.target.value)}
                      className="dash-input"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sim-title"
                    className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                  >
                    Approval Title
                  </label>
                  <input
                    id="sim-title"
                    type="text"
                    required
                    value={simTitle}
                    onChange={(e) => setSimTitle(e.target.value)}
                    className="dash-input"
                    placeholder="e.g., Deploy payment gateway patch to production"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="sim-type"
                      className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                    >
                      Action Type
                    </label>
                    <select
                      id="sim-type"
                      value={simActionType}
                      onChange={(e) =>
                        setSimActionType(e.target.value as ApprovalRequest["actionType"])
                      }
                      className="dash-input"
                    >
                      <option value="deploy">Deploy</option>
                      <option value="database_mutation">Database Mutation</option>
                      <option value="spend_override">Spend Override</option>
                      <option value="code_merge">Code Merge</option>
                      <option value="external_api">External API</option>
                      <option value="refund">Refund</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="sim-risk"
                      className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                    >
                      Risk Level
                    </label>
                    <select
                      id="sim-risk"
                      value={simRiskLevel}
                      onChange={(e) =>
                        setSimRiskLevel(e.target.value as ApprovalRequest["riskLevel"])
                      }
                      className="dash-input"
                    >
                      <option value="critical">Critical (Owner / Admin)</option>
                      <option value="high">High (Owner / Admin)</option>
                      <option value="medium">Medium (Operational)</option>
                      <option value="low">Low (Operational)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sim-summary"
                    className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                  >
                    Plain-English Summary
                  </label>
                  <textarea
                    id="sim-summary"
                    rows={2}
                    value={simSummary}
                    onChange={(e) => setSimSummary(e.target.value)}
                    className="dash-input resize-y"
                    placeholder="Explain why the agent paused and what will happen upon approval..."
                  />
                </div>

                <div>
                  <label
                    htmlFor="sim-payload"
                    className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                  >
                    Command / Payload Preview
                  </label>
                  <input
                    id="sim-payload"
                    type="text"
                    value={simPayload}
                    onChange={(e) => setSimPayload(e.target.value)}
                    className="dash-input font-mono text-[12.5px]"
                    placeholder="mcp://tools/call ..."
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSimOpen(false)}
                    className="dash-btn-secondary py-2 px-3 text-[12px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={simSubmitting}
                    className="dash-btn-primary py-2 px-3.5 text-[12px]"
                  >
                    {simSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Queuing...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Approval Request</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Approval Cards List */}
            {filteredApprovals.length === 0 ? (
              <div className="dash-card-muted p-8 text-center space-y-3">
                <CheckCircle2
                  className="w-8 h-8 mx-auto"
                  style={{ color: "var(--dash-green)" }}
                />
                <div className="space-y-1">
                  <h3 className="text-[15px] font-semibold">
                    {filter === "pending"
                      ? "All caught up — zero pending approvals"
                      : `No ${filter} approval requests`}
                  </h3>
                  <p className="text-[13px] dash-text-muted max-w-md mx-auto">
                    When connected MCP agents request sign-off on deployments, refunds, code
                    merges, or database mutations, they appear here immediately.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSimOpen(true)}
                    className="dash-btn-primary py-2 px-3 text-[12px]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Simulate Request</span>
                  </button>
                  {filter !== "all" && approvalCounts.all > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilter("all")}
                      className="dash-btn-secondary py-2 px-3 text-[12px]"
                    >
                      View All ({approvalCounts.all.toLocaleString("en-US")})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredApprovals.map((item) => {
                  const risk = riskStyle(item.riskLevel);
                  const stat = statusStyle(item.status);
                  const actionMeta = ACTION_TYPE_META[item.actionType] || {
                    label: item.actionType,
                    icon: Terminal,
                  };
                  const ActionIcon = actionMeta.icon;
                  const needsCritical =
                    item.riskLevel === "critical" || item.riskLevel === "high";
                  const canResolve = needsCritical
                    ? roleSpec.permissions.approveCriticalActions
                    : roleSpec.permissions.approveOperationalActions;
                  const isBusy = resolvingId === item.id;

                  return (
                    <article
                      key={item.id}
                      className="rounded-xl p-4 border space-y-3 transition-colors"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor:
                          item.status === "pending" && item.riskLevel === "critical"
                            ? "var(--dash-red)"
                            : "var(--dash-border)",
                      }}
                    >
                      {/* Top Badges Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold border"
                            style={{
                              backgroundColor: risk.bg,
                              color: risk.fg,
                              borderColor: risk.border,
                            }}
                          >
                            <AlertTriangle className="w-3 h-3" />
                            <span>{risk.label}</span>
                          </span>
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-medium"
                            style={{
                              backgroundColor: "var(--dash-purple-bg)",
                              color: "var(--dash-purple)",
                            }}
                          >
                            <ActionIcon className="w-3 h-3" />
                            <span>{actionMeta.label}</span>
                          </span>
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[11px] font-medium"
                            style={{
                              backgroundColor: stat.bg,
                              color: stat.fg,
                            }}
                          >
                            {stat.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 font-mono text-[11.5px]">
                          <span
                            className="px-2 py-0.5 rounded-md font-semibold"
                            style={{
                              backgroundColor: "var(--dash-surface)",
                              color: "var(--dash-text)",
                              border: "1px solid var(--dash-border)",
                            }}
                          >
                            Est. {formatUsd(item.estimatedCostUsd)}
                          </span>
                        </div>
                      </div>

                      {/* Title & Requesting Agent */}
                      <div className="space-y-1">
                        <h3 className="text-[15.5px] font-semibold leading-snug">{item.title}</h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] dash-text-subtle font-mono">
                          <span className="inline-flex items-center gap-1">
                            <Bot className="w-3.5 h-3.5" style={{ color: "var(--dash-accent)" }} />
                            <span style={{ color: "var(--dash-text-muted)" }}>
                              {item.agentName}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatTimestamp(item.requestedAt)}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChannel(item.agentId);
                              setShowAllChannels(false);
                            }}
                            className="hover:underline inline-flex items-center gap-1"
                            style={{ color: "var(--dash-accent)" }}
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>Open Chat</span>
                          </button>
                        </div>
                      </div>

                      {/* Plain-English Summary */}
                      <p className="text-[13.5px] leading-relaxed dash-text-muted">
                        {item.summary}
                      </p>

                      {/* Payload Preview */}
                      <div className="dash-code px-3 py-2.5 text-[12px] overflow-x-auto">
                        <div className="text-[10px] uppercase tracking-wider opacity-60 mb-1">
                          Payload / Command Preview
                        </div>
                        <pre className="whitespace-pre-wrap break-all leading-relaxed">
                          {item.payloadPreview}
                        </pre>
                      </div>

                      {/* Pending Controls vs Resolved Record */}
                      {item.status === "pending" ? (
                        <div
                          className="pt-2.5 border-t space-y-2.5"
                          style={{ borderColor: "var(--dash-border)" }}
                        >
                          <input
                            type="text"
                            value={notesById[item.id] || ""}
                            onChange={(e) =>
                              setNotesById((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            disabled={!canResolve || isBusy}
                            placeholder="Optional reviewer note (sent to agent & logged in audit trail)..."
                            className="dash-input text-[13px] py-2"
                          />

                          {!canResolve ? (
                            <div
                              className="rounded-lg px-3 py-2 text-[12px] font-mono flex flex-wrap items-center justify-between gap-2 border"
                              style={{
                                backgroundColor: "var(--dash-amber-bg)",
                                borderColor: "var(--dash-amber)",
                                color: "var(--dash-amber)",
                              }}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {needsCritical
                                    ? `Tier '${roleSpec.label}' cannot resolve ${item.riskLevel}-risk actions (Critical Approval permission required).`
                                    : `Tier '${roleSpec.label}' does not have operational approval permission.`}
                                </span>
                              </span>
                              <Link href="/dashboard/keys" className="underline font-semibold">
                                View Roles →
                              </Link>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleResolveApproval(item, "approved")}
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg font-mono text-[12.5px] font-semibold border transition-all cursor-pointer disabled:opacity-50"
                                style={{
                                  backgroundColor: "var(--dash-green-bg)",
                                  borderColor: "var(--dash-green)",
                                  color: "var(--dash-green)",
                                }}
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Check className="w-3.5 h-3.5" />
                                )}
                                <span>Approve Action</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleResolveApproval(item, "rejected")}
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg font-mono text-[12.5px] font-semibold border transition-all cursor-pointer disabled:opacity-50"
                                style={{
                                  backgroundColor: "var(--dash-red-bg)",
                                  borderColor: "var(--dash-red)",
                                  color: "var(--dash-red)",
                                }}
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5" />
                                )}
                                <span>Reject Action</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div
                          className="rounded-lg p-3 border text-[12.5px] space-y-1"
                          style={{
                            backgroundColor:
                              item.status === "approved"
                                ? "var(--dash-green-bg)"
                                : "var(--dash-red-bg)",
                            borderColor:
                              item.status === "approved"
                                ? "var(--dash-green)"
                                : "var(--dash-red)",
                            color:
                              item.status === "approved"
                                ? "var(--dash-green)"
                                : "var(--dash-red)",
                          }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] font-semibold">
                            <span className="inline-flex items-center gap-1.5">
                              {item.status === "approved" ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {item.status === "approved" ? "Approved" : "Rejected"} by{" "}
                                {item.resolvedBy || "Workspace Reviewer"}
                              </span>
                            </span>
                            <span>{formatTimestamp(item.resolvedAt)}</span>
                          </div>
                          {item.note && (
                            <p className="text-[12.5px] opacity-95">Note: {item.note}</p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN (6 cols): Real-Time Bidirectional Agent & Neural Mesh Chat */}
        <section className="lg:col-span-6">
          <div className="dash-card flex flex-col overflow-hidden">
            {/* Chat Header */}
            <div
              className="p-5 border-b space-y-3.5"
              style={{ borderColor: "var(--dash-border)" }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[17px] font-semibold flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <span>Real-Time Agent &amp; Neural Mesh Chat</span>
                  </h2>
                  <p className="text-[12.5px] dash-text-muted mt-0.5">
                    Bidirectional bridge synced with Antigravity &amp; external LLMs via{" "}
                    <code className="font-mono">nexos_agent_inbox</code>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllChannels((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[11.5px] font-medium border transition-colors shrink-0"
                  style={{
                    backgroundColor: showAllChannels
                      ? "var(--dash-purple-bg)"
                      : "var(--dash-surface-2)",
                    borderColor: showAllChannels ? "var(--dash-purple)" : "var(--dash-border)",
                    color: showAllChannels ? "var(--dash-purple)" : "var(--dash-text-muted)",
                  }}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>{showAllChannels ? "Showing All Channels" : "All Channels"}</span>
                </button>
              </div>

              {/* Channel Selector Dropdown + Quick Pills */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="chat-channel-select"
                    className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle shrink-0"
                  >
                    Target:
                  </label>
                  <select
                    id="chat-channel-select"
                    value={selectedChannel}
                    onChange={(e) => {
                      setSelectedChannel(e.target.value);
                      setShowAllChannels(false);
                    }}
                    className="dash-input py-1.5 text-[13px] cursor-pointer"
                  >
                    {sortedSwarmRuns.length > 0 && (
                      <optgroup label="Live Active Swarms (Connected via MCP)">
                        {sortedSwarmRuns.map((run) => (
                          <option key={run.id} value={run.id}>
                            ⚡ {run.agentName} — {run.originEditor} ({run.status} ·{" "}
                            {formatUsd(run.totalCostUsd, 4)})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label="Neural Mesh &amp; Workspace Agents">
                      {channels.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.name} ({ch.subtitle})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* Live Active Swarm Runs Quick Pill Strip */}
                {sortedSwarmRuns.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle flex items-center gap-1.5">
                      <Activity className="w-3 h-3" style={{ color: "var(--dash-green)" }} />
                      <span>Live Active Swarms ({sortedSwarmRuns.length.toLocaleString("en-US")})</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {sortedSwarmRuns.slice(0, 4).map((run) => {
                        const active = !showAllChannels && selectedChannel === run.id;
                        const count = messageCountsByChannel[run.id] || 0;
                        const st = swarmStatusStyle(run.status);
                        return (
                          <button
                            key={run.id}
                            type="button"
                            onClick={() => {
                              setSelectedChannel(run.id);
                              setShowAllChannels(false);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11.5px] border transition-colors max-w-full"
                            style={{
                              backgroundColor: active ? st.bg : "var(--dash-surface-2)",
                              borderColor: active ? st.border : "var(--dash-border)",
                              color: active ? st.fg : "var(--dash-text-muted)",
                            }}
                            title={`${run.agentName} (${run.originEditor}) · ${formatUsd(run.totalCostUsd, 4)}`}
                          >
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: st.fg }}
                            />
                            <span className="truncate max-w-[140px]">{run.agentName}</span>
                            <span className="opacity-75 text-[10px] truncate max-w-[88px]">
                              {run.originEditor}
                            </span>
                            <span
                              className="px-1.5 py-0.5 rounded-md text-[10px] leading-none"
                              style={{
                                backgroundColor: "var(--dash-surface)",
                                color: "var(--dash-text)",
                              }}
                            >
                              {formatUsd(run.totalCostUsd, 4)}
                            </span>
                            {count > 0 && (
                              <span
                                className="px-1.5 py-0.5 rounded-full text-[10px] leading-none"
                                style={{
                                  backgroundColor: "var(--dash-surface)",
                                  color: "var(--dash-text-subtle)",
                                }}
                              >
                                {count.toLocaleString("en-US")}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  {channels.slice(0, 6).map((ch) => {
                    const active = !showAllChannels && selectedChannel === ch.id;
                    const count = messageCountsByChannel[ch.id] || 0;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setSelectedChannel(ch.id);
                          setShowAllChannels(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11.5px] border transition-colors max-w-full"
                        style={{
                          backgroundColor: active
                            ? "var(--dash-accent-bg)"
                            : "var(--dash-surface-2)",
                          borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                          color: active ? "var(--dash-accent)" : "var(--dash-text-muted)",
                        }}
                      >
                        {ch.id === "neural-mesh" ? (
                          <Cpu className="w-3 h-3 shrink-0" />
                        ) : (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                ch.status === "paused"
                                  ? "var(--dash-amber)"
                                  : "var(--dash-green)",
                            }}
                          />
                        )}
                        <span className="truncate max-w-[180px]">{ch.name}</span>
                        {count > 0 && (
                          <span
                            className="px-1.5 py-0.5 rounded-full text-[10px] leading-none"
                            style={{
                              backgroundColor: "var(--dash-surface)",
                              color: "var(--dash-text-subtle)",
                            }}
                          >
                            {count.toLocaleString("en-US")}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Editor-Started Swarm Live Telemetry Strip in Chat Header */}
              {activeSwarmRun && (() => {
                const runStatus = swarmStatusStyle(activeSwarmRun.status);
                const totalTokens =
                  activeSwarmRun.totalPromptTokens + activeSwarmRun.totalCompletionTokens;
                return (
                  <div
                    className="dash-card-muted p-3 space-y-2 border"
                    style={{ borderColor: runStatus.border }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10.5px] font-semibold border"
                          style={{
                            backgroundColor: runStatus.bg,
                            color: runStatus.fg,
                            borderColor: runStatus.border,
                          }}
                        >
                          <Activity className="w-3 h-3" />
                          <span>{runStatus.label}</span>
                        </span>
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10.5px] font-medium"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            color: "var(--dash-text)",
                            border: "1px solid var(--dash-border)",
                          }}
                        >
                          <Terminal className="w-3 h-3" style={{ color: "var(--dash-accent)" }} />
                          <span>Origin: {activeSwarmRun.originEditor}</span>
                        </span>
                        <span className="font-mono text-[10.5px] dash-text-subtle">
                          {activeSwarmRun.workers.length.toLocaleString("en-US")} workers ·{" "}
                          {totalTokens.toLocaleString("en-US")} tokens
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        <span
                          className="px-2 py-0.5 rounded-md font-semibold"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            color: "var(--dash-text)",
                            border: "1px solid var(--dash-border)",
                          }}
                        >
                          Live Cost: {formatUsd(activeSwarmRun.totalCostUsd, 4)}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded-md font-semibold"
                          style={{
                            backgroundColor: "var(--dash-green-bg)",
                            color: "var(--dash-green)",
                          }}
                        >
                          Saved: {formatUsd(activeSwarmRun.totalSavedUsd, 4)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span className="dash-text-muted truncate">
                        <code className="font-mono text-[11px] dash-text-subtle mr-1.5">
                          {activeSwarmRun.id}
                        </code>
                        {activeSwarmRun.objective}
                      </span>
                      <span className="font-mono text-[10.5px] shrink-0" style={{ color: "var(--dash-accent)" }}>
                        Steering via nexos_swarm_communicate
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Quick Prompt Chips */}
              <div className="space-y-1.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                  {activeSwarmRun
                    ? `Live Steering (click to instruct ${resolvedSteerTarget.displayLabel})`
                    : `Quick Actions (click to send to ${activeChannelObj.name})`}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(activeSwarmRun ? SWARM_QUICK_PROMPTS : QUICK_PROMPTS).map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      disabled={sendingChat || !roleSpec.permissions.chatAndInvokeAgents}
                      onClick={() => sendMessageContent(qp)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] border transition-colors disabled:opacity-50"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text)",
                      }}
                    >
                      <Zap className="w-3 h-3 shrink-0" style={{ color: "var(--dash-accent)" }} />
                      <span>{qp}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Scrollable Chat Timeline */}
            <div
              ref={chatScrollRef}
              className="p-4 sm:p-5 space-y-3.5 overflow-y-auto"
              style={{
                minHeight: "380px",
                maxHeight: "540px",
                backgroundColor: "var(--dash-bg)",
              }}
            >
              {visibleMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-2.5">
                  <Cpu className="w-8 h-8" style={{ color: "var(--dash-accent)" }} />
                  <h3 className="text-[15px] font-semibold">
                    Start a real-time thread with {activeChannelObj.name}
                  </h3>
                  <p className="text-[13px] dash-text-muted max-w-sm">
                    Ask a question, dispatch a fix, or check pre-flight hazards. Messages route
                    through Hebbwise + Reflex Cache and sync straight to connected MCP clients.
                  </p>
                </div>
              ) : (
                visibleMessages.map((msg) => {
                  const isUser = msg.sender === "user";
                  const isMesh = msg.sender === "neural-mesh";
                  const isMcp = msg.sender === "mcp-client";

                  const badgeTokens = isUser
                    ? { bg: "var(--dash-accent-bg)", fg: "var(--dash-accent)", label: "You" }
                    : isMesh
                    ? {
                        bg: "var(--dash-purple-bg)",
                        fg: "var(--dash-purple)",
                        label: "Neural Mesh",
                      }
                    : isMcp
                    ? {
                        bg: "var(--dash-amber-bg)",
                        fg: "var(--dash-amber)",
                        label: "MCP Client",
                      }
                    : { bg: "var(--dash-green-bg)", fg: "var(--dash-green)", label: "Agent" };

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className="max-w-[92%] sm:max-w-[86%] rounded-2xl p-3.5 border space-y-2"
                        style={{
                          backgroundColor: isUser
                            ? "var(--dash-accent-bg)"
                            : "var(--dash-surface)",
                          borderColor: isUser
                            ? "var(--dash-border-strong)"
                            : isMesh
                            ? "var(--dash-purple)"
                            : isMcp
                            ? "var(--dash-amber)"
                            : "var(--dash-border)",
                        }}
                      >
                        {/* Sender Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-semibold"
                              style={{
                                backgroundColor: badgeTokens.bg,
                                color: badgeTokens.fg,
                              }}
                            >
                              {isUser ? (
                                <User className="w-3 h-3" />
                              ) : isMesh ? (
                                <Cpu className="w-3 h-3" />
                              ) : isMcp ? (
                                <Terminal className="w-3 h-3" />
                              ) : (
                                <Bot className="w-3 h-3" />
                              )}
                              <span>{badgeTokens.label}</span>
                            </span>
                            <span className="font-semibold" style={{ color: "var(--dash-text)" }}>
                              {msg.senderLabel}
                            </span>
                            {showAllChannels && (
                              <span
                                className="px-1.5 py-0.5 rounded-md text-[10px]"
                                style={{
                                  backgroundColor: "var(--dash-surface-2)",
                                  color: "var(--dash-text-subtle)",
                                }}
                              >
                                #{msg.agentName}
                              </span>
                            )}
                          </div>
                          <span className="dash-text-subtle">
                            {formatTimestamp(msg.timestamp)}
                          </span>
                        </div>

                        {/* Message Body */}
                        <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>

                        {/* Routing Telemetry & MCP Delivery Footer */}
                        {(msg.routedModel ||
                          typeof msg.tokensSavedPct === "number" ||
                          typeof msg.costUsd === "number" ||
                          typeof msg.deliveredToMcp === "boolean") && (
                          <div
                            className="pt-2 border-t flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]"
                            style={{ borderColor: "var(--dash-border)" }}
                          >
                            {msg.routedModel && (
                              <span
                                className="px-2 py-0.5 rounded-md"
                                style={{
                                  backgroundColor: "var(--dash-surface-2)",
                                  color: "var(--dash-text-muted)",
                                }}
                              >
                                Model: {msg.routedModel}
                              </span>
                            )}
                            {typeof msg.tokensSavedPct === "number" && (
                              <span
                                className="px-2 py-0.5 rounded-md font-semibold"
                                style={{
                                  backgroundColor: "var(--dash-green-bg)",
                                  color: "var(--dash-green)",
                                }}
                              >
                                -{msg.tokensSavedPct.toLocaleString("en-US")}% tokens saved
                              </span>
                            )}
                            {typeof msg.costUsd === "number" && (
                              <span
                                className="px-2 py-0.5 rounded-md"
                                style={{
                                  backgroundColor: "var(--dash-surface-2)",
                                  color: "var(--dash-text-muted)",
                                }}
                              >
                                {formatUsd(msg.costUsd, 4)}
                              </span>
                            )}
                            {typeof msg.deliveredToMcp === "boolean" && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md"
                                style={{
                                  backgroundColor: msg.deliveredToMcp
                                    ? "var(--dash-green-bg)"
                                    : "var(--dash-amber-bg)",
                                  color: msg.deliveredToMcp
                                    ? "var(--dash-green)"
                                    : "var(--dash-amber)",
                                }}
                              >
                                <Radio className="w-2.5 h-2.5" />
                                <span>
                                  {msg.deliveredToMcp
                                    ? "Delivered via MCP"
                                    : "Queued in nexos_agent_inbox"}
                                </span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Instant MCP Queue Confirmation Feedback */}
            {lastQueuedFeedback && (
              <div
                className="px-4 py-2.5 border-t flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px]"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  borderColor: "var(--dash-border)",
                  color: "var(--dash-green)",
                }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {lastQueuedFeedback.isSwarmRun ? (
                    <span>
                      Instructed{" "}
                      <strong>
                        {lastQueuedFeedback.targetLabel || lastQueuedFeedback.channelName}
                      </strong>{" "}
                      in <strong>{lastQueuedFeedback.originEditor || "MCP Editor"}</strong> via{" "}
                      <strong>nexos_swarm_communicate</strong>
                    </span>
                  ) : (
                    <span>
                      Queued for connected Antigravity / external LLM sessions via{" "}
                      <strong>nexos_agent_inbox</strong> ({lastQueuedFeedback.channelName})
                    </span>
                  )}
                </span>
                <span className="opacity-90">
                  {lastQueuedFeedback.engramHit
                    ? "⚡ Reflex Cache ($0)"
                    : lastQueuedFeedback.routedModel
                    ? `${lastQueuedFeedback.routedModel}${
                        typeof lastQueuedFeedback.savingsPct === "number"
                          ? ` · -${lastQueuedFeedback.savingsPct.toLocaleString("en-US")}%`
                          : ""
                      }`
                    : lastQueuedFeedback.at}
                </span>
              </div>
            )}

            {/* Message Composer */}
            <form
              onSubmit={handleChatSubmit}
              className="p-4 border-t space-y-2.5"
              style={{
                backgroundColor: "var(--dash-surface)",
                borderColor: "var(--dash-border)",
              }}
            >
              {!roleSpec.permissions.chatAndInvokeAgents ? (
                <div
                  className="rounded-xl p-3 border text-[12.5px] font-mono flex flex-wrap items-center justify-between gap-2"
                  style={{
                    backgroundColor: "var(--dash-amber-bg)",
                    borderColor: "var(--dash-amber)",
                    color: "var(--dash-amber)",
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>
                      Tier &lsquo;{roleSpec.label}&rsquo; cannot message agents. Switch to a tier
                      with Chat &amp; Invoke permission.
                    </span>
                  </span>
                  <Link href="/dashboard/keys" className="underline font-semibold">
                    Permissions →
                  </Link>
                </div>
              ) : (
                <>
                  {/* Target Instruction Scope (for Live Runs) + Connected BYOK LLM Provider Selector */}
                  <div
                    className="rounded-xl px-3 py-2.5 border space-y-2"
                    style={{
                      backgroundColor: "var(--dash-surface-2)",
                      borderColor: "var(--dash-border)",
                    }}
                  >
                    <div
                      className={`grid grid-cols-1 ${
                        activeSwarmRun ? "sm:grid-cols-2" : ""
                      } gap-2.5 items-end`}
                    >
                      {activeSwarmRun && (
                        <div className="space-y-1 min-w-0">
                          <label
                            htmlFor="chat-steer-target"
                            className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle"
                          >
                            {resolvedSteerTarget.targetScope === "leader" ? (
                              <Crown className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--dash-purple)" }} />
                            ) : resolvedSteerTarget.targetScope === "worker" ? (
                              <Bot className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--dash-green)" }} />
                            ) : (
                              <Users className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--dash-accent)" }} />
                            )}
                            <span>Send instruction to:</span>
                          </label>
                          <select
                            id="chat-steer-target"
                            value={steerTarget}
                            onChange={(e) => setSteerTarget(e.target.value)}
                            className="dash-input py-1.5 text-[12px] cursor-pointer w-full"
                          >
                            {steerTargetOptions.primaryOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                            {steerTargetOptions.workerOptions.length > 0 && (
                              <optgroup label="Individual Workers">
                                {steerTargetOptions.workerOptions.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </select>
                        </div>
                      )}

                      <div className={activeSwarmRun ? "space-y-1 min-w-0" : "flex items-center justify-between gap-2 min-w-0"}>
                        {activeSwarmRun ? (
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor="chat-llm-provider"
                                className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle"
                              >
                                <KeyRound className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--dash-accent)" }} />
                                <span>LLM Provider:</span>
                              </label>
                              {data.routingPlan.connectedProviderCount >= 2 && (
                                <Link
                                  href="/dashboard/setup#llm-providers"
                                  className="font-mono text-[10.5px] hover:underline shrink-0 dash-text-subtle"
                                >
                                  {data.routingPlan.connectedProviderCount.toLocaleString("en-US")} APIs →
                                </Link>
                              )}
                            </div>
                            <select
                              id="chat-llm-provider"
                              value={preferredProvider}
                              onChange={(e) => setPreferredProvider(e.target.value)}
                              className="dash-input py-1.5 text-[12px] cursor-pointer w-full"
                            >
                              <option value="auto">Auto (Connected Providers)</option>
                              {enabledLlmProviders.map((prov) => (
                                <option key={prov.id} value={prov.id}>
                                  {prov.label} ({prov.defaultModel})
                                  {prov.verified ? " · Verified" : ""}
                                </option>
                              ))}
                            </select>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <label
                                htmlFor="chat-llm-provider"
                                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider dash-text-subtle shrink-0"
                              >
                                <KeyRound className="w-3.5 h-3.5" style={{ color: "var(--dash-accent)" }} />
                                <span>LLM Provider:</span>
                              </label>
                              <select
                                id="chat-llm-provider"
                                value={preferredProvider}
                                onChange={(e) => setPreferredProvider(e.target.value)}
                                className="dash-input py-1 text-[12px] cursor-pointer min-w-0 flex-1 max-w-[280px]"
                              >
                                <option value="auto">Auto (Connected Providers)</option>
                                {enabledLlmProviders.map((prov) => (
                                  <option key={prov.id} value={prov.id}>
                                    {prov.label} ({prov.defaultModel})
                                    {prov.verified ? " · Verified" : ""}
                                  </option>
                                ))}
                              </select>
                            </div>
                            {data.routingPlan.connectedProviderCount >= 2 && (
                              <Link
                                href="/dashboard/setup#llm-providers"
                                className="font-mono text-[11px] hover:underline shrink-0 dash-text-subtle"
                              >
                                {data.routingPlan.connectedProviderCount.toLocaleString("en-US")} APIs linked →
                              </Link>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {data.routingPlan.connectedProviderCount < 2 && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11.5px]"
                        style={{ borderColor: "var(--dash-border)" }}
                      >
                        <span className="inline-flex items-center gap-1.5 dash-text-muted min-w-0">
                          <Sparkles
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: "var(--dash-amber)" }}
                          />
                          <span className="truncate">
                            {data.routingPlan.connectedProviderCount === 0
                              ? "Tip: Connect multiple LLM APIs (Gemini, Claude, OpenAI/Codex) for optimal dynamic routing."
                              : "Tip: Connect multiple LLM APIs for optimal cost & quality routing across models."}
                          </span>
                        </span>
                        <Link
                          href="/dashboard/setup#llm-providers"
                          className="font-mono text-[11px] font-semibold hover:underline shrink-0"
                          style={{ color: "var(--dash-accent)" }}
                        >
                          Connect LLM APIs →
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="flex items-end gap-2">
                    <textarea
                      rows={2}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          void sendMessageContent(chatInput);
                        }
                      }}
                      disabled={sendingChat}
                      placeholder={
                        activeSwarmRun
                          ? `Instruct ${resolvedSteerTarget.displayLabel} in "${activeSwarmRun.agentName}"... (Enter to send)`
                          : `Message ${activeChannelObj.name}... (Enter to send, Shift+Enter for new line)`
                      }
                      className="dash-input resize-none text-[13.5px]"
                    />
                    <button
                      type="submit"
                      disabled={sendingChat || !chatInput.trim()}
                      className="dash-btn-primary h-[46px] px-4 shrink-0"
                    >
                      {sendingChat ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span className="hidden sm:inline">
                        {activeSwarmRun ? "Steer" : "Send"}
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] dash-text-subtle">
                    <span>
                      {activeSwarmRun ? (
                        <>
                          Target:{" "}
                          <strong style={{ color: "var(--dash-text)" }}>
                            {resolvedSteerTarget.displayLabel}
                          </strong>{" "}
                          · {activeSwarmRun.agentName} ({activeSwarmRun.originEditor})
                        </>
                      ) : (
                        <>
                          Channel:{" "}
                          <strong style={{ color: "var(--dash-text)" }}>
                            {activeChannelObj.name}
                          </strong>
                        </>
                      )}
                    </span>
                    <span>
                      {selectedProviderObj
                        ? `Provider: ${selectedProviderObj.label} (${selectedProviderObj.defaultModel})`
                        : data.routingPlan.connectedProviderCount > 0
                        ? `Auto (${data.routingPlan.connectedProviderCount.toLocaleString("en-US")} connected provider${
                            data.routingPlan.connectedProviderCount === 1 ? "" : "s"
                          })`
                        : "Auto (Connected Providers · link APIs in Setup)"}
                    </span>
                  </div>
                </>
              )}
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
