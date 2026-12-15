export type PermissionRole = "owner" | "admin" | "architect" | "operator" | "viewer";

export interface RolePermissionSpec {
  id: PermissionRole;
  label: string;
  tagline: string;
  badgeColor: string;
  permissions: {
    manageBilling: boolean;
    manageTeamAndAllKeys: boolean;
    createOwnApiKey: boolean;
    createAndTrainAgents: boolean;
    approveCriticalActions: boolean;
    approveOperationalActions: boolean;
    chatAndInvokeAgents: boolean;
    writeSharedMemory: boolean;
    viewLiveTelemetryAndCosts: boolean;
  };
}

export const PERMISSION_TIERS: Record<PermissionRole, RolePermissionSpec> = {
  owner: {
    id: "owner",
    label: "Owner",
    tagline: "Full workspace authority: billing, legal/ZDR retention, all API keys, team roles, and critical approvals.",
    badgeColor: "emerald",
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
  },
  admin: {
    id: "admin",
    label: "Admin",
    tagline: "Manage members, org API keys, LLM Gateway spend caps, deploys, and high-risk approvals.",
    badgeColor: "cyan",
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
  },
  architect: {
    id: "architect",
    label: "Agent Architect",
    tagline: "Design swarms & hive-minds, train harnesses, download agent code, create personal keys, and approve code/staging actions.",
    badgeColor: "blue",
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
  },
  operator: {
    id: "operator",
    label: "Operator",
    tagline: "Follow live agents, chat in real time, monitor costs, and approve day-to-day operational tasks within budget.",
    badgeColor: "violet",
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
  },
  viewer: {
    id: "viewer",
    label: "Viewer / Auditor",
    tagline: "Read-only compliance access to live traces, cost attribution, approval audit trails, and Neural Mesh engrams.",
    badgeColor: "slate",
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
  },
};

export const PERMISSION_ROLE_LIST: RolePermissionSpec[] = [
  PERMISSION_TIERS.owner,
  PERMISSION_TIERS.admin,
  PERMISSION_TIERS.architect,
  PERMISSION_TIERS.operator,
  PERMISSION_TIERS.viewer,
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
  role: PermissionRole;
  status: "active" | "invited";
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
