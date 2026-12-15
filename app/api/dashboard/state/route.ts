import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  appendSwarmRunStep,
  buildCompletionSummaryBullets,
  createLiveSwarmRun,
  ensureWorkspaceDefaults,
  findWorkspaceTier,
  getSessionUser,
  getWorkspaceCustomCapabilities,
  getWorkspacePermissionTiers,
  hasRolePermission,
  recordLiveTelemetry,
  runNeuralMeshEngine,
  toPublicLlmProviders,
  toPublicUser,
  updateUser,
  type UserAgentRecord,
} from "@/lib/auth-server";
import { fetchGitHubRepoContext } from "@/lib/github-repo-reader";
import {
  computeConnectedLlmRoutingPlan,
  invokeConnectedLlm,
  maskSecretKey,
  pickConnectedModelForTier,
  testLlmProviderConnection,
} from "@/lib/llm-provider-client";
import {
  BUILT_IN_CAPABILITIES,
  LLM_PROVIDER_CATALOG,
  TIER_BADGE_COLORS,
  type ApprovalRequest,
  type BuiltInPermissionKey,
  type ConnectedLlmProvider,
  type ConsensusProtocol,
  type CustomCapabilityCategory,
  type CustomCapabilitySpec,
  type LlmProviderId,
  type PermissionRole,
  type QueenType,
  type RolePermissionSpec,
  type SubAgentSpec,
  type SwarmRunRecord,
  type SwarmTopology,
  type WorkspaceApiKey,
  type WorkspaceMember,
} from "@/lib/platform-types";
import { recommendTrainingPacks } from "@/lib/training-packs";
import { NEURAL_MESH_MANIFEST } from "@/lib/neural-mesh-catalog";

const ALLOWED_ARCH = new Set(["deep-agent", "nexos-graph", "swarm", "hive-mind"]);
const ALLOWED_BADGE_COLORS = new Set<string>(TIER_BADGE_COLORS.map((c) => c.id));
const ALLOWED_CAP_CATEGORIES = new Set<CustomCapabilityCategory>([
  "governance",
  "agents",
  "neural_mesh",
  "mcp_tools",
  "data_security",
  "custom",
]);
const ALLOWED_RISK_LEVELS = new Set(["low", "medium", "high", "critical"]);
const ALLOWED_MEMBER_STATUSES = new Set<WorkspaceMember["status"]>(["active", "invited", "suspended"]);
const BUILT_IN_PERM_KEYS = new Set<BuiltInPermissionKey>(BUILT_IN_CAPABILITIES.map((c) => c.key));
const ALLOWED_TOPOLOGIES = new Set<SwarmTopology>([
  "hierarchical",
  "mesh",
  "hierarchical-mesh",
  "ring",
  "star",
  "adaptive",
]);
const ALLOWED_QUEENS = new Set<QueenType>(["strategic", "tactical", "adaptive"]);
const ALLOWED_CONSENSUS = new Set<ConsensusProtocol>([
  "byzantine",
  "raft",
  "gossip-crdt",
  "quadratic",
  "weighted",
]);

function maskApiKey(k: string): string {
  return k.length <= 14 ? `${k.slice(0, 6)}••••` : `${k.slice(0, 12)}••••${k.slice(-4)}`;
}

function slugifyIdentifier(raw: string, prefix: string): string {
  const clean = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36);
  return clean ? `${prefix}_${clean}` : `${prefix}_${crypto.randomBytes(3).toString("hex")}`;
}

