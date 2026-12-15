"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Crown,
  GitBranch,
  Layers,
  Lock,
  Minus,
  Network,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  Workflow,
  Zap,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useDashboard, type DashboardAgent } from "@/components/dashboard/DashboardContext";
import {
  CONSENSUS_PROTOCOLS,
  QUEEN_TYPES,
  SWARM_TOPOLOGIES,
  type ConsensusProtocol,
  type QueenType,
  type SubAgentSpec,
  type SwarmTopology,
} from "@/lib/platform-types";
import { AGENT_ROLES, COMPANY_SECTORS, recommendTrainingPacks } from "@/lib/training-packs";

type ArchitectureId = DashboardAgent["architecture"];
type RoutingPolicyId = DashboardAgent["routingPolicy"];

const ARCHITECTURE_OPTIONS: {
  id: ArchitectureId;
  title: string;
  subtitle: string;
  description: string;
  scaleHint: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresHiveMind?: boolean;
}[] = [
  {
    id: "deep-agent",
    title: "Single Specialist",
    subtitle: "deep-agent",
    description: "One focused autonomous agent with Ephemeral Harness v2 tool slicing and persistent memory.",
    scaleHint: "1–3 roles",
    icon: Bot,
  },
  {
    id: "nexos-graph",
    title: "Stateful Workflow Graph",
    subtitle: "nexos-graph",
    description: "Deterministic multi-stage graph with explicit checkpoint gates, retries, and branch routing.",
    scaleHint: "2–6 roles",
    icon: Workflow,
  },
  {
    id: "swarm",
    title: "Decentralized P2P Swarm",
    subtitle: "swarm",
    description: "Leaderless peer-to-peer specialists syncing via sub-2 ms CRDT memory and parallel work-stealing.",
    scaleHint: "3–12 roles",
    icon: Network,
  },
  {
    id: "hive-mind",
    title: "Queen-Led Hive-Mind",
    subtitle: "hive-mind",
    description: "Queen-coordinated multi-specialist cluster with anti-drift consensus and dynamic load rebalancing.",
    scaleHint: "4–12 roles",
    icon: Crown,
    requiresHiveMind: true,
  },
];

const ROUTING_POLICY_OPTIONS: {
  id: RoutingPolicyId;
  label: string;
  badge: string;
  summary: string;
}[] = [
  {
    id: "auto-frontier-cascade",
    label: "Auto Frontier Cascade",
    badge: "Up to 95.6% saved",
    summary: "Reflex Cache ($0) → Gemini 4 → Claude 5.5 → GPT-6.3 Astra by task complexity.",
  },
  {
    id: "gemini-4-stack",
    label: "Gemini 4 Stack",
    badge: "Ultra-fast",
    summary: "Prioritizes Gemini 4 Hydrogen & Flash for massive context and lowest latency.",
  },
  {
    id: "claude-5-5-stack",
    label: "Claude 5.5 Stack",
    badge: "Code & audits",
    summary: "Routes coding, refactoring, and formal verification through Claude 5.5 Sonnet/Opus.",
  },
  {
    id: "gpt-astra-stack",
    label: "GPT Astra Stack",
    badge: "Deep reasoning",
    summary: "Prioritizes GPT-6.3 Astra for complex strategic synthesis and multi-step planning.",
  },
  {
    id: "flagship-only",
    label: "Flagship Only",
    badge: "Max ceiling",
    summary: "Always targets Tier-4 frontier models while keeping Reflex Cache & tool slicing active.",
  },
];

