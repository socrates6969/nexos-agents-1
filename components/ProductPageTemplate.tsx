"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Play,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import type { ProductSpec } from "@/lib/site-data";
import { PRICING_TIERS } from "@/lib/pricing-catalog";
import { CodeBlock } from "./CodeBlock";

interface DiagramNode {
  label: string;
  onStat: string;
  offStat: string;
  onDetail: string;
  offDetail: string;
}

interface DiagramConfig {
  title: string;
  onSummary: string;
  offSummary: string;
  nodes: DiagramNode[];
}

const DOCS_HREF_BY_SLUG: Record<string, string> = {
  "langsmith/engine": "/docs/langsmith/engine",
  "langsmith/observability": "/docs/langsmith/observability",
  "langsmith/evaluation": "/docs/langsmith/evaluation",
  "langsmith/sandboxes": "/docs/langsmith/deploy-overview",
  "langsmith/agent-server": "/docs/langsmith/deploy-overview",
  "langsmith/managed-agents": "/docs/langsmith/deploy-overview",
  "langsmith/fleet": "/docs/langsmith/govern-overview",
  "langsmith/llm-gateway": "/docs/langsmith/llm-gateway",
  langchain: "/docs/build-overview",
  langgraph: "/docs/build-overview",
  "deep-agents": "/docs/build-overview",
};

const GROWTH_TIER_SLUGS = new Set(["langsmith/sandboxes", "langsmith/engine"]);

