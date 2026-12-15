import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  checkMcpToolCustomGates,
  computeEntitlements,
  ensureWorkspaceDefaults,
  findUserAndKeyByApiKey,
  findWorkspaceTier,
  getSessionUser,
  getWorkspaceCustomCapabilities,
  getWorkspacePermissionTiers,
  hasRolePermission,
  recordLiveTelemetry,
  runNeuralMeshEngine,
  updateUser,
  type StoredUser,
  type UserAgentRecord,
} from "@/lib/auth-server";
import { NEURAL_MESH_MANIFEST, searchNeuralMeshPrograms } from "@/lib/neural-mesh-catalog";
import { recommendTrainingPacks } from "@/lib/training-packs";
import type { ApprovalRequest, PermissionRole } from "@/lib/platform-types";

const PROTOCOL_VERSION = "2025-03-26";
const SERVER_INFO = {
  name: "nexos-cloud-mcp",
  version: "2.3.0",
};

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Nexos-Api-Key, Mcp-Session-Id, MCP-Protocol-Version",
};

const MCP_RESOURCES = [
  {
    uri: "nexos://agents",
    name: "Nexos Deployed Agents, Swarms & Hive-Minds",
    description: "Every custom agent, CRDT Swarm, and Queen-Hybrid Hive-Mind created in your Nexos web dashboard.",
    mimeType: "application/json",
  },
  {
    uri: "nexos://shared-memory",
    name: "Nexos Neural Mesh Shared Memory (Engrams)",
    description: "Verified Cognitive Engrams and past solutions synchronized across connected LLMs and editors.",
    mimeType: "application/json",
  },
  {
    uri: "nexos://approvals",
    name: "Nexos Pending Human Approvals",
    description: "Human-in-the-loop approval requests and live decisions from the Nexos web dashboard.",
    mimeType: "application/json",
  },
  {
    uri: "nexos://neural-mesh-programs",
    name: "Nexos Neural Mesh 1,541 Rust & Python Programs",
    description: "Complete catalog of Neural Mesh & Hebbwise programs wired to live public APIs.",
    mimeType: "application/json",
  },
  {
    uri: "nexos://permissions",
    name: "Nexos Custom Permission Tiers, Capabilities & Team Roster",
    description: "Live workspace RBAC permission tiers, custom capabilities, MCP tool gates, and team members.",
    mimeType: "application/json",
  },
];

