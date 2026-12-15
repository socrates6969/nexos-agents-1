export type BuiltInPermissionRole = "owner" | "admin" | "architect" | "operator" | "viewer";
export type PermissionRole = BuiltInPermissionRole | (string & {});

export type BuiltInPermissionKey =
  | "manageBilling"
  | "manageTeamAndAllKeys"
  | "createOwnApiKey"
  | "createAndTrainAgents"
  | "approveCriticalActions"
  | "approveOperationalActions"
  | "chatAndInvokeAgents"
  | "writeSharedMemory"
  | "viewLiveTelemetryAndCosts";

export type TierBadgeColor = "emerald" | "cyan" | "blue" | "violet" | "amber" | "rose" | "slate";

export const TIER_BADGE_COLORS: { id: TierBadgeColor; label: string }[] = [
  { id: "emerald", label: "Emerald" },
  { id: "cyan", label: "Cyan" },
  { id: "blue", label: "Cobalt Blue" },
  { id: "violet", label: "Violet" },
  { id: "amber", label: "Amber" },
  { id: "rose", label: "Rose" },
  { id: "slate", label: "Slate" },
];

export type CustomCapabilityCategory =
  | "governance"
  | "agents"
  | "neural_mesh"
  | "mcp_tools"
  | "data_security"
  | "custom";

export interface CustomCapabilitySpec {
  id: string;
  key: string;
  label: string;
  description: string;
  category: CustomCapabilityCategory;
  riskLevel: "low" | "medium" | "high" | "critical";
  enforcedOnMcpTools?: string[];
  createdAt: string;
}

export interface BuiltInCapabilityMeta {
  key: BuiltInPermissionKey;
  label: string;
  description: string;
  category: CustomCapabilityCategory;
  riskLevel: "low" | "medium" | "high" | "critical";
}

export const BUILT_IN_CAPABILITIES: BuiltInCapabilityMeta[] = [
  {
    key: "manageBilling",
    label: "Manage Billing & Legal ZDR",
    description: "Switch plans, seats, invoices, spend caps, and legal/ZDR retention policies.",
    category: "governance",
    riskLevel: "critical",
  },
  {
    key: "manageTeamAndAllKeys",
    label: "Manage Team, Tiers & All Keys",
    description: "Create custom permission tiers/capabilities, manage members, mint Admin/Owner keys, and revoke any key.",
    category: "governance",
    riskLevel: "critical",
  },
  {
    key: "createOwnApiKey",
    label: "Create Own API Key",
    description: "Mint personal scoped keys for Antigravity, Cursor, VS Code, or CI within tier limits.",
    category: "mcp_tools",
    riskLevel: "medium",
  },
  {
    key: "createAndTrainAgents",
    label: "Create & Train Agents",
    description: "Design swarms & hive-minds, train harnesses on repos/packs/APIs, and spawn live agents.",
    category: "agents",
    riskLevel: "medium",
  },
  {
    key: "approveCriticalActions",
    label: "Approve Critical Actions",
    description: "Resolve high & critical human-in-the-loop gates (prod deploys, refunds, schema migrations).",
    category: "governance",
    riskLevel: "critical",
  },
  {
    key: "approveOperationalActions",
    label: "Approve Operational Actions",
    description: "Approve low & medium day-to-day staging or routine workflow requests.",
    category: "governance",
    riskLevel: "medium",
  },
  {
    key: "chatAndInvokeAgents",
    label: "Chat & Invoke Agents",
    description: "Send live prompts, dispatch swarm tasks, and invoke Cloud MCP / Neural Mesh tools.",
    category: "agents",
    riskLevel: "low",
  },
  {
    key: "writeSharedMemory",
    label: "Write Shared Memory",
    description: "Store verified solution engrams and hazard mitigations into workspace Neural Mesh CRDT memory.",
    category: "neural_mesh",
    riskLevel: "medium",
  },
  {
    key: "viewLiveTelemetryAndCosts",
    label: "View Live Telemetry & Costs",
    description: "Inspect live agent traces, spend attribution, approval audit trails, and engrams.",
    category: "data_security",
    riskLevel: "low",
  },
];

