"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FolderTree,
  Globe,
  Layers,
  Loader2,
  Lock,
  MessageSquare,
  Play,
  Plus,
  RefreshCw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wand2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  useDashboard,
  type DashboardAgent,
  type DashboardSharedMemory,
} from "@/components/dashboard/DashboardContext";
import {
  NEURAL_MESH_MANIFEST,
  type NeuralMeshProgram,
} from "@/lib/neural-mesh-catalog";
import {
  AGENT_ROLES,
  COMPANY_SECTORS,
  type RecommendedPackResult,
} from "@/lib/training-packs";

type WorkspaceTab = "solve" | "craft" | "spawn";
type ZoneFilter =
  | "all"
  | "hebbwise"
  | "outside-src"
  | "src-root"
  | "src/bin"
  | "src-subfolders";
type LangFilter = "all" | "Rust" | "Python";

interface NeuralMeshSolveResult {
  engramHit: boolean;
  routedModel: string;
  savingsPct: number;
  matchedEngrams: DashboardSharedMemory[];
  hazards: { id: string; severity: string; mitigation: string }[];
  matchedPrograms: NeuralMeshProgram[];
  craftedPrompt: string;
}

interface SolveActionResponse {
  ok: boolean;
  result: NeuralMeshSolveResult;
}

interface SpawnActionResponse {
  ok: boolean;
  agent: DashboardAgent;
  recommendedPacks: RecommendedPackResult[];
}

interface PublicApiTestResponse {
  ok: boolean;
  live: boolean;
  apiId: string;
  endpoint: string;
  note?: string;
  records: unknown;
}

const PAGE_SIZE = 24;

const CATEGORY_LABELS: Record<string, string> = {
  agents_swarms_routing: "Agents, Swarms & Hebbian Routing",
  design_frontend_visuals: "Design, Frontend & Visual Systems",
  science_math_research: "Science, Math & Formal Research",
  economics_finance_business: "Economics, Finance & Strategy",
  code_engineering: "Code Engineering & Compilers",
  security_verification: "Security, Alignment & Verification",
  physics_robotics_world: "Physics, Robotics & World Models",
  biology_lifesciences: "Biology & Life Sciences",
};

const SOLVE_EXAMPLES = [
  "Fix ASC-606 Stripe refund decimal rounding and prevent distributed lock deadlocks",
  "Classify 1,200 incoming support tickets into JSON severity buckets",
  "Run formal Byzantine security audit on auth token verification and RBAC",
];

const CRAFT_EXAMPLES = [
  "Refactor our multi-tenant webhook queue to enforce sorted locks and zero duplicate charges",
  "Build an accessible high-contrast React billing table with zero layout shift",
  "Synthesize peer-reviewed kinase inhibitor literature and output verified UniProt IDs",
];

const SPAWN_EXAMPLES = [
  "Autonomous Stripe billing & ASC-606 reconciliation auditor with daily ledger checks",
  "Full-stack Next.js security audit & CVE patch verification hive-mind",
  "Biotech UniProt protein kinase literature synthesis and hypothesis researcher",
];

function formatCategoryLabel(category: string): string {
  if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category];
  return category
    .split("_")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

function describeProgramPurpose(p: NeuralMeshProgram): string {
  const s = (p.summary || "").trim();
  const looksLikeRawCode =
    !s ||
    s === p.path ||
    s.endsWith(".py") ||
    s.endsWith(".rs") ||
    s.startsWith("<div") ||
    s.startsWith("elif ") ||
    s.startsWith("new_kind") ||
    s.includes("= None") ||
    s.length < 14;
  if (looksLikeRawCode) {
    return `Neural Mesh ${p.lang} module in ${p.zone} accelerating ${formatCategoryLabel(
      p.category
    ).toLowerCase()} workflows and live ${p.apiName} grounding.`;
  }
  return s;
}

function defaultQueryForProgram(p: NeuralMeshProgram): string {
  switch (p.apiId) {
    case "osv_security":
      return "next";
    case "uniprot_bio":
      return "reviewed:true AND kinase";
    case "finance_macro":
      return "USD";
    case "hf_ai_models":
      return "qwen";
    case "web_design_standards":
      return "css grid";
    case "world_knowledge":
      return "Artificial intelligence";
    case "github_packages":
      return "ai agents";
    case "openalex_science":
    default:
      return "neural routing";
  }
}

function deriveComplexityLabel(res: NeuralMeshSolveResult): {
  label: string;
  bg: string;
  fg: string;
} {
  if (res.engramHit) {
    return {
      label: "Reflex Hit · 0 LLM Tokens (3.1 µs)",
      bg: "var(--dash-green-bg)",
      fg: "var(--dash-green)",
    };
  }
  if (res.savingsPct >= 84) {
    return {
      label: "Low Complexity · Fast Cascade",
      bg: "var(--dash-green-bg)",
      fg: "var(--dash-green)",
    };
  }
  if (res.savingsPct >= 78) {
    return {
      label: "Medium Complexity · Coding Specialist",
      bg: "var(--dash-accent-bg)",
      fg: "var(--dash-accent)",
    };
  }
  if (res.savingsPct <= 67) {
    return {
      label: "High Complexity · Flagship Reasoning",
      bg: "var(--dash-purple-bg)",
      fg: "var(--dash-purple)",
    };
  }
  return {
    label: "Balanced · Multi-Step Synthesis",
    bg: "var(--dash-accent-bg)",
    fg: "var(--dash-accent)",
  };
}

