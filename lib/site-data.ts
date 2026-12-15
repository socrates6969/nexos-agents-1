export interface ProductFeature {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  metricLabel: string;
  metricValue: string;
}

export interface ProductSpec {
  slug: string;
  category: "platform" | "oss";
  badge: string;
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  diagramType:
    | "engine"
    | "observability"
    | "evaluation"
    | "sandboxes"
    | "agent-server"
    | "managed-agents"
    | "fleet"
    | "llm-gateway"
    | "langchain"
    | "langgraph"
    | "deep-agents";
  neuralMeshEdge: {
    title: string;
    summary: string;
    stats: { label: string; value: string }[];
  };
  features: ProductFeature[];
  codePython: string;
  codeTypeScript: string;
  faqs: { q: string; a: string }[];
}

export const PRODUCTS: Record<string, ProductSpec> = {
  "langsmith/engine": {
    slug: "langsmith/engine",
    category: "platform",
    badge: "Nexos Engine (LangSmith Engine Parity+)",
    headline: "Your proactive agent engineer",
    subheadline:
      "Nexos Engine finds production agent issues automatically, runs continuous red teaming, writes verified prompt and code fixes, and evolves Neural Mesh synapses without catastrophic forgetting.",
    primaryCta: { label: "Read Engine docs", href: "/docs/langsmith/engine" },
    secondaryCta: { label: "See 9-model proof", href: "/docs/dynamic-routing" },
    diagramType: "engine",
    neuralMeshEdge: {
      title: "Beyond Reactive PR Fixes: Anticipatory Causal Hazard Prevention",
      summary:
        "While traditional platforms wait for production failures to pile up before suggesting a PR, Nexos Engine pairs continuous trace clustering with Neural Mesh's Structural Causal Model (ObstaclePredictor) and Elastic Weight Consolidation (EWC) so fixes propagate across your entire fleet in 3.1 µs.",
      stats: [
        { label: "Hazard Pre-Check", value: "< 1 ms" },
        { label: "Regression Protection", value: "K-FAC EWC" },
        { label: "Fleet Propagation", value: "3.1 µs IPC" },
      ],
    },
    features: [
      {
        eyebrow: "Automated Detection",
        title: "Automatically detect agent issues & red-team edge cases",
        description:
          "Cluster millions of production traces into root-cause failure patterns, synthesize adversarial red-team test cases, and surface silent regressions before customers escalate.",
        bullets: [
          "Semantic failure clustering across multi-step tool call chains",
          "Automated red teaming for prompt injection, data exfiltration, and policy drift",
          "Causal root-cause attribution pinpointing exact prompts, tools, or model versions",
        ],
        metricLabel: "Escalation Reduction",
        metricValue: "-90%",
      },
      {
        eyebrow: "Self-Evolving Fixes",
        title: "Review, approve, and ship verified prompt & code fixes fast",
        description:
          "Generate targeted diffs, validate them against offline regression datasets and formal unit tests, and consolidate verified solutions into shared Neural Mesh engrams.",
        bullets: [
          "Generates GitHub PRs and prompt diffs backed by pairwise experiment proof",
          "Consolidates verified heuristics into collective agent memory automatically",
          "Zero catastrophic forgetting via Kronecker-Factored Fisher regularization",
        ],
        metricLabel: "Eval Feedback Speed",
        metricValue: "8.7x faster",
      },
    ],
    codePython: `from nexos.langchain_bridge import NeuralMeshLangChainMiddleware

# Attach proactive hazard prevention + self-evolving consolidation to any agent
mesh = NeuralMeshLangChainMiddleware()
prep = mesh.prepare_ephemeral_prompt(
    task_id="billing_reconcile_42",
    user_prompt="Transfer $0.30 from account A to B with idempotent locking",
    monolithic_system_prompt=FULL_ENTERPRISE_PROMPT,
    all_tools=ALL_15_TOOLS,
)
# Anticipates HZ-CONC-02 deadlocks & HZ-FIN-01 float drift BEFORE LLM call (-64.4% prompt tokens)
print(prep["detected_hazards"], prep["prompt_reduction_pct"])`,
    codeTypeScript: `import { NexosEngine } from "@nexos/sdk";

const engine = new NexosEngine({ project: "prod-billing-agents", neuralMesh: true });

// Continuously cluster traces, run automated red teaming, and propose verified fixes
const report = await engine.analyzeFailures({
  window: "24h",
  redTeamSuites: ["prompt-injection", "race-conditions", "asc606-cutoff"],
  consolidateEngrams: true,
});
console.log(report.proposedFixes, report.synapticUpdates);`,
    faqs: [
      {
        q: "How does Nexos Engine differ from LangSmith Engine?",
        a: "Nexos Engine delivers full parity on trace clustering, automated red teaming, and PR fix generation, while adding pre-execution Structural Causal Model hazard guards (HZ-FIN-01, HZ-CONC-02, HZ-SEC-03) and 3.1 µs Hebbian engram consolidation so peer agents stop making the mistake immediately.",
      },
      {
        q: "Does Engine work with existing LangChain and LangGraph agents?",
        a: "Yes. Drop in our Apache-2.0 3-line NeuralMeshLangChainMiddleware or OpenTelemetry callback handler without rewriting your graph topology.",
      },
    ],
  },
  "langsmith/observability": {
    slug: "langsmith/observability",
    category: "platform",
    badge: "Nexos Observability",
    headline: "Know what your agents are really doing",
    subheadline:
      "End-to-end distributed tracing, token and cost attribution, live production alerts, and synaptic routing visibility for every LLM call, tool invocation, and subagent handoff.",
    primaryCta: { label: "Read observability docs", href: "/docs/langsmith/observability" },
    secondaryCta: { label: "View pricing", href: "/pricing" },
    diagramType: "observability",
    neuralMeshEdge: {
      title: "Full Visibility Into Token Savings & Collective Memory Hits",
      summary:
        "Track not just raw LLM spend, but exact Ephemeral Harness prompt compression percentages, 3.1 µs Reflex Cache hits (0-token resolutions), and Zero-Copy Memory Bus transfers across your fleet.",
      stats: [
        { label: "Ingestion Overhead", value: "< 1.5 ms" },
        { label: "Protocol Standard", value: "OpenTelemetry" },
        { label: "Retention Modes", value: "14d / 400d / ZDR" },
      ],
    },
    features: [
      {
        eyebrow: "Agent Tracing",
        title: "Find failures fast with deep span waterfalls",
        description:
          "Inspect every step of multi-turn, multi-agent trajectories — inputs, outputs, latency, prompt tokens, completion tokens, hazard flags, and tool exceptions in one unified view.",
        bullets: [
          "Native OpenTelemetry ingestion with W3C TraceContext propagation",
          "Apache-2.0 framework-agnostic SDKs for Python, TypeScript, Go, and Rust",
          "Side-by-side comparison of monolithic vs ephemeral harness token footprint",
        ],
        metricLabel: "MTTR Reduction",
        metricValue: "-80%",
      },
      {
        eyebrow: "Production Insights",
        title: "Cut through the noise in production",
        description:
          "Build real-time dashboards for P50/P99 latency, token burn by tenant, perceived error rates, and cache hit ratios with Slack/PagerDuty alerting.",
        bullets: [
          "Custom cost, latency, and quality monitors per agent or customer workspace",
          "Automated PII scrubbing and zero-data-retention modes for regulated industries",
          "Bulk export to ClickHouse, BigQuery, Snowflake, and S3 Parquet",
        ],
        metricLabel: "Trace Scale",
        metricValue: "100M+ / day",
      },
    ],
    codePython: `import os
os.environ["NEXOS_TRACING"] = "true"
os.environ["NEXOS_API_URL"] = "https://nexos-agents-1.vercel.app"
os.environ["NEXOS_PROJECT"] = "customer-triage-prod"

from nexos.tracer import trace_agent

@trace_agent(capture_mesh_metrics=True)
def run_support_agent(ticket_id: str, query: str):
    # Automatically emits OTel spans, token counts, and Neural Mesh cache telemetry
    return graph.invoke({"ticket_id": ticket_id, "query": query})`,
    codeTypeScript: `import { traceable } from "@nexos/sdk/trace";

export const runSupportAgent = traceable(
  async (ticketId: string, query: string) => {
    return await agentGraph.invoke({ ticketId, query });
  },
  { name: "support_agent", captureNeuralMesh: true }
);`,
    faqs: [
      {
        q: "Does Nexos Observability support OpenTelemetry?",
        a: "Yes. Every trace conforms to OpenTelemetry GenAI semantic conventions and integrates natively with Datadog, Grafana, and Prometheus.",
      },
      {
        q: "Can we deploy Observability inside our own VPC?",
        a: "Yes. Enterprise plans ($3,520/mo annual · $4,400/mo) support Hybrid BYOC and 100% air-gapped Kubernetes Helm deployments with Zero Data Retention.",
      },
    ],
  },
  "langsmith/evaluation": {
    slug: "langsmith/evaluation",
    category: "platform",
    badge: "Nexos Evaluation",
    headline: "Continuously improve agent quality",
    subheadline:
      "Evaluate prompts, models, and agent harnesses offline in CI and online in production with pairwise experiments, annotation queues, deterministic verifiers, and Hebbwise prequential tournaments.",
    primaryCta: { label: "Explore eval docs", href: "/docs/langsmith/evaluation" },
    secondaryCta: { label: "Live 9-model evals", href: "/docs/dynamic-routing" },
    diagramType: "evaluation",
    neuralMeshEdge: {
      title: "Evaluations That Automatically Make Your Agents Smarter",
      summary:
        "Traditional evals stop at a dashboard score. Nexos connects every passing test and human annotation directly to Hebbwise's prequential tournament and Neural Mesh K-FAC EWC weights — turning evaluation runs into permanent capability upgrades.",
      stats: [
        { label: "Eval Modes", value: "Offline + Online" },
        { label: "Code Verifiers", value: "Sandboxed Exec" },
        { label: "Feedback Loop", value: "Hebbwise EWC" },
      ],
    },
    features: [
      {
        eyebrow: "Systematic Testing",
        title: "Evaluate your agent's performance before every merge",
        description:
          "Build golden datasets directly from production traces, run pairwise A/B experiments across any LLM or harness version, and gate CI/CD merges on objective metrics.",
        bullets: [
          "Executable code, JSON schema, SQL, and invariant assertion evaluators",
          "Tuned LLM-as-a-judge evaluators calibrated against human expert scores",
          "Compare dynamic 5-tier routing head-to-head against static GPT-6.3 Astra or Claude Opus 5.5 baselines",
        ],
        metricLabel: "CI Iteration Velocity",
        metricValue: "8.7x",
      },
      {
        eyebrow: "Human-in-the-Loop",
        title: "Gather expert feedback via Annotation Queues",
        description:
          "Route low-confidence or high-stakes agent trajectories to domain experts (lawyers, clinicians, auditors) and convert their corrections into reusable training engrams.",
        bullets: [
          "Structured rubrics, multi-reviewer consensus, and blind pairwise grading",
          "One-click promotion from human correction to permanent Neural Mesh memory",
          "Dataset versioning with full cryptographic audit lineage",
        ],
        metricLabel: "Quality Lift",
        metricValue: "+25% pass rate",
      },
    ],
    codePython: `from nexos.eval import evaluate, Dataset

results = evaluate(
    target=my_neural_mesh_agent,
    data=Dataset("ledger-concurrency-v2"),
    evaluators=["unit_test_exec", "decimal_invariant", "token_budget_guard"],
    consolidate_winners=True,  # Feeds winning trajectories back into Neural Mesh
)
print(results.summary())`,
    codeTypeScript: `import { evaluate } from "@nexos/sdk/eval";

const experiment = await evaluate(myAgent, {
  dataset: "production-triage-golden-500",
  evaluators: ["jsonSchema", "hazardCoverage", "latencyUnder500ms"],
  compareAgainst: "baseline-stateless-v1",
});`,
    faqs: [
      {
        q: "How are evaluations metered across plans?",
        a: "Deterministic code, schema, and invariant verifiers execute locally inside your harness at zero surcharge. Managed trace-backed evaluations draw transparently from your included monthly trace allowance (50K on Builder $79/mo annual · $99/mo, 250K on Growth Team $159/seat annual · $199/seat, 1.5M on Scale $559/mo annual · $699/mo) with zero markup on BYOK judge tokens.",
      },
    ],
  },
  "langsmith/sandboxes": {
    slug: "langsmith/sandboxes",
    category: "platform",
    badge: "Nexos Sandboxes",
    headline: "Give agents a secure computer",
    subheadline:
      "Execute untrusted agent-generated code, shell commands, browsers, and test suites inside sub-second isolated Firecracker MicroVM sandboxes with zero idle cost.",
    primaryCta: { label: "Deploy a sandbox", href: "/docs/langsmith/deploy-overview" },
    secondaryCta: { label: "Calculate ROI", href: "/pricing#calculator" },
    diagramType: "sandboxes",
    neuralMeshEdge: {
      title: "Ephemeral Harness + Isolated MicroVM = Zero Pollution",
      summary:
        "Every sandbox pairs hardware-level isolation with Neural Mesh's Two-Tier Ephemeral Harness Lifecycle: execute untrusted code, run property fuzzers, extract verified invariants, and cryptographically scrub the VM upon exit.",
      stats: [
        { label: "Cold Start", value: "< 450 ms" },
        { label: "Isolation", value: "Firecracker VM" },
        { label: "Billing Granularity", value: "Per-second" },
      ],
    },
    features: [
      {
        eyebrow: "Zero-Trust Execution",
        title: "Run untrusted code safely at massive concurrency",
        description:
          "Each agent task receives a dedicated kernel, ephemeral filesystem, deterministic network egress policy, and CPU/RAM quotas — eliminating container breakout risks.",
        bullets: [
          "Hardware-virtualized isolation with strict domain allowlists",
          "Snapshot and clone warm repository environments in milliseconds",
          "Built-in Python, Node.js, Rust, Go, and headless Chromium toolchains",
        ],
        metricLabel: "Concurrent VMs",
        metricValue: "10,000+",
      },
      {
        eyebrow: "Sub-Second Velocity",
        title: "Sub-second starts with transparent per-second execution",
        description:
          "Scale from zero to thousands of parallel sandboxes for repo training, SWE-bench verification, or live data analysis without paying for idle clusters.",
        bullets: [
          "Included on Growth Team ($159/seat annual · $199/seat), Scale ($559/mo annual · $699/mo), and Enterprise tiers",
          "Automatic idle hibernation and instant state resume with $0 idle compute waste",
          "Direct streaming stdout/stderr to Nexos Observability traces",
        ],
        metricLabel: "Idle Waste",
        metricValue: "$0.00",
      },
    ],
    codePython: `from nexos.sandboxes import Sandbox

with Sandbox.create(template="python-rust-3.12", network="restricted") as box:
    box.files.write("/workspace/test_ledger.py", generated_code)
    res = box.exec("pytest -q /workspace/test_ledger.py")
    print("Exit:", res.exit_code, "Duration:", res.duration_ms, "ms")`,
    codeTypeScript: `import { Sandbox } from "@nexos/sdk/sandboxes";

const box = await Sandbox.create({ template: "node-22-playwright", ttlSec: 300 });
const result = await box.exec("npm test");
await box.destroy();`,
    faqs: [
      {
        q: "How quickly do Nexos Sandboxes boot?",
        a: "Warm template snapshots boot in under 450ms, enabling real-time code execution inside interactive user chat loops.",
      },
    ],
  },
  "langsmith/agent-server": {
    slug: "langsmith/agent-server",
    category: "platform",
    badge: "Nexos Agent Server",
    headline: "Run agents at scale",
    subheadline:
      "Purpose-built stateful agent infrastructure with 30+ Assistants, Threads, Runs, Crons, and MCP APIs, horizontal autoscaling, scale-to-zero, and built-in Neural Mesh shared memory.",
    primaryCta: { label: "Deploy Agent Server", href: "/docs/langsmith/deploy-overview" },
    secondaryCta: { label: "Estimate usage", href: "/pricing#calculator" },
    diagramType: "agent-server",
    neuralMeshEdge: {
      title: "Collective Memory Across Horizontally Scaled Workers",
      summary:
        "Standard serverless agent servers isolate every worker container. Nexos Agent Server bridges every worker with a 3.1 µs Zero-Copy Shared Memory Bus and federated 5.6 KB Hebbian router state synchronization so every replica learns from every other replica.",
      stats: [
        { label: "API Surface", value: "30+ Endpoints" },
        { label: "Scaling", value: "0 → 10K Agents" },
        { label: "Protocols", value: "SSE / MCP / gRPC" },
      ],
    },
    features: [
      {
        eyebrow: "Real-World Agent APIs",
        title: "APIs built for bursty, stateful, long-running agents",
        description:
          "Handle double-texting, human interrupts, background cron jobs, token-by-token SSE streaming, and multi-hour checkpointed threads out of the box.",
        bullets: [
          "30+ production APIs covering Assistants, Threads, Runs, Store, and Crons",
          "Expose any deployed agent natively via Streamable HTTP MCP (/api/mcp)",
          "1-click GitHub deploy with serverless scale-to-zero or dedicated clusters",
        ],
        metricLabel: "API Compatibility",
        metricValue: "100% LangGraph",
      },
      {
        eyebrow: "Org-Wide Infrastructure",
        title: "Align agent deployment across every engineering squad",
        description:
          "Standardize authentication, RBAC, Postgres checkpointing, and Redis streaming across Cloud SaaS, Hybrid BYOC, and Self-Hosted Kubernetes.",
        bullets: [
          "Serverless scale-to-zero Agent Server included across Builder ($79/mo annual · $99/mo) and all commercial plans",
          "Dedicated HA pools with 99.95% (Scale) and 99.99% (Enterprise) uptime SLAs",
          "Built-in Studio visual debugger connected to live threads",
        ],
        metricLabel: "P99 Routing Latency",
        metricValue: "< 2 ms",
      },
    ],
    codePython: `import os
from nexos.client import AgentServerClient

client = AgentServerClient(
    url=os.environ.get("NEXOS_API_URL", "https://nexos-agents-1.vercel.app"),
    api_key=os.environ["NEXOS_API_KEY"],
)
thread = client.threads.create(metadata={"org": "fintech-core"})
for event in client.runs.stream(
    thread_id=thread["thread_id"],
    assistant_id="billing-auditor-mesh",
    input={"prompt": "Audit Q4 ASC-606 deferred schedules"},
):
    print(event.event, event.data)`,
    codeTypeScript: `import { AgentServerClient } from "@nexos/sdk";

const client = new AgentServerClient({
  apiUrl: process.env.NEXOS_API_URL ?? "https://nexos-agents-1.vercel.app",
  apiKey: process.env.NEXOS_API_KEY!,
});
const stream = client.runs.stream(threadId, "billing-auditor-mesh", {
  input: { prompt: "Reconcile Stripe webhook retries" },
  streamMode: "messages",
});`,
    faqs: [
      {
        q: "Can I migrate an existing LangGraph deployment to Nexos Agent Server?",
        a: "Yes. Nexos Agent Server supports the standard `langgraph.json` manifest and Assistants/Threads/Runs API contract with zero code rewrites.",
      },
    ],
  },
  "langsmith/managed-agents": {
    slug: "langsmith/managed-agents",
    category: "platform",
    badge: "Nexos Managed Agents",
    headline: "The simplest way to build and deploy persistent agents",
    subheadline:
      "Go from natural language spec or repository URL to a persistent, self-evolving production agent with built-in memory, sandbox, MCP tools, and Neural Mesh acceleration — zero boilerplate.",
    primaryCta: { label: "Read Domain Trainer docs", href: "/docs/domain-trainer" },
    secondaryCta: { label: "Read deploy architecture", href: "/docs/langsmith/deploy-overview" },
    diagramType: "managed-agents",
    neuralMeshEdge: {
      title: "Persistent Agents That Get Faster & Cheaper Every Single Week",
      summary:
        "Every Managed Agent ships with its own dedicated Ephemeral Harness, long-horizon HTN supervisor, and self-evolving engram store. The more tasks it solves, the lower its latency and token bill drop.",
      stats: [
        { label: "Setup Time", value: "< 60 sec" },
        { label: "Memory Durability", value: "Multi-Month" },
        { label: "Token Decay", value: "-88% by Run 10" },
      ],
    },
    features: [
      {
        eyebrow: "Zero-Infra Persistence",
        title: "Long-lived memory, schedules, and tool auth handled automatically",
        description:
          "Managed Agents remember context across weeks, wake up on webhooks or cron schedules, pause cleanly for human approval, and recover automatically from API outages.",
        bullets: [
          "Built-in episodic + semantic memory with K-FAC EWC retention guarantees",
          "One-click OAuth & Remote MCP connectors for GitHub, Slack, Linear, Postgres, and Jira",
          "Automatic self-healing retries on HTTP 429, schema drift, or logic faults",
        ],
        metricLabel: "Infra Boilerplate",
        metricValue: "0 lines",
      },
      {
        eyebrow: "Domain Specialization",
        title: "Train persistent agents on your repos, research, and company SOPs",
        description:
          "Point a Managed Agent at your codebase, Notion wiki, or arXiv corpus to synthesize a custom verified harness tailored to your organization's exact invariants.",
        bullets: [
          "Tree-sitter AST code graph extraction & automated pytest refinement",
          "Strict per-tenant namespace isolation with cryptographic receipt provenance",
          "Export anytime to self-hosted Docker or Kubernetes with zero vendor lock-in",
        ],
        metricLabel: "Lock-In",
        metricValue: "Zero",
      },
    ],
    codePython: `from nexos.managed import ManagedAgent

agent = ManagedAgent.create(
    name="repo-security-engineer",
    train_sources=["https://github.com/my-org/payments-core"],
    tools=["github_mcp", "sandbox_pytest", "slack_alerts"],
    neural_mesh_evolution=True,
)
print("Live MCP endpoint:", agent.mcp_url)`,
    codeTypeScript: `import { ManagedAgent } from "@nexos/sdk";

const agent = await ManagedAgent.create({
  name: "revenue-ops-copilot",
  sources: ["notion://finance-sops", "github://org/billing"],
  schedule: "0 8 * * 1-5",
  neuralMeshEvolution: true,
});`,
    faqs: [
      {
        q: "Can I export a Managed Agent to run on my own infrastructure later?",
        a: "Yes. Every Managed Agent compiles to standard Apache-2.0 Nexos Graph / LangGraph code plus a portable 5.6 KB Neural Mesh state bundle and Docker/K8s Helm chart.",
      },
    ],
  },
  "langsmith/fleet": {
    slug: "langsmith/fleet",
    category: "platform",
    badge: "Nexos Fleet",
    headline: "Agents for the whole company",
    subheadline:
      "Empower Sales, Finance, Legal, Support, and Operations teams to create specialized agents in plain English, connect remote MCP tools safely, and share collective organizational intelligence.",
    primaryCta: { label: "Explore Governance docs", href: "/docs/langsmith/govern-overview" },
    secondaryCta: { label: "See 2× lowered pricing", href: "/pricing" },
    diagramType: "fleet",
    neuralMeshEdge: {
      title: "Organizational Collective Brain Across Every Employee's Agent",
      summary:
        "When an analyst in Finance teaches their Fleet agent a compliance rule or SQL pattern, Neural Mesh distills the verified heuristic so every permissioned agent across the company immediately benefits.",
      stats: [
        { label: "Creation UX", value: "Natural Language" },
        { label: "Tool Protocol", value: "Remote MCP" },
        { label: "Governance", value: "ABAC / RBAC" },
      ],
    },
    features: [
      {
        eyebrow: "No-Code Agent Builder",
        title: "Create specialized agents with chat & prebuilt templates",
        description:
          "Describe what an agent should monitor, summarize, or automate in plain English. Fleet provisions the harness, connects approved MCP servers, and configures human approval gates.",
        bullets: [
          "50+ enterprise templates for RevOps, Support Triage, FinOps, and HR",
          "Connect Slack, Gmail, Linear, HubSpot, Snowflake, and custom MCP tools",
          "Trigger agents from chat, Slack mentions, webhooks, or JSON-RPC MCP calls",
        ],
        metricLabel: "Time to First Agent",
        metricValue: "3 min",
      },
      {
        eyebrow: "Enterprise Safe",
        title: "Use agents everywhere people work — under IT & CISO governance",
        description:
          "Every Fleet agent automatically registers in the central Agent Registry with spend caps, PII redaction, and full audit trails.",
        bullets: [
          "SSO + SCIM provisioning with department-level budget quotas",
          "Human-in-the-loop approval required before mutating production records",
          "Zero shadow-AI sprawl: every agent visible to security teams",
        ],
        metricLabel: "Included Traces",
        metricValue: "Up to 10M / mo",
      },
    ],
    codePython: `import os
import httpx

# Dispatch a Fleet workflow via Nexos Streamable HTTP Cloud MCP
resp = httpx.post(
    f"{os.environ.get('NEXOS_API_URL', 'https://nexos-agents-1.vercel.app')}/api/mcp",
    headers={"Authorization": f"Bearer {os.environ['NEXOS_API_KEY']}"},
    json={
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {
            "name": "nexos_pick_agent",
            "arguments": {"prompt": "Audit Q4 deal desk contract for Acme Corp ($240k)"},
        },
    },
)`,
    codeTypeScript: `const apiUrl = process.env.NEXOS_API_URL ?? "https://nexos-agents-1.vercel.app";
const res = await fetch(\`\${apiUrl}/api/mcp\`, {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.NEXOS_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: {
      name: "nexos_pick_agent",
      arguments: { prompt: "Audit Q4 deal desk contract for Acme Corp ($240k)" },
    },
  }),
});`,
    faqs: [
      {
        q: "Do non-technical employees need to write Python to use Fleet?",
        a: "No. Fleet uses a guided conversational builder backed by pre-approved templates and IT-governed MCP tool connections.",
      },
    ],
  },
  "langsmith/llm-gateway": {
    slug: "langsmith/llm-gateway",
    category: "platform",
    badge: "Nexos LLM Gateway",
    headline: "Control every model call",
    subheadline:
      "Unified multi-provider model routing with automatic failover, hard spend caps, real-time PII redaction, and Neural Mesh Reflex Caching that eliminates redundant frontier LLM calls.",
    primaryCta: { label: "Configure LLM Gateway", href: "/docs/langsmith/llm-gateway" },
    secondaryCta: { label: "Dynamic Routing proof", href: "/docs/dynamic-routing" },
    diagramType: "llm-gateway",
    neuralMeshEdge: {
      title: "The First LLM Gateway That Cuts Your Bill Before Calling Any Provider",
      summary:
        "Standard gateways merely proxy and meter calls. Nexos LLM Gateway runs sub-2ms Ephemeral Harness slicing (-64.4% prompt tokens), KAN Chebyshev complexity routing across 9 frontier models, and 3.1 µs Reflex Engram caching (0 tokens on verified matches).",
      stats: [
        { label: "Token Bill Cut", value: "Up to 95.6%" },
        { label: "Failover Switch", value: "< 50 ms" },
        { label: "Reflex Cache Hit", value: "0 LLM Tokens" },
      ],
    },
    features: [
      {
        eyebrow: "FinOps & Cost Control",
        title: "Keep model costs strictly within budget",
        description:
          "Enforce per-team, per-agent, and per-tenant spend ceilings, automatically compress bloated system prompts, and route routine subtasks to cost-optimal frontier or local Ollama models with 0% BYOK token markup.",
        bullets: [
          "Unified OpenAI-compatible proxy for GPT-6.3 Astra, Claude 5.5, Gemini 4, Bedrock, Vertex & Ollama",
          "Hard and soft budget limits with real-time Slack/webhook alerts",
          "Semantic + cryptographically verified Reflex Cache eliminates duplicate spend",
        ],
        metricLabel: "Max Spend Drop",
        metricValue: "-95.6%",
      },
      {
        eyebrow: "Resilience & Data Protection",
        title: "Keep agents running when model providers fail",
        description:
          "Zero-downtime automatic failover across providers and regions, rate-limit smoothing, and inline PII/secret redaction before prompts leave your boundary.",
        bullets: [
          "Automatic HTTP 429 / 5xx failover across multi-region model endpoints",
          "Inline redaction for credit cards, SSNs, API keys, and custom regex policies",
          "Complete audit log of every prompt, redaction event, and provider response",
        ],
        metricLabel: "Gateway Uptime SLA",
        metricValue: "99.99%",
      },
    ],
    codePython: `import os
from openai import OpenAI

# Drop-in base_url swap activates failover, PII guard & 5-tier Dynamic Routing!
client = OpenAI(
    base_url=f"{os.environ['NEXOS_API_URL']}/v1",
    api_key=os.environ["NEXOS_API_KEY"],
    default_headers={"X-Nexos-Mesh-Cache": "true", "X-Nexos-Budget-Group": "billing"},
)
resp = client.chat.completions.create(
    model="auto:dynamic-router",
    messages=[{"role": "user", "content": "Validate ASC-606 transfer cutoff"}],
)`,
    codeTypeScript: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: \`\${process.env.NEXOS_API_URL}/v1\`,
  apiKey: process.env.NEXOS_API_KEY,
  defaultHeaders: { "X-Nexos-Mesh-Cache": "true", "X-Nexos-PII-Redaction": "strict" },
});`,
    faqs: [
      {
        q: "Does LLM Gateway add noticeable latency?",
        a: "Gateway proxy overhead is under 4ms, and Neural Mesh Reflex Cache hits return verified responses in 3.1 µs locally (under 10ms over HTTP) — hundreds of times faster than calling a remote frontier LLM.",
      },
    ],
  },
  langchain: {
    slug: "langchain",
    category: "oss",
    badge: "Open Source (Apache-2.0) · Nexos Core / LangChain",
    headline: "Open source AI agent framework for any model",
    subheadline:
      "Build production agents in under 10 lines of Python or TypeScript across every model provider — with native middleware hooks for Neural Mesh token compression and hazard guards.",
    primaryCta: { label: "Read Build Overview", href: "/docs/build-overview" },
    secondaryCta: { label: "View GitHub", href: "https://github.com/socrates6969/nexos-agents-1" },
    diagramType: "langchain",
    neuralMeshEdge: {
      title: "Drop-In 3-Line Upgrade for Every Existing LangChain App",
      summary:
        "Keep every LangChain Runnable, tool, and prompt you already wrote. Wrapping your chain with NeuralMeshLangChainMiddleware immediately slashes prompt bloat by 64.4%+ and prevents silent failure modes.",
      stats: [
        { label: "Providers", value: "100+ LLMs" },
        { label: "License", value: "Apache 2.0" },
        { label: "Migration Effort", value: "3 Lines of Code" },
      ],
    },
    features: [
      {
        eyebrow: "Model Agnostic",
        title: "Swap models without rewriting a single line of agent logic",
        description:
          "Standardized interfaces for chat models, structured outputs, tool calling, streaming, and embeddings across cloud APIs and local Ollama/vLLM runtimes.",
        bullets: [
          "Unified Pydantic v2 & Zod structured output guarantees",
          "Rich ecosystem of 1,000+ document loaders, vector stores, and MCP tools",
          "Zero vendor lock-in: dynamically cascade across Gemini 4, Claude 5.5, GPT-6.3 Astra, and local Ollama",
        ],
        metricLabel: "Integrations",
        metricValue: "1,000+",
      },
      {
        eyebrow: "Middleware & Harnesses",
        title: "Composable middleware for memory, guardrails, and caching",
        description:
          "Inject dynamic tool slicing, causal obstacle checks, PII redaction, and observability callbacks cleanly at any point in the agent loop.",
        bullets: [
          "Pre-call Ephemeral Harness strips irrelevant tools and handbook bloat",
          "Post-call verification automatically reinforces Hebbian routing weights",
          "Seamless promotion into Nexos Graph when you need low-level cyclic control",
        ],
        metricLabel: "Prompt Token Cut",
        metricValue: "-64.4%",
      },
    ],
    codePython: `from nexos.langchain_bridge import NeuralMeshLangChainMiddleware

# Wrap any existing LangChain model/agent with 3 lines
mesh = NeuralMeshLangChainMiddleware()
prep = mesh.prepare_ephemeral_prompt("t1", user_prompt, system_prompt, tools)
response = llm.invoke([("system", prep["harness_system_prompt"]), ("user", user_prompt)])
mesh.consolidate_experience(prep, user_prompt, response.content, score=1.0, distilled_heuristics=[])`,
    codeTypeScript: `import { createAgent } from "@nexos/core";
import { withNeuralMesh } from "@nexos/neural-mesh";

const agent = withNeuralMesh(
  createAgent({ model: "claude-sonnet-5-5", tools: [ledgerTool, auditTool] }),
  { ephemeralHarness: true, reflexCache: true }
);`,
    faqs: [
      {
        q: "Is Nexos Core compatible with existing LangChain packages?",
        a: "Yes — our Apache-2.0 bridge layer implements standard LangChain Runnable, Store, and Callback interfaces so you can adopt Neural Mesh incrementally.",
      },
    ],
  },
  langgraph: {
    slug: "langgraph",
    category: "oss",
    badge: "Open Source (Apache-2.0) · Nexos Graph / LangGraph",
    headline: "Balance agent control with agency",
    subheadline:
      "Stateful cyclic graph orchestration for reliable production agents — featuring durable checkpointing, time-travel replay, human-in-the-loop interrupts, and shared Neural Mesh Swarm memory.",
    primaryCta: { label: "Explore Graph Docs", href: "/docs/build-overview" },
    secondaryCta: { label: "See Neural Mesh", href: "/docs/neural-mesh-algorithms" },
    diagramType: "langgraph",
    neuralMeshEdge: {
      title: "Durable State Graphs + Shared Synaptic Memory Store",
      summary:
        "Replace isolated thread state with NeuralMeshLangGraphStore so every graph node reads verified heuristics from peer agents over a 3.1 µs zero-copy bus and self-heals broken transitions automatically.",
      stats: [
        { label: "Checkpointing", value: "Durable ACID" },
        { label: "Swarm Sync", value: "CRDT + 3.1 µs IPC" },
        { label: "Time Travel", value: "1-Click Fork" },
      ],
    },
    features: [
      {
        eyebrow: "Deterministic Reliability",
        title: "Low-level orchestration when prompt-only loops aren't enough",
        description:
          "Define explicit nodes, conditional branches, parallel fan-outs, and hard invariant gates so critical enterprise workflows stay deterministic.",
        bullets: [
          "First-class cycles, retries, map-reduce fan-out, and sub-graphs",
          "Durable state persistence survives server restarts and multi-day pauses",
          "Human-in-the-loop interrupts let operators inspect, edit, and resume state",
        ],
        metricLabel: "State Determinism",
        metricValue: "100%",
      },
      {
        eyebrow: "Multi-Agent Coordination",
        title: "Coordinate swarms, hierarchies, and supervisor teams natively",
        description:
          "Combine LangGraph's clean supervisor patterns with Nexos's 3.1 µs Zero-Copy Memory Bus and CRDT gossip fabric to coordinate thousands of concurrent specialist agents.",
        bullets: [
          "Sub-2ms KAN domain-gated routing selects the best specialist",
          "Queen-Worker Quadratic Hive voting & Peer-to-Peer Swarm work-stealing",
          "Visual Studio DAG debugger with live state diff inspection",
        ],
        metricLabel: "Routing Speed",
        metricValue: "< 2 ms",
      },
    ],
    codePython: `from nexos.langchain_bridge import NeuralMeshLangGraphStore

# Drop-in LangGraph Store backed by Neural Mesh collective memory
store = NeuralMeshLangGraphStore()
store.put(("engrams", "code"), "deadlock_fix", {
    "distilled_heuristics": ["Acquire per-account locks in canonical sorted order"],
    "verified_score": 1.0,
})
# Any peer graph node immediately recalls verified knowledge
matches = store.search(("engrams", "code"), "concurrent bidirectional transfer")`,
    codeTypeScript: `import { StateGraph } from "@nexos/graph";
import { NeuralMeshStore } from "@nexos/neural-mesh";

const graph = new StateGraph(AgentState)
  .addNode("plan", planNode)
  .addNode("execute", executeInSandbox)
  .addNode("verify", verifyInvariants)
  .addConditionalEdges("verify", routeOnPassOrHeal)
  .compile({ store: new NeuralMeshStore() });`,
    faqs: [
      {
        q: "When should I use LangGraph / Nexos Graph vs Deep Agents?",
        a: "Use Nexos Graph when you want explicit, deterministic node-by-node workflow control; use Deep Agents when you want a batteries-included autonomous harness for open-ended multi-hour tasks.",
      },
    ],
  },
  "deep-agents": {
    slug: "deep-agents",
    category: "oss",
    badge: "Open Source (Apache-2.0) · Deep Agents Harness",
    headline: "Open source agent harness for long-horizon work",
    subheadline:
      "Give autonomous agents a built-in HTN planner, isolated ephemeral filesystem, subagent spawner, causal hazard pre-check, and self-healing execution supervisor to solve complex multi-hour tasks from a single prompt.",
    primaryCta: { label: "Build with Deep Agents", href: "/docs/build-overview" },
    secondaryCta: { label: "Neural Mesh Algorithms", href: "/docs/neural-mesh-algorithms" },
    diagramType: "deep-agents",
    neuralMeshEdge: {
      title: "Ephemeral Harnesses That Scrub Noise & Consolidate Genius",
      summary:
        "Long-horizon agents usually drown in context bloat after 15 turns. Deep Agents powered by EphemeralHarnessManager & SelfHealingAgentSupervisor isolates every subtask, verifies invariants, scrubs raw scratchpads 100%, and distills compact cryptographic engrams.",
      stats: [
        { label: "Context Bloat", value: "Eliminated" },
        { label: "Fault Healing", value: "3-Class Auto" },
        { label: "Horizon Length", value: "Multi-Day DAG" },
      ],
    },
    features: [
      {
        eyebrow: "Batteries-Included Harness",
        title: "Planning, filesystem backends, and subagent delegation built in",
        description:
          "Stop re-inventing tool loops and context compaction. Deep Agents provides a production-tested harness combining Hierarchical Task Networks (HTN) with isolated subagent sandboxes.",
        bullets: [
          "Recursive goal decomposition into dependency-verified task DAGs",
          "Pluggable virtual state store, local filesystem, or Firecracker MicroVM sandbox backends",
          "Automatic context summarization and Ephemeral Harness prompt pruning (-64.4%)",
        ],
        metricLabel: "Task Horizon",
        metricValue: "100+ steps",
      },
      {
        eyebrow: "Self-Healing Autonomy",
        title: "Autonomous rollback and counterfactual replanning on failures",
        description:
          "Classifies execution faults into Environment Errors, Contract Breaches, and Logic Faults — rolling back to the last invariant-consistent checkpoint and healing automatically.",
        bullets: [
          "Atomic state checkpoints before every non-idempotent tool call",
          "Counterfactual hypothesis replanning using verifier error diagnostics",
          "Self-evolves across runs so similar long-horizon missions run 3x–10x faster next time",
        ],
        metricLabel: "Self-Heal Recovery",
        metricValue: "Automated",
      },
    ],
    codePython: `from evomesh_long_horizon_agency import SelfHealingAgentSupervisor
from ephemeral_harness import EphemeralHarnessManager

supervisor = SelfHealingAgentSupervisor()
harness = EphemeralHarnessManager()

with harness.scoped_harness("mission_99", domain="code", prompt=LONG_HORIZON_SPEC) as ctx:
    mission = supervisor.plan_mission("m99", LONG_HORIZON_SPEC, decomposed_steps)
    result = supervisor.execute_mission("m99", run_verified_subtask)
# Ephemeral directory scrubbed 100% on exit; verified engrams persisted!`,
    codeTypeScript: `import { createDeepAgent } from "@nexos/deep-agents";

const deepAgent = createDeepAgent({
  model: "auto:dynamic-router",
  ephemeralHarness: true,
  selfHealingSupervisor: true,
  sandboxBackend: "firecracker",
});
const result = await deepAgent.run("Migrate payment service to Decimal + add concurrent tests");`,
    faqs: [
      {
        q: "How does Deep Agents prevent context window exhaustion on long tasks?",
        a: "Each decomposed sub-task runs inside its own Ephemeral Harness that receives only top-k relevant engrams and 2–3 scoped tools, returning a compact verified artifact to the parent mission DAG.",
      },
    ],
  },
};

