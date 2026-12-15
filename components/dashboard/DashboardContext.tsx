"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import {
  cloneDefaultPermissionTiers,
  DEFAULT_CUSTOM_CAPABILITIES,
  resolveTierSpec,
  type AgentChatMessage,
  type ApprovalRequest,
  type ConnectedLlmRoutingPlan,
  type ConsensusProtocol,
  type CustomCapabilitySpec,
  type CustomTrainingDataset,
  type LiveTelemetryEvent,
  type PermissionRole,
  type PublicConnectedLlmProvider,
  type QueenType,
  type RolePermissionSpec,
  type SubAgentSpec,
  type SwarmRunRecord,
  type SwarmTopology,
  type WorkspaceApiKey,
  type WorkspaceMember,
} from "@/lib/platform-types";
import { computeConnectedLlmRoutingPlan } from "@/lib/llm-provider-client";

export interface DashboardAgent {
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
  companySector?: string;
  useCase?: string;
  topology?: SwarmTopology;
  queenType?: QueenType;
  consensus?: ConsensusProtocol;
  workerCount?: number;
  subAgents?: SubAgentSpec[];
  trainingPacks?: string[];
  trainedRepos?: string[];
  connectedApis?: string[];
  harnessTrained?: boolean;
  lastActiveAt?: string;
}

export interface DashboardSharedMemory {
  key: string;
  value: string;
  sourceAgent: string;
  verified: boolean;
  updatedAt: string;
}

export interface DashboardRoutingConfig {
  reflexCacheEnabled: boolean;
  piiRedactionEnabled: boolean;
  monthlyBudgetCapUsd: number;
  easyModel: string;
  mediumModel: string;
  hardModel: string;
}

export interface NeuralMeshStats {
  totalPrograms: number;
  rustCount: number;
  pythonCount: number;
  srcSubfolderCount: number;
  srcBinCount: number;
  outsideSrcCount: number;
}

export interface StudioDraft {
  name: string;
  companySector: string;
  architecture: "deep-agent" | "nexos-graph" | "swarm" | "hive-mind";
  routingPolicy: DashboardAgent["routingPolicy"];
  useCase: string;
  topology: SwarmTopology;
  queenType: QueenType;
  consensus: ConsensusProtocol;
  workerCount: number;
  subAgents: SubAgentSpec[];
  createdAgentId?: string;
}

export interface DashboardStateData {
  agents: DashboardAgent[];
  routingConfig: DashboardRoutingConfig;
  sharedMemory: DashboardSharedMemory[];
  apiKeys: WorkspaceApiKey[];
  members: WorkspaceMember[];
  permissionTiers: RolePermissionSpec[];
  customCapabilities: CustomCapabilitySpec[];
  llmProviders: PublicConnectedLlmProvider[];
  routingPlan: ConnectedLlmRoutingPlan;
  swarmRuns: SwarmRunRecord[];
  approvals: ApprovalRequest[];
  messages: AgentChatMessage[];
  liveEvents: LiveTelemetryEvent[];
  trainingDatasets: CustomTrainingDataset[];
  neuralMeshStats: NeuralMeshStats;
}

export type DashboardTheme = "dark" | "light";

const DEFAULT_DRAFT: StudioDraft = {
  name: "Full-Stack Product Swarm",
  companySector: "AI & Developer Tools",
  architecture: "hive-mind",
  routingPolicy: "auto-frontier-cascade",
  useCase: "Design, build, security-audit, and ship production web apps with automated testing",
  topology: "hierarchical-mesh",
  queenType: "adaptive",
  consensus: "quadratic",
  workerCount: 4,
  subAgents: [
    { id: "sub_1", name: "Backend Architect", role: "backend", useCase: "Design APIs, databases, and server logic" },
    { id: "sub_2", name: "Frontend Engineer", role: "frontend", useCase: "Build responsive React and TypeScript interfaces" },
    { id: "sub_3", name: "Security Auditor", role: "security", useCase: "Audit auth, dependencies, and CVE posture" },
    { id: "sub_4", name: "QA Automation Lead", role: "qa", useCase: "Run end-to-end verification and regression suites" },
  ],
};

