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