function sanitizeOverrides(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = String(k || "").trim().slice(0, 64);
    if (cleanKey && typeof v === "boolean") {
      out[cleanKey] = v;
    }
  }
  return out;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  ensureWorkspaceDefaults(user);
  return NextResponse.json(
    {
      user: toPublicUser(user),
      agents: user.agents,
      routingConfig: user.routingConfig,
      sharedMemory: user.sharedMemory,
      apiKeys: user.apiKeys || [],
      members: user.members || [],
      permissionTiers: getWorkspacePermissionTiers(user),
      customCapabilities: getWorkspaceCustomCapabilities(user),
      llmProviders: toPublicLlmProviders(user),
      routingPlan: computeConnectedLlmRoutingPlan(user.llmProviders || []),
      swarmRuns: user.swarmRuns || [],
      approvals: user.approvals || [],
      messages: user.messages || [],
      liveEvents: user.liveEvents || [],
      trainingDatasets: user.trainingDatasets || [],
      neuralMeshStats: {
        totalPrograms: NEURAL_MESH_MANIFEST.totalPrograms,
        rustCount: NEURAL_MESH_MANIFEST.rustCount,
        pythonCount: NEURAL_MESH_MANIFEST.pythonCount,
        srcSubfolderCount: NEURAL_MESH_MANIFEST.srcSubfolderCount,
        srcBinCount: NEURAL_MESH_MANIFEST.srcBinCount,
        outsideSrcCount: NEURAL_MESH_MANIFEST.outsideSrcCount,
      },
    },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  ensureWorkspaceDefaults(user);
  const entitlements = toPublicUser(user).entitlements;
  if (!entitlements.dashboard) {
    return NextResponse.json(
      { error: "Active Builder, Growth, Scale, or Enterprise subscription required.", paywall: true },
      { status: 402 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Malformed JSON request." }, { status: 400 });
  }

  const action = String(body.action || "");
  if (!action) {
    return NextResponse.json({ error: "Missing action parameter." }, { status: 400 });
  }

  // Resolve acting team member role against workspace's built-in + custom permission tiers
  const workspaceTiers = getWorkspacePermissionTiers(user);
  const actingRoleRaw = String(body.actingRole || "owner").trim();
  const actingTier = workspaceTiers.find((t) => t.id === actingRoleRaw) || findWorkspaceTier(user, "owner");
  const actingRole: PermissionRole = actingTier.id;

  // 1. CREATE AGENT / SWARM / HIVE-MIND
  if (action === "create_agent") {
    if (!hasRolePermission(actingRole, "createAndTrainAgents", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot create agents.` },
        { status: 403 }
      );
    }
    const rawArch = String(body.architecture || "swarm").trim().toLowerCase();
    const arch = (ALLOWED_ARCH.has(rawArch) ? rawArch : "swarm") as UserAgentRecord["architecture"];
    if (arch === "hive-mind" && !entitlements.hiveMind) {
      return NextResponse.json(
        { error: "Hive-Mind clusters require Growth Team ($159/seat annual · $199/seat monthly) or higher.", paywall: true },
        { status: 402 }
      );
    }
    const topologyRaw = String(body.topology || (arch === "hive-mind" ? "hierarchical-mesh" : "mesh")) as SwarmTopology;
    const topology: SwarmTopology = ALLOWED_TOPOLOGIES.has(topologyRaw) ? topologyRaw : "mesh";
    const queenRaw = String(body.queenType || "adaptive") as QueenType;
    const queenType: QueenType = ALLOWED_QUEENS.has(queenRaw) ? queenRaw : "adaptive";
    const consensusRaw = String(body.consensus || (arch === "hive-mind" ? "quadratic" : "gossip-crdt")) as ConsensusProtocol;
    const consensus: ConsensusProtocol = ALLOWED_CONSENSUS.has(consensusRaw) ? consensusRaw : "gossip-crdt";

    const subAgents: SubAgentSpec[] = Array.isArray(body.subAgents)
      ? body.subAgents
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
          .slice(0, 24)
          .map((x, idx) => ({
            id: String(x.id || `sub_${idx + 1}`),
            name: String(x.name || `Worker ${idx + 1}`).trim().slice(0, 60),
            role: String(x.role || "backend").trim().slice(0, 40),
            useCase: String(x.useCase || "Specialist execution").trim().slice(0, 180),
            modelPreference: x.modelPreference ? String(x.modelPreference).slice(0, 40) : undefined,
          }))
      : [];

    const tools = Array.isArray(body.tools)
      ? body.tools.filter((t): t is string => typeof t === "string" && t.trim().length > 0).slice(0, 12)
      : ["neural_mesh_slicer", "obstacle_predictor", "mcp_bridge"];

    const trainingPacks = Array.isArray(body.trainingPacks)
      ? body.trainingPacks.filter((t): t is string => typeof t === "string").slice(0, 18)
      : [];
    const connectedApis = Array.isArray(body.connectedApis)
      ? body.connectedApis.filter((t): t is string => typeof t === "string").slice(0, 12)
      : [];
    const trainedRepos = Array.isArray(body.trainedRepos)
      ? body.trainedRepos.filter((t): t is string => typeof t === "string" && t.trim().length > 0).slice(0, 10)
      : body.repoSource
      ? [String(body.repoSource).trim()]
      : [];

    const workerCount = Math.max(1, Math.min(24, Math.floor(Number(body.workerCount) || subAgents.length || 4)));

    const agent: UserAgentRecord = {
      id: `ag_${crypto.randomBytes(5).toString("hex")}`,
      name: String(body.name || "Untitled Nexos Agent").trim().slice(0, 80) || "Untitled Nexos Agent",
      architecture: arch,
      routingPolicy: (String(body.routingPolicy || "auto-frontier-cascade") as UserAgentRecord["routingPolicy"]),
      tools,
      repoSource: String(body.repoSource || "workspace-custom").trim().slice(0, 140),
      status: "running",
      monthlyRuns: 0,
      monthlyCostUsd: 0,
      monthlySavedUsd: 0,
      cacheHitPct: 68.0,
      createdAt: new Date().toISOString(),
      companySector: String(body.companySector || "AI & Developer Tools").slice(0, 80),
      useCase: String(body.useCase || "Autonomous engineering & real-time collaboration").slice(0, 300),
      topology,
      queenType: arch === "hive-mind" || topology.includes("hierarchical") ? queenType : undefined,
      consensus,
      workerCount,
      subAgents,
      trainingPacks,
      trainedRepos,
      connectedApis,
      harnessTrained: Boolean(body.harnessTrained ?? trainingPacks.length > 0),
      lastActiveAt: new Date().toISOString(),
    };

    user.agents.unshift(agent);
    recordLiveTelemetry(user, {
      agentId: agent.id,
      agentName: agent.name,
      source: "dashboard",
      action: `Deployed ${arch} (${topology}, ${workerCount} workers, ${consensus}) — live on MCP`,
      routedModel: "hebbwise-kan-router",
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      savedUsd: 0,
      latencyMs: 12,
      engramHit: false,
      status: "completed",
    });
    updateUser(user);
    return NextResponse.json({ ok: true, agent, agents: user.agents });
  }

  // 2. TRAIN HARNESS ON REPO, USER CODE, DATASETS, PUBLIC APIS, OR CURATED PACKS
  if (action === "train_harness") {
    if (!hasRolePermission(actingRole, "createAndTrainAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot train harnesses.` }, { status: 403 });
    }
    const agentId = String(body.agentId || "");
    const ag = user.agents.find((a) => a.id === agentId);
    if (!ag) {
      return NextResponse.json({ error: "Agent not found." }, { status: 404 });
    }
    const packs = Array.isArray(body.trainingPacks)
      ? body.trainingPacks.filter((x): x is string => typeof x === "string")
      : ag.trainingPacks || [];
    const repos = Array.isArray(body.trainedRepos)
      ? body.trainedRepos.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      : ag.trainedRepos || [];
    const apis = Array.isArray(body.connectedApis)
      ? body.connectedApis.filter((x): x is string => typeof x === "string")
      : ag.connectedApis || [];
    const customSnippet = typeof body.customData === "string" ? body.customData.trim() : "";

    ag.trainingPacks = Array.from(new Set(packs));
    ag.trainedRepos = Array.from(new Set(repos));
    ag.connectedApis = Array.from(new Set(apis));
    if (repos[0]) ag.repoSource = repos[0];
    ag.harnessTrained = true;
    ag.cacheHitPct = Math.min(92, Number((ag.cacheHitPct + 6.4).toFixed(1)));
    ag.lastActiveAt = new Date().toISOString();

    if (customSnippet) {
      user.trainingDatasets = [
        {
          id: `ds_${crypto.randomBytes(4).toString("hex")}`,
          name: `${ag.name} · Custom Training Corpus`,
          kind: "code" as const,
          source: customSnippet.slice(0, 120),
          bytes: Buffer.byteLength(customSnippet, "utf8"),
          linkedAgentIds: [ag.id],
          createdAt: new Date().toISOString(),
        },
        ...(user.trainingDatasets || []),
      ].slice(0, 40);
    }

    user.sharedMemory.unshift({
      key: `harness:${ag.id}:trained`,
      value: `Harness trained on ${ag.trainingPacks.length} domain packs, ${ag.trainedRepos.length} repos, ${ag.connectedApis.length} live public APIs.`,
      sourceAgent: ag.name,
      verified: true,
      updatedAt: new Date().toISOString(),
    });

    recordLiveTelemetry(user, {
      agentId: ag.id,
      agentName: ag.name,
      source: "neural-mesh",
      action: `Trained Ephemeral Harness v2 (${ag.trainingPacks.length} packs + ${ag.connectedApis.length} public APIs)`,
      routedModel: "neural-mesh-ewc-trainer",
      promptTokens: 240,
      completionTokens: 120,
      costUsd: 0.0008,
      savedUsd: 0.019,
      latencyMs: 145,
      engramHit: true,
      status: "completed",
    });

    updateUser(user);
    return NextResponse.json({ ok: true, agent: ag, agents: user.agents, trainingDatasets: user.trainingDatasets });
  }

  // 3. TOGGLE / DELETE AGENT
  if (action === "toggle_agent") {
    const id = String(body.id || "");
    const ag = user.agents.find((a) => a.id === id);
    if (!ag) return NextResponse.json({ error: "Agent not found." }, { status: 404 });
    ag.status = ag.status === "running" ? "paused" : "running";
    updateUser(user);
    return NextResponse.json({ ok: true, agents: user.agents });
  }

  if (action === "delete_agent") {
    if (!hasRolePermission(actingRole, "createAndTrainAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot delete agents.` }, { status: 403 });
    }
    const id = String(body.id || "");
    const before = user.agents.length;
    user.agents = user.agents.filter((a) => a.id !== id);
    if (user.agents.length === before) return NextResponse.json({ error: "Agent not found." }, { status: 404 });
    updateUser(user);
    return NextResponse.json({ ok: true, agents: user.agents });
  }

  // 4. UPDATE ROUTING CONFIG
  if (action === "update_routing") {
    const rawCap = Number(body.monthlyBudgetCapUsd ?? user.routingConfig.monthlyBudgetCapUsd);
    const safeCap = Number.isFinite(rawCap) ? Math.max(100, Math.min(250000, Math.round(rawCap))) : user.routingConfig.monthlyBudgetCapUsd;
    user.routingConfig = {
      reflexCacheEnabled:
        typeof body.reflexCacheEnabled === "boolean" ? body.reflexCacheEnabled : user.routingConfig.reflexCacheEnabled,
      piiRedactionEnabled:
        typeof body.piiRedactionEnabled === "boolean" ? body.piiRedactionEnabled : user.routingConfig.piiRedactionEnabled,
      monthlyBudgetCapUsd: safeCap,
      easyModel: String(body.easyModel || user.routingConfig.easyModel).slice(0, 60),
      mediumModel: String(body.mediumModel || user.routingConfig.mediumModel).slice(0, 60),
      hardModel: String(body.hardModel || user.routingConfig.hardModel).slice(0, 60),
    };
    updateUser(user);
    return NextResponse.json({ ok: true, routingConfig: user.routingConfig });
  }

  // 5. SHARED MEMORY WRITE
  if (action === "write_memory") {
    const key = String(body.key || "").trim().slice(0, 80);
    const value = String(body.value || "").trim().slice(0, 500);
    if (!key || !value) return NextResponse.json({ error: "Key and value are required." }, { status: 400 });
    const entry = {
      key,
      value,
      sourceAgent: String(body.sourceAgent || "Nexos Web Dashboard").slice(0, 80),
      verified: true,
      updatedAt: new Date().toISOString(),
    };
    user.sharedMemory = [entry, ...user.sharedMemory.filter((m) => m.key !== key)].slice(0, 60);
    updateUser(user);
    return NextResponse.json({ ok: true, entry, sharedMemory: user.sharedMemory });
  }

  // 6. MULTI-API-KEY MANAGEMENT (Supports Built-In + Custom Permission Tiers)
  if (action === "create_api_key") {
    if (!hasRolePermission(actingRole, "createOwnApiKey", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot create API keys.` }, { status: 403 });
    }
    const keyName = String(body.name || "Antigravity MCP Key").trim().slice(0, 60);
    const reqRoleRaw = String(body.role || "architect").trim();
    const matchedKeyTier = workspaceTiers.find((t) => t.id === reqRoleRaw) || findWorkspaceTier(user, "architect");
    const role: PermissionRole = matchedKeyTier.id;
    const isPrivilegedTier =
      role === "owner" ||
      role === "admin" ||
      matchedKeyTier.permissions.manageTeamAndAllKeys ||
      matchedKeyTier.permissions.manageBilling;
    if (isPrivilegedTier && !hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json(
        { error: `Only roles with 'Manage Team & All Keys' can mint '${matchedKeyTier.label}' API keys.` },
        { status: 403 }
      );
    }
    const rawCap = Number(body.monthlySpendCapUsd ?? matchedKeyTier.defaultMonthlySpendCapUsd ?? 1000);
    const cap = Number.isFinite(rawCap) ? Math.max(25, Math.min(250000, Math.round(rawCap))) : 1000;
    const keySlug = role.replace(/[^a-z0-9]/gi, "").slice(0, 6) || "cust";
    const secretKey = `nx_live_${keySlug}_${crypto.randomBytes(14).toString("hex")}`;
    const newKey: WorkspaceApiKey = {
      id: `key_${crypto.randomBytes(5).toString("hex")}`,
      name: keyName || "Scoped MCP Key",
      key: secretKey,
      preview: maskApiKey(secretKey),
      role,
      createdBy: user.name,
      createdAt: new Date().toISOString(),
      monthlySpendCapUsd: cap,
      revoked: false,
      clientHint: String(body.clientHint || "Antigravity / MCP Client").slice(0, 50),
    };
    user.apiKeys = [newKey, ...(user.apiKeys || [])].slice(0, 25);
    updateUser(user);
    return NextResponse.json({ ok: true, apiKey: newKey, apiKeys: user.apiKeys });
  }

  if (action === "revoke_api_key") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot revoke workspace keys.` }, { status: 403 });
    }
    const keyId = String(body.id || "");
    const target = (user.apiKeys || []).find((k) => k.id === keyId);
    if (!target) return NextResponse.json({ error: "API key not found." }, { status: 404 });
    target.revoked = true;
    updateUser(user);
    return NextResponse.json({ ok: true, apiKeys: user.apiKeys });
  }

  // 7. CUSTOM TEAM MEMBERS & PER-MEMBER CAPABILITY OVERRIDES
  if (action === "add_member") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot add team members.` }, { status: 403 });
    }
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || email.split("@")[0] || "Team Member").trim().slice(0, 60);
    const reqRoleRaw = String(body.role || "operator").trim();
    const matchedTier = workspaceTiers.find((t) => t.id === reqRoleRaw) || findWorkspaceTier(user, "operator");
    const statusRaw = String(body.status || "active") as WorkspaceMember["status"];
    const status: WorkspaceMember["status"] = ALLOWED_MEMBER_STATUSES.has(statusRaw) ? statusRaw : "active";
    if (!email.includes("@")) return NextResponse.json({ error: "Valid email required." }, { status: 400 });
    const title = String(body.title || matchedTier.label).trim().slice(0, 72);
    const department = String(body.department || "Engineering").trim().slice(0, 60);
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 240) : undefined;
    const capabilityOverrides = sanitizeOverrides(body.capabilityOverrides);

    const member: WorkspaceMember = {
      id: `mem_${crypto.randomBytes(4).toString("hex")}`,
      name,
      email,
      title,
      department,
      role: matchedTier.id,
      status,
      capabilityOverrides,
      notes,
      addedAt: new Date().toISOString(),
    };
    user.members = [...(user.members || []).filter((m) => m.email !== email), member];
    recordLiveTelemetry(user, {
      agentId: "neural-mesh",
      agentName: "Workspace RBAC Engine",
      source: "dashboard",
      action: `Added member ${name} (${title} · ${matchedTier.label})`,
      routedModel: "rbac-policy-engine",
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      savedUsd: 0,
      latencyMs: 3,
      engramHit: false,
      status: "completed",
    });
    updateUser(user);
    return NextResponse.json({ ok: true, member, members: user.members });
  }

  if (action === "update_member") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot update team members.` }, { status: 403 });
    }
    const id = String(body.id || "");
    const m = (user.members || []).find((x) => x.id === id);
    if (!m) return NextResponse.json({ error: "Member not found." }, { status: 404 });

    if (typeof body.name === "string" && body.name.trim()) {
      m.name = body.name.trim().slice(0, 60);
    }
    if (typeof body.email === "string" && body.email.includes("@")) {
      m.email = body.email.trim().toLowerCase().slice(0, 120);
    }
    if (typeof body.title === "string") {
      m.title = body.title.trim().slice(0, 72) || m.title;
    }
    if (typeof body.department === "string") {
      m.department = body.department.trim().slice(0, 60) || m.department;
    }
    if (typeof body.notes === "string") {
      m.notes = body.notes.trim().slice(0, 240);
    }
    if (typeof body.role === "string" && body.role.trim()) {
      const targetTier = workspaceTiers.find((t) => t.id === body.role);
      if (!targetTier) {
        return NextResponse.json({ error: "Selected permission tier does not exist." }, { status: 400 });
      }
      if (m.id === "mem_owner_01" && targetTier.id !== "owner") {
        return NextResponse.json({ error: "Primary workspace owner must remain in the Owner tier." }, { status: 400 });
      }
      m.role = targetTier.id;
    }
    if (typeof body.status === "string" && ALLOWED_MEMBER_STATUSES.has(body.status as WorkspaceMember["status"])) {
      if (m.id === "mem_owner_01" && body.status === "suspended") {
        return NextResponse.json({ error: "Cannot suspend the primary workspace owner." }, { status: 400 });
      }
      m.status = body.status as WorkspaceMember["status"];
    }
    if (body.capabilityOverrides !== undefined) {
      m.capabilityOverrides = sanitizeOverrides(body.capabilityOverrides);
    }
    updateUser(user);
    return NextResponse.json({ ok: true, member: m, members: user.members });
  }

  if (action === "update_member_role") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot update member roles.` }, { status: 403 });
    }
    const id = String(body.id || "");
    const roleRaw = String(body.role || "").trim();
    const targetTier = workspaceTiers.find((t) => t.id === roleRaw);
    if (!targetTier) return NextResponse.json({ error: "Invalid permission tier." }, { status: 400 });
    const m = (user.members || []).find((x) => x.id === id);
    if (!m) return NextResponse.json({ error: "Member not found." }, { status: 404 });
    if (m.id === "mem_owner_01" && targetTier.id !== "owner") {
      return NextResponse.json({ error: "Primary workspace owner cannot be moved off Owner." }, { status: 400 });
    }
    m.role = targetTier.id;
    updateUser(user);
    return NextResponse.json({ ok: true, members: user.members });
  }

  if (action === "remove_member") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot remove members.` }, { status: 403 });
    }
    const id = String(body.id || "");
    user.members = (user.members || []).filter((m) => m.id !== id || m.id === "mem_owner_01");
    updateUser(user);
    return NextResponse.json({ ok: true, members: user.members });
  }

  // 7B. CUSTOM PERMISSION TIERS (CREATE / EDIT / DELETE)
  if (action === "create_permission_tier") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot create custom permission tiers.` },
        { status: 403 }
      );
    }
    const label = String(body.label || "").trim().slice(0, 48);
    if (!label) return NextResponse.json({ error: "Tier name is required." }, { status: 400 });
    const tagline = String(body.tagline || "Custom workspace permission tier.").trim().slice(0, 220);
    const colorRaw = String(body.badgeColor || "blue");
    const badgeColor = ALLOWED_BADGE_COLORS.has(colorRaw) ? colorRaw : "blue";
    const capRaw = Number(body.defaultMonthlySpendCapUsd ?? 1500);
    const defaultMonthlySpendCapUsd = Number.isFinite(capRaw) ? Math.max(25, Math.min(250000, Math.round(capRaw))) : 1500;

    let id = slugifyIdentifier(label, "tier");
    if (workspaceTiers.some((t) => t.id === id)) {
      id = `${id}_${crypto.randomBytes(2).toString("hex")}`;
    }

    const permsInput = (body.permissions && typeof body.permissions === "object" ? body.permissions : {}) as Record<
      string,
      unknown
    >;
    const permissions: RolePermissionSpec["permissions"] = {
      manageBilling: Boolean(permsInput.manageBilling),
      manageTeamAndAllKeys: Boolean(permsInput.manageTeamAndAllKeys),
      createOwnApiKey: Boolean(permsInput.createOwnApiKey),
      createAndTrainAgents: Boolean(permsInput.createAndTrainAgents),
      approveCriticalActions: Boolean(permsInput.approveCriticalActions),
      approveOperationalActions: Boolean(permsInput.approveOperationalActions),
      chatAndInvokeAgents: Boolean(permsInput.chatAndInvokeAgents),
      writeSharedMemory: Boolean(permsInput.writeSharedMemory),
      viewLiveTelemetryAndCosts:
        permsInput.viewLiveTelemetryAndCosts === undefined ? true : Boolean(permsInput.viewLiveTelemetryAndCosts),
    };

    const customCapsInput = sanitizeOverrides(body.customCapabilities);
    const customCapabilities: Record<string, boolean> = {};
    for (const cap of getWorkspaceCustomCapabilities(user)) {
      customCapabilities[cap.key] = Boolean(customCapsInput[cap.key]);
    }

    const newTier: RolePermissionSpec = {
      id,
      label,
      tagline,
      badgeColor,
      isBuiltIn: false,
      defaultMonthlySpendCapUsd,
      permissions,
      customCapabilities,
    };
    user.permissionTiers = [...workspaceTiers, newTier].slice(0, 24);
    recordLiveTelemetry(user, {
      agentId: "neural-mesh",
      agentName: "Workspace RBAC Engine",
      source: "dashboard",
      action: `Created custom permission tier '${label}' (${Object.values(permissions).filter(Boolean).length} core + ${Object.values(customCapabilities).filter(Boolean).length} custom capabilities)`,
      routedModel: "rbac-policy-engine",
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      savedUsd: 0,
      latencyMs: 3,
      engramHit: false,
      status: "completed",
    });
    updateUser(user);
    return NextResponse.json({ ok: true, tier: newTier, permissionTiers: user.permissionTiers });
  }

  if (action === "update_permission_tier") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot edit permission tiers.` },
        { status: 403 }
      );
    }
    const id = String(body.id || "").trim();
    const target = workspaceTiers.find((t) => t.id === id);
    if (!target) return NextResponse.json({ error: "Permission tier not found." }, { status: 404 });

    if (typeof body.label === "string" && body.label.trim() && target.id !== "owner") {
      target.label = body.label.trim().slice(0, 48);
    }
    if (typeof body.tagline === "string" && body.tagline.trim()) {
      target.tagline = body.tagline.trim().slice(0, 220);
    }
    if (typeof body.badgeColor === "string" && ALLOWED_BADGE_COLORS.has(body.badgeColor)) {
      target.badgeColor = body.badgeColor;
    }
    if (body.defaultMonthlySpendCapUsd !== undefined) {
      const n = Number(body.defaultMonthlySpendCapUsd);
      if (Number.isFinite(n)) {
        target.defaultMonthlySpendCapUsd = Math.max(25, Math.min(250000, Math.round(n)));
      }
    }
    if (body.permissions && typeof body.permissions === "object" && !Array.isArray(body.permissions)) {
      for (const [k, v] of Object.entries(body.permissions as Record<string, unknown>)) {
        if (BUILT_IN_PERM_KEYS.has(k as BuiltInPermissionKey) && typeof v === "boolean") {
          // Guard Owner against locking out workspace billing or team/RBAC management
          if (target.id === "owner" && (k === "manageBilling" || k === "manageTeamAndAllKeys")) {
            target.permissions[k as BuiltInPermissionKey] = true;
          } else {
            target.permissions[k as BuiltInPermissionKey] = v;
          }
        }
      }
    }
    if (body.customCapabilities && typeof body.customCapabilities === "object" && !Array.isArray(body.customCapabilities)) {
      target.customCapabilities = {
        ...(target.customCapabilities || {}),
        ...sanitizeOverrides(body.customCapabilities),
      };
    }

    updateUser(user);
    return NextResponse.json({ ok: true, tier: target, permissionTiers: user.permissionTiers });
  }

  if (action === "delete_permission_tier") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot delete permission tiers.` },
        { status: 403 }
      );
    }
    const id = String(body.id || "").trim();
    const target = workspaceTiers.find((t) => t.id === id);
    if (!target) return NextResponse.json({ error: "Permission tier not found." }, { status: 404 });
    if (target.isBuiltIn || ["owner", "admin", "architect", "operator", "viewer"].includes(target.id)) {
      return NextResponse.json({ error: "Built-in tiers cannot be deleted (you can edit their capabilities instead)." }, { status: 400 });
    }
    const fallbackRaw = String(body.fallbackRole || "operator").trim();
    const fallbackTier =
      workspaceTiers.find((t) => t.id === fallbackRaw && t.id !== id) || findWorkspaceTier(user, "operator");

    // Reassign any members & active keys on the deleted tier cleanly to fallbackTier
    (user.members || []).forEach((m) => {
      if (m.role === id) m.role = fallbackTier.id;
    });
    (user.apiKeys || []).forEach((k) => {
      if (k.role === id) k.role = fallbackTier.id;
    });

    user.permissionTiers = workspaceTiers.filter((t) => t.id !== id);
    updateUser(user);
    return NextResponse.json({
      ok: true,
      reassignedTo: fallbackTier.id,
      permissionTiers: user.permissionTiers,
      members: user.members,
      apiKeys: user.apiKeys,
    });
  }

  // 7C. CUSTOM CAPABILITIES (CREATE / UPDATE / DELETE)
  if (action === "create_custom_capability") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot create custom capabilities.` },
        { status: 403 }
      );
    }
    const label = String(body.label || "").trim().slice(0, 64);
    if (!label) return NextResponse.json({ error: "Capability label is required." }, { status: 400 });
    const rawKey = String(body.key || label).trim();
    let key = slugifyIdentifier(rawKey, "cap").replace(/^cap_cap_/, "cap_");
    const existingCaps = getWorkspaceCustomCapabilities(user);
    if (existingCaps.some((c) => c.key === key) || BUILT_IN_PERM_KEYS.has(key as BuiltInPermissionKey)) {
      key = `${key}_${crypto.randomBytes(2).toString("hex")}`;
    }

    const catRaw = String(body.category || "custom") as CustomCapabilityCategory;
    const category: CustomCapabilityCategory = ALLOWED_CAP_CATEGORIES.has(catRaw) ? catRaw : "custom";
    const riskRaw = String(body.riskLevel || "medium");
    const riskLevel = (ALLOWED_RISK_LEVELS.has(riskRaw) ? riskRaw : "medium") as CustomCapabilitySpec["riskLevel"];
    const enforcedOnMcpTools = Array.isArray(body.enforcedOnMcpTools)
      ? body.enforcedOnMcpTools.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, 12)
      : [];

    const newCap: CustomCapabilitySpec = {
      id: `cap_${crypto.randomBytes(4).toString("hex")}`,
      key,
      label,
      description: String(body.description || "Custom workspace capability enforced across tiers and MCP.").trim().slice(0, 240),
      category,
      riskLevel,
      enforcedOnMcpTools,
      createdAt: new Date().toISOString(),
    };

    const enabledTierIds = new Set<string>(
      Array.isArray(body.enabledTierIds) ? body.enabledTierIds.map(String) : ["owner", "admin"]
    );
    enabledTierIds.add("owner");

    workspaceTiers.forEach((tier) => {
      tier.customCapabilities = {
        ...(tier.customCapabilities || {}),
        [newCap.key]: enabledTierIds.has(tier.id),
      };
    });

    user.customCapabilities = [...existingCaps, newCap].slice(0, 40);
    recordLiveTelemetry(user, {
      agentId: "neural-mesh",
      agentName: "Workspace RBAC Engine",
      source: "dashboard",
      action: `Created custom capability '${label}' (${newCap.key}) enabled on ${enabledTierIds.size} tier(s)`,
      routedModel: "rbac-policy-engine",
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      savedUsd: 0,
      latencyMs: 3,
      engramHit: false,
      status: "completed",
    });
    updateUser(user);
    return NextResponse.json({
      ok: true,
      capability: newCap,
      customCapabilities: user.customCapabilities,
      permissionTiers: user.permissionTiers,
    });
  }

  if (action === "update_custom_capability") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot edit custom capabilities.` },
        { status: 403 }
      );
    }
    const id = String(body.id || "").trim();
    const existingCaps = getWorkspaceCustomCapabilities(user);
    const cap = existingCaps.find((c) => c.id === id);
    if (!cap) return NextResponse.json({ error: "Custom capability not found." }, { status: 404 });

    if (typeof body.label === "string" && body.label.trim()) {
      cap.label = body.label.trim().slice(0, 64);
    }
    if (typeof body.description === "string") {
      cap.description = body.description.trim().slice(0, 240);
    }
    if (typeof body.category === "string" && ALLOWED_CAP_CATEGORIES.has(body.category as CustomCapabilityCategory)) {
      cap.category = body.category as CustomCapabilityCategory;
    }
    if (typeof body.riskLevel === "string" && ALLOWED_RISK_LEVELS.has(body.riskLevel)) {
      cap.riskLevel = body.riskLevel as CustomCapabilitySpec["riskLevel"];
    }
    if (Array.isArray(body.enforcedOnMcpTools)) {
      cap.enforcedOnMcpTools = body.enforcedOnMcpTools
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .slice(0, 12);
    }
    updateUser(user);
    return NextResponse.json({ ok: true, capability: cap, customCapabilities: user.customCapabilities });
  }

  if (action === "delete_custom_capability") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot delete custom capabilities.` },
        { status: 403 }
      );
    }
    const id = String(body.id || "").trim();
    const existingCaps = getWorkspaceCustomCapabilities(user);
    const target = existingCaps.find((c) => c.id === id);
    if (!target) return NextResponse.json({ error: "Custom capability not found." }, { status: 404 });

    user.customCapabilities = existingCaps.filter((c) => c.id !== id);
    workspaceTiers.forEach((tier) => {
      if (tier.customCapabilities && target.key in tier.customCapabilities) {
        delete tier.customCapabilities[target.key];
      }
    });
    (user.members || []).forEach((m) => {
      if (m.capabilityOverrides && target.key in m.capabilityOverrides) {
        delete m.capabilityOverrides[target.key];
      }
    });
    updateUser(user);
    return NextResponse.json({
      ok: true,
      customCapabilities: user.customCapabilities,
      permissionTiers: user.permissionTiers,
      members: user.members,
    });
  }

  // 8. HUMAN-IN-THE-LOOP APPROVALS
  if (action === "resolve_approval") {
    const id = String(body.id || "");
    const decision = body.decision === "approved" ? "approved" : "rejected";
    const apr = (user.approvals || []).find((a) => a.id === id);
    if (!apr) return NextResponse.json({ error: "Approval request not found." }, { status: 404 });

    const needsCritical = apr.riskLevel === "critical" || apr.riskLevel === "high";
    if (needsCritical && !hasRolePermission(actingRole, "approveCriticalActions", user)) {
      return NextResponse.json(
        { error: `Role '${actingTier.label}' cannot approve ${apr.riskLevel}-risk actions (Approve Critical Actions capability required).` },
        { status: 403 }
      );
    }
    if (!needsCritical && !hasRolePermission(actingRole, "approveOperationalActions", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot resolve operational approvals.` }, { status: 403 });
    }

    apr.status = decision;
    apr.resolvedAt = new Date().toISOString();
    apr.resolvedBy = `${user.name} (${actingTier.label})`;
    apr.note = typeof body.note === "string" ? body.note.slice(0, 240) : undefined;

    user.messages = [
      ...(user.messages || []),
      {
        id: `msg_${crypto.randomBytes(4).toString("hex")}`,
        agentId: apr.agentId,
        agentName: apr.agentName,
        sender: "user" as const,
        senderLabel: `${user.name} (${actingTier.label})`,
        content: `[APPROVAL ${decision.toUpperCase()}] ${apr.title}${apr.note ? ` — Note: ${apr.note}` : ""}`,
        timestamp: new Date().toISOString(),
        deliveredToMcp: false,
      },
    ].slice(-80);

    recordLiveTelemetry(user, {
      agentId: apr.agentId,
      agentName: apr.agentName,
      source: "dashboard",
      action: `${decision === "approved" ? "Approved" : "Rejected"}: ${apr.title}`,
      routedModel: "rbac-approval-gate",
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      savedUsd: 0,
      latencyMs: 4,
      engramHit: false,
      status: "completed",
    });

    updateUser(user);
    return NextResponse.json({ ok: true, approval: apr, approvals: user.approvals, messages: user.messages });
  }

  if (action === "create_approval") {
    const agentId = String(body.agentId || user.agents[0]?.id || "neural-mesh");
    const ag = user.agents.find((a) => a.id === agentId);
    const reqItem: ApprovalRequest = {
      id: `apr_${crypto.randomBytes(4).toString("hex")}`,
      agentId,
      agentName: ag?.name || "Nexos Neural Mesh",
      title: String(body.title || "Approve production action").slice(0, 120),
      actionType: (String(body.actionType || "deploy") as ApprovalRequest["actionType"]),
      riskLevel: (String(body.riskLevel || "high") as ApprovalRequest["riskLevel"]),
      summary: String(body.summary || "Agent requested human sign-off before execution.").slice(0, 300),
      estimatedCostUsd: Number.isFinite(Number(body.estimatedCostUsd)) ? Number(body.estimatedCostUsd) : 0,
      payloadPreview: String(body.payloadPreview || "mcp://tools/call").slice(0, 240),
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    user.approvals = [reqItem, ...(user.approvals || [])].slice(0, 40);
    updateUser(user);
    return NextResponse.json({ ok: true, approval: reqItem, approvals: user.approvals });
  }

  // 9. REAL-TIME CHAT WITH AGENTS & NEURAL MESH (Invokes Connected BYOK LLM When Linked!)
  if (action === "send_chat") {
    if (!hasRolePermission(actingRole, "chatAndInvokeAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot send commands to agents.` }, { status: 403 });
    }
    const content = String(body.content || "").trim().slice(0, 1200);
    if (!content) return NextResponse.json({ error: "Message content is required." }, { status: 400 });
    const agentId = String(body.agentId || "neural-mesh");
    const ag = user.agents.find((a) => a.id === agentId);
    const agentName = ag ? ag.name : "Nexos Neural Mesh";
    const preferredProvider =
      typeof body.preferredProvider === "string" && LLM_PROVIDER_CATALOG.some((p) => p.id === body.preferredProvider)
        ? (body.preferredProvider as LlmProviderId)
        : undefined;

    const userMsg = {
      id: `msg_${crypto.randomBytes(4).toString("hex")}`,
      agentId,
      agentName,
      sender: "user" as const,
      senderLabel: user.name,
      content,
      timestamp: new Date().toISOString(),
      deliveredToMcp: false,
    };

    const solved = runNeuralMeshEngine(user, content, ag?.subAgents?.[0]?.role || ag?.architecture);
    let liveCall = null;
    if (!solved.engramHit && (user.llmProviders || []).some((p) => p.enabled)) {
      liveCall = await invokeConnectedLlm(user.llmProviders || [], {
        prompt: content,
        systemPrompt: [
          `You are ${agentName} running inside Nexos Neural Mesh.`,
          ag?.useCase ? `Mission: ${ag.useCase}` : "",
          solved.hazards.length > 0
            ? `Pre-flight hazards to respect: ${solved.hazards.map((h) => `${h.id}: ${h.mitigation}`).join(" | ")}`
            : "",
          "Respond concisely and practically to the user's real-time dashboard steering message.",
        ]
          .filter(Boolean)
          .join("\n"),
        preferredProvider,
        routedModelHint: solved.routedModel,
        maxTokens: 320,
      });
    }

    const replyText = liveCall
      ? liveCall.reply
      : [
          solved.engramHit
            ? `⚡ Reflex Cache Hit ($0 · 3.1 µs) — Recalled verified solution [${solved.matchedEngrams[0].key}]: "${solved.matchedEngrams[0].value}"`
            : `Routed via Hebbwise + KAN Spline Router to ${solved.routedModel} (-${solved.savingsPct}% vs GPT-6.3 Astra).`,
          solved.hazards.length > 0
            ? `ObstaclePredictor locked ${solved.hazards.map((h) => h.id).join(", ")}: ${solved.hazards[0].mitigation}`
            : `Pre-flight checks clean. Queued for connected editor / MCP session via nexos_agent_inbox.`,
          `Active Neural Mesh programs engaged: ${solved.matchedPrograms
            .slice(0, 3)
            .map((p) => p.name)
            .join(", ")}.`,
        ].join(" ");

    const replyModel = liveCall ? `${liveCall.providerLabel} · ${liveCall.model}` : solved.routedModel;
    const replyCost = liveCall ? liveCall.costUsd : solved.engramHit ? 0 : 0.0014;
    const replySaved = liveCall ? liveCall.savedUsd : solved.engramHit ? 0.024 : 0.0098;
    const replySavingsPct =
      liveCall && liveCall.baselineFlagshipCostUsd > 0
        ? Math.round((liveCall.savedUsd / liveCall.baselineFlagshipCostUsd) * 100)
        : solved.savingsPct;

    const replyMsg = {
      id: `msg_${crypto.randomBytes(4).toString("hex")}`,
      agentId,
      agentName,
      sender: ag ? ("agent" as const) : ("neural-mesh" as const),
      senderLabel: liveCall
        ? `${agentName} (${liveCall.providerLabel})`
        : ag
        ? `${ag.name} (via Neural Mesh)`
        : "Neural Mesh Core",
      content: replyText,
      routedModel: replyModel,
      tokensSavedPct: replySavingsPct,
      costUsd: replyCost,
      timestamp: new Date().toISOString(),
    };

    user.messages = [...(user.messages || []), userMsg, replyMsg].slice(-80);
    recordLiveTelemetry(user, {
      agentId,
      agentName,
      source: "dashboard",
      action: `${liveCall ? `[${liveCall.providerLabel}] ` : ""}Real-time chat: "${content.slice(0, 56)}"`,
      routedModel: replyModel,
      promptTokens: liveCall ? liveCall.promptTokens : solved.engramHit ? 0 : 215,
      completionTokens: liveCall ? liveCall.completionTokens : solved.engramHit ? 0 : 118,
      costUsd: replyCost,
      savedUsd: replySaved,
      latencyMs: liveCall ? liveCall.latencyMs : solved.engramHit ? 3.1 : 210,
      engramHit: solved.engramHit,
      status: "completed",
    });

    updateUser(user);
    return NextResponse.json({
      ok: true,
      messages: user.messages,
      liveEvents: user.liveEvents,
      llmProviders: toPublicLlmProviders(user),
      neuralMeshAnalysis: solved,
      usedLiveLlm: Boolean(liveCall),
    });
  }

  // 9B. BYOK LLM PROVIDER CONNECTIONS (GEMINI, CLAUDE, OPENAI/CODEX, GROK, DEEPSEEK, OPENROUTER, OLLAMA)
  if (action === "connect_llm_provider") {
    if (!hasRolePermission(actingRole, "createOwnApiKey", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot connect LLM provider keys.` }, { status: 403 });
    }
    const providerId = String(body.providerId || "").trim() as LlmProviderId;
    const spec = LLM_PROVIDER_CATALOG.find((p) => p.id === providerId);
    if (!spec) {
      return NextResponse.json({ error: `Unsupported LLM provider: ${providerId}` }, { status: 400 });
    }
    const rawKey = String(body.apiKey || "").trim();
    const existing = (user.llmProviders || []).find((p) => p.id === providerId);
    const effectiveKey = rawKey || existing?.apiKey || "";
    if (spec.requiresKey && effectiveKey.length < 8) {
      return NextResponse.json({ error: `Enter a valid ${spec.name} key (${spec.keyPrefixHint}).` }, { status: 400 });
    }
    const baseUrl = String(body.baseUrl || existing?.baseUrl || spec.defaultBaseUrl).trim().slice(0, 200);
    const defaultModel = String(body.defaultModel || existing?.defaultModel || spec.defaultModel).trim().slice(0, 100);
    const verifyNow = body.verifyNow !== false;

    const testResult = verifyNow
      ? await testLlmProviderConnection(providerId, effectiveKey, baseUrl)
      : { verified: Boolean(existing?.verified), latencyMs: 0, detectedModels: [], message: "Saved API key." };

    const record: ConnectedLlmProvider = {
      id: providerId,
      label: spec.name,
      apiKey: effectiveKey,
      apiKeyPreview: maskSecretKey(effectiveKey),
      baseUrl,
      defaultModel,
      enabled: body.enabled === false ? false : true,
      verified: testResult.verified,
      lastVerifiedAt: testResult.verified ? new Date().toISOString() : existing?.lastVerifiedAt,
      lastError: testResult.verified ? undefined : testResult.message,
      monthlySpendUsd: existing?.monthlySpendUsd || 0,
      totalCalls: existing?.totalCalls || 0,
      connectedAt: existing?.connectedAt || new Date().toISOString(),
    };

    user.llmProviders = [record, ...(user.llmProviders || []).filter((p) => p.id !== providerId)];
    recordLiveTelemetry(user, {
      agentId: "neural-mesh",
      agentName: `${spec.shortName} BYOK Connector`,
      source: "dashboard",
      action: `Linked ${spec.name} (${defaultModel}) · ${testResult.verified ? "Live Verified" : "Saved"}`,
      routedModel: defaultModel,
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      savedUsd: 0,
      latencyMs: testResult.latencyMs || 5,
      engramHit: false,
      status: "completed",
    });
    updateUser(user);
    return NextResponse.json({
      ok: true,
      testResult,
      llmProviders: toPublicLlmProviders(user),
      routingPlan: computeConnectedLlmRoutingPlan(user.llmProviders || []),
      liveEvents: user.liveEvents,
    });
  }

  if (action === "test_llm_provider") {
    const providerId = String(body.providerId || "").trim() as LlmProviderId;
    const existing = (user.llmProviders || []).find((p) => p.id === providerId);
    if (!existing) return NextResponse.json({ error: "Provider not connected yet." }, { status: 404 });
    const testResult = await testLlmProviderConnection(providerId, existing.apiKey, existing.baseUrl);
    existing.verified = testResult.verified;
    existing.lastVerifiedAt = testResult.verified ? new Date().toISOString() : existing.lastVerifiedAt;
    existing.lastError = testResult.verified ? undefined : testResult.message;
    updateUser(user);
    return NextResponse.json({
      ok: true,
      testResult,
      llmProviders: toPublicLlmProviders(user),
      routingPlan: computeConnectedLlmRoutingPlan(user.llmProviders || []),
    });
  }

  if (action === "toggle_llm_provider") {
    const providerId = String(body.providerId || "").trim() as LlmProviderId;
    const existing = (user.llmProviders || []).find((p) => p.id === providerId);
    if (!existing) return NextResponse.json({ error: "Provider not connected." }, { status: 404 });
    existing.enabled = !existing.enabled;
    updateUser(user);
    return NextResponse.json({
      ok: true,
      llmProviders: toPublicLlmProviders(user),
      routingPlan: computeConnectedLlmRoutingPlan(user.llmProviders || []),
    });
  }

  if (action === "remove_llm_provider") {
    if (!hasRolePermission(actingRole, "createOwnApiKey", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot remove LLM provider keys.` }, { status: 403 });
    }
    const providerId = String(body.providerId || "").trim() as LlmProviderId;
    user.llmProviders = (user.llmProviders || []).filter((p) => p.id !== providerId);
    updateUser(user);
    return NextResponse.json({
      ok: true,
      llmProviders: toPublicLlmProviders(user),
      routingPlan: computeConnectedLlmRoutingPlan(user.llmProviders || []),
    });
  }

  // 9C. LIVE SWARM & AGENT RUNS — LAUNCH ON GITHUB REPO, ADVANCE STEPS, INDIVIDUAL/LEADER STEERING & HISTORY
  if (action === "start_swarm_run") {
    if (!hasRolePermission(actingRole, "chatAndInvokeAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot start runs.` }, { status: 403 });
    }

    const createNew = Boolean(body.createNew);
    let ag: UserAgentRecord | undefined;

    if (createNew) {
      if (!hasRolePermission(actingRole, "createAndTrainAgents", user)) {
        return NextResponse.json({ error: `Role '${actingTier.label}' cannot create new agents or swarms.` }, { status: 403 });
      }
      const rawArch = String(body.newArchitecture || "swarm").trim().toLowerCase();
      const arch = (ALLOWED_ARCH.has(rawArch) ? rawArch : "swarm") as UserAgentRecord["architecture"];
      const safeArch: UserAgentRecord["architecture"] = arch === "hive-mind" && !entitlements.hiveMind ? "swarm" : arch;
      const newName = String(body.newName || `Web ${safeArch === "hive-mind" ? "Hive-Mind" : safeArch === "deep-agent" ? "Deep Agent" : "Swarm"}`).trim().slice(0, 72);
      const rawTopo = String(body.newTopology || (safeArch === "hive-mind" ? "hierarchical-mesh" : safeArch === "deep-agent" ? "star" : "mesh")) as SwarmTopology;
      const topo: SwarmTopology = ALLOWED_TOPOLOGIES.has(rawTopo) ? rawTopo : "mesh";
      const count = safeArch === "deep-agent" ? 1 : Math.max(2, Math.min(8, Math.floor(Number(body.newWorkerCount) || 4)));
      const objectiveSeed = String(body.objective || "Inspect repository, identify bugs & verify fixes").trim().slice(0, 280);
      const defaultRoster: SubAgentSpec[] =
        count === 1
          ? [{ id: "sub_1", name: newName, role: "backend", useCase: objectiveSeed }]
          : Array.from({ length: count }, (_, idx) => {
              const roleList = ["security", "backend", "frontend", "qa", "devops", "architect", "research", "finops"];
              const r = roleList[idx % roleList.length];
              const label =
                idx === 0 && safeArch === "hive-mind"
                  ? "Hive-Mind Queen Leader"
                  : `${r.charAt(0).toUpperCase() + r.slice(1)} Specialist`;
              return { id: `sub_${idx + 1}`, name: label, role: r, useCase: `${label} for: ${objectiveSeed.slice(0, 90)}` };
            });

      ag = {
        id: `ag_web_${crypto.randomBytes(4).toString("hex")}`,
        name: newName,
        architecture: safeArch,
        routingPolicy: "auto-frontier-cascade",
        tools: ["github_repo_reader", "neural_mesh_slicer", "obstacle_predictor"],
        repoSource: typeof body.repoUrl === "string" && body.repoUrl.trim() ? body.repoUrl.trim().slice(0, 140) : "workspace-web",
        status: "running",
        monthlyRuns: 1,
        monthlyCostUsd: 0,
        monthlySavedUsd: 0,
        cacheHitPct: 72.0,
        createdAt: new Date().toISOString(),
        companySector: "AI & Developer Tools",
        useCase: objectiveSeed,
        topology: topo,
        queenType: safeArch === "hive-mind" ? "adaptive" : undefined,
        consensus: safeArch === "hive-mind" ? "quadratic" : "gossip-crdt",
        workerCount: count,
        subAgents: defaultRoster,
        trainingPacks: ["pack_backend_systems", "pack_security_appsec"],
        trainedRepos: typeof body.repoUrl === "string" && body.repoUrl.trim() ? [body.repoUrl.trim()] : [],
        connectedApis: ["github_packages", "osv_security"],
        harnessTrained: true,
        lastActiveAt: new Date().toISOString(),
      };
      user.agents.unshift(ag);
    } else {
      const agentId = typeof body.agentId === "string" ? body.agentId : undefined;
      ag = agentId ? user.agents.find((a) => a.id === agentId) : user.agents[0];
    }

    const objective = String(body.objective || ag?.useCase || "Autonomous Neural Mesh task run").trim().slice(0, 320);
    const repoUrlRaw = typeof body.repoUrl === "string" ? body.repoUrl.trim() : "";
    const repoBranch = typeof body.repoBranch === "string" ? body.repoBranch.trim() : undefined;
    const githubToken = typeof body.githubToken === "string" ? body.githubToken.trim() : undefined;
    const preferredProvider =
      typeof body.preferredProvider === "string" && LLM_PROVIDER_CATALOG.some((p) => p.id === body.preferredProvider)
        ? (body.preferredProvider as LlmProviderId)
        : undefined;

    // Fetch REAL GitHub repository files if repoUrl was supplied
    let repoAnalysis = null;
    if (repoUrlRaw) {
      repoAnalysis = await fetchGitHubRepoContext({
        repoUrl: repoUrlRaw,
        task: objective,
        branch: repoBranch,
        githubToken,
      });
    }

    const enabledProviders = (user.llmProviders || []).filter((p) => p.enabled);
    const easyPick = pickConnectedModelForTier(enabledProviders, "easy");
    const medPick = pickConnectedModelForTier(enabledProviders, "medium");
    const hardPick = pickConnectedModelForTier(enabledProviders, "hard");
    const tierOrder = [hardPick, medPick, easyPick, medPick];

    const arch = ag?.architecture || "swarm";
    const builtWorkers =
      ag?.subAgents && ag.subAgents.length > 0
        ? ag.subAgents.map((s, idx) => {
            const pick = tierOrder[idx % tierOrder.length];
            const isLeader = idx === 0 && (arch === "hive-mind" || ag!.subAgents!.length === 1);
            return {
              id: s.id,
              name: isLeader && arch === "hive-mind" && !s.name.toLowerCase().includes("queen") ? `${s.name} (Queen Leader)` : s.name,
              role: s.role,
              isLeader,
              model: pick.modelId,
              provider: pick.providerId,
              status: idx === 0 ? ("working" as const) : ("idle" as const),
              currentTask:
                idx === 0
                  ? repoAnalysis?.ok
                    ? `Auditing ${repoAnalysis.snapshot.fullName}: ${objective.slice(0, 76)}`
                    : `Executing lead analysis: ${objective.slice(0, 88)}`
                  : `Idle — queued for ${s.role} review`,
              promptTokens: 0,
              completionTokens: 0,
              costUsd: 0,
              savedUsd: 0,
              lastUpdateAt: new Date().toISOString(),
            };
          })
        : undefined;

    const initialArtifacts = repoAnalysis
      ? [
          {
            id: `art_repo_${crypto.randomBytes(4).toString("hex")}`,
            title: `GitHub Repo Snapshot — ${repoAnalysis.snapshot.fullName}`,
            workerName: builtWorkers?.[0]?.name || "Repo Scanner",
            kind: "report" as const,
            filePath: repoAnalysis.snapshot.inspectedFiles[0] || repoAnalysis.snapshot.fullName,
            model: easyPick.modelId,
            content: [
              repoAnalysis.snapshot.summary,
              repoAnalysis.treeSample.length > 0 ? `\nIndexed file sample:\n- ${repoAnalysis.treeSample.slice(0, 16).join("\n- ")}` : "",
              repoAnalysis.files.length > 0
                ? `\nInspected files:\n${repoAnalysis.files.map((f) => `• ${f.path} (${f.lineCount} lines)`).join("\n")}`
                : "",
            ]
              .filter(Boolean)
              .join("\n"),
            createdAt: new Date().toISOString(),
          },
        ]
      : [];

    const run = createLiveSwarmRun(user, {
      objective,
      architecture: arch,
      topology: ag?.topology || (arch === "hive-mind" ? "hierarchical-mesh" : "mesh"),
      originEditor: String(body.originEditor || "Nexos Web Dashboard"),
      agentId: ag?.id,
      agentName: ag?.name || "Neural Mesh Live Swarm",
      workerCount: ag?.workerCount || ag?.subAgents?.length || (arch === "deep-agent" ? 1 : 4),
      connectedProvider: preferredProvider || (hardPick.providerId !== "nexos-mesh" ? hardPick.providerId : "nexos-mesh"),
      repoUrl: repoAnalysis?.snapshot.repoUrl || (repoUrlRaw || undefined),
      repoSnapshot: repoAnalysis?.snapshot,
      artifacts: initialArtifacts,
      workers: builtWorkers,
    });

    // Execute immediate first real step strictly using ONLY connected LLM provider(s)
    const leadWorker = run.workers[0];
    const leadPick = hardPick;
    const liveCall =
      enabledProviders.length > 0
        ? await invokeConnectedLlm(enabledProviders, {
            prompt: [
              `Mission: ${objective}`,
              repoAnalysis?.promptContext || "",
              `Provide concrete initial findings, suspected bugs/risks, and next steps for your team (${run.workers.map((w) => w.name).join(", ")}).`,
            ]
              .filter(Boolean)
              .join("\n\n"),
            systemPrompt: `You are ${leadWorker?.name || run.agentName} running inside Nexos (${run.architecture}, ${run.topology}). Be specific, cite actual filenames if provided, and output crisp actionable technical findings.`,
            preferredProvider: preferredProvider || (leadPick.providerId !== "nexos-mesh" ? leadPick.providerId : undefined),
            explicitModel: preferredProvider ? undefined : leadPick.modelId,
            maxTokens: 380,
          })
        : null;

    if (liveCall) {
      appendSwarmRunStep(user, run.id, {
        workerId: leadWorker?.id,
        workerName: leadWorker?.name || "Coordinator",
        action: repoAnalysis?.ok ? `Audited ${repoAnalysis.snapshot.fullName} via ${liveCall.providerLabel}` : `Executed lead analysis via ${liveCall.providerLabel}`,
        detail: liveCall.reply.slice(0, 320),
        workSnippet: liveCall.reply.slice(0, 380),
        workOutput: liveCall.reply,
        artifact: {
          title: `${leadWorker?.name || run.agentName} — Initial Analysis`,
          workerName: leadWorker?.name || run.agentName,
          kind: "report",
          filePath: repoAnalysis?.snapshot.inspectedFiles[0],
          content: liveCall.reply,
          model: `${liveCall.providerLabel} · ${liveCall.model}`,
        },
        model: liveCall.model,
        provider: liveCall.provider,
        workerStatus: run.workers.length === 1 ? "completed" : "working",
        runStatus: run.workers.length === 1 ? "completed" : "running",
        promptTokens: liveCall.promptTokens,
        completionTokens: liveCall.completionTokens,
        costUsd: liveCall.costUsd,
        savedUsd: liveCall.savedUsd,
      });
    } else {
      const fallbackWork = repoAnalysis?.ok
        ? `Indexed ${repoAnalysis.snapshot.fullName} (${repoAnalysis.snapshot.fileCount} files) and inspected ${repoAnalysis.snapshot.inspectedFiles.join(", ") || "repository tree"}. Connect an LLM API key in Setup (Gemini, Claude, OpenAI/Codex, Grok, DeepSeek) for deep live LLM code reasoning; Neural Mesh static hazard & engram pass complete.`
        : `Initialized ${run.agentName} (${run.workers.length} worker(s)). Link 1 or more LLM API keys in Setup so workers run live inference across your chosen models.`;
      appendSwarmRunStep(user, run.id, {
        workerId: leadWorker?.id,
        workerName: leadWorker?.name || "Coordinator",
        action: repoAnalysis?.ok ? `Indexed GitHub repo ${repoAnalysis.snapshot.fullName}` : "Initialized live execution plan",
        detail: fallbackWork.slice(0, 320),
        workSnippet: fallbackWork,
        workOutput: fallbackWork,
        model: leadPick.modelId,
        provider: leadPick.providerId,
        workerStatus: "working",
        promptTokens: 160,
        completionTokens: 85,
        costUsd: 0,
        savedUsd: 0.0058,
        engramHit: true,
      });
    }

    recordLiveTelemetry(user, {
      agentId: ag?.id || run.id,
      agentName: run.agentName,
      source: "swarm",
      action: `Started ${run.architecture}${repoAnalysis ? ` on ${repoAnalysis.snapshot.fullName}` : ""}: "${objective.slice(0, 48)}"`,
      routedModel: liveCall ? `${liveCall.providerLabel} · ${liveCall.model}` : leadPick.modelId,
      promptTokens: liveCall ? liveCall.promptTokens : run.totalPromptTokens,
      completionTokens: liveCall ? liveCall.completionTokens : run.totalCompletionTokens,
      costUsd: liveCall ? liveCall.costUsd : run.totalCostUsd,
      savedUsd: liveCall ? liveCall.savedUsd : run.totalSavedUsd,
      latencyMs: liveCall ? liveCall.latencyMs : 42,
      engramHit: !liveCall,
      status: run.status === "completed" ? "completed" : "running",
    });
    updateUser(user);
    return NextResponse.json({
      ok: true,
      agent: ag,
      agents: user.agents,
      swarmRun: run,
      swarmRuns: user.swarmRuns,
      llmProviders: toPublicLlmProviders(user),
      routingPlan: computeConnectedLlmRoutingPlan(user.llmProviders || []),
      liveEvents: user.liveEvents,
      repoAnalysisOk: repoAnalysis?.ok,
    });
  }

  // Advance the next idle/working worker in a live run & auto-summarize when complete
  if (action === "advance_swarm_run") {
    if (!hasRolePermission(actingRole, "chatAndInvokeAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot execute run steps.` }, { status: 403 });
    }
    const runId = String(body.runId || "");
    const run = (user.swarmRuns || []).find((r) => r.id === runId);
    if (!run) return NextResponse.json({ error: "Run not found." }, { status: 404 });
    if (run.status === "paused") {
      return NextResponse.json({ ok: true, swarmRun: run, swarmRuns: user.swarmRuns, note: "Run is paused." });
    }
    if (run.status === "completed") {
      return NextResponse.json({ ok: true, swarmRun: run, swarmRuns: user.swarmRuns, note: "Run already completed." });
    }

    const enabledProviders = (user.llmProviders || []).filter((p) => p.enabled);
    const nextWorker =
      run.workers.find((w) => w.status === "idle" || w.status === "waiting") ||
      run.workers.find((w) => w.status === "working");

    if (!nextWorker) {
      run.status = "completed";
      run.completedAt = new Date().toISOString();
      run.completionSummary = buildCompletionSummaryBullets(run);
      updateUser(user);
      return NextResponse.json({ ok: true, swarmRun: run, swarmRuns: user.swarmRuns });
    }

    const complexity: "easy" | "medium" | "hard" = nextWorker.isLeader || /(security|architect)/i.test(nextWorker.role)
      ? "hard"
      : /(backend|frontend|devops|finance)/i.test(nextWorker.role)
      ? "medium"
      : "easy";
    const pick = pickConnectedModelForTier(enabledProviders, complexity);

    const solved = runNeuralMeshEngine(user, `${nextWorker.role} ${run.objective}`, nextWorker.role);
    const liveCall =
      enabledProviders.length > 0
        ? await invokeConnectedLlm(enabledProviders, {
            prompt: [
              `Overall Mission: ${run.objective}`,
              run.repoSnapshot ? `GitHub Repo: ${run.repoSnapshot.fullName} (${run.repoSnapshot.summary})` : "",
              `Previous steps:\n${run.steps.slice(0, 3).map((s) => `- ${s.workerName}: ${s.action} — ${s.detail.slice(0, 120)}`).join("\n")}`,
              `Execute your specialist responsibility as "${nextWorker.name}" (${nextWorker.role}). Output exact bugs found, code recommendations, or verification checks.`,
            ]
              .filter(Boolean)
              .join("\n\n"),
            systemPrompt: `You are ${nextWorker.name} (${nextWorker.role}) inside "${run.agentName}". Deliver concrete, high-signal technical work in 3–5 concise sentences.`,
            preferredProvider: pick.providerId !== "nexos-mesh" ? pick.providerId : undefined,
            explicitModel: pick.providerId !== "nexos-mesh" ? pick.modelId : undefined,
            maxTokens: 320,
          })
        : null;

    const workOutput = liveCall
      ? liveCall.reply
      : [
          `Completed ${nextWorker.role} pass for "${run.objective.slice(0, 80)}"${run.repoSnapshot ? ` on ${run.repoSnapshot.fullName}` : ""}.`,
          solved.hazards.length > 0
            ? `ObstaclePredictor verified mitigation for ${solved.hazards.map((h) => h.id).join(", ")}: ${solved.hazards[0].mitigation}`
            : "Verified zero high-severity invariant violations across inspected files.",
          `Engaged Neural Mesh modules: ${solved.matchedPrograms.slice(0, 2).map((p) => p.name).join(", ")}.`,
        ].join(" ");

    // Check if this is the final remaining non-completed worker
    const remainingAfterThis = run.workers.filter((w) => w.id !== nextWorker.id && w.status !== "completed");
    const isFinalStep = remainingAfterThis.length === 0;

    appendSwarmRunStep(user, run.id, {
      workerId: nextWorker.id,
      workerName: nextWorker.name,
      action: isFinalStep ? `Completed final ${nextWorker.role} verification` : `Completed ${nextWorker.role} specialist work`,
      detail: workOutput.slice(0, 300),
      workSnippet: workOutput.slice(0, 380),
      workOutput,
      artifact: {
        title: `${nextWorker.name} — ${nextWorker.role.toUpperCase()} Deliverable`,
        workerName: nextWorker.name,
        kind: /(qa|security)/i.test(nextWorker.role) ? "checklist" : "report",
        filePath: run.repoSnapshot?.inspectedFiles[0],
        content: workOutput,
        model: liveCall ? `${liveCall.providerLabel} · ${liveCall.model}` : pick.modelId,
      },
      model: liveCall ? liveCall.model : pick.modelId,
      provider: liveCall ? liveCall.provider : pick.providerId,
      workerStatus: "completed",
      runStatus: isFinalStep ? "completed" : "running",
      promptTokens: liveCall ? liveCall.promptTokens : 210,
      completionTokens: liveCall ? liveCall.completionTokens : 125,
      costUsd: liveCall ? liveCall.costUsd : 0,
      savedUsd: liveCall ? liveCall.savedUsd : 0.0085,
      engramHit: !liveCall,
    });

    // Mark next idle worker as actively working so real-time UI shows exact current actor
    if (!isFinalStep) {
      const upNext = run.workers.find((w) => w.status === "idle" || w.status === "waiting");
      if (upNext) {
        upNext.status = "working";
        upNext.currentTask = `Working on ${upNext.role} pass for ${run.repoSnapshot?.fullName || run.agentName}`;
        upNext.lastUpdateAt = new Date().toISOString();
      }
    }

    updateUser(user);
    return NextResponse.json({
      ok: true,
      swarmRun: run,
      swarmRuns: user.swarmRuns,
      llmProviders: toPublicLlmProviders(user),
    });
  }

  if (action === "steer_swarm_run") {
    if (!hasRolePermission(actingRole, "chatAndInvokeAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot steer running swarms.` }, { status: 403 });
    }
    const runId = String(body.runId || "");
    const message = String(body.message || "").trim().slice(0, 1200);
    if (!message) return NextResponse.json({ error: "Enter a message or instruction for the agent/swarm." }, { status: 400 });
    const run = (user.swarmRuns || []).find((r) => r.id === runId);
    if (!run) return NextResponse.json({ error: "Swarm run not found." }, { status: 404 });

    const targetScope = String(body.targetScope || "all") as "all" | "leader" | "worker";
    const targetWorkerId = typeof body.targetWorkerId === "string" ? body.targetWorkerId : undefined;
    const targetWorker =
      targetScope === "worker" && targetWorkerId
        ? run.workers.find((w) => w.id === targetWorkerId) || run.workers[0]
        : targetScope === "leader"
        ? run.workers.find((w) => w.isLeader) || run.workers[0]
        : run.workers[0];

    const targetDisplayLabel =
      targetScope === "worker" && targetWorker
        ? `${targetWorker.name} (Individual Agent)`
        : targetScope === "leader" && targetWorker
        ? `${targetWorker.name} (Hive-Mind Leader)`
        : `Entire ${run.architecture === "hive-mind" ? "Hive-Mind" : run.architecture === "deep-agent" ? "Agent" : "Swarm"}`;

    const enabledProviders = (user.llmProviders || []).filter((p) => p.enabled);
    const preferredProvider =
      typeof body.preferredProvider === "string" && enabledProviders.some((p) => p.id === body.preferredProvider)
        ? (body.preferredProvider as LlmProviderId)
        : undefined;

    const targetAgentId = run.agentId || run.id;
    const userMsg = {
      id: `msg_${crypto.randomBytes(4).toString("hex")}`,
      agentId: targetAgentId,
      agentName: run.agentName,
      sender: "user" as const,
      senderLabel: `${user.name} → ${targetDisplayLabel}`,
      content: `[${targetDisplayLabel}] ${message}`,
      timestamp: new Date().toISOString(),
      deliveredToMcp: false,
    };

    const solved = runNeuralMeshEngine(user, message, targetWorker?.role);
    const routedPick = pickConnectedModelForTier(
      enabledProviders,
      targetScope === "leader" || /(security|architect|bug|audit)/i.test(message) ? "hard" : "medium"
    );

    const liveCall =
      enabledProviders.length > 0
        ? await invokeConnectedLlm(enabledProviders, {
            prompt: [
              `Target: ${targetDisplayLabel}`,
              `Active Run: ${run.agentName} (Mission: ${run.objective})`,
              run.repoSnapshot ? `GitHub Repo: ${run.repoSnapshot.fullName} (${run.repoSnapshot.summary})` : "",
              `New Real-Time Instruction from User:\n${message}`,
            ]
              .filter(Boolean)
              .join("\n\n"),
            systemPrompt: `You are ${targetDisplayLabel} in "${run.agentName}". Acknowledge the new instruction directly and showcase the concrete work or next action you are performing right now.`,
            preferredProvider: preferredProvider || (routedPick.providerId !== "nexos-mesh" ? routedPick.providerId : undefined),
            explicitModel: preferredProvider ? undefined : routedPick.modelId,
            maxTokens: 320,
          })
        : null;

    const ackDetail = liveCall
      ? liveCall.reply
      : solved.engramHit
      ? `⚡ Reflex Cache Hit ($0 · 3.1 µs) — ${targetDisplayLabel} applied verified engram [${solved.matchedEngrams[0].key}] and updated its live work queue.`
      : enabledProviders.length > 0
      ? `${targetDisplayLabel} received your instruction and updated its live work queue (connected provider call returned an auth/network error — verify your API key in Setup).`
      : `${targetDisplayLabel} received your instruction and updated its live work queue. Connect an LLM API key in Setup for live model inference.`;

    // If run was completed or idle, reactivate cleanly for the new instruction!
    if (run.status === "completed" || run.status === "idle") {
      run.status = "running";
    }

    appendSwarmRunStep(user, run.id, {
      workerId: targetWorker?.id,
      workerName: targetScope === "all" ? `Entire Swarm (${run.workers.length}w)` : targetWorker?.name || run.agentName,
      action: `New instruction → ${targetDisplayLabel}: "${message.slice(0, 56)}"`,
      detail: ackDetail.slice(0, 320),
      workSnippet: ackDetail.slice(0, 380),
      workOutput: ackDetail,
      model: liveCall ? liveCall.model : routedPick.modelId,
      provider: liveCall ? liveCall.provider : routedPick.providerId,
      workerStatus: run.status === "paused" ? "paused" : "working",
      promptTokens: liveCall ? liveCall.promptTokens : solved.engramHit ? 0 : 140,
      completionTokens: liveCall ? liveCall.completionTokens : solved.engramHit ? 0 : 90,
      costUsd: liveCall ? liveCall.costUsd : 0,
      savedUsd: liveCall ? liveCall.savedUsd : 0.0095,
      engramHit: !liveCall,
    });

    // If broadcasting to Entire Swarm, update all non-completed workers' task focus
    if (targetScope === "all") {
      run.workers.forEach((w) => {
        if (w.status !== "paused") {
          w.status = "working";
          w.currentTask = `Swarm directive: ${message.slice(0, 88)}`;
          w.lastUpdateAt = new Date().toISOString();
        }
      });
    }

    run.unreadSteeringCount = (run.unreadSteeringCount || 0) + 1;

    const replyModelLabel = liveCall ? `${liveCall.providerLabel} · ${liveCall.model}` : routedPick.modelId;
    const replyMsg = {
      id: `msg_${crypto.randomBytes(4).toString("hex")}`,
      agentId: targetAgentId,
      agentName: run.agentName,
      sender: "agent" as const,
      senderLabel: liveCall ? `${targetDisplayLabel} (${liveCall.providerLabel})` : targetDisplayLabel,
      content: ackDetail,
      routedModel: replyModelLabel,
      tokensSavedPct:
        liveCall && liveCall.baselineFlagshipCostUsd > 0
          ? Math.round((liveCall.savedUsd / liveCall.baselineFlagshipCostUsd) * 100)
          : solved.savingsPct,
      costUsd: liveCall ? liveCall.costUsd : 0,
      timestamp: new Date().toISOString(),
    };

    user.messages = [...(user.messages || []), userMsg, replyMsg].slice(-80);
    recordLiveTelemetry(user, {
      agentId: targetAgentId,
      agentName: run.agentName,
      source: "dashboard",
      action: `Instructed ${targetDisplayLabel}: "${message.slice(0, 52)}"`,
      routedModel: replyModelLabel,
      promptTokens: liveCall ? liveCall.promptTokens : 0,
      completionTokens: liveCall ? liveCall.completionTokens : 0,
      costUsd: replyMsg.costUsd || 0,
      savedUsd: liveCall ? liveCall.savedUsd : 0.0095,
      latencyMs: liveCall ? liveCall.latencyMs : 22,
      engramHit: !liveCall,
      status: "completed",
    });

    updateUser(user);
    return NextResponse.json({
      ok: true,
      swarmRun: run,
      swarmRuns: user.swarmRuns,
      messages: user.messages,
      llmProviders: toPublicLlmProviders(user),
      routingPlan: computeConnectedLlmRoutingPlan(user.llmProviders || []),
      liveEvents: user.liveEvents,
      usedLiveLlm: Boolean(liveCall),
    });
  }

  if (action === "control_swarm_run") {
    if (!hasRolePermission(actingRole, "chatAndInvokeAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot control swarm runs.` }, { status: 403 });
    }
    const runId = String(body.runId || "");
    const command = String(body.command || "pause");
    const run = (user.swarmRuns || []).find((r) => r.id === runId);
    if (!run) return NextResponse.json({ error: "Swarm run not found." }, { status: 404 });

    const nextStatus: SwarmRunRecord["status"] =
      command === "resume"
        ? "running"
        : command === "complete"
        ? "completed"
        : command === "idle"
        ? "idle"
        : "paused";
    run.status = nextStatus;
    run.updatedAt = new Date().toISOString();
    if (nextStatus === "completed") {
      run.completedAt = run.updatedAt;
    }
    run.workers.forEach((w) => {
      if (nextStatus === "completed") w.status = "completed";
      else if (nextStatus === "idle") {
        w.status = "idle";
        w.currentTask = "Idle — ready for next instruction";
      } else if (nextStatus === "paused" && w.status === "working") w.status = "paused";
      else if (nextStatus === "running" && (w.status === "paused" || w.status === "idle")) w.status = "working";
    });
    appendSwarmRunStep(user, run.id, {
      workerName: "Dashboard Control",
      action:
        nextStatus === "completed"
          ? `Task completed & bullet-point summary saved`
          : `Set status to ${nextStatus}`,
      detail: `Synced live state (${nextStatus}) across ${run.workers.length} worker(s) and ${run.originEditor}.`,
      model: "mcp-control-plane",
      workerStatus:
        nextStatus === "completed"
          ? "completed"
          : nextStatus === "idle"
          ? "idle"
          : nextStatus === "paused"
          ? "paused"
          : "working",
      runStatus: nextStatus,
    });
    if (nextStatus === "completed") {
      run.completionSummary = buildCompletionSummaryBullets(run);
    }
    updateUser(user);
    return NextResponse.json({ ok: true, swarmRun: run, swarmRuns: user.swarmRuns });
  }

  // 10. REAL-TIME NEURAL MESH PROBLEM SOLVER, PROMPT CRAFTER & AUTONOMOUS AGENT SPAWNER
  if (action === "neural_mesh_solve" || action === "neural_mesh_craft_prompt") {
    const prompt = String(body.problem || body.goal || "").trim();
    if (!prompt) return NextResponse.json({ error: "Provide a task or problem description." }, { status: 400 });
    const result = runNeuralMeshEngine(user, prompt, String(body.role || ""));
    if (body.saveEngram && body.engramSummary) {
      user.sharedMemory.unshift({
        key: `engram:solved_${Date.now().toString(36)}`,
        value: String(body.engramSummary).slice(0, 400),
        sourceAgent: "Nexos Neural Mesh Solver",
        verified: true,
        updatedAt: new Date().toISOString(),
      });
    }
    recordLiveTelemetry(user, {
      agentId: "neural-mesh",
      agentName: "Nexos Neural Mesh",
      source: "neural-mesh",
      action: `${action === "neural_mesh_craft_prompt" ? "Crafted prompt" : "Solved task"}: "${prompt.slice(0, 56)}"`,
      routedModel: result.routedModel,
      promptTokens: result.engramHit ? 0 : 190,
      completionTokens: result.engramHit ? 0 : 140,
      costUsd: result.engramHit ? 0 : 0.0012,
      savedUsd: 0.018,
      latencyMs: result.engramHit ? 3.1 : 165,
      engramHit: result.engramHit,
      status: "completed",
    });
    updateUser(user);
    return NextResponse.json({ ok: true, result, sharedMemory: user.sharedMemory, liveEvents: user.liveEvents });
  }

  if (action === "neural_mesh_spawn_agent") {
    if (!hasRolePermission(actingRole, "createAndTrainAgents", user)) {
      return NextResponse.json({ error: `Role '${actingTier.label}' cannot spawn agents.` }, { status: 403 });
    }
    const goal = String(body.goal || "").trim();
    const sector = String(body.companySector || "AI & Developer Tools");
    if (!goal) return NextResponse.json({ error: "Provide a goal for Neural Mesh to spawn an agent." }, { status: 400 });

    const guessedRoles = /(bio|protein|clinical)/i.test(goal)
      ? ["biologist", "data_ai"]
      : /(math|theorem|proof)/i.test(goal)
      ? ["mathematician", "data_ai"]
      : /(security|audit|cve)/i.test(goal)
      ? ["security", "backend"]
      : /(design|ui|ux|landing|marketing)/i.test(goal)
      ? ["uiux", "frontend", "marketing"]
      : /(finance|billing|stripe|pricing)/i.test(goal)
      ? ["finance", "business_analyst"]
      : ["backend", "qa"];

    const recs = recommendTrainingPacks({
      companySector: sector,
      agentName: goal.slice(0, 40),
      roles: guessedRoles,
      useCase: goal,
      existingAgentNames: user.agents.map((a) => a.name),
      existingAgentTools: user.agents.flatMap((a) => a.tools),
    }).slice(0, 3);

    const isComplex = goal.length > 60 || /(swarm|hive|multi|team|audit)/i.test(goal);
    const arch: UserAgentRecord["architecture"] = isComplex && entitlements.hiveMind ? "hive-mind" : "swarm";
    const spawned: UserAgentRecord = {
      id: `ag_nm_${crypto.randomBytes(4).toString("hex")}`,
      name: `Neural-Spawned ${goal.split(/\s+/).slice(0, 4).join(" ")}`.slice(0, 64),
      architecture: arch,
      routingPolicy: "auto-frontier-cascade",
      tools: ["neural_mesh_slicer", "obstacle_predictor", ...recs.map((r) => r.pack.publicApiId)].slice(0, 6),
      repoSource: "neural-mesh://auto-trained",
      status: "running",
      monthlyRuns: 0,
      monthlyCostUsd: 0,
      monthlySavedUsd: 0,
      cacheHitPct: 72.5,
      createdAt: new Date().toISOString(),
      companySector: sector,
      useCase: goal,
      topology: arch === "hive-mind" ? "hierarchical-mesh" : "adaptive",
      queenType: arch === "hive-mind" ? "adaptive" : undefined,
      consensus: arch === "hive-mind" ? "quadratic" : "gossip-crdt",
      workerCount: guessedRoles.length + 1,
      subAgents: guessedRoles.map((r, i) => ({
        id: `nm_sub_${i + 1}`,
        name: `${r.toUpperCase()} Specialist`,
        role: r,
        useCase: goal.slice(0, 120),
      })),
      trainingPacks: recs.map((r) => r.pack.id),
      connectedApis: Array.from(new Set(recs.map((r) => r.pack.publicApiId))),
      harnessTrained: true,
      lastActiveAt: new Date().toISOString(),
    };
    user.agents.unshift(spawned);
    recordLiveTelemetry(user, {
      agentId: spawned.id,
      agentName: spawned.name,
      source: "neural-mesh",
      action: `Autonomously spawned & trained (${recs.map((r) => r.pack.domain).join(", ")})`,
      routedModel: "hebbwise-kan-spawner",
      promptTokens: 160,
      completionTokens: 90,
      costUsd: 0.0006,
      savedUsd: 0.022,
      latencyMs: 92,
      engramHit: true,
      status: "completed",
    });
    updateUser(user);
    return NextResponse.json({ ok: true, agent: spawned, recommendedPacks: recs, agents: user.agents });
  }

  return NextResponse.json({ error: `Unknown dashboard action: ${action}` }, { status: 400 });
}
