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
    primaryCta: { label: "Get started", href: "/docs/langsmith/engine" },
    secondaryCta: { label: "See 7-model proof", href: "/neural-mesh#frontier-savings" },
    diagramType: "engine",
    neuralMeshEdge: {
      title: "Beyond Reactive PR Fixes: Anticipatory Causal Hazard Prevention",
      summary:
        "While traditional platforms wait for production failures to pile up before suggesting a PR, Nexos Engine pairs continuous trace clustering with Neural Mesh's Structural Causal Model (ObstaclePredictor) and Elastic Weight Consolidation (EWC) so fixes propagate across your entire fleet in milliseconds.",
      stats: [
        { label: "Hazard Pre-Check", value: "< 1 ms" },
        { label: "Regression Protection", value: "K-FAC EWC" },
        { label: "Fleet Propagation", value: "Zero-Copy IPC" },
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
# Anticipates AB-BA deadlocks & Decimal float drift BEFORE LLM call (-74% prompt tokens)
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
        a: "Nexos Engine delivers full parity on trace clustering, automated red teaming, and PR fix generation, while adding pre-execution Structural Causal Model hazard guards and real-time Hebbian engram consolidation so peer agents stop making the mistake immediately.",
      },
      {
        q: "Does Engine work with existing LangChain and LangGraph agents?",
        a: "Yes. Drop in our 3-line NeuralMeshLangChainMiddleware or OpenTelemetry callback handler without rewriting your graph topology.",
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
    primaryCta: { label: "Start tracing free", href: "/docs/langsmith/observability" },
    secondaryCta: { label: "View pricing", href: "/pricing" },
    diagramType: "observability",
    neuralMeshEdge: {
      title: "Full Visibility Into Token Savings & Collective Memory Hits",
      summary:
        "Track not just raw LLM spend, but exact Ephemeral Harness prompt compression percentages, Reflex Cache hits (0-token resolutions), and Zero-Copy Memory Bus transfers across your fleet.",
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
          "Framework-agnostic SDKs for Python, TypeScript, Go, and Rust",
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
        a: "Yes. Enterprise plans support Hybrid BYOC and 100% air-gapped Kubernetes Helm deployments with Zero Data Retention.",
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
    secondaryCta: { label: "Live 7-model evals", href: "/neural-mesh#frontier-savings" },
    diagramType: "evaluation",
    neuralMeshEdge: {
      title: "Evaluations That Automatically Make Your Agents Smarter",
      summary:
        "Traditional evals stop at a dashboard score. Nexos connects every passing test and human annotation directly to Hebbwise's prequential tournament and Neural Mesh EWC weights — turning evaluation runs into permanent capability upgrades.",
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
          "Compare 3B/7B Neural Mesh models head-to-head against 27B/frontier baselines",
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
        metricValue: "+28% pass rate",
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
        q: "How are Tuned Evaluators metered?",
        a: "Custom deterministic code evaluators run free in your harness; managed Tuned Evaluators are metered transparently at 0.012 NSU per run (20% below standard market pricing).",
      },
    ],
  },
  "langsmith/sandboxes": {
    slug: "langsmith/sandboxes",
    category: "platform",
    badge: "Nexos Sandboxes",
    headline: "Give agents a secure computer",
    subheadline:
      "Execute untrusted agent-generated code, shell commands, browsers, and test suites inside sub-second isolated MicroVM sandboxes billed strictly per second.",
    primaryCta: { label: "Deploy a sandbox", href: "/docs/langsmith/deploy-overview" },
    secondaryCta: { label: "Calculate sandbox cost", href: "/pricing#calculator" },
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
        title: "Sub-second starts with transparent per-second metering",
        description:
          "Scale from zero to thousands of parallel sandboxes for repo training, SWE-bench verification, or live data analysis without paying for idle clusters.",
        bullets: [
          "Compute from 0.045 NSU/vCPU-hr and memory 0.015 NSU/GiB-hr",
          "Automatic idle hibernation and instant state resume",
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
        "Standard serverless agent servers isolate every worker container. Nexos Agent Server bridges every worker with Zero-Copy Shared Memory and federated 5.6KB Hebbian router state synchronization so every replica learns from every other replica.",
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
          "Expose any deployed agent natively as a Model Context Protocol (MCP) server",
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
          "1 Small Serverless Agent Server included free on Pro tier",
          "Dedicated Small, Medium, and Large HA pools with SLA guarantees",
          "Built-in Studio visual debugger connected to live threads",
        ],
        metricLabel: "P99 Routing Latency",
        metricValue: "< 2 ms",
      },
    ],
    codePython: `from nexos.client import AgentServerClient

client = AgentServerClient(url="https://api.nexosagents.com", api_key=API_KEY)
thread = client.threads.create(metadata={"org": "fintech-core"})
for event in client.runs.stream(
    thread_id=thread["thread_id"],
    assistant_id="billing-auditor-mesh",
    input={"prompt": "Audit Q4 ASC-606 deferred schedules"},
):
    print(event.event, event.data)`,
    codeTypeScript: `import { AgentServerClient } from "@nexos/sdk";

const client = new AgentServerClient({ apiUrl: "https://api.nexosagents.com" });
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
    primaryCta: { label: "Create managed agent", href: "/neural-mesh#trainer" },
    secondaryCta: { label: "Read launch architecture", href: "/docs/langsmith/deploy-overview" },
    diagramType: "managed-agents",
    neuralMeshEdge: {
      title: "Persistent Agents That Get Faster & Cheaper Every Single Week",
      summary:
        "Every Managed Agent ships with its own dedicated Ephemeral Harness, long-horizon HTN supervisor, and self-evolving engram store. The more tasks it solves, the lower its latency and token bill drop.",
      stats: [
        { label: "Setup Time", value: "< 60 sec" },
        { label: "Memory Durability", value: "Multi-Month" },
        { label: "Token Decay", value: "-70% by Run 10" },
      ],
    },
    features: [
      {
        eyebrow: "Zero-Infra Persistence",
        title: "Long-lived memory, schedules, and tool auth handled automatically",
        description:
          "Managed Agents remember context across weeks, wake up on webhooks or cron schedules, pause cleanly for human approval, and recover automatically from API outages.",
        bullets: [
          "Built-in episodic + semantic memory with EWC retention guarantees",
          "One-click OAuth & MCP connectors for GitHub, Slack, Linear, Postgres, and Jira",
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
          "Tree-sitter AST code graph extraction & automated test-driven refinement",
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
print("Live endpoint:", agent.endpoint_url)`,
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
        a: "Yes. Every Managed Agent compiles to standard open-source Nexos Graph / LangGraph code plus a portable 5.6KB Neural Mesh state bundle.",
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
    primaryCta: { label: "Explore Fleet", href: "/docs/langsmith/govern-overview" },
    secondaryCta: { label: "See pricing tiers", href: "/pricing" },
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
          "Trigger agents from chat, Slack mentions, webhooks, or API calls",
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
        metricLabel: "Included Fleet NSU",
        metricValue: "40 NSU / mo",
      },
    ],
    codePython: `# Trigger any no-code Fleet agent programmatically via API
import httpx

resp = httpx.post(
    "https://api.nexosagents.com/v1/fleet/agents/q4-deal-desk/run",
    headers={"Authorization": f"Bearer {API_KEY}"},
    json={"account": "Acme Corp", "contract_value_usd": 240000},
)`,
    codeTypeScript: `const res = await fetch("https://api.nexosagents.com/v1/fleet/agents/q4-deal-desk/run", {
  method: "POST",
  headers: { Authorization: \`Bearer \${API_KEY}\`, "Content-Type": "application/json" },
  body: JSON.stringify({ account: "Acme Corp", contractValueUsd: 240000 }),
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
    secondaryCta: { label: "Calculate savings", href: "/pricing#calculator" },
    diagramType: "llm-gateway",
    neuralMeshEdge: {
      title: "The First LLM Gateway That Cuts Your Bill Before Calling Any Provider",
      summary:
        "Standard gateways merely proxy and meter calls. Nexos LLM Gateway runs sub-millisecond Ephemeral Harness slicing, Dirichlet complexity routing (sending routine turns to fast 3B–7B models), and Reflex Engram caching (0 tokens on verified matches).",
      stats: [
        { label: "Token Bill Cut", value: "60–80%" },
        { label: "Failover Switch", value: "< 50 ms" },
        { label: "Reflex Cache Hit", value: "0 LLM Tokens" },
      ],
    },
    features: [
      {
        eyebrow: "FinOps & Cost Control",
        title: "Keep model costs strictly within budget",
        description:
          "Enforce per-team, per-agent, and per-tenant spend ceilings, automatically compress bloated system prompts, and route routine subtasks to cost-optimal local or open-weight models.",
        bullets: [
          "Unified OpenAI-compatible proxy for OpenAI, Anthropic, Gemini, Bedrock, Vertex & Ollama",
          "Hard and soft budget limits with real-time Slack/webhook alerts",
          "Semantic + cryptographically verified Reflex Cache eliminates duplicate spend",
        ],
        metricLabel: "Avg Token Cost Drop",
        metricValue: "-72%",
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
    codePython: `from openai import OpenAI