export const DEFAULT_CUSTOM_CAPABILITIES: CustomCapabilitySpec[] = [
  {
    id: "cap_export_agent_code",
    key: "export_agent_code",
    label: "Export Agent Codebases (ZIP)",
    description: "Download generated TypeScript & Python agent repositories (with or without Neural Mesh harness).",
    category: "agents",
    riskLevel: "medium",
    enforcedOnMcpTools: [],
    createdAt: "2026-12-01T00:00:00Z",
  },
  {
    id: "cap_run_public_apis",
    key: "run_live_public_apis",
    label: "Run Live Public API Connectors",
    description: "Query live external STEM, GitHub, OSV security, finance, and Hugging Face connectors from Neural Mesh.",
    category: "neural_mesh",
    riskLevel: "low",
    enforcedOnMcpTools: ["nexos_run_neural_mesh_program"],
    createdAt: "2026-12-01T00:00:00Z",
  },
  {
    id: "cap_manage_zdr_engrams",
    key: "manage_zdr_engrams",
    label: "Manage ZDR & Purge Engrams",
    description: "Configure Zero Data Retention policies and purge workspace Neural Mesh solution engrams.",
    category: "data_security",
    riskLevel: "high",
    enforcedOnMcpTools: [],
    createdAt: "2026-12-01T00:00:00Z",
  },
];

export interface RolePermissionSpec {
  id: PermissionRole;
  label: string;
  tagline: string;
  badgeColor: TierBadgeColor | string;
  isBuiltIn?: boolean;
  defaultMonthlySpendCapUsd?: number;
  permissions: Record<BuiltInPermissionKey, boolean>;
  customCapabilities?: Record<string, boolean>;
}

export const PERMISSION_TIERS: Record<BuiltInPermissionRole, RolePermissionSpec> = {
  owner: {
    id: "owner",
    label: "Owner",
    tagline: "Full workspace authority: billing, legal/ZDR retention, custom tiers, all API keys, team roles, and critical approvals.",
    badgeColor: "emerald",
    isBuiltIn: true,
    defaultMonthlySpendCapUsd: 25000,
    permissions: {
      manageBilling: true,
      manageTeamAndAllKeys: true,
      createOwnApiKey: true,
      createAndTrainAgents: true,
      approveCriticalActions: true,
      approveOperationalActions: true,
      chatAndInvokeAgents: true,
      writeSharedMemory: true,
      viewLiveTelemetryAndCosts: true,
    },
    customCapabilities: {
      export_agent_code: true,
      run_live_public_apis: true,
      manage_zdr_engrams: true,
    },
  },
  admin: {
    id: "admin",
    label: "Admin",
    tagline: "Manage members, custom permission tiers, org API keys, LLM Gateway spend caps, deploys, and high-risk approvals.",
    badgeColor: "cyan",
    isBuiltIn: true,
    defaultMonthlySpendCapUsd: 10000,
    permissions: {
      manageBilling: false,
      manageTeamAndAllKeys: true,
      createOwnApiKey: true,
      createAndTrainAgents: true,
      approveCriticalActions: true,
      approveOperationalActions: true,
      chatAndInvokeAgents: true,
      writeSharedMemory: true,
      viewLiveTelemetryAndCosts: true,
    },
    customCapabilities: {
      export_agent_code: true,
      run_live_public_apis: true,
      manage_zdr_engrams: true,
    },
  },
  architect: {
    id: "architect",
    label: "Agent Architect",
    tagline: "Design swarms & hive-minds, train harnesses, download agent code, create personal keys, and approve code/staging actions.",
    badgeColor: "blue",
    isBuiltIn: true,
    defaultMonthlySpendCapUsd: 2500,
    permissions: {
      manageBilling: false,
      manageTeamAndAllKeys: false,
      createOwnApiKey: true,
      createAndTrainAgents: true,
      approveCriticalActions: false,
      approveOperationalActions: true,
      chatAndInvokeAgents: true,
      writeSharedMemory: true,
      viewLiveTelemetryAndCosts: true,
    },
    customCapabilities: {
      export_agent_code: true,
      run_live_public_apis: true,
      manage_zdr_engrams: false,
    },
  },
  operator: {
    id: "operator",
    label: "Operator",
    tagline: "Follow live agents, chat in real time, monitor costs, and approve day-to-day operational tasks within budget.",
    badgeColor: "violet",
    isBuiltIn: true,
    defaultMonthlySpendCapUsd: 1000,
    permissions: {
      manageBilling: false,
      manageTeamAndAllKeys: false,
      createOwnApiKey: true,
      createAndTrainAgents: false,
      approveCriticalActions: false,
      approveOperationalActions: true,
      chatAndInvokeAgents: true,
      writeSharedMemory: false,
      viewLiveTelemetryAndCosts: true,
    },
    customCapabilities: {
      export_agent_code: false,
      run_live_public_apis: true,
      manage_zdr_engrams: false,
    },
  },
  viewer: {
    id: "viewer",
    label: "Viewer / Auditor",
    tagline: "Read-only compliance access to live traces, cost attribution, approval audit trails, and Neural Mesh engrams.",
    badgeColor: "slate",
    isBuiltIn: true,
    defaultMonthlySpendCapUsd: 100,
    permissions: {
      manageBilling: false,
      manageTeamAndAllKeys: false,
      createOwnApiKey: false,
      createAndTrainAgents: false,
      approveCriticalActions: false,
      approveOperationalActions: false,
      chatAndInvokeAgents: false,
      writeSharedMemory: false,
      viewLiveTelemetryAndCosts: true,
    },
    customCapabilities: {
      export_agent_code: false,
      run_live_public_apis: false,
      manage_zdr_engrams: false,
    },
  },
};