function formatDateShort(iso?: string): string {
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

function langBadgeTokens(lang: string): { bg: string; fg: string } {
  const low = lang.toLowerCase();
  if (low.includes("rust") && low.includes("python")) {
    return { bg: "var(--dash-purple-bg)", fg: "var(--dash-purple)" };
  }
  if (low.includes("rust")) {
    return { bg: "var(--dash-amber-bg)", fg: "var(--dash-amber)" };
  }
  return { bg: "var(--dash-accent-bg)", fg: "var(--dash-accent)" };
}

export default function NeuralMeshPage() {
  const { data, postAction, showToast, activeRoleSpec } = useDashboard();
  const roleSpec = activeRoleSpec;

  // Top Workspace Tab State
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("solve");

  // Tab 1: Solve Problem
  const [solveProblem, setSolveProblem] = useState(SOLVE_EXAMPLES[0]);
  const [solveRole, setSolveRole] = useState("");
  const [saveEngram, setSaveEngram] = useState(false);
  const [engramSummary, setEngramSummary] = useState("");
  const [solving, setSolving] = useState(false);
  const [solveResult, setSolveResult] = useState<NeuralMeshSolveResult | null>(null);
  const [lastSolvedInput, setLastSolvedInput] = useState("");

  // Tab 2: Prompt Crafter
  const [craftGoal, setCraftGoal] = useState(CRAFT_EXAMPLES[0]);
  const [craftRole, setCraftRole] = useState("backend");
  const [crafting, setCrafting] = useState(false);
  const [craftResult, setCraftResult] = useState<NeuralMeshSolveResult | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Tab 3: Spawn & Train New Agent
  const [spawnGoal, setSpawnGoal] = useState(SPAWN_EXAMPLES[0]);
  const [spawnSector, setSpawnSector] = useState(COMPANY_SECTORS[0]);
  const [spawning, setSpawning] = useState(false);
  const [spawnResult, setSpawnResult] = useState<SpawnActionResponse | null>(null);

  // Shared Memory Engram Vault
  const [memorySearch, setMemorySearch] = useState("");
  const [newMemKey, setNewMemKey] = useState("");
  const [newMemValue, setNewMemValue] = useState("");
  const [newMemSource, setNewMemSource] = useState("Nexos Web Dashboard");
  const [savingMem, setSavingMem] = useState(false);

  // 1,541-Program Explorer Filters & Pagination
  const [progSearch, setProgSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>("all");
  const [langFilter, setLangFilter] = useState<LangFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  // Live Public API Test Drawer / Modal
  const [apiModalProgram, setApiModalProgram] = useState<NeuralMeshProgram | null>(null);
  const [apiQueryInput, setApiQueryInput] = useState("");
  const [apiLoading, setApiLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState<PublicApiTestResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Lookup apiId -> apiName from manifest categories
  const apiNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const cfg of Object.values(NEURAL_MESH_MANIFEST.categories)) {
      map[cfg.apiId] = cfg.apiName;
    }
    return map;
  }, []);

  // Stats Ribbon numbers
  const stats = useMemo(() => {
    const s = data.neuralMeshStats;
    return [
      {
        label: "Total Programs",
        value: (s?.totalPrograms || NEURAL_MESH_MANIFEST.totalPrograms).toLocaleString("en-US"),
        accent: "var(--dash-accent)",
        bg: "var(--dash-accent-bg)",
      },
      {
        label: "Rust Engines",
        value: (s?.rustCount || NEURAL_MESH_MANIFEST.rustCount).toLocaleString("en-US"),
        accent: "var(--dash-amber)",
        bg: "var(--dash-amber-bg)",
      },
      {
        label: "Python Modules",
        value: (s?.pythonCount || NEURAL_MESH_MANIFEST.pythonCount).toLocaleString("en-US"),
        accent: "var(--dash-accent)",
        bg: "var(--dash-accent-bg)",
      },
      {
        label: "Outside src/",
        value: (s?.outsideSrcCount || NEURAL_MESH_MANIFEST.outsideSrcCount).toLocaleString(
          "en-US"
        ),
        accent: "var(--dash-purple)",
        bg: "var(--dash-purple-bg)",
      },
      {
        label: "src/bin/ Tools",
        value: (s?.srcBinCount || NEURAL_MESH_MANIFEST.srcBinCount).toLocaleString("en-US"),
        accent: "var(--dash-green)",
        bg: "var(--dash-green-bg)",
      },
      {
        label: "src/* Subfolders",
        value: (
          s?.srcSubfolderCount || NEURAL_MESH_MANIFEST.srcSubfolderCount
        ).toLocaleString("en-US"),
        accent: "var(--dash-purple)",
        bg: "var(--dash-purple-bg)",
      },
      {
        label: "Shared Engrams",
        value: data.sharedMemory.length.toLocaleString("en-US"),
        accent: "var(--dash-green)",
        bg: "var(--dash-green-bg)",
      },
    ];
  }, [data.neuralMeshStats, data.sharedMemory.length]);

  // Recommend best specialist agent from workspace for Tab 1 result
  const recommendedAgentForSolve = useMemo(() => {
    if (!solveResult) return null;
    const text = `${lastSolvedInput} ${solveRole}`.toLowerCase();
    const tokens = text.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    let bestAgent: DashboardAgent | null = null;
    let bestScore = -1;
    for (const ag of data.agents) {
      const hay = `${ag.name} ${ag.useCase || ""} ${ag.companySector || ""} ${(
        ag.subAgents || []
      )
        .map((sa) => `${sa.role} ${sa.name}`)
        .join(" ")}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 2;
      }
      if (solveRole && hay.includes(solveRole.toLowerCase())) score += 5;
      if (score > bestScore) {
        bestScore = score;
        bestAgent = ag;
      }
    }
    const matchedRoleDef =
      AGENT_ROLES.find((r) => r.id === solveRole) ||
      AGENT_ROLES.find((r) =>
        `${r.label} ${r.defaultUseCase}`
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .some((w) => w.length >= 4 && tokens.includes(w))
      ) ||
      AGENT_ROLES[0];

    return {
      workspaceAgent: bestAgent,
      roleDef: matchedRoleDef,
    };
  }, [solveResult, lastSolvedInput, solveRole, data.agents]);

  // Filtered Shared Memory
  const filteredMemory = useMemo(() => {
    const q = memorySearch.trim().toLowerCase();
    if (!q) return data.sharedMemory;
    return data.sharedMemory.filter(
      (m) =>
        m.key.toLowerCase().includes(q) ||
        m.value.toLowerCase().includes(q) ||
        m.sourceAgent.toLowerCase().includes(q)
    );
  }, [data.sharedMemory, memorySearch]);

  // Zone counts from manifest
  const zoneCounts = useMemo(() => {
    let hebbwise = 0;
    let outsideSrc = 0;
    let srcRoot = 0;
    let srcBin = 0;
    let srcSubfolders = 0;
    for (const p of NEURAL_MESH_MANIFEST.programs) {
      if (p.zone === "hebbwise") hebbwise += 1;
      else if (p.zone === "outside-src") outsideSrc += 1;
      else if (p.zone === "src-root") srcRoot += 1;
      else if (p.zone === "src/bin") srcBin += 1;
      else if (p.zone.startsWith("src/")) srcSubfolders += 1;
    }
    return {
      all: NEURAL_MESH_MANIFEST.programs.length,
      hebbwise,
      outsideSrc,
      srcRoot,
      srcBin,
      srcSubfolders,
    };
  }, []);

  // Category list for dropdown
  const categoryOptions = useMemo(() => {
    return Object.keys(NEURAL_MESH_MANIFEST.categories)
      .map((cat) => ({
        id: cat,
        label: formatCategoryLabel(cat),
        count: NEURAL_MESH_MANIFEST.categoryCounts[cat] || 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, []);

  // Filtered 1,541 Programs
  const filteredPrograms = useMemo(() => {
    const q = progSearch.trim().toLowerCase();
    const langLow = langFilter === "all" ? "" : langFilter.toLowerCase();

    return NEURAL_MESH_MANIFEST.programs.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (langLow && !p.lang.toLowerCase().includes(langLow)) return false;
      if (zoneFilter !== "all") {
        if (zoneFilter === "src-subfolders") {
          if (!p.zone.startsWith("src/") || p.zone === "src/bin") return false;
        } else if (p.zone !== zoneFilter) {
          return false;
        }
      }
      if (q) {
        const hay = `${p.name} ${p.summary} ${p.path} ${p.folder} ${p.category} ${p.apiName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [progSearch, zoneFilter, langFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPrograms.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStartIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedPrograms = useMemo(
    () => filteredPrograms.slice(pageStartIndex, pageStartIndex + PAGE_SIZE),
    [filteredPrograms, pageStartIndex]
  );

  // Handlers
  const handleSolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = solveProblem.trim();
    if (!trimmed) {
      showToast("Describe a task or problem for Neural Mesh to solve.", "err");
      return;
    }
    setSolving(true);
    const res = await postAction<SolveActionResponse>("neural_mesh_solve", {
      problem: trimmed,
      role: solveRole,
      saveEngram,
      engramSummary: saveEngram
        ? engramSummary.trim() || `Verified pattern for: ${trimmed.slice(0, 140)}`
        : undefined,
    });
    setSolving(false);
    if (res.ok && res.data?.result) {
      setSolveResult(res.data.result);
      setLastSolvedInput(trimmed);
      showToast(
        res.data.result.engramHit
          ? "⚡ Reflex Cache Hit ($0 · 3.1 µs) — Recalled verified engram!"
          : `Routed to ${res.data.result.routedModel} (-${res.data.result.savingsPct}% spend).`
      );
      if (saveEngram) {
        setEngramSummary("");
      }
    }
  };

  const handleCraftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = craftGoal.trim();
    if (!trimmed) {
      showToast("Enter a goal to craft an optimal LLM prompt.", "err");
      return;
    }
    setCrafting(true);
    setCopiedPrompt(false);
    const res = await postAction<SolveActionResponse>("neural_mesh_craft_prompt", {
      goal: trimmed,
      role: craftRole,
    });
    setCrafting(false);
    if (res.ok && res.data?.result) {
      setCraftResult(res.data.result);
      showToast("Neural Mesh engineered an optimized token-saving prompt.");
    }
  };

  const handleCopyCraftedPrompt = async () => {
    if (!craftResult?.craftedPrompt) return;
    try {
      await navigator.clipboard.writeText(craftResult.craftedPrompt);
      setCopiedPrompt(true);
      showToast("Copied crafted prompt to clipboard.");
      setTimeout(() => setCopiedPrompt(false), 2400);
    } catch {
      showToast("Clipboard unavailable — select and copy from the code block.", "err");
    }
  };

  const handleSpawnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = spawnGoal.trim();
    if (!trimmed) {
      showToast("Describe the mission goal for the new agent.", "err");
      return;
    }
    setSpawning(true);
    const res = await postAction<SpawnActionResponse>("neural_mesh_spawn_agent", {
      goal: trimmed,
      companySector: spawnSector,
    });
    setSpawning(false);
    if (res.ok && res.data?.agent) {
      setSpawnResult(res.data);
      showToast(`Spawned & trained "${res.data.agent.name}" live on Cloud MCP!`);
    }
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemKey.trim() || !newMemValue.trim()) {
      showToast("Both an engram key and verified solution value are required.", "err");
      return;
    }
    setSavingMem(true);
    const res = await postAction("write_memory", {
      key: newMemKey.trim(),
      value: newMemValue.trim(),
      sourceAgent: newMemSource.trim() || "Nexos Web Dashboard",
    });
    setSavingMem(false);
    if (res.ok) {
      setNewMemKey("");
      setNewMemValue("");
      showToast("Saved new verified solution engram to CRDT Shared Memory.");
    }
  };

  const runLiveApiQuery = async (program: NeuralMeshProgram, customQuery: string) => {
    setApiLoading(true);
    setApiError(null);
    try {
      const url = `/api/neural-mesh/public-data?apiId=${encodeURIComponent(
        program.apiId
      )}&q=${encodeURIComponent(customQuery)}`;
      const res = await fetch(url, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setApiError(json.error || `API returned ${res.status}`);
        setApiResponse(null);
      } else {
        setApiResponse(json as PublicApiTestResponse);
      }
    } catch {
      setApiError("Network error while querying public data connector.");
      setApiResponse(null);
    } finally {
      setApiLoading(false);
    }
  };

  const openLiveApiDrawer = (program: NeuralMeshProgram) => {
    const initialQ = defaultQueryForProgram(program);
    setApiModalProgram(program);
    setApiQueryInput(initialQ);
    setApiResponse(null);
    setApiError(null);
    void runLiveApiQuery(program, initialQ);
  };

  const resetExplorerFilters = () => {
    setProgSearch("");
    setZoneFilter("all");
    setLangFilter("all");
    setCategoryFilter("all");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="dash-card p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--dash-purple-bg)",
                  color: "var(--dash-purple)",
                }}
              >
                <Cpu className="w-3.5 h-3.5" />
                Live Neural Mesh + Hebbwise Engine
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  color: "var(--dash-green)",
                }}
              >
                <Zap className="w-3 h-3" />
                3.1 µs Reflex Cache · 8 Live Public API Connectors
              </span>
            </div>

            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">
              Neural Mesh Console &amp;{" "}
              {NEURAL_MESH_MANIFEST.totalPrograms.toLocaleString("en-US")}-Program Explorer
            </h1>
            <p className="text-[14px] leading-relaxed dash-text-muted">
              Neural Mesh connects all 1,541 Rust &amp; Python programs plus the Hebbwise Hebbian
              Router to solve agent tasks from saved past solutions, craft optimal LLM prompts,
              spawn &amp; train new agents in real time, and pull live public API data.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link href="/dashboard/approvals" className="dash-btn-secondary py-2 px-3 text-[12px]">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chat with Neural Mesh</span>
            </Link>
            <Link href="/legal" className="dash-btn-secondary py-2 px-3 text-[12px]">
              <Scale className="w-3.5 h-3.5" />
              <span>Data &amp; ZDR Policy</span>
            </Link>
          </div>
        </div>

        {/* Stats Ribbon */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {stats.map((st) => (
            <div
              key={st.label}
              className="rounded-xl p-3 border"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
              }}
            >
              <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle truncate">
                {st.label}
              </div>
              <div
                className="mt-1 font-mono text-xl font-bold tracking-tight"
                style={{ color: st.accent }}
              >
                {st.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Interactive Workspace — 3 Live Neural Mesh Tabs */}
      <section className="dash-card overflow-hidden">
        {/* Tab Bar */}
        <div
          className="p-3 sm:p-4 border-b flex flex-wrap items-center gap-2"
          style={{
            backgroundColor: "var(--dash-surface-2)",
            borderColor: "var(--dash-border)",
          }}
        >
          {(
            [
              {
                id: "solve",
                label: "1. Solve From Past Engrams & Route LLM",
                icon: Brain,
              },
              {
                id: "craft",
                label: "2. Prompt Crafter (Optimal LLM Prompt)",
                icon: Wand2,
              },
              {
                id: "spawn",
                label: "3. Spawn & Train New Agent Live",
                icon: Bot,
              },
            ] as {
              id: WorkspaceTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }[]
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-medium border transition-all"
                style={{
                  backgroundColor: active ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                  borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                  color: active ? "var(--dash-accent)" : "var(--dash-text-muted)",
                  fontWeight: active ? 600 : 500,
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Solve Problem From Past Engrams & Route LLM */}
        {activeTab === "solve" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSolveSubmit} className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="text-[16.5px] font-semibold">
                  Solve Problem From Past Engrams &amp; Route LLM
                </h2>
                <p className="text-[13px] dash-text-muted mt-0.5">
                  Checks Reflex Cache for a $0 verified solution first, runs ObstaclePredictor
                  hazard checks, picks the cheapest safe model, and selects exact Rust/Python
                  programs.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                  Try an example task
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SOLVE_EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setSolveProblem(ex)}
                      className="text-left px-2.5 py-1 rounded-lg text-[11.5px] border transition-colors"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }}
                    >
                      {ex.slice(0, 48)}…
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="nm-solve-problem"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                >
                  Problem or Agent Task
                </label>
                <textarea
                  id="nm-solve-problem"
                  rows={4}
                  required
                  value={solveProblem}
                  onChange={(e) => setSolveProblem(e.target.value)}
                  className="dash-input resize-y"
                  placeholder="Describe any bug, architecture task, audit, or classification job..."
                />
              </div>

              <div>
                <label
                  htmlFor="nm-solve-role"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                >
                  Specialist Role (Optional)
                </label>
                <select
                  id="nm-solve-role"
                  value={solveRole}
                  onChange={(e) => setSolveRole(e.target.value)}
                  className="dash-input"
                >
                  <option value="">Auto-Detect via Hebbwise Router</option>
                  {AGENT_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className="rounded-xl p-3.5 border space-y-2.5"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <label className="flex items-start gap-2.5 cursor-pointer text-[13px]">
                  <input
                    type="checkbox"
                    checked={saveEngram}
                    onChange={(e) => setSaveEngram(e.target.checked)}
                    className="mt-1 rounded"
                  />
                  <span>
                    <strong className="font-semibold">Save verified solution as new engram</strong>
                    <span className="block text-[12px] dash-text-subtle">
                      Stores a compact takeaway in Shared Memory so similar future tasks resolve at
                      $0.
                    </span>
                  </span>
                </label>

                {saveEngram && (
                  <input
                    type="text"
                    value={engramSummary}
                    onChange={(e) => setEngramSummary(e.target.value)}
                    placeholder="Concise verified invariant/takeaway to save (e.g., Always sort lock IDs)..."
                    className="dash-input text-[13px]"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={solving}
                className="dash-btn-primary w-full py-2.5 text-[13px]"
              >
                {solving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Running Neural Mesh &amp; Hebbwise Router...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Solve &amp; Route Task Now</span>
                  </>
                )}
              </button>
            </form>

            {/* Live Solve Output */}
            <div className="lg:col-span-7 space-y-4">
              {!solveResult ? (
                <div className="dash-card-muted p-8 text-center space-y-2.5">
                  <Brain className="w-9 h-9 mx-auto" style={{ color: "var(--dash-accent)" }} />
                  <h3 className="text-[15.5px] font-semibold">
                    Live Neural Mesh Reasoning Output
                  </h3>
                  <p className="text-[13px] dash-text-muted max-w-md mx-auto">
                    Submit a task on the left to inspect Reflex Cache hits, Hebbwise model routing,
                    ObstaclePredictor hazards, recommended specialist agent, and the exact Rust
                    &amp; Python modules engaged.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Top Routing Verdict Banner */}
                  {(() => {
                    const comp = deriveComplexityLabel(solveResult);
                    return (
                      <div
                        className="rounded-xl p-4 border space-y-3"
                        style={{
                          backgroundColor: "var(--dash-surface-2)",
                          borderColor: solveResult.engramHit
                            ? "var(--dash-green)"
                            : "var(--dash-border-strong)",
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11.5px] font-semibold"
                            style={{
                              backgroundColor: solveResult.engramHit
                                ? "var(--dash-green-bg)"
                                : "var(--dash-accent-bg)",
                              color: solveResult.engramHit
                                ? "var(--dash-green)"
                                : "var(--dash-accent)",
                            }}
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>
                              {solveResult.engramHit
                                ? "⚡ Reflex Cache Hit ($0 · 3.1 µs)"
                                : "Hebbwise KAN Routed Execution"}
                            </span>
                          </span>
                          <span
                            className="px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold"
                            style={{ backgroundColor: comp.bg, color: comp.fg }}
                          >
                            {comp.label}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div
                            className="rounded-lg p-3 border"
                            style={{
                              backgroundColor: "var(--dash-surface)",
                              borderColor: "var(--dash-border)",
                            }}
                          >
                            <div className="font-mono text-[10.5px] uppercase dash-text-subtle">
                              Routed Model
                            </div>
                            <div className="mt-0.5 font-mono text-[13.5px] font-semibold break-all">
                              {solveResult.routedModel}
                            </div>
                          </div>
                          <div
                            className="rounded-lg p-3 border"
                            style={{
                              backgroundColor: "var(--dash-surface)",
                              borderColor: "var(--dash-border)",
                            }}
                          >
                            <div className="font-mono text-[10.5px] uppercase dash-text-subtle">
                              Token Cost Saved
                            </div>
                            <div
                              className="mt-0.5 font-mono text-[16px] font-bold"
                              style={{ color: "var(--dash-green)" }}
                            >
                              -{solveResult.savingsPct.toLocaleString("en-US")}% vs Flagship
                            </div>
                          </div>
                          <div
                            className="rounded-lg p-3 border"
                            style={{
                              backgroundColor: "var(--dash-surface)",
                              borderColor: "var(--dash-border)",
                            }}
                          >
                            <div className="font-mono text-[10.5px] uppercase dash-text-subtle">
                              Recommended Specialist
                            </div>
                            <div className="mt-0.5 text-[13px] font-semibold truncate">
                              {recommendedAgentForSolve?.workspaceAgent?.name ||
                                recommendedAgentForSolve?.roleDef.label ||
                                "Autonomous Specialist"}
                            </div>
                            {recommendedAgentForSolve?.workspaceAgent && (
                              <Link
                                href={`/dashboard/approvals?agentId=${encodeURIComponent(
                                  recommendedAgentForSolve.workspaceAgent.id
                                )}`}
                                className="inline-flex items-center gap-1 font-mono text-[11px] mt-1 hover:underline"
                                style={{ color: "var(--dash-accent)" }}
                              >
                                <span>Dispatch in Chat</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Matched Past Engrams & ObstaclePredictor Hazards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Matched Past Engrams */}
                    <div
                      className="rounded-xl p-4 border space-y-2.5"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-mono text-[11.5px] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                          <Database
                            className="w-3.5 h-3.5"
                            style={{ color: "var(--dash-green)" }}
                          />
                          <span>
                            Matched Past Engrams (
                            {solveResult.matchedEngrams.length.toLocaleString("en-US")})
                          </span>
                        </h3>
                      </div>

                      {solveResult.matchedEngrams.length === 0 ? (
                        <p className="text-[12.5px] dash-text-muted">
                          No exact engram match yet — enable &ldquo;Save verified solution as new
                          engram&rdquo; to cache this pattern for future $0 recall.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {solveResult.matchedEngrams.map((eng) => (
                            <div
                              key={eng.key}
                              className="rounded-lg p-2.5 border text-[12.5px] space-y-1"
                              style={{
                                backgroundColor: "var(--dash-surface)",
                                borderColor: "var(--dash-border)",
                              }}
                            >
                              <div className="font-mono text-[11px] font-semibold flex items-center justify-between gap-2">
                                <span style={{ color: "var(--dash-green)" }}>{eng.key}</span>
                                <span className="dash-text-subtle text-[10px] truncate">
                                  {eng.sourceAgent}
                                </span>
                              </div>
                              <p className="dash-text-muted leading-snug">{eng.value}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* ObstaclePredictor Hazards */}
                    <div
                      className="rounded-xl p-4 border space-y-2.5"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <h3 className="font-mono text-[11.5px] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldAlert
                          className="w-3.5 h-3.5"
                          style={{
                            color:
                              solveResult.hazards.length > 0
                                ? "var(--dash-amber)"
                                : "var(--dash-green)",
                          }}
                        />
                        <span>
                          ObstaclePredictor Hazards (
                          {solveResult.hazards.length.toLocaleString("en-US")})
                        </span>
                      </h3>

                      {solveResult.hazards.length === 0 ? (
                        <div
                          className="rounded-lg p-3 text-[12.5px] flex items-start gap-2"
                          style={{
                            backgroundColor: "var(--dash-green-bg)",
                            color: "var(--dash-green)",
                          }}
                        >
                          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Pre-flight invariants clean — zero concurrency, financial, or security
                            hazards triggered.
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {solveResult.hazards.map((hz) => {
                            const isCrit = hz.severity.toUpperCase() === "CRITICAL";
                            return (
                              <div
                                key={hz.id}
                                className="rounded-lg p-2.5 border text-[12.5px] space-y-1"
                                style={{
                                  backgroundColor: isCrit
                                    ? "var(--dash-red-bg)"
                                    : "var(--dash-amber-bg)",
                                  borderColor: isCrit ? "var(--dash-red)" : "var(--dash-amber)",
                                  color: isCrit ? "var(--dash-red)" : "var(--dash-amber)",
                                }}
                              >
                                <div className="font-mono text-[11px] font-bold flex items-center gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {hz.id} · {hz.severity}
                                  </span>
                                </div>
                                <p className="leading-snug">{hz.mitigation}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Engaged Neural Mesh Rust/Python Programs */}
                  <div
                    className="rounded-xl p-4 border space-y-2.5"
                    style={{
                      backgroundColor: "var(--dash-surface-2)",
                      borderColor: "var(--dash-border)",
                    }}
                  >
                    <h3 className="font-mono text-[11.5px] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5" style={{ color: "var(--dash-accent)" }} />
                      <span>
                        Exact Neural Mesh Programs Engaged (
                        {solveResult.matchedPrograms.length.toLocaleString("en-US")})
                      </span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {solveResult.matchedPrograms.map((prog) => {
                        const lt = langBadgeTokens(prog.lang);
                        return (
                          <div
                            key={prog.id}
                            className="rounded-lg p-3 border flex flex-col justify-between gap-2"
                            style={{
                              backgroundColor: "var(--dash-surface)",
                              borderColor: "var(--dash-border)",
                            }}
                          >
                            <div className="space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[13px] font-semibold leading-snug">
                                  {prog.name}
                                </span>
                                <span
                                  className="px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold shrink-0"
                                  style={{ backgroundColor: lt.bg, color: lt.fg }}
                                >
                                  {prog.lang}
                                </span>
                              </div>
                              <div className="font-mono text-[11px] dash-text-subtle truncate">
                                {prog.path}
                              </div>
                              <p className="text-[12px] dash-text-muted line-clamp-2">
                                {describeProgramPurpose(prog)}
                              </p>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="font-mono text-[10.5px] dash-text-subtle truncate">
                                {prog.apiName}
                              </span>
                              <button
                                type="button"
                                onClick={() => openLiveApiDrawer(prog)}
                                className="font-mono text-[11px] font-semibold hover:underline shrink-0"
                                style={{ color: "var(--dash-accent)" }}
                              >
                                Test Live API →
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Prompt Crafter */}
        {activeTab === "craft" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleCraftSubmit} className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="text-[16.5px] font-semibold">
                  Prompt Crafter · Optimal LLM Prompt Generator
                </h2>
                <p className="text-[13px] dash-text-muted mt-0.5">
                  Transforms a raw goal into a compact Ephemeral Harness v2 prompt pre-injected
                  with verified engrams, scoped Rust/Python tools, and hazard guardrails.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                  Quick sample goals
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CRAFT_EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setCraftGoal(ex)}
                      className="text-left px-2.5 py-1 rounded-lg text-[11.5px] border transition-colors"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }}
                    >
                      {ex.slice(0, 46)}…
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="nm-craft-goal"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                >
                  Raw User Goal
                </label>
                <textarea
                  id="nm-craft-goal"
                  rows={4}
                  required
                  value={craftGoal}
                  onChange={(e) => setCraftGoal(e.target.value)}
                  className="dash-input resize-y"
                  placeholder="What do you want your LLM or agent to accomplish?"
                />
              </div>

              <div>
                <label
                  htmlFor="nm-craft-role"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                >
                  Target Specialist Role
                </label>
                <select
                  id="nm-craft-role"
                  value={craftRole}
                  onChange={(e) => setCraftRole(e.target.value)}
                  className="dash-input"
                >
                  {AGENT_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={crafting}
                className="dash-btn-primary w-full py-2.5 text-[13px]"
              >
                {crafting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Engineering Prompt...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Craft Optimal Prompt</span>
                  </>
                )}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {!craftResult ? (
                <div className="dash-card-muted p-8 text-center space-y-2.5">
                  <Wand2 className="w-9 h-9 mx-auto" style={{ color: "var(--dash-purple)" }} />
                  <h3 className="text-[15.5px] font-semibold">
                    Engineered Harness Prompt Preview
                  </h3>
                  <p className="text-[13px] dash-text-muted max-w-md mx-auto">
                    Click &ldquo;Craft Optimal Prompt&rdquo; to generate a ready-to-paste prompt
                    with pre-injected engrams, scoped tools, and ObstaclePredictor constraints.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Why this saves tokens breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div
                      className="rounded-xl p-3 border"
                      style={{
                        backgroundColor: "var(--dash-green-bg)",
                        borderColor: "var(--dash-green)",
                        color: "var(--dash-green)",
                      }}
                    >
                      <div className="font-mono text-[10.5px] uppercase font-semibold">
                        Estimated Token Savings
                      </div>
                      <div className="mt-0.5 font-mono text-[16px] font-bold">
                        -{craftResult.savingsPct.toLocaleString("en-US")}% ·{" "}
                        {craftResult.routedModel}
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-3 border"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <div className="font-mono text-[10.5px] uppercase dash-text-subtle">
                        Pre-Injected Engrams
                      </div>
                      <div className="mt-0.5 font-mono text-[14px] font-semibold">
                        {craftResult.matchedEngrams.length.toLocaleString("en-US")} verified
                        solutions
                      </div>
                      <div className="text-[11.5px] dash-text-subtle">
                        Skips repeated discovery turns
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-3 border"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <div className="font-mono text-[10.5px] uppercase dash-text-subtle">
                        Scoped Tools + Hazards
                      </div>
                      <div className="mt-0.5 font-mono text-[14px] font-semibold">
                        {craftResult.matchedPrograms.length.toLocaleString("en-US")} programs ·{" "}
                        {craftResult.hazards.length.toLocaleString("en-US")} guards
                      </div>
                      <div className="text-[11.5px] dash-text-subtle">
                        Prevents bloat &amp; retry loops
                      </div>
                    </div>
                  </div>

                  {/* Crafted Prompt Code Block + 1-Click Copy */}
                  <div className="dash-code p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] uppercase tracking-wider opacity-80">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>Neural Mesh Engineered Prompt</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCraftedPrompt}
                        className="dash-btn-primary py-1.5 px-3 text-[11.5px]"
                      >
                        {copiedPrompt ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied Prompt!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>1-Click Copy Prompt</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="text-[12.5px] leading-relaxed whitespace-pre-wrap break-words overflow-x-auto max-h-[380px]">
                      {craftResult.craftedPrompt}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Spawn & Train New Agent in Real Time */}
        {activeTab === "spawn" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSpawnSubmit} className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="text-[16.5px] font-semibold">
                  Spawn &amp; Train New Agent in Real Time
                </h2>
                <p className="text-[13px] dash-text-muted mt-0.5">
                  Describe your mission and industry sector. Neural Mesh auto-selects specialist
                  sub-agents, topology, consensus protocol, curated training packs, and live public
                  APIs — deploying instantly to Cloud MCP.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                  Example missions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SPAWN_EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setSpawnGoal(ex)}
                      className="text-left px-2.5 py-1 rounded-lg text-[11.5px] border transition-colors"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }}
                    >
                      {ex.slice(0, 48)}…
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="nm-spawn-goal"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                >
                  Mission Goal
                </label>
                <textarea
                  id="nm-spawn-goal"
                  rows={4}
                  required
                  value={spawnGoal}
                  onChange={(e) => setSpawnGoal(e.target.value)}
                  className="dash-input resize-y"
                  placeholder="Describe what this autonomous agent, swarm, or hive-mind should own..."
                />
              </div>

              <div>
                <label
                  htmlFor="nm-spawn-sector"
                  className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle mb-1"
                >
                  Company Sector
                </label>
                <select
                  id="nm-spawn-sector"
                  value={spawnSector}
                  onChange={(e) => setSpawnSector(e.target.value)}
                  className="dash-input"
                >
                  {COMPANY_SECTORS.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>

              {!roleSpec.permissions.createAndTrainAgents ? (
                <div
                  className="rounded-xl p-3 border font-mono text-[12px] flex flex-wrap items-center justify-between gap-2"
                  style={{
                    backgroundColor: "var(--dash-amber-bg)",
                    borderColor: "var(--dash-amber)",
                    color: "var(--dash-amber)",
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Tier &lsquo;{roleSpec.label}&rsquo;
                      {roleSpec.isBuiltIn === false ? " (Custom)" : ""} cannot spawn agents
                      (Create &amp; Train Agents permission required).
                    </span>
                  </span>
                  <Link href="/dashboard/keys" className="underline font-semibold">
                    Roles →
                  </Link>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={spawning}
                  className="dash-btn-primary w-full py-2.5 text-[13px]"
                >
                  {spawning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Spawning &amp; Training Harness...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Spawn &amp; Auto-Train Agent</span>
                    </>
                  )}
                </button>
              )}
            </form>

            <div className="lg:col-span-7 space-y-4">
              {!spawnResult ? (
                <div className="dash-card-muted p-8 text-center space-y-2.5">
                  <Bot className="w-9 h-9 mx-auto" style={{ color: "var(--dash-green)" }} />
                  <h3 className="text-[15.5px] font-semibold">
                    Autonomous Agent &amp; Swarm Provisioner
                  </h3>
                  <p className="text-[13px] dash-text-muted max-w-md mx-auto">
                    Your newly created agent will appear here immediately with its selected domain
                    training packs, connected live public APIs, and 1-click links to train further
                    or download the complete ZIP codebase.
                  </p>
                </div>
              ) : (
                <div
                  className="rounded-xl p-5 border space-y-4"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-green)",
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                        style={{
                          backgroundColor: "var(--dash-green-bg)",
                          color: "var(--dash-green)",
                        }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Live &amp; Auto-Trained on Cloud MCP</span>
                      </span>
                      <h3 className="text-[18px] font-semibold">{spawnResult.agent.name}</h3>
                      <p className="text-[12.5px] dash-text-muted">
                        {spawnResult.agent.useCase}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                      <span
                        className="px-2 py-1 rounded-md uppercase font-semibold"
                        style={{
                          backgroundColor: "var(--dash-purple-bg)",
                          color: "var(--dash-purple)",
                        }}
                      >
                        {spawnResult.agent.architecture}
                      </span>
                      {spawnResult.agent.topology && (
                        <span
                          className="px-2 py-1 rounded-md"
                          style={{
                            backgroundColor: "var(--dash-accent-bg)",
                            color: "var(--dash-accent)",
                          }}
                        >
                          {spawnResult.agent.topology}
                        </span>
                      )}
                      {spawnResult.agent.consensus && (
                        <span
                          className="px-2 py-1 rounded-md"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            color: "var(--dash-text-muted)",
                            border: "1px solid var(--dash-border)",
                          }}
                        >
                          {spawnResult.agent.consensus}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Selected Training Packs */}
                  <div className="space-y-2">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider dash-text-subtle">
                      Auto-Selected Training Packs (
                      {spawnResult.recommendedPacks.length.toLocaleString("en-US")})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {spawnResult.recommendedPacks.map((rec) => (
                        <div
                          key={rec.pack.id}
                          className="rounded-lg p-3 border space-y-1"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: "var(--dash-border)",
                          }}
                        >
                          <div className="font-mono text-[10.5px] uppercase" style={{ color: "var(--dash-accent)" }}>
                            {rec.pack.domain}
                          </div>
                          <div className="text-[13px] font-semibold leading-snug">
                            {rec.pack.name}
                          </div>
                          <div className="font-mono text-[10.5px] dash-text-subtle">
                            {rec.pack.sizeLabel}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Connected Public APIs + Sub-Agents */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      className="rounded-lg p-3 border space-y-1.5"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <div className="font-mono text-[10.5px] uppercase dash-text-subtle flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" style={{ color: "var(--dash-accent)" }} />
                        <span>Connected Public APIs</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(spawnResult.agent.connectedApis || []).map((apiId) => (
                          <span
                            key={apiId}
                            className="px-2 py-0.5 rounded-md font-mono text-[11px]"
                            style={{
                              backgroundColor: "var(--dash-accent-bg)",
                              color: "var(--dash-accent)",
                            }}
                          >
                            {apiNameById[apiId] || apiId}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className="rounded-lg p-3 border space-y-1.5"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        borderColor: "var(--dash-border)",
                      }}
                    >
                      <div className="font-mono text-[10.5px] uppercase dash-text-subtle flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" style={{ color: "var(--dash-purple)" }} />
                        <span>
                          Provisioned Workers (
                          {(spawnResult.agent.workerCount || 1).toLocaleString("en-US")})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(spawnResult.agent.subAgents || []).map((sa) => (
                          <span
                            key={sa.id}
                            className="px-2 py-0.5 rounded-md font-mono text-[11px]"
                            style={{
                              backgroundColor: "var(--dash-purple-bg)",
                              color: "var(--dash-purple)",
                            }}
                          >
                            {sa.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Direct Action Buttons */}
                  <div
                    className="pt-3 border-t flex flex-wrap items-center gap-2"
                    style={{ borderColor: "var(--dash-border)" }}
                  >
                    <Link
                      href={`/dashboard/studio/train?agentId=${encodeURIComponent(
                        spawnResult.agent.id
                      )}`}
                      className="dash-btn-primary py-2 px-3.5 text-[12px]"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Customize in Harness Trainer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <a
                      href={`/api/agents/${encodeURIComponent(
                        spawnResult.agent.id
                      )}/download?mode=with-harness&lang=ts`}
                      className="dash-btn-secondary py-2 px-3 text-[12px]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download ZIP (TS)</span>
                    </a>

                    <a
                      href={`/api/agents/${encodeURIComponent(
                        spawnResult.agent.id
                      )}/download?mode=with-harness&lang=py`}
                      className="dash-btn-secondary py-2 px-3 text-[12px]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download ZIP (Python)</span>
                    </a>

                    <Link
                      href={`/dashboard/approvals?agentId=${encodeURIComponent(
                        spawnResult.agent.id
                      )}`}
                      className="dash-btn-secondary py-2 px-3 text-[12px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat Live</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Shared Memory Engram Vault */}
      <section className="dash-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold flex items-center gap-2">
              <Database className="w-4 h-4" style={{ color: "var(--dash-green)" }} />
              <span>Shared Memory Engram Vault</span>
              <span
                className="px-2 py-0.5 rounded-full font-mono text-[11px]"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  color: "var(--dash-green)",
                }}
              >
                {data.sharedMemory.length.toLocaleString("en-US")} verified
              </span>
            </h2>
            <p className="text-[13px] dash-text-muted mt-0.5">
              Verified solutions stored in your workspace&rsquo;s CRDT Shared Memory are recalled in
              3.1 µs for $0 across every connected agent and MCP session.{" "}
              <Link
                href="/legal"
                className="font-medium hover:underline inline-flex items-center gap-1"
                style={{ color: "var(--dash-accent)" }}
              >
                <span>How stored solutions &amp; tenant isolation work →</span>
              </Link>
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 dash-text-subtle pointer-events-none" />
            <input
              type="text"
              value={memorySearch}
              onChange={(e) => setMemorySearch(e.target.value)}
              placeholder="Search engram keys or solutions..."
              className="dash-input pl-9 py-2 text-[13px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Searchable Engrams List */}
          <div className="lg:col-span-7 space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredMemory.length === 0 ? (
              <div className="dash-card-muted p-6 text-center text-[13px] dash-text-muted">
                No matching engrams found. Save a new verified solution on the right.
              </div>
            ) : (
              filteredMemory.map((mem) => (
                <div
                  key={mem.key}
                  className="rounded-xl p-3.5 border space-y-1.5"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px]">
                    <span className="font-semibold" style={{ color: "var(--dash-green)" }}>
                      {mem.key}
                    </span>
                    <div className="flex items-center gap-2 dash-text-subtle text-[10.5px]">
                      <span>{mem.sourceAgent}</span>
                      <span>·</span>
                      <span>{formatDateShort(mem.updatedAt)}</span>
                    </div>
                  </div>
                  <p className="text-[13px] leading-relaxed dash-text-muted">{mem.value}</p>
                </div>
              ))
            )}
          </div>

          {/* Quick Save New Solution Engram Form */}
          <form
            onSubmit={handleSaveMemory}
            className="lg:col-span-5 dash-card-muted p-4 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
              <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider">
                Save New Solution Engram
              </h3>
            </div>

            <div>
              <label
                htmlFor="mem-key"
                className="block font-mono text-[10.5px] uppercase dash-text-subtle mb-1"
              >
                Engram Key
              </label>
              <input
                id="mem-key"
                type="text"
                required
                value={newMemKey}
                onChange={(e) => setNewMemKey(e.target.value)}
                placeholder="e.g., engram:oauth_pkce_rotation"
                className="dash-input py-2 text-[13px] font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="mem-value"
                className="block font-mono text-[10.5px] uppercase dash-text-subtle mb-1"
              >
                Verified Solution / Invariant
              </label>
              <textarea
                id="mem-value"
                rows={3}
                required
                value={newMemValue}
                onChange={(e) => setNewMemValue(e.target.value)}
                placeholder="Write the exact verified rule or fix agents should recall automatically..."
                className="dash-input py-2 text-[13px] resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="mem-source"
                className="block font-mono text-[10.5px] uppercase dash-text-subtle mb-1"
              >
                Source Agent / Author
              </label>
              <input
                id="mem-source"
                type="text"
                value={newMemSource}
                onChange={(e) => setNewMemSource(e.target.value)}
                placeholder="Nexos Web Dashboard"
                className="dash-input py-2 text-[13px]"
              />
            </div>

            <button
              type="submit"
              disabled={savingMem}
              className="dash-btn-primary w-full py-2 text-[12.5px]"
            >
              {savingMem ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving Engram...</span>
                </>
              ) : (
                <>
                  <Database className="w-3.5 h-3.5" />
                  <span>Save to Shared Memory</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>

      {/* Full 1,541-Program Neural Mesh & Hebbwise Explorer */}
      <section className="dash-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold flex items-center gap-2">
              <FolderTree className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
              <span>
                Full {NEURAL_MESH_MANIFEST.totalPrograms.toLocaleString("en-US")}-Program Neural
                Mesh &amp; Hebbwise Explorer
              </span>
            </h2>
            <p className="text-[13px] dash-text-muted mt-0.5">
              Browse every Rust &amp; Python engine across{" "}
              <code className="font-mono">hebbwise</code>, outside <code className="font-mono">src/</code>,{" "}
              <code className="font-mono">src/</code> root, <code className="font-mono">src/bin/</code>, and{" "}
              {NEURAL_MESH_MANIFEST.srcSubfolderCount.toLocaleString("en-US")} specialized{" "}
              <code className="font-mono">src/*</code> directories — and test their live public API
              connectors directly.
            </p>
          </div>

          <div className="font-mono text-[12px] dash-text-muted shrink-0">
            Matching:{" "}
            <strong style={{ color: "var(--dash-text)" }}>
              {filteredPrograms.length.toLocaleString("en-US")}
            </strong>{" "}
            of {NEURAL_MESH_MANIFEST.totalPrograms.toLocaleString("en-US")} programs
          </div>
        </div>

        {/* Filter Bar */}
        <div className="space-y-3">
          {/* Search + Language + Category */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 dash-text-subtle pointer-events-none" />
              <input
                type="text"
                value={progSearch}
                onChange={(e) => {
                  setProgSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search human name, purpose, path, folder, or public API..."
                className="dash-input pl-9 text-[13px]"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5">
              {(["all", "Rust", "Python"] as LangFilter[]).map((lf) => {
                const active = langFilter === lf;
                return (
                  <button
                    key={lf}
                    type="button"
                    onClick={() => {
                      setLangFilter(lf);
                      setPage(1);
                    }}
                    className="flex-1 px-3 py-2 rounded-lg font-mono text-[12px] font-medium border transition-colors"
                    style={{
                      backgroundColor: active ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                      borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                      color: active ? "var(--dash-accent)" : "var(--dash-text-muted)",
                    }}
                  >
                    {lf === "all" ? "All Langs" : lf}
                  </button>
                );
              })}
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="dash-input text-[13px]"
              >
                <option value="all">
                  All Categories ({NEURAL_MESH_MANIFEST.totalPrograms.toLocaleString("en-US")})
                </option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label} ({cat.count.toLocaleString("en-US")})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Zone Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {
                  id: "all",
                  label: `All (${zoneCounts.all.toLocaleString("en-US")})`,
                },
                {
                  id: "hebbwise",
                  label: `Hebbwise / Hebbian Router (${zoneCounts.hebbwise.toLocaleString(
                    "en-US"
                  )})`,
                },
                {
                  id: "outside-src",
                  label: `Outside src/ (${zoneCounts.outsideSrc.toLocaleString("en-US")})`,
                },
                {
                  id: "src-root",
                  label: `src/ Root (${zoneCounts.srcRoot.toLocaleString("en-US")})`,
                },
                {
                  id: "src/bin",
                  label: `src/bin/ (${zoneCounts.srcBin.toLocaleString("en-US")})`,
                },
                {
                  id: "src-subfolders",
                  label: `src/* Subfolders (${NEURAL_MESH_MANIFEST.srcSubfolderCount.toLocaleString(
                    "en-US"
                  )} dirs · ${zoneCounts.srcSubfolders.toLocaleString("en-US")})`,
                },
              ] as { id: ZoneFilter; label: string }[]
            ).map((z) => {
              const active = zoneFilter === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    setZoneFilter(z.id);
                    setPage(1);
                  }}
                  className="px-3 py-1.5 rounded-lg font-mono text-[11.5px] font-medium border transition-colors"
                  style={{
                    backgroundColor: active ? "var(--dash-purple-bg)" : "var(--dash-surface-2)",
                    borderColor: active ? "var(--dash-purple)" : "var(--dash-border)",
                    color: active ? "var(--dash-purple)" : "var(--dash-text-muted)",
                  }}
                >
                  {z.label}
                </button>
              );
            })}

            {(progSearch || zoneFilter !== "all" || langFilter !== "all" || categoryFilter !== "all") && (
              <button
                type="button"
                onClick={resetExplorerFilters}
                className="px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] hover:underline"
                style={{ color: "var(--dash-accent)" }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Top Pagination Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 rounded-xl border font-mono text-[12px]"
          style={{
            backgroundColor: "var(--dash-surface-2)",
            borderColor: "var(--dash-border)",
          }}
        >
          <span className="dash-text-muted">
            {filteredPrograms.length === 0
              ? "Showing 0 programs"
              : `Showing ${(pageStartIndex + 1).toLocaleString("en-US")}–${Math.min(
                  pageStartIndex + PAGE_SIZE,
                  filteredPrograms.length
                ).toLocaleString("en-US")} of ${filteredPrograms.length.toLocaleString(
                  "en-US"
                )} matching programs`}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="dash-btn-secondary py-1.5 px-2.5 text-[11.5px]"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <span className="px-2 dash-text-subtle">
              Page {safePage.toLocaleString("en-US")} / {totalPages.toLocaleString("en-US")}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="dash-btn-secondary py-1.5 px-2.5 text-[11.5px]"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Paginated Program Cards Grid (24 per page) */}
        {paginatedPrograms.length === 0 ? (
          <div className="dash-card-muted p-10 text-center space-y-2.5">
            <Search className="w-8 h-8 mx-auto dash-text-subtle" />
            <h3 className="text-[15px] font-semibold">No programs match your current filters</h3>
            <p className="text-[13px] dash-text-muted">
              Try clearing your search term or switching back to All zones and categories.
            </p>
            <button
              type="button"
              onClick={resetExplorerFilters}
              className="dash-btn-secondary py-2 px-3.5 text-[12px]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginatedPrograms.map((prog) => {
              const lt = langBadgeTokens(prog.lang);
              return (
                <article
                  key={prog.id}
                  className="rounded-xl p-4 border flex flex-col justify-between gap-3 transition-colors"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border)",
                  }}
                >
                  <div className="space-y-2">
                    {/* Name + Language Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[14.5px] font-semibold leading-snug">{prog.name}</h3>
                      <span
                        className="px-2 py-0.5 rounded-md font-mono text-[10.5px] font-semibold shrink-0"
                        style={{ backgroundColor: lt.bg, color: lt.fg }}
                      >
                        {prog.lang}
                      </span>
                    </div>

                    {/* Zone + Relative Repo Path */}
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                      <span
                        className="px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: "var(--dash-surface)",
                          color: "var(--dash-purple)",
                          border: "1px solid var(--dash-border)",
                        }}
                      >
                        {prog.zone}
                      </span>
                      <span
                        className="dash-text-subtle truncate max-w-full"
                        title={prog.path}
                      >
                        {prog.path}
                      </span>
                    </div>

                    {/* What It Helps With */}
                    <p className="text-[12.5px] leading-relaxed dash-text-muted line-clamp-3">
                      {describeProgramPurpose(prog)}
                    </p>
                  </div>

                  {/* Connected Public API + Test Live API Button */}
                  <div
                    className="pt-2.5 border-t flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--dash-border)" }}
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                        Public API Connector
                      </div>
                      <div
                        className="text-[11.5px] font-medium truncate"
                        title={prog.apiName}
                      >
                        {prog.apiName}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openLiveApiDrawer(prog)}
                      className="dash-btn-secondary py-1.5 px-2.5 text-[11.5px] shrink-0"
                    >
                      <Play className="w-3 h-3" />
                      <span>Test Live API</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Pagination Bar */}
        {filteredPrograms.length > PAGE_SIZE && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-[12px]">
            <span className="dash-text-subtle">
              Page {safePage.toLocaleString("en-US")} of {totalPages.toLocaleString("en-US")} (
              {filteredPrograms.length.toLocaleString("en-US")} programs)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="dash-btn-secondary py-1.5 px-3 text-[12px]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="dash-btn-secondary py-1.5 px-3 text-[12px]"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Inline Live Public API Inspector Modal / Drawer */}
      {apiModalProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(3, 7, 16, 0.65)", backdropFilter: "blur(6px)" }}
          role="dialog"
          aria-modal="true"
          aria-label={`Live Public API Connector for ${apiModalProgram.name}`}
          onClick={() => setApiModalProgram(null)}
        >
          <div
            className="dash-card w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden"
            style={{ borderColor: "var(--dash-border-strong)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="px-5 py-4 border-b flex items-start justify-between gap-3"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
              }}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10.5px] font-semibold"
                    style={{
                      backgroundColor: "var(--dash-accent-bg)",
                      color: "var(--dash-accent)",
                    }}
                  >
                    <Globe className="w-3 h-3" />
                    <span>{apiModalProgram.apiName}</span>
                  </span>
                  <span className="font-mono text-[11px] dash-text-subtle">
                    connector: {apiModalProgram.apiId}
                  </span>
                </div>
                <h3 className="text-[17px] font-semibold truncate">{apiModalProgram.name}</h3>
                <p className="font-mono text-[11.5px] dash-text-subtle truncate">
                  {apiModalProgram.path}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setApiModalProgram(null)}
                aria-label="Close live API drawer"
                className="p-1.5 rounded-lg border"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border)",
                  color: "var(--dash-text-muted)",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto">
              <p className="text-[13px] dash-text-muted leading-relaxed">
                {describeProgramPurpose(apiModalProgram)}
              </p>

              {/* Interactive Query Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runLiveApiQuery(apiModalProgram, apiQueryInput.trim());
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={apiQueryInput}
                  onChange={(e) => setApiQueryInput(e.target.value)}
                  placeholder="Query parameter for public API..."
                  className="dash-input py-2 text-[13px] font-mono"
                />
                <button
                  type="submit"
                  disabled={apiLoading}
                  className="dash-btn-primary py-2 px-3.5 text-[12px] shrink-0"
                >
                  {apiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>Query Live</span>
                </button>
              </form>

              {/* Result State */}
              {apiLoading ? (
                <div className="dash-card-muted p-8 text-center space-y-2">
                  <Loader2
                    className="w-6 h-6 animate-spin mx-auto"
                    style={{ color: "var(--dash-accent)" }}
                  />
                  <p className="font-mono text-[12px] dash-text-muted">
                    Fetching live public data via /api/neural-mesh/public-data...
                  </p>
                </div>
              ) : apiError ? (
                <div
                  className="rounded-xl p-4 border font-mono text-[12.5px]"
                  style={{
                    backgroundColor: "var(--dash-red-bg)",
                    borderColor: "var(--dash-red)",
                    color: "var(--dash-red)",
                  }}
                >
                  {apiError}
                </div>
              ) : apiResponse ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px]">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold"
                      style={{
                        backgroundColor: apiResponse.live
                          ? "var(--dash-green-bg)"
                          : "var(--dash-amber-bg)",
                        color: apiResponse.live ? "var(--dash-green)" : "var(--dash-amber)",
                      }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {apiResponse.live ? "Live Public API Response" : "Cached Fallback Snapshot"}
                      </span>
                    </span>

                    <a
                      href={apiResponse.endpoint}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline truncate max-w-[340px]"
                      style={{ color: "var(--dash-accent)" }}
                    >
                      <span className="truncate">{apiResponse.endpoint}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>

                  {apiResponse.note && (
                    <div
                      className="rounded-lg px-3 py-2 text-[12px] font-mono"
                      style={{
                        backgroundColor: "var(--dash-amber-bg)",
                        color: "var(--dash-amber)",
                      }}
                    >
                      {apiResponse.note}
                    </div>
                  )}

                  <div className="dash-code p-3.5 overflow-x-auto max-h-[320px]">
                    <div className="text-[10px] uppercase tracking-wider opacity-60 mb-1.5">
                      Live Structured Payload
                    </div>
                    <pre className="text-[12px] leading-relaxed whitespace-pre-wrap break-words">
                      {JSON.stringify(apiResponse.records, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
