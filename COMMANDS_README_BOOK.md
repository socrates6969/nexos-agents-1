# The Complete Nexos Agents & Neural Mesh Command Book (v3.0)

> **Authoritative CLI, SDK, Cloud MCP JSON-RPC 2.0, Antigravity/IDE Setup, Neural Mesh (1,541 Programs) & Dashboard Control Plane Reference**
>
> - **Hosted Cloud MCP Endpoint:** `https://nexos-agents-1.vercel.app/api/mcp`
> - **Protocol Version:** `2025-03-26` (Streamable HTTP · JSON-RPC 2.0 · `nexos-cloud-mcp v2.3.0`)
> - **Live MCP Surface:** `21` JSON-RPC 2.0 Tools · `7` Resources · `3` Core Prompts + Dynamic Per-Agent `run_<slug>` Prompts
> - **SDKs:** `@nexos/sdk v3.0.0` (TypeScript) & `nexos-sdk v3.0.0` (Python — zero external dependencies)
> - **Neural Mesh Inventory:** `1,541` Rust & Python programs (`277` Rust, `1,265` Python; `88` outside-`src`, `136` `src/` root, `250` `src/bin`, `74` `src/*` subfolders + Hebbwise/KAN router)

---

## Table of Contents

1. [Quickstart & Antigravity / Editor MCP Setup Commands](#1-quickstart--antigravity--editor-mcp-setup-commands)
2. [All 16 Cloud MCP JSON-RPC 2.0 Tools, 4 Resources & 1 Prompt](#2-all-16-cloud-mcp-json-rpc-20-tools-4-resources--1-prompt)
3. [Grok-Style Declarative Agent Builder SDK (TypeScript & Python v3.0)](#3-grok-style-declarative-agent-builder-sdk-typescript--python-v30)
4. [Ruvnet-Parity Swarm Topologies, Queen Types & Consensus Reference](#4-ruvnet-parity-swarm-topologies-queen-types--consensus-reference)
5. [Neural Mesh (1,541 Programs) & Hebbwise CLI Commands](#5-neural-mesh-1541-programs--hebbwise-cli-commands)
6. [5-Tier RBAC Permissions & Multi-Key Governance Commands](#6-5-tier-rbac-permissions--multi-key-governance-commands)
7. [Dashboard Control Plane, ZIP Code Export & Legal / Engram Management](#7-dashboard-control-plane-zip-code-export--legal--engram-management)
8. [Live Swarm Streaming, Dynamic Editor Slash Commands, 5 New MCP Tools (21 Total) & BYOK LLM APIs](#8-live-swarm-streaming-dynamic-editor-slash-commands-5-new-mcp-tools-21-total--byok-llm-apis)

---

## 1. Quickstart & Antigravity / Editor MCP Setup Commands

Export your workspace credentials first (provision scoped keys under **Dashboard → Keys & Team**):

```bash
export NEXOS_API_URL="https://nexos-agents-1.vercel.app"
export NEXOS_MCP_URL="https://nexos-agents-1.vercel.app/api/mcp"
export NEXOS_API_KEY="<YOUR_NEXOS_API_KEY>"
```

**Windows PowerShell:**

```powershell
$env:NEXOS_API_URL = "https://nexos-agents-1.vercel.app"
$env:NEXOS_MCP_URL = "https://nexos-agents-1.vercel.app/api/mcp"
$env:NEXOS_API_KEY = "<YOUR_NEXOS_API_KEY>"
```

### 1.1 Antigravity (`~/.gemini/config/mcp_config.json`)

```json
{
  "mcpServers": {
    "nexos-cloud": {
      "serverUrl": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}
```

### 1.2 Cursor (`~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "nexos-cloud": {
      "url": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}
```

### 1.3 VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "nexos-cloud": {
      "type": "http",
      "url": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}
```

### 1.4 Claude Code CLI

```bash
claude mcp add --transport http nexos-cloud \
  https://nexos-agents-1.vercel.app/api/mcp \
  --header "Authorization: Bearer $NEXOS_API_KEY"
```

### 1.5 Discovery, Handshake & Health Verification (`curl` / PowerShell)

```bash
# 1. GET discovery metadata (server info, transport, 16 tools, 4 resources)
curl -sS "$NEXOS_MCP_URL"

# 2. JSON-RPC 2.0 initialize handshake
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"antigravity","version":"3.0.0"}}}'

# 3. JSON-RPC 2.0 ping health check
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"ping","params":{}}'

# 4. List all 16 live MCP tools & JSON Schemas
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/list","params":{}}'

# 5. List all 4 live MCP resources & 1 orchestration prompt
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":4,"method":"resources/list","params":{}}'

curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":5,"method":"prompts/list","params":{}}'
```

**PowerShell quick check:**

```powershell
Invoke-RestMethod -Uri "$env:NEXOS_MCP_URL" -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $env:NEXOS_API_KEY" } `
  -Body '{"jsonrpc":"2.0","id":2,"method":"ping","params":{}}'
```

> **Authentication Notes:** `initialize`, `ping`, `tools/list`, `resources/list`, and `prompts/list` respond publicly for IDE schema discovery. `tools/call` and `resources/read` require either `Authorization: Bearer <NEXOS_API_KEY>`, `X-Nexos-Api-Key: <NEXOS_API_KEY>`, or an active Dashboard session cookie, plus an active Builder (`$79/mo` annual) or higher plan.

---

## 2. All 16 Cloud MCP JSON-RPC 2.0 Tools, 4 Resources & 1 Prompt

### 2.1 Complete Tool Inventory Matrix

| # | Exact MCP Tool Name | Required Arguments | Optional Arguments | Min RBAC Role | Plan Tier |
|---|---|---|---|---|---|
| 1 | `nexos_list_agents` | *(none)* | *(none)* | Viewer+ | Builder+ |
| 2 | `nexos_pick_agent` | `task` | *(none)* | Viewer+ | Builder+ |
| 3 | `nexos_invoke_agent` | `agent_id`, `prompt` | *(none)* | **Operator+** (`chatAndInvokeAgents`) | Builder+ |
| 4 | `nexos_neural_mesh_solve` | `problem` | `agent_id` | Viewer+ | Builder+ |
| 5 | `nexos_craft_prompt` | `goal` | `role` | Viewer+ | Builder+ |
| 6 | `nexos_run_neural_mesh_program` | `query` | `category` | Viewer+ | Builder+ |
| 7 | `nexos_create_agent_realtime` | `name`, `goal` | `company_sector`, `architecture`, `topology`, `roles` | **Agent Architect+** (`createAndTrainAgents`) | Builder+ (Hive-Mind: Growth+) |
| 8 | `nexos_train_harness` | `agent_id` | `training_packs`, `repo_url` | **Agent Architect+** (`createAndTrainAgents`) | Builder+ |
| 9 | `nexos_route_llm` | `prompt` | *(none)* | Viewer+ | Builder+ |
| 10 | `nexos_predict_hazards` | `prompt` | *(none)* | Viewer+ | Builder+ |
| 11 | `nexos_shared_memory_read` | *(none)* | `query` | Viewer+ | Builder+ |
| 12 | `nexos_shared_memory_write` | `key`, `value` | `source_agent` | **Agent Architect+** (`writeSharedMemory`) | Builder+ |
| 13 | `nexos_swarm_dispatch` | `objective` | `workers` (2–16), `topology` | Viewer+ | Builder+ |
| 14 | `nexos_hive_vote` | `directive`, `proposals` | *(none)* | Viewer+ | **Growth Team+** |
| 15 | `nexos_request_approval` | `title`, `summary` | `agent_id`, `action_type`, `risk_level`, `estimated_cost_usd` | Viewer+ | Builder+ |
| 16 | `nexos_agent_inbox` | *(none)* | `agent_id`, `reply` | Viewer+ | Builder+ |

### 2.2 Copy-Paste JSON-RPC 2.0 Payloads for Every Tool

Send any payload below to `POST https://nexos-agents-1.vercel.app/api/mcp` with headers:
`-H "Content-Type: application/json" -H "Authorization: Bearer $NEXOS_API_KEY"`.

#### 1. `nexos_list_agents`
```json
{
  "jsonrpc": "2.0",
  "id": 101,
  "method": "tools/call",
  "params": { "name": "nexos_list_agents", "arguments": {} }
}
```

#### 2. `nexos_pick_agent`
```json
{
  "jsonrpc": "2.0",
  "id": 102,
  "method": "tools/call",
  "params": {
    "name": "nexos_pick_agent",
    "arguments": { "task": "Audit Stripe billing idempotency and ASC-606 revenue cutoff" }
  }
}
```

#### 3. `nexos_invoke_agent` *(RBAC: Operator+)*
```json
{
  "jsonrpc": "2.0",
  "id": 103,
  "method": "tools/call",
  "params": {
    "name": "nexos_invoke_agent",
    "arguments": {
      "agent_id": "finops",
      "prompt": "Reconcile multi-currency USD/EUR settlement ledger with zero floating-point drift"
    }
  }
}
```

#### 4. `nexos_neural_mesh_solve`
```json
{
  "jsonrpc": "2.0",
  "id": 104,
  "method": "tools/call",
  "params": {
    "name": "nexos_neural_mesh_solve",
    "arguments": {
      "problem": "Prevent AB-BA database deadlocks during concurrent account transfers",
      "agent_id": "ag_ledger_guard"
    }
  }
}
```

#### 5. `nexos_craft_prompt`
```json
{
  "jsonrpc": "2.0",
  "id": 105,
  "method": "tools/call",
  "params": {
    "name": "nexos_craft_prompt",
    "arguments": {
      "goal": "Implement OAuth2 PKCE rotation with strict CSRF protection",
      "role": "security"
    }
  }
}
```

#### 6. `nexos_run_neural_mesh_program`
```json
{
  "jsonrpc": "2.0",
  "id": 106,
  "method": "tools/call",
  "params": {
    "name": "nexos_run_neural_mesh_program",
    "arguments": {
      "query": "hebbian",
      "category": "agents_swarms_routing"
    }
  }
}
```

#### 7. `nexos_create_agent_realtime` *(RBAC: Agent Architect+)*
```json
{
  "jsonrpc": "2.0",
  "id": 107,
  "method": "tools/call",
  "params": {
    "name": "nexos_create_agent_realtime",
    "arguments": {
      "name": "Payments Security Hive",
      "goal": "Continuously audit payment webhooks, CVE advisories, and idempotency keys",
      "company_sector": "FinTech & Payments",
      "architecture": "hive-mind",
      "topology": "hierarchical-mesh",
      "roles": ["security", "backend", "qa"]
    }
  }
}
```

#### 8. `nexos_train_harness` *(RBAC: Agent Architect+)*
```json
{
  "jsonrpc": "2.0",
  "id": 108,
  "method": "tools/call",
  "params": {
    "name": "nexos_train_harness",
    "arguments": {
      "agent_id": "ag_mcp_1234abcd",
      "training_packs": ["pack_fintech_sox", "pack_cybersecurity_cve"],
      "repo_url": "https://github.com/my-org/payments-core"
    }
  }
}
```

#### 9. `nexos_route_llm`
```json
{
  "jsonrpc": "2.0",
  "id": 109,
  "method": "tools/call",
  "params": {
    "name": "nexos_route_llm",
    "arguments": {
      "prompt": "Formal proof of Byzantine Fault Tolerant quorum safety under network partitions"
    }
  }
}
```

#### 10. `nexos_predict_hazards`
```json
{
  "jsonrpc": "2.0",
  "id": 110,
  "method": "tools/call",
  "params": {
    "name": "nexos_predict_hazards",
    "arguments": {
      "prompt": "Batch transfer float USD balances across concurrent Postgres workers"
    }
  }
}
```

#### 11. `nexos_shared_memory_read`
```json
{
  "jsonrpc": "2.0",
  "id": 111,
  "method": "tools/call",
  "params": {
    "name": "nexos_shared_memory_read",
    "arguments": { "query": "stripe" }
  }
}
```

#### 12. `nexos_shared_memory_write` *(RBAC: Agent Architect+)*
```json
{
  "jsonrpc": "2.0",
  "id": 112,
  "method": "tools/call",
  "params": {
    "name": "nexos_shared_memory_write",
    "arguments": {
      "key": "inv:stripe:idempotency",
      "value": "Always derive deterministic SHA-256 idempotency key from (invoice_id, attempt_epoch) and store integer cents.",
      "source_agent": "antigravity-architect"
    }
  }
}
```

#### 13. `nexos_swarm_dispatch`
```json
{
  "jsonrpc": "2.0",
  "id": 113,
  "method": "tools/call",
  "params": {
    "name": "nexos_swarm_dispatch",
    "arguments": {
      "objective": "Refactor webhook handlers, generate fuzz tests, and audit RBAC scopes",
      "workers": 6,
      "topology": "hierarchical-mesh"
    }
  }
}
```

#### 14. `nexos_hive_vote` *(Plan: Growth Team+)*
```json
{
  "jsonrpc": "2.0",
  "id": 114,
  "method": "tools/call",
  "params": {
    "name": "nexos_hive_vote",
    "arguments": {
      "directive": "Select production ledger concurrency strategy",
      "proposals": [
        "Two-Phase Sorted Lock + Decimal Engine with Idempotency Keys",
        "Optimistic Float64 Retry Queue without Lock Ordering"
      ]
    }
  }
}
```

#### 15. `nexos_request_approval`
```json
{
  "jsonrpc": "2.0",
  "id": 115,
  "method": "tools/call",
  "params": {
    "name": "nexos_request_approval",
    "arguments": {
      "agent_id": "ag_mcp_1234abcd",
      "title": "Issue $1,450 customer refund on Stripe charge ch_9912",
      "action_type": "refund",
      "risk_level": "high",
      "summary": "Duplicate invoice detected by FinOps Swarm; requesting Admin/Owner sign-off before refund mutation.",
      "estimated_cost_usd": 1450
    }
  }
}
```

#### 16. `nexos_agent_inbox`
```json
{
  "jsonrpc": "2.0",
  "id": 116,
  "method": "tools/call",
  "params": {
    "name": "nexos_agent_inbox",
    "arguments": {
      "agent_id": "ag_mcp_1234abcd",
      "reply": "Audit complete. 0 critical CVEs found; waiting on refund approval apr_81a2."
    }
  }
}
```

### 2.3 All 4 Live MCP Resources & 1 Orchestration Prompt

| Type | URI / Name | Purpose |
|---|---|---|
| Resource | `nexos://agents` | Live JSON snapshot of all workspace agents, Swarms, and Hive-Minds |
| Resource | `nexos://shared-memory` | All verified Cognitive Engrams in CRDT Shared Memory |
| Resource | `nexos://approvals` | Pending & recently resolved Human-in-the-Loop approvals |
| Resource | `nexos://neural-mesh-programs` | Manifest of all 1,541 Rust & Python Neural Mesh + Hebbwise programs |
| Prompt | `orchestrate_nexos_swarm` | Guided orchestration prompt (`arguments: { objective, workers? }`) |

```bash
# Read any MCP Resource
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $NEXOS_API_KEY" \
  -d '{"jsonrpc":"2.0","id":201,"method":"resources/read","params":{"uri":"nexos://approvals"}}'

# Fetch the built-in orchestration prompt
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":202,"method":"prompts/get","params":{"name":"orchestrate_nexos_swarm","arguments":{"objective":"Harden checkout API","workers":5}}}'
```

---

## 3. Grok-Style Declarative Agent Builder SDK (TypeScript & Python v3.0)

Both `@nexos/sdk` (TypeScript) and `nexos_sdk` (Python, zero external dependencies) provide a code-first declarative API (`tool`, `harness`, `withApproval`, `NexosNeuralMeshBridge`, `defineAgent`, `defineSwarm`, `defineHiveMind`) alongside full backwards compatibility with v2.0 classes (`NexosModelRouter`, `NexosSwarm` / `SwarmCluster`, `NexosHive` / `HiveQueen`, `CRDTRegister`, `NexosClient`).

### 3.1 TypeScript (`@nexos/sdk v3.0.0`)

```typescript
import {
  tool,
  harness,
  withApproval,
  NexosNeuralMeshBridge,
  defineAgent,
  defineSwarm,
  defineHiveMind,
} from "@nexos/sdk";

// 1. Define typed tools + wrap high-risk tools with Dashboard approval gates
const lookupInvoice = tool<{ invoiceId: string }, { totalCents: number }>({
  name: "lookup_invoice",
  description: "Fetch invoice amount in exact integer cents",
  execute: async ({ invoiceId }) => ({ totalCents: 145000 }),
});

const issueRefund = withApproval(
  tool<{ invoiceId: string; cents: number }, { refunded: boolean }>({
    name: "issue_refund",
    description: "Mutate Stripe ledger to refund a duplicate charge",
    actionType: "refund",
    execute: async ({ invoiceId, cents }) => ({ refunded: true }),
  }),
  { riskLevel: "high", estimatedCostUsd: 1450 }
);

// 2. Declare Ephemeral Harness v2
const finopsHarness = harness({
  trainingPacks: ["pack_fintech_sox", "pack_cybersecurity_cve"],
  repos: ["https://github.com/my-org/payments-core"],
  publicApis: ["finance_macro", "osv_security"],
  reflexCache: true,
  obstaclePredictor: true,
  hebbwiseRouter: true,
  maxToolSlice: 3,
  piiRedaction: ["SSN", "CREDIT_CARD", "API_KEY", "EMAIL"],
});

// 3. Define Single Agent
const billingAgent = defineAgent({
  name: "FinOps Ledger Guard",
  role: "finance_auditor",
  companySector: "FinTech & Payments",
  instructions: "Enforce integer-cent arithmetic, sorted locking, and human approval for refunds > $500.",
  tools: [lookupInvoice, issueRefund],
  harness: finopsHarness,
  routingPolicy: "auto-frontier-cascade",
  apiKey: process.env.NEXOS_API_KEY,
});

const run = await billingAgent.run("Verify invoice inv_42 and refund duplicate $1,450 charge", {
  toolInputs: { issue_refund: { invoiceId: "inv_42", cents: 145000 } },
  useRemoteMcp: true,
});
console.log(run.routedModel, run.hazards, run.pendingApprovals);

// Export runnable project files (WITH Ephemeral Harness OR Standalone zero-harness!)
const filesWithHarness = billingAgent.exportCode({ includeHarness: true });
const filesStandalone = billingAgent.exportCode({ includeHarness: false });
console.log(billingAgent.toAgentMarkdown(), billingAgent.toHarnessMarkdown());

// 4. Define Ruvnet-Parity Swarm
const securityAgent = defineAgent({
  name: "Security Verifier",
  role: "security",
  instructions: "Audit OWASP, OSV.dev CVEs, and RBAC invariants.",
});

const swarm = defineSwarm({
  name: "Checkout Release Swarm",
  topology: "hierarchical-mesh",
  consensus: "gossip-crdt",
  workers: [billingAgent, securityAgent],
  harness: finopsHarness,
});
const swarmOut = await swarm.dispatch("Harden checkout webhook settlement pipeline");

// 5. Define Queen-Worker Hive-Mind
const hive = defineHiveMind({
  name: "CTO Architecture Hive",
  queenType: "adaptive",
  topology: "hierarchical-mesh",
  consensus: "quadratic",
  workers: [billingAgent, securityAgent],
  harness: finopsHarness,
});
const verdict = hive.convene([
  "Two-Phase Sorted Lock + Decimal Engine",
  "Optimistic Float64 Retry Queue",
]);
console.log("Hive Winner:", verdict.winner, verdict.scores);

// 6. Direct Real-Time Cloud MCP Bridge
const bridge = new NexosNeuralMeshBridge({ apiKey: process.env.NEXOS_API_KEY });
const solved = await bridge.solve("Eliminate race condition in distributed refund lock");
await bridge.sendDashboardMessage("Refund lock verified and promoted to CRDT memory.");
```

### 3.2 Python (`nexos_sdk v3.0.0` — Pure Stdlib, Zero Dependencies)

```python
import os
from nexos_sdk import (
    tool,
    harness,
    with_approval,
    NexosNeuralMeshBridge,
    define_agent,
    define_swarm,
    define_hive_mind,
)

@tool(name="lookup_invoice", description="Fetch exact integer-cent invoice balance")
def lookup_invoice(payload, ctx):
    return {"invoice_id": payload["invoice_id"], "total_cents": 145000}

@tool(name="issue_refund", description="Refund duplicate Stripe charge", action_type="refund")
def _issue_refund(payload, ctx):
    return {"refunded": True, "cents": payload["cents"]}

issue_refund = with_approval(_issue_refund, risk_level="high", estimated_cost_usd=1450.0)

finops_harness = harness(
    training_packs=["pack_fintech_sox", "pack_cybersecurity_cve"],
    repos=["https://github.com/my-org/payments-core"],
    public_apis=["finance_macro", "osv_security"],
    reflex_cache=True,
    obstacle_predictor=True,
    hebbwise_router=True,
    max_tool_slice=3,
    pii_redaction=True,
)

billing_agent = define_agent(
    name="FinOps Ledger Guard",
    role="finance_auditor",
    company_sector="FinTech & Payments",
    instructions="Enforce Decimal arithmetic, sorted locking, and dashboard approval for refunds.",
    tools=[lookup_invoice, issue_refund],
    harness_config=finops_harness,
    api_key=os.environ.get("NEXOS_API_KEY", ""),
)

result = billing_agent.run(
    "Verify invoice inv_42 and refund duplicate $1,450 charge",
    tool_inputs={"issue_refund": {"invoice_id": "inv_42", "cents": 145000}},
)
print(result["routed_model"], result["hazards"], result["pending_approvals"])

# Export complete Python bundles (with harness vs standalone)
with_harness_files = billing_agent.export_code(include_harness=True)
standalone_files = billing_agent.export_code(include_harness=False)

# Swarm & Hive-Mind
sec_agent = define_agent(name="Security Verifier", role="security", instructions="Audit CVEs and RBAC.")
swarm = define_swarm(
    name="Checkout Release Swarm",
    topology="hierarchical-mesh",
    consensus="gossip-crdt",
    workers=[billing_agent, sec_agent],
    harness_config=finops_harness,
)
print(swarm.dispatch("Harden checkout webhook settlement pipeline")["consensus_summary"])

hive = define_hive_mind(
    name="CTO Architecture Hive",
    queen_type="adaptive",
    topology="hierarchical-mesh",
    consensus="quadratic",
    workers=[billing_agent, sec_agent],
    harness_config=finops_harness,
)
print(hive.convene(["Sorted Lock + Decimal Engine", "Optimistic Float64 Queue"]))
```

---

## 4. Ruvnet-Parity Swarm Topologies, Queen Types & Consensus Reference

### 4.1 All 6 Swarm Topologies

| Topology ID | Scale | Coordination Pattern | Best Used For |
|---|---|---|---|
| `hierarchical` | 4–8 agents | Central Queen decomposes tasks and enforces anti-drift sign-off | Structured builds, SOX/HIPAA compliance audits |
| `mesh` | 3–12 agents | Leaderless fully-connected P2P with work-stealing (`len(Q_v) - len(Q_t) >= 2`) | High-throughput parallel triage, zero-SPOF research |
| `hierarchical-mesh` | 8–24+ agents | Strategic Queen orchestrating local CRDT mesh sub-clusters | Enterprise multi-domain pipelines + massive parallelism |
| `ring` | 3–8 agents | Deterministic sequential chain (`W1 → W2 → W3 → W4 → W1`) with stage gates | Code Writer → Tester → Security Auditor → Documenter |
| `star` | 3–16 agents | Lightweight neural hub dispatching directly to independent specialists | Multi-department inbox, support routing, API fan-out |
| `adaptive` | 4–20 agents | Plans hierarchically and morphs into full P2P mesh during execution bursts | Unpredictable workloads with shifting complexity |

### 4.2 All 3 Queen Strategies

| Queen Type | Responsibility |
|---|---|
| `strategic` | Owns architecture contracts, multi-quarter roadmaps, and milestone decomposition |
| `tactical` | Breaks plans into atomic worker tickets, assigns specialist roles, enforces SLAs |
| `adaptive` | Rebalances queues dynamically, switches frontier LLM tiers mid-flight, self-heals failures |

### 4.3 All 5 Consensus Protocols

| Consensus ID | Mathematical Rule | Fault Tolerance / Guarantee |
|---|---|---|
| `quadratic` | Cost $C(v)=v^2 \implies \text{Power} = \text{sign}(v)\cdot\sqrt{|v|}$ | Anti-Sybil damping prevents single hallucinating worker hijack |
| `byzantine` | PBFT quorum $\ge \lfloor 2n/3 \rfloor + 1$ | Tolerates $f < n/3$ adversarial or hallucinating agents |
| `raft` | Leader commit quorum $\ge \lfloor n/2 \rfloor + 1$ | Strict linearizability (tolerates $f < n/2$ crashes) |
| `gossip-crdt` | LWW-Element-Set lattice join $M_i \sqcup M_j$ | Lock-free Strong Eventual Consistency in `< 2 ms` (`3.1 µs` local IPC) |
| `weighted` | $\text{Score} = 3\cdot v_{\text{queen}} + \sum v_{\text{worker}}$ | Anchors architectural governance with 3× Queen weight |

---

## 5. Neural Mesh (1,541 Programs) & Hebbwise CLI Commands

The unified Nexos Neural Mesh & Hebbwise catalog spans **1,541 programs** (`277` Rust, `1,265` Python):
- **Outside `src/` (`88` Python orchestrators):** `cognitive_solver.py`, `ephemeral_harness.py`, `hebbwise_stream_daemon.py`, `kan_contextual_bandit.py`, `unified_pipeline.py`, `neural_mesh_studio_server.py`, `evomesh_*`
- **`src/` root (`136` Rust + Python core modules):** `src/hebbian.rs`, `src/causal_do_calculus.rs`, `src/causal_router.rs`, `src/asi_core.rs`, `src/compact.rs`, `src/alignment.py`
- **`src/bin/` (`250` compiled Rust binaries):** `b1_exec`, `b14_statemerge`, `brain_export`, `codemem`, `d1_probe`, `d4_addons`, `d7_sona_plus`, `e1_default`, `f2_parallel`, `f2_quant`, `f2_sched`
- **`src/*` (`74` specialized subfolders):** `training` (181), `frontend` (70), `math_research` (67), `business` (53), `hardware` (40), `optim` (36), `graphics` (33), `visuals` (33), `self_improvement` (32), `analytics` (28), `compiler` (27), `economics` (25), `attention` (24), `architecture` (23), `memory` (23), `security` (10), `swarm` (9), `codemem` (8)

### 5.1 Rust `src/bin/*` Commands (inside `C:\Users\mariu\neural-mesh`)

```powershell
# Run core Neural Mesh System 1 execution & state merge binaries
cargo run --release --bin b1_exec
cargo run --release --bin b14_statemerge

# Export portable 5.6 KB federated Hebbian brain checkpoint
cargo run --release --bin brain_export

# Run CodeMem AST indexer & SONA+ continual learning probe
cargo run --release --bin codemem
cargo run --release --bin d7_sona_plus

# Benchmark parallel SPMC zero-copy scheduling & quantization
cargo run --release --bin f2_parallel
cargo run --release --bin f2_quant
cargo run --release --bin f2_sched

# Run default Hebbian + KAN router evaluation harness
cargo run --release --bin e1_default
cargo test --release
```

### 5.2 Python Outside-`src/` & Hebbwise Daemon Commands

```powershell
# Start Hebbwise real-time WAL stream daemon & Hebbian tournament router
python hebbwise_stream_daemon.py

# Run Ephemeral Harness v2 slicer (-64.4% prompt tokens)
python ephemeral_harness.py

# Run MCTS Cognitive Solver & Unified Operating Loop
python cognitive_solver.py
python unified_pipeline.py

# Run KAN Contextual Bandit router & Local AGI Studio API server
python kan_contextual_bandit.py
python neural_mesh_studio_server.py

# Run src/* submodule scripts directly
python -m src.alignment
python -m src.chaos_predictor
```

### 5.3 Live Public API Connectors (`GET /api/neural-mesh/public-data`)

Query any of the **8 live public API connectors** wired to Neural Mesh programs (no extra keys required):

```bash
# 1. Code Engineering (GitHub REST / PyPI / npm / Crates.io)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=github_packages&q=ai+agents"

# 2. Security Verification (OSV.dev Vulnerability DB & NVD CVEs)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=osv_security&q=next"

# 3. Science & Math Research (OpenAlex, arXiv & EuropePMC)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=openalex_science&q=neural+routing"

# 4. Biology & Life Sciences (UniProt, PubMed & ChEMBL)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=uniprot_bio&q=kinase"

# 5. Economics & Finance (Frankfurter FX, World Bank, SEC EDGAR)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=finance_macro"

# 6. Agents, Swarms & Routing (Hugging Face Hub & Tech Signals)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=hf_ai_models&q=qwen"

# 7. Design & Frontend Visuals (MDN Web Docs & W3C Standards)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=web_design_standards&q=css+grid"

# 8. Physics, Robotics & World Knowledge (Wikipedia / Wikidata / Open-Meteo)
curl -sS "$NEXOS_API_URL/api/neural-mesh/public-data?apiId=world_knowledge&q=Artificial_intelligence"
```

---

## 6. 5-Tier RBAC Permissions & Multi-Key Governance Commands

### 6.1 5-Tier Role Permission Matrix (`lib/platform-types.ts`)

| Permission Capability | `owner` | `admin` | `architect` (Agent Architect) | `operator` | `viewer` (Viewer / Auditor) |
|---|:---:|:---:|:---:|:---:|:---:|
| Manage Billing & Legal/ZDR (`manageBilling`) | Yes | No | No | No | No |
| Manage Team & All Keys (`manageTeamAndAllKeys`) | Yes | Yes | No | No | No |
| Create Own Scoped API Key (`createOwnApiKey`) | Yes | Yes | Yes | Yes | No |
| Create & Train Agents (`createAndTrainAgents`) | Yes | Yes | Yes | No | No |
| Approve High / Critical Risk (`approveCriticalActions`) | Yes | Yes | No | No | No |
| Approve Low / Medium Ops (`approveOperationalActions`) | Yes | Yes | Yes | Yes | No |
| Chat & Invoke Agents (`chatAndInvokeAgents`) | Yes | Yes | Yes | Yes | No |
| Write CRDT Shared Memory (`writeSharedMemory`) | Yes | Yes | Yes | No | No |
| View Telemetry, Costs & Audits (`viewLiveTelemetryAndCosts`) | Yes | Yes | Yes | Yes | Yes |

### 6.2 Multi-Key & Team Governance API Commands (`POST /api/dashboard/state`)

```bash
# Mint a role-scoped API key with a hard monthly spend cap
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"create_api_key","name":"CI Architect Key","role":"architect","monthlySpendCapUsd":500,"clientHint":"GitHub Actions"}'

# Revoke a compromised or rotated key (Owner/Admin only)
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"revoke_api_key","id":"key_abc123"}'

# Invite a team member with an exact RBAC tier
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"add_member","name":"Alex Rivera","email":"alex@company.com","role":"operator"}'

# Promote/demote or remove a team member
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"update_member_role","id":"mem_1234","role":"architect"}'

curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"remove_member","id":"mem_1234"}'
```

---

## 7. Dashboard Control Plane, ZIP Code Export & Legal / Engram Management

### 7.1 ZIP Code Bundle Download URLs (With Harness vs. Standalone)

Every deployed Agent, Swarm, or Hive-Mind can be exported as a runnable ZIP archive (or JSON file preview) from `GET /api/agents/<AGENT_ID>/download`:

```bash
# 1. TypeScript Bundle WITH Neural Mesh Ephemeral Harness v2 (AGENT.md + HARNESS.md + mcp.json + src/agent.ts)
curl -sS -b cookies.txt -o agent-with-harness-ts.zip \
  "$NEXOS_API_URL/api/agents/<AGENT_ID>/download?mode=with-harness&lang=ts"

# 2. Python Bundle WITH Neural Mesh Ephemeral Harness v2
curl -sS -b cookies.txt -o agent-with-harness-py.zip \
  "$NEXOS_API_URL/api/agents/<AGENT_ID>/download?mode=with-harness&lang=py"

# 3. Standalone Zero-Harness TypeScript Bundle (zero platform dependencies)
curl -sS -b cookies.txt -o agent-standalone-ts.zip \
  "$NEXOS_API_URL/api/agents/<AGENT_ID>/download?mode=standalone&lang=ts"

# 4. Standalone Zero-Harness Python Bundle
curl -sS -b cookies.txt -o agent-standalone-py.zip \
  "$NEXOS_API_URL/api/agents/<AGENT_ID>/download?mode=standalone&lang=py"

# 5. Inspect generated file tree as JSON without downloading ZIP
curl -sS -b cookies.txt \
  "$NEXOS_API_URL/api/agents/<AGENT_ID>/download?mode=with-harness&lang=ts&format=preview"
```

### 7.2 Approvals & Real-Time Chat Workflows

```bash
# Queue an approval from Dashboard or CI
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"create_approval","agentId":"<AGENT_ID>","title":"Deploy v2.4 to prod","actionType":"deploy","riskLevel":"critical","summary":"All 400 evals passed","estimatedCostUsd":0}'

# Approve or reject a pending request (high/critical requires Admin or Owner)
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"resolve_approval","id":"apr_1234abcd","decision":"approved","note":"Verified rollback plan"}'

# Send a real-time chat command to any agent or Neural Mesh Core (synced to nexos_agent_inbox)
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"send_chat","agentId":"<AGENT_ID>","content":"Pause refund batch and inspect failed webhook signatures"}'
```

### 7.3 Legal, Zero Data Retention (ZDR) & Cognitive Engram Opt-Out / Purge Controls

Organizations operating under **SOC 2 Type II, HIPAA BAA, SOX-404, GDPR, or EU AI Act** controls can opt out of Reflex Cache engram persistence, enforce inline PII scrubbing, and run sovereign Zero Data Retention (ZDR) deployments:

```bash
# 1. Opt out of Reflex Cache engram reuse & enforce strict inline PII redaction + spend cap
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"update_routing","reflexCacheEnabled":false,"piiRedactionEnabled":true,"monthlyBudgetCapUsd":2500}'

# 2. Enforce Zero Data Retention (ZDR) & Air-Gapped Engram Isolation in Enterprise Kubernetes
helm upgrade --install nexos-enterprise oci://registry.internal.corp/nexos/control-plane \
  --namespace nexos-sovereign --create-namespace \
  --set compliance.zeroDataRetention=true \
  --set compliance.engramOptOut=true \
  --set compliance.hipaaAuditReceipts=true \
  --set network.airGapped=true

# 3. Export signed JSONL governance & approval audit trail (SHA-256 receipts)
nexos govern audit export --from 2026-01-01 --format jsonl --verify-signatures

# 4. Purge workspace engrams / tombstone specific CRDT memory keys
nexos memory purge --workspace "$NEXOS_WORKSPACE_ID" --confirm
```

> **Sovereign Data Guarantee:** Customer source code, SOP corpora, and Cognitive Engrams are isolated per workspace ABAC namespace and are never used to train third-party foundation models.

---

## 8. Live Swarm Streaming, Dynamic Editor Slash Commands, 5 New MCP Tools (21 Total) & BYOK LLM APIs

### 8.1 The 5 Newly Added Cloud MCP Tools (21 Live MCP Tools Total)

Alongside the original 16 Cloud MCP tools in Section 2, `nexos-cloud-mcp v2.3.0` exposes **5 additional live tools** (**21 live MCP tools total**) for launching dashboard-created agents by slash slug, streaming live swarm worker steps & USD costs, bidirectional dashboard steering, inspecting BYOK LLM connections, and auditing custom RBAC tiers:

| # | Exact MCP Tool Name | Required Arguments | Optional Arguments | Min RBAC Role | Purpose |
|---|---|---|---|---|---|
| 17 | `nexos_list_permissions` | *(none)* | *(none)* | Viewer+ | Inspect workspace custom permission tiers, custom capabilities, MCP tool gates, and team roster |
| 18 | `nexos_run_agent` | `task` | `command`, `agent_id`, `origin_editor`, `preferred_provider`, `execute_with_connected_llm` | **Operator+** (`chatAndInvokeAgents`) | Launch any dashboard Agent, Swarm, or Hive-Mind by `/nexos:<slug>`, name, or ID, create a live tracked run, and optionally execute via a linked BYOK LLM API |
| 19 | `nexos_swarm_report_step` | `run_id`, `worker_name`, `action` | `detail`, `model`, `worker_status`, `run_status`, `prompt_tokens`, `completion_tokens`, `cost_usd`, `saved_usd`, `engram_hit` | Viewer+ | Stream real-time worker progress, status, token counts, and USD cost/savings directly to the Nexos Dashboard |
| 20 | `nexos_swarm_communicate` | *(none)* | `run_id`, `reply`, `worker_name` | Viewer+ | Bidirectional live bridge: pull user steering messages, pause/resume commands, and approvals from the Dashboard, and optionally post a worker reply back |
| 21 | `nexos_list_llm_providers` | *(none)* | *(none)* | Viewer+ | Check which BYOK LLM provider APIs are connected, enabled, and verified in your workspace (raw keys are never returned) |

#### Copy-Paste JSON-RPC 2.0 Payloads (Tools #17–#21)

```json
// 17. nexos_list_permissions
{
  "jsonrpc": "2.0",
  "id": 117,
  "method": "tools/call",
  "params": { "name": "nexos_list_permissions", "arguments": {} }
}
```

```json
// 18. nexos_run_agent (RBAC: Operator+)
{
  "jsonrpc": "2.0",
  "id": 118,
  "method": "tools/call",
  "params": {
    "name": "nexos_run_agent",
    "arguments": {
      "command": "full-stack-product-swarm",
      "origin_editor": "Antigravity",
      "task": "Audit checkout webhook idempotency and patch race conditions",
      "preferred_provider": "gemini",
      "execute_with_connected_llm": true
    }
  }
}
```

```json
// 19. nexos_swarm_report_step
{
  "jsonrpc": "2.0",
  "id": 119,
  "method": "tools/call",
  "params": {
    "name": "nexos_swarm_report_step",
    "arguments": {
      "run_id": "run_8f12ab90",
      "worker_name": "Security Auditor",
      "action": "Verified Stripe webhook signature check & replay protection",
      "detail": "Added timing-safe HMAC verification and deterministic idempotency index.",
      "model": "claude-sonnet-4-20250514",
      "worker_status": "working",
      "run_status": "running",
      "prompt_tokens": 640,
      "completion_tokens": 310,
      "cost_usd": 0.0066,
      "saved_usd": 0.0412,
      "engram_hit": false
    }
  }
}
```

```json
// 20. nexos_swarm_communicate
{
  "jsonrpc": "2.0",
  "id": 120,
  "method": "tools/call",
  "params": {
    "name": "nexos_swarm_communicate",
    "arguments": {
      "run_id": "run_8f12ab90",
      "worker_name": "Queen Coordinator",
      "reply": "Received steering instruction — switching Worker 2 to Gemini 2.5 Flash for test generation."
    }
  }
}
```

```json
// 21. nexos_list_llm_providers
{
  "jsonrpc": "2.0",
  "id": 121,
  "method": "tools/call",
  "params": { "name": "nexos_list_llm_providers", "arguments": {} }
}
```

### 8.2 The 3 New Cloud MCP Resources (7 Live Resources Total)

In addition to `nexos://agents`, `nexos://shared-memory`, `nexos://approvals`, and `nexos://neural-mesh-programs`, Cloud MCP now serves **3 new JSON resources** (**7 live resources total**):

| URI | Purpose |
|---|---|
| `nexos://permissions` | Live workspace RBAC permission tiers, custom capabilities, MCP tool gates, and team members |
| `nexos://swarm-runs` | Every active and recent editor-started swarm run with worker statuses, step logs, tokens, and real-time USD cost |
| `nexos://llm-providers` | Status, default models, call counts, spend, and verification state of connected BYOK LLM providers (secrets masked) |

```bash
# Read live swarm runs & real-time costs
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $NEXOS_API_KEY" \
  -d '{"jsonrpc":"2.0","id":203,"method":"resources/read","params":{"uri":"nexos://swarm-runs"}}'

# Read connected BYOK LLM providers
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $NEXOS_API_KEY" \
  -d '{"jsonrpc":"2.0","id":204,"method":"resources/read","params":{"uri":"nexos://llm-providers"}}'

# Read custom RBAC permission tiers & capabilities
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $NEXOS_API_KEY" \
  -d '{"jsonrpc":"2.0","id":205,"method":"resources/read","params":{"uri":"nexos://permissions"}}'
```

### 8.3 Dynamic Per-Agent Editor Slash Commands & MCP `prompts/list`

Every Agent, Swarm, or Hive-Mind deployed in **Dashboard → Build Studio** automatically receives a deterministic command slug (`<slug>`, e.g. `full-stack-product-swarm`), a dedicated editor slash command, a live MCP prompt, and pre-wired editor command files inside every downloaded ZIP bundle:

| Surface | Format / File Path | How It Works |
|---|---|---|
| **Dedicated Editor Slash Command** | `/nexos:<slug>` | Copy in 1 click from **Build Studio → Train & Code Export** and run directly in your AI editor |
| **Dynamic Cloud MCP Prompt** | `run_<slug_with_underscores>` | Automatically listed by `prompts/list` (alongside core prompts `orchestrate_nexos_swarm`, `nexos_swarm`, and `nexos_hive`) and hydrated via `prompts/get` with `{ "task": "..." }` |
| **Direct MCP Tool Invocation** | `nexos_run_agent({ "command": "<slug>", "origin_editor": "Antigravity", "task": "..." })` | Works in any MCP client (Antigravity, Cursor, Claude Code, Codex, VS Code) without extra local files |
| **Antigravity Command (ZIP)** | `.antigravity/commands/<slug>.md` | Drop into your repo to expose `/<slug>` in Antigravity with live dashboard streaming instructions |
| **Claude Code Command (ZIP)** | `.claude/commands/<slug>.md` | Native Claude Code project slash command wired to `nexos_run_agent` + `nexos_swarm_report_step` |
| **Cursor Rule (ZIP)** | `.cursor/rules/<slug>.mdc` | Cursor `.mdc` rule that binds `/<slug>` to `nexos_run_agent(origin_editor="Cursor")` and `nexos_swarm_communicate` |

```bash
# Discover all core + dynamic per-agent MCP prompts for your authenticated workspace
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $NEXOS_API_KEY" \
  -d '{"jsonrpc":"2.0","id":206,"method":"prompts/list","params":{}}'

# Hydrate a dynamic per-agent prompt (e.g. run_full_stack_product_swarm)
curl -sS -X POST "$NEXOS_MCP_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $NEXOS_API_KEY" \
  -d '{"jsonrpc":"2.0","id":207,"method":"prompts/get","params":{"name":"run_full_stack_product_swarm","arguments":{"task":"Harden billing webhooks and add regression tests"}}}'
```

### 8.4 Connecting BYOK LLM Provider APIs

Link your own provider API keys in **Dashboard → Connect Editors & LLMs (`/dashboard/setup#llm-providers`)** or via `POST /api/dashboard/state` to execute live turns from **Real-Time Chat**, **Live Swarm Steering**, and **`nexos_run_agent`** with automatic per-token cost tracking and flagship savings attribution:

| Provider ID | Provider Name | Key Prefix | Default Model | Default Base URL |
|---|---|---|---|---|
| `gemini` | Google Gemini API | `AIza...` | `gemini-2.5-flash` | `https://generativelanguage.googleapis.com/v1beta` |
| `anthropic` | Anthropic Claude API | `sk-ant-...` | `claude-sonnet-4-20250514` | `https://api.anthropic.com/v1` |
| `openai` | OpenAI & Codex API | `sk-proj-...` / `sk-...` | `gpt-4o-mini` (`codex-mini-latest`, `gpt-4o`, `o3-mini`) | `https://api.openai.com/v1` |
| `xai` | xAI Grok API | `xai-...` | `grok-3-mini` | `https://api.x.ai/v1` |
| `deepseek` | DeepSeek API | `sk-...` | `deepseek-chat` | `https://api.deepseek.com/v1` |
| `openrouter` | OpenRouter Gateway | `sk-or-v1-...` | `google/gemini-2.5-flash` | `https://openrouter.ai/api/v1` |
| `ollama` | Local Ollama / OpenAI-Compatible | *(Optional)* | `qwen2.5-coder:14b` | `http://127.0.0.1:11434/v1` |

```bash
# 1. Connect & live-verify a BYOK LLM provider (e.g., Google Gemini API)
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"connect_llm_provider","providerId":"gemini","apiKey":"AIza...","defaultModel":"gemini-2.5-flash","verifyNow":true}'

# 2. Re-test an already linked provider connection
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"test_llm_provider","providerId":"gemini"}'

# 3. Enable/disable or remove a connected provider
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"toggle_llm_provider","providerId":"gemini"}'

curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"remove_llm_provider","providerId":"gemini"}'

# 4. Route a Real-Time Chat turn through a specific linked provider (or omit for Auto Neural Mesh Routing)
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"send_chat","agentId":"neural-mesh","content":"Summarize open security hazards","preferredProvider":"anthropic"}'
```

### 8.5 Live Real-Time Swarm Cost, Activity Streaming & Bidirectional Steering

When an editor launches a swarm via `nexos_run_agent` or `nexos_swarm_dispatch` (or from the Dashboard via `start_swarm_run`), the Dashboard automatically switches to a **4-second real-time telemetry cadence** and displays every active worker's task, status, prompt/completion tokens, live USD spend, and savings vs. static flagship baselines:

1. **Launch:** Editor calls `nexos_run_agent` or `nexos_swarm_dispatch` → receives `run_id` (e.g. `run_8f12ab90`).
2. **Stream Steps & Costs:** Each worker calls `nexos_swarm_report_step(run_id, worker_name, action, model, prompt_tokens, completion_tokens, cost_usd, saved_usd)` → Dashboard updates live cost ledgers & step feeds immediately.
3. **Steer & Communicate in Real Time:**
   - From **Dashboard → Approvals & Chat**, select the live `run_...` under **Live Active Swarms (Connected via MCP)**, choose `Auto (Neural Mesh Routed)` or any linked BYOK provider, and send a steering command (`steer_swarm_run`).
   - From the editor swarm, poll `nexos_swarm_communicate(run_id)` to pull unread steering messages, pause/resume state, and resolved approvals — or pass `reply` to stream a live response back into the Dashboard chat thread.

```bash
# Start a tracked swarm run directly from the Dashboard API
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"start_swarm_run","agentId":"<AGENT_ID>","objective":"Audit API routes and add integration tests","preferredProvider":"openai"}'

# Steer an active editor-started swarm in real time (delivered via nexos_swarm_communicate)
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"steer_swarm_run","runId":"run_8f12ab90","message":"Prioritize webhook replay tests before UI changes","preferredProvider":"gemini"}'

# Pause, resume, or complete an active swarm run from the Dashboard
curl -sS -X POST "$NEXOS_API_URL/api/dashboard/state" \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"action":"control_swarm_run","runId":"run_8f12ab90","command":"pause"}'
```
