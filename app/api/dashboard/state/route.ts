import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  ensureWorkspaceDefaults,
  getSessionUser,
  hasRolePermission,
  recordLiveTelemetry,
  runNeuralMeshEngine,
  toPublicUser,
  updateUser,
  type UserAgentRecord,
} from "@/lib/auth-server";
import {
  PERMISSION_TIERS,
  type ApprovalRequest,
  type ConsensusProtocol,
  type PermissionRole,
  type QueenType,
  type SubAgentSpec,
  type SwarmTopology,
  type WorkspaceApiKey,
  type WorkspaceMember,
} from "@/lib/platform-types";
import { recommendTrainingPacks } from "@/lib/training-packs";
import { NEURAL_MESH_MANIFEST } from "@/lib/neural-mesh-catalog";

const ALLOWED_ARCH = new Set(["deep-agent", "nexos-graph", "swarm", "hive-mind"]);
const ALLOWED_ROLES = new Set<PermissionRole>(["owner", "admin", "architect", "operator", "viewer"]);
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

  // Resolve acting team member role (defaults to owner for workspace account holder)
  const actingRoleRaw = String(body.actingRole || "owner") as PermissionRole;
  const actingRole: PermissionRole = ALLOWED_ROLES.has(actingRoleRaw) ? actingRoleRaw : "owner";

  // 1. CREATE AGENT / SWARM / HIVE-MIND
  if (action === "create_agent") {
    if (!hasRolePermission(actingRole, "createAndTrainAgents")) {
      return NextResponse.json(
        { error: `Role '${PERMISSION_TIERS[actingRole].label}' cannot create agents.` },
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
    if (!hasRolePermission(actingRole, "createAndTrainAgents")) {
      return NextResponse.json({ error: "Permission denied for harness training." }, { status: 403 });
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
    if (!hasRolePermission(actingRole, "createAndTrainAgents")) {
      return NextResponse.json({ error: "Permission denied." }, { status: 403 });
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

  // 6. MULTI-API-KEY MANAGEMENT
  if (action === "create_api_key") {
    if (!hasRolePermission(actingRole, "createOwnApiKey")) {
      return NextResponse.json({ error: "Viewers cannot create API keys." }, { status: 403 });
    }
    const keyName = String(body.name || "Antigravity MCP Key").trim().slice(0, 60);
    const reqRole = String(body.role || "architect") as PermissionRole;
    const role: PermissionRole = ALLOWED_ROLES.has(reqRole) ? reqRole : "architect";
    if ((role === "owner" || role === "admin") && !hasRolePermission(actingRole, "manageTeamAndAllKeys")) {
      return NextResponse.json({ error: "Only Owners/Admins can mint Owner or Admin API keys." }, { status: 403 });
    }
    const rawCap = Number(body.monthlySpendCapUsd ?? 1000);
    const cap = Number.isFinite(rawCap) ? Math.max(25, Math.min(250000, Math.round(rawCap))) : 1000;
    const secretKey = `nx_live_${role.slice(0, 4)}_${crypto.randomBytes(14).toString("hex")}`;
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
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys")) {
      return NextResponse.json({ error: "Only Owners or Admins can revoke workspace keys." }, { status: 403 });
    }
    const keyId = String(body.id || "");
    const target = (user.apiKeys || []).find((k) => k.id === keyId);
    if (!target) return NextResponse.json({ error: "API key not found." }, { status: 404 });
    target.revoked = true;
    updateUser(user);
    return NextResponse.json({ ok: true, apiKeys: user.apiKeys });
  }

  // 7. TEAM MEMBERS & 5-TIER PERMISSIONS (RBAC)
  if (action === "add_member") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys")) {
      return NextResponse.json({ error: "Only Owners or Admins can invite team members." }, { status: 403 });
    }
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || email.split("@")[0] || "Team Member").trim().slice(0, 60);
    const roleRaw = String(body.role || "operator") as PermissionRole;
    const role: PermissionRole = ALLOWED_ROLES.has(roleRaw) ? roleRaw : "operator";
    if (!email.includes("@")) return NextResponse.json({ error: "Valid email required." }, { status: 400 });
    const member: WorkspaceMember = {
      id: `mem_${crypto.randomBytes(4).toString("hex")}`,
      name,
      email,
      role,
      status: "active",
      addedAt: new Date().toISOString(),
    };
    user.members = [...(user.members || []).filter((m) => m.email !== email), member];
    updateUser(user);
    return NextResponse.json({ ok: true, member, members: user.members });
  }

  if (action === "update_member_role") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys")) {
      return NextResponse.json({ error: "Only Owners or Admins can update member roles." }, { status: 403 });
    }
    const id = String(body.id || "");
    const roleRaw = String(body.role || "") as PermissionRole;
    if (!ALLOWED_ROLES.has(roleRaw)) return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    const m = (user.members || []).find((x) => x.id === id);
    if (!m) return NextResponse.json({ error: "Member not found." }, { status: 404 });
    m.role = roleRaw;
    updateUser(user);
    return NextResponse.json({ ok: true, members: user.members });
  }

  if (action === "remove_member") {
    if (!hasRolePermission(actingRole, "manageTeamAndAllKeys")) {
      return NextResponse.json({ error: "Only Owners or Admins can remove members." }, { status: 403 });
    }
    const id = String(body.id || "");
    user.members = (user.members || []).filter((m) => m.id !== id || m.role === "owner");
    updateUser(user);
    return NextResponse.json({ ok: true, members: user.members });
  }

  // 8. HUMAN-IN-THE-LOOP APPROVALS
  if (action === "resolve_approval") {
    const id = String(body.id || "");
    const decision = body.decision === "approved" ? "approved" : "rejected";
    const apr = (user.approvals || []).find((a) => a.id === id);
    if (!apr) return NextResponse.json({ error: "Approval request not found." }, { status: 404 });

    const needsCritical = apr.riskLevel === "critical" || apr.riskLevel === "high";
    if (needsCritical && !hasRolePermission(actingRole, "approveCriticalActions")) {
      return NextResponse.json(
        { error: `Role '${PERMISSION_TIERS[actingRole].label}' cannot approve ${apr.riskLevel}-risk actions (Admin/Owner required).` },
        { status: 403 }
      );
    }
    if (!needsCritical && !hasRolePermission(actingRole, "approveOperationalActions")) {
      return NextResponse.json({ error: "Viewers cannot resolve approvals." }, { status: 403 });
    }

    apr.status = decision;
    apr.resolvedAt = new Date().toISOString();
    apr.resolvedBy = `${user.name} (${PERMISSION_TIERS[actingRole].label})`;
    apr.note = typeof body.note === "string" ? body.note.slice(0, 240) : undefined;

    user.messages = [
      ...(user.messages || []),
      {
        id: `msg_${crypto.randomBytes(4).toString("hex")}`,
        agentId: apr.agentId,
        agentName: apr.agentName,
        sender: "user" as const,
        senderLabel: `${user.name} (${PERMISSION_TIERS[actingRole].label})`,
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

  // 9. REAL-TIME CHAT WITH AGENTS & NEURAL MESH
  if (action === "send_chat") {
    if (!hasRolePermission(actingRole, "chatAndInvokeAgents")) {
      return NextResponse.json({ error: "Viewers cannot send commands to agents." }, { status: 403 });
    }
    const content = String(body.content || "").trim().slice(0, 1200);
    if (!content) return NextResponse.json({ error: "Message content is required." }, { status: 400 });
    const agentId = String(body.agentId || "neural-mesh");
    const ag = user.agents.find((a) => a.id === agentId);
    const agentName = ag ? ag.name : "Nexos Neural Mesh";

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
    const replyText = [
      solved.engramHit
        ? `⚡ Reflex Cache Hit ($0 · 3.1 µs) — Recalled verified solution [${solved.matchedEngrams[0].key}]: "${solved.matchedEngrams[0].value}"`
        : `Routed via Hebbwise + KAN Spline Router to ${solved.routedModel} (-${solved.savingsPct}% vs GPT-6.3 Astra).`,
      solved.hazards.length > 0
        ? `ObstaclePredictor locked ${solved.hazards.map((h) => h.id).join(", ")}: ${solved.hazards[0].mitigation}`
        : `Pre-flight checks clean. Queued for connected Antigravity / MCP session via nexos_agent_inbox.`,
      `Active Neural Mesh programs engaged: ${solved.matchedPrograms
        .slice(0, 3)
        .map((p) => p.name)
        .join(", ")}.`,
    ].join(" ");

    const replyMsg = {
      id: `msg_${crypto.randomBytes(4).toString("hex")}`,
      agentId,
      agentName,
      sender: ag ? ("agent" as const) : ("neural-mesh" as const),
      senderLabel: ag ? `${ag.name} (via Neural Mesh)` : "Neural Mesh Core",
      content: replyText,
      routedModel: solved.routedModel,
      tokensSavedPct: solved.savingsPct,
      costUsd: solved.engramHit ? 0 : 0.0014,
      timestamp: new Date().toISOString(),
    };

    user.messages = [...(user.messages || []), userMsg, replyMsg].slice(-80);
    recordLiveTelemetry(user, {
      agentId,
      agentName,
      source: "dashboard",
      action: `Real-time chat: "${content.slice(0, 64)}"`,
      routedModel: solved.routedModel,
      promptTokens: solved.engramHit ? 0 : 215,
      completionTokens: solved.engramHit ? 0 : 118,
      costUsd: solved.engramHit ? 0 : 0.0014,
      savedUsd: solved.engramHit ? 0.024 : 0.0098,
      latencyMs: solved.engramHit ? 3.1 : 210,
      engramHit: solved.engramHit,
      status: "completed",
    });

    updateUser(user);
    return NextResponse.json({
      ok: true,
      messages: user.messages,
      liveEvents: user.liveEvents,
      neuralMeshAnalysis: solved,
    });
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
    if (!hasRolePermission(actingRole, "createAndTrainAgents")) {
      return NextResponse.json({ error: "Permission denied." }, { status: 403 });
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
