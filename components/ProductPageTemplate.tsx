"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Sparkles, ChevronDown, Play, Shield, Cpu, Zap, Lock } from "lucide-react";
import type { ProductSpec } from "@/lib/site-data";
import { CodeBlock } from "./CodeBlock";

/* ============================================================================
 * LARGE, CRYSTAL-CLEAR, HIGH-CONTRAST INTERACTIVE HERO DIAGRAMS FOR EVERY PRODUCT
 * Every node label >= 14px rendered, interactive step/toggle state!
 * ============================================================================ */
function ProductHeroInteractiveVisual({ type }: { type: ProductSpec["diagramType"] }) {
  const [step, setStep] = useState(0);
  const [meshEnabled, setMeshEnabled] = useState(true);

  const stagesByType: Record<
    ProductSpec["diagramType"],
    { title: string; subtitle: string; nodes: { label: string; stat: string; detail: string }[] }
  > = {
    engine: {
      title: "Proactive Agent Engineer Pipeline",
      subtitle: "Click any stage to inspect live root-cause detection & EWC fix synthesis",
      nodes: [
        { label: "1. Trace Anomaly Cluster", stat: "14,200 traces", detail: "Clustered 38 silent failures around concurrent webhook retries." },
        { label: "2. Automated Red Team", stat: "120 probes", detail: "Generated adversarial edge cases for race conditions & prompt injection." },
        { label: "3. Synthesize & Verify PR", stat: "6/6 tests pass", detail: "Drafted atomic Redis SETNX fix verified in isolated Firecracker Sandbox." },
        { label: "4. Neural Mesh EWC Sync", stat: "3.3 µs bus", detail: "Propagated causal hazard guard to all 42 active fleet agents instantly." },
      ],
    },
    observability: {
      title: "OpenTelemetry Span Waterfall + Mesh Telemetry",
      subtitle: "Click any span to inspect latency, token footprint & cryptographic receipts",
      nodes: [
        { label: "mesh.route_and_slice", stat: "1.8 ms", detail: "Classified domain=code · Sliced 15 tools → 3 tools (-75% prompt tokens)." },
        { label: "obstacle.scm_precheck", stat: "0.9 ms", detail: "Injected Decimal & sorted-lock invariants ahead of generation." },
        { label: "llm.generate (qwen)", stat: "390 ms", detail: "260 prompt tok + 188 output tok · Cost reduced by 74% vs monolithic baseline." },
        { label: "engram.consolidate", stat: "2.4 ms", detail: "Verified 6/6 assertions · Stored signed engram for 0-token future recall." },
      ],
    },
    evaluation: {
      title: "Pairwise Experiment & Hebbwise Tournament",
      subtitle: "Click any evaluation dimension to compare Neural Mesh vs Traditional Stateless",
      nodes: [
        { label: "Unit-Test Code Execution", stat: "+28% pass", detail: "Sandboxed pytest execution verifies exact runtime invariants automatically." },
        { label: "Prompt Token Efficiency", stat: "-74.2% tok", detail: "Ephemeral Harness strips 75% of monolithic tool/handbook noise per run." },
        { label: "Hebbwise Tournament", stat: "Auto-promote", detail: "Winning agent harness gets EWC-protected synaptic weight reinforcement." },
        { label: "Human Annotation Queue", stat: "1-click sync", detail: "Domain expert edits compile straight into shared collective engrams." },
      ],
    },
    sandboxes: {
      title: "Isolated Firecracker MicroVM Sandbox",
      subtitle: "Inspect per-task hardware virtualization & ephemeral scrub lifecycle",
      nodes: [
        { label: "1. Warm Snapshot Boot", stat: "410 ms", detail: "Dedicated kernel, Python 3.12 + Rust + Node 22 ready in under half a second." },
        { label: "2. Restricted Egress Policy", stat: "Zero Trust", detail: "Strict domain allowlist blocks exfiltration during untrusted code execution." },
        { label: "3. Property & Unit Fuzzing", stat: "6/6 verified", detail: "Runs concurrency stress tests and streams live stdout to Observability." },
        { label: "4. 100% Ephemeral Scrub", stat: "0 bytes left", detail: "Destroys scratchpad VM cleanly after extracting compact cryptographic receipt." },
      ],
    },
    "agent-server": {
      title: "Horizontally Scalable Stateful Agent Runtime",
      subtitle: "Inspect Assistants, Threads, Runs, Crons & Zero-Copy Shared Memory",
      nodes: [
        { label: "API Gateway (30+ APIs)", stat: "SSE + MCP", detail: "Handles bursty chat, double-texting, background crons & MCP tool exposure." },
        { label: "Scale-to-Zero Workers", stat: "0 → 10K", detail: "Serverless replicas boot on demand and hibernate with $0 idle compute." },
        { label: "Durable Checkpoints", stat: "Postgres ACID", detail: "Survives crashes, multi-day pauses, and supports 1-click time-travel fork." },
        { label: "Federated Mesh Sync", stat: "5.6 KB state", detail: "Every worker shares learned routing weights and verified engrams fleet-wide." },
      ],
    },
    "managed-agents": {
      title: "Persistent Self-Evolving Managed Agent",
      subtitle: "From repository or natural language spec to a continuously improving agent",
      nodes: [
        { label: "1. Domain Ingestion", stat: "AST + Docs", detail: "Parses Git repos, research papers, or internal wikis into structured invariants." },
        { label: "2. Dedicated Harness", stat: "Auto-scoped", detail: "Provisions custom tools, OAuth vault, sandbox, and long-horizon HTN planner." },
        { label: "3. Persistent Multi-Month Memory", stat: "EWC Protected", detail: "Retains lessons across thousands of sessions without forgetting prior rules." },
        { label: "4. Self-Evolution Curve", stat: "-70% cost", detail: "Each verified run distills engrams that make future runs faster & cheaper." },
      ],
    },
    fleet: {
      title: "Company-Wide No-Code Agent Fleet",
      subtitle: "Shared organizational brain connecting every department safely via MCP",
      nodes: [
        { label: "Finance & RevOps Agents", stat: "ASC-606 Ready", detail: "Validates contract cutoffs, reconciles Stripe webhooks & drafts board decks." },
        { label: "Support & Triage Agents", stat: "-80% MTTR", detail: "Resolves tickets in Slack/Zendesk using shared engineering root-cause engrams." },
        { label: "Remote MCP Tool Hub", stat: "OAuth Scoped", detail: "Every tool invocation executes under the invoking employee's RBAC identity." },
        { label: "Collective Org Memory", stat: "ABAC Isolated", detail: "Verified discoveries in one team securely accelerate permissioned peer agents." },
      ],
    },
    "llm-gateway": {
      title: "Intelligent Multi-Provider LLM Gateway",
      subtitle: "Toggle Neural Mesh Reflex Cache to compare live request routing & spend",
      nodes: [
        { label: "1. PII & Secret Redactor", stat: "Inline <1ms", detail: "Strips SSNs, API tokens, and card numbers before any external API call." },
        { label: "2. Reflex Engram Cache", stat: meshEnabled ? "0 LLM Tok" : "Bypassed", detail: meshEnabled ? "Verified matches return in 4.2ms at $0 provider cost." : "Every repeat request hits paid frontier APIs at full latency." },
        { label: "3. Dirichlet Model Router", stat: meshEnabled ? "Auto 3B→27B" : "Static Frontier", detail: meshEnabled ? "Routes routine turns to fast 4B/7B models; escalates hard reasoning to frontier." : "Sends every trivial turn to expensive flagship models." },
        { label: "4. Multi-Provider Failover", stat: "99.99% SLA", detail: "Instant automatic failover across OpenAI, Anthropic, Gemini, and local Ollama." },
      ],
    },
    langchain: {
      title: "Model-Agnostic Core + Neural Mesh Middleware",
      subtitle: "Click any component in the composable agent loop",
      nodes: [
        { label: "Unified ChatModel API", stat: "100+ Models", detail: "Swap OpenAI, Anthropic, Gemini, Qwen, or Ollama with a single string." },
        { label: "Neural Mesh Pre-Hook", stat: "-75% Prompt", detail: "Slices monolithic system prompts & injects causal obstacle mitigations." },
        { label: "Structured Tool Calling", stat: "Pydantic / Zod", detail: "Strict typed schemas with automatic argument validation and retries." },
        { label: "Post-Run Consolidation", stat: "Self-Evolving", detail: "Feeds verified outputs into Hebbian weights & shared collective memory." },
      ],
    },
    langgraph: {
      title: "Cyclic State Graph + Durable Checkpoints",
      subtitle: "Click any graph node to inspect deterministic transitions & healing",
      nodes: [
        { label: "Node 1 · Plan & Slice", stat: "HTN DAG", detail: "Decomposes prompt into atomic subtasks with scoped tools & checkpoints." },
        { label: "Node 2 · Execute Tool", stat: "Sandboxed", detail: "Runs code or API actions with durable pre-action state snapshots." },
        { label: "Node 3 · Verify Invariants", stat: "Formal Gate", detail: "Checks mathematical assertions, unit tests, or human-in-the-loop approval." },
        { label: "Node 4 · Rollback & Heal", stat: "Auto-Repair", detail: "On fault, restores nearest clean checkpoint S* and replans counterfactually." },
      ],
    },
    "deep-agents": {
      title: "Long-Horizon Deep Agents Ephemeral Harness",
      subtitle: "Solve multi-hour tasks cleanly without context window collapse",
      nodes: [
        { label: "HTN Mission Planner", stat: "Multi-Day DAG", detail: "Breaks massive specs into dependency-ordered milestones via Kahn topology." },
        { label: "Ephemeral Task Sandbox", stat: "Isolated FS", detail: "Each subagent works in a laser-focused directory with only top-k engrams." },
        { label: "3-Class Fault Supervisor", stat: "Self-Healing", detail: "Auto-heals HTTP 429 env errors, schema contract breaches & logic faults." },
        { label: "Distill & 100% Scrub", stat: "Zero Bloat", detail: "Deletes noisy scratchpads after writing a signed reusable engram." },
      ],
    },
  };

  const cfg = stagesByType[type];

  return (
    <div className="rounded-2xl border border-[#2f4b68] bg-[#0d1322] shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden">
      <div className="px-5 py-3.5 bg-[#080d18] border-b border-[#2f4b68]/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-4 h-4 text-[#7fc8ff]" />
          <span className="font-mono text-[13.5px] font-medium text-[#7fc8ff]">{cfg.title}</span>
        </div>
        <button
          type="button"
          onClick={() => setMeshEnabled(!meshEnabled)}
          className={`font-mono text-[12.5px] px-3 py-1 rounded-full border transition-all ${
            meshEnabled
              ? "bg-[#006ddd] text-white border-[#7fc8ff]"
              : "bg-[#161f34] text-[#cce9ff]/75 border-[#2f4b68]"
          }`}
        >
          Neural Mesh: {meshEnabled ? "ON" : "OFF"}
        </button>
      </div>

      <div className="p-6 space-y-4">
        <p className="text-[14.5px] text-[#cce9ff]/80">{cfg.subtitle}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {cfg.nodes.map((n, i) => {
            const active = step === i;
            return (
              <button
                key={n.label}
                type="button"
                onClick={() => setStep(i)}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  active
                    ? "bg-[#161f34] border-[#7fc8ff] shadow-[0_0_24px_rgba(127,200,255,0.22)]"
                    : "bg-[#090f1d] border-[#2f4b68]/70 hover:border-[#7fc8ff]/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[16px] font-semibold text-white">{n.label}</span>
                </div>
                <div className="mt-2 inline-block font-mono text-[13px] px-2.5 py-0.5 rounded bg-[#006ddd]/25 text-[#99d3ff] border border-[#006ddd]/45">
                  {n.stat}
                </div>
              </button>
            );
          })}
        </div>

        {/* Large Readable Inspector Panel */}
        <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 flex items-start gap-3">
          <Play className="w-5 h-5 text-[#7fc8ff] shrink-0 mt-0.5" />
          <div>
            <div className="font-mono text-[13px] uppercase tracking-wider text-[#7fc8ff]">
              Selected Step Detail — {cfg.nodes[step].label}
            </div>
            <p className="mt-1 text-[15.5px] text-[#e5f4ff] leading-relaxed">{cfg.nodes[step].detail}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductPageTemplate({ spec }: { spec: ProductSpec }) {
  const [lang, setLang] = useState<"python" | "typescript">("python");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="pt-[108px]">
      {/* DARK HERO SECTION — Exact match to langchain_engine_top.png (#030710 + #7fc8ff H1) */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-16 pb-24 border-b border-[#2f4b68]/40">
        <div className="max-w-[1340px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[#0d1322] border border-[#2f4b68] font-mono text-[13.5px] text-[#7fc8ff]">
              <Sparkles className="w-4 h-4" />
              <span>{spec.badge}</span>
            </div>
            <h1 className="font-display text-[44px] sm:text-[60px] font-light leading-[1.06] tracking-tight text-[#7fc8ff]">
              {spec.headline}
            </h1>
            <p className="text-[19px] text-[#e5f4ff]/85 leading-relaxed max-w-xl">{spec.subheadline}</p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Launch in Control Plane
              </Link>
              <Link href="/pricing" className="btn-secondary-dark">
                View Commercial Plans <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="font-mono text-[12.5px] text-[#99d3ff]/80">
              Commercial license required · Included in Builder ($237/mo) &amp; Growth Team ($447/seat/mo)
            </div>
          </div>

          <div className="lg:col-span-6">
            <ProductHeroInteractiveVisual type={spec.diagramType} />
          </div>
        </div>
      </section>

      {/* NEURAL MESH ADVANTAGE BAND (#0d1322) */}
      <section className="bg-[#090f1d] text-[#e5f4ff] py-16 border-b border-[#2f4b68]/40">
        <div className="max-w-[1340px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-wider text-[#7fc8ff]">
              <Zap className="w-4 h-4" /> Neural Mesh Technological Moat
            </div>
            <h2 className="font-display text-[30px] sm:text-[38px] font-light text-white leading-tight">
              {spec.neuralMeshEdge.title}
            </h2>
            <p className="text-[17px] text-[#cce9ff]/80 leading-relaxed">{spec.neuralMeshEdge.summary}</p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-3 gap-3.5">
            {spec.neuralMeshEdge.stats.map((st) => (
              <div key={st.label} className="rounded-xl bg-[#0d1322] border border-[#2f4b68] p-4 text-center">
                <div className="font-display text-[22px] sm:text-[26px] font-semibold text-[#7fc8ff]">
                  {st.value}
                </div>
                <div className="font-mono text-[12.5px] text-[#cce9ff]/75 mt-1">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIGHT CAPABILITY SECTIONS (#f2faff) */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-24">
        <div className="max-w-[1340px] mx-auto px-6 space-y-20">
          {spec.features.map((feat, idx) => (
            <div
              key={feat.title}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center rounded-2xl bg-white border border-[#b2deff] p-8 sm:p-12 shadow-[0_10px_34px_rgba(0,109,221,0.06)]"
            >
              <div className={`lg:col-span-8 space-y-4 ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                <div className="font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
                  {feat.eyebrow}
                </div>
                <h2 className="font-display text-[32px] sm:text-[42px] font-light leading-tight text-[#030710]">
                  {feat.title}
                </h2>
                <p className="text-[17.5px] text-[#030710]/75 leading-relaxed">{feat.description}</p>
                <ul className="space-y-3 pt-2">
                  {feat.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-[16px] text-[#030710]/90">
                      <CheckCircle2 className="w-5 h-5 text-[#006ddd] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`lg:col-span-4 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                <div className="rounded-2xl bg-[#030710] text-white p-8 border border-[#2f4b68] text-center">
                  <Shield className="w-8 h-8 text-[#7fc8ff] mx-auto mb-4" />
                  <div className="font-display text-[52px] font-light text-[#7fc8ff] leading-none">
                    {feat.metricValue}
                  </div>
                  <div className="font-mono text-[14px] text-[#cce9ff]/80 mt-3">{feat.metricLabel}</div>
                </div>
              </div>
            </div>
          ))}

          {/* Interactive Code Integration Block */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
                  Developer Experience
                </div>
                <h2 className="font-display text-[34px] sm:text-[44px] font-light text-[#030710] mt-1">
                  Start shipping in minutes
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-[#b2deff] bg-white p-1 font-mono text-[13.5px]">
                <button
                  type="button"
                  onClick={() => setLang("python")}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    lang === "python" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"
                  }`}
                >
                  Python
                </button>
                <button
                  type="button"
                  onClick={() => setLang("typescript")}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    lang === "typescript" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"
                  }`}
                >
                  TypeScript
                </button>
              </div>
            </div>
            <CodeBlock
              language={lang}
              title={lang === "python" ? `${spec.slug.replace("/", "_")}_example.py` : `${spec.slug.replace("/", "_")}_example.ts`}
              code={lang === "python" ? spec.codePython : spec.codeTypeScript}
            />
          </div>

          {/* FAQs */}
          <div className="max-w-4xl space-y-4 pt-4">
            <h2 className="font-display text-[34px] font-light text-[#030710]">Frequently asked questions</h2>
            {spec.faqs.map((f, idx) => (
              <div key={f.q} className="rounded-xl bg-white border border-[#b2deff] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-display text-[19px] font-medium text-[#030710]"
                >
                  <span>{f.q}</span>
                  <ChevronDown className={`w-5 h-5 text-[#006ddd] transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-5 text-[16px] text-[#030710]/75 leading-relaxed border-t border-[#f2faff] pt-4">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