const EMPTY_STATE: DashboardStateData = {
  agents: [],
  routingConfig: {
    reflexCacheEnabled: true,
    piiRedactionEnabled: true,
    monthlyBudgetCapUsd: 2500,
    easyModel: "Gemini 4 Hydrogen",
    mediumModel: "Claude 5.5 Sonnet",
    hardModel: "GPT-6.3 Astra",
  },
  sharedMemory: [],
  apiKeys: [],
  members: [],
  permissionTiers: cloneDefaultPermissionTiers(),
  customCapabilities: DEFAULT_CUSTOM_CAPABILITIES,
  llmProviders: [],
  routingPlan: computeConnectedLlmRoutingPlan([]),
  swarmRuns: [],
  approvals: [],
  messages: [],
  liveEvents: [],
  trainingDatasets: [],
  neuralMeshStats: {
    totalPrograms: 1541,
    rustCount: 277,
    pythonCount: 1265,
    srcSubfolderCount: 74,
    srcBinCount: 250,
    outsideSrcCount: 88,
  },
};

interface DashboardContextValue {
  data: DashboardStateData;
  loading: boolean;
  syncing: boolean;
  lastSyncedAt: string | null;
  error: string | null;
  toast: { type: "ok" | "err"; text: string } | null;
  showToast: (text: string, type?: "ok" | "err") => void;
  refresh: (silent?: boolean) => Promise<void>;
  postAction: <T = Record<string, unknown>>(
    action: string,
    payload?: Record<string, unknown>
  ) => Promise<{ ok: boolean; error?: string; data?: T }>;
  theme: DashboardTheme;
  isLight: boolean;
  toggleTheme: () => void;
  setTheme: (t: DashboardTheme) => void;
  actingRole: PermissionRole;
  setActingRole: (r: PermissionRole) => void;
  activeRoleSpec: RolePermissionSpec;
  resolveRoleSpec: (roleId: string) => RolePermissionSpec;
  tourOpen: boolean;
  tourStep: number;
  startTour: (step?: number) => void;
  setTourStep: (step: number) => void;
  closeTour: () => void;
  studioDraft: StudioDraft;
  setStudioDraft: React.Dispatch<React.SetStateAction<StudioDraft>>;
  resetStudioDraft: () => void;
  pendingApprovalsCount: number;
  runningSwarmsCount: number;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const THEME_STORAGE_KEY = "nexos-dashboard-theme";
const DRAFT_STORAGE_KEY = "nexos-studio-draft-v1";
const ROLE_STORAGE_KEY = "nexos-dashboard-acting-role";

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<DashboardStateData>(EMPTY_STATE);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [theme, setThemeState] = useState<DashboardTheme>("dark");
  const [actingRole, setActingRole] = useState<PermissionRole>("owner");
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [studioDraft, setStudioDraft] = useState<StudioDraft>(DEFAULT_DRAFT);