export const PERMISSION_ROLE_LIST: RolePermissionSpec[] = [
  PERMISSION_TIERS.owner,
  PERMISSION_TIERS.admin,
  PERMISSION_TIERS.architect,
  PERMISSION_TIERS.operator,
  PERMISSION_TIERS.viewer,
];

export function cloneDefaultPermissionTiers(): RolePermissionSpec[] {
  return PERMISSION_ROLE_LIST.map((tier) => ({
    ...tier,
    permissions: { ...tier.permissions },
    customCapabilities: { ...(tier.customCapabilities || {}) },
  }));
}

export function resolveTierSpec(
  roleId: string,
  tiers?: RolePermissionSpec[]
): RolePermissionSpec {
  const list = tiers && tiers.length > 0 ? tiers : PERMISSION_ROLE_LIST;
  const matched = list.find((t) => t.id === roleId);
  if (matched) return matched;
  if (roleId in PERMISSION_TIERS) {
    return PERMISSION_TIERS[roleId as BuiltInPermissionRole];
  }
  return PERMISSION_TIERS.viewer;
}

export const MCP_ENFORCEABLE_TOOLS: { id: string; label: string }[] = [
  { id: "nexos_invoke_agent", label: "nexos_invoke_agent (Invoke Agents)" },
  { id: "nexos_create_agent_realtime", label: "nexos_create_agent_realtime (Create Agents)" },
  { id: "nexos_train_agent_harness", label: "nexos_train_agent_harness (Train Harness)" },
  { id: "nexos_swarm_dispatch", label: "nexos_swarm_dispatch (Dispatch Swarm)" },
  { id: "nexos_hive_vote", label: "nexos_hive_vote (Hive-Mind Vote)" },
  { id: "nexos_shared_memory_write", label: "nexos_shared_memory_write (Write Engrams)" },
  { id: "nexos_neural_mesh_solve", label: "nexos_neural_mesh_solve (Neural Mesh Solve)" },
  { id: "nexos_run_neural_mesh_program", label: "nexos_run_neural_mesh_program (Run 1,541 Programs & APIs)" },
  { id: "nexos_request_approval", label: "nexos_request_approval (Queue Approvals)" },
];

// Ruvnet (claude-flow / ruflo / ruv-swarm) parity topologies, Queen types, and Consensus strategies
export type SwarmTopology =
  | "hierarchical"
  | "mesh"
  | "hierarchical-mesh"
  | "ring"
  | "star"
  | "adaptive";