export type DocGroupId =
  | "getting-started"
  | "collective-intelligence"
  | "neural-mesh"
  | "agent-runtime"
  | "agent-improvement"
  | "governance-economics";

export type DocCodeLang = "python" | "typescript" | "bash" | "json";

export interface DocSection {
  heading: string;
  body: string;
  bullets?: string[];
  formula?: { label: string; expression: string; note: string };
  table?: { headers: string[]; rows: string[][] };
  callout?: { tone: "info" | "proof" | "warn"; title: string; body: string };
}

export interface DocCodeTab {
  label: string;
  lang: DocCodeLang;
  title: string;
  code: string;
}

export interface DocPageSpec {
  slug: string;
  section: string;
  groupId?: DocGroupId;
  readingTime?: string;
  sourcePage?: { label: string; href: string };
  title: string;
  description: string;
  highlights: string[];
  sections: DocSection[];
  codeTitle: string;
  codeLang: DocCodeLang;
  code: string;
  codeTabs?: DocCodeTab[];
  related: { label: string; href: string }[];
}

export interface DocGroupSpec {
  id: DocGroupId;
  title: string;
  subtitle: string;
  slugs: string[];
}

export const DOC_GROUPS: DocGroupSpec[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    subtitle: "Provision workspaces, install Apache-2.0 SDKs, wire Cloud MCP, and master every CLI, SDK & Neural Mesh command.",
    slugs: ["langsmith/langsmith-setup-overview", "cloud-mcp", "command-book"],
  },
  {
    id: "collective-intelligence",
    title: "Collective Intelligence",
    subtitle: "Leaderless CRDT Swarms, Quadratic Voting Hive-Minds, and 5-tier Dynamic Per-Turn LLM Routing.",
    slugs: ["swarms", "hive-mind", "dynamic-routing"],
  },
  {
    id: "neural-mesh",
    title: "Neural Mesh & Self-Evolution",
    subtitle: "Rust System 1 coprocessor, Ephemeral Harness v2, Causal SCM guards, K-FAC EWC, Sheaf Consensus & Domain Training.",
    slugs: ["neural-mesh-algorithms", "domain-trainer"],
  },
  {
    id: "agent-runtime",
    title: "Agent Runtime",
    subtitle: "Choose Deep Agents, Nexos Core, or Nexos Graph and deploy on Agent Server, Sandboxes, or Sovereign K8s.",
    slugs: ["build-overview", "langsmith/deploy-overview"],
  },
  {
    id: "agent-improvement",
    title: "Agent Improvement",
    subtitle: "OpenTelemetry tracing, sandboxed CI/CD evaluations, Hebbwise tournaments, and proactive Nexos Engine remediation.",
    slugs: ["langsmith/observability", "langsmith/evaluation", "langsmith/engine"],
  },
  {
    id: "governance-economics",
    title: "Governance & Economics",
    subtitle: "2× lowered pricing economics, ROI payback math, multi-provider gateways, ABAC tool vaults, and Agent Registry.",
    slugs: [
      "pricing-roi",
      "langsmith/llm-gateway",
      "langsmith/tool-gateway",
      "langsmith/govern-overview",
      "langsmith/agent-registry",
    ],
  },
];