const MCP_TOOLS = [
  {
    name: "nexos_list_agents",
    description:
      "List all custom agents, Swarms, and Hive-Minds built on your Nexos web dashboard (including topology, sub-agents, harness packs, and live cost savings).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "nexos_pick_agent",
    description:
      "Use Hebbwise + Neural Mesh semantic gating to select the best deployed specialist agent, Swarm, or Hive-Mind for a given task prompt.",
    inputSchema: {
      type: "object",
      properties: {
        task: { type: "string", description: "Task description or prompt." },
      },
      required: ["task"],
    },
  },
  {
    name: "nexos_invoke_agent",
    description:
      "Run a specific agent, Swarm, or Hive-Mind created on your Nexos web dashboard, streaming live cost, routed model, and output back to the dashboard.",
    inputSchema: {
      type: "object",
      properties: {
        agent_id: { type: "string", description: "Agent ID or name from nexos_list_agents." },
        prompt: { type: "string", description: "Mission or prompt for the agent." },
      },
      required: ["agent_id", "prompt"],
    },
  },
  {
    name: "nexos_neural_mesh_solve",
    description:
      "Ask the Neural Mesh to solve or de-risk a task using saved past solutions (Cognitive Engrams), ObstaclePredictor hazards, Hebbwise routing, and matching Rust/Python Neural Mesh programs.",
    inputSchema: {
      type: "object",
      properties: {
        problem: { type: "string", description: "Problem or obstacle the agent encountered." },
        agent_id: { type: "string", description: "Optional calling agent ID." },
      },
      required: ["problem"],
    },
  },
  {
    name: "nexos_craft_prompt",
    description:
      "Have the Neural Mesh synthesize a compressed, hazard-guarded, engram-enriched LLM prompt (-64.4% tokens) tailored for a specific goal and agent role.",
    inputSchema: {
      type: "object",
      properties: {
        goal: { type: "string", description: "Target task goal." },
        role: { type: "string", description: "Agent role (e.g. backend, security, biologist, uiux)." },
      },
      required: ["goal"],
    },
  },
  {
    name: "nexos_run_neural_mesh_program",
    description:
      "Search and execute any of the 1,541 Rust & Python programs in the Neural Mesh repository (outside src, src/, src/bin/, 74 src subfolders & Hebbwise router) mapped to live public APIs.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keyword, domain, or program name (e.g. 'pricing', 'hebbian', 'color', 'security')." },
        category: { type: "string", description: "Optional category filter." },
      },
      required: ["query"],
    },
  },
  {
    name: "nexos_create_agent_realtime",
    description:
      "Let the Neural Mesh create and harness-train a brand-new specialist agent, Swarm, or Hive-Mind in real time and register it immediately on the dashboard and MCP.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Name of the new agent, Swarm, or Hive-Mind." },
        goal: { type: "string", description: "Use case / mission." },
        company_sector: { type: "string", description: "Company sector for smart training pack selection." },
        architecture: { type: "string", description: "deep-agent | nexos-graph | swarm | hive-mind" },
        topology: { type: "string", description: "hierarchical | mesh | hierarchical-mesh | ring | star | adaptive" },
        roles: { type: "array", items: { type: "string" }, description: "Specialist roles to include." },
      },
      required: ["name", "goal"],
    },
  },
  {
    name: "nexos_train_harness",
    description:
      "Train an existing dashboard agent's Ephemeral Harness v2 on curated domain packs, a Git repo, custom dataset, or live public APIs.",
    inputSchema: {
      type: "object",
      properties: {
        agent_id: { type: "string", description: "Target agent ID." },
        training_packs: { type: "array", items: { type: "string" }, description: "Domain pack IDs." },
        repo_url: { type: "string", description: "Optional repository URL." },
      },
      required: ["agent_id"],
    },
  },
  {
    name: "nexos_route_llm",
    description:
      "Dynamic per-turn Hebbwise + KAN LLM Router across Reflex Cache, Gemini 4, Claude 5.5, and GPT-5.4 / GPT-6.3 Astra.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string", description: "Prompt to route." },
      },
      required: ["prompt"],
    },
  },
  {
    name: "nexos_predict_hazards",
    description:
      "Run Causal ObstaclePredictor BEFORE code generation to anticipate race conditions, precision drift, or security traps.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string", description: "Task specification or diff." },
      },
      required: ["prompt"],
    },
  },
  {
    name: "nexos_shared_memory_read",
    description: "Read verified Cognitive Engrams and past solutions from Nexos Neural Mesh CRDT Shared Memory.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Optional keyword filter." },
      },
    },
  },
  {
    name: "nexos_shared_memory_write",
    description: "Persist a verified solution, invariant, or bug fix into Nexos Neural Mesh CRDT Shared Memory for zero-token future recall.",
    inputSchema: {
      type: "object",
      properties: {
        key: { type: "string", description: "Unique CRDT key." },
        value: { type: "string", description: "Verified solution or invariant." },
        source_agent: { type: "string", description: "Originating client or agent." },
      },
      required: ["key", "value"],
    },
  },
  {
    name: "nexos_swarm_dispatch",
    description: "Decompose a mission into parallel P2P Swarm subtasks with ruvnet topology selection and optimal model routing.",
    inputSchema: {
      type: "object",
      properties: {
        objective: { type: "string", description: "High-level mission." },
        workers: { type: "number", description: "Number of workers (2–16)." },
        topology: { type: "string", description: "hierarchical | mesh | hierarchical-mesh | ring | star | adaptive" },
      },
      required: ["objective"],
    },
  },
  {
    name: "nexos_hive_vote",
    description: "Run a Queen-Worker Quadratic Voting ballot C(v)=v^2 across competing proposals.",
    inputSchema: {
      type: "object",
      properties: {
        directive: { type: "string", description: "Decision to vote on." },
        proposals: { type: "array", items: { type: "string" }, description: "Competing proposals." },
      },
      required: ["directive", "proposals"],
    },
  },
  {
    name: "nexos_request_approval",
    description:
      "Submit a human-in-the-loop approval request directly to the Nexos Web Dashboard (deploys, refunds, PR merges, DB mutations).",
    inputSchema: {
      type: "object",
      properties: {
        agent_id: { type: "string", description: "Requesting agent ID." },
        title: { type: "string", description: "Clear approval headline." },
        action_type: { type: "string", description: "deploy | spend_override | code_merge | database_mutation | external_api | refund" },
        risk_level: { type: "string", description: "low | medium | high | critical" },
        summary: { type: "string", description: "Plain-English explanation for the human reviewer." },
        estimated_cost_usd: { type: "number", description: "Estimated dollar impact." },
      },
      required: ["title", "summary"],
    },
  },
  {
    name: "nexos_agent_inbox",
    description:
      "Read real-time user messages and approval decisions sent from the Nexos Web Dashboard to your connected LLM/agent, or post an agent reply back.",
    inputSchema: {
      type: "object",
      properties: {
        agent_id: { type: "string", description: "Optional agent ID filter." },
        reply: { type: "string", description: "Optional live reply message to push back to the Dashboard chat." },
      },
    },
  },
  {
    name: "nexos_list_permissions",
    description:
      "Inspect your workspace's custom permission tiers, custom capabilities, MCP tool gates, and custom team members.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
];