export type QueenType = "strategic" | "tactical" | "adaptive";

export type ConsensusProtocol = "byzantine" | "raft" | "gossip-crdt" | "quadratic" | "weighted";

export const SWARM_TOPOLOGIES: {
  id: SwarmTopology;
  name: string;
  scale: string;
  summary: string;
  bestFor: string;
}[] = [
  {
    id: "hierarchical",
    name: "Hierarchical (Queen-Led)",
    scale: "4–8 agents",
    summary: "Central Queen assigns tasks and aggregates worker outputs with strict anti-drift control.",
    bestFor: "Structured software builds, security audits & compliance pipelines",
  },
  {
    id: "mesh",
    name: "Mesh (Fully Connected P2P)",
    scale: "3–12 agents",
    summary: "Leaderless peer-to-peer graph where every agent shares memory and steals work directly.",
    bestFor: "Exploratory research, high-throughput parallel triage & zero-SPOF workloads",
  },
  {
    id: "hierarchical-mesh",
    name: "Hierarchical-Mesh (Hybrid)",
    scale: "8–24+ agents",
    summary: "Queen coordinates specialist sub-clusters while workers inside each cluster sync via local CRDT mesh.",
    bestFor: "Enterprise multi-domain systems combining strategic governance + massive parallelism",
  },
  {
    id: "ring",
    name: "Ring (Pipeline Chain)",
    scale: "3–8 agents",
    summary: "Deterministic sequential pipeline (W1 → W2 → W3 → W4 → W1) with stage verification gates.",
    bestFor: "Code Writer → Tester → Security Auditor → Documenter release chains",
  },
  {
    id: "star",
    name: "Star (Central Hub Router)",
    scale: "3–16 agents",
    summary: "Lightweight neural router hub dispatching requests directly to independent specialists.",
    bestFor: "Customer support routing, multi-department inbox & API orchestration",
  },
  {
    id: "adaptive",
    name: "Adaptive (Dynamic Morph)",
    scale: "4–20 agents",
    summary: "Automatically runs hierarchically during planning and morphs into full P2P mesh during execution.",
    bestFor: "Unpredictable workloads with bursty concurrency and shifting complexity",
  },
];

export const QUEEN_TYPES: { id: QueenType; name: string; summary: string }[] = [
  {
    id: "strategic",
    name: "Strategic Queen",
    summary: "Owns high-level architecture, roadmaps, and long-horizon milestone decomposition.",
  },
  {
    id: "tactical",
    name: "Tactical Queen",
    summary: "Breaks plans into atomic worker tickets, assigns specialist roles, and enforces SLAs.",
  },
  {
    id: "adaptive",
    name: "Adaptive Queen",
    summary: "Rebalances loads, swaps LLM tiers mid-flight, and recovers automatically from worker errors.",
  },
];

export const CONSENSUS_PROTOCOLS: { id: ConsensusProtocol; name: string; summary: string }[] = [
  {
    id: "quadratic",
    name: "Quadratic Voting · C(v)=v²",
    summary: "Weights votes by sign(v)·√|v| so noisy single agents cannot hijack consensus.",
  },
  {
    id: "byzantine",
    name: "Byzantine Fault Tolerant (PBFT)",
    summary: "Requires 2/3+1 quorum (tolerates f < n/3 faulty or hallucinating agents).",
  },
  {
    id: "raft",
    name: "Raft Leader Consensus",
    summary: "Strict linearizability (tolerates f < n/2 failures) for ordered state mutations.",
  },
  {
    id: "gossip-crdt",
    name: "Gossip + LWW-Element-Set CRDT",
    summary: "Conflict-free eventual consistency across distributed P2P swarm memory in <2 ms.",
  },
  {
    id: "weighted",
    name: "Weighted Majority (Queen 3×)",
    summary: "Anchors architectural direction with 3× Queen weight plus worker majority vote.",
  },
];

export interface SubAgentSpec {
  id: string;
  name: string;
  role: string;
  useCase: string;
  modelPreference?: string;
}

