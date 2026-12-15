"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  Database,
  Download,
  FileCode2,
  FileText,
  FolderArchive,
  GitBranch,
  Globe,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Zap,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useDashboard, type DashboardAgent } from "@/components/dashboard/DashboardContext";
import { buildAgentCommandSlug, buildAgentPromptName } from "@/lib/platform-types";
import {
  recommendTrainingPacks,
  TRAINING_DATA_PACKS,
  type TrainingDataPack,
} from "@/lib/training-packs";

type DomainFilterId =
  | "All"
  | "Engineering"
  | "Security & QA"
  | "Design"
  | "Business"
  | "Finance"
  | "Marketing"
  | "Science/STEM"
  | "Biology"
  | "Math"
  | "Game Dev"
  | "Content"
  | "Legal"
  | "AI/ML";

const DOMAIN_FILTERS: DomainFilterId[] = [
  "All",
  "Engineering",
  "Security & QA",
  "Design",
  "Business",
  "Finance",
  "Marketing",
  "Science/STEM",
  "Biology",
  "Math",
  "Game Dev",
  "Content",
  "Legal",
  "AI/ML",
];

function matchesDomainFilter(pack: TrainingDataPack, filter: DomainFilterId): boolean {
  switch (filter) {
    case "All":
      return true;
    case "Engineering":
      return pack.category === "Engineering";
    case "Security & QA":
      return pack.category === "Security & QA";
    case "Design":
      return pack.id === "pack_ui_ux_design" || pack.category === "Design & Product";
    case "Business":
      return pack.id === "pack_business_strategy" || pack.id === "pack_email_outbound";
    case "Finance":
      return pack.id === "pack_finance_quant";
    case "Marketing":
      return pack.id === "pack_marketing_cro" || pack.id === "pack_email_outbound";
    case "Science/STEM":
      return pack.category === "Science & STEM";
    case "Biology":
      return pack.id === "pack_biology_biotech";
    case "Math":
      return pack.id === "pack_math_formal";
    case "Game Dev":
      return pack.id === "pack_game_creation";
    case "Content":
      return pack.id === "pack_content_creation";
    case "Legal":
      return pack.id === "pack_legal_compliance";
    case "AI/ML":
      return pack.id === "pack_ai_ml_research";
    default:
      return true;
  }
}

interface PublicApiConnectorSpec {
  id: string;
  shortName: string;
  label: string;
  description: string;
  defaultQuery: string;
}

const PUBLIC_API_CONNECTORS: PublicApiConnectorSpec[] = [
  {
    id: "github_packages",
    shortName: "github",
    label: "GitHub REST + Crates.io + PyPI",
    description: "Live open-source repositories, stars, package patterns & code architecture.",
    defaultQuery: "ai agents",
  },
  {
    id: "openalex_science",
    shortName: "openalex",
    label: "OpenAlex & arXiv Science",
    description: "Peer-reviewed STEM papers, citation graphs & mathematics preprints.",
    defaultQuery: "neural routing",
  },
  {
    id: "uniprot_bio",
    shortName: "uniprot",
    label: "UniProt Biotech & Proteins",
    description: "Reviewed protein accessions, molecular annotations & life-sciences records.",
    defaultQuery: "reviewed:true AND kinase",
  },
  {
    id: "finance_macro",
    shortName: "frankfurter",
    label: "Frankfurter FX & Macro Rates",
    description: "Real-time ECB exchange rates & financial benchmarks for FinOps ledgers.",
    defaultQuery: "USD",
  },
  {
    id: "hf_ai_models",
    shortName: "huggingface",
    label: "Hugging Face Model Hub",
    description: "Trending open-weights models, download telemetry & eval benchmarks.",
    defaultQuery: "qwen",
  },
  {
    id: "osv_security",
    shortName: "osv",
    label: "OSV.dev & NVD Security CVEs",
    description: "Real-time npm/PyPI/Rust vulnerability advisories for AppSec verification.",
    defaultQuery: "next",
  },
  {
    id: "web_design_standards",
    shortName: "mdn",
    label: "MDN Web Docs & W3C Specs",
    description: "Canonical HTML, CSS, accessibility & browser API standards.",
    defaultQuery: "css grid",
  },
  {
    id: "world_knowledge",
    shortName: "wikipedia",
    label: "Wikipedia & Public Knowledge",
    description: "Structured encyclopedic entity summaries & domain verification.",
    defaultQuery: "Artificial intelligence",
  },
];

interface LiveApiFetchResponse {
  ok: boolean;
  live: boolean;
  apiId: string;
  endpoint: string;
  note?: string;
  records: unknown;
}

interface GeneratedCodePreview {
  folderName: string;
  mode: "with-harness" | "standalone";
  lang: "ts" | "py";
  files: { path: string; content: string }[];
}