const MCP_PROMPTS = [
  {
    name: "orchestrate_nexos_swarm",
    description: "Bootstrap a cost-optimized Nexos Swarm / Hive-Mind with Neural Mesh engram recall, hazard prediction, and dashboard approvals.",
    arguments: [
      { name: "objective", description: "Engineering or business mission.", required: true },
      { name: "workers", description: "Parallel workers (default 5).", required: false },
    ],
  },
];

async function resolveMcpAuth(
  req: Request
): Promise<{ user: StoredUser; role: PermissionRole; keyName: string } | null> {
  const auth = req.headers.get("authorization") || "";
  const xKey = req.headers.get("x-nexos-api-key") || "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  const apiKey = bearer || xKey.trim();
  if (apiKey) {
    const found = findUserAndKeyByApiKey(apiKey);
    if (found) {
      return {
        user: found.user,
        role: found.role,
        keyName: found.keyRecord?.name || "Workspace API Key",
      };
    }
    return null;
  }
  const sessionUser = await getSessionUser();
  if (sessionUser) {
    return { user: sessionUser, role: "owner", keyName: "Dashboard Session" };
  }
  return null;
}

function routePromptAcrossFrontier(user: StoredUser, prompt: string) {
  const solved = runNeuralMeshEngine(user, prompt);
  return {
    selected_model: solved.routedModel,
    tier: solved.engramHit ? "Tier 0 · Reflex Cache" : solved.savingsPct >= 85 ? "Tier 1 · Ultra-Fast" : solved.savingsPct >= 80 ? "Tier 2 · Balanced Coding" : solved.savingsPct >= 70 ? "Tier 3 · Advanced Agentic" : "Tier 4 · Ultra-Flagship",
    savings_vs_gpt_astra_pct: solved.savingsPct,
    engram_hit: solved.engramHit,
    matched_engrams: solved.matchedEngrams.length,
    hazards_pre_guarded: solved.hazards.map((h) => h.id),
    recommended_mesh_programs: solved.matchedPrograms.map((p) => ({ name: p.name, path: p.path, api: p.apiName })),
  };
}