export interface WorkspaceApiKey {
  id: string;
  name: string;
  key: string;
  preview: string;
  role: PermissionRole;
  createdBy: string;
  createdAt: string;
  lastUsedAt?: string;
  monthlySpendCapUsd: number;
  revoked: boolean;
  clientHint?: string;
}

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  title?: string;
  department?: string;
  role: PermissionRole;
  status: "active" | "invited" | "suspended";
  capabilityOverrides?: Record<string, boolean>;
  notes?: string;
  addedAt: string;
}

export interface ApprovalRequest {
  id: string;
  agentId: string;
  agentName: string;
  title: string;
  actionType: "deploy" | "spend_override" | "code_merge" | "database_mutation" | "external_api" | "refund";
  riskLevel: "low" | "medium" | "high" | "critical";
  summary: string;
  estimatedCostUsd: number;
  payloadPreview: string;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  note?: string;
}

export interface AgentChatMessage {
  id: string;
  agentId: string; // specific agent id or "neural-mesh"
  agentName: string;
  sender: "user" | "agent" | "neural-mesh" | "mcp-client";
  senderLabel: string;
  content: string;
  routedModel?: string;
  tokensSavedPct?: number;
  costUsd?: number;
  timestamp: string;
  deliveredToMcp?: boolean;
}

export interface LiveTelemetryEvent {
  id: string;
  agentId: string;
  agentName: string;
  source: "mcp" | "dashboard" | "neural-mesh" | "swarm";
  action: string;
  routedModel: string;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  savedUsd: number;
  latencyMs: number;
  engramHit: boolean;
  status: "completed" | "running" | "awaiting_approval";
  timestamp: string;
}

export interface CustomTrainingDataset {
  id: string;
  name: string;
  kind: "repo" | "code" | "dataset" | "public_api" | "curated_pack";
  source: string;
  bytes: number;
  linkedAgentIds: string[];
  createdAt: string;
}

// ============================================================================
// BYOK LLM Provider Connections (Gemini, Claude, OpenAI/Codex, Grok, DeepSeek, OpenRouter, Ollama)
// ============================================================================
export type LlmProviderId =
  | "gemini"
  | "anthropic"
  | "openai"
  | "xai"
  | "deepseek"
  | "openrouter"
  | "ollama";

export interface LlmProviderCatalogSpec {
  id: LlmProviderId;
  name: string;
  shortName: string;
  tagline: string;
  keyPrefixHint: string;
  docsUrl: string;
  defaultBaseUrl: string;
  requiresKey: boolean;
  defaultModel: string;
  models: { id: string; label: string; inputPer1M: number; outputPer1M: number }[];
}