const STAGES_BY_TYPE: Record<ProductSpec["diagramType"], DiagramConfig> = {
  engine: {
    title: "Proactive Agent Engineer",
    onSummary: "3.1 µs IPC · EWC-protected fixes",
    offSummary: "Stateless baseline · manual triage",
    nodes: [
      {
        label: "1. Trace Clustering",
        onStat: "38 faults · <1ms",
        offStat: "Manual grep",
        onDetail: "Clusters silent webhook retry failures into root causes automatically.",
        offDetail: "Engineers inspect raw logs manually after customer escalations.",
      },
      {
        label: "2. Automated Red Team",
        onStat: "120 probes",
        offStat: "0 probes",
        onDetail: "Synthesizes race-condition and prompt-injection tests before deploy.",
        offDetail: "Adversarial edge cases surface only in live production traffic.",
      },
      {
        label: "3. Verify & Open PR",
        onStat: "6/6 pass",
        offStat: "Unverified diff",
        onDetail: "Validates atomic Redis SETNX patch in an isolated Firecracker VM.",
        offDetail: "Prompt edits ship without deterministic sandbox verification.",
      },
      {
        label: "4. Fleet EWC Sync",
        onStat: "3.1 µs IPC",
        offStat: "Cold redeploy",
        onDetail: "Propagates causal hazard guards fleet-wide over 3.1 µs zero-copy IPC.",
        offDetail: "Peer agents repeat the same failure until the next CI deploy.",
      },
    ],
  },
  observability: {
    title: "OTel Span Waterfall",
    onSummary: "Mesh telemetry · -74% prompt tokens",
    offSummary: "Raw OTel · full monolithic spend",
    nodes: [
      {
        label: "mesh.route_and_slice",
        onStat: "1.8 ms · -75% tok",
        offStat: "Skipped · 15 tools",
        onDetail: "Prunes 15 tools to 3 domain-relevant tools before the LLM call.",
        offDetail: "Sends all 15 tool schemas and the full handbook on every turn.",
      },
      {
        label: "obstacle.scm_precheck",
        onStat: "0.9 ms",
        offStat: "Disabled",
        onDetail: "Injects Decimal and sorted-lock invariants ahead of generation.",
        offDetail: "No pre-flight guard; float drift and deadlocks fail post-call.",
      },
      {
        label: "llm.generate",
        onStat: "390 ms · 448 tok",
        offStat: "1,420 ms · 1,740 tok",
        onDetail: "Sliced prompt trims token cost 74% with faster time-to-first-token.",
        offDetail: "Bloated context slows generation and multiplies frontier API spend.",
      },
      {
        label: "engram.consolidate",
        onStat: "2.4 ms · 0-tok next",
        offStat: "Discarded",
        onDetail: "Verifies assertions and stores a signed engram for zero-token recall.",
        offDetail: "Run learnings vanish; identical future tasks re-pay full cost.",
      },
    ],
  },
  evaluation: {
    title: "Experiment & Hebbwise Loop",
    onSummary: "Closed-loop EWC reinforcement",
    offSummary: "Static dashboard scores only",
    nodes: [
      {
        label: "Sandbox Code Exec",
        onStat: "+28% pass",
        offStat: "Baseline pass",
        onDetail: "Sandboxed pytest checks runtime invariants on every candidate run.",
        offDetail: "Relies on noisy LLM-as-judge scores without execution proofs.",
      },
      {
        label: "Token Efficiency",
        onStat: "-74.2% tok",
        offStat: "0% savings",
        onDetail: "Ephemeral Harness strips unused tools and prompt noise per run.",
        offDetail: "Every eval run pays full monolithic prompt and tool overhead.",
      },
      {
        label: "Hebbwise Tournament",
        onStat: "Auto-promote",
        offStat: "Manual review",
        onDetail: "Winning harnesses reinforce EWC-protected synaptic routing weights.",
        offDetail: "Scores sit in a table without improving live production agents.",
      },
      {
        label: "Annotation Queue",
        onStat: "1-click engram",
        offStat: "Static export",
        onDetail: "Expert edits compile directly into shared collective memory.",
        offDetail: "Human fixes wait for manual prompt rewrites in the next sprint.",
      },
    ],
  },
  sandboxes: {
    title: "Firecracker MicroVM Lifecycle",
    onSummary: "Ephemeral Harness · 0-byte scrub",
    offSummary: "Shared container · cold setup",
    nodes: [
      {
        label: "1. Warm Snapshot",
        onStat: "410 ms",
        offStat: "4.8 s cold",
        onDetail: "Dedicated kernel with Python 3.12, Rust, and Node 22 boots sub-second.",
        offDetail: "Cold container spin-up stalls interactive agent turn loops.",
      },
      {
        label: "2. Egress Policy",
        onStat: "Zero Trust",
        offStat: "Broad NAT",
        onDetail: "Strict domain allowlist blocks exfiltration during untrusted runs.",
        offDetail: "Permissive outbound network widens blast radius on code execution.",
      },
      {
        label: "3. Invariant Fuzzing",
        onStat: "6/6 verified",
        offStat: "Exit code only",
        onDetail: "Runs concurrency tests and streams live spans to Observability.",
        offDetail: "Checks exit status only; subtle race conditions pass silently.",
      },
      {
        label: "4. Ephemeral Scrub",
        onStat: "0 bytes left",
        offStat: "Dirty volume",
        onDetail: "Destroys VM cleanly after extracting a signed engram receipt.",
        offDetail: "Residual scratch files pollute subsequent tasks and context.",
      },
    ],
  },
  "agent-server": {
    title: "Stateful Agent Runtime",
    onSummary: "3.1 µs IPC · 5.6 KB federated state",
    offSummary: "Isolated stateless worker pods",
    nodes: [
      {
        label: "API Gateway",
        onStat: "30+ APIs · MCP",
        offStat: "Custom REST",
        onDetail: "Handles SSE streaming, double-texting, crons, and MCP exposure.",
        offDetail: "Requires hand-rolled queue, webhook, and streaming boilerplate.",
      },
      {
        label: "Autoscale Workers",
        onStat: "0 → 10K · $0 idle",
        offStat: "Static pods",
        onDetail: "Serverless replicas scale on demand and hibernate at zero idle cost.",
        offDetail: "Always-on containers burn compute budget during idle windows.",
      },
      {
        label: "ACID Checkpoints",
        onStat: "Time-travel",
        offStat: "Volatile RAM",
        onDetail: "Postgres checkpoints survive restarts and support 1-click forks.",
        offDetail: "Worker crashes wipe in-flight multi-step thread state.",
      },
      {
        label: "Mesh State Sync",
        onStat: "3.1 µs · 5.6 KB",
        offStat: "Siloed pods",
        onDetail: "Workers share routing weights and engrams over 3.1 µs zero-copy IPC.",
        offDetail: "Each replica operates blind to what sibling workers just learned.",
      },
    ],
  },
  "managed-agents": {
    title: "Self-Evolving Managed Agent",
    onSummary: "EWC memory · -70% cost by Run 10",
    offSummary: "Flat cost curve · zero retention",
    nodes: [
      {
        label: "1. Domain Ingestion",
        onStat: "AST + SOPs",
        offStat: "Raw RAG chunks",
        onDetail: "Extracts repo invariants and SOP rules into structured engrams.",
        offDetail: "Stuffs noisy text chunks into every system prompt turn.",
      },
      {
        label: "2. Scoped Harness",
        onStat: "Auto-sliced",
        offStat: "All tools loaded",
        onDetail: "Provisions OAuth vault, sandbox, and task-scoped tools automatically.",
        offDetail: "Exposes every connector at once, inflating tokens and errors.",
      },
      {
        label: "3. Persistent Memory",
        onStat: "EWC protected",
        offStat: "Session-only",
        onDetail: "Retains verified lessons across months without catastrophic forgetting.",
        offDetail: "Forgets prior corrections as soon as the conversation resets.",
      },
      {
        label: "4. Cost Decay Curve",
        onStat: "-70% spend",
        offStat: "Flat 100% spend",
        onDetail: "Verified runs distill engrams that cut latency and cost over time.",
        offDetail: "Run 1,000 costs the exact same tokens and latency as Run 1.",
      },
    ],
  },
  fleet: {
    title: "Company-Wide Agent Fleet",
    onSummary: "ABAC collective org memory · 3.1 µs",
    offSummary: "Siloed department bots",
    nodes: [
      {
        label: "Finance & RevOps",
        onStat: "ASC-606 ready",
        offStat: "Manual checks",
        onDetail: "Reconciles Stripe webhooks and enforces cutoff rules automatically.",
        offDetail: "Analysts re-verify recurring billing rules manually each close.",
      },
      {
        label: "Support Triage",
        onStat: "-80% MTTR",
        offStat: "Cold escalations",
        onDetail: "Resolves tickets using verified engineering root-cause engrams.",
        offDetail: "Support repeats debugging steps engineering already solved.",
      },
      {
        label: "Remote MCP Hub",
        onStat: "OAuth scoped",
        offStat: "Shared keys",
        onDetail: "Executes every tool under the invoking employee's RBAC identity.",
        offDetail: "Static service tokens create audit and privilege-escalation risk.",
      },
      {
        label: "Org Memory Bus",
        onStat: "ABAC · 3.1 µs",
        offStat: "Zero sharing",
        onDetail: "Verified heuristics accelerate permissioned peer teams securely.",
        offDetail: "Every department pays to rediscover identical workflows.",
      },
    ],
  },
  "llm-gateway": {
    title: "Multi-Provider LLM Gateway",
    onSummary: "Reflex cache + dynamic router · -72% bill",
    offSummary: "Pass-through proxy · static frontier",
    nodes: [
      {
        label: "1. PII Redactor",
        onStat: "Inline <1ms",
        offStat: "Inline <1ms",
        onDetail: "Strips SSNs, API tokens, and card numbers before outbound calls.",
        offDetail: "Redacts secrets, but full unpruned prompts still hit paid APIs.",
      },
      {
        label: "2. Reflex Cache",
        onStat: "0 LLM tok · 4ms",
        offStat: "Bypassed",
        onDetail: "Verified engram matches return in 4ms at $0 provider cost.",
        offDetail: "Every repeat request pays full frontier latency and token spend.",
      },
      {
        label: "3. Dynamic Router",
        onStat: "Auto 4B → Frontier",
        offStat: "Static flagship",
        onDetail: "Routes routine turns to fast models; escalates hard tasks only.",
        offDetail: "Sends trivial formatting turns to expensive flagship models.",
      },
      {
        label: "4. Auto Failover",
        onStat: "99.99% SLA",
        offStat: "Single vendor",
        onDetail: "Fails over instantly across Claude, Gemini, GPT, and local Ollama.",
        offDetail: "Upstream HTTP 429 throttles or outages stall user requests.",
      },
    ],
  },
  langchain: {
    title: "Composable Agent Loop",
    onSummary: "3-line middleware · -75% prompt",
    offSummary: "Vanilla chain · monolithic prompt",
    nodes: [
      {
        label: "Unified ChatModel",
        onStat: "100+ LLMs",
        offStat: "100+ LLMs",
        onDetail: "Swap Claude, Gemini, GPT, or Ollama with a single model string.",
        offDetail: "Model-agnostic API works, but sends static full-context prompts.",
      },
      {
        label: "Mesh Pre-Hook",
        onStat: "-75% prompt",
        offStat: "Full prompt",
        onDetail: "Slices system instructions and injects causal obstacle mitigations.",
        offDetail: "Re-sends entire handbook and unused tool schemas every call.",
      },
      {
        label: "Structured Tools",
        onStat: "Pydantic / Zod",
        offStat: "Manual retries",
        onDetail: "Typed schemas with automatic contract repair on minor drift.",
        offDetail: "Schema mismatches fail the turn and require manual retry loops.",
      },
      {
        label: "Post-Run Sync",
        onStat: "Self-evolving",
        offStat: "Stateless",
        onDetail: "Reinforces Hebbian weights and writes verified shared engrams.",
        offDetail: "Zero cross-run learning; repeats past mistakes verbatim.",
      },
    ],
  },
  langgraph: {
    title: "Cyclic State Graph",
    onSummary: "Shared synaptic store · 3.1 µs sync",
    offSummary: "Isolated thread state only",
    nodes: [
      {
        label: "1. Plan & Slice",
        onStat: "HTN · 3 tools",
        offStat: "Static graph",
        onDetail: "Decomposes prompts into atomic subtasks with dynamic tool slicing.",
        offDetail: "Every graph node carries the entire global tool registry.",
      },
      {
        label: "2. Execute Tool",
        onStat: "Pre-checked",
        offStat: "Unchecked",
        onDetail: "Runs sandboxed actions with durable pre-action state snapshots.",
        offDetail: "Tool side effects execute without causal hazard pre-screening.",
      },
      {
        label: "3. Verify Gate",
        onStat: "Formal gate",
        offStat: "Heuristic check",
        onDetail: "Checks invariants, unit tests, or human-in-the-loop approvals.",
        offDetail: "Relies on prompt self-reflection that misses silent logic bugs.",
      },
      {
        label: "4. Rollback & Heal",
        onStat: "3.1 µs sync",
        offStat: "Blind retry",
        onDetail: "Restores clean checkpoint S*, replans, and syncs via 3.1 µs IPC.",
        offDetail: "Retries the same failing transition until max-steps timeout.",
      },
    ],
  },
  "deep-agents": {
    title: "Long-Horizon Ephemeral Harness",
    onSummary: "Zero context bloat · 3-class self-heal",
    offSummary: "Context collapse after ~15 turns",
    nodes: [
      {
        label: "HTN Planner",
        onStat: "Multi-day DAG",
        offStat: "Flat loop",
        onDetail: "Breaks large specs into dependency-ordered milestones via Kahn DAG.",
        offDetail: "Linear tool loop loses track of constraints over long horizons.",
      },
      {
        label: "Ephemeral Sandbox",
        onStat: "Isolated FS",
        offStat: "Shared context",
        onDetail: "Each subagent sees only top-k engrams and scoped files.",
        offDetail: "Raw logs accumulate until the context window overflows.",
      },
      {
        label: "Fault Supervisor",
        onStat: "3-class heal",
        offStat: "Abort on error",
        onDetail: "Auto-heals HTTP 429, schema breaches, and logic faults.",
        offDetail: "Transient rate limits or contract drift terminate the mission.",
      },
      {
        label: "Distill & Scrub",
        onStat: "0% bloat",
        offStat: "100% residue",
        onDetail: "Scrubs scratchpads cleanly after writing a signed reusable engram.",
        offDetail: "Noisy intermediate traces remain trapped in thread history.",
      },
    ],
  },
};

function ActionLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function ProductHeroInteractiveVisual({ type }: { type: ProductSpec["diagramType"] }) {
  const [step, setStep] = useState(0);
  const [meshEnabled, setMeshEnabled] = useState(true);

  const cfg = STAGES_BY_TYPE[type];
  const activeNode = cfg.nodes[step] ?? cfg.nodes[0];

  return (
    <div className="rounded-2xl border border-[#2f4b68]/80 bg-[#0a0f1d] shadow-[0_24px_64px_rgba(0,0,0,0.6)] overflow-hidden">
      <div className="px-5 py-3 bg-[#060b16] border-b border-[#2f4b68]/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-4 h-4 text-[#7fc8ff]" />
          <span className="font-mono text-[13px] font-medium text-[#7fc8ff]">{cfg.title}</span>
        </div>
        <button
          type="button"
          aria-pressed={meshEnabled}
          onClick={() => setMeshEnabled((prev) => !prev)}
          className={`font-mono text-[12px] px-3 py-1 rounded-full border transition-all ${
            meshEnabled
              ? "bg-[#006ddd] text-white border-[#7fc8ff] shadow-[0_0_16px_rgba(0,109,221,0.45)]"
              : "bg-[#0d1322] text-[#cce9ff]/70 border-[#2f4b68] hover:border-[#7fc8ff]/50"
          }`}
        >
          Neural Mesh: {meshEnabled ? "ON" : "OFF"}
        </button>
      </div>

      <div className="p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2 text-[12.5px] font-mono">
          <span className="inline-flex items-center gap-2 text-[#cce9ff]/80">
            <span
              className={`w-2 h-2 rounded-full ${
                meshEnabled ? "bg-[#a6f4c5]" : "bg-[#cce9ff]/40"
              }`}
            />
            {meshEnabled ? cfg.onSummary : cfg.offSummary}
          </span>
          <span className="text-[#7fc8ff]/70 hidden sm:inline">Click stage</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {cfg.nodes.map((n, i) => {
            const active = step === i;
            return (
              <button
                key={n.label}
                type="button"
                onClick={() => setStep(i)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  active
                    ? "bg-[#121c31] border-[#7fc8ff] shadow-[0_0_20px_rgba(127,200,255,0.18)]"
                    : "bg-[#070c18] border-[#2f4b68]/60 hover:border-[#7fc8ff]/50"
                }`}
              >
                <div className="font-display text-[15px] font-medium text-white">{n.label}</div>
                <div
                  className={`mt-2 inline-block font-mono text-[12px] px-2.5 py-0.5 rounded border transition-colors ${
                    meshEnabled
                      ? "bg-[#006ddd]/20 text-[#a6f4c5] border-[#006ddd]/50"
                      : "bg-white/5 text-[#cce9ff]/65 border-white/15"
                  }`}
                >
                  {meshEnabled ? n.onStat : n.offStat}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#030710] border border-[#2f4b68]/70 p-3.5 flex items-start gap-3">
          <Play
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              meshEnabled ? "text-[#a6f4c5]" : "text-[#cce9ff]/50"
            }`}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] uppercase tracking-wider">
              <span className="text-[#7fc8ff]">{activeNode.label}</span>
              <span className={meshEnabled ? "text-[#a6f4c5]" : "text-[#cce9ff]/55"}>
                · {meshEnabled ? "Mesh ON" : "Stateless OFF"}
              </span>
            </div>
            <p className="mt-1 text-[14.5px] text-[#e5f4ff]/90 leading-snug">
              {meshEnabled ? activeNode.onDetail : activeNode.offDetail}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductPageTemplate({ spec }: { spec: ProductSpec }) {
  const [lang, setLang] = useState<"python" | "typescript">("python");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setLang("python");
    setOpenFaq(0);
  }, [spec.slug]);

  const isOss = spec.category === "oss";
  const isGrowthTier = GROWTH_TIER_SLUGS.has(spec.slug);
  const docsHref = DOCS_HREF_BY_SLUG[spec.slug] ?? "/docs";
  const platformTierNote = isGrowthTier
    ? `Included in Growth Team ($${PRICING_TIERS.growth.annualMonthlyUsd}/seat annual) & above`
    : `Included in Builder ($${PRICING_TIERS.builder.annualMonthlyUsd}/mo annual · $${PRICING_TIERS.builder.monthlyPriceUsd}/mo) & above`;

  return (
    <div className="pt-[108px]">
      {/* Dark Hero */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0a0f1d] border border-[#2f4b68]/80 font-mono text-[12px] text-[#7fc8ff]">
              {isOss ? <Terminal className="w-3.5 h-3.5 text-[#a6f4c5]" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{spec.badge}</span>
            </div>

            <h1 className="font-display text-[40px] sm:text-[54px] font-extralight leading-[1.06] tracking-tight text-[#7fc8ff]">
              {spec.headline}
            </h1>

            <p className="text-[17px] text-[#e5f4ff]/80 leading-relaxed max-w-lg">
              {spec.subheadline}
            </p>

            {isOss ? (
              <div className="space-y-3.5 pt-1">
                <div className="flex flex-wrap items-center gap-3.5">
                  <ActionLink href={spec.primaryCta.href} className="btn-primary-dark">
                    {spec.primaryCta.label} <ArrowUpRight className="w-4 h-4" />
                  </ActionLink>
                  <ActionLink href={spec.secondaryCta.href} className="btn-secondary-dark">
                    {spec.secondaryCta.label} <ArrowUpRight className="w-4 h-4" />
                  </ActionLink>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[12px] text-[#cce9ff]/75">
                  <span className="text-[#a6f4c5]">Apache-2.0 / MIT · Drop-in Neural Mesh SDK</span>
                  <Link
                    href="/pricing"
                    className="text-[#7fc8ff] hover:text-white transition-colors"
                  >
                    Managed Cloud from ${PRICING_TIERS.builder.annualMonthlyUsd}/mo →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5 pt-1">
                <div className="flex flex-wrap items-center gap-3.5">
                  <Link href="/dashboard" className="btn-primary-dark">
                    Launch in Control Plane <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link href="/pricing" className="btn-secondary-dark">
                    View Plans
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[12px]">
                  <span className="text-[#cce9ff]/75">{platformTierNote}</span>
                  <Link
                    href={docsHref}
                    className="inline-flex items-center gap-1.5 text-[#7fc8ff] hover:text-white transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read full technical docs →</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <ProductHeroInteractiveVisual key={spec.slug} type={spec.diagramType} />
          </div>
        </div>
      </section>

      {/* Neural Mesh Edge Band */}
      <section className="bg-[#0a0f1d] text-[#e5f4ff] py-12 sm:py-14 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.2em] text-[#7fc8ff]">
              <Zap className="w-3.5 h-3.5 text-[#a6f4c5]" /> Neural Mesh Edge
            </div>
            <h2 className="font-display text-[26px] sm:text-[32px] font-light text-white leading-tight">
              {spec.neuralMeshEdge.title}
            </h2>
            <p className="text-[15.5px] text-[#cce9ff]/75 leading-relaxed max-w-2xl">
              {spec.neuralMeshEdge.summary}
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {spec.neuralMeshEdge.stats.map((st) => (
              <div
                key={st.label}
                className="rounded-xl bg-[#030710]/70 border border-[#2f4b68]/70 p-4 text-center"
              >
                <div className="font-display text-[20px] sm:text-[22px] font-semibold text-[#a6f4c5]">
                  {st.value}
                </div>
                <div className="font-mono text-[11.5px] text-[#cce9ff]/70 mt-1">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities, Quickstart & FAQ */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-16 sm:py-20">
        <div className="max-w-[1340px] mx-auto px-6 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {spec.features.map((feat) => (
              <div
                key={feat.title}
                className="rounded-2xl bg-white border border-[#b2deff] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_8px_28px_rgba(0,109,221,0.05)]"
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-[#006ddd] font-semibold">
                      {feat.eyebrow}
                    </span>
                    <span className="inline-flex items-baseline gap-2 rounded-lg bg-[#030710] px-3 py-1.5 font-mono text-[12px]">
                      <span className="text-[#a6f4c5] font-semibold">{feat.metricValue}</span>
                      <span className="text-[#7fc8ff]/80">{feat.metricLabel}</span>
                    </span>
                  </div>
                  <h2 className="font-display text-[24px] sm:text-[28px] font-normal leading-snug text-[#030710]">
                    {feat.title}
                  </h2>
                  <p className="text-[15.5px] text-[#030710]/72 leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-[#f2faff]">
                  {feat.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 text-[14.5px] text-[#030710]/85"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#006ddd] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Code Quickstart */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[11.5px] uppercase tracking-[0.2em] text-[#006ddd] font-semibold">
                  Quickstart
                </div>
                <h2 className="font-display text-[28px] sm:text-[34px] font-light text-[#030710] mt-1">
                  Integrate in minutes
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={docsHref}
                  className="font-mono text-[12.5px] text-[#006ddd] hover:text-[#030710] transition-colors"
                >
                  Read full technical docs →
                </Link>
                <div className="inline-flex rounded-lg border border-[#b2deff] bg-white p-1 font-mono text-[13px]">
                  <button
                    type="button"
                    aria-pressed={lang === "python"}
                    onClick={() => setLang("python")}
                    className={`px-3.5 py-1.5 rounded-md transition-colors ${
                      lang === "python"
                        ? "bg-[#030710] text-white font-semibold"
                        : "text-[#030710]/70 hover:text-[#030710]"
                    }`}
                  >
                    Python
                  </button>
                  <button
                    type="button"
                    aria-pressed={lang === "typescript"}
                    onClick={() => setLang("typescript")}
                    className={`px-3.5 py-1.5 rounded-md transition-colors ${
                      lang === "typescript"
                        ? "bg-[#030710] text-white font-semibold"
                        : "text-[#030710]/70 hover:text-[#030710]"
                    }`}
                  >
                    TypeScript
                  </button>
                </div>
              </div>
            </div>
            <CodeBlock
              language={lang}
              title={
                lang === "python"
                  ? `${spec.slug.replace("/", "_")}_example.py`
                  : `${spec.slug.replace("/", "_")}_example.ts`
              }
              code={lang === "python" ? spec.codePython : spec.codeTypeScript}
            />
          </div>

          {/* FAQ */}
          {spec.faqs.length > 0 && (
            <div className="max-w-3xl space-y-3">
              <h2 className="font-display text-[28px] font-light text-[#030710]">FAQ</h2>
              {spec.faqs.map((f, idx) => {
                const isOpen = openFaq === idx;
                const panelId = `faq-panel-${spec.slug.replace("/", "-")}-${idx}`;
                return (
                  <div
                    key={f.q}
                    className="rounded-xl bg-white border border-[#b2deff] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-display text-[17px] font-medium text-[#030710]"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#006ddd] shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="px-5 pb-4 text-[15px] text-[#030710]/75 leading-relaxed border-t border-[#f2faff] pt-3"
                      >
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