export default function StudioTrainPage() {
  const { user } = useAuth();
  const {
    data,
    studioDraft,
    setStudioDraft,
    postAction,
    showToast,
    activeRoleSpec,
  } = useDashboard();

  const [urlAgentId, setUrlAgentId] = useState<string | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");
  const [deployingDraft, setDeployingDraft] = useState(false);

  // Training configuration state
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);
  const [trainedRepos, setTrainedRepos] = useState<string[]>([]);
  const [repoInput, setRepoInput] = useState("");
  const [customData, setCustomData] = useState("");
  const [selectedApis, setSelectedApis] = useState<string[]>([]);

  // Library search & filter
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDomain, setActiveDomain] = useState<DomainFilterId>("All");

  // Live public API tester
  const [testApiId, setTestApiId] = useState<string>("github_packages");
  const [testApiQuery, setTestApiQuery] = useState<string>("ai agents");
  const [testingApi, setTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState<LiveApiFetchResponse | null>(null);

  // Train action state
  const [training, setTraining] = useState(false);
  const [trainResult, setTrainResult] = useState<{
    agentName: string;
    beforeCachePct: number;
    afterCachePct: number;
    packsCount: number;
    reposCount: number;
    apisCount: number;
  } | null>(null);

  // Code Export & Live Code Inspector state
  const [codeMode, setCodeMode] = useState<"with-harness" | "standalone">("with-harness");
  const [codeLang, setCodeLang] = useState<"ts" | "py">("ts");
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [codePreview, setCodePreview] = useState<GeneratedCodePreview | null>(null);
  const [activeFilePath, setActiveFilePath] = useState<string>("");
  const [copiedFile, setCopiedFile] = useState(false);
  const [copiedEditorCmd, setCopiedEditorCmd] = useState(false);
  const [copiedToolSnippet, setCopiedToolSnippet] = useState(false);

  const canTrainAgents = activeRoleSpec.permissions.createAndTrainAgents;
  const hasHiveMind = Boolean(user?.entitlements?.hiveMind);

  // Read ?agentId= safely in useEffect (avoiding useSearchParams Suspense issues)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("agentId");
      if (id) {
        setUrlAgentId(id);
      }
    } catch {
      // Ignore URL parse errors
    }
  }, []);

  // Resolve target agent once data.agents / urlAgentId / studioDraft.createdAgentId are available
  useEffect(() => {
    if (data.agents.length === 0) {
      setSelectedAgentId("");
      return;
    }
    const existingIds = new Set(data.agents.map((a) => a.id));
    if (urlAgentId && existingIds.has(urlAgentId)) {
      setSelectedAgentId((curr) => (curr === urlAgentId ? curr : urlAgentId));
      return;
    }
    if (selectedAgentId && existingIds.has(selectedAgentId)) {
      return;
    }
    if (studioDraft.createdAgentId && existingIds.has(studioDraft.createdAgentId)) {
      setSelectedAgentId(studioDraft.createdAgentId);
      return;
    }
    setSelectedAgentId(data.agents[0].id);
  }, [data.agents, urlAgentId, studioDraft.createdAgentId, selectedAgentId]);

  const activeAgent: DashboardAgent | null = useMemo(() => {
    if (!selectedAgentId) return null;
    return data.agents.find((a) => a.id === selectedAgentId) || null;
  }, [data.agents, selectedAgentId]);

  // Hydrate training selections whenever activeAgent changes
  useEffect(() => {
    if (!activeAgent) return;
    setSelectedPacks(activeAgent.trainingPacks ? [...activeAgent.trainingPacks] : []);
    const initialRepos =
      activeAgent.trainedRepos && activeAgent.trainedRepos.length > 0
        ? [...activeAgent.trainedRepos]
        : activeAgent.repoSource &&
          activeAgent.repoSource !== "workspace-custom" &&
          !activeAgent.repoSource.startsWith("neural-mesh://")
        ? [activeAgent.repoSource]
        : [];
    setTrainedRepos(initialRepos);
    setSelectedApis(activeAgent.connectedApis ? [...activeAgent.connectedApis] : []);
    setTrainResult(null);
    setCodePreview(null);
    setActiveFilePath("");
    setCopiedEditorCmd(false);
    setCopiedToolSnippet(false);
  }, [activeAgent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Smart Recommended Training Packs Engine
  const recommendations = useMemo(() => {
    const sector = activeAgent?.companySector || studioDraft.companySector;
    const name = activeAgent?.name || studioDraft.name;
    const roles = (
      activeAgent?.subAgents && activeAgent.subAgents.length > 0
        ? activeAgent.subAgents
        : studioDraft.subAgents
    ).map((s) => s.role);
    const useCase = activeAgent?.useCase || studioDraft.useCase;

    return recommendTrainingPacks({
      companySector: sector,
      agentName: name,
      roles,
      useCase,
      existingAgentNames: data.agents.map((a) => a.name),
      existingAgentTools: data.agents.flatMap((a) => a.tools),
    });
  }, [activeAgent, studioDraft, data.agents]);

  const topFourRecs = useMemo(() => recommendations.slice(0, 4), [recommendations]);
  const topFourIdSet = useMemo(() => new Set(topFourRecs.map((r) => r.pack.id)), [topFourRecs]);
  const topScore = useMemo(() => Math.max(80, topFourRecs[0]?.score || 80), [topFourRecs]);

  const filteredPacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRAINING_DATA_PACKS.filter((pack) => {
      if (!matchesDomainFilter(pack, activeDomain)) return false;
      if (!q) return true;
      const haystack = [
        pack.name,
        pack.domain,
        pack.category,
        pack.summary,
        pack.publicApiName,
        ...pack.keywords,
        ...pack.sampleInvariants,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, activeDomain]);

  const customCorpusBytes = useMemo(() => {
    if (!customData) return 0;
    return new TextEncoder().encode(customData).length;
  }, [customData]);

  const linkedDatasets = useMemo(() => {
    if (!activeAgent) return [];
    return data.trainingDatasets.filter((d) => d.linkedAgentIds.includes(activeAgent.id));
  }, [data.trainingDatasets, activeAgent]);

  const draftNotYetDeployed = useMemo(() => {
    if (!studioDraft.name.trim()) return false;
    if (!studioDraft.createdAgentId) return true;
    return !data.agents.some((a) => a.id === studioDraft.createdAgentId);
  }, [studioDraft.name, studioDraft.createdAgentId, data.agents]);

  const togglePack = (packId: string) => {
    setSelectedPacks((prev) =>
      prev.includes(packId) ? prev.filter((id) => id !== packId) : [...prev, packId]
    );
  };

  const toggleApi = (apiId: string) => {
    setSelectedApis((prev) =>
      prev.includes(apiId) ? prev.filter((id) => id !== apiId) : [...prev, apiId]
    );
  };

  const handleSelectAllRecommended = () => {
    const recPackIds = topFourRecs.map((r) => r.pack.id);
    const recApiIds = topFourRecs.map((r) => r.pack.publicApiId);
    setSelectedPacks((prev) => Array.from(new Set([...prev, ...recPackIds])));
    setSelectedApis((prev) => Array.from(new Set([...prev, ...recApiIds])));
    showToast(
      `Selected all ${recPackIds.length.toLocaleString("en-US")} recommended packs & linked their live public APIs.`,
      "ok"
    );
  };

  const handleAddRepo = () => {
    const trimmed = repoInput.trim();
    if (!trimmed) return;
    if (trainedRepos.includes(trimmed)) {
      showToast("That repository is already attached.", "err");
      return;
    }
    setTrainedRepos((prev) => [...prev, trimmed].slice(0, 10));
    setRepoInput("");
  };

  const handleRemoveRepo = (repo: string) => {
    setTrainedRepos((prev) => prev.filter((r) => r !== repo));
  };

  const handleDeployDraftFirst = async () => {
    if (!canTrainAgents) {
      showToast(
        `Tier '${activeRoleSpec.label}' cannot create agents. Switch to a tier with Create & Train Agents permission.`,
        "err"
      );
      return;
    }
    const targetArch =
      studioDraft.architecture === "hive-mind" && !hasHiveMind
        ? "swarm"
        : studioDraft.architecture;

    setDeployingDraft(true);
    try {
      const res = await postAction<{ ok: boolean; agent?: DashboardAgent }>("create_agent", {
        name: studioDraft.name.trim() || "Nexos Studio Agent",
        companySector: studioDraft.companySector,
        architecture: targetArch,
        routingPolicy: studioDraft.routingPolicy,
        useCase: studioDraft.useCase,
        topology: studioDraft.topology,
        queenType:
          targetArch === "hive-mind" || studioDraft.topology.includes("hierarchical")
            ? studioDraft.queenType
            : undefined,
        consensus: studioDraft.consensus,
        workerCount: studioDraft.subAgents.length,
        subAgents: studioDraft.subAgents,
        tools: ["neural_mesh_slicer", "obstacle_predictor", "mcp_bridge", "crdt_shared_memory"],
      });
      if (res.ok && res.data?.agent?.id) {
        const newId = res.data.agent.id;
        setStudioDraft((prev) => ({ ...prev, createdAgentId: newId }));
        setUrlAgentId(newId);
        setSelectedAgentId(newId);
        showToast(`Deployed "${res.data.agent.name}" live on MCP! Ready to train harness.`, "ok");
      }
    } finally {
      setDeployingDraft(false);
    }
  };

  const handleTestLiveApi = async () => {
    setTestingApi(true);
    try {
      const res = await fetch(
        `/api/neural-mesh/public-data?apiId=${encodeURIComponent(testApiId)}&q=${encodeURIComponent(testApiQuery)}`,
        { cache: "no-store" }
      );
      const json = (await res.json()) as LiveApiFetchResponse & { error?: string };
      if (!res.ok) {
        showToast(json.error || "Public API test failed.", "err");
        return;
      }
      setApiTestResult(json);
      showToast(
        json.live
          ? `Fetched live records from ${testApiId}.`
          : `Connected to ${testApiId} (cached fallback returned).`,
        "ok"
      );
    } catch {
      showToast("Network error while testing live public API.", "err");
    } finally {
      setTestingApi(false);
    }
  };

  const fetchCodePreview = useCallback(
    async (
      agentId: string,
      mode: "with-harness" | "standalone",
      lang: "ts" | "py"
    ) => {
      setLoadingPreview(true);
      try {
        const res = await fetch(
          `/api/agents/${encodeURIComponent(agentId)}/download?mode=${mode}&lang=${lang}&format=preview`,
          { cache: "no-store" }
        );
        const json = await res.json();
        if (!res.ok) {
          showToast(json.error || "Unable to load generated source files.", "err");
          return;
        }
        const preview = json as GeneratedCodePreview;
        setCodePreview(preview);
        setActiveFilePath((prev) => {
          if (prev) {
            if (preview.files.some((f) => f.path === prev)) return prev;
            const prevShort = prev.includes("/") ? prev.slice(prev.indexOf("/") + 1) : prev;
            const sameRel = preview.files.find((f) => {
              const rel = f.path.includes("/") ? f.path.slice(f.path.indexOf("/") + 1) : f.path;
              return rel === prevShort;
            });
            if (sameRel) return sameRel.path;
          }
          const mainCode = preview.files.find(
            (f) => f.path.endsWith("agent.ts") || f.path.endsWith("agent.py")
          );
          return mainCode?.path || preview.files[0]?.path || "";
        });
      } catch {
        showToast("Network error while inspecting generated source code.", "err");
      } finally {
        setLoadingPreview(false);
      }
    },
    [showToast]
  );

  const handleTrainHarness = async () => {
    if (!activeAgent) {
      showToast("Deploy or select an agent first to train its harness.", "err");
      return;
    }
    if (!canTrainAgents) {
      showToast(
        `Tier '${activeRoleSpec.label}' cannot train harnesses. Switch to a tier with Create & Train Agents permission.`,
        "err"
      );
      return;
    }

    const beforeCachePct = activeAgent.cacheHitPct;
    setTraining(true);
    try {
      const res = await postAction<{ ok: boolean; agent?: DashboardAgent }>("train_harness", {
        agentId: activeAgent.id,
        trainingPacks: selectedPacks,
        trainedRepos,
        connectedApis: selectedApis,
        customData: customData.trim(),
      });
      if (res.ok && res.data?.agent) {
        const updated = res.data.agent;
        setTrainResult({
          agentName: updated.name,
          beforeCachePct,
          afterCachePct: updated.cacheHitPct,
          packsCount: (updated.trainingPacks || selectedPacks).length,
          reposCount: (updated.trainedRepos || trainedRepos).length,
          apisCount: (updated.connectedApis || selectedApis).length,
        });
        showToast(
          `Harness trained & synced to MCP! Reflex Cache Hit Rate boosted to ${updated.cacheHitPct.toFixed(1)}%.`,
          "ok"
        );
        if (codePreview) {
          fetchCodePreview(updated.id, codeMode, codeLang);
        }
      }
    } finally {
      setTraining(false);
    }
  };

  // If the code inspector is already open, keep it synced when toggling mode or language
  useEffect(() => {
    if (!codePreview || !activeAgent) return;
    if (codePreview.mode !== codeMode || codePreview.lang !== codeLang) {
      fetchCodePreview(activeAgent.id, codeMode, codeLang);
    }
  }, [codeMode, codeLang, codePreview, activeAgent, fetchCodePreview]);

  const activeFile = useMemo(() => {
    if (!codePreview) return null;
    return codePreview.files.find((f) => f.path === activeFilePath) || codePreview.files[0] || null;
  }, [codePreview, activeFilePath]);

  const handleCopyActiveFile = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedFile(true);
      showToast(`Copied ${activeFile.path.split("/").slice(1).join("/") || activeFile.path}`, "ok");
      setTimeout(() => setCopiedFile(false), 1800);
    } catch {
      showToast("Could not access clipboard.", "err");
    }
  };

  const activeAgentSlug = useMemo(
    () => (activeAgent ? buildAgentCommandSlug(activeAgent.name) : ""),
    [activeAgent]
  );

  const activeSlashCommand = activeAgentSlug ? `/nexos:${activeAgentSlug}` : "";

  const activeMcpPromptName = useMemo(
    () => (activeAgent ? buildAgentPromptName(activeAgent.name) : ""),
    [activeAgent]
  );

  const activeToolInvocationSnippet = activeAgentSlug
    ? `nexos_run_agent({ "command": "${activeAgentSlug}", "origin_editor": "Antigravity", "task": "..." })`
    : "";

  const handleCopyEditorCommand = async () => {
    if (!activeSlashCommand) return;
    try {
      await navigator.clipboard.writeText(activeSlashCommand);
      setCopiedEditorCmd(true);
      showToast(`Copied editor command ${activeSlashCommand}`, "ok");
      setTimeout(() => setCopiedEditorCmd(false), 1800);
    } catch {
      showToast("Could not access clipboard.", "err");
    }
  };

  const handleCopyToolSnippet = async () => {
    if (!activeToolInvocationSnippet) return;
    try {
      await navigator.clipboard.writeText(activeToolInvocationSnippet);
      setCopiedToolSnippet(true);
      showToast("Copied nexos_run_agent() invocation snippet", "ok");
      setTimeout(() => setCopiedToolSnippet(false), 1800);
    } catch {
      showToast("Could not access clipboard.", "err");
    }
  };

  const downloadZipUrl = activeAgent
    ? `/api/agents/${encodeURIComponent(activeAgent.id)}/download?mode=${codeMode}&lang=${codeLang}`
    : "#";

  return (
    <div className="space-y-6 pb-8">
      {/* 2-Step Visual Progress Stepper */}
      <div className="dash-card p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            {/* Step 1 Completed Link */}
            <Link
              href="/dashboard/studio"
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-colors hover:opacity-95"
              style={{
                backgroundColor: "var(--dash-green-bg)",
                borderColor: "var(--dash-green)",
              }}
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--dash-green)",
                  color: "var(--dash-surface)",
                }}
              >
                <Check className="w-4 h-4" />
              </span>
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--dash-green)" }}>
                  Step 1 · Completed
                </div>
                <div className="text-[13.5px] font-medium" style={{ color: "var(--dash-text)" }}>
                  Design Architecture &amp; Roles
                </div>
              </div>
            </Link>

            <ArrowRight className="hidden sm:block w-4 h-4 shrink-0 dash-text-subtle" />

            {/* Step 2 Active */}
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
                2
              </span>
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--dash-accent)" }}>
                  Step 2 · Active
                </div>
                <div className="text-[13.5px] font-semibold" style={{ color: "var(--dash-text)" }}>
                  Train Harness &amp; Download Code
                </div>
              </div>
            </div>
          </div>

          <Link href="/dashboard/studio" className="dash-btn-secondary py-1.5 px-3 text-[12px] self-start lg:self-auto">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Step 1: Design
          </Link>
        </div>
      </div>

      {/* Header */}
      <div className="max-w-3xl">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11.5px] font-medium border mb-3"
          style={{
            backgroundColor: "var(--dash-accent-bg)",
            borderColor: "var(--dash-border-strong)",
            color: "var(--dash-accent)",
          }}
        >
          <Cpu className="w-3.5 h-3.5" /> Build Studio · Page 2 of 2
        </div>
        <h1 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-tight leading-tight">
          Smart Harness Training, Live Data &amp; Code Export
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed dash-text-muted">
          Attach curated domain packs, your own Git repos, private specs, and live public APIs to
          supercharge Ephemeral Harness v2 — then inspect or download production TypeScript &amp; Python code.
        </p>
      </div>

      {/* Target Agent Selector */}
      <section className="dash-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 flex-1 max-w-xl">
            <label htmlFor="target-agent-select" className="text-[13.5px] font-semibold flex items-center gap-2">
              <Bot className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
              Target Agent / Swarm / Hive-Mind
            </label>
            {data.agents.length > 0 ? (
              <select
                id="target-agent-select"
                value={selectedAgentId}
                onChange={(e) => {
                  setUrlAgentId(null);
                  setSelectedAgentId(e.target.value);
                }}
                className="dash-input cursor-pointer"
              >
                {data.agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.name} ({ag.architecture} · {ag.topology || "mesh"} ·{" "}
                    {(ag.workerCount || ag.subAgents?.length || 1).toLocaleString("en-US")} workers)
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-[13.5px] dash-text-muted">
                No deployed workspace agent yet. Deploy your Step 1 blueprint in one click below to activate training &amp; code export.
              </p>
            )}
          </div>

          {activeAgent ? (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="px-2.5 py-1 rounded-lg font-mono text-[11.5px] border"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                  color: "var(--dash-text)",
                }}
              >
                Sector: {activeAgent.companySector || studioDraft.companySector}
              </span>
              <span
                className="px-2.5 py-1 rounded-lg font-mono text-[11.5px] border"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  borderColor: "var(--dash-border)",
                  color: "var(--dash-green)",
                }}
              >
                Reflex Cache: {activeAgent.cacheHitPct.toFixed(1)}%
              </span>
              <span
                className="px-2.5 py-1 rounded-lg font-mono text-[11.5px] border"
                style={{
                  backgroundColor: activeAgent.harnessTrained
                    ? "var(--dash-accent-bg)"
                    : "var(--dash-amber-bg)",
                  borderColor: "var(--dash-border)",
                  color: activeAgent.harnessTrained ? "var(--dash-accent)" : "var(--dash-amber)",
                }}
              >
                {activeAgent.harnessTrained ? "Harness Trained" : "Needs Training"}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleDeployDraftFirst}
              disabled={deployingDraft || !canTrainAgents}
              className="dash-btn-primary shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              {deployingDraft
                ? "Deploying Draft..."
                : `Deploy Draft Agent First ("${studioDraft.name.trim() || "Untitled"}")`}
            </button>
          )}
        </div>

        {data.agents.length > 0 && draftNotYetDeployed && (
          <div
            className="rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{
              backgroundColor: "var(--dash-accent-bg)",
              borderColor: "var(--dash-border-strong)",
            }}
          >
            <div className="text-[13px]" style={{ color: "var(--dash-text)" }}>
              <strong>Unsaved Step 1 Blueprint Detected:</strong> You have a draft named{" "}
              <span className="font-mono font-semibold">&quot;{studioDraft.name}&quot;</span> (
              {studioDraft.subAgents.length.toLocaleString("en-US")} specialists) ready to deploy live.
            </div>
            <button
              type="button"
              onClick={handleDeployDraftFirst}
              disabled={deployingDraft || !canTrainAgents}
              className="dash-btn-primary py-1.5 px-3 text-[12px] shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {deployingDraft ? "Deploying..." : "Deploy Draft Agent Now"}
            </button>
          </div>
        )}
      </section>

      {/* Smart Recommended Training Packs Strip */}
      <section
        className="dash-card p-5 sm:p-6 space-y-4 border-2"
        style={{ borderColor: "var(--dash-border-strong)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--dash-accent)" }}>
              <Brain className="w-3.5 h-3.5" /> Neural Mesh Multi-Signal Recommender
            </div>
            <h2 className="text-[18px] font-semibold">
              Recommended For Your Agent ({activeAgent?.name || studioDraft.name})
            </h2>
            <p className="text-[13px] dash-text-muted">
              Scored live from your company sector, agent name, assigned specialist roles, mission prompt, and existing workspace fleet.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSelectAllRecommended}
            className="dash-btn-primary shrink-0 self-start sm:self-center"
          >
            <Sparkles className="w-4 h-4" />
            Select All Recommended Packs
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {topFourRecs.map((rec, idx) => {
            const isSelected = selectedPacks.includes(rec.pack.id);
            const matchPct = Math.min(99, Math.max(62, Math.round((rec.score / topScore) * 98)));
            return (
              <button
                key={rec.pack.id}
                type="button"
                onClick={() => togglePack(rec.pack.id)}
                className="text-left rounded-xl p-4 border transition-all flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: isSelected ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                  borderColor: isSelected ? "var(--dash-accent)" : "var(--dash-border)",
                }}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold"
                      style={{
                        backgroundColor: "var(--dash-green-bg)",
                        color: "var(--dash-green)",
                      }}
                    >
                      #{(idx + 1).toLocaleString("en-US")} · {matchPct.toLocaleString("en-US")}% match (
                      {rec.score.toLocaleString("en-US")} pts)
                    </span>
                    <span
                      className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isSelected ? "var(--dash-accent)" : "var(--dash-surface)",
                        borderColor: isSelected ? "var(--dash-accent)" : "var(--dash-border-strong)",
                        color: isSelected ? "var(--dash-surface)" : "transparent",
                      }}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div>
                    <div className="text-[14px] font-semibold leading-snug" style={{ color: "var(--dash-text)" }}>
                      {rec.pack.name}
                    </div>
                    <div className="font-mono text-[11px] dash-text-subtle mt-0.5">
                      {rec.pack.domain} · {rec.pack.sizeLabel}
                    </div>
                  </div>

                  <ul className="space-y-1 pt-1">
                    {rec.reasons.map((reason) => (
                      <li
                        key={reason}
                        className="text-[12px] leading-snug flex items-start gap-1.5 dash-text-muted"
                      >
                        <CheckCircle2
                          className="w-3.5 h-3.5 shrink-0 mt-0.5"
                          style={{ color: "var(--dash-accent)" }}
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className="pt-2 border-t font-mono text-[10.5px] dash-text-subtle truncate"
                  style={{ borderColor: "var(--dash-border)" }}
                >
                  API: {rec.pack.publicApiName}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full 18-Domain Training Pack Library */}
      <section className="dash-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold">
              Full {TRAINING_DATA_PACKS.length.toLocaleString("en-US")}-Domain Training Pack Library
            </h2>
            <p className="text-[13.5px] dash-text-muted mt-0.5">
              Mix and match verified invariants, playbooks, and domain corpora.{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                {selectedPacks.length.toLocaleString("en-US")} of{" "}
                {TRAINING_DATA_PACKS.length.toLocaleString("en-US")} packs selected.
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 dash-text-subtle pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 18 domains, skills, APIs..."
                aria-label="Search training packs"
                className="dash-input pl-9"
              />
            </div>
            {selectedPacks.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedPacks([])}
                className="dash-btn-secondary py-2 px-3 text-[12px] shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Domain Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {DOMAIN_FILTERS.map((domain) => {
            const active = activeDomain === domain;
            const count = TRAINING_DATA_PACKS.filter((p) => matchesDomainFilter(p, domain)).length;
            return (
              <button
                key={domain}
                type="button"
                onClick={() => setActiveDomain(domain)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[11.5px] border transition-colors"
                style={{
                  backgroundColor: active ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                  borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                  color: active ? "var(--dash-accent)" : "var(--dash-text-muted)",
                }}
              >
                <span>{domain}</span>
                <span className="opacity-75">({count.toLocaleString("en-US")})</span>
              </button>
            );
          })}
        </div>

        {/* Pack Cards Grid */}
        {filteredPacks.length === 0 ? (
          <div className="dash-card-muted p-8 text-center space-y-2">
            <p className="text-[14px] font-medium">No training packs match &quot;{searchQuery}&quot; in {activeDomain}.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveDomain("All");
              }}
              className="dash-btn-secondary text-[12px]"
            >
              Show All {TRAINING_DATA_PACKS.length.toLocaleString("en-US")} Packs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredPacks.map((pack) => {
              const checked = selectedPacks.includes(pack.id);
              const isRecommended = topFourIdSet.has(pack.id);
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => togglePack(pack.id)}
                  className="text-left rounded-xl p-4 border transition-all flex flex-col justify-between gap-3"
                  style={{
                    backgroundColor: checked ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                    borderColor: checked ? "var(--dash-accent)" : "var(--dash-border)",
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="px-2 py-0.5 rounded-md font-mono text-[10.5px] font-semibold"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            color: "var(--dash-accent)",
                          }}
                        >
                          {pack.domain}
                        </span>
                        {isRecommended && (
                          <span
                            className="px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold"
                            style={{
                              backgroundColor: "var(--dash-green-bg)",
                              color: "var(--dash-green)",
                            }}
                          >
                            Recommended
                          </span>
                        )}
                      </div>

                      <span
                        className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          backgroundColor: checked ? "var(--dash-accent)" : "var(--dash-surface)",
                          borderColor: checked ? "var(--dash-accent)" : "var(--dash-border-strong)",
                          color: checked ? "var(--dash-surface)" : "transparent",
                        }}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div>
                      <div className="text-[14.5px] font-semibold leading-snug" style={{ color: "var(--dash-text)" }}>
                        {pack.name}
                      </div>
                      <div className="font-mono text-[11px] dash-text-subtle mt-0.5">
                        {pack.sizeLabel} · {pack.examplesCount}
                      </div>
                    </div>

                    <p className="text-[12.5px] leading-relaxed dash-text-muted">{pack.summary}</p>

                    <div className="space-y-1 pt-1">
                      <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                        Trained Invariants &amp; Skills
                      </div>
                      {pack.sampleInvariants.map((inv) => (
                        <div
                          key={inv}
                          className="text-[11.5px] flex items-start gap-1.5"
                          style={{ color: "var(--dash-text)" }}
                        >
                          <ShieldCheck
                            className="w-3.5 h-3.5 shrink-0 mt-0.5"
                            style={{ color: "var(--dash-green)" }}
                          />
                          <span>{inv}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="pt-2.5 border-t flex items-center justify-between gap-2 font-mono text-[11px] dash-text-subtle"
                    style={{ borderColor: "var(--dash-border)" }}
                  >
                    <span className="truncate">Live API: {pack.publicApiName}</span>
                    <span className="shrink-0">{pack.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Bring Your Own Data & Live Public APIs Panel (3 Clean Cards) */}
      <section className="space-y-3">
        <div>
          <h2 className="text-[18px] font-semibold">Bring Your Own Data &amp; Live Public APIs</h2>
          <p className="text-[13.5px] dash-text-muted mt-0.5">
            Ground your agent&apos;s harness on your private repositories, pasted specs/datasets, and live real-time public endpoints.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Card 1: Link Git Repositories */}
          <div className="dash-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0"
                  style={{
                    backgroundColor: "var(--dash-accent-bg)",
                    borderColor: "var(--dash-border-strong)",
                    color: "var(--dash-accent)",
                  }}
                >
                  <GitBranch className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">1. Link Git Repositories</h3>
                  <p className="text-[12px] dash-text-muted">Index GitHub or GitLab repos into harness memory</p>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="url"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddRepo();
                    }
                  }}
                  placeholder="https://github.com/org/repo"
                  aria-label="Git repository URL"
                  className="dash-input"
                />
                <button
                  type="button"
                  onClick={handleAddRepo}
                  className="dash-btn-secondary shrink-0 px-3"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>

              {trainedRepos.length === 0 ? (
                <div className="dash-card-muted p-3.5 text-[12.5px] dash-text-subtle">
                  No Git repositories linked yet. Add one or more URLs above to index codebase patterns, types, and conventions.
                </div>
              ) : (
                <ul className="space-y-2">
                  {trainedRepos.map((repo) => (
                    <li
                      key={repo}
                      className="dash-card-muted px-3 py-2 flex items-center justify-between gap-2 text-[12.5px] font-mono"
                    >
                      <span className="truncate">{repo}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveRepo(repo)}
                        aria-label={`Remove ${repo}`}
                        className="p-1 rounded hover:opacity-80 shrink-0"
                        style={{ color: "var(--dash-red)" }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="font-mono text-[11px] dash-text-subtle pt-2 border-t" style={{ borderColor: "var(--dash-border)" }}>
              {trainedRepos.length.toLocaleString("en-US")} / 10 repositories queued for harness indexing
            </div>
          </div>

          {/* Card 2: Paste Your Own Code / Docs / Datasets */}
          <div className="dash-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0"
                  style={{
                    backgroundColor: "var(--dash-purple-bg)",
                    borderColor: "var(--dash-border-strong)",
                    color: "var(--dash-purple)",
                  }}
                >
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">2. Paste Code / Docs / Datasets</h3>
                  <p className="text-[12px] dash-text-muted">Specs, SQL schemas, SOPs, or training examples</p>
                </div>
              </div>

              <textarea
                rows={6}
                value={customData}
                onChange={(e) => setCustomData(e.target.value)}
                placeholder="Paste internal API contracts, database DDL, style guides, security runbooks, or few-shot JSONL examples..."
                aria-label="Custom training code, docs, or datasets"
                className="dash-input font-mono text-[12.5px] resize-y"
              />

              {linkedDatasets.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                    Previously Indexed Corpora ({linkedDatasets.length.toLocaleString("en-US")})
                  </div>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {linkedDatasets.slice(0, 3).map((ds) => (
                      <div
                        key={ds.id}
                        className="dash-card-muted px-2.5 py-1.5 flex items-center justify-between gap-2 font-mono text-[11px]"
                      >
                        <span className="truncate">{ds.name}</span>
                        <span className="dash-text-subtle shrink-0">
                          {ds.bytes.toLocaleString("en-US")} B
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="font-mono text-[11px] dash-text-subtle pt-2 border-t flex items-center justify-between" style={{ borderColor: "var(--dash-border)" }}>
              <span>Workspace corpus payload</span>
              <span style={{ color: "var(--dash-text)" }}>
                {customCorpusBytes.toLocaleString("en-US")} bytes
              </span>
            </div>
          </div>

          {/* Card 3: Attach & Test Live Public APIs */}
          <div className="dash-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0"
                  style={{
                    backgroundColor: "var(--dash-green-bg)",
                    borderColor: "var(--dash-border-strong)",
                    color: "var(--dash-green)",
                  }}
                >
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">3. Attach &amp; Test Live Public APIs</h3>
                  <p className="text-[12px] dash-text-muted">8 real-time open data connectors</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {PUBLIC_API_CONNECTORS.map((api) => {
                  const checked = selectedApis.includes(api.id);
                  return (
                    <label
                      key={api.id}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg border cursor-pointer text-[12px] transition-colors"
                      style={{
                        backgroundColor: checked ? "var(--dash-green-bg)" : "var(--dash-surface-2)",
                        borderColor: checked ? "var(--dash-green)" : "var(--dash-border)",
                        color: "var(--dash-text)",
                      }}
                      title={api.description}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleApi(api.id)}
                        className="accent-[#006ddd] rounded cursor-pointer shrink-0"
                      />
                      <span className="truncate font-medium">{api.shortName}</span>
                      <span className="ml-auto font-mono text-[10px] dash-text-subtle truncate hidden sm:inline">
                        {api.label.split(" ")[0]}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Live Public API Tester */}
              <div className="dash-card-muted p-3 space-y-2.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                  Live Connector Sandbox
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={testApiId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setTestApiId(nextId);
                      const spec = PUBLIC_API_CONNECTORS.find((c) => c.id === nextId);
                      if (spec) setTestApiQuery(spec.defaultQuery);
                    }}
                    aria-label="Choose public API connector to test"
                    className="dash-input py-1.5 text-[12px] cursor-pointer"
                  >
                    {PUBLIC_API_CONNECTORS.map((api) => (
                      <option key={api.id} value={api.id}>
                        {api.shortName} · {api.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={testApiQuery}
                    onChange={(e) => setTestApiQuery(e.target.value)}
                    placeholder="Query (e.g., neural routing)"
                    aria-label="Live API test query"
                    className="dash-input py-1.5 text-[12px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleTestLiveApi}
                  disabled={testingApi}
                  className="dash-btn-secondary w-full py-1.5 text-[12px]"
                >
                  {testingApi ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Fetching Live Endpoint...
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Test Live API Fetch
                    </>
                  )}
                </button>

                {apiTestResult && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                      <span
                        className="px-2 py-0.5 rounded font-semibold"
                        style={{
                          backgroundColor: apiTestResult.live
                            ? "var(--dash-green-bg)"
                            : "var(--dash-amber-bg)",
                          color: apiTestResult.live ? "var(--dash-green)" : "var(--dash-amber)",
                        }}
                      >
                        {apiTestResult.live ? "LIVE 200 OK" : "CACHED FALLBACK"}
                      </span>
                      <span className="truncate dash-text-subtle">{apiTestResult.endpoint}</span>
                    </div>
                    <pre className="dash-code p-2.5 text-[11px] leading-relaxed max-h-40 overflow-auto">
                      <code>{JSON.stringify(apiTestResult.records, null, 2)}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>

            <div className="font-mono text-[11px] dash-text-subtle pt-2 border-t" style={{ borderColor: "var(--dash-border)" }}>
              {selectedApis.length.toLocaleString("en-US")} of{" "}
              {PUBLIC_API_CONNECTORS.length.toLocaleString("en-US")} live APIs attached
            </div>
          </div>
        </div>
      </section>

      {/* Train & Activate Harness CTA */}
      <section
        className="dash-card p-5 sm:p-6 border-2 space-y-4"
        style={{ borderColor: "var(--dash-accent)" }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--dash-accent)" }}>
              <Zap className="w-3.5 h-3.5" /> Ephemeral Harness v2 Compiler &amp; EWC Consolidation
            </div>
            <h2 className="text-[19px] font-semibold">
              Compile Harness &amp; Sync to Live MCP
            </h2>
            <p className="text-[13.5px] dash-text-muted">
              Training binds{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                {selectedPacks.length.toLocaleString("en-US")} domain packs
              </strong>
              ,{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                {trainedRepos.length.toLocaleString("en-US")} Git repos
              </strong>
              ,{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                {selectedApis.length.toLocaleString("en-US")} live public APIs
              </strong>
              , and{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                {customCorpusBytes.toLocaleString("en-US")} bytes
              </strong>{" "}
              of custom corpus into{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                {activeAgent ? activeAgent.name : "your deployed agent"}
              </strong>
              .
            </p>
            {!canTrainAgents && (
              <p className="text-[12.5px] flex items-center gap-1.5" style={{ color: "var(--dash-amber)" }}>
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                Active RBAC tier ({activeRoleSpec.label}
                {activeRoleSpec.isBuiltIn === false ? " · Custom" : ""}) cannot train harnesses. Switch to a tier with Create &amp; Train Agents permission.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!activeAgent ? (
              <button
                type="button"
                onClick={handleDeployDraftFirst}
                disabled={deployingDraft || !canTrainAgents}
                className="dash-btn-primary"
              >
                <Sparkles className="w-4 h-4" />
                {deployingDraft ? "Deploying Draft..." : "Deploy Draft Agent First"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleTrainHarness}
                disabled={training || !canTrainAgents}
                className="dash-btn-primary py-2.5 px-5 text-[13.5px]"
              >
                {training ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Compiling Harness &amp; Syncing MCP...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Train Harness &amp; Sync to MCP
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Live Confirmation Banner with Updated Reflex Cache Hit Rate */}
        {trainResult && (
          <div
            className="rounded-xl p-4 border flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{
              backgroundColor: "var(--dash-green-bg)",
              borderColor: "var(--dash-green)",
              color: "var(--dash-green)",
            }}
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-[14.5px] font-semibold">
                  Harness Trained &amp; Live on MCP for &quot;{trainResult.agentName}&quot;
                </div>
                <div className="text-[13px] opacity-90">
                  Compiled {trainResult.packsCount.toLocaleString("en-US")} domain packs,{" "}
                  {trainResult.reposCount.toLocaleString("en-US")} Git repos, and{" "}
                  {trainResult.apisCount.toLocaleString("en-US")} live public APIs. Reflex Cache Hit Rate
                  upgraded from{" "}
                  <strong className="font-mono">{trainResult.beforeCachePct.toFixed(1)}%</strong> →{" "}
                  <strong className="font-mono">{trainResult.afterCachePct.toFixed(1)}%</strong>.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link href="/dashboard/approvals" className="dash-btn-secondary py-1.5 px-3 text-[12px]">
                Test in Live Chat <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Advanced Agent Code Export & Live Code Inspector (Grok-Style Code-First Agents) */}
      <section className="dash-card p-5 sm:p-6 space-y-5">
        <div className="space-y-1 max-w-3xl border-b pb-4" style={{ borderColor: "var(--dash-border)" }}>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--dash-purple)" }}>
            <Code2 className="w-3.5 h-3.5" /> Code-First Agent Bundles · Zero Lock-In
          </div>
          <h2 className="text-[19px] font-semibold">
            Advanced Agent Code Export &amp; Live Code Inspector
          </h2>
          <p className="text-[13.5px] dash-text-muted">
            Inspect or download the production multi-file codebase for{" "}
            <strong style={{ color: "var(--dash-text)" }}>
              {activeAgent ? activeAgent.name : studioDraft.name}
            </strong>{" "}
            — either bundled with the full Neural Mesh Ephemeral Harness v2 or as a clean standalone agent with zero harness dependencies.
          </p>
        </div>

        {/* Dedicated Editor Command Panel (right above ZIP download buttons when activeAgent is selected) */}
        {activeAgent && (
          <div
            className="dash-card-muted p-4 space-y-3 border"
            style={{ borderColor: "var(--dash-border-strong)" }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center border shrink-0"
                  style={{
                    backgroundColor: "var(--dash-accent-bg)",
                    borderColor: "var(--dash-border-strong)",
                    color: "var(--dash-accent)",
                  }}
                >
                  <Terminal className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[14px] font-semibold leading-tight" style={{ color: "var(--dash-text)" }}>
                    Dedicated Editor Command for This Agent / Swarm
                  </h3>
                  <p className="text-[11.5px] dash-text-subtle truncate">
                    Launch <span className="font-mono" style={{ color: "var(--dash-text-muted)" }}>{activeAgent.name}</span> directly from Antigravity, Claude Code, Cursor, or any Cloud MCP editor
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyEditorCommand}
                className="dash-btn-secondary py-1.5 px-3 text-[12px] shrink-0 self-start sm:self-auto"
              >
                {copiedEditorCmd ? (
                  <>
                    <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                    <span>Copied Editor Command</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>1-Click Copy Editor Command</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div
                className="rounded-lg px-3 py-2 border flex items-center justify-between gap-2 min-w-0"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <span className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle shrink-0">
                  Dedicated Slash Command
                </span>
                <code
                  className="font-mono text-[12.5px] font-semibold truncate"
                  style={{ color: "var(--dash-accent)" }}
                  title={activeSlashCommand}
                >
                  {activeSlashCommand}
                </code>
              </div>

              <div
                className="rounded-lg px-3 py-2 border flex items-center justify-between gap-2 min-w-0"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <span className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle shrink-0">
                  Dynamic MCP Prompt Name
                </span>
                <code
                  className="font-mono text-[12.5px] font-semibold truncate"
                  style={{ color: "var(--dash-purple)" }}
                  title={activeMcpPromptName}
                >
                  {activeMcpPromptName}
                </code>
              </div>
            </div>

            <div className="dash-code px-3 py-2.5 text-[12px] flex items-center justify-between gap-3">
              <code className="overflow-x-auto whitespace-nowrap">{activeToolInvocationSnippet}</code>
              <button
                type="button"
                onClick={handleCopyToolSnippet}
                className="font-mono text-[11px] px-2.5 py-1 rounded-md border shrink-0 transition-opacity hover:opacity-90 inline-flex items-center gap-1"
                style={{
                  borderColor: "rgba(127, 200, 255, 0.28)",
                  backgroundColor: "rgba(127, 200, 255, 0.1)",
                  color: "#e5f4ff",
                }}
              >
                {copiedToolSnippet ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Tool Call</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[12px] leading-relaxed dash-text-muted">
              Automatically exposed via Cloud MCP <code className="font-mono">prompts/list</code>, and included as{" "}
              <code className="font-mono">.antigravity/commands/{activeAgentSlug}.md</code>,{" "}
              <code className="font-mono">.claude/commands/{activeAgentSlug}.md</code>, and{" "}
              <code className="font-mono">.cursor/rules/{activeAgentSlug}.mdc</code> inside every downloaded ZIP archive.
            </p>
          </div>
        )}

        {/* Inspect & Download ZIP Archive Action Row */}
        {activeAgent && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-[11.5px] dash-text-subtle">
              Selected Bundle:{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                {codeMode === "with-harness" ? "With Neural Mesh Harness" : "Standalone"} ·{" "}
                {codeLang === "ts" ? "TypeScript" : "Python"}
              </strong>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fetchCodePreview(activeAgent.id, codeMode, codeLang)}
                disabled={loadingPreview}
                className="dash-btn-secondary"
              >
                {loadingPreview ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Loading Source...
                  </>
                ) : (
                  <>
                    <FileCode2 className="w-4 h-4" /> Inspect Generated Source Files
                  </>
                )}
              </button>

              <a
                href={downloadZipUrl}
                download
                className="dash-btn-primary"
              >
                <Download className="w-4 h-4" /> Download ZIP Archive
              </a>
            </div>
          </div>
        )}

        {/* Mode & Language Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* With Harness vs Standalone Toggle */}
          <div className="dash-card-muted p-4 space-y-2.5">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Runtime Bundle Mode
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCodeMode("with-harness")}
                className="text-left rounded-xl p-3 border transition-all space-y-1"
                style={{
                  backgroundColor:
                    codeMode === "with-harness" ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                  borderColor:
                    codeMode === "with-harness" ? "var(--dash-accent)" : "var(--dash-border)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold" style={{ color: "var(--dash-text)" }}>
                    With Neural Mesh Harness
                  </span>
                  {codeMode === "with-harness" && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
                  )}
                </div>
                <p className="text-[11.5px] dash-text-muted leading-snug">
                  Tool slicing (-64.4% tokens), Hebbwise/KAN router, ObstaclePredictor, CRDT memory &amp; MCP bridge.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setCodeMode("standalone")}
                className="text-left rounded-xl p-3 border transition-all space-y-1"
                style={{
                  backgroundColor:
                    codeMode === "standalone" ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                  borderColor:
                    codeMode === "standalone" ? "var(--dash-accent)" : "var(--dash-border)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold" style={{ color: "var(--dash-text)" }}>
                    Standalone (Without Harness)
                  </span>
                  {codeMode === "standalone" && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
                  )}
                </div>
                <p className="text-[11.5px] dash-text-muted leading-snug">
                  Clean zero-dependency agent spec ready for direct OpenAI, Anthropic, or Gemini SDK calls.
                </p>
              </button>
            </div>
          </div>

          {/* TypeScript vs Python Toggle */}
          <div className="dash-card-muted p-4 space-y-2.5">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Target Language
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCodeLang("ts")}
                className="text-left rounded-xl p-3 border transition-all space-y-1"
                style={{
                  backgroundColor:
                    codeLang === "ts" ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                  borderColor:
                    codeLang === "ts" ? "var(--dash-accent)" : "var(--dash-border)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold" style={{ color: "var(--dash-text)" }}>
                    TypeScript (ts)
                  </span>
                  {codeLang === "ts" && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
                  )}
                </div>
                <p className="text-[11.5px] dash-text-muted font-mono">
                  src/agent.ts · evals.test.ts · package.json
                </p>
              </button>

              <button
                type="button"
                onClick={() => setCodeLang("py")}
                className="text-left rounded-xl p-3 border transition-all space-y-1"
                style={{
                  backgroundColor:
                    codeLang === "py" ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                  borderColor:
                    codeLang === "py" ? "var(--dash-accent)" : "var(--dash-border)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold" style={{ color: "var(--dash-text)" }}>
                    Python (py)
                  </span>
                  {codeLang === "py" && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
                  )}
                </div>
                <p className="text-[11.5px] dash-text-muted font-mono">
                  agent.py · test_evals.py · AGENT.md
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* Not Deployed Notice OR Code Preview Viewer */}
        {!activeAgent ? (
          <div className="dash-card-muted p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FolderArchive className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "var(--dash-accent)" }} />
              <div>
                <div className="text-[14px] font-semibold">Deploy your draft to generate downloadable ZIP archives</div>
                <p className="text-[12.5px] dash-text-muted mt-0.5">
                  Once deployed, Nexos compiles AGENT.md, HARNESS.md, mcp.json, runnable agent code, and invariant tests.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDeployDraftFirst}
              disabled={deployingDraft || !canTrainAgents}
              className="dash-btn-primary shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              {deployingDraft ? "Deploying..." : "Deploy Draft Agent First"}
            </button>
          </div>
        ) : codePreview ? (
          <div className="space-y-3">
            {/* File Tabs Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {codePreview.files.map((file) => {
                  const shortPath = file.path.includes("/")
                    ? file.path.slice(file.path.indexOf("/") + 1)
                    : file.path;
                  const active = activeFile?.path === file.path;
                  const isMarkdown = shortPath.endsWith(".md");
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setActiveFilePath(file.path)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[12px] border transition-colors"
                      style={{
                        backgroundColor: active ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                        borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                        color: active ? "var(--dash-accent)" : "var(--dash-text)",
                      }}
                    >
                      {isMarkdown ? (
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Terminal className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{shortPath}</span>
                    </button>
                  );
                })}
              </div>

              {activeFile && (
                <button
                  type="button"
                  onClick={handleCopyActiveFile}
                  className="dash-btn-secondary py-1.5 px-3 text-[12px]"
                >
                  {copiedFile ? (
                    <>
                      <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy File
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Code Block */}
            {activeFile && (
              <div className="dash-code overflow-hidden">
                <div
                  className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11.5px]"
                  style={{ borderColor: "rgba(127, 200, 255, 0.16)" }}
                >
                  <span className="font-mono opacity-90">{activeFile.path}</span>
                  <div className="flex items-center gap-3 opacity-75">
                    <span>{codePreview.mode}</span>
                    <span>{codePreview.lang.toUpperCase()}</span>
                    <span>
                      {activeFile.content.split("\n").length.toLocaleString("en-US")} lines
                    </span>
                  </div>
                </div>
                <pre className="p-4 text-[12.5px] leading-relaxed overflow-x-auto max-h-[480px] overflow-y-auto">
                  <code>{activeFile.content}</code>
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="dash-card-muted p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Layers className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "var(--dash-accent)" }} />
              <div>
                <div className="text-[14px] font-semibold">
                  Ready to inspect {codeMode === "with-harness" ? "Harness-Powered" : "Standalone"}{" "}
                  {codeLang === "ts" ? "TypeScript" : "Python"} bundle
                </div>
                <p className="text-[12.5px] dash-text-muted mt-0.5">
                  Includes <span className="font-mono">AGENT.md</span>
                  {codeMode === "with-harness" ? <>, <span className="font-mono">HARNESS.md</span></> : null},{" "}
                  <span className="font-mono">mcp.json</span>,{" "}
                  <span className="font-mono">{codeLang === "ts" ? "src/agent.ts" : "agent.py"}</span>,{" "}
                  <span className="font-mono">{codeLang === "ts" ? "src/evals.test.ts" : "test_evals.py"}</span>, and{" "}
                  <span className="font-mono">README.md</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fetchCodePreview(activeAgent.id, codeMode, codeLang)}
              disabled={loadingPreview}
              className="dash-btn-secondary shrink-0"
            >
              <FileCode2 className="w-4 h-4" />
              {loadingPreview ? "Loading..." : "Open Code Inspector"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