export const DOC_PAGES: Record<string, DocPageSpec> = {
  /* ==========================================================================
   * 1. GETTING STARTED
   * ========================================================================== */
  "langsmith/langsmith-setup-overview": {
    slug: "langsmith/langsmith-setup-overview",
    section: "Getting Started",
    groupId: "getting-started",
    readingTime: "5 min read",
    sourcePage: { label: "Control Plane Dashboard", href: "/dashboard" },
    title: "Platform Setup Overview",
    description:
      "Provision a Nexos workspace in under 60 seconds — install our Apache-2.0 Python/TypeScript SDKs, issue scoped API keys, connect your frontier or local Ollama endpoints, and activate Cloud MCP + Neural Mesh.",
    highlights: [
      "Apache-2.0 open-source SDKs (nexos-sdk, @nexos/sdk, LangChain/LangGraph bridge) run locally with zero license lock-in",
      "Dedicated Cloud Control Plane starts at Builder $79/mo annual ($99/mo monthly) with 50,000 traces/mo, CRDT Swarms, Dynamic Routing & Cloud MCP",
      "Supports Cloud SaaS, Hybrid BYOC (AWS/GCP/Azure), and Air-Gapped Self-Hosted Kubernetes Helm",
    ],
    sections: [
      {
        heading: "1. Open-Source SDKs vs. Managed Control Plane",
        body: "Nexos separates local runtime freedom from dedicated production infrastructure. Install the Apache-2.0 SDKs to run Ephemeral Harness slicing, local CRDT Swarms, and Ollama cascades anywhere; connect a commercial workspace key to unlock hosted Cloud MCP, shared cross-editor CRDT memory, Firecracker MicroVM sandboxes, and OTel observability.",
        table: {
          headers: ["Layer", "License / Pricing", "Primary Capabilities"],
          rows: [
            ["Local SDKs (Python / TS / Rust)", "Apache-2.0 Open Source", "LangChain/LangGraph bridge, local Neural Mesh, Ollama/BYOK routing"],
            ["Builder Plan", "$79/mo annual · $99/mo", "1 seat, 50K traces/mo, Cloud MCP, CRDT Swarms, Dynamic Routing"],
            ["Growth Team Plan", "$159/seat annual · $199/seat", "Min 3 seats, 250K traces/mo, Quadratic Hive-Minds, Firecracker Sandboxes"],
            ["Scale / Enterprise", "$559/mo · $3,520/mo annual", "Domain Trainer, RBAC/ABAC, SSO, BYOC VPC / Air-Gapped K8s, 99.99% SLA"],
          ],
        },
      },
      {
        heading: "2. Environment Variables & API Keys",
        body: "Generate a scoped workspace key inside the Control Plane Dashboard and export NEXOS_API_KEY and NEXOS_API_URL. All SDK clients, OpenAI-compatible gateway proxies, and Streamable HTTP MCP connectors read these variables automatically.",
        bullets: [
          "NEXOS_API_URL: https://nexos-agents-1.vercel.app (or your self-hosted BYOC Control Plane URL)",
          "NEXOS_API_KEY: Workspace Bearer key provisioned under Dashboard → API Keys & Cloud MCP",
          "BYOK provider keys (ANTHROPIC_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY) remain encrypted or local with 0% token markup",
        ],
        callout: {
          tone: "info",
          title: "Connecting Antigravity, Cursor, VS Code, or Claude Code?",
          body: "Skip boilerplate SDK wiring by pasting our hosted Streamable HTTP MCP URL (https://nexos-agents-1.vercel.app/api/mcp) directly into your editor config. See the Cloud MCP Setup guide for copy-paste JSON snippets.",
        },
      },
    ],
    codeTitle: "60-Second Quickstart Setup",
    codeLang: "bash",
    code: `# 1. Install Apache-2.0 Nexos CLI & Python / TypeScript SDKs
pip install nexos-sdk
npm install -g @nexos/sdk

# 2. Configure workspace credentials (zero markup on BYOK provider keys)
export NEXOS_API_URL="https://nexos-agents-1.vercel.app"
export NEXOS_API_KEY="<YOUR_NEXOS_API_KEY>"

# 3. Verify live Cloud MCP endpoint handshake
curl -sS -X POST "$NEXOS_API_URL/api/mcp" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $NEXOS_API_KEY" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"cli-check","version":"1.0.0"}}}'`,
    related: [
      { label: "Cloud MCP Setup", href: "/docs/cloud-mcp" },
      { label: "Build Overview", href: "/docs/build-overview" },
      { label: "Pricing & ROI Economics", href: "/docs/pricing-roi" },
    ],
  },

  "cloud-mcp": {
    slug: "cloud-mcp",
    section: "Getting Started",
    groupId: "getting-started",
    readingTime: "8 min read",
    sourcePage: { label: "Control Plane & MCP Keys", href: "/dashboard" },
    title: "Cloud MCP & Editor Integrations",
    description:
      "Connect Antigravity, Cursor, VS Code, Claude Code CLI, and web AI clients directly to Nexos Neural Mesh over Streamable HTTP MCP (JSON-RPC 2.0, protocol 2025-03-26) — zero local daemon required.",
    highlights: [
      "Live Streamable HTTP endpoint at https://nexos-agents-1.vercel.app/api/mcp implementing MCP protocol 2025-03-26",
      "Exposes 8 production tools, 2 live JSON resources (nexos://agents, nexos://shared-memory), and 1 orchestration prompt",
      "Shared CRDT memory persists verified invariants across every connected editor, CLI, and cloud agent in 3.1 µs on the local mesh bus",
    ],
    sections: [
      {
        heading: "1. Streamable HTTP Transport & Authentication",
        body: "Nexos Cloud MCP implements the official MCP 2025-03-26 Streamable HTTP specification over a single HTTPS route (POST /api/mcp). Discovery methods (initialize, ping, tools/list, resources/list, prompts/list) respond immediately so IDEs can inspect schemas, while execution methods (tools/call, resources/read) enforce strict Bearer token or active workspace session authentication.",
        table: {
          headers: ["Property", "Specification", "Notes"],
          rows: [
            ["Endpoint URL", "https://nexos-agents-1.vercel.app/api/mcp", "CORS-enabled for POST, OPTIONS, DELETE, GET (discovery JSON)"],
            ["Protocol Version", "2025-03-26 (JSON-RPC 2.0)", "Server info: nexos-cloud-mcp v2.2.0"],
            ["Authentication", "Authorization: Bearer <YOUR_NEXOS_API_KEY>", "Also accepts X-Nexos-Api-Key header or Control Plane cookie"],
            ["Status Codes", "200 OK · 202 Accepted · 401 · 402 · 405", "202 for notifications/*; 402 if commercial plan is inactive; 405 on SSE GET"],
          ],
        },
        callout: {
          tone: "warn",
          title: "Never Commit API Keys to Source Control",
          body: "Always replace <YOUR_NEXOS_API_KEY> locally or inject it via secret variables / user-level config files (~/.gemini/config/mcp_config.json or ~/.cursor/mcp.json). Calling nexos_hive_vote requires Growth Team ($159/seat annual · $199/seat) or higher; all other 7 tools are included starting on Builder ($79/mo annual · $99/mo).",
        },
      },
      {
        heading: "2. Complete MCP Tool Schema Reference (8 Tools)",
        body: "Every connected IDE or agent client automatically discovers these 8 typed JSON Schema tools via tools/list and receives structured JSON output (both text content and structuredContent) on every tools/call invocation.",
        table: {
          headers: ["Tool Name", "Arguments", "Capability & Output"],
          rows: [
            ["nexos_list_agents", "{} (none)", "Lists all custom agents, CRDT Swarms, and Hive-Minds deployed in your workspace with status and monthly savings."],
            ["nexos_pick_agent", "{ prompt: string }", "Runs Neural Mesh semantic gating to select the best specialist agent, optimal LLM route, and causal hazard pre-checks."],
            ["nexos_route_llm", "{ prompt: string, allow_local_fallback?: boolean }", "Scores epistemic complexity (< 2 ms) across 9 frontier models + Reflex Cache; returns cheapest model matching flagship accuracy."],
            ["nexos_predict_hazards", "{ prompt: string }", "Runs Pearl SCM ObstaclePredictor BEFORE generation; flags HZ-FIN-01, HZ-CONC-02, HZ-SEC-03, and HZ-GEN-00 mitigations."],
            ["nexos_shared_memory_read", "{ query?: string }", "Reads verified Cognitive Engrams and LWW-Element-Set CRDT keys synchronized across editors and cloud agents (3.1 µs bus)."],
            ["nexos_shared_memory_write", "{ key: string, value: string, source_agent?: string }", "Persists a verified invariant, bug fix, or architectural decision into CRDT Shared Memory for immediate fleet-wide recall."],
            ["nexos_swarm_dispatch", "{ objective: string, workers?: number }", "Decomposes a goal into 2–16 leaderless P2P CRDT Swarm subtasks with work-stealing and optimal per-subtask model tiering."],
            ["nexos_hive_vote", "{ directive: string, proposals: string[] }", "Executes a Queen-Worker Quadratic Voting ballot C(v) = v² (power = sign(v)·√|v|) across competing engineering proposals."],
          ],
        },
      },
      {
        heading: "3. Live MCP Resources & Built-In Orchestration Prompt",
        body: "In addition to callable tools, Nexos Cloud MCP exposes live read-only JSON resources for workspace context grounding and a battle-tested orchestration prompt template.",
        table: {
          headers: ["Type", "Identifier", "MIME / Parameters", "Purpose"],
          rows: [
            ["Resource", "nexos://agents", "application/json", "Snapshot of online-trained agents, CRDT Swarms, and Hive-Minds in your workspace."],
            ["Resource", "nexos://shared-memory", "application/json", "All verified Cognitive Engrams synced across connected IDEs, CLIs, and cloud runtimes."],
            ["Prompt", "orchestrate_nexos_swarm", "No args (prompts/get)", "Directs any client to run hazard pre-check, agent pick, LLM route, and memory read before coding, then persist verified fixes."],
          ],
        },
      },
      {
        heading: "4. Editor Configuration Snippets",
        body: "Select your editor tab below and copy the exact configuration schema. Note that VS Code uses a top-level \"servers\" key with \"type\": \"http\" inside .vscode/mcp.json, whereas Antigravity and Cursor use \"mcpServers\".",
      },
    ],
    codeTitle: "Antigravity (~/.gemini/config/mcp_config.json)",
    codeLang: "json",
    code: `{
  "mcpServers": {
    "nexos-cloud": {
      "serverUrl": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}`,
    codeTabs: [
      {
        label: "Antigravity",
        lang: "json",
        title: "~/.gemini/config/mcp_config.json",
        code: `{
  "mcpServers": {
    "nexos-cloud": {
      "serverUrl": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}`,
      },
      {
        label: "Cursor",
        lang: "json",
        title: "~/.cursor/mcp.json",
        code: `{
  "mcpServers": {
    "nexos-cloud": {
      "url": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}`,
      },
      {
        label: "VS Code",
        lang: "json",
        title: ".vscode/mcp.json (VS Code native servers schema)",
        code: `{
  "servers": {
    "nexos-cloud": {
      "type": "http",
      "url": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}`,
      },
      {
        label: "Claude Code CLI",
        lang: "bash",
        title: "Register & test Streamable HTTP MCP from terminal",
        code: `# Add Nexos Cloud MCP to Claude Code (Streamable HTTP)
claude mcp add --transport http nexos-cloud \\
  https://nexos-agents-1.vercel.app/api/mcp \\
  --header "Authorization: Bearer <YOUR_NEXOS_API_KEY>"

# Verify tools/list over JSON-RPC 2.0
curl -sS -X POST https://nexos-agents-1.vercel.app/api/mcp \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <YOUR_NEXOS_API_KEY>" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'`,
      },
    ],
    related: [
      { label: "Complete Nexos Command Book", href: "/docs/command-book" },
      { label: "Decentralized CRDT Swarms", href: "/docs/swarms" },
      { label: "Dynamic LLM Routing", href: "/docs/dynamic-routing" },
      { label: "Tool Gateway Governance", href: "/docs/langsmith/tool-gateway" },
    ],
  },

  "command-book": {
    slug: "command-book",
    section: "Getting Started",
    groupId: "getting-started",
    readingTime: "12 min read",
    sourcePage: { label: "Control Plane Dashboard", href: "/dashboard" },
    title: "Complete Nexos Command Book",
    description:
      "End-to-end operational reference covering Antigravity & editor MCP configs, all 16 live Cloud MCP JSON-RPC 2.0 tools and 4 resources, Grok-style TypeScript & Python v3.0 SDK builders, Ruvnet-parity Swarm/Hive-Mind topologies, 1,541 Neural Mesh & Hebbwise CLI commands, 5-tier RBAC governance, and ZIP code export URLs.",
    highlights: [
      "Copy-paste Antigravity (~/.gemini/config/mcp_config.json), Cursor, VS Code, Claude Code CLI & JSON-RPC 2.0 verification commands",
      "Complete schema & RBAC map for all 16 live Cloud MCP tools, 4 JSON resources (nexos://agents, shared-memory, approvals, neural-mesh-programs), and orchestrate_nexos_swarm",
      "Grok-style declarative v3.0 TypeScript & Python SDKs (tool, harness, withApproval, defineAgent, defineSwarm, defineHiveMind, exportCode) + ZIP download & ZDR engram controls",
    ],
    sections: [
      {
        heading: "1. Quickstart & Antigravity / Editor MCP Setup",
        body: "Connect any MCP-capable editor or autonomous coding agent directly to our hosted Streamable HTTP endpoint (POST https://nexos-agents-1.vercel.app/api/mcp, protocol 2025-03-26) with zero local daemon setup. Discovery calls (initialize, ping, tools/list, resources/list, prompts/list) respond immediately; execution calls authenticate with a scoped Bearer API key.",
        table: {
          headers: ["Client / Editor", "Config File or CLI Command", "Key Field"],
          rows: [
            ["Antigravity", "~/.gemini/config/mcp_config.json", "mcpServers.nexos-cloud.serverUrl"],
            ["Cursor", "~/.cursor/mcp.json", "mcpServers.nexos-cloud.url"],
            ["VS Code", ".vscode/mcp.json", "servers.nexos-cloud (type: http)"],
            ["Claude Code CLI", "claude mcp add --transport http nexos-cloud https://nexos-agents-1.vercel.app/api/mcp", "--header Authorization: Bearer <KEY>"],
          ],
        },
      },
      {
        heading: "2. All 16 Live Cloud MCP Tools & 4 Resources",
        body: "Nexos Cloud MCP (nexos-cloud-mcp v2.3.0) exposes 16 typed JSON-RPC 2.0 tools, 4 live JSON resources (nexos://agents, nexos://shared-memory, nexos://approvals, nexos://neural-mesh-programs), and the orchestrate_nexos_swarm prompt.",
        table: {
          headers: ["MCP Tool Name", "Required Args (Optional)", "RBAC / Plan", "Purpose"],
          rows: [
            ["nexos_list_agents", "(none)", "Viewer+ · Builder+", "List workspace agents, Swarms, Hive-Minds & savings"],
            ["nexos_pick_agent", "task", "Viewer+ · Builder+", "Hebbwise semantic gating to pick optimal specialist"],
            ["nexos_invoke_agent", "agent_id, prompt", "Operator+ · Builder+", "Execute dashboard agent & stream live cost/output"],
            ["nexos_neural_mesh_solve", "problem (agent_id)", "Viewer+ · Builder+", "Solve & de-risk via Engrams, SCM hazards & programs"],
            ["nexos_craft_prompt", "goal (role)", "Viewer+ · Builder+", "Synthesize hazard-guarded prompt (-64.4% tokens)"],
            ["nexos_run_neural_mesh_program", "query (category)", "Viewer+ · Builder+", "Search & invoke 1,541 Rust/Python Neural Mesh programs"],
            ["nexos_create_agent_realtime", "name, goal (company_sector, architecture, topology, roles)", "Architect+ · Builder+", "Spawn & auto-train a live agent/Swarm/Hive-Mind"],
            ["nexos_train_harness", "agent_id (training_packs, repo_url)", "Architect+ · Builder+", "Train Ephemeral Harness v2 on packs, Git repos & APIs"],
            ["nexos_route_llm", "prompt", "Viewer+ · Builder+", "5-tier Hebbwise + KAN dynamic router across 9 models"],
            ["nexos_predict_hazards", "prompt", "Viewer+ · Builder+", "Pre-flight Pearl SCM hazard check (HZ-FIN/CONC/SEC)"],
            ["nexos_shared_memory_read", "(query)", "Viewer+ · Builder+", "Recall verified Cognitive Engrams at 0 LLM tokens"],
            ["nexos_shared_memory_write", "key, value (source_agent)", "Architect+ · Builder+", "Consolidate verified fix into CRDT Shared Memory"],
            ["nexos_swarm_dispatch", "objective (workers, topology)", "Viewer+ · Builder+", "Decompose mission across 2–16 workers with topology"],
            ["nexos_hive_vote", "directive, proposals", "Viewer+ · Growth+", "Run Queen-Worker Quadratic Voting ballot C(v)=v²"],
            ["nexos_request_approval", "title, summary (agent_id, action_type, risk_level, estimated_cost_usd)", "Viewer+ · Builder+", "Pause & dispatch human approval gate to Web Dashboard"],
            ["nexos_agent_inbox", "(agent_id, reply)", "Viewer+ · Builder+", "Read live Dashboard messages/approvals or push reply"],
          ],
        },
      },
      {
        heading: "3. Grok-Style Declarative Agent Builder SDK (TS & Python v3.0)",
        body: "Both @nexos/sdk (TypeScript) and nexos-sdk (Python, stdlib-only) provide declarative code-first primitives for building single agents, Ruvnet-parity Swarms, and Queen-Worker Hive-Minds while keeping 100% backwards compatibility with v2.0 classes.",
        bullets: [
          "tool() / @tool — Declare typed tools with optional riskLevel, actionType, and approval requirements",
          "harness() / HarnessConfig — Configure Ephemeral Harness v2 (trainingPacks, repos, publicApis, reflexCache, obstaclePredictor, hebbwiseRouter, maxToolSlice, piiRedaction)",
          "withApproval() / with_approval() — Wrap any mutating tool with live Dashboard human approval via nexos_request_approval",
          "NexosNeuralMeshBridge — Real-time Streamable HTTP JSON-RPC 2.0 bridge calling all 16 MCP tools & 4 resources",
          "defineAgent / defineSwarm / defineHiveMind — Executable specs with .run(), .dispatch(), .convene(), .toAgentMarkdown(), .toHarnessMarkdown(), and .exportCode({ includeHarness })",
        ],
      },
      {
        heading: "4. Ruvnet-Parity Topologies, Queen Types & Consensus Matrix",
        body: "Choose the exact multi-agent coordination geometry and consensus guarantee for each mission across Dashboard, MCP, TypeScript, and Python.",
        table: {
          headers: ["Dimension", "Supported Values", "Key Characteristics"],
          rows: [
            ["Swarm Topologies (6)", "hierarchical · mesh · hierarchical-mesh · ring · star · adaptive", "From deterministic sequential ring pipelines to 24+ worker hybrid CRDT meshes"],
            ["Queen Strategies (3)", "strategic · tactical · adaptive", "Roadmap architecture, atomic ticket SLA orchestration, or live tier rebalancing"],
            ["Consensus Protocols (5)", "quadratic · byzantine · raft · gossip-crdt · weighted", "C(v)=v² anti-Sybil voting, PBFT 2/3+1, Raft majority, LWW-CRDT, or 3× Queen weight"],
          ],
        },
      },
      {
        heading: "5. Neural Mesh (1,541 Programs) & Hebbwise CLI Commands",
        body: "Run any of the 1,541 local Rust (277) and Python (1,265) programs directly from your workstation — spanning 88 outside-src orchestrators, 136 src/ root modules, 250 compiled src/bin/* binaries, 74 src/* subfolders, Hebbwise WAL stream daemon, and 8 live public API connectors (/api/neural-mesh/public-data).",
        bullets: [
          "Rust binaries (src/bin/): cargo run --release --bin b1_exec | b14_statemerge | brain_export | codemem | d7_sona_plus | e1_default | f2_parallel | f2_quant",
          "Python outside-src orchestrators: python hebbwise_stream_daemon.py | ephemeral_harness.py | cognitive_solver.py | unified_pipeline.py | kan_contextual_bandit.py",
          "Live Public APIs (8 connectors): github_packages, osv_security, openalex_science, uniprot_bio, finance_macro, hf_ai_models, web_design_standards, world_knowledge",
        ],
      },
      {
        heading: "6. 5-Tier RBAC Governance & Multi-Key Scopes",
        body: "Issue isolated Bearer API keys per developer, CI runner, or editor with independent monthly spend caps and strict 5-tier Role-Based Access Control enforced identically across Dashboard and Cloud MCP.",
        table: {
          headers: ["Role Tier", "Agent Create/Train", "Write CRDT Memory", "Invoke & Chat", "Approvals", "Keys & Billing"],
          rows: [
            ["Owner", "Yes", "Yes", "Yes", "All (Low–Critical)", "Full billing, ZDR, team & all keys"],
            ["Admin", "Yes", "Yes", "Yes", "All (Low–Critical)", "Team roles & all workspace keys"],
            ["Agent Architect", "Yes", "Yes", "Yes", "Low / Medium ops", "Create personal scoped keys"],
            ["Operator", "No", "No", "Yes", "Low / Medium ops", "Create personal scoped keys"],
            ["Viewer / Auditor", "No", "No", "No", "Read-only audit", "Read-only traces, costs & engrams"],
          ],
        },
      },
      {
        heading: "7. Dashboard ZIP Code Export, Approvals & Legal / Engram Controls",
        body: "Export any agent as a standalone or harness-powered ZIP archive, manage live Dashboard approvals and real-time chat, or opt out of Reflex Cache engram retention under SOC 2 / HIPAA / ZDR policies.",
        bullets: [
          "ZIP with Ephemeral Harness: GET /api/agents/<AGENT_ID>/download?mode=with-harness&lang=ts (or lang=py)",
          "Standalone Zero-Harness ZIP: GET /api/agents/<AGENT_ID>/download?mode=standalone&lang=ts (or lang=py)",
          "JSON Bundle Preview: GET /api/agents/<AGENT_ID>/download?mode=with-harness&lang=ts&format=preview",
          "Engram Opt-Out & PII Lock: POST /api/dashboard/state with action='update_routing', reflexCacheEnabled=false, piiRedactionEnabled=true",
        ],
        callout: {
          tone: "info",
          title: "Full Markdown Reference in Repository",
          body: "The complete unabridged Command Book with all 16 copy-paste JSON-RPC 2.0 tool payloads is also checked into the repository root as COMMANDS_README_BOOK.md.",
        },
      },
    ],
    codeTitle: "Antigravity MCP Setup (~/.gemini/config/mcp_config.json)",
    codeLang: "json",
    code: `{
  "mcpServers": {
    "nexos-cloud": {
      "serverUrl": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}`,
    codeTabs: [
      {
        label: "Antigravity JSON",
        lang: "json",
        title: "~/.gemini/config/mcp_config.json",
        code: `{
  "mcpServers": {
    "nexos-cloud": {
      "serverUrl": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_NEXOS_API_KEY>"
      }
    }
  }
}`,
      },
      {
        label: "Grok-Style TS SDK",
        lang: "typescript",
        title: "nexos_agent_v3.ts (@nexos/sdk v3.0)",
        code: `import { defineAgent, defineSwarm, defineHiveMind, harness, tool, withApproval } from "@nexos/sdk";

const refundTool = withApproval(
  tool<{ invoiceId: string; cents: number }, { refunded: boolean }>({
    name: "issue_refund",
    description: "Refund duplicate Stripe charge in integer cents",
    actionType: "refund",
    execute: async () => ({ refunded: true }),
  }),
  { riskLevel: "high", estimatedCostUsd: 1450 }
);

const finops = defineAgent({
  name: "FinOps Ledger Guard",
  role: "finance_auditor",
  instructions: "Enforce Decimal/integer-cent invariants and sorted locks.",
  tools: [refundTool],
  harness: harness({
    trainingPacks: ["pack_fintech_sox"],
    publicApis: ["finance_macro", "osv_security"],
    reflexCache: true,
    obstaclePredictor: true,
    maxToolSlice: 3,
  }),
  apiKey: process.env.NEXOS_API_KEY,
});

const out = await finops.run("Audit invoice inv_42 and refund duplicate $1,450 charge");
const zipFiles = finops.exportCode({ includeHarness: true });
const hive = defineHiveMind({ name: "CTO Hive", queenType: "adaptive", consensus: "quadratic", workers: [finops] });
console.log(out.routedModel, Object.keys(zipFiles), hive.convene(["Sorted Lock + Decimal", "Float64 Retry"]).winner);`,
      },
      {
        label: "Grok-Style Python SDK",
        lang: "python",
        title: "nexos_agent_v3.py (nexos_sdk v3.0 — stdlib only)",
        code: `import os
from nexos_sdk import define_agent, define_hive_mind, harness, tool, with_approval

@tool(name="issue_refund", description="Refund duplicate Stripe charge", action_type="refund")
def _refund(payload, ctx):
    return {"refunded": True, "cents": payload["cents"]}

finops = define_agent(
    name="FinOps Ledger Guard",
    role="finance_auditor",
    instructions="Enforce Decimal precision, sorted locking, and human approval for refunds.",
    tools=[with_approval(_refund, risk_level="high", estimated_cost_usd=1450.0)],
    harness_config=harness(
        training_packs=["pack_fintech_sox"],
        public_apis=["finance_macro", "osv_security"],
        reflex_cache=True,
        obstacle_predictor=True,
    ),
    api_key=os.environ.get("NEXOS_API_KEY", ""),
)

res = finops.run("Audit invoice inv_42 and refund duplicate $1,450 charge")
bundle = finops.export_code(include_harness=True)
hive = define_hive_mind(name="CTO Hive", queen_type="adaptive", consensus="quadratic", workers=[finops])
print(res["routed_model"], list(bundle.keys()), hive.convene(["Sorted Lock + Decimal", "Float64 Retry"])["winner"])`,
      },
      {
        label: "MCP JSON-RPC curl",
        lang: "bash",
        title: "Invoke Live Cloud MCP Tools (POST /api/mcp)",
        code: `export NEXOS_MCP_URL="https://nexos-agents-1.vercel.app/api/mcp"
export NEXOS_API_KEY="<YOUR_NEXOS_API_KEY>"

# 1. Solve & de-risk with Neural Mesh Engrams + ObstaclePredictor
curl -sS -X POST "$NEXOS_MCP_URL" \\
  -H "Content-Type: application/json" -H "Authorization: Bearer $NEXOS_API_KEY" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"nexos_neural_mesh_solve","arguments":{"problem":"Prevent AB-BA deadlock in concurrent ledger transfers"}}}'

# 2. Spawn & auto-train a live Swarm/Hive-Mind on the Dashboard
curl -sS -X POST "$NEXOS_MCP_URL" \\
  -H "Content-Type: application/json" -H "Authorization: Bearer $NEXOS_API_KEY" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"nexos_create_agent_realtime","arguments":{"name":"Security Hive","goal":"Audit PRs and OSV CVEs","architecture":"hive-mind","topology":"hierarchical-mesh","roles":["security","backend"]}}}'

# 3. Queue a Human-in-the-Loop Dashboard approval
curl -sS -X POST "$NEXOS_MCP_URL" \\
  -H "Content-Type: application/json" -H "Authorization: Bearer $NEXOS_API_KEY" \\
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"nexos_request_approval","arguments":{"title":"Deploy v2.4","action_type":"deploy","risk_level":"critical","summary":"400/400 evals green"}}}'`,
      },
      {
        label: "Neural Mesh & ZIP Export",
        lang: "bash",
        title: "1,541 Neural Mesh CLI Commands + Dashboard ZIP Export URLs",
        code: `# Rust Neural Mesh System 1 binaries (src/bin/*)
cargo run --release --bin b1_exec
cargo run --release --bin brain_export
cargo run --release --bin codemem
cargo run --release --bin f2_parallel

# Python outside-src orchestrators & Hebbwise daemon
python hebbwise_stream_daemon.py
python ephemeral_harness.py
python cognitive_solver.py

# Live public API connectors (8 connectors)
curl -sS "https://nexos-agents-1.vercel.app/api/neural-mesh/public-data?apiId=osv_security&q=next"

# Download Agent ZIP bundles (With Ephemeral Harness vs. Standalone Zero-Harness)
curl -sS -b cookies.txt -o agent-harness.zip \\
  "https://nexos-agents-1.vercel.app/api/agents/<AGENT_ID>/download?mode=with-harness&lang=ts"
curl -sS -b cookies.txt -o agent-standalone.zip \\
  "https://nexos-agents-1.vercel.app/api/agents/<AGENT_ID>/download?mode=standalone&lang=py"`,
      },
    ],
    related: [
      { label: "Cloud MCP & Editor Integrations", href: "/docs/cloud-mcp" },
      { label: "Decentralized CRDT Swarms", href: "/docs/swarms" },
      { label: "Queen-Worker Hive-Minds", href: "/docs/hive-mind" },
      { label: "Dynamic Per-Turn LLM Routing", href: "/docs/dynamic-routing" },
    ],
  },

  /* ==========================================================================
   * 2. COLLECTIVE INTELLIGENCE
   * ========================================================================== */
  swarms: {
    slug: "swarms",
    section: "Collective Intelligence",
    groupId: "collective-intelligence",
    readingTime: "9 min read",
    sourcePage: { label: "Interactive Swarm Simulator", href: "/swarms" },
    title: "Decentralized CRDT Swarms",
    description:
      "Eliminate central orchestrator bottlenecks and single points of failure using leaderless peer-to-peer agent swarms backed by LWW-Element-Set CRDTs, autonomous work-stealing, and a 3.1 µs Rust zero-copy IPC bus.",
    highlights: [
      "Leaderless P2P topology: any node can join, accept work, or crash mid-flight with zero downtime or task drops",
      "Mathematically provable Strong Eventual Consistency via LWW-Element-Set CRDT merge lattice",
      "Autonomous tail-pop work-stealing triggers whenever victim.len - thief.len >= 2, rebalancing bursty queues in 0.4 ms",
    ],
    sections: [
      {
        heading: "1. Why Leaderless P2P Outperforms Central Orchestrators",
        body: "Conventional multi-agent frameworks funnel every prompt, state delta, and retry through a single supervisor process. Under bursty production loads (thousands of webhooks, CI diffs, or support tickets), the supervisor turns into an O(N) serialization bottleneck and a single point of failure. Nexos Swarms distribute scheduling, state convergence, and routing across symmetric peer nodes — scaling horizontally with zero master lock contention.",
      },
      {
        heading: "2. LWW-Element-Set CRDT Convergence Mathematics",
        body: "Every swarm node maintains a local replica of shared engrams, routing hints, and task leases inside a Last-Write-Wins Element-Set (LWW-Element-Set) Conflict-Free Replicated Data Type. During gossip rounds, peers merge state without distributed locks or two-phase commits.",
        formula: {
          label: "LWW-Element-Set Join Semilattice",
          expression: "M_i ⊔ M_j = { (k, argmax_{(t, id)} {(v_i, t_i, id_i), (v_j, t_j, id_j)}) | k ∈ dom(M_i) ∪ dom(M_j) }",
          note: "Because ⊔ is Commutative (A ⊔ B = B ⊔ A), Associative ((A ⊔ B) ⊔ C = A ⊔ (B ⊔ C)), and Idempotent (A ⊔ A = A), partitioned nodes converge to byte-identical state automatically upon reconnection with deterministic (timestamp, node_id) tie-breaking.",
        },
      },
      {
        heading: "3. Autonomous Work-Stealing Threshold",
        body: "Rather than relying on static round-robin assignment (which stalls when one subtask hits a complex reasoning loop), idle or lightly loaded nodes proactively inspect peer queue depths during gossip heartbeats and steal from the tail of the hottest queue.",
        formula: {
          label: "Work-Stealing Trigger Condition",
          expression: "steal(thief, victim) ⟺ len(Q_victim) - len(Q_thief) ≥ 2  ∧  status(victim) = ACTIVE",
          note: "Thieves pop from the tail of Q_victim while victims execute from the head, minimizing lock contention and preventing thrashing ping-pong steals when queue deltas are ≤ 1.",
        },
      },
      {
        heading: "4. 3.1 µs Rust Zero-Copy IPC Bus & Fault Tolerance",
        body: "For co-located worker pools, Nexos replaces JSON-over-HTTP message passing with a compiled Rust Single-Producer Multi-Consumer (SPMC) shared-memory ring buffer (ZeroCopyMemoryBus). Verified Reflex Cache engrams and 5.6 KB federated Hebbian weight deltas propagate across workers in 3.1 µs; across data-center hosts, the identical CRDT protocol gossips over HTTP/2 or gRPC.",
        table: {
          headers: ["Failure Scenario", "Swarm Mechanism", "Recovery Latency", "Dropped Tasks"],
          rows: [
            ["Worker Process Crash", "Orphaned queue lease expires; surviving peers absorb tasks round-robin", "< 5 ms local / < 250 ms WAN", "0 (Zero)"],
            ["Network Split / Partition", "Each partition continues independently; LWW-CRDT merges deterministically on heal", "1 gossip tick (~1.2 ms)", "0 (Zero)"],
            ["Hot Queue Burst (+10x load)", "Idle peers trigger work-stealing once victim.len - thief.len >= 2", "0.4 ms per steal", "0 (Zero)"],
            ["Concurrent Engram Write", "Deterministic (Lamport timestamp, lexicographical node_id) lattice join", "3.1 µs IPC bus", "0 conflicts"],
          ],
        },
        callout: {
          tone: "proof",
          title: "Paired with Per-Turn Dynamic LLM Routing",
          body: "Each stolen subtask is independently scored by the sub-2ms Complexity Router: routine triage subtasks run on gemini-4-hydrogen ($1.50/$7.50), code patches on claude-sonnet-5-5 or gpt-5-3-codex, and security sign-offs on claude-opus-5-5 or gpt-6-3-astra — cutting swarm LLM spend by 86.4% vs static flagship execution.",
        },
      },
    ],
    codeTitle: "Deploy a 4-Node CRDT Work-Stealing Swarm (Python)",
    codeLang: "python",
    code: `from nexos_sdk import NexosSwarm, NexosModelRouter

# 1. Initialize a leaderless P2P CRDT Swarm backed by Dynamic Frontier Routing
router = NexosModelRouter(enable_reflex_cache=True)
swarm = NexosSwarm(cluster_id="finops-prod-swarm", router=router)

for idx in range(4):
    swarm.add_node(f"worker-{idx}", capabilities=["code", "audit", "sql"])

# 2. Enqueue bursty workload — idle peers steal whenever victim.len - thief.len >= 2
swarm.dispatch_batch([
    {"task": "Classify 12,000 Stripe disputes", "complexity": "easy"},      # -> gemini-4-hydrogen
    {"task": "Refactor settlement idempotency lock", "complexity": "med"},  # -> claude-sonnet-5-5
    {"task": "Formal ASC-606 SOX revenue audit", "complexity": "hard"},     # -> claude-opus-5-5
])

# 3. Converge LWW-Element-Set CRDT state over 3.1 µs Zero-Copy IPC Bus
report = swarm.tick_and_converge()
print(f"Stolen: {report.tasks_stolen} | Converged keys: {report.crdt_keys}")`,
    codeTabs: [
      {
        label: "Python SDK",
        lang: "python",
        title: "finops_crdt_swarm.py",
        code: `from nexos_sdk import NexosSwarm, NexosModelRouter

# 1. Initialize a leaderless P2P CRDT Swarm backed by Dynamic Frontier Routing
router = NexosModelRouter(enable_reflex_cache=True)
swarm = NexosSwarm(cluster_id="finops-prod-swarm", router=router)

for idx in range(4):
    swarm.add_node(f"worker-{idx}", capabilities=["code", "audit", "sql"])

# 2. Enqueue bursty workload — idle peers steal whenever victim.len - thief.len >= 2
swarm.dispatch_batch([
    {"task": "Classify 12,000 Stripe disputes", "complexity": "easy"},      # -> gemini-4-hydrogen
    {"task": "Refactor settlement idempotency lock", "complexity": "med"},  # -> claude-sonnet-5-5
    {"task": "Formal ASC-606 SOX revenue audit", "complexity": "hard"},     # -> claude-opus-5-5
])

# 3. Converge LWW-Element-Set CRDT state over 3.1 µs Zero-Copy IPC Bus
report = swarm.tick_and_converge()
print(f"Stolen: {report.tasks_stolen} | Converged keys: {report.crdt_keys}")`,
      },
      {
        label: "TypeScript SDK",
        lang: "typescript",
        title: "finopsCrdtSwarm.ts",
        code: `import { NexosSwarm, NexosModelRouter } from "@nexos/sdk";

const router = new NexosModelRouter({ enableReflexCache: true });
const swarm = new NexosSwarm("finops-prod-swarm", router);

["node-alpha", "node-beta", "node-gamma", "node-delta"].forEach((id) => swarm.addNode(id));

// Inject burst on a single hot node — swarm self-balances automatically
swarm.enqueue("node-beta", "Classify support ticket #9910");
swarm.enqueue("node-beta", "Refactor TypeScript webhook validator");
swarm.enqueue("node-beta", "Formal security audit of CRDT consensus protocol");

const tick = swarm.rebalanceAndGossip();
console.log("Work stolen:", tick.stolenCount, "CRDT snapshot:", tick.crdtSnapshot);`,
      },
      {
        label: "Cloud MCP JSON-RPC",
        lang: "json",
        title: "POST https://nexos-agents-1.vercel.app/api/mcp (nexos_swarm_dispatch)",
        code: `{
  "jsonrpc": "2.0",
  "id": 10,
  "method": "tools/call",
  "params": {
    "name": "nexos_swarm_dispatch",
    "arguments": {
      "objective": "Audit payment webhook idempotency and synthesize pytest concurrency suite",
      "workers": 4
    }
  }
}`,
      },
    ],
    related: [
      { label: "Queen-Worker Hive-Minds", href: "/docs/hive-mind" },
      { label: "Dynamic LLM Routing", href: "/docs/dynamic-routing" },
      { label: "Neural Mesh Cognitive Architecture", href: "/docs/neural-mesh-algorithms" },
    ],
  },

  "hive-mind": {
    slug: "hive-mind",
    section: "Collective Intelligence",
    groupId: "collective-intelligence",
    readingTime: "9 min read",
    sourcePage: { label: "Interactive Hive-Mind Demo", href: "/hive-mind" },
    title: "Queen-Worker Hive-Minds & Quadratic Voting",
    description:
      "When high-stakes architectural, security, or financial decisions cannot rely on a single LLM turn, Nexos Hive-Minds combine Queen task decomposition with Quadratic Voting consensus C(v) = v² and persistent HiveMemoryBank engrams.",
    highlights: [
      "Queen-Hybrid decomposition maps Architect, Implementation, Security Auditor, and QA roles onto distinct cost-optimal frontier tiers",
      "Quadratic Voting cost C(v) = v² yields effective power P(c) = sign(c)·√|c|, mathematically damping runaway single-agent hallucinations",
      "Winning specifications, rejected anti-patterns, and SHA-256 receipts consolidate into HiveMemoryBank for future zero-token recall",
    ],
    sections: [
      {
        heading: "1. Queen-Hybrid Task Decomposition",
        body: "Unlike symmetric CRDT Swarms optimized for high-throughput parallel queues, a Hive-Mind assigns a coordinating Queen planner to break an ambiguous, high-consequence objective into heterogeneous specialist roles — intentionally pairing independent model families (Anthropic, Google, OpenAI) to decorrelate failure modes.",
        bullets: [
          "Architect Worker (claude-opus-5-5 or gemini-4-carbon): Formalizes invariants, lock ordering, and state-machine contracts",
          "Implementation Worker (claude-sonnet-5-5 or gpt-5-3-codex): Synthesizes scoped code diffs and deterministic migrations",
          "Security Auditor Worker (gemini-4-neon or gpt-5-4): Probes race conditions, replay vectors, and compliance edge cases",
          "QA & Fuzz Worker (gemini-4-hydrogen): Generates property fuzzers and validates JSON audit receipts at $1.50/$7.50 per 1M",
        ],
      },
      {
        heading: "2. Quadratic Voting Mathematics & Sybil Damping",
        body: "Simple majority voting treats a weak preference identically to a critical security veto, while linear credit weighting allows a single overconfident or hallucinating worker to dump all credits and hijack consensus. Quadratic Voting solves both pathologies simultaneously.",
        formula: {
          label: "Quadratic Cost & Effective Voting Power",
          expression: "C(v) = v²    ⟹    P(c) = sign(c) · √|c|    ⟹    S(proposal) = Σ_{i=1..N} sign(c_i) · √|c_i|",
          note: "Each worker receives a bounded credit budget per ballot. Doubling voting power from 2 to 4 costs 4× as many credits (4 → 16), so marginal influence decays as 1 / (2√|c|). Even a runaway agent spending 25 credits achieves only +5.0 power — cleanly outvoted by three balanced +9 specialists (+9.0).",
        },
      },
      {
        heading: "3. Worked Ballot Example: Payment Settlement Architecture",
        body: "Below is an exact tally from a 4-specialist Hive-Mind evaluating two competing settlement architectures: Option A (Two-Phase Sorted Lock + Decimal Engine) vs. Option B (Optimistic Float64 Retry Queue).",
        table: {
          headers: ["Specialist Worker", "Option A Credits → Power", "Option B Credits → Power", "Rationale"],
          rows: [
            ["Architect (claude-opus-5-5)", "+9 credits → +3.00", "-9 credits → -3.00", "Sorted account-ID locks provably prevent AB-BA deadlocks"],
            ["Coder (claude-sonnet-5-5)", "+4 credits → +2.00", "+1 credit → +1.00", "Both implementable; Option A cleaner with idempotency keys"],
            ["Security Auditor (gemini-4-neon)", "+9 credits → +3.00", "-16 credits → -4.00", "Strong veto on Float64 IEEE-754 cent rounding drift (HZ-FIN-01)"],
            ["QA Verifier (gemini-4-hydrogen)", "+4 credits → +2.00", "+4 credits → +2.00", "Option A passes 100% of 400 fuzz cases; Option B fails 11"],
            ["TOTAL QUADRATIC SCORE", "+10.00 (WINNER)", "-4.00 (REJECTED)", "Promoted to HiveMemoryBank with SHA-256 consensus receipt"],
          ],
        },
      },
      {
        heading: "4. HiveMemoryBank & When to Choose Swarms vs. Hive-Minds",
        body: "Once a proposal passes quadratic quorum, HiveMemoryBank persists both the winning architecture and the rejected anti-pattern (with causal tags such as HZ-FIN-01) into shared Neural Mesh memory. Future missions hit the Reflex Cache instead of re-debating settled decisions.",
        table: {
          headers: ["Dimension", "Decentralized CRDT Swarms", "Queen-Worker Hive-Minds"],
          rows: [
            ["Topology", "Leaderless peer-to-peer mesh", "Hierarchical Queen + heterogeneous specialist panel"],
            ["Coordination Primitive", "LWW-Element-Set CRDT + tail-pop work-stealing", "Quadratic Voting C(v) = v² + Sheaf consistency check"],
            ["Best Workloads", "High-volume triage, ETL, batch refactoring, webhook fan-out", "Architecture design, security audits, SOX/HIPAA reviews, DB migrations"],
            ["Latency Profile", "Sub-millisecond dispatch (3.1 µs local IPC)", "Multi-specialist deliberation + quorum verification"],
            ["Plan Availability", "Builder ($79/mo annual · $99/mo) & higher", "Growth Team ($159/seat annual · $199/seat) & higher"],
          ],
        },
      },
    ],
    codeTitle: "Run a Queen-Worker Quadratic Voting Hive-Mind (Python)",
    codeLang: "python",
    code: `from nexos_sdk import NexosHive, NexosModelRouter

hive = NexosHive(
    queen_id="cto-hive-queen",
    router=NexosModelRouter(enable_reflex_cache=True),
)
hive.register_worker("architect-1", specialty="architecture", preferred_model="claude-opus-5-5")
hive.register_worker("coder-1", specialty="implementation", preferred_model="claude-sonnet-5-5")
hive.register_worker("auditor-1", specialty="security", preferred_model="gemini-4-neon")
hive.register_worker("qa-1", specialty="verification", preferred_model="gemini-4-hydrogen")

# Quadratic Voting: C(v) = v^2 => Effective Power = sign(credits) * sqrt(|credits|)
winner = hive.run_quadratic_vote(
    proposals=["sorted_lock_decimal", "optimistic_float64"],
    ballots={
        "sorted_lock_decimal": {"architect-1": 9, "coder-1": 4, "auditor-1": 9, "qa-1": 4},
        "optimistic_float64": {"architect-1": -9, "coder-1": 1, "auditor-1": -16, "qa-1": 4},
    },
)
print("Winner:", winner.proposal_id, "Quadratic Score:", winner.quadratic_score)
# -> Winner: sorted_lock_decimal  Quadratic Score: 10.0`,
    codeTabs: [
      {
        label: "Python SDK",
        lang: "python",
        title: "quadratic_hive_mind.py",
        code: `from nexos_sdk import NexosHive, NexosModelRouter

hive = NexosHive(
    queen_id="cto-hive-queen",
    router=NexosModelRouter(enable_reflex_cache=True),
)
hive.register_worker("architect-1", specialty="architecture", preferred_model="claude-opus-5-5")
hive.register_worker("coder-1", specialty="implementation", preferred_model="claude-sonnet-5-5")
hive.register_worker("auditor-1", specialty="security", preferred_model="gemini-4-neon")
hive.register_worker("qa-1", specialty="verification", preferred_model="gemini-4-hydrogen")

# Quadratic Voting: C(v) = v^2 => Effective Power = sign(credits) * sqrt(|credits|)
winner = hive.run_quadratic_vote(
    proposals=["sorted_lock_decimal", "optimistic_float64"],
    ballots={
        "sorted_lock_decimal": {"architect-1": 9, "coder-1": 4, "auditor-1": 9, "qa-1": 4},
        "optimistic_float64": {"architect-1": -9, "coder-1": 1, "auditor-1": -16, "qa-1": 4},
    },
)
print("Winner:", winner.proposal_id, "Quadratic Score:", winner.quadratic_score)`,
      },
      {
        label: "TypeScript SDK",
        lang: "typescript",
        title: "quadraticHiveMind.ts",
        code: `import { NexosHive, NexosModelRouter } from "@nexos/sdk";

const hive = new NexosHive("cto-hive-queen", new NexosModelRouter({ enableReflexCache: true }));
hive.registerWorker("architect-1", "architecture");
hive.registerWorker("coder-1", "implementation");
hive.registerWorker("auditor-1", "security");
hive.registerWorker("qa-1", "verification");

// Cost C(v) = v^2  =>  Power = sign(c) * Math.sqrt(Math.abs(c))
const tally = hive.quadraticTally([
  { proposal: "sorted_lock_decimal", credits: [9, 4, 9, 4] },
  { proposal: "optimistic_float64", credits: [-9, 1, -16, 4] },
]);
console.log("Winning Architecture:", tally[0]);`,
      },
      {
        label: "Cloud MCP JSON-RPC",
        lang: "json",
        title: "POST https://nexos-agents-1.vercel.app/api/mcp (nexos_hive_vote)",
        code: `{
  "jsonrpc": "2.0",
  "id": 11,
  "method": "tools/call",
  "params": {
    "name": "nexos_hive_vote",
    "arguments": {
      "directive": "Select multi-currency ledger locking strategy for SOX-404 compliance",
      "proposals": [
        "Option A: Two-Phase Sorted Lock + Decimal Engine",
        "Option B: Optimistic Float64 Retry Queue"
      ]
    }
  }
}`,
      },
    ],
    related: [
      { label: "Decentralized CRDT Swarms", href: "/docs/swarms" },
      { label: "Neural Mesh Cognitive Architecture", href: "/docs/neural-mesh-algorithms" },
      { label: "Pricing & ROI Economics", href: "/docs/pricing-roi" },
    ],
  },

  "dynamic-routing": {
    slug: "dynamic-routing",
    section: "Collective Intelligence",
    groupId: "collective-intelligence",
    readingTime: "10 min read",
    sourcePage: { label: "Live Routing Explorer", href: "/llm-routing" },
    title: "Dynamic Per-Turn LLM Routing",
    description:
      "Score epistemic complexity in under 2 milliseconds using KAN Chebyshev splines and cascade every agent turn across a 5-tier model hierarchy spanning 9 frontier models, local Ollama, and a 3.1 µs zero-token Reflex Cache.",
    highlights: [
      "5-Tier Cascade cuts frontier LLM spend up to 95.6% (from $31,500 down to $1,378 per 1M runs vs static GPT-6.3 Astra)",
      "Empirical multi-difficulty benchmark lifts pass rate from 75.0% (static Always-Strong) to 100.0% via optimal specialist matching",
      "Zero-markup BYOK gateway with automatic confidence-gated escalation (p_conf < 0.82) to Tier 4 flagship reasoning",
    ],
    sections: [
      {
        heading: "1. The 5-Tier Dynamic Routing Cascade",
        body: "Most production agent loops waste 70–85% of their token spend sending trivial classification, JSON formatting, and tool-argument checks to $10/$50 flagship models. Nexos scores every turn before dispatch and assigns the lowest-cost tier guaranteed to clear verifier assertions.",
        table: {
          headers: ["Tier", "Complexity Score", "Model IDs & List Price ($/1M in/out)", "Target Workloads"],
          rows: [
            ["Tier 0 · Reflex Cache", "Verified Match", "neural-mesh-reflex-cache ($0.00 / $0.00)", "Repeat verified invariants returned in 3.1 µs with 0 LLM tokens"],
            ["Tier 1 · Ultra-Fast / Local", "s < 0.36", "gemini-4-hydrogen ($1.50 / $7.50) · ollama/qwen3.5:4b ($0)", "Triage, classification, extraction, JSON tagging, summarization"],
            ["Tier 2 · Balanced Coding", "0.36 ≤ s < 0.58", "claude-sonnet-5-5 ($2.00 / $10.00) · gpt-5-3-codex ($1.75 / $14.00)", "Scoped code refactoring, unit tests, API schema migrations"],
            ["Tier 3 · Advanced Eng.", "0.58 ≤ s < 0.82", "gpt-5-4 ($2.50 / $15.00) · gemini-4-neon ($3.00 / $15.00)", "Multi-file concurrency fixes, SQL synthesis, systems architecture"],
            ["Tier 4 · Ultra-Flagship", "s ≥ 0.82", "gpt-6-3-astra ($10/$50) · gpt-6-2-astra ($8/$40) · claude-opus-5-5 ($4/$20) · gemini-4-carbon ($4/$20)", "Formal security proofs, Byzantine CRDTs, SOX audits (-64.4% prompt cut)"],
          ],
        },
      },
      {
        heading: "2. KAN Chebyshev Spline Epistemic Complexity Scoring",
        body: "Using an LLM to route another LLM adds latency and cost. Nexos compiles a Kolmogorov-Arnold Network (KAN) using Chebyshev polynomial splines T_k inside Rust System 1, scoring prompt structure, AST depth, causal hazard density, and historical verifier entropy in under 2 milliseconds.",
        formula: {
          label: "KAN Chebyshev Complexity Gate",
          expression: "s(x) = σ( Σ_{j=1..d} Σ_{k=0..K} c_{j,k} · T_k(φ_j(x)) ),   thresholds τ = (0.36, 0.58, 0.82)",
          note: "Where T_0(u) = 1, T_1(u) = u, T_k(u) = 2u·T_{k-1}(u) - T_{k-2}(u). Online K-FAC EWC updates calibrate spline coefficients c_{j,k} from live verifier outcomes without catastrophic forgetting.",
        },
      },
      {
        heading: "3. Empirical Benchmark Proof & 9-Model Spend Comparison",
        body: "Dynamic routing is not a quality trade-off — it improves accuracy while cutting median p50 latency 2.4×–4.1×. Combining Ephemeral Harness v2 (-64.4% prompt compression), Reflex Cache hits, and per-turn tiering produces a unified blended cost of $1,378 per 1M agent runs.",
        callout: {
          tone: "proof",
          title: "Empirical Multi-Difficulty Verdict: 75.0% → 100.0% Accuracy at -95.6% Max Spend",
          body: "In our controlled multi-difficulty benchmark, Static Always-Strong (7.6B) scored 75.0% and Static Always-Cheap (3.1B) scored 75.0%, whereas the Dynamic Complexity Router achieved 100.0% pass rate — avoiding over-reasoning errors on tight formatting constraints while routing hard invariants to flagship depth.",
        },
        table: {
          headers: ["Baseline Frontier Model", "List Price (In / Out per 1M)", "Static 1M Runs", "Nexos Routed 1M Runs", "Spend Reduction"],
          rows: [
            ["gpt-6-3-astra", "$10.00 / $50.00", "$31,500", "$1,378", "-95.6%"],
            ["gpt-6-2-astra", "$8.00 / $40.00", "$25,200", "$1,378", "-94.5%"],
            ["claude-opus-5-5", "$4.00 / $20.00", "$12,600", "$1,378", "-89.1%"],
            ["gemini-4-carbon", "$4.00 / $20.00", "$12,600", "$1,378", "-89.1%"],
            ["gemini-4-neon", "$3.00 / $15.00", "$9,450", "$1,378", "-85.4%"],
            ["gpt-5-4", "$2.50 / $15.00", "$8,750", "$1,378", "-84.2%"],
            ["gpt-5-3-codex", "$1.75 / $14.00", "$7,350", "$1,378", "-81.3%"],
            ["claude-sonnet-5-5", "$2.00 / $10.00", "$6,300", "$1,378", "-78.1%"],
            ["gemini-4-hydrogen", "$1.50 / $7.50", "$4,725", "$1,378", "-70.8%"],
          ],
        },
      },
      {
        heading: "4. BYOK Zero-Markup Gateway & Confidence-Gated Escalation",
        body: "Bring your existing Anthropic, Google Vertex/AI Studio, OpenAI, and local Ollama credentials with 0% token markup. Whenever a lower-tier response fails a deterministic JSON schema check, sandboxed unit test, or log-probability confidence gate (confidence < 0.82), Nexos transparently escalates that single turn to Tier 4 and feeds the correction back into the KAN spline router.",
      },
    ],
    codeTitle: "Per-Turn 5-Tier Dynamic Router (Python)",
    codeLang: "python",
    code: `from nexos_sdk import NexosModelRouter

router = NexosModelRouter(
    enable_reflex_cache=True,
    confidence_escalation_threshold=0.82,
    tier_map={
        "easy": "gemini-4-hydrogen",     # s < 0.36  ($1.50 / $7.50)
        "medium": "claude-sonnet-5-5",   # 0.36-0.57 ($2.00 / $10.00 or gpt-5-3-codex)
        "advanced": "gpt-5-4",           # 0.58-0.81 ($2.50 / $15.00 or gemini-4-neon)
        "flagship": "gpt-6-3-astra",     # s >= 0.82 ($10/$50 or claude-opus-5-5 / gemini-4-carbon)
    },
)

decision = router.route("Classify invoice alert into BILLING or FRAUD and emit strict JSON.")
print(decision.tier, decision.model_id, f"-{decision.estimated_savings_pct}%")
# -> Tier 1 · Ultra-Fast  gemini-4-hydrogen  -95.6%`,
    codeTabs: [
      {
        label: "Python SDK",
        lang: "python",
        title: "dynamic_frontier_router.py",
        code: `from nexos_sdk import NexosModelRouter

router = NexosModelRouter(
    enable_reflex_cache=True,
    confidence_escalation_threshold=0.82,
    tier_map={
        "easy": "gemini-4-hydrogen",     # s < 0.36  ($1.50 / $7.50)
        "medium": "claude-sonnet-5-5",   # 0.36-0.57 ($2.00 / $10.00 or gpt-5-3-codex)
        "advanced": "gpt-5-4",           # 0.58-0.81 ($2.50 / $15.00 or gemini-4-neon)
        "flagship": "gpt-6-3-astra",     # s >= 0.82 ($10/$50 or claude-opus-5-5 / gemini-4-carbon)
    },
)

decision = router.route("Classify invoice alert into BILLING or FRAUD and emit strict JSON.")
print(decision.tier, decision.model_id, f"-{decision.estimated_savings_pct}%")`,
      },
      {
        label: "TypeScript SDK",
        lang: "typescript",
        title: "dynamicFrontierRouter.ts",
        code: `import { NexosModelRouter } from "@nexos/sdk";

const router = new NexosModelRouter({
  enableReflexCache: true,
  confidenceEscalationThreshold: 0.82,
  budgetCapUsd: 5000,
});

const easy = router.route("Summarize customer ticket #401 into 3 tags");
// -> { modelId: "gemini-4-hydrogen", complexityScore: 0.07, savingsVsGptAstraPct: 95.6 }

const hard = router.route("Formal Byzantine deadlock & SOX-404 CRDT security proof");
// -> { modelId: "gpt-6-3-astra", alternatives: ["claude-opus-5-5", "gemini-4-carbon"], complexityScore: 0.90 }`,
      },
      {
        label: "Cloud MCP JSON-RPC",
        lang: "json",
        title: "POST https://nexos-agents-1.vercel.app/api/mcp (nexos_route_llm)",
        code: `{
  "jsonrpc": "2.0",
  "id": 12,
  "method": "tools/call",
  "params": {
    "name": "nexos_route_llm",
    "arguments": {
      "prompt": "Refactor PostgreSQL advisory lock acquisition to eliminate AB-BA deadlock",
      "allow_local_fallback": false
    }
  }
}`,
      },
    ],
    related: [
      { label: "Pricing & ROI Economics", href: "/docs/pricing-roi" },
      { label: "LLM Gateway Policies", href: "/docs/langsmith/llm-gateway" },
      { label: "Neural Mesh Cognitive Architecture", href: "/docs/neural-mesh-algorithms" },
    ],
  },

  /* ==========================================================================
   * 3. NEURAL MESH & SELF-EVOLUTION
   * ========================================================================== */
  "neural-mesh-algorithms": {
    slug: "neural-mesh-algorithms",
    section: "Neural Mesh & Self-Evolution",
    groupId: "neural-mesh",
    readingTime: "12 min read",
    sourcePage: { label: "Neural Mesh Platform", href: "/neural-mesh" },
    title: "Neural Mesh Cognitive Architecture",
    description:
      "Deep technical specification of Nexos's Dual-Process Cognitive Architecture: Rust System 1 coprocessor (< 2 ms gating, 3.1 µs IPC, Int8 SIMD memory), Ephemeral Harness v2, Pearl SCM Causal Hazard Guards, KAN Contextual Bandits, Modern Hopfield Memory, K-FAC EWC, and Sheaf Cohomology consensus.",
    highlights: [
      "Dual-Process split: compiled Rust System 1 runs gating, SIMD recall, and hazard checks in < 2 ms before any System 2 LLM token is billed",
      "Ephemeral Harness v2 slices monolithic prompts and 15+ tool schemas by -64.4% on Round 1 and scrubs scratchpads 100% on exit",
      "K-FAC Elastic Weight Consolidation + Sheaf Cohomology enable continuous online self-evolution without catastrophic forgetting or peer contradiction",
    ],
    sections: [
      {
        heading: "1. Rust System 1 Coprocessor (< 2 ms Gating · 3.1 µs IPC · Int8 SIMD)",
        body: "Stateless Python agent wrappers spend hundreds of milliseconds serializing JSON prompts and repeating failed attempts. Nexos offloads fast cognitive primitives into a compiled Rust System 1 coprocessor that sits directly in front of System 2 frontier LLMs.",
        table: {
          headers: ["Subsystem", "Implementation", "Verified Latency / Footprint"],
          rows: [
            ["Domain & Complexity Gate", "KAN Chebyshev spline evaluator in Rust", "< 2.0 ms p99 (zero LLM call)"],
            ["Zero-Copy Inter-Agent Bus", "SPMC binary shared-memory ring buffer (ZeroCopyMemoryBus)", "3.1 µs median publish-to-read"],
            ["Associative Vector Store", "512-dim Int8 quantized SIMD (AVX2 / NEON) cosine scan", "4× RAM compression, sub-ms top-k"],
            ["Federated Router State", "Compact quantized Hebbian synaptic weight snapshot", "5.6 KB portable binary diff"],
          ],
        },
      },
      {
        heading: "2. Ephemeral Harness v2 (-64.4% Prompt Slicing)",
        body: "Instead of passing a 12,000-token enterprise handbook and 15+ tool JSON schemas into every LLM turn, EphemeralHarnessManager creates a scoped per-task execution envelope. It injects only the top-k Hopfield Cognitive Engrams and 2–3 domain-relevant tools, executes verification, distills new invariants, and wipes the scratchpad completely upon exit so context drift never accumulates.",
      },
      {
        heading: "3. Causal ObstaclePredictor (Pearl Structural Causal Model)",
        body: "ObstaclePredictor evaluates counterfactual failure risk P(Failure | do(action), context) BEFORE code or API calls are generated, injecting targeted guardrails directly into the sliced prompt.",
        table: {
          headers: ["Hazard ID", "Severity", "Trigger Domain", "Injected Pre-Execution Mitigation"],
          rows: [
            ["HZ-FIN-01", "HIGH", "Money, billing, Stripe, ledger, tax, ASC-606", "Forbid IEEE-754 float; enforce Decimal + ROUND_HALF_EVEN + atomic idempotency keys."],
            ["HZ-CONC-02", "HIGH", "Async, locks, queues, webhooks, workers, swarms", "Acquire multi-resource locks in canonical sorted-ID order to prevent AB-BA deadlocks + bounded backoff."],
            ["HZ-SEC-03", "CRITICAL", "Auth, JWT, secrets, SQL, RBAC/ABAC, admin", "Enforce parameterized SQL, constant-time HMAC verification, and server-side entitlement checks."],
            ["HZ-GEN-00", "LOW", "General multi-step tool execution", "Enforce strict JSON schema assertions and Ephemeral Harness tool scoping (-64.4% bloat)."],
          ],
        },
      },
      {
        heading: "4. KAN Contextual Bandits & Modern Hopfield Associative Memory",
        body: "Verified solutions are stored as dense Cognitive Engrams retrieved via continuous Modern Hopfield energy minimization, while KAN Contextual Bandits learn which specialist model and harness template maximize verifier pass rate per dollar.",
        formula: {
          label: "Modern Hopfield Single-Step Engram Retrieval",
          expression: "ξ_new = X · softmax( β · Xᵀ ξ )",
          note: "With inverse temperature β > 0 and stored verified pattern matrix X ∈ ℝ^{512×M} (Int8 SIMD quantized), Hopfield attention achieves exponential storage capacity and single-step convergence to the exact verified engram.",
        },
      },
      {
        heading: "5. K-FAC Elastic Weight Consolidation (Zero Catastrophic Forgetting)",
        body: "Online self-evolution fails in naive systems because optimizing for today's high-frequency tickets erodes rare, mission-critical skills (such as quarterly SOX-404 audits). Nexos regularizes synaptic updates with Kronecker-Factored Approximate Curvature (K-FAC) Fisher Information matrices.",
        formula: {
          label: "K-FAC EWC Regularized Synaptic Objective",
          expression: "L_EWC(θ) = L_new(θ) + (λ / 2) · (θ - θ*)ᵀ (A ⊗ G) (θ - θ*)",
          note: "Approximating the Fisher matrix block-wise as F_KFAC ≈ A ⊗ G preserves curvature fidelity at O(d²) cost instead of O(d⁴), locking high-importance routing synapses θ* while remaining plastic for novel domains.",
        },
      },
      {
        heading: "6. Sheaf Cohomology Multi-Agent Semantic Consensus",
        body: "When multiple specialist agents inspect overlapping parts of a codebase or compliance ledger, naive string concatenation hides contradictions. Nexos models the agent graph G = (V, E) as a cellular sheaf F assigning vector spaces F(v) to agents and restriction maps F_{v→e} to shared claims.",
        formula: {
          label: "Global Consistency Section (Zeroth Sheaf Cohomology)",
          expression: "H⁰(G, F) = ker(δ⁰) = { s ∈ C⁰(G, F) | F_{u→e}(s_u) = F_{v→e}(s_v)  ∀ e = (u, v) ∈ E }",
          note: "Minimizing the sheaf Dirichlet energy E(s) = sᵀ L_F s = ||δ⁰ s||² via the sheaf Laplacian L_F = δ⁰ᵀ δ⁰ immediately flags non-zero coboundary tension (H¹ obstructions) and escalates conflicting claims to Hive-Mind Quadratic Voting.",
        },
      },
    ],
    codeTitle: "Attach Full Neural Mesh Pipeline to Any Agent (Python)",
    codeLang: "python",
    code: `from nexos.langchain_bridge import NeuralMeshLangChainMiddleware

mesh = NeuralMeshLangChainMiddleware(
    ewc_lambda=0.45,
    hopfield_beta=8.0,
    enable_scm_obstacle_predictor=True,
)

# 1. System 1 (< 2 ms): Hopfield recall + SCM hazards + Ephemeral Harness slicing (-64.4%)
prep = mesh.prepare_ephemeral_prompt(
    task_id="settle_batch_881",
    user_prompt="Transfer $19.95 across concurrent multi-tenant accounts with audit trail",
    monolithic_system_prompt=FULL_ENTERPRISE_HANDBOOK,
    all_tools=ALL_15_TOOLS,
)
print("Hazards:", prep["detected_hazards"])   # ['HZ-FIN-01', 'HZ-CONC-02']
print("Prompt cut:", prep["prompt_reduction_pct"], "%")

# 2. System 2: Invoke routed model with compact harness, then consolidate via K-FAC EWC
response = llm.invoke(prep["harness_system_prompt"], prep["user_prompt"])
mesh.consolidate_experience(prep, response, verified_score=1.0)`,
    codeTabs: [
      {
        label: "Python Middleware",
        lang: "python",
        title: "neural_mesh_pipeline.py",
        code: `from nexos.langchain_bridge import NeuralMeshLangChainMiddleware

mesh = NeuralMeshLangChainMiddleware(
    ewc_lambda=0.45,
    hopfield_beta=8.0,
    enable_scm_obstacle_predictor=True,
)

# 1. System 1 (< 2 ms): Hopfield recall + SCM hazards + Ephemeral Harness slicing (-64.4%)
prep = mesh.prepare_ephemeral_prompt(
    task_id="settle_batch_881",
    user_prompt="Transfer $19.95 across concurrent multi-tenant accounts with audit trail",
    monolithic_system_prompt=FULL_ENTERPRISE_HANDBOOK,
    all_tools=ALL_15_TOOLS,
)
print("Hazards:", prep["detected_hazards"])   # ['HZ-FIN-01', 'HZ-CONC-02']
print("Prompt cut:", prep["prompt_reduction_pct"], "%")

# 2. System 2: Invoke routed model with compact harness, then consolidate via K-FAC EWC
response = llm.invoke(prep["harness_system_prompt"], prep["user_prompt"])
mesh.consolidate_experience(prep, response, verified_score=1.0)`,
      },
      {
        label: "TypeScript SDK",
        lang: "typescript",
        title: "neuralMeshBridge.ts",
        code: `import { NeuralMeshMiddleware } from "@nexos/neural-mesh";

const mesh = new NeuralMeshMiddleware({
  ephemeralHarness: true,
  scmHazardGuard: true,
  hopfieldBeta: 8.0,
  ewcProtection: "kfac",
});

const envelope = await mesh.prepare({
  taskId: "settle_batch_881",
  prompt: "Transfer $19.95 across concurrent accounts with SOX audit receipt",
  tools: allOrgTools,
});
console.log(envelope.hazards, envelope.slicedTools, envelope.promptReductionPct);`,
      },
      {
        label: "Cloud MCP Hazard Pre-Check",
        lang: "json",
        title: "POST https://nexos-agents-1.vercel.app/api/mcp (nexos_predict_hazards)",
        code: `{
  "jsonrpc": "2.0",
  "id": 21,
  "method": "tools/call",
  "params": {
    "name": "nexos_predict_hazards",
    "arguments": {
      "prompt": "Process concurrent Stripe invoice webhooks with JWT auth and currency rounding"
    }
  }
}`,
      },
    ],
    related: [
      { label: "Custom Domain Agent Trainer", href: "/docs/domain-trainer" },
      { label: "Dynamic LLM Routing", href: "/docs/dynamic-routing" },
      { label: "Nexos Engine Auto-Remediation", href: "/docs/langsmith/engine" },
    ],
  },

  "domain-trainer": {
    slug: "domain-trainer",
    section: "Neural Mesh & Self-Evolution",
    groupId: "neural-mesh",
    readingTime: "8 min read",
    sourcePage: { label: "Domain Agent Trainer", href: "/neural-mesh#trainer" },
    title: "Custom Domain Agent Trainer",
    description:
      "Compile your private code repositories, scientific research corpora, enterprise SOPs, and version-pinned tech stacks into self-evolving specialist agents with verifiable cost decay and zero-lock-in Docker/Kubernetes export.",
    highlights: [
      "4 specialized ingestion pipelines: Code AST + pytest, Research Corpora + formal verification, Enterprise SOPs + ABAC, and Version-Pinned Tech Stacks",
      "Self-evolution cost-decay curve drives prompt footprints from Run 1 (-74%) to Run 10 (-88%) down to 0 tokens (3.1 µs IPC) on verified repeats",
      "One-command Docker and Kubernetes Helm export bundles Apache-2.0 graph code + portable 5.6 KB Hebbian router state with zero lock-in",
    ],
    sections: [
      {
        heading: "1. Four Specialized Domain Training Pipelines",
        body: "Generic RAG retrieves noisy text chunks without verifying whether generated actions obey your organization's invariants. Nexos Domain Trainer compiles structured graphs, formal verifiers, and Ephemeral Harnesses tuned to four primary enterprise domains.",
        table: {
          headers: ["Pipeline", "CLI Flag", "Compiled Artifacts & Verifiers", "Primary Outcome"],
          rows: [
            ["Code Repositories", "--repo <git-url>", "Tree-sitter AST symbol & call-graph index (src/codemem), scoped linter, Firecracker pytest / race detector", "Only test-verified patches consolidate into Cognitive Engrams"],
            ["Research Corpora", "--research ./papers/", "Citation & equation graph in 512-dim Int8 SIMD store, unit/sign causal guards, Lean 4 / SMT formal witness check", "Eliminates mathematical & citation hallucinations"],
            ["Enterprise SOPs", "--company ./sops/", "ASC-606 revenue cutoff & SOX-404 segregation invariants, ABAC-scoped collective Fleet memory, SHA-256 receipts", "-90% human escalations with cryptographic audit trails"],
            ["Version-Pinned Stacks", "--stack nextjs15,rust,k8s", "Pinned API contract manifests, 3-class fault healer (Env / Contract / Logic rollback), 5.6 KB federated state", "Zero deprecated-API hallucinations · 8.7× faster CI"],
          ],
        },
      },
      {
        heading: "2. Self-Evolution Cost-Decay Curve",
        body: "Because passing verifications continually promote compact engrams into Hopfield memory and calibrate KAN routing weights under K-FAC EWC protection, every production run lowers both latency and token expenditure.",
        table: {
          headers: ["Evolution Stage", "Avg Prompt Tokens", "Token Reduction", "Execution Latency", "Mechanism Active"],
          rows: [
            ["Stateless Baseline", "1,546 tok", "0%", "1,850 ms", "Monolithic handbook + 15 raw tools sent on every turn"],
            ["Run 1 (Cold Domain)", "402 tok", "-74%", "540 ms", "Tree-sitter AST slice + Ephemeral Harness v2 + SCM pre-check"],
            ["Run 10 (Evolved)", "180 tok", "-88%", "290 ms", "K-FAC EWC routing to Tier 1/2 + Hopfield engram recall"],
            ["Verified Repeat Hit", "0 LLM tok", "-100% LLM", "3.1 µs IPC", "Signed Reflex Cache engram returned directly from Rust bus"],
          ],
        },
        callout: {
          tone: "proof",
          title: "Available on Scale ($559/mo annual) & Enterprise ($3,520/mo annual)",
          body: "Domain training jobs execute inside isolated Firecracker MicroVMs or inside your own VPC (Hybrid BYOC / Air-Gapped Kubernetes). Proprietary source code and SOP corpora are never shared across tenant boundaries or used to train third-party foundation models.",
        },
      },
      {
        heading: "3. Zero-Lock-In Docker & Kubernetes Export",
        body: "Every domain-trained agent exports cleanly as a self-contained runtime containing Apache-2.0 Nexos Graph / LangGraph source code, your compiled Ephemeral Harness definitions, a portable 5.6 KB federated Hebbian router checkpoint, and production-ready Dockerfile + Helm manifests.",
      },
    ],
    codeTitle: "Train Across All 4 Domains & Export to Docker/K8s",
    codeLang: "bash",
    code: `# 1. Train on a private Git repository (Tree-sitter AST + pytest + K-FAC EWC)
nexos train --repo https://github.com/my-org/payments-core --framework pytest --ewc-protect

# 2. Train on scientific research PDFs with Lean 4 / SMT formal verification
nexos train --research ./papers/ --verify lean4-smt --consolidate-cls

# 3. Train on enterprise finance SOPs with ABAC namespace isolation
nexos train --company ./enterprise_sops/ --abac-namespace finops --audit-receipts

# 4. Train on a version-pinned tech stack with 3-class autonomous fault healing
nexos train --stack nextjs15,rust,k8s,postgres17 --pin-versions --self-heal

# 5. Export standalone zero-lock-in Docker + Kubernetes Helm bundle
nexos export --agent payments-core-specialist --format docker-k8s --out ./deploy/`,
    codeTabs: [
      {
        label: "CLI Pipelines",
        lang: "bash",
        title: "Train 4 domains & export Docker/K8s bundle",
        code: `# 1. Train on a private Git repository (Tree-sitter AST + pytest + K-FAC EWC)
nexos train --repo https://github.com/my-org/payments-core --framework pytest --ewc-protect

# 2. Train on scientific research PDFs with Lean 4 / SMT formal verification
nexos train --research ./papers/ --verify lean4-smt --consolidate-cls

# 3. Train on enterprise finance SOPs with ABAC namespace isolation
nexos train --company ./enterprise_sops/ --abac-namespace finops --audit-receipts

# 4. Train on a version-pinned tech stack with 3-class autonomous fault healing
nexos train --stack nextjs15,rust,k8s,postgres17 --pin-versions --self-heal

# 5. Export standalone zero-lock-in Docker + Kubernetes Helm bundle
nexos export --agent payments-core-specialist --format docker-k8s --out ./deploy/`,
      },
      {
        label: "Python SDK",
        lang: "python",
        title: "train_domain_agent.py",
        code: `from nexos_sdk.trainer import DomainTrainer

trainer = DomainTrainer(ewc_protect=True, sandbox="firecracker")
job = trainer.compile_repo(
    repo_url="https://github.com/my-org/payments-core",
    test_command="pytest -q",
    abac_namespace="payments-engineering",
)
print("Engrams verified:", job.engram_count, "Run-1 token cut:", job.prompt_reduction_pct)
job.export_bundle(fmt="docker-k8s", output_dir="./dist/payments-agent")`,
      },
      {
        label: "Helm Values (K8s)",
        lang: "json",
        title: "deploy/nexos-agent-values.json",
        code: `{
  "agentName": "payments-core-specialist",
  "replicas": 4,
  "neuralMesh": {
    "ipcMode": "rust-spmc-zero-copy",
    "hebbianStateBundle": "/etc/nexos/router-5.6kb.bin",
    "ewcProtection": true
  },
  "networkPolicy": {
    "airGapped": true,
    "egressAllowlist": ["internal-vllm.corp.local:8000"]
  }
}`,
      },
    ],
    related: [
      { label: "Neural Mesh Cognitive Architecture", href: "/docs/neural-mesh-algorithms" },
      { label: "Deploy Overview", href: "/docs/langsmith/deploy-overview" },
      { label: "Pricing & ROI Economics", href: "/docs/pricing-roi" },
    ],
  },

  /* ==========================================================================
   * 4. AGENT RUNTIME
   * ========================================================================== */
  "build-overview": {
    slug: "build-overview",
    section: "Agent Runtime",
    groupId: "agent-runtime",
    readingTime: "6 min read",
    sourcePage: { label: "Open-Source SDKs", href: "/langchain" },
    title: "Build Overview",
    description:
      "Choose the exact level of abstraction for your AI agents — from batteries-included Deep Agents harnesses to quick-start Nexos Core / LangChain to low-level deterministic Nexos Graph / LangGraph — accelerated everywhere by Neural Mesh.",
    highlights: [
      "Three Apache-2.0 open-source layers: Deep Agents (full harness), Nexos Core / LangChain (quick start), Nexos Graph / LangGraph (deterministic DAGs)",
      "Model-agnostic across GPT-6.3 Astra, Claude 5.5, Gemini 4, AWS Bedrock, Vertex AI, and local Ollama / vLLM",
      "Drop-in Neural Mesh middleware compresses monolithic system prompts by -64.4% on Round 1 and propagates verified fixes in 3.1 µs",
    ],
    sections: [
      {
        heading: "1. Choosing Your Build Layer",
        body: "Modern production agent systems span a spectrum from open-ended autonomous research to tightly regulated transactional workflows. Nexos supports all three abstraction tiers seamlessly on one unified runtime.",
        table: {
          headers: ["Layer", "Abstraction Level", "Best Used For", "Neural Mesh Integration"],
          rows: [
            ["Deep Agents", "Full autonomous harness", "Multi-hour coding, research, and recursive HTN missions", "Built-in EphemeralHarnessManager + 3-class Self-Healing Supervisor"],
            ["Nexos Core (LangChain)", "Composable chains & tools", "Rapid prototyping and standard tool-calling loops", "3-line NeuralMeshLangChainMiddleware wrapper"],
            ["Nexos Graph (LangGraph)", "Explicit cyclic state DAGs", "Regulated workflows with ACID checkpoints & human interrupts", "Drop-in NeuralMeshLangGraphStore + CRDT Swarm sync"],
          ],
        },
      },
      {
        heading: "2. Adding the Neural Mesh Cognitive Fabric",
        body: "Unlike stateless agent frameworks that re-send thousands of prompt and tool tokens on every turn, attaching NeuralMeshLangChainMiddleware intercepts each request in under 2 ms to classify domain affinity, anticipate causal hazards (HZ-FIN-01, HZ-CONC-02, HZ-SEC-03), slice tools, and recall verified collective engrams.",
      },
    ],
    codeTitle: "Quickstart: Build & Accelerate Any Agent (Python)",
    codeLang: "python",
    code: `from nexos.langchain_bridge import NeuralMeshLangChainMiddleware

mesh = NeuralMeshLangChainMiddleware()
prep = mesh.prepare_ephemeral_prompt(
    task_id="order_001",
    user_prompt="Verify concurrent inventory reservation without race conditions",
    monolithic_system_prompt=ENTERPRISE_HANDBOOK,
    all_tools=ALL_ORG_TOOLS,
)
print(f"Domain: {prep['domain']} | Tools sliced: {prep['sliced_tools']} | Prompt cut: {prep['prompt_reduction_pct']}%")`,
    related: [
      { label: "Deploy Overview", href: "/docs/langsmith/deploy-overview" },
      { label: "Neural Mesh Cognitive Architecture", href: "/docs/neural-mesh-algorithms" },
      { label: "Deep Agents Product Page", href: "/deep-agents" },
    ],
  },

  "langsmith/deploy-overview": {
    slug: "langsmith/deploy-overview",
    section: "Agent Runtime",
    groupId: "agent-runtime",
    readingTime: "7 min read",
    sourcePage: { label: "Agent Server", href: "/langsmith/agent-server" },
    title: "Deploy Overview",
    description:
      "Deploy stateful, long-running agents on Nexos Agent Server, Managed Agents, and Firecracker MicroVM Sandboxes across Cloud SaaS, Hybrid BYOC, or Air-Gapped Self-Hosted Kubernetes.",
    highlights: [
      "1-Click Deploy from GitHub with scale-to-zero serverless or dedicated HA server pools",
      "30+ built-in APIs: Assistants, Threads, Runs, Crons, Store, Human Interrupts, and native Streamable HTTP MCP exposure",
      "Sub-second Firecracker Sandboxes (< 450 ms cold boot) with $0 idle waste for untrusted code verification",
    ],
    sections: [
      {
        heading: "1. Four Production Deployment Topologies",
        body: "Every enterprise has distinct security, residency, and latency boundaries. Nexos offers four deployment topologies sharing the exact same API and MCP contract:",
        table: {
          headers: ["Topology", "Data Residency", "Target Plan", "SLA / Isolation"],
          rows: [
            ["Cloud SaaS (Serverless)", "Managed Nexos multi-region", "Builder ($79/mo annual) · Growth Team", "Scale-to-zero · Firecracker MicroVM sandboxes"],
            ["Dedicated Managed Pool", "Isolated tenant compute & Redis", "Scale ($559/mo annual · $699/mo)", "99.95% SLA · Custom Domain Trainer"],
            ["Hybrid BYOC", "Runtime, checkpoints & engrams inside your AWS/GCP/Azure VPC", "Enterprise ($3,520/mo annual)", "99.99% SLA · Zero Data Retention (ZDR)"],
            ["Air-Gapped Kubernetes", "100% self-hosted Helm chart with zero external egress", "Enterprise ($3,520/mo annual)", "99.99% SLA · SOC 2 / HIPAA / SOX-404"],
          ],
        },
      },
      {
        heading: "2. Transparent Commercial Plans & Scale-to-Zero Efficiency",
        body: "Serverless Agent Server deployments hibernate automatically when idle ($0 idle waste). Rather than opaque credit conversions, every commercial plan includes predictable monthly trace allowances (50K on Builder, 250K on Growth Team, 1.5M on Scale, 10M+ on Enterprise) plus zero-markup BYOK provider routing.",
      },
    ],
    codeTitle: "Deploy via CLI & Expose as Streamable HTTP MCP",
    codeLang: "bash",
    code: `# 1. Initialize & validate langgraph.json / nexos.json manifest
nexos init prod-triage --template neural-mesh-graph

# 2. Deploy serverless with scale-to-zero & Cloud MCP enabled
nexos deploy --tier serverless --expose-mcp --neural-mesh-sync

# 3. Verify live health & shared memory mesh status
export NEXOS_API_URL="https://nexos-agents-1.vercel.app"
nexos status --endpoint "$NEXOS_API_URL/api/mcp"`,
    related: [
      { label: "Cloud MCP Setup", href: "/docs/cloud-mcp" },
      { label: "Custom Domain Agent Trainer", href: "/docs/domain-trainer" },
      { label: "Pricing & ROI Economics", href: "/docs/pricing-roi" },
    ],
  },

  /* ==========================================================================
   * 5. AGENT IMPROVEMENT
   * ========================================================================== */
  "langsmith/observability": {
    slug: "langsmith/observability",
    section: "Agent Improvement",
    groupId: "agent-improvement",
    readingTime: "6 min read",
    sourcePage: { label: "Observability Product", href: "/langsmith/observability" },
    title: "Observability Overview",
    description:
      "Instrument any agent framework with OpenTelemetry-native tracing, hierarchical span waterfalls, real-time cost/latency dashboards, and Neural Mesh savings telemetry.",
    highlights: [
      "Zero-code auto-instrumentation via environment variables for LangChain, LangGraph, OpenAI, Anthropic, and Gemini",
      "Unified span waterfall capturing LLM calls, tool executions, subagents, SCM hazard predictions, and 3.1 µs Reflex Cache hits",
      "Real-time alerts on error spikes, latency regressions, and tenant budget threshold breaches",
    ],
    sections: [
      {
        heading: "1. Trace & Span Anatomy",
        body: "Each agent invocation creates a root Trace containing nested OpenTelemetry GenAI spans. Every span records exact prompt tokens, completion tokens, wall latency, model tier, and cryptographic engram receipts.",
        table: {
          headers: ["Span Name", "Typical Latency", "Captured Telemetry"],
          rows: [
            ["mesh.route_and_slice", "< 2.0 ms", "KAN complexity score, selected model tier, Ephemeral Harness compression %"],
            ["obstacle.scm_precheck", "< 1.0 ms", "Triggered hazard IDs (HZ-FIN-01, HZ-CONC-02, HZ-SEC-03) and injected guards"],
            ["llm.generate", "250–900 ms (or 3.1 µs cache)", "Model ID, input/output tokens, BYOK cost USD, confidence escalation flag"],
            ["engram.consolidate", "2.4 ms", "Verifier pass score, SHA-256 receipt digest, CRDT propagation count"],
          ],
        },
      },
      {
        heading: "2. Online Monitoring, PII Scrubbing & Warehouse Export",
        body: "Attach online evaluators and threshold rules directly to production trace streams so quality drops trigger instant Slack/PagerDuty notifications or feed directly into Nexos Engine for automated remediation. Export traces in bulk to ClickHouse, BigQuery, Snowflake, or S3 Parquet, or enable Zero Data Retention (ZDR) on Enterprise plans.",
      },
    ],
    codeTitle: "Enable OTel + Neural Mesh Tracing in 4 Environment Variables",
    codeLang: "bash",
    code: `export NEXOS_TRACING=true
export NEXOS_API_URL="https://nexos-agents-1.vercel.app"
export NEXOS_API_KEY="<YOUR_NEXOS_API_KEY>"
export NEXOS_PROJECT="production-agents"
export NEXOS_CAPTURE_MESH_TELEMETRY=true`,
    related: [
      { label: "Evaluation Overview", href: "/docs/langsmith/evaluation" },
      { label: "Nexos Engine", href: "/docs/langsmith/engine" },
      { label: "Observability Product", href: "/langsmith/observability" },
    ],
  },

  "langsmith/evaluation": {
    slug: "langsmith/evaluation",
    section: "Agent Improvement",
    groupId: "agent-improvement",
    readingTime: "7 min read",
    sourcePage: { label: "Evaluation Product", href: "/langsmith/evaluation" },
    title: "Evaluation Overview",
    description:
      "Measure and systematically improve agent reliability with curated datasets, offline CI experiments, online production evaluators, annotation queues, and Hebbwise prequential tournaments.",
    highlights: [
      "Convert production failure traces into versioned regression test cases in one click",
      "Combine deterministic sandboxed code/invariant assertions, LLM-as-judge rubrics, and human expert annotation queues",
      "Closed-loop Hebbwise tournaments convert winning experiment trajectories into K-FAC EWC-protected Neural Mesh upgrades",
    ],
    sections: [
      {
        heading: "1. Offline CI Gates vs. Online Production Evaluators",
        body: "Run offline evaluations in GitHub Actions on every pull request against versioned golden datasets to block accuracy, latency, or token-spend regressions before merge. Run online evaluators asynchronously on sampled production traffic to track real-world drift across GPT-6.3 Astra, Claude 5.5, and Gemini 4 model updates.",
      },
      {
        heading: "2. Closed-Loop Self-Evolution via Hebbwise",
        body: "Unlike static benchmark dashboards that require manual prompt hand-tuning, Nexos connects passing verification signals directly into Hebbwise prequential tournaments and K-FAC Elastic Weight Consolidation — automatically reinforcing winning routing paths and tool slices while guarding prior domains from regression.",
      },
    ],
    codeTitle: "Run an Automated Code + Invariant Evaluation Suite",
    codeLang: "python",
    code: `from nexos.eval import evaluate

summary = evaluate(
    target=my_agent,
    data="finance-ledger-tests-v3",
    evaluators=[verify_decimal_precision, verify_no_deadlock, llm_helpfulness_judge],
    experiment_prefix="neural-mesh-v2",
    consolidate_winners=True,
)
assert summary["pass_rate"] >= 0.95`,
    related: [
      { label: "Dynamic Routing Benchmark Proof", href: "/docs/dynamic-routing" },
      { label: "Nexos Engine", href: "/docs/langsmith/engine" },
      { label: "Evaluation Product", href: "/langsmith/evaluation" },
    ],
  },

  "langsmith/engine": {
    slug: "langsmith/engine",
    section: "Agent Improvement",
    groupId: "agent-improvement",
    readingTime: "6 min read",
    sourcePage: { label: "Nexos Engine Product", href: "/langsmith/engine" },
    title: "Nexos Engine (Proactive Remediation)",
    description:
      "Your proactive autonomous agent engineer: discovers hidden failure clusters in production traces, runs automated red teaming, proposes verified prompt/code PR fixes, and propagates causal guards across the mesh in 3.1 µs.",
    highlights: [
      "Continuous failure clustering & causal root-cause attribution over live production traces",
      "Built-in automated red teaming for prompt injection, concurrency races, and PII leakage",
      "Verified GitHub PR synthesis plus instant ObstaclePredictor hazard propagation over the 3.1 µs Rust IPC bus",
    ],
    sections: [
      {
        heading: "1. Automated Failure Discovery & Adversarial Red Teaming",
        body: "Engine continuously scans traces for silent errors — tool loops, hallucinated parameters, policy drift, and latency spikes — while actively probing staging agents inside isolated Firecracker MicroVMs with synthetic adversarial red-team suites.",
      },
      {
        heading: "2. Synthesizing Verified Fixes & Mesh Propagation",
        body: "For each confirmed failure cluster, Engine drafts a targeted prompt or code patch, runs your offline evaluation suite to prove zero regressions under K-FAC EWC protection, opens a reviewable GitHub PR, and broadcasts updated SCM hazard rules (HZ-FIN-01, HZ-CONC-02, HZ-SEC-03) across every peer agent in 3.1 µs.",
      },
    ],
    codeTitle: "Trigger Engine Red-Teaming & Auto-Remediation",
    codeLang: "python",
    code: `from nexos.engine import EngineClient

engine = EngineClient()
job = engine.run_redteam(
    agent_id="billing-agent-prod",
    categories=["prompt_injection", "concurrency_hazards", "pii_leakage"],
    propose_pr=True,
    update_obstacle_predictor=True,
)
print(job.summary_url)`,
    related: [
      { label: "Neural Mesh Cognitive Architecture", href: "/docs/neural-mesh-algorithms" },
      { label: "Evaluation Overview", href: "/docs/langsmith/evaluation" },
      { label: "Engine Product Page", href: "/langsmith/engine" },
    ],
  },

  /* ==========================================================================
   * 6. GOVERNANCE & ECONOMICS
   * ========================================================================== */
  "pricing-roi": {
    slug: "pricing-roi",
    section: "Governance & Economics",
    groupId: "governance-economics",
    readingTime: "8 min read",
    sourcePage: { label: "Interactive Pricing & ROI Calculator", href: "/pricing" },
    title: "Pricing, Elasticity & ROI Economics",
    description:
      "Complete reference for Nexos's 2× lowered commercial pricing schedule, Pareto-optimal demand elasticity math, worked dollar ROI tables across 1.5M monthly agent runs, Apache-2.0 OSS vs. dedicated compute policy, and sovereign compliance.",
    highlights: [
      "2× lowered commercial plans starting at Builder $79/mo annual ($99/mo), breaking the $100 corporate-card approval cliff",
      "Typical payback under 2 days at 1.5M monthly runs (0.37 days on GPT-6.3 Astra · 1.0 day on Claude Opus 5.5 / Gemini 4 Carbon)",
      "Apache-2.0 open-source SDKs + zero markup on BYOK Anthropic, Google, OpenAI, and Ollama tokens",
    ],
    sections: [
      {
        heading: "1. Complete 2× Lowered Commercial Pricing Matrix",
        body: "Optimized via our Neural Mesh Pareto-Optimal Pricing Schedule (Cand_C_Sub100_PLG), Nexos cuts seat and platform friction in half while dedicating 100% of hosted Rust Neural Mesh, Cloud MCP, and Firecracker MicroVM infrastructure to paying production teams.",
        table: {
          headers: ["Plan Tier", "Annual Billing", "Monthly Billing", "Included Seats & Traces", "Key Capabilities"],
          rows: [
            ["Builder", "$79 / mo", "$99 / mo", "1 seat · 50,000 traces/mo", "Control Plane, Cloud MCP, CRDT Swarms, 5-Tier Dynamic Routing"],
            ["Growth Team (Popular)", "$159 / seat / mo", "$199 / seat / mo", "Min 3 seats · 250,000 traces/mo", "Adds Quadratic Hive-Minds, Firecracker Sandboxes, Engine Red-Teaming"],
            ["Scale", "$559 / mo", "$699 / mo", "10 seats (+$143/$179 extra) · 1.5M traces/mo", "Adds Custom Domain Trainer, RBAC/ABAC, SSO, PII Guard, 99.95% SLA"],
            ["Enterprise", "$3,520 / mo", "$4,400 / mo", "50 seats · 10M+ traces/mo", "Hybrid BYOC / Air-Gapped K8s, SOC 2 / HIPAA / SOX-404, ZDR, 99.99% SLA"],
          ],
        },
      },
      {
        heading: "2. Neural Mesh Elasticity & Payback Mathematics",
        body: "Because Dynamic Per-Turn Routing + Ephemeral Harness compression + Reflex Caching reduce provider LLM bills by 70.8%–95.6%, Nexos functions as a net-negative-cost infrastructure layer whose subscription pays for itself inside days.",
        formula: {
          label: "Payback Period & Monthly Net ROI",
          expression: "Payback_days = 30 · [ L_nexos / (C_static - C_routed) ],     Net_ROI = (C_static - C_routed - L_nexos) / L_nexos",
          note: "Where C_static is baseline monthly frontier API spend, C_routed = $1,378 × (Runs / 1M) is Nexos blended routed spend, and L_nexos is the monthly Nexos platform license. Evaluated with ElasticDemandIntegralKernel (Lomax-Pareto), Myerson KKT, and Mussa-Rosen screening.",
        },
      },
      {
        heading: "3. Worked Dollar ROI Table (1.5M Monthly Agent Runs)",
        body: "The table below models an engineering organization executing 1.5M agent runs/month on the Scale annual plan ($559/mo, 10 seats, 1.5M traces included). Even a 5-seat Growth Team annual license ($795/mo) recovers its full cost in 0.53 days on GPT-6.3 Astra.",
        table: {
          headers: ["Baseline Model (1.5M Runs/mo)", "Static LLM Bill", "Nexos Routed Bill", "Gross LLM Savings", "Net Savings (Scale $559)", "Payback & Net ROI"],
          rows: [
            ["gpt-6-3-astra ($10/$50)", "$47,250 / mo", "$2,067 / mo", "$45,183 (-95.6%)", "$44,624 / mo", "0.37 days · 79.8×"],
            ["claude-opus-5-5 / gemini-4-carbon ($4/$20)", "$18,900 / mo", "$2,067 / mo", "$16,833 (-89.1%)", "$16,274 / mo", "1.0 day · 29.1×"],
            ["gpt-5-4 ($2.50/$15)", "$13,125 / mo", "$2,067 / mo", "$11,058 (-84.2%)", "$10,499 / mo", "1.5 days · 18.8×"],
            ["claude-sonnet-5-5 ($2/$10)", "$9,450 / mo", "$2,067 / mo", "$7,383 (-78.1%)", "$6,824 / mo", "2.3 days · 12.2×"],
            ["gemini-4-hydrogen ($1.50/$7.50)", "$7,088 / mo", "$2,067 / mo", "$5,021 (-70.8%)", "$4,462 / mo", "3.3 days · 8.0×"],
          ],
        },
      },
      {
        heading: "4. Apache-2.0 Open Source vs. Dedicated Managed Compute & Compliance",
        body: "Every core Nexos SDK (`nexos-sdk`, `@nexos/sdk`, LangChain/LangGraph bridge, Deep Agents harness) is Apache-2.0 licensed so engineers can inspect, benchmark, and self-host freely. Rather than subsidizing unmonetized hobbyist clusters through hidden overage taxes, hosted Cloud Control Plane, Remote Cloud MCP, and Firecracker MicroVM pools are exclusively dedicated to commercial workspaces starting at $79/mo annual.",
        bullets: [
          "SOC 2 Type II & ISO 27001 controls with continuous audit logging and SAML/SCIM identity federation",
          "HIPAA Business Associate Agreements (BAA) and SOX-404 SHA-256 cryptographic provenance receipts",
          "Zero Data Retention (ZDR) mode, Hybrid BYOC (AWS/GCP/Azure), and 100% Air-Gapped Kubernetes Helm deployment on Enterprise",
        ],
      },
    ],
    codeTitle: "Calculate Exact Team Payback & Net ROI (Python)",
    codeLang: "python",
    code: `# Reproduce exact Nexos FinOps payback math for any workload volume
BASELINES_PER_1M_USD = {
    "gpt-6-3-astra": 31_500,
    "claude-opus-5-5": 12_600,
    "gemini-4-carbon": 12_600,
    "gpt-5-4": 8_750,
    "claude-sonnet-5-5": 6_300,
    "gemini-4-hydrogen": 4_725,
}
NEXOS_ROUTED_PER_1M_USD = 1_378

def estimate_roi(model: str, monthly_runs_m: float, license_usd: float = 559.0):
    static_bill = BASELINES_PER_1M_USD[model] * monthly_runs_m
    routed_bill = NEXOS_ROUTED_PER_1M_USD * monthly_runs_m
    gross_savings = static_bill - routed_bill
    net_savings = gross_savings - license_usd
    payback_days = 30.0 * (license_usd / gross_savings)
    return {
        "static_usd": round(static_bill),
        "nexos_total_usd": round(routed_bill + license_usd),
        "net_savings_usd": round(net_savings),
        "payback_days": round(payback_days, 2),
        "net_roi_x": round(net_savings / license_usd, 1),
    }

print(estimate_roi("gpt-6-3-astra", monthly_runs_m=1.5, license_usd=559.0))
# -> {'static_usd': 47250, 'nexos_total_usd': 2626, 'net_savings_usd': 44624, 'payback_days': 0.37, 'net_roi_x': 79.8}`,
    codeTabs: [
      {
        label: "Python ROI Estimator",
        lang: "python",
        title: "finops_roi_calculator.py",
        code: `BASELINES_PER_1M_USD = {
    "gpt-6-3-astra": 31_500,
    "claude-opus-5-5": 12_600,
    "gemini-4-carbon": 12_600,
    "gpt-5-4": 8_750,
    "claude-sonnet-5-5": 6_300,
    "gemini-4-hydrogen": 4_725,
}
NEXOS_ROUTED_PER_1M_USD = 1_378

def estimate_roi(model: str, monthly_runs_m: float, license_usd: float = 559.0):
    static_bill = BASELINES_PER_1M_USD[model] * monthly_runs_m
    routed_bill = NEXOS_ROUTED_PER_1M_USD * monthly_runs_m
    gross_savings = static_bill - routed_bill
    net_savings = gross_savings - license_usd
    payback_days = 30.0 * (license_usd / gross_savings)
    return {
        "static_usd": round(static_bill),
        "nexos_total_usd": round(routed_bill + license_usd),
        "net_savings_usd": round(net_savings),
        "payback_days": round(payback_days, 2),
        "net_roi_x": round(net_savings / license_usd, 1),
    }

print(estimate_roi("gpt-6-3-astra", monthly_runs_m=1.5, license_usd=559.0))`,
      },
      {
        label: "Hard Spend Cap Policy",
        lang: "json",
        title: "finops-budget-guard.json",
        code: `{
  "workspacePlan": "scale-annual",
  "monthlyProviderBudgetCapUsd": 2500,
  "alertThresholdsPct": [50, 80, 95],
  "overflowAction": "prefer-tier1-or-local-ollama",
  "reflexCache": { "enabled": true, "verifiedOnly": true },
  "byokMarkupPct": 0
}`,
      },
      {
        label: "Air-Gapped K8s Helm",
        lang: "bash",
        title: "Deploy Enterprise Sovereign Enclave (HIPAA / SOC 2 / ZDR)",
        code: `helm upgrade --install nexos-enterprise oci://registry.internal.corp/nexos/control-plane \\
  --namespace nexos-sovereign --create-namespace \\
  --set compliance.zeroDataRetention=true \\
  --set compliance.hipaaAuditReceipts=true \\
  --set network.airGapped=true`,
      },
    ],
    related: [
      { label: "Dynamic LLM Routing", href: "/docs/dynamic-routing" },
      { label: "Govern Overview", href: "/docs/langsmith/govern-overview" },
      { label: "Interactive ROI Calculator", href: "/pricing#calculator" },
    ],
  },

  "langsmith/llm-gateway": {
    slug: "langsmith/llm-gateway",
    section: "Governance & Economics",
    groupId: "governance-economics",
    readingTime: "7 min read",
    sourcePage: { label: "LLM Gateway Product", href: "/langsmith/llm-gateway" },
    title: "LLM Gateway",
    description:
      "Centralized runtime control plane for every LLM request: 9-model multi-provider routing, automatic failover, hard spend caps, inline PII redaction, and 3.1 µs Neural Mesh Reflex Caching.",
    highlights: [
      "OpenAI-compatible drop-in proxy supporting GPT-6.3 Astra, Claude 5.5, Gemini 4, Bedrock, Vertex, and local Ollama",
      "Enforces hard monthly/daily budgets by org, team, agent, or end-user with 0% BYOK token markup",
      "Neural Mesh Reflex Cache resolves verified repeat requests at $0 provider cost with inline PII/secret redaction",
    ],
    sections: [
      {
        heading: "1. Routing, Multi-Provider Failover & Resilience",
        body: "Define weighted routing policies and automatic failover chains across frontier providers (e.g., Primary claude-sonnet-5-5 → Fallback gpt-5-4 → Fallback gemini-4-neon → Local ollama/qwen3.5:4b) so upstream provider outages or HTTP 429 throttles never break production agents.",
      },
      {
        heading: "2. Inline Data Protection & Synaptic Cost Optimization",
        body: "Inline PII detectors redact SSNs, payment cards, JWTs, and API keys before outbound transmission, while Ephemeral Harness compression (-64.4% prompt tokens) and Reflex Caching eliminate up to 95.6% of redundant frontier spend.",
      },
    ],
    codeTitle: "LLM Gateway Routing & Failover Policy (JSON)",
    codeLang: "json",
    code: `{
  "id": "prod-cost-resilient-v2",
  "primary": "anthropic/claude-sonnet-5-5",
  "escalationFlagship": ["openai/gpt-6-3-astra", "anthropic/claude-opus-5-5", "google/gemini-4-carbon"],
  "fallbacks": ["openai/gpt-5-4", "google/gemini-4-neon", "openai/gpt-5-3-codex", "google/gemini-4-hydrogen", "ollama/qwen3.5:4b"],
  "neuralMeshReflexCache": { "enabled": true, "minSimilarity": 0.86, "verifiedOnly": true },
  "budgetCapUsdMonthly": 5000,
  "piiRedaction": ["SSN", "CREDIT_CARD", "API_KEY", "EMAIL"]
}`,
    related: [
      { label: "Dynamic LLM Routing", href: "/docs/dynamic-routing" },
      { label: "Tool Gateway Docs", href: "/docs/langsmith/tool-gateway" },
      { label: "LLM Gateway Product", href: "/langsmith/llm-gateway" },
    ],
  },

  "langsmith/tool-gateway": {
    slug: "langsmith/tool-gateway",
    section: "Governance & Economics",
    groupId: "governance-economics",
    readingTime: "6 min read",
    sourcePage: { label: "Cloud MCP Setup", href: "/docs/cloud-mcp" },
    title: "Tool Gateway",
    description:
      "Zero-trust control plane for every MCP server and external API tool your agents invoke — managing OAuth token vaults, scoped permissions, schema validation, and human approvals.",
    highlights: [
      "Centralized registry and proxy for internal and third-party Model Context Protocol (MCP) tools",
      "Per-user OAuth token delegation so agents never exceed the calling user's RBAC/ABAC permissions",
      "Pre-execution causal hazard screening (HZ-FIN-01, HZ-SEC-03) & human-in-the-loop approval for mutating actions",
    ],
    sections: [
      {
        heading: "1. Why Tool Gateway Matters",
        body: "Agents become risky the moment they gain write access to production databases, billing APIs, Slack, or GitHub. Tool Gateway interposes an auditable zero-trust proxy between every agent and every external MCP/REST tool.",
      },
      {
        heading: "2. Dynamic Tool Slicing + Schema Self-Healing",
        body: "Integrated with Neural Mesh's EphemeralHarnessManager, Tool Gateway exposes only the 2–3 authorized tools needed for the active domain and automatically repairs minor argument schema drifts before execution.",
      },
    ],
    codeTitle: "Configure Zero-Trust MCP Tool Policy",
    codeLang: "typescript",
    code: `export const toolPolicy = {
  tool: "stripe_mcp:create_refund",
  authMode: "delegated_user_oauth",
  requireHumanApprovalWhen: "args.amount_usd > 500",
  hazardPrecheck: ["HZ-FIN-01", "HZ-SEC-03"],
  rateLimitPerMinute: 10,
  auditLogDestination: "siem://splunk-prod",
};`,
    related: [
      { label: "Cloud MCP Setup", href: "/docs/cloud-mcp" },
      { label: "Govern Overview", href: "/docs/langsmith/govern-overview" },
      { label: "Agent Registry", href: "/docs/langsmith/agent-registry" },
    ],
  },

  "langsmith/govern-overview": {
    slug: "langsmith/govern-overview",
    section: "Governance & Economics",
    groupId: "governance-economics",
    readingTime: "7 min read",
    sourcePage: { label: "Pricing & Sovereign VPC", href: "/pricing" },
    title: "Govern Overview",
    description:
      "Unified enterprise AI governance spanning Agent Registry, LLM Gateway, Tool Gateway, RBAC/ABAC access policies, cryptographic execution receipts, and compliance exports.",
    highlights: [
      "Eliminate shadow-AI sprawl with a single real-time inventory of every deployed agent, Swarm, and Hive-Mind",
      "Fine-grained RBAC and ABAC policies across workspaces, prompts, MCP tools, and engram namespaces",
      "Audit-ready lineage supporting SOC 2 Type II, ISO 27001, HIPAA, SOX 404, and EU AI Act",
    ],
    sections: [
      {
        heading: "1. Three Pillars of Agent Governance",
        body: "Enterprise governance requires control at every boundary: (1) Model boundary via LLM Gateway, (2) Action boundary via Tool Gateway, and (3) Lifecycle boundary via Agent Registry and human approval gates.",
      },
      {
        heading: "2. Cryptographic Provenance Receipts",
        body: "Every consolidated Neural Mesh engram, Quadratic Hive-Mind vote, and sensitive agent action is signed with a tamper-evident SHA-256 provenance digest — giving auditors provable attribution of what data, model tier, and invariants produced any decision.",
      },
    ],
    codeTitle: "Enforce Org Governance Policy & Verify Audit Receipts",
    codeLang: "bash",
    code: `nexos govern policy apply --file ./enterprise-abac-policy.yaml
nexos govern audit export --from 2026-10-01 --format jsonl --verify-signatures`,
    related: [
      { label: "Agent Registry Docs", href: "/docs/langsmith/agent-registry" },
      { label: "Tool Gateway Docs", href: "/docs/langsmith/tool-gateway" },
      { label: "Pricing & Compliance", href: "/docs/pricing-roi" },
    ],
  },

  "langsmith/agent-registry": {
    slug: "langsmith/agent-registry",
    section: "Governance & Economics",
    groupId: "governance-economics",
    readingTime: "6 min read",
    sourcePage: { label: "Nexos Fleet Product", href: "/langsmith/fleet" },
    title: "Agent Registry",
    description:
      "Your organization's central catalog for discovering, versioning, certifying, and managing every production agent — across code-first Agent Server deployments, CRDT Swarms, Hive-Minds, and no-code Fleet agents.",
    highlights: [
      "Auto-discovers every agent deployed on Agent Server, Managed Agents, Swarms, and Fleet (also exposed via nexos://agents)",
      "Tracks owner, model tier dependencies, MCP tool permissions, eval scorecards, and live monthly spend savings",
      "One-click kill switch, version rollback, and promotion workflows (Dev → Staging → Certified Prod)",
    ],
    sections: [
      {
        heading: "1. Full-Fleet Visibility",
        body: "Security and platform teams see every active agent, its exact tool scopes, data classification level, recent evaluation pass rates, and Neural Mesh evolution generation in one searchable directory.",
      },
      {
        heading: "2. Reusable Certified Agents & Engram Packs",
        body: "Internal teams can discover and invoke certified peer agents via A2A or Streamable HTTP MCP (nexos_pick_agent) instead of building duplicate bots — multiplying engineering ROI while keeping governance tight.",
      },
    ],
    codeTitle: "Register & Certify an Agent in Registry",
    codeLang: "python",
    code: `from nexos.registry import AgentRegistry

registry = AgentRegistry()
registry.certify(
    agent_id="finance-asc606-auditor",
    version="2.4.0",
    owner="finops-platform@company.com",
    min_eval_score=0.95,
    allowed_tools=["asc606_revenue_validator", "decimal_ledger_verifier"],
    data_tier="CONFIDENTIAL_SOX",
)`,
    related: [
      { label: "Govern Overview", href: "/docs/langsmith/govern-overview" },
      { label: "Cloud MCP Setup", href: "/docs/cloud-mcp" },
      { label: "Fleet Product", href: "/langsmith/fleet" },
    ],
  },
};

/**
 * Prototype-pollution-safe lookup for documentation pages.
 * Prevents HTTP 500 crashes on keys such as "constructor", "toString", or "__proto__".
 */
export function getDocPage(slug: string): DocPageSpec | undefined {
  if (!slug || !Object.prototype.hasOwnProperty.call(DOC_PAGES, slug)) {
    return undefined;
  }
  return DOC_PAGES[slug];
}