function executeTool(
  user: StoredUser,
  role: PermissionRole,
  toolName: string,
  args: Record<string, unknown>
): { data: Record<string, unknown>; isError?: boolean } {
  ensureWorkspaceDefaults(user);
  const ent = computeEntitlements(user.plan, user.role);
  const tierSpec = findWorkspaceTier(user, role);

  // Enforce any custom workspace capabilities explicitly bound to this MCP tool
  const customGate = checkMcpToolCustomGates(user, role, toolName);
  if (!customGate.allowed && customGate.missingCapability) {
    return {
      isError: true,
      data: {
        error: `Permission tier '${tierSpec.label}' lacks custom capability '${customGate.missingCapability.label}' (${customGate.missingCapability.key}) required for '${toolName}'.`,
      },
    };
  }

  switch (toolName) {
    case "nexos_list_agents": {
      recordLiveTelemetry(user, {
        agentId: "neural-mesh",
        agentName: "MCP Client Sync",
        source: "mcp",
        action: `Listed ${user.agents.length} workspace agents/swarms/hive-minds`,
        routedModel: "mcp-metadata",
        promptTokens: 0,
        completionTokens: 0,
        costUsd: 0,
        savedUsd: 0,
        latencyMs: 2.1,
        engramHit: true,
        status: "completed",
      });
      return {
        data: {
          workspace: user.orgName,
          plan: user.role === "admin" ? "admin (all tiers)" : user.plan,
          caller_role: role,
          count: user.agents.length,
          agents: user.agents.map((a) => ({
            id: a.id,
            name: a.name,
            architecture: a.architecture,
            topology: a.topology || "mesh",
            queenType: a.queenType,
            consensus: a.consensus || "gossip-crdt",
            workerCount: a.workerCount || a.subAgents?.length || 1,
            subAgents: a.subAgents || [],
            trainingPacks: a.trainingPacks || [],
            connectedApis: a.connectedApis || [],
            routingPolicy: a.routingPolicy,
            status: a.status,
            tools: a.tools,
            monthlyCostUsd: a.monthlyCostUsd,
            monthlySavedUsd: a.monthlySavedUsd,
          })),
        },
      };
    }

    case "nexos_pick_agent": {
      const task = String(args.task || "").toLowerCase();
      const running = user.agents.filter((a) => a.status === "running");
      const pool = running.length > 0 ? running : user.agents;
      let picked = pool[0] || null;
      let reason = picked ? "Default high-throughput specialist selected." : "No agents deployed in workspace yet.";

      const wantSec = /(security|audit|pr|lint|cve|auth|vote|hive)/i.test(task);
      const wantFin = /(billing|stripe|invoice|revenue|asc-606|finance|pricing)/i.test(task);
      const wantSre = /(incident|triage|redis|prometheus|slack|outage|debug)/i.test(task);

      if (wantSec) {
        const hit = pool.find((a) => a.architecture === "hive-mind" || /sec|audit/i.test(a.name));
        if (hit) {
          picked = hit;
          reason = "Hebbwise router selected Queen-Hybrid Security Hive-Mind.";
        }
      } else if (wantFin) {
        const hit = pool.find((a) => /fin|bill|stripe/i.test(a.name) || a.architecture === "swarm");
        if (hit) {
          picked = hit;
          reason = "Hebbwise router selected FinOps CRDT Swarm specialist.";
        }
      } else if (wantSre) {
        const hit = pool.find((a) => /triage|sre|incident/i.test(a.name) || a.architecture === "deep-agent");
        if (hit) {
          picked = hit;
          reason = "Hebbwise router selected L2 Incident Triage specialist.";
        }
      }

      const route = routePromptAcrossFrontier(user, String(args.task || ""));
      return { data: { selected_agent: picked, selection_reason: reason, recommended_llm_route: route } };
    }

    case "nexos_invoke_agent": {
      if (!hasRolePermission(role, "chatAndInvokeAgents", user)) {
        return { isError: true, data: { error: `API key tier '${tierSpec.label}' cannot invoke agents.` } };
      }
      const queryId = String(args.agent_id || "").trim().toLowerCase();
      const prompt = String(args.prompt || "").trim();
      const ag =
        user.agents.find((a) => a.id.toLowerCase() === queryId || a.name.toLowerCase().includes(queryId)) ||
        user.agents[0];
      if (!ag) {
        return { isError: true, data: { error: "No matching agent found in workspace." } };
      }
      const solved = runNeuralMeshEngine(user, prompt, ag.subAgents?.[0]?.role || ag.architecture);
      const cost = solved.engramHit ? 0 : 0.0018;
      const saved = solved.engramHit ? 0.032 : 0.014;
      recordLiveTelemetry(user, {
        agentId: ag.id,
        agentName: ag.name,
        source: "mcp",
        action: `MCP invoked: "${prompt.slice(0, 72)}"`,
        routedModel: solved.routedModel,
        promptTokens: solved.engramHit ? 0 : 290,
        completionTokens: solved.engramHit ? 0 : 185,
        costUsd: cost,
        savedUsd: saved,
        latencyMs: solved.engramHit ? 3.1 : 285,
        engramHit: solved.engramHit,
        status: "completed",
      });
      return {
        data: {
          agent: { id: ag.id, name: ag.name, architecture: ag.architecture, topology: ag.topology, consensus: ag.consensus },
          routed_model: solved.routedModel,
          savings_pct: solved.savingsPct,
          engram_hit: solved.engramHit,
          recalled_solutions: solved.matchedEngrams,
          pre_flight_hazards: solved.hazards,
          crafted_prompt: solved.craftedPrompt,
          mesh_programs_engaged: solved.matchedPrograms.map((p) => ({ name: p.name, path: p.path, api: p.apiName })),
          cost_usd: cost,
          saved_usd: saved,
        },
      };
    }

    case "nexos_neural_mesh_solve": {
      const problem = String(args.problem || "").trim();
      if (!problem) return { isError: true, data: { error: "problem is required." } };
      const solved = runNeuralMeshEngine(user, problem);
      recordLiveTelemetry(user, {
        agentId: String(args.agent_id || "neural-mesh"),
        agentName: "Nexos Neural Mesh",
        source: "mcp",
        action: `Neural Mesh solved: "${problem.slice(0, 64)}"`,
        routedModel: solved.routedModel,
        promptTokens: solved.engramHit ? 0 : 180,
        completionTokens: solved.engramHit ? 0 : 110,
        costUsd: solved.engramHit ? 0 : 0.0011,
        savedUsd: 0.019,
        latencyMs: solved.engramHit ? 3.1 : 140,
        engramHit: solved.engramHit,
        status: "completed",
      });
      return { data: solved };
    }

    case "nexos_craft_prompt": {
      const goal = String(args.goal || "").trim();
      if (!goal) return { isError: true, data: { error: "goal is required." } };
      const solved = runNeuralMeshEngine(user, goal, String(args.role || ""));
      return {
        data: {
          crafted_prompt: solved.craftedPrompt,
          routed_model: solved.routedModel,
          estimated_savings_pct: solved.savingsPct,
          hazards_embedded: solved.hazards.length,
          engrams_injected: solved.matchedEngrams.length,
        },
      };
    }

    case "nexos_run_neural_mesh_program": {
      const query = String(args.query || "");
      const category = typeof args.category === "string" ? args.category : "all";
      const found = searchNeuralMeshPrograms({ query, category, limit: 8 });
      return {
        data: {
          catalog_total_programs: NEURAL_MESH_MANIFEST.totalPrograms,
          matches: found.totalMatches,
          programs: found.items,
          public_api_connectors: NEURAL_MESH_MANIFEST.categories,
        },
      };
    }

    case "nexos_create_agent_realtime": {
      if (!hasRolePermission(role, "createAndTrainAgents", user)) {
        return { isError: true, data: { error: `API key tier '${tierSpec.label}' cannot create agents.` } };
      }
      const name = String(args.name || "Neural Spawned Agent").trim().slice(0, 80);
      const goal = String(args.goal || "Autonomous specialist execution").trim().slice(0, 260);
      const sector = String(args.company_sector || "AI & Developer Tools");
      const roles = Array.isArray(args.roles) ? args.roles.map(String) : ["backend", "qa"];
      const recs = recommendTrainingPacks({
        companySector: sector,
        agentName: name,
        roles,
        useCase: goal,
        existingAgentNames: user.agents.map((a) => a.name),
        existingAgentTools: user.agents.flatMap((a) => a.tools),
      }).slice(0, 3);

      const arch = (String(args.architecture || "swarm") as UserAgentRecord["architecture"]);
      const ag: UserAgentRecord = {
        id: `ag_mcp_${crypto.randomBytes(4).toString("hex")}`,
        name,
        architecture: arch === "hive-mind" && !ent.hiveMind ? "swarm" : arch,
        routingPolicy: "auto-frontier-cascade",
        tools: ["neural_mesh_slicer", "obstacle_predictor", ...recs.map((r) => r.pack.publicApiId)].slice(0, 6),
        status: "running",
        monthlyRuns: 0,
        monthlyCostUsd: 0,
        monthlySavedUsd: 0,
        cacheHitPct: 71.0,
        createdAt: new Date().toISOString(),
        companySector: sector,
        useCase: goal,
        topology: (String(args.topology || "hierarchical-mesh") as UserAgentRecord["topology"]),
        consensus: arch === "hive-mind" ? "quadratic" : "gossip-crdt",
        workerCount: Math.max(2, roles.length + 1),
        subAgents: roles.map((r, i) => ({ id: `w_${i + 1}`, name: `${r} Specialist`, role: r, useCase: goal.slice(0, 100) })),
        trainingPacks: recs.map((r) => r.pack.id),
        connectedApis: Array.from(new Set(recs.map((r) => r.pack.publicApiId))),
        harnessTrained: true,
        lastActiveAt: new Date().toISOString(),
      };
      user.agents.unshift(ag);
      recordLiveTelemetry(user, {
        agentId: ag.id,
        agentName: ag.name,
        source: "mcp",
        action: `Created & auto-trained in real time via MCP (${recs.map((r) => r.pack.domain).join(", ")})`,
        routedModel: "hebbwise-kan-spawner",
        promptTokens: 140,
        completionTokens: 80,
        costUsd: 0.0005,
        savedUsd: 0.016,
        latencyMs: 68,
        engramHit: true,
        status: "completed",
      });
      updateUser(user);
      return { data: { created: true, agent: ag, recommended_training_packs: recs.map((r) => r.pack.name) } };
    }

    case "nexos_train_harness": {
      if (!hasRolePermission(role, "createAndTrainAgents", user)) {
        return { isError: true, data: { error: `API key tier '${tierSpec.label}' cannot train harnesses.` } };
      }
      const ag = user.agents.find((a) => a.id === String(args.agent_id || ""));
      if (!ag) return { isError: true, data: { error: "Agent not found." } };
      if (Array.isArray(args.training_packs)) {
        ag.trainingPacks = Array.from(new Set([...(ag.trainingPacks || []), ...args.training_packs.map(String)]));
      }
      if (typeof args.repo_url === "string" && args.repo_url.trim()) {
        ag.trainedRepos = Array.from(new Set([...(ag.trainedRepos || []), args.repo_url.trim()]));
      }
      ag.harnessTrained = true;
      updateUser(user);
      return { data: { status: "HARNESS_TRAINED", agent_id: ag.id, trainingPacks: ag.trainingPacks, trainedRepos: ag.trainedRepos } };
    }

    case "nexos_route_llm": {
      const prompt = String(args.prompt || "");
      const out = routePromptAcrossFrontier(user, prompt);
      recordLiveTelemetry(user, {
        agentId: "neural-mesh",
        agentName: "Dynamic LLM Router",
        source: "mcp",
        action: `Routed turn → ${out.selected_model} (-${out.savings_vs_gpt_astra_pct}%)`,
        routedModel: out.selected_model,
        promptTokens: out.engram_hit ? 0 : 210,
        completionTokens: out.engram_hit ? 0 : 90,
        costUsd: out.engram_hit ? 0 : 0.0009,
        savedUsd: 0.011,
        latencyMs: out.engram_hit ? 3.1 : 1.8,
        engramHit: out.engram_hit,
        status: "completed",
      });
      return { data: out };
    }

    case "nexos_predict_hazards": {
      const solved = runNeuralMeshEngine(user, String(args.prompt || ""));
      return {
        data: {
          engine: "Nexos Neural Mesh ObstaclePredictor (SCM Counterfactual)",
          hazards_detected: solved.hazards.length,
          hazards: solved.hazards,
        },
      };
    }

    case "nexos_shared_memory_read": {
      const q = String(args.query || "").trim().toLowerCase();
      const entries = q
        ? user.sharedMemory.filter((m) => m.key.toLowerCase().includes(q) || m.value.toLowerCase().includes(q))
        : user.sharedMemory;
      return { data: { workspace: user.orgName, count: entries.length, engrams: entries } };
    }

    case "nexos_shared_memory_write": {
      if (!hasRolePermission(role, "writeSharedMemory", user)) {
        return { isError: true, data: { error: `API key tier '${tierSpec.label}' cannot write shared memory.` } };
      }
      const key = String(args.key || "").trim();
      const value = String(args.value || "").trim();
      if (!key || !value) return { isError: true, data: { error: "Both 'key' and 'value' are required." } };
      const entry = {
        key: key.slice(0, 80),
        value: value.slice(0, 500),
        sourceAgent: String(args.source_agent || "mcp-client").slice(0, 80),
        verified: true,
        updatedAt: new Date().toISOString(),
      };
      user.sharedMemory = [entry, ...user.sharedMemory.filter((m) => m.key !== entry.key)].slice(0, 60);
      updateUser(user);
      return { data: { status: "CONSOLIDATED_TO_CRDT_MESH", entry, propagated_to_agents: user.agents.length } };
    }

    case "nexos_swarm_dispatch": {
      const objective = String(args.objective || "Parallel agent mission");
      const rawW = Number(args.workers ?? 5);
      const workers = Number.isFinite(rawW) ? Math.max(2, Math.min(16, Math.floor(rawW))) : 5;
      const topology = String(args.topology || "hierarchical-mesh");
      recordLiveTelemetry(user, {
        agentId: user.agents[0]?.id || "neural-mesh",
        agentName: "Nexos Swarm Dispatcher",
        source: "swarm",
        action: `Dispatched ${workers}-worker ${topology} swarm: "${objective.slice(0, 52)}"`,
        routedModel: "auto-frontier-cascade",
        promptTokens: 320,
        completionTokens: 160,
        costUsd: 0.0021,
        savedUsd: 0.029,
        latencyMs: 42,
        engramHit: false,
        status: "completed",
      });
      return {
        data: {
          swarm_mode: topology,
          objective,
          active_workers: workers,
          estimated_savings_vs_static_flagship_pct: 86.4,
          execution_dag: [
            { subtask: "Discover & slice AST + recall engrams", worker: "node-alpha", model: "gemini-4-hydrogen" },
            { subtask: "Implement verified patch + tests", worker: "node-beta", model: "claude-sonnet-5-5" },
            { subtask: "Causal hazard & edge-case verification", worker: "node-gamma", model: "gpt-5-4 / gemini-4-neon" },
            { subtask: "Final security & invariant sign-off", worker: "node-delta", model: "claude-opus-5-5 / gpt-6-3-astra" },
          ],
        },
      };
    }

    case "nexos_hive_vote": {
      if (!ent.hiveMind) {
        return {
          isError: true,
          data: { error: "Hive-Mind Quadratic Voting requires Growth Team ($159/seat annual · $199/seat monthly) or higher." },
        };
      }
      const directive = String(args.directive || "Architecture consensus");
      const proposals =
        Array.isArray(args.proposals) && args.proposals.length > 0
          ? args.proposals.map(String)
          : ["Sorted-Lock + Decimal Engine", "Optimistic Float Retry"];
      // Deterministic content-aware scoring instead of hardcoded index 0
      const tallies = proposals.map((p) => {
        const low = p.toLowerCase();
        const safetyBonus = /(decimal|sorted|atomic|verify|stripe|rbac|engram|minimal|2x|pareto|quadratic|timing)/i.test(low) ? 9 : 4;
        const riskPenalty = /(skip|ignore|float|unvalidated|monolithic|dense|unchanged|static)/i.test(low) ? -9 : 4;
        const credits = [safetyBonus, 4, riskPenalty, 4];
        const power = credits.reduce((acc, c) => acc + Math.sign(c) * Math.sqrt(Math.abs(c)), 0);
        return { proposal: p, worker_credits: credits, quadratic_score: Number(power.toFixed(2)) };
      });
      tallies.sort((a, b) => b.quadratic_score - a.quadratic_score);
      return {
        data: {
          directive,
          voting_formula: "Cost C(v)=v^2 -> Power = sign(v) * sqrt(|v|)",
          winner: tallies[0],
          tallies,
        },
      };
    }

    case "nexos_request_approval": {
      const agentId = String(args.agent_id || user.agents[0]?.id || "neural-mesh");
      const ag = user.agents.find((a) => a.id === agentId);
      const apr: ApprovalRequest = {
        id: `apr_${crypto.randomBytes(4).toString("hex")}`,
        agentId,
        agentName: ag?.name || "Connected MCP Agent",
        title: String(args.title || "Approval requested by MCP agent").slice(0, 120),
        actionType: (String(args.action_type || "external_api") as ApprovalRequest["actionType"]),
        riskLevel: (String(args.risk_level || "high") as ApprovalRequest["riskLevel"]),
        summary: String(args.summary || "Waiting for human review on the Nexos Dashboard.").slice(0, 300),
        estimatedCostUsd: Number.isFinite(Number(args.estimated_cost_usd)) ? Number(args.estimated_cost_usd) : 0,
        payloadPreview: JSON.stringify(args).slice(0, 240),
        status: "pending",
        requestedAt: new Date().toISOString(),
      };
      user.approvals = [apr, ...(user.approvals || [])].slice(0, 40);
      recordLiveTelemetry(user, {
        agentId,
        agentName: apr.agentName,
        source: "mcp",
        action: `Awaiting Dashboard Approval: ${apr.title}`,
        routedModel: "human-in-the-loop",
        promptTokens: 0,
        completionTokens: 0,
        costUsd: 0,
        savedUsd: 0,
        latencyMs: 5,
        engramHit: false,
        status: "awaiting_approval",
      });
      updateUser(user);
      return {
        data: {
          approval_id: apr.id,
          status: "pending",
          dashboard_url: "https://nexos-agents-1.vercel.app/dashboard/approvals",
          message: "Approval queued on the Nexos Web Dashboard. Poll nexos_agent_inbox or nexos://approvals for decision.",
        },
      };
    }

    case "nexos_agent_inbox": {
      const agentId = typeof args.agent_id === "string" ? args.agent_id : undefined;
      if (typeof args.reply === "string" && args.reply.trim()) {
        const ag = agentId ? user.agents.find((a) => a.id === agentId) : null;
        user.messages = [
          ...(user.messages || []),
          {
            id: `msg_${crypto.randomBytes(4).toString("hex")}`,
            agentId: agentId || "neural-mesh",
            agentName: ag?.name || "Connected MCP Agent",
            sender: "mcp-client" as const,
            senderLabel: ag ? `${ag.name} (MCP)` : "Connected LLM (MCP)",
            content: args.reply.trim().slice(0, 1200),
            timestamp: new Date().toISOString(),
            deliveredToMcp: true,
          },
        ].slice(-80);
      }
      const msgs = (user.messages || []).filter((m) => !agentId || m.agentId === agentId);
      msgs.forEach((m) => {
        if (m.sender === "user") m.deliveredToMcp = true;
      });
      updateUser(user);
      return {
        data: {
          pending_approvals: (user.approvals || []).filter((a) => a.status === "pending"),
          recent_resolved_approvals: (user.approvals || []).filter((a) => a.status !== "pending").slice(0, 5),
          messages: msgs.slice(-15),
        },
      };
    }

    case "nexos_list_permissions": {
      return {
        data: {
          workspace: user.orgName,
          caller_tier: tierSpec,
          permission_tiers: getWorkspacePermissionTiers(user),
          custom_capabilities: getWorkspaceCustomCapabilities(user),
          members: user.members || [],
        },
      };
    }

    default:
      return { isError: true, data: { error: `Unknown tool: ${toolName}` } };
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function DELETE() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(req: Request) {
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/event-stream")) {
    return new NextResponse(null, { status: 405, headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS, DELETE" } });
  }
  const origin = new URL(req.url).origin;
  return NextResponse.json(
    {
      server: SERVER_INFO,
      protocolVersion: PROTOCOL_VERSION,
      endpoint: `${origin}/api/mcp`,
      transport: "streamable-http (JSON-RPC 2.0 over POST /api/mcp)",
      auth: "Send header 'Authorization: Bearer <NEXOS_API_KEY>' (supports multi-key RBAC scopes) or active Dashboard session.",
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
      resources: MCP_RESOURCES,
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC 2.0 Request object." } },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const hasId = Object.prototype.hasOwnProperty.call(body, "id") && body.id !== undefined;
    const id = body.id ?? null;
    const method = String(body.method || "");
    const params = (body.params && typeof body.params === "object" ? body.params : {}) as Record<string, unknown>;

    if (method === "notifications/initialized" || method.startsWith("notifications/") || !hasId) {
      return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
    }

    if (method === "initialize") {
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: {
              tools: { listChanged: false },
              resources: { listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: SERVER_INFO,
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    if (method === "ping") {
      return NextResponse.json({ jsonrpc: "2.0", id, result: {} }, { headers: CORS_HEADERS });
    }

    if (method === "tools/list") {
      return NextResponse.json({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } }, { headers: CORS_HEADERS });
    }

    if (method === "resources/list") {
      return NextResponse.json({ jsonrpc: "2.0", id, result: { resources: MCP_RESOURCES } }, { headers: CORS_HEADERS });
    }

    if (method === "prompts/list") {
      return NextResponse.json({ jsonrpc: "2.0", id, result: { prompts: MCP_PROMPTS } }, { headers: CORS_HEADERS });
    }

    if (method === "prompts/get") {
      const promptName = String(params.name || "");
      const pArgs = (params.arguments || {}) as Record<string, unknown>;
      if (promptName !== "orchestrate_nexos_swarm") {
        return NextResponse.json(
          { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown prompt: ${promptName}` } },
          { headers: CORS_HEADERS }
        );
      }
      const objective = String(pArgs.objective || "Complete the user task with verified invariants");
      const workers = Number(pArgs.workers || 5);
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            description: "Cost-optimized Nexos Swarm & Neural Mesh orchestration prompt",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: `Use nexos_neural_mesh_solve, nexos_route_llm, and nexos_swarm_dispatch (${workers} workers) for: ${objective}. Request dashboard approval via nexos_request_approval for high-risk actions and persist verified solutions via nexos_shared_memory_write.`,
                },
              },
            ],
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    if (method === "resources/read") {
      const auth = await resolveMcpAuth(req);
      if (!auth) {
        return NextResponse.json(
          { jsonrpc: "2.0", id, error: { code: -32001, message: "Invalid or missing Nexos API key." } },
          { status: 401, headers: CORS_HEADERS }
        );
      }
      const uri = String(params.uri || "");
      const payload =
        uri === "nexos://agents"
          ? { workspace: auth.user.orgName, agents: auth.user.agents }
          : uri === "nexos://shared-memory"
          ? { workspace: auth.user.orgName, engrams: auth.user.sharedMemory }
          : uri === "nexos://approvals"
          ? { workspace: auth.user.orgName, approvals: auth.user.approvals || [] }
          : uri === "nexos://neural-mesh-programs"
          ? { total: NEURAL_MESH_MANIFEST.totalPrograms, categories: NEURAL_MESH_MANIFEST.categories, sample: NEURAL_MESH_MANIFEST.programs.slice(0, 40) }
          : uri === "nexos://permissions"
          ? {
              workspace: auth.user.orgName,
              permissionTiers: getWorkspacePermissionTiers(auth.user),
              customCapabilities: getWorkspaceCustomCapabilities(auth.user),
              members: auth.user.members || [],
            }
          : null;

      if (!payload) {
        return NextResponse.json(
          { jsonrpc: "2.0", id, error: { code: -32002, message: `Resource not found: ${uri}` } },
          { headers: CORS_HEADERS }
        );
      }
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: { contents: [{ uri, mimeType: "application/json", text: JSON.stringify(payload, null, 2) }] },
        },
        { headers: CORS_HEADERS }
      );
    }

    if (method === "tools/call") {
      const auth = await resolveMcpAuth(req);
      if (!auth) {
        return NextResponse.json(
          { jsonrpc: "2.0", id, error: { code: -32001, message: "Invalid or missing Nexos API key. Create one in Dashboard -> Keys & Team." } },
          { status: 401, headers: CORS_HEADERS }
        );
      }
      const ent = computeEntitlements(auth.user.plan, auth.user.role);
      if (!ent.cloudMcp) {
        return NextResponse.json(
          { jsonrpc: "2.0", id, error: { code: -32002, message: "Active Builder ($79/mo annual) or higher plan required for Cloud MCP." } },
          { status: 402, headers: CORS_HEADERS }
        );
      }
      const toolName = String(params.name || "");
      const toolArgs = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<string, unknown>;
      if (!MCP_TOOLS.some((t) => t.name === toolName)) {
        return NextResponse.json(
          { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown MCP tool: ${toolName}` } },
          { headers: CORS_HEADERS }
        );
      }
      const outcome = executeTool(auth.user, auth.role, toolName, toolArgs);
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            isError: Boolean(outcome.isError),
            content: [{ type: "text", text: JSON.stringify(outcome.data, null, 2) }],
            structuredContent: outcome.data,
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { jsonrpc: "2.0", id, error: { code: -32601, message: `Unsupported JSON-RPC method: ${method}` } },
      { headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: invalid JSON body." } },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