  // Hydrate persisted theme, preview role & studio draft once on mount
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setThemeState(savedTheme);
      }
      const savedRole = window.sessionStorage.getItem(ROLE_STORAGE_KEY);
      if (savedRole && savedRole.trim()) {
        setActingRole(savedRole.trim());
      }
      const savedDraft = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft) as Partial<StudioDraft>;
        if (parsed && typeof parsed === "object" && parsed.name) {
          setStudioDraft({ ...DEFAULT_DRAFT, ...parsed });
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(ROLE_STORAGE_KEY, actingRole);
    } catch {
      // Ignore storage errors
    }
  }, [actingRole]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(studioDraft));
    } catch {
      // Ignore storage errors
    }
  }, [studioDraft]);

  const setTheme = useCallback((next: DashboardTheme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: DashboardTheme = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const showToast = useCallback((text: string, type: "ok" | "err" = "ok") => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4200);
  }, []);

  const refresh = useCallback(
    async (silent = false) => {
      if (!user) {
        setLoading(false);
        return;
      }
      if (!silent) setSyncing(true);
      try {
        const res = await fetch("/api/dashboard/state", { cache: "no-store" });
        if (!res.ok) {
          if (res.status !== 401) {
            const errJson = await res.json().catch(() => ({}));
            setError(errJson.error || "Unable to sync dashboard state.");
          }
          return;
        }
        const json = await res.json();
        setData({
          agents: json.agents || [],
          routingConfig: json.routingConfig || EMPTY_STATE.routingConfig,
          sharedMemory: json.sharedMemory || [],
          apiKeys: json.apiKeys || [],
          members: json.members || [],
          permissionTiers:
            Array.isArray(json.permissionTiers) && json.permissionTiers.length > 0
              ? json.permissionTiers
              : cloneDefaultPermissionTiers(),
          customCapabilities: Array.isArray(json.customCapabilities)
            ? json.customCapabilities
            : DEFAULT_CUSTOM_CAPABILITIES,
          llmProviders: Array.isArray(json.llmProviders) ? json.llmProviders : [],
          routingPlan:
            json.routingPlan || computeConnectedLlmRoutingPlan(Array.isArray(json.llmProviders) ? json.llmProviders : []),
          swarmRuns: Array.isArray(json.swarmRuns) ? json.swarmRuns : [],
          approvals: json.approvals || [],
          messages: json.messages || [],
          liveEvents: json.liveEvents || [],
          trainingDatasets: json.trainingDatasets || [],
          neuralMeshStats: json.neuralMeshStats || EMPTY_STATE.neuralMeshStats,
        });
        setError(null);
        setLastSyncedAt(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      } catch {
        setError("Network error while syncing live telemetry.");
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!authLoading) {
      refresh(false);
    }
  }, [authLoading, user?.id, refresh]);

  const runningSwarmsCount = useMemo(
    () => data.swarmRuns.filter((r) => r.status === "running").length,
    [data.swarmRuns]
  );

  // Fast 4-second live telemetry polling when an MCP swarm is actively running, 10s when idle
  useEffect(() => {
    if (!user) return;
    const intervalMs = runningSwarmsCount > 0 ? 4000 : 10000;
    const id = window.setInterval(() => {
      refresh(true);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [user, runningSwarmsCount, refresh]);

  const postAction = useCallback(
    async <T = Record<string, unknown>>(action: string, payload: Record<string, unknown> = {}) => {
      try {
        const res = await fetch("/api/dashboard/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, actingRole, ...payload }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = String(json.error || `Request failed (${res.status})`);
          showToast(msg, "err");
          return { ok: false, error: msg };
        }
        // Optimistically patch returned collections, then refresh
        setData((prev) => ({
          ...prev,
          agents: json.agents ?? prev.agents,
          routingConfig: json.routingConfig ?? prev.routingConfig,
          sharedMemory: json.sharedMemory ?? prev.sharedMemory,
          apiKeys: json.apiKeys ?? prev.apiKeys,
          members: json.members ?? prev.members,
          permissionTiers: json.permissionTiers ?? prev.permissionTiers,
          customCapabilities: json.customCapabilities ?? prev.customCapabilities,
          llmProviders: json.llmProviders ?? prev.llmProviders,
          routingPlan:
            json.routingPlan ??
            (json.llmProviders ? computeConnectedLlmRoutingPlan(json.llmProviders) : prev.routingPlan),
          swarmRuns: json.swarmRuns ?? prev.swarmRuns,
          approvals: json.approvals ?? prev.approvals,
          messages: json.messages ?? prev.messages,
          liveEvents: json.liveEvents ?? prev.liveEvents,
          trainingDatasets: json.trainingDatasets ?? prev.trainingDatasets,
        }));
        setLastSyncedAt(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
        return { ok: true, data: json as T };
      } catch {
        const msg = "Network error while saving changes.";
        showToast(msg, "err");
        return { ok: false, error: msg };
      }
    },
    [actingRole, showToast]
  );

  const startTour = useCallback((step = 0) => {
    setTourStep(step);
    setTourOpen(true);
  }, []);

  const closeTour = useCallback(() => {
    setTourOpen(false);
  }, []);

  const resetStudioDraft = useCallback(() => {
    setStudioDraft(DEFAULT_DRAFT);
    try {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const pendingApprovalsCount = useMemo(
    () => data.approvals.filter((a) => a.status === "pending").length,
    [data.approvals]
  );

  const resolveRoleSpec = useCallback(
    (roleId: string): RolePermissionSpec => resolveTierSpec(roleId, data.permissionTiers),
    [data.permissionTiers]
  );

  const activeRoleSpec = useMemo(
    () => resolveRoleSpec(actingRole),
    [actingRole, resolveRoleSpec]
  );

  // If the user deleted the custom tier they were previewing, gracefully reset actingRole to owner
  useEffect(() => {
    if (data.permissionTiers.length > 0 && !data.permissionTiers.some((t) => t.id === actingRole)) {
      setActingRole("owner");
    }
  }, [data.permissionTiers, actingRole]);

  const value: DashboardContextValue = {
    data,
    loading,
    syncing,
    lastSyncedAt,
    error,
    toast,
    showToast,
    refresh,
    postAction,
    theme,
    isLight: theme === "light",
    toggleTheme,
    setTheme,
    actingRole,
    setActingRole,
    activeRoleSpec,
    resolveRoleSpec,
    tourOpen,
    tourStep,
    startTour,
    setTourStep,
    closeTour,
    studioDraft,
    setStudioDraft,
    resetStudioDraft,
    pendingApprovalsCount,
    runningSwarmsCount,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used inside DashboardProvider");
  }
  return ctx;
}