export const LLM_PROVIDER_CATALOG: LlmProviderCatalogSpec[] = [
  {
    id: "gemini",
    name: "Google Gemini API",
    shortName: "Gemini",
    tagline: "Fast & multimodal Gemini models for Antigravity, reflex routing, and high-throughput swarms.",
    keyPrefixHint: "AIza...",
    docsUrl: "https://aistudio.google.com/apikey",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
    requiresKey: true,
    defaultModel: "gemini-2.5-flash",
    models: [
      { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Fast / Low Cost)", inputPer1M: 0.3, outputPer1M: 2.5 },
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (Advanced Reasoning)", inputPer1M: 1.25, outputPer1M: 10.0 },
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash (Ultra-Low Latency)", inputPer1M: 0.1, outputPer1M: 0.4 },
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic Claude API",
    shortName: "Claude",
    tagline: "High-precision Claude Sonnet & Opus models for software architecture, refactoring, and security audits.",
    keyPrefixHint: "sk-ant-...",
    docsUrl: "https://console.anthropic.com/settings/keys",
    defaultBaseUrl: "https://api.anthropic.com/v1",
    requiresKey: true,
    defaultModel: "claude-sonnet-4-20250514",
    models: [
      { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4 (Balanced Coding)", inputPer1M: 3.0, outputPer1M: 15.0 },
      { id: "claude-opus-4-20250514", label: "Claude Opus 4 (Deep Architecture)", inputPer1M: 15.0, outputPer1M: 75.0 },
      { id: "claude-3-5-haiku-latest", label: "Claude Haiku (Fast Classification)", inputPer1M: 0.8, outputPer1M: 4.0 },
    ],
  },
  {
    id: "openai",
    name: "OpenAI & Codex API",
    shortName: "OpenAI / Codex",
    tagline: "GPT-5.3 Codex, GPT-4o, and o3 reasoning models for autonomous coding swarms and tool execution.",
    keyPrefixHint: "sk-proj-... / sk-...",
    docsUrl: "https://platform.openai.com/api-keys",
    defaultBaseUrl: "https://api.openai.com/v1",
    requiresKey: true,
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o Mini (Fast / Economical)", inputPer1M: 0.15, outputPer1M: 0.6 },
      { id: "gpt-4o", label: "GPT-4o (Flagship General + Code)", inputPer1M: 2.5, outputPer1M: 10.0 },
      { id: "codex-mini-latest", label: "OpenAI Codex Mini (Agentic Coding)", inputPer1M: 1.5, outputPer1M: 6.0 },
      { id: "o3-mini", label: "OpenAI o3-mini (Formal Reasoning)", inputPer1M: 1.1, outputPer1M: 4.4 },
    ],
  },
  {
    id: "xai",
    name: "xAI Grok API",
    shortName: "Grok",
    tagline: "Grok 3 & Grok Code models with fast real-time reasoning and declarative agent workflows.",
    keyPrefixHint: "xai-...",
    docsUrl: "https://console.x.ai/",
    defaultBaseUrl: "https://api.x.ai/v1",
    requiresKey: true,
    defaultModel: "grok-3-mini",
    models: [
      { id: "grok-3-mini", label: "Grok 3 Mini (Fast Reasoning)", inputPer1M: 0.3, outputPer1M: 0.5 },
      { id: "grok-3", label: "Grok 3 (Flagship)", inputPer1M: 3.0, outputPer1M: 15.0 },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek API",
    shortName: "DeepSeek",
    tagline: "Ultra-low-cost DeepSeek-V3 and DeepSeek-R1 reasoning models for massive parallel swarms.",
    keyPrefixHint: "sk-...",
    docsUrl: "https://platform.deepseek.com/api_keys",
    defaultBaseUrl: "https://api.deepseek.com/v1",
    requiresKey: true,
    defaultModel: "deepseek-chat",
    models: [
      { id: "deepseek-chat", label: "DeepSeek-V3 (Ultra-Low Cost)", inputPer1M: 0.27, outputPer1M: 1.1 },
      { id: "deepseek-reasoner", label: "DeepSeek-R1 (Deep Math & Code)", inputPer1M: 0.55, outputPer1M: 2.19 },
    ],
  },
  {
    id: "openrouter",
    name: "OpenRouter Gateway",
    shortName: "OpenRouter",
    tagline: "Route across 300+ Gemini, Claude, OpenAI, Llama, and Qwen models through a single API key.",
    keyPrefixHint: "sk-or-v1-...",
    docsUrl: "https://openrouter.ai/keys",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    requiresKey: true,
    defaultModel: "google/gemini-2.5-flash",
    models: [
      { id: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash via OpenRouter", inputPer1M: 0.3, outputPer1M: 2.5 },
      { id: "anthropic/claude-sonnet-4", label: "Claude Sonnet 4 via OpenRouter", inputPer1M: 3.0, outputPer1M: 15.0 },
      { id: "openai/gpt-4o-mini", label: "GPT-4o Mini via OpenRouter", inputPer1M: 0.15, outputPer1M: 0.6 },
    ],
  },
  {
    id: "ollama",
    name: "Local Ollama / OpenAI-Compatible",
    shortName: "Ollama / Local",
    tagline: "Run zero-cost local models (Qwen, DeepSeek, Llama) or self-hosted vLLM endpoints.",
    keyPrefixHint: "Optional (blank for local Ollama)",
    docsUrl: "https://ollama.com/library",
    defaultBaseUrl: "http://127.0.0.1:11434/v1",
    requiresKey: false,
    defaultModel: "qwen2.5-coder:14b",
    models: [
      { id: "qwen2.5-coder:14b", label: "Qwen 2.5 Coder 14B ($0 Local)", inputPer1M: 0, outputPer1M: 0 },
      { id: "deepseek-r1:14b", label: "DeepSeek R1 14B ($0 Local)", inputPer1M: 0, outputPer1M: 0 },
      { id: "llama3.3:70b", label: "Llama 3.3 70B ($0 Local)", inputPer1M: 0, outputPer1M: 0 },
    ],
  },
];

export interface ConnectedLlmProvider {
  id: LlmProviderId;
  label: string;
  apiKey: string;
  apiKeyPreview: string;
  baseUrl: string;
  defaultModel: string;
  enabled: boolean;
  verified: boolean;
  lastVerifiedAt?: string;
  lastError?: string;
  monthlySpendUsd: number;
  totalCalls: number;
  connectedAt: string;
}

export type PublicConnectedLlmProvider = Omit<ConnectedLlmProvider, "apiKey">;

export interface RoutedModelOption {
  providerId: LlmProviderId;
  providerName: string;
  providerShortName: string;
  modelId: string;
  modelLabel: string;
  inputPer1M: number;
  outputPer1M: number;
  blendedPer1M: number;
}

export interface ProviderRoutingTierSlot {
  tier: "easy" | "medium" | "hard";
  tierLabel: string;
  useCase: string;
  model: RoutedModelOption;
}

export interface ConnectedLlmRoutingPlan {
  connectedProviderCount: number;
  connectedProviderIds: LlmProviderId[];
  connectedProviderNames: string[];
  allAvailableModels: RoutedModelOption[];
  tiers: ProviderRoutingTierSlot[];
  estimatedSavingsPct: number;
  advisoryLevel: "none" | "single" | "multi";
  advisoryTitle: string;
  advisoryText: string;
}

// ============================================================================
// Live MCP & Web Swarm / Agent Run Sessions (Real-Time Status, Work & History)
// ============================================================================
export interface SwarmWorkerState {
  id: string;
  name: string;
  role: string;
  isLeader?: boolean;
  model: string;
  provider: LlmProviderId | "nexos-mesh";
  status: "idle" | "working" | "waiting" | "paused" | "completed" | "blocked";
  currentTask: string;
  workOutput?: string;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  savedUsd: number;
  lastUpdateAt: string;
}

export interface SwarmRunStep {
  id: string;
  workerName: string;
  action: string;
  detail: string;
  workSnippet?: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  savedUsd: number;
  engramHit: boolean;
  timestamp: string;
}

export interface SwarmWorkArtifact {
  id: string;
  title: string;
  workerName: string;
  kind: "report" | "code" | "diff" | "checklist";
  filePath?: string;
  content: string;
  model: string;
  createdAt: string;
}

export interface RepoSnapshotMeta {
  fullName: string;
  repoUrl: string;
  branch: string;
  language?: string;
  fileCount: number;
  inspectedFiles: string[];
  summary: string;
}

export interface SwarmRunRecord {
  id: string;
  objective: string;
  architecture: "deep-agent" | "nexos-graph" | "swarm" | "hive-mind";
  topology: SwarmTopology;
  originEditor: string;
  agentId?: string;
  agentName: string;
  commandSlug: string;
  status: "idle" | "running" | "paused" | "completed" | "awaiting_approval";
  connectedProvider?: LlmProviderId | "nexos-mesh";
  repoUrl?: string;
  repoSnapshot?: RepoSnapshotMeta;
  routingModelsUsed?: string[];
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalCostUsd: number;
  baselineFlagshipCostUsd: number;
  totalSavedUsd: number;
  workers: SwarmWorkerState[];
  steps: SwarmRunStep[];
  artifacts?: SwarmWorkArtifact[];
  completionSummary?: string[];
  unreadSteeringCount?: number;
}

export function buildAgentCommandSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 44) || "nexos-agent"
  );
}

export function buildAgentPromptName(name: string): string {
  return `run_${buildAgentCommandSlug(name).replace(/-/g, "_")}`;
}