function scoreRoleForContext(
  role: (typeof AGENT_ROLES)[number],
  sector: string,
  useCase: string
): number {
  let score = 0;
  if (role.sectorAffinity.includes(sector)) {
    score += 42;
  }
  const low = useCase.toLowerCase();
  const tokens = `${role.id} ${role.label} ${role.defaultUseCase}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);
  for (const tok of tokens) {
    if (low.includes(tok)) {
      score += 12;
    }
  }
  return score;
}

function buildSmartTeam(sector: string, useCase: string, count: number): SubAgentSpec[] {
  const clamped = Math.max(1, Math.min(12, count));
  const ranked = [...AGENT_ROLES].sort((a, b) => {
    const diff = scoreRoleForContext(b, sector, useCase) - scoreRoleForContext(a, sector, useCase);
    if (diff !== 0) return diff;
    return AGENT_ROLES.indexOf(a) - AGENT_ROLES.indexOf(b);
  });

  return ranked.slice(0, clamped).map((role, idx) => ({
    id: `sub_${Date.now().toString(36)}_${idx + 1}`,
    name: role.label,
    role: role.id,
    useCase: role.defaultUseCase,
  }));
}

export default function StudioDesignPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    data,
    studioDraft,
    setStudioDraft,
    resetStudioDraft,
    postAction,
    showToast,
    activeRoleSpec,
  } = useDashboard();

  const [creating, setCreating] = useState(false);

  const hasHiveMind = Boolean(user?.entitlements?.hiveMind);
  const canCreateAgents = activeRoleSpec.permissions.createAndTrainAgents;
  const showQueenGovernance =
    studioDraft.architecture === "hive-mind" || studioDraft.topology.includes("hierarchical");

  const previewRecommendations = useMemo(() => {
    return recommendTrainingPacks({
      companySector: studioDraft.companySector,
      agentName: studioDraft.name,
      roles: studioDraft.subAgents.map((s) => s.role),
      useCase: studioDraft.useCase,
      existingAgentNames: data.agents.map((a) => a.name),
      existingAgentTools: data.agents.flatMap((a) => a.tools),
    }).slice(0, 3);
  }, [
    studioDraft.companySector,
    studioDraft.name,
    studioDraft.subAgents,
    studioDraft.useCase,
    data.agents,
  ]);

  const roleLookup = useMemo(() => {
    const map = new Map<string, (typeof AGENT_ROLES)[number]>();
    for (const r of AGENT_ROLES) {
      map.set(r.id, r);
    }
    return map;
  }, []);

  const handleArchitectureSelect = (arch: ArchitectureId) => {
    setStudioDraft((prev) => {
      let nextTopology: SwarmTopology = prev.topology;
      let nextConsensus: ConsensusProtocol = prev.consensus;
      if (arch === "hive-mind" && !prev.topology.includes("hierarchical")) {
        nextTopology = "hierarchical-mesh";
        nextConsensus = "quadratic";
      } else if (arch === "swarm" && prev.topology === "hierarchical") {
        nextTopology = "mesh";
        nextConsensus = "gossip-crdt";
      } else if (arch === "nexos-graph") {
        nextTopology = "ring";
        nextConsensus = "raft";
      }
      return {
        ...prev,
        architecture: arch,
        topology: nextTopology,
        consensus: nextConsensus,
      };
    });
  };

  const handleWorkerCountChange = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(12, Math.round(nextCount)));
    setStudioDraft((prev) => {
      const current = prev.subAgents;
      if (clamped === current.length) {
        return { ...prev, workerCount: clamped };
      }
      if (clamped < current.length) {
        return {
          ...prev,
          workerCount: clamped,
          subAgents: current.slice(0, clamped),
        };
      }
      const existingRoles = new Set(current.map((w) => w.role));
      const candidates = buildSmartTeam(prev.companySector, prev.useCase, 12);
      const additions: SubAgentSpec[] = [];
      for (const cand of candidates) {
        if (current.length + additions.length >= clamped) break;
        if (!existingRoles.has(cand.role)) {
          existingRoles.add(cand.role);
          additions.push({
            ...cand,
            id: `sub_${Date.now().toString(36)}_${current.length + additions.length + 1}`,
          });
        }
      }
      while (current.length + additions.length < clamped) {
        const fallbackRole = AGENT_ROLES[(current.length + additions.length) % AGENT_ROLES.length];
        additions.push({
          id: `sub_${Date.now().toString(36)}_${current.length + additions.length + 1}`,
          name: `${fallbackRole.label} ${current.length + additions.length + 1}`,
          role: fallbackRole.id,
          useCase: fallbackRole.defaultUseCase,
        });
      }
      return {
        ...prev,
        workerCount: clamped,
        subAgents: [...current, ...additions],
      };
    });
  };

  const handleAutoPopulateTeam = () => {
    const team = buildSmartTeam(
      studioDraft.companySector,
      studioDraft.useCase,
      studioDraft.workerCount
    );
    setStudioDraft((prev) => ({
      ...prev,
      workerCount: team.length,
      subAgents: team,
    }));
    showToast(
      `Populated ${team.length.toLocaleString("en-US")} specialists tailored for ${studioDraft.companySector}.`,
      "ok"
    );
  };

  const handleUpdateWorker = (id: string, patch: Partial<SubAgentSpec>) => {
    setStudioDraft((prev) => ({
      ...prev,
      subAgents: prev.subAgents.map((worker) => {
        if (worker.id !== id) return worker;
        const next = { ...worker, ...patch };
        if (patch.role && patch.role !== worker.role) {
          const oldDef = roleLookup.get(worker.role);
          const newDef = roleLookup.get(patch.role);
          if (newDef) {
            if (!worker.useCase.trim() || worker.useCase === oldDef?.defaultUseCase) {
              next.useCase = newDef.defaultUseCase;
            }
            if (!worker.name.trim() || worker.name === oldDef?.label) {
              next.name = newDef.label;
            }
          }
        }
        return next;
      }),
    }));
  };

  const handleAddWorker = () => {
    if (studioDraft.subAgents.length >= 12) return;
    handleWorkerCountChange(studioDraft.subAgents.length + 1);
  };

  const handleDeleteWorker = (id: string) => {
    if (studioDraft.subAgents.length <= 1) return;
    setStudioDraft((prev) => {
      const filtered = prev.subAgents.filter((w) => w.id !== id);
      return {
        ...prev,
        workerCount: filtered.length,
        subAgents: filtered,
      };
    });
  };

  const handleCreateAndContinue = async () => {
    if (!canCreateAgents) {
      showToast(
        `Tier '${activeRoleSpec.label}' cannot create agents. Switch to a tier with Create & Train Agents permission.`,
        "err"
      );
      return;
    }
    if (studioDraft.architecture === "hive-mind" && !hasHiveMind) {
      showToast("Hive-Mind clusters require Growth Team ($159/seat annual) or higher.", "err");
      return;
    }
    const cleanName = studioDraft.name.trim();
    if (!cleanName) {
      showToast("Please enter a name for your agent, swarm, or hive-mind.", "err");
      return;
    }

    setCreating(true);
    try {
      const derivedTools = Array.from(
        new Set([
          "neural_mesh_slicer",
          "obstacle_predictor",
          "mcp_bridge",
          "crdt_shared_memory",
          ...(showQueenGovernance ? ["queen_consensus_gate"] : []),
          ...previewRecommendations.map((r) => r.pack.publicApiId),
        ])
      ).slice(0, 8);

      const res = await postAction<{ ok: boolean; agent?: DashboardAgent }>("create_agent", {
        name: cleanName,
        companySector: studioDraft.companySector,
        architecture: studioDraft.architecture,
        routingPolicy: studioDraft.routingPolicy,
        useCase:
          studioDraft.useCase.trim() ||
          "Autonomous multi-step engineering, verification, and real-time collaboration",
        topology: studioDraft.topology,
        queenType: showQueenGovernance ? studioDraft.queenType : undefined,
        consensus: studioDraft.consensus,
        workerCount: studioDraft.subAgents.length,
        subAgents: studioDraft.subAgents,
        tools: derivedTools,
      });

      if (res.ok && res.data?.agent?.id) {
        const createdId = res.data.agent.id;
        setStudioDraft((prev) => ({ ...prev, createdAgentId: createdId }));
        showToast(
          `Deployed "${res.data.agent.name}" live on MCP! Moving to Step 2: Harness Training.`,
          "ok"
        );
        router.push(`/dashboard/studio/train?agentId=${encodeURIComponent(createdId)}`);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* 2-Step Visual Progress Stepper */}
      <div className="dash-card p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            {/* Step 1 Active */}
            <div
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl border"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                borderColor: "var(--dash-accent)",
              }}
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center font-mono text-[12px] font-semibold shrink-0"
                style={{
                  backgroundColor: "var(--dash-accent)",
                  color: "var(--dash-surface)",
                }}
              >
                1
              </span>
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--dash-accent)" }}>
                  Step 1 · Active
                </div>
                <div className="text-[13.5px] font-semibold" style={{ color: "var(--dash-text)" }}>
                  Design Architecture &amp; Roles
                </div>
              </div>
            </div>

            <ArrowRight className="hidden sm:block w-4 h-4 shrink-0 dash-text-subtle" />

            {/* Step 2 Clickable Link */}
            <Link
              href="/dashboard/studio/train"
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-colors hover:opacity-95"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
              }}
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center font-mono text-[12px] font-semibold shrink-0 border"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border-strong)",
                  color: "var(--dash-text-muted)",
                }}
              >
                2
              </span>
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                  Step 2 · Next
                </div>
                <div className="text-[13.5px] font-medium" style={{ color: "var(--dash-text)" }}>
                  Train Harness &amp; Download Code
                </div>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[11.5px] border"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
                color: "var(--dash-text-muted)",
              }}
            >
              <Layers className="w-3.5 h-3.5" style={{ color: "var(--dash-accent)" }} />
              {data.agents.length.toLocaleString("en-US")} workspace agents live
            </span>
            <button
              type="button"
              onClick={() => {
                resetStudioDraft();
                showToast("Studio blueprint reset to default template.", "ok");
              }}
              className="dash-btn-secondary py-1.5 px-3 text-[12px]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Draft
            </button>
          </div>
        </div>
      </div>

      {/* Friendly Plain-English Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11.5px] font-medium border mb-3"
            style={{
              backgroundColor: "var(--dash-accent-bg)",
              borderColor: "var(--dash-border-strong)",
              color: "var(--dash-accent)",
            }}
          >
            <Wand2 className="w-3.5 h-3.5" /> Build Studio · Page 1 of 2
          </div>
          <h1 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-tight leading-tight">
            Design Your Agent, Swarm, or Hive-Mind
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed dash-text-muted">
            Answer a few simple questions below. Nexos will configure your agents&apos; topology,
            specialist roles, and recommend the exact right training datasets on Step 2.
          </p>
        </div>

        <Link href="/dashboard/studio/train" className="dash-btn-secondary self-start md:self-auto shrink-0">
          Jump to Step 2: Training &amp; Code <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Section A — Workspace & Mission Questions */}
      <section className="dash-card p-5 sm:p-6 space-y-6">
        <div className="flex items-start gap-3 border-b pb-4" style={{ borderColor: "var(--dash-border)" }}>
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-[13px] font-bold shrink-0"
            style={{
              backgroundColor: "var(--dash-accent-bg)",
              color: "var(--dash-accent)",
            }}
          >
            A
          </span>
          <div>
            <h2 className="text-[18px] font-semibold">Workspace &amp; Mission Questions</h2>
            <p className="text-[13.5px] dash-text-muted mt-0.5">
              Tell Nexos your industry, mission goal, architecture style, and preferred LLM routing budget.
            </p>
          </div>
        </div>

        {/* Q1: Company Sector */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="studio-sector-select" className="text-[13.5px] font-semibold">
              1. What is your company sector?
            </label>
            <span className="font-mono text-[11.5px] dash-text-subtle">
              Drives domain training packs &amp; safety invariants
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {COMPANY_SECTORS.map((sector) => {
              const selected = studioDraft.companySector === sector;
              return (
                <button
                  key={sector}
                  type="button"
                  onClick={() => setStudioDraft((prev) => ({ ...prev, companySector: sector }))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium border transition-all"
                  style={{
                    backgroundColor: selected ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                    borderColor: selected ? "var(--dash-accent)" : "var(--dash-border)",
                    color: selected ? "var(--dash-accent)" : "var(--dash-text)",
                  }}
                >
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{sector}</span>
                </button>
              );
            })}
          </div>

          <div className="sr-only">
            <select
              id="studio-sector-select"
              value={studioDraft.companySector}
              onChange={(e) =>
                setStudioDraft((prev) => ({ ...prev, companySector: e.target.value }))
              }
            >
              {COMPANY_SECTORS.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Q2 & Q4 side-by-side / stacked cleanly */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label htmlFor="studio-agent-name" className="block text-[13.5px] font-semibold">
              2. Agent / Swarm / Hive-Mind Name
            </label>
            <input
              id="studio-agent-name"
              type="text"
              value={studioDraft.name}
              onChange={(e) => setStudioDraft((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Full-Stack Product Swarm or FinOps Audit Hive-Mind"
              className="dash-input"
              maxLength={80}
            />
            <p className="text-[12px] dash-text-subtle">
              Used in live MCP tools, approval cards, and exported TypeScript/Python packages.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="studio-use-case" className="block text-[13.5px] font-semibold">
              4. Primary Use Case / Goal
            </label>
            <textarea
              id="studio-use-case"
              rows={3}
              value={studioDraft.useCase}
              onChange={(e) => setStudioDraft((prev) => ({ ...prev, useCase: e.target.value }))}
              placeholder="Describe the engineering, business, marketing, financial, or scientific outcome this team should deliver..."
              className="dash-input resize-y"
              maxLength={300}
            />
          </div>
        </div>

        {/* Q3: Architecture Type */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold">3. Choose Architecture Type</span>
            <span className="font-mono text-[11.5px] dash-text-subtle">
              Select single specialist, workflow graph, decentralized swarm, or queen-led hive-mind
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {ARCHITECTURE_OPTIONS.map((arch) => {
              const Icon = arch.icon;
              const selected = studioDraft.architecture === arch.id;
              const locked = Boolean(arch.requiresHiveMind && !hasHiveMind);
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => handleArchitectureSelect(arch.id)}
                  className="text-left rounded-xl p-4 border transition-all flex flex-col justify-between gap-3"
                  style={{
                    backgroundColor: selected ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                    borderColor: selected
                      ? "var(--dash-accent)"
                      : locked
                      ? "var(--dash-amber)"
                      : "var(--dash-border)",
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center border"
                        style={{
                          backgroundColor: "var(--dash-surface)",
                          borderColor: selected ? "var(--dash-accent)" : "var(--dash-border)",
                          color: selected ? "var(--dash-accent)" : "var(--dash-text)",
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {locked && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold"
                            style={{
                              backgroundColor: "var(--dash-amber-bg)",
                              color: "var(--dash-amber)",
                            }}
                          >
                            <Lock className="w-2.5 h-2.5" /> Growth+
                          </span>
                        )}
                        {selected && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold"
                            style={{
                              backgroundColor: "var(--dash-green-bg)",
                              color: "var(--dash-green)",
                            }}
                          >
                            <Check className="w-2.5 h-2.5" /> Selected
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-[14.5px] font-semibold" style={{ color: "var(--dash-text)" }}>
                        {arch.title}
                      </div>
                      <div className="font-mono text-[11px] dash-text-subtle">{arch.subtitle}</div>
                    </div>

                    <p className="text-[12.5px] leading-relaxed dash-text-muted">{arch.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t font-mono text-[11px] dash-text-subtle" style={{ borderColor: "var(--dash-border)" }}>
                    <span>Recommended size</span>
                    <span style={{ color: "var(--dash-text)" }}>{arch.scaleHint}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {studioDraft.architecture === "hive-mind" && !hasHiveMind && (
            <div
              className="rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                backgroundColor: "var(--dash-amber-bg)",
                borderColor: "var(--dash-amber)",
                color: "var(--dash-amber)",
              }}
            >
              <div className="flex items-start gap-2.5 text-[13px]">
                <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Growth Team Plan Required for Hive-Mind Clusters:</strong> Your current plan (
                  <span className="font-mono">{user?.plan || "builder"}</span>) supports Single Specialists,
                  Workflow Graphs, and P2P Swarms. Upgrade to Growth Team ($159/seat annual) to deploy
                  Queen-led Hive-Mind clusters, or switch to Decentralized Swarm.
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleArchitectureSelect("swarm")}
                  className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                >
                  Use P2P Swarm Instead
                </button>
                <Link href="/pricing" className="dash-btn-primary py-1.5 px-3 text-[12px]">
                  Upgrade Plan
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Q5: LLM Routing Policy */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold">5. LLM Routing Policy</span>
            <span className="font-mono text-[11.5px] dash-text-subtle">
              Hebbwise + KAN Spline Router balances accuracy and token spend
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2.5">
            {ROUTING_POLICY_OPTIONS.map((policy) => {
              const selected = studioDraft.routingPolicy === policy.id;
              return (
                <button
                  key={policy.id}
                  type="button"
                  onClick={() => setStudioDraft((prev) => ({ ...prev, routingPolicy: policy.id }))}
                  className="text-left rounded-xl p-3.5 border transition-all flex flex-col justify-between gap-2"
                  style={{
                    backgroundColor: selected ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                    borderColor: selected ? "var(--dash-accent)" : "var(--dash-border)",
                  }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold"
                        style={{
                          backgroundColor: selected ? "var(--dash-surface)" : "var(--dash-green-bg)",
                          color: selected ? "var(--dash-accent)" : "var(--dash-green)",
                        }}
                      >
                        <Zap className="w-2.5 h-2.5" /> {policy.badge}
                      </span>
                      {selected && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />}
                    </div>
                    <div className="text-[13.5px] font-semibold" style={{ color: "var(--dash-text)" }}>
                      {policy.label}
                    </div>
                    <p className="text-[12px] leading-relaxed dash-text-muted">{policy.summary}</p>
                  </div>
                  <div className="font-mono text-[10.5px] dash-text-subtle">{policy.id}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section B — Ruvnet-Parity Swarm & Hive-Mind Structure */}
      <section className="dash-card p-5 sm:p-6 space-y-6">
        <div className="flex items-start gap-3 border-b pb-4" style={{ borderColor: "var(--dash-border)" }}>
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-[13px] font-bold shrink-0"
            style={{
              backgroundColor: "var(--dash-purple-bg)",
              color: "var(--dash-purple)",
            }}
          >
            B
          </span>
          <div>
            <h2 className="text-[18px] font-semibold">Ruvnet-Parity Swarm &amp; Hive-Mind Structure</h2>
            <p className="text-[13.5px] dash-text-muted mt-0.5">
              Choose how your agents communicate, delegate tasks, and resolve disagreements without drifting.
            </p>
          </div>
        </div>

        {/* Topology Selector */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold flex items-center gap-2">
              <GitBranch className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
              Network Topology
            </span>
            <span className="font-mono text-[11.5px] dash-text-subtle">
              Active: <strong style={{ color: "var(--dash-text)" }}>{studioDraft.topology}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {SWARM_TOPOLOGIES.map((topo) => {
              const selected = studioDraft.topology === topo.id;
              return (
                <button
                  key={topo.id}
                  type="button"
                  onClick={() =>
                    setStudioDraft((prev) => ({ ...prev, topology: topo.id as SwarmTopology }))
                  }
                  className="text-left rounded-xl p-4 border transition-all flex flex-col justify-between gap-3"
                  style={{
                    backgroundColor: selected ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                    borderColor: selected ? "var(--dash-accent)" : "var(--dash-border)",
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold" style={{ color: "var(--dash-text)" }}>
                        {topo.name}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-md font-mono text-[10.5px] shrink-0"
                        style={{
                          backgroundColor: "var(--dash-surface)",
                          color: selected ? "var(--dash-accent)" : "var(--dash-text-muted)",
                        }}
                      >
                        {topo.scale}
                      </span>
                    </div>
                    <p className="text-[12.5px] leading-relaxed dash-text-muted">{topo.summary}</p>
                  </div>

                  <div
                    className="pt-2.5 border-t text-[12px] leading-snug"
                    style={{ borderColor: "var(--dash-border)" }}
                  >
                    <span className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                      Best for:{" "}
                    </span>
                    <span style={{ color: "var(--dash-text)" }}>{topo.bestFor}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Queen Governance Type (shown for hive-mind or hierarchical topologies) */}
        {showQueenGovernance && (
          <div
            className="rounded-xl p-4 sm:p-5 border space-y-3"
            style={{
              backgroundColor: "var(--dash-purple-bg)",
              borderColor: "var(--dash-border-strong)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4" style={{ color: "var(--dash-purple)" }} />
                <span className="text-[14px] font-semibold" style={{ color: "var(--dash-text)" }}>
                  Queen Governance Type
                </span>
              </div>
              <span className="font-mono text-[11px]" style={{ color: "var(--dash-purple)" }}>
                Active for {studioDraft.architecture === "hive-mind" ? "Hive-Mind" : studioDraft.topology}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {QUEEN_TYPES.map((queen) => {
                const selected = studioDraft.queenType === queen.id;
                return (
                  <button
                    key={queen.id}
                    type="button"
                    onClick={() =>
                      setStudioDraft((prev) => ({ ...prev, queenType: queen.id as QueenType }))
                    }
                    className="text-left rounded-xl p-3.5 border transition-all space-y-1.5"
                    style={{
                      backgroundColor: selected ? "var(--dash-surface)" : "var(--dash-surface-2)",
                      borderColor: selected ? "var(--dash-purple)" : "var(--dash-border)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold" style={{ color: "var(--dash-text)" }}>
                        {queen.name}
                      </span>
                      {selected && (
                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--dash-purple)" }} />
                      )}
                    </div>
                    <p className="text-[12.5px] leading-relaxed dash-text-muted">{queen.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Consensus & Memory Sync Protocol */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" style={{ color: "var(--dash-green)" }} />
              Consensus &amp; Memory Sync Protocol
            </span>
            <span className="font-mono text-[11.5px] dash-text-subtle">
              Prevents hallucinations &amp; conflicting edits across parallel workers
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {CONSENSUS_PROTOCOLS.map((proto) => {
              const selected = studioDraft.consensus === proto.id;
              return (
                <button
                  key={proto.id}
                  type="button"
                  onClick={() =>
                    setStudioDraft((prev) => ({
                      ...prev,
                      consensus: proto.id as ConsensusProtocol,
                    }))
                  }
                  className="text-left rounded-xl p-3.5 border transition-all space-y-1.5"
                  style={{
                    backgroundColor: selected ? "var(--dash-green-bg)" : "var(--dash-surface-2)",
                    borderColor: selected ? "var(--dash-green)" : "var(--dash-border)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold" style={{ color: "var(--dash-text)" }}>
                      {proto.name}
                    </span>
                    {selected && (
                      <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--dash-green)" }} />
                    )}
                  </div>
                  <p className="text-[12.5px] leading-relaxed dash-text-muted">{proto.summary}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section C — Amount of Agents & Individual Role/Use-Case Builder */}
      <section className="dash-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--dash-border)" }}>
          <div className="flex items-start gap-3">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-[13px] font-bold shrink-0"
              style={{
                backgroundColor: "var(--dash-green-bg)",
                color: "var(--dash-green)",
              }}
            >
              C
            </span>
            <div>
              <h2 className="text-[18px] font-semibold">Amount of Agents &amp; Individual Specialist Roles</h2>
              <p className="text-[13.5px] dash-text-muted mt-0.5">
                Pick how many agents work inside this cluster and define what each specialist owns.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAutoPopulateTeam}
            className="dash-btn-secondary shrink-0 self-start"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--dash-accent)" }} />
            Auto-Populate Smart Team
          </button>
        </div>

        {/* Agent Count Slider & Stepper */}
        <div className="dash-card-muted p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[14px] font-semibold">
              <Users className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
              <span>Number of Agents: {studioDraft.subAgents.length.toLocaleString("en-US")}</span>
            </div>
            <p className="text-[12.5px] dash-text-muted">
              Slide or step from 1 to 12 specialists. Step 2 will match training datasets to every role below.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto md:min-w-[320px]">
            <button
              type="button"
              onClick={() => handleWorkerCountChange(studioDraft.subAgents.length - 1)}
              disabled={studioDraft.subAgents.length <= 1}
              aria-label="Decrease number of agents"
              className="dash-btn-secondary p-2"
            >
              <Minus className="w-4 h-4" />
            </button>

            <input
              type="range"
              min={1}
              max={12}
              value={studioDraft.subAgents.length}
              onChange={(e) => handleWorkerCountChange(Number(e.target.value))}
              aria-label="Number of agents"
              className="flex-1 cursor-pointer accent-[#006ddd]"
            />

            <button
              type="button"
              onClick={() => handleWorkerCountChange(studioDraft.subAgents.length + 1)}
              disabled={studioDraft.subAgents.length >= 12}
              aria-label="Increase number of agents"
              className="dash-btn-secondary p-2"
            >
              <Plus className="w-4 h-4" />
            </button>

            <span
              className="font-mono text-[13px] font-semibold px-2.5 py-1 rounded-lg border min-w-[46px] text-center"
              style={{
                backgroundColor: "var(--dash-surface)",
                borderColor: "var(--dash-border-strong)",
                color: "var(--dash-accent)",
              }}
            >
              {studioDraft.subAgents.length.toLocaleString("en-US")}
            </span>
          </div>
        </div>

        {/* Editable Worker Cards */}
        <div className="space-y-3">
          {studioDraft.subAgents.map((worker, index) => {
            const roleMeta = roleLookup.get(worker.role);
            return (
              <div key={worker.id} className="dash-card-muted p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center justify-center px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold"
                      style={{
                        backgroundColor: "var(--dash-accent-bg)",
                        color: "var(--dash-accent)",
                      }}
                    >
                      Agent #{(index + 1).toLocaleString("en-US")}
                    </span>
                    {roleMeta && (
                      <span className="font-mono text-[11px] dash-text-subtle hidden sm:inline">
                        Neural Mesh programs: {roleMeta.recommendedMeshPrograms.slice(0, 2).join(" · ")}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteWorker(worker.id)}
                    disabled={studioDraft.subAgents.length <= 1}
                    title={
                      studioDraft.subAgents.length <= 1
                        ? "At least 1 agent is required"
                        : `Remove ${worker.name}`
                    }
                    aria-label={`Remove ${worker.name}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-[11.5px] border transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: "var(--dash-surface)",
                      borderColor: "var(--dash-border)",
                      color: "var(--dash-red)",
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-3 space-y-1">
                    <label
                      htmlFor={`worker-name-${worker.id}`}
                      className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                    >
                      Agent Name
                    </label>
                    <input
                      id={`worker-name-${worker.id}`}
                      type="text"
                      value={worker.name}
                      onChange={(e) => handleUpdateWorker(worker.id, { name: e.target.value })}
                      placeholder="e.g., Backend Architect"
                      className="dash-input"
                      maxLength={60}
                    />
                  </div>

                  <div className="md:col-span-4 space-y-1">
                    <label
                      htmlFor={`worker-role-${worker.id}`}
                      className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                    >
                      Specialist Role (16 Domains)
                    </label>
                    <select
                      id={`worker-role-${worker.id}`}
                      value={worker.role}
                      onChange={(e) => handleUpdateWorker(worker.id, { role: e.target.value })}
                      className="dash-input cursor-pointer"
                    >
                      {AGENT_ROLES.map((roleOpt) => (
                        <option key={roleOpt.id} value={roleOpt.id}>
                          {roleOpt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-5 space-y-1">
                    <label
                      htmlFor={`worker-usecase-${worker.id}`}
                      className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                    >
                      Specific Individual Use Case
                    </label>
                    <input
                      id={`worker-usecase-${worker.id}`}
                      type="text"
                      value={worker.useCase}
                      onChange={(e) => handleUpdateWorker(worker.id, { useCase: e.target.value })}
                      placeholder="What does this individual specialist own inside the team?"
                      className="dash-input"
                      maxLength={180}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleAddWorker}
            disabled={studioDraft.subAgents.length >= 12}
            className="dash-btn-secondary"
          >
            <Plus className="w-4 h-4" />
            Add Specialist Worker ({studioDraft.subAgents.length.toLocaleString("en-US")}/12)
          </button>

          {previewRecommendations.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[12px] dash-text-muted">
              <Brain className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
              <span>Step 2 top auto-matched packs:</span>
              {previewRecommendations.map((rec) => (
                <span
                  key={rec.pack.id}
                  className="px-2 py-0.5 rounded-md font-mono text-[11px] border"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border)",
                    color: "var(--dash-text)",
                  }}
                >
                  {rec.pack.domain}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sticky Bottom Action Bar */}
      <div
        className="dash-card p-4 sm:p-5 sticky bottom-4 z-30 border-2"
        style={{ borderColor: "var(--dash-border-strong)" }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14.5px] font-semibold">
                {studioDraft.name.trim() || "Untitled Nexos Agent"}
              </span>
              <span
                className="px-2 py-0.5 rounded-md font-mono text-[11px]"
                style={{
                  backgroundColor: "var(--dash-accent-bg)",
                  color: "var(--dash-accent)",
                }}
              >
                {studioDraft.architecture}
              </span>
              <span
                className="px-2 py-0.5 rounded-md font-mono text-[11px]"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  color: "var(--dash-text-muted)",
                }}
              >
                {studioDraft.topology} · {studioDraft.consensus} ·{" "}
                {studioDraft.subAgents.length.toLocaleString("en-US")}{" "}
                {studioDraft.subAgents.length === 1 ? "agent" : "agents"}
              </span>
            </div>

            {!canCreateAgents ? (
              <p className="text-[12.5px] flex items-center gap-1.5" style={{ color: "var(--dash-amber)" }}>
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                Active RBAC tier ({activeRoleSpec.label}
                {activeRoleSpec.isBuiltIn === false ? " · Custom" : ""}) cannot create agents. Switch to a tier with Create &amp; Train Agents permission to deploy.
              </p>
            ) : (
              <p className="text-[12.5px] dash-text-muted">
                Blueprint auto-saved to your session. Creating deploys live to MCP immediately and opens Step 2 training.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/dashboard/studio/train" className="dash-btn-secondary">
              Preview Training Recommendations Without Saving Yet
            </Link>

            <button
              type="button"
              onClick={handleCreateAndContinue}
              disabled={
                creating ||
                !canCreateAgents ||
                (studioDraft.architecture === "hive-mind" && !hasHiveMind)
              }
              className="dash-btn-primary"
            >
              {creating ? (
                <>Deploying Live to MCP...</>
              ) : (
                <>
                  Create &amp; Continue to Step 2: Harness Training
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