# Drop-in 1-line base_url swap activates failover, PII guard & Neural Mesh caching!
client = OpenAI(
    base_url="https://gateway.nexosagents.com/v1",
    api_key=NEXOS_GATEWAY_KEY,
    default_headers={"X-Nexos-Mesh-Cache": "true", "X-Nexos-Budget-Group": "billing"},
)
resp = client.chat.completions.create(
    model="auto:cost-optimal",
    messages=[{"role": "user", "content": "Validate ASC-606 transfer cutoff"}],
)`,
    codeTypeScript: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://gateway.nexosagents.com/v1",
  apiKey: process.env.NEXOS_GATEWAY_KEY,
  defaultHeaders: { "X-Nexos-Mesh-Cache": "true", "X-Nexos-PII-Redaction": "strict" },
});`,
    faqs: [
      {
        q: "Does LLM Gateway add noticeable latency?",
        a: "Gateway proxy overhead is under 4ms, and Neural Mesh Reflex Cache hits return verified responses in under 10ms — hundreds of times faster than calling a remote frontier LLM.",
      },
    ],
  },
  langchain: {
    slug: "langchain",
    category: "oss",
    badge: "Open Source · Nexos Core / LangChain",
    headline: "Open source AI agent framework for any model",
    subheadline:
      "Build production agents in under 10 lines of Python or TypeScript across every model provider — with native middleware hooks for Neural Mesh token compression and hazard guards.",
    primaryCta: { label: "Read Build Overview", href: "/docs/build-overview" },
    secondaryCta: { label: "View GitHub", href: "https://github.com/socrates6969/nexos-agents-1" },
    diagramType: "langchain",
    neuralMeshEdge: {
      title: "Drop-In 3-Line Upgrade for Every Existing LangChain App",
      summary:
        "Keep every LangChain Runnable, tool, and prompt you already wrote. Wrapping your chain with NeuralMeshLangChainMiddleware immediately slashes prompt bloat by 70%+ and prevents silent failure modes.",
      stats: [
        { label: "Providers", value: "100+ LLMs" },
        { label: "License", value: "Apache 2.0 / MIT" },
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
          "Zero vendor lock-in: benchmark local 3B/7B models against frontier APIs effortlessly",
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
        metricValue: "-75%",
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
  createAgent({ model: "auto:qwen-or-claude", tools: [ledgerTool, auditTool] }),
  { ephemeralHarness: true, reflexCache: true }
);`,
    faqs: [
      {
        q: "Is Nexos Core compatible with existing LangChain packages?",
        a: "Yes — our bridge layer implements standard LangChain Runnable, Store, and Callback interfaces so you can adopt Neural Mesh incrementally.",
      },
    ],
  },
  langgraph: {
    slug: "langgraph",
    category: "oss",
    badge: "Open Source · Nexos Graph / LangGraph",
    headline: "Balance agent control with agency",
    subheadline:
      "Stateful cyclic graph orchestration for reliable production agents — featuring durable checkpointing, time-travel replay, human-in-the-loop interrupts, and shared Neural Mesh Swarm memory.",
    primaryCta: { label: "Explore Graph Docs", href: "/docs/build-overview" },
    secondaryCta: { label: "See Neural Mesh", href: "/neural-mesh" },
    diagramType: "langgraph",
    neuralMeshEdge: {
      title: "Durable State Graphs + Shared Synaptic Memory Store",
      summary:
        "Replace isolated thread state with NeuralMeshLangGraphStore so every graph node reads verified heuristics from peer agents and self-heals broken transitions automatically.",
      stats: [
        { label: "Checkpointing", value: "Durable ACID" },
        { label: "Swarm Sync", value: "CRDT + IPC" },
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
          "Combine LangGraph's clean supervisor patterns with Nexos's Zero-Copy Memory Bus and CRDT gossip fabric to coordinate thousands of concurrent specialist agents.",
        bullets: [
          "Sub-millisecond Hierarchical Domain-Gated routing selects the best specialist",
          "Queen-Worker Hive voting & Peer-to-Peer Swarm work-stealing",
          "Visual Studio DAG debugger with live state diff inspection",
        ],
        metricLabel: "Routing Speed",
        metricValue: "< 1 ms",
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
    badge: "Open Source · Deep Agents Harness",
    headline: "Open source agent harness for long-horizon work",
    subheadline:
      "Give autonomous agents a built-in HTN planner, isolated ephemeral filesystem, subagent spawner, causal hazard pre-check, and self-healing execution supervisor to solve complex multi-hour tasks from a single prompt.",
    primaryCta: { label: "Build with Deep Agents", href: "/docs/build-overview" },
    secondaryCta: { label: "Explore Neural Mesh", href: "/neural-mesh" },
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
          "Pluggable virtual state store, local filesystem, or MicroVM sandbox backends",
          "Automatic context summarization and Kolmogorov prompt pruning",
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
  model: "auto:frontier-with-mesh",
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

export interface DocPageSpec {
  slug: string;
  section: string;
  title: string;
  description: string;
  highlights: string[];
  sections: { heading: string; body: string; bullets?: string[] }[];
  codeTitle: string;
  codeLang: "python" | "typescript" | "bash";
  code: string;
  related: { label: string; href: string }[];
}

export const DOC_PAGES: Record<string, DocPageSpec> = {
  "build-overview": {
    slug: "build-overview",
    section: "Agent Runtime",
    title: "Build Overview",
    description:
      "Choose the exact level of abstraction for your AI agents — from batteries-included Deep Agents harnesses to quick-start Nexos Core / LangChain to low-level deterministic Nexos Graph / LangGraph — accelerated everywhere by Neural Mesh.",
    highlights: [
      "Three open-source layers: Deep Agents (full harness), LangChain / Nexos Core (quick start), LangGraph / Nexos Graph (low-level control)",
      "Model-agnostic across OpenAI, Anthropic, Google Gemini, AWS Bedrock, Vertex AI, and local Ollama / vLLM",
      "Drop-in Neural Mesh middleware compresses monolithic system prompts by 65–80% on Round 1",
    ],
    sections: [
      {
        heading: "1. Choosing Your Build Layer",
        body: "Modern production agent systems span a spectrum from open-ended autonomous research to tightly regulated transactional workflows. Nexos supports all three abstraction tiers seamlessly on one unified runtime.",
        bullets: [
          "Deep Agents: Best for multi-step coding, research, and complex long-horizon prompts requiring planning, filesystem tools, and subagents.",
          "Nexos Core (LangChain): Best for rapid prototyping and standard tool-calling agents across any model provider.",
          "Nexos Graph (LangGraph): Best for mission-critical workflows requiring explicit cyclic DAGs, durable checkpoints, and human approval gates.",
        ],
      },
      {
        heading: "2. Adding the Neural Mesh Cognitive Fabric",
        body: "Unlike stateless agent frameworks that re-send thousands of prompt and tool tokens on every turn, attaching NeuralMeshLangChainMiddleware intercepts each request in under 2ms to classify domain affinity, anticipate causal hazards, slice tools, and recall verified collective engrams.",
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
      { label: "Deep Agents Product Page", href: "/deep-agents" },
      { label: "Neural Mesh Architecture", href: "/neural-mesh" },
    ],
  },
  "langsmith/deploy-overview": {
    slug: "langsmith/deploy-overview",
    section: "Agent Runtime",
    title: "Deploy Overview",
    description:
      "Deploy stateful, long-running agents on Nexos Agent Server, Managed Agents, and MicroVM Sandboxes across Cloud SaaS, Hybrid BYOC, or Air-Gapped Self-Hosted Kubernetes.",
    highlights: [
      "1-Click Deploy from GitHub with scale-to-zero serverless or dedicated HA server tiers",
      "30+ built-in APIs: Assistants, Threads, Runs, Crons, Store, Human Interrupts, and MCP Server exposure",
      "Sub-second Firecracker Sandboxes billed per second for untrusted agent code execution",
    ],
    sections: [
      {
        heading: "1. Deployment Options",
        body: "Every enterprise has distinct security and latency boundaries. Nexos offers four deployment topologies using the exact same API contract:",
        bullets: [
          "Cloud SaaS: Fully managed multi-tenant control and data plane with instant provisioning.",
          "Hybrid (BYOC): Control plane hosted by Nexos; agent runtime, Postgres checkpoints, and Neural Mesh engrams stay 100% inside your AWS/GCP/Azure VPC.",
          "Self-Hosted Kubernetes: Air-gapped Helm deployment with zero external network egress.",
          "Managed Agents: Zero-config persistent agents with built-in memory, tools, and schedules.",
        ],
      },
      {
        heading: "2. Resource Metering (NSU / LSU Transparent Compute)",
        body: "Serverless deployments automatically scale to zero when idle. Active workloads meter transparently per vCPU-hour and GiB-hour, with Neural Mesh reflex caching slashing LLM API spend alongside compute costs.",
      },
    ],
    codeTitle: "Deploy via CLI & Expose as MCP Server",
    codeLang: "bash",
    code: `# 1. Initialize & validate langgraph.json / nexos.json manifest
nexos init prod-triage --template neural-mesh-graph

# 2. Deploy serverless with scale-to-zero & MCP enabled
nexos deploy --tier serverless --expose-mcp --neural-mesh-sync

# 3. Verify live health & shared memory mesh status
nexos status --endpoint https://api.nexosagents.com/v1/deployments/prod-triage`,
    related: [
      { label: "Agent Server", href: "/langsmith/agent-server" },
      { label: "Sandboxes", href: "/langsmith/sandboxes" },
      { label: "Pricing Calculator", href: "/pricing#calculator" },
    ],
  },
  "langsmith/observability": {
    slug: "langsmith/observability",
    section: "Agent Improvement",
    title: "Observability Overview",
    description:
      "Instrument any agent framework with OpenTelemetry-native tracing, hierarchical span waterfalls, real-time cost/latency dashboards, and Neural Mesh savings telemetry.",
    highlights: [
      "Zero-code auto-instrumentation via environment variables for LangChain, LangGraph, OpenAI, Anthropic, and Gemini",
      "Unified trace tree capturing LLM calls, tool executions, subagents, hazard predictions, and cache hits",
      "Real-time alerts on error spikes, latency regressions, and budget threshold breaches",
    ],
    sections: [
      {
        heading: "1. Trace Anatomy",
        body: "Each agent invocation creates a root Trace containing nested Runs (LLM calls, retrievers, tools, Neural Mesh router hops, and verifier assertions). Every span records exact prompt tokens, completion tokens, wall latency, and cryptographic engram receipts.",
      },
      {
        heading: "2. Online Monitoring & Alerting",
        body: "Attach online evaluators and threshold rules directly to production trace streams so quality drops trigger instant Slack/PagerDuty notifications or feed directly into Nexos Engine for automated remediation.",
      },
    ],
    codeTitle: "Enable Tracing in 2 Environment Variables",
    codeLang: "bash",
    code: `export NEXOS_TRACING=true
export NEXOS_API_KEY="nx_live_..."
export NEXOS_PROJECT="production-agents"
export NEXOS_CAPTURE_MESH_TELEMETRY=true`,
    related: [
      { label: "Observability Product", href: "/langsmith/observability" },
      { label: "Evaluation Docs", href: "/docs/langsmith/evaluation" },
    ],
  },
  "langsmith/evaluation": {
    slug: "langsmith/evaluation",
    section: "Agent Improvement",
    title: "Evaluation Overview",
    description:
      "Measure and systematically improve agent reliability with curated datasets, offline CI experiments, online production evaluators, annotation queues, and Hebbwise prequential tournaments.",
    highlights: [
      "Convert production failure traces into regression test cases in one click",
      "Combine deterministic code/invariant assertions, LLM-as-judge rubrics, and human expert annotation queues",
      "Pairwise comparisons quantify exact accuracy, token, and latency deltas before shipping",
    ],
    sections: [
      {
        heading: "1. Offline vs. Online Evaluations",
        body: "Run offline evaluations in GitHub Actions on every PR against versioned golden datasets to block regressions. Run online evaluations asynchronously on sampled production traffic to track real-world drift and user satisfaction.",
      },
      {
        heading: "2. Closed-Loop Self-Evolution",
        body: "When an experiment discovers a higher-scoring harness configuration or verified solution, Nexos automatically feeds reward signals into Hebbwise and Elastic Weight Consolidation so your deployed agent fleet improves continuously.",
      },
    ],
    codeTitle: "Run an Automated Code + LLM Judge Experiment",
    codeLang: "python",
    code: `from nexos.eval import evaluate

summary = evaluate(
    target=my_agent,
    data="finance-ledger-tests-v3",
    evaluators=[verify_decimal_precision, verify_no_deadlock, llm_helpfulness_judge],
    experiment_prefix="neural-mesh-v2",
)
assert summary["pass_rate"] >= 0.95`,
    related: [
      { label: "Evaluation Product", href: "/langsmith/evaluation" },
      { label: "7-Model Benchmark Proof", href: "/neural-mesh#frontier-savings" },
    ],
  },
  "langsmith/engine": {
    slug: "langsmith/engine",
    section: "Agent Improvement",
    title: "Nexos Engine (LangSmith Engine)",
    description:
      "Your proactive autonomous agent engineer: discovers hidden failure clusters in production traces, runs automated red teaming, proposes verified prompt/code PR fixes, and consolidates Neural Mesh engrams.",
    highlights: [
      "Continuous failure clustering & root-cause analysis over live production traces",
      "Built-in automated red teaming (Engine v2) for jailbreaks, tool abuse, and edge-case bugs",
      "Human-reviewed PRs plus sub-second Neural Mesh causal hazard propagation",
    ],
    sections: [
      {
        heading: "1. Automated Failure Discovery & Red Teaming",
        body: "Engine continuously scans traces for silent errors — tool loops, hallucinated parameters, policy drift, and latency spikes — while actively probing staging agents with synthetic adversarial red-team prompts.",
      },
      {
        heading: "2. Synthesizing & Verifying Fixes",
        body: "For each confirmed failure cluster, Engine drafts a targeted prompt or code fix, executes your evaluation suite to prove zero regressions, opens a reviewable PR, and updates Neural Mesh's ObstaclePredictor hazard rules.",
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
      { label: "Engine Product Page", href: "/langsmith/engine" },
      { label: "Neural Mesh Self-Evolution", href: "/neural-mesh" },
    ],
  },
  "langsmith/langsmith-setup-overview": {
    slug: "langsmith/langsmith-setup-overview",
    section: "Getting Started",
    title: "Platform Setup Overview",
    description:
      "Get started with Nexos in under 60 seconds — create a workspace, generate scoped API keys, connect your first LLM provider or local Ollama runtime, and activate Neural Mesh.",
    highlights: [
      "Free Developer plan includes 5,000 monthly base traces, 10 Sandboxes, and full Neural Mesh SDK",
      "Supports Cloud SaaS, Hybrid BYOC (AWS/GCP/Azure), and Self-Hosted Kubernetes Helm",
      "Works immediately with Python 3.12+, Node.js 20+, Rust, and any OpenAI-compatible model endpoint",
    ],
    sections: [
      {
        heading: "1. Install SDK & Configure Credentials",
        body: "Install the Python or TypeScript SDK, export your API key, and optionally point Nexos at your local Rust neural-mesh binary or managed cloud synaptic fabric.",
      },
      {
        heading: "2. Workspace Isolation & RBAC",
        body: "Organize environments into separate Development, Staging, and Production workspaces with scoped API keys, SSO/SAML, and attribute-based access control (ABAC).",
      },
    ],
    codeTitle: "60-Second Quickstart Setup",
    codeLang: "bash",
    code: `# Install Nexos CLI & Python/TS SDK
pip install nexos-agents
npm install -g nexos-agents

# Initialize project & launch local Visual Studio + Neural Mesh
nexos init my-evolving-agent
cd my-evolving-agent
nexos dev`,
    related: [
      { label: "Build Overview", href: "/docs/build-overview" },
      { label: "Pricing & Free Tier", href: "/pricing" },
    ],
  },
  "langsmith/llm-gateway": {
    slug: "langsmith/llm-gateway",
    section: "Governance & Gateways",
    title: "LLM Gateway",
    description:
      "Centralized runtime control plane for every LLM request: multi-provider routing, automatic failover, spend caps, PII redaction, and Neural Mesh Reflex Caching.",
    highlights: [
      "OpenAI-compatible drop-in proxy supporting OpenAI, Anthropic, Gemini, Bedrock, Vertex, and local Ollama",
      "Enforces hard monthly/daily budgets by org, team, agent, or end-user",
      "Neural Mesh Reflex Cache resolves verified repeat requests in <10ms at $0 provider cost",
    ],
    sections: [
      {
        heading: "1. Routing, Fallback & Resilience",
        body: "Define weighted routing policies and automatic failover chains (e.g., Primary Claude → Fallback GPT → Fallback Gemini → Local Qwen) so upstream provider outages or HTTP 429 throttles never break production agents.",
      },
      {
        heading: "2. Data Protection & Synaptic Cost Optimization",
        body: "Inline PII detectors redact sensitive tokens before outbound transmission, while Ephemeral Harness compression and Reflex Caching trim 60–80% off monthly frontier LLM invoices.",
      },
    ],
    codeTitle: "LLM Gateway Routing Policy (JSON)",
    codeLang: "typescript",
    code: `export const gatewayPolicy = {
  id: "prod-cost-resilient",
  primary: "anthropic/claude-sonnet",
  fallbacks: ["openai/gpt-5", "google/gemini-3-pro", "ollama/qwen2.5-coder:7b"],
  neuralMeshReflexCache: { enabled: true, minSimilarity: 0.86, verifiedOnly: true },
  budgetCapUsdMonthly: 5000,
  piiRedaction: ["SSN", "CREDIT_CARD", "API_KEY", "EMAIL"],
};`,
    related: [
      { label: "LLM Gateway Product", href: "/langsmith/llm-gateway" },
      { label: "Tool Gateway Docs", href: "/docs/langsmith/tool-gateway" },
    ],
  },
  "langsmith/tool-gateway": {
    slug: "langsmith/tool-gateway",
    section: "Governance & Gateways",
    title: "Tool Gateway",
    description:
      "Zero-trust control plane for every MCP server and external API tool your agents invoke — managing OAuth token vaults, scoped permissions, schema validation, and human approvals.",
    highlights: [
      "Centralized registry and proxy for internal and third-party Model Context Protocol (MCP) tools",
      "Per-user OAuth token delegation so agents never exceed the calling user's permissions",
      "Pre-execution causal hazard screening & human-in-the-loop approval for destructive actions",
    ],
    sections: [
      {
        heading: "1. Why Tool Gateway Matters",
        body: "Agents become risky the moment they gain write access to databases, billing APIs, Slack, or GitHub. Tool Gateway interposes an auditable zero-trust proxy between every agent and every external MCP/REST tool.",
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
  rateLimitPerMinute: 10,
  auditLogDestination: "siem://splunk-prod",
};`,
    related: [
      { label: "Govern Overview", href: "/docs/langsmith/govern-overview" },
      { label: "Agent Registry", href: "/docs/langsmith/agent-registry" },
    ],
  },
  "langsmith/govern-overview": {
    slug: "langsmith/govern-overview",
    section: "Governance & Gateways",
    title: "Govern Overview",
    description:
      "Unified enterprise AI governance spanning Agent Registry, LLM Gateway, Tool Gateway, RBAC/ABAC access policies, cryptographic execution receipts, and compliance exports.",
    highlights: [
      "Eliminate shadow-AI sprawl with a single real-time inventory of every deployed agent",
      "Fine-grained RBAC and ABAC policies across workspaces, prompts, tools, and engram namespaces",
      "Audit-ready lineage supporting SOC 2 Type II, ISO 27001, HIPAA, SOX 404, and EU AI Act",
    ],
    sections: [
      {
        heading: "1. Three Pillars of Agent Governance",
        body: "Enterprise governance requires control at every boundary: (1) Model boundary via LLM Gateway, (2) Action boundary via Tool Gateway, and (3) Lifecycle boundary via Agent Registry and human approval gates.",
      },
      {
        heading: "2. Cryptographic Provenance Receipts",
        body: "Every consolidated Neural Mesh engram and sensitive agent action is signed with a tamper-evident SHA-256 provenance digest — giving auditors provable attribution of what data, model, and invariants produced any decision.",
      },
    ],
    codeTitle: "Enforce Org Governance Policy",
    codeLang: "bash",
    code: `nexos govern policy apply --file ./enterprise-abac-policy.yaml
nexos govern audit export --from 2026-10-01 --format jsonl --verify-signatures`,
    related: [
      { label: "Agent Registry Docs", href: "/docs/langsmith/agent-registry" },
      { label: "Tool Gateway Docs", href: "/docs/langsmith/tool-gateway" },
    ],
  },
  "langsmith/agent-registry": {
    slug: "langsmith/agent-registry",
    section: "Governance & Gateways",
    title: "Agent Registry",
    description:
      "Your organization's central catalog for discovering, versioning, certifying, and managing every production agent — across code-first Agent Server deployments and no-code Fleet agents.",
    highlights: [
      "Auto-discovers every agent deployed on Agent Server, Managed Agents, and Fleet",
      "Tracks owner, model dependencies, MCP tool permissions, eval scorecards, and live monthly spend",
      "One-click kill switch, version rollback, and promotion workflows (Dev → Staging → Certified Prod)",
    ],
    sections: [
      {
        heading: "1. Full-Fleet Visibility",
        body: "Security and platform teams see every active agent, its exact tool scopes, data classification level, recent evaluation pass rates, and Neural Mesh evolution generation in one searchable directory.",
      },
      {
        heading: "2. Reusable Certified Agents & Engram Packs",
        body: "Internal teams can discover and invoke certified peer agents via A2A or MCP protocols instead of building duplicate bots — multiplying engineering ROI while keeping governance tight.",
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
      { label: "Fleet Product", href: "/langsmith/fleet" },
    ],
  },
};
