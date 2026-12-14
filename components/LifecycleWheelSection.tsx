"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Cpu,
  FlaskConical,
  Rocket,
  Activity,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Zap,
  AlertTriangle,
  Lock,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface StageLink {
  label: string;
  href: string;
}

interface LifecycleStage {
  id: string;
  name: string;
  headline: string;
  bullets: { bold: string; text: string }[];
  links: StageLink[];
}

const STAGES: LifecycleStage[] = [
  {
    id: "build",
    name: "Build",
    headline: "Build agents fast with or without code. Choose your model. Own your harness.",
    bullets: [
      { bold: "Start", text: "with proven agent patterns & ephemeral Neural Mesh harnesses" },
      { bold: "Own", text: "your harness, context, shared memory, and any model provider" },
      { bold: "Enable", text: "every business team to build agents in natural language with Fleet" },
    ],
    links: [
      { label: "Deep Agents", href: "/deep-agents" },
      { label: "LangGraph", href: "/langgraph" },
      { label: "LangChain", href: "/langchain" },
      { label: "Fleet", href: "/langsmith/fleet" },
    ],
  },
  {
    id: "test",
    name: "Test",
    headline: "Evaluate every prompt, model, and harness before shipping to users.",
    bullets: [
      { bold: "Benchmark", text: "agents across datasets, LLM judges, and formal invariant verifiers" },
      { bold: "Compare", text: "Neural Mesh vs traditional runs side-by-side on accuracy & token cost" },
      { bold: "Prevent", text: "failure modes ahead of time with causal Obstacle Prediction" },
    ],
    links: [
      { label: "Evaluation", href: "/langsmith/evaluation" },
      { label: "Frontier Savings Proof", href: "/llm-routing" },
    ],
  },
  {
    id: "deploy",
    name: "Deploy",
    headline: "Run persistent, long-horizon agents at massive scale with sub-second sandboxes.",
    bullets: [
      { bold: "Launch", text: "stateful agents on Agent Server or Managed Agents in one click" },
      { bold: "Isolate", text: "untrusted code execution inside sub-second Firecracker Sandboxes" },
      { bold: "Share", text: "verified solutions across thousands of agents via Zero-Copy Memory Bus" },
    ],
    links: [
      { label: "Agent Server", href: "/langsmith/agent-server" },
      { label: "Managed Agents", href: "/langsmith/managed-agents" },
      { label: "Sandboxes", href: "/langsmith/sandboxes" },
    ],
  },
  {
    id: "monitor",
    name: "Monitor",
    headline: "Catch issues in production with live traces, online evals, and token dashboards.",
    bullets: [
      { bold: "Measure", text: "quality, token savings, and cache hit ratios across every agent run" },
      { bold: "Catch", text: "regressions, latency spikes, and tool errors before customers do" },
      { bold: "Trace", text: "every LLM call, synaptic route, and subagent span in real time" },
    ],
    links: [
      { label: "Observability", href: "/langsmith/observability" },
      { label: "Evaluation", href: "/langsmith/evaluation" },
    ],
  },
  {
    id: "iterate",
    name: "Iterate",
    headline: "Turn production traces into self-evolving fixes automatically with Nexos Engine.",
    bullets: [
      { bold: "Detect", text: "repeating failure clusters and red-team vulnerabilities continuously" },
      { bold: "Consolidate", text: "verified engrams via Elastic Weight Consolidation with zero forgetting" },
      { bold: "Accelerate", text: "every future run — agents get smarter, faster, and cheaper over time" },
    ],
    links: [
      { label: "Nexos Engine", href: "/langsmith/engine" },
      { label: "Neural Mesh", href: "/neural-mesh" },
    ],
  },
  {
    id: "govern",
    name: "Govern",
    headline: "Enforce cost limits, zero-trust tool policies, and PII controls org-wide.",
    bullets: [
      { bold: "Control", text: "every model call, spend cap, and failover with LLM Gateway" },
      { bold: "Authorize", text: "sensitive MCP tool calls via Tool Gateway and human approvals" },
      { bold: "Catalog", text: "every agent in Agent Registry across SaaS, BYOC, or air-gapped VPC" },
    ],
    links: [
      { label: "LLM Gateway", href: "/langsmith/llm-gateway" },
      { label: "Govern & Registry", href: "/docs/langsmith/govern-overview" },
    ],
  },
];

function StageHubIcon({ index }: { index: number }) {
  const props = { className: "w-4 h-4 text-[#7fc8ff]" };
  switch (index) {
    case 0:
      return <Cpu {...props} />;
    case 1:
      return <FlaskConical {...props} />;
    case 2:
      return <Rocket {...props} />;
    case 3:
      return <Activity {...props} />;
    case 4:
      return <RefreshCw {...props} />;
    default:
      return <ShieldCheck {...props} />;
  }
}

/* ============================================================================
 * LARGE, CRYSTAL-CLEAR, HIGH-CONTRAST INTERACTIVE STAGE GRAPHICS
 * Zero microscopic text — every label >= 14px rendered, interactive controls!
 * ============================================================================ */
function InteractiveStageGraphic({ stageIndex }: { stageIndex: number }) {
  // Interactive state per stage graphic
  const [selectedBuildNode, setSelectedBuildNode] = useState<"harness" | "graph" | "mesh" | "tools">("mesh");
  const [testMode, setTestMode] = useState<"mesh" | "traditional">("mesh");
  const [deployMode, setDeployMode] = useState<"serverless" | "sandbox" | "byoc">("serverless");
  const [selectedSpan, setSelectedSpan] = useState<number>(1);
  const [appliedFix, setAppliedFix] = useState(false);
  const [piiGuard, setPiiGuard] = useState(true);
  const [budgetGuard, setBudgetGuard] = useState(true);

  return (
    <div className="w-full rounded-2xl border border-[#2f4b68] bg-[#0d1322] shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden">
      {/* Top Window Bar */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#080d18] border-b border-[#2f4b68]/60">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#2f4b68]" />
          <span className="w-3 h-3 rounded-full bg-[#40668d]" />
          <span className="w-3 h-3 rounded-full bg-[#7fc8ff]" />
          <span className="ml-3 font-mono text-[13px] text-[#7fc8ff] font-medium">
            nexos://lifecycle/{STAGES[stageIndex].id}
          </span>
        </div>
        <span className="font-mono text-[12px] px-2.5 py-1 rounded bg-[#161f34] text-[#cce9ff] border border-[#2f4b68]">
          Interactive View
        </span>
      </div>

      {/* Stage 0: BUILD — Interactive Large-Text Architecture Composer */}
      {stageIndex === 0 && (
        <div className="p-6 space-y-5">
          <div className="text-[14px] font-mono text-[#7fc8ff]">
            Click any architecture layer to inspect live harness slicing:
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            {[
              {
                key: "harness" as const,
                title: "Deep Agents Harness",
                sub: "Planning + Filesystem + Subagents",
                metric: "Isolated per-task workspace",
              },
              {
                key: "mesh" as const,
                title: "Neural Mesh Slicer",
                sub: "Rust Router + Hazard Guard",
                metric: "-74% input prompt tokens",
              },
              {
                key: "graph" as const,
                title: "Nexos Graph Runtime",
                sub: "Cyclic State + Checkpoints",
                metric: "Time-travel rollback",
              },
              {
                key: "tools" as const,
                title: "Scoped MCP Tools",
                sub: "Only 2–3 relevant tools loaded",
                metric: "Zero 15-tool schema bloat",
              },
            ].map((node) => {
              const active = selectedBuildNode === node.key;
              return (
                <button
                  key={node.key}
                  type="button"
                  onClick={() => setSelectedBuildNode(node.key)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    active
                      ? "bg-[#161f34] border-[#7fc8ff] shadow-[0_0_24px_rgba(127,200,255,0.22)]"
                      : "bg-[#090f1d] border-[#2f4b68]/70 hover:border-[#7fc8ff]/60"
                  }`}
                >
                  <div className="font-display text-[17px] font-semibold text-white">{node.title}</div>
                  <div className="text-[14px] text-[#cce9ff]/80 mt-1">{node.sub}</div>
                  <div className="mt-2.5 inline-block font-mono text-[13px] px-2.5 py-1 rounded bg-[#006ddd]/25 text-[#99d3ff] border border-[#006ddd]/50">
                    {node.metric}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 font-mono text-[14px] leading-relaxed text-[#e5f4ff]">
            {selectedBuildNode === "mesh" && (
              <>
                <span className="text-[#7fc8ff]">neural_mesh.prepare()</span> → Domain: <strong className="text-white">code/finance</strong> · Specialist: <strong className="text-white">ruflo-core:coder</strong> · Hazards pre-injected: <strong className="text-[#a6f4c5]">Decimal + Lock Order</strong>
              </>
            )}
            {selectedBuildNode === "harness" && (
              <>
                <span className="text-[#7fc8ff]">ephemeral_harness</span> → Created isolated <strong className="text-white">.ephemeral_harnesses/task_01/</strong> · Distills engram on exit &amp; scrubs scratchpad 100%.
              </>
            )}
            {selectedBuildNode === "graph" && (
              <>
                <span className="text-[#7fc8ff]">StateGraph</span> → Checkpointed at Step 4/6 · Supports human-in-the-loop interrupts, deterministic replay &amp; branch forking.
              </>
            )}
            {selectedBuildNode === "tools" && (
              <>
                <span className="text-[#7fc8ff]">scope_tools()</span> → Pruned 15 monolithic tools down to <strong className="text-[#a6f4c5]">[decimal_ledger_verifier, concurrency_race_detector]</strong>.
              </>
            )}
          </div>
        </div>
      )}

      {/* Stage 1: TEST — Interactive Eval & Benchmark Comparator */}
      {stageIndex === 1 && (
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-[18px] font-semibold text-white">
              Live Experiment Evaluator
            </span>
            <div className="inline-flex rounded-lg border border-[#2f4b68] bg-[#070b14] p-1 font-mono text-[13px]">
              <button
                type="button"
                onClick={() => setTestMode("mesh")}
                className={`px-3.5 py-1.5 rounded-md transition-colors ${
                  testMode === "mesh" ? "bg-[#006ddd] text-white font-semibold" : "text-[#cce9ff]/70"
                }`}
              >
                Neural Mesh Agent
              </button>
              <button
                type="button"
                onClick={() => setTestMode("traditional")}
                className={`px-3.5 py-1.5 rounded-md transition-colors ${
                  testMode === "traditional" ? "bg-[#2f4b68] text-white font-semibold" : "text-[#cce9ff]/70"
                }`}
              >
                Traditional Stateless
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {[
              {
                label: "Unit-Test Verification Pass Rate",
                meshVal: 96,
                tradVal: 68,
                meshText: "96% PASS",
                tradText: "68% PASS",
              },
              {
                label: "Prompt Token Efficiency (Lower is Better)",
                meshVal: 92,
                tradVal: 24,
                meshText: "260 prompt tok",
                tradText: "1,040 prompt tok",
              },
              {
                label: "Repeat Workflow Latency (Reflex Cache)",
                meshVal: 98,
                tradVal: 18,
                meshText: "4.2 ms (0 LLM tok)",
                tradText: "6,480 ms",
              },
            ].map((row) => {
              const pct = testMode === "mesh" ? row.meshVal : row.tradVal;
              const txt = testMode === "mesh" ? row.meshText : row.tradText;
              return (
                <div key={row.label} className="rounded-xl bg-[#090f1d] border border-[#2f4b68]/70 p-4">
                  <div className="flex items-center justify-between text-[15px] mb-2.5">
                    <span className="text-[#e5f4ff] font-medium">{row.label}</span>
                    <span className={`font-mono font-semibold ${testMode === "mesh" ? "text-[#7fc8ff]" : "text-[#d5c3f7]"}`}>
                      {txt}
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-[#161f34] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        testMode === "mesh" ? "bg-gradient-to-r from-[#006ddd] to-[#7fc8ff]" : "bg-[#7e65ae]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Stage 2: DEPLOY — Interactive Runtime & Sandbox Topology */}
      {stageIndex === 2 && (
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap gap-2.5 font-mono text-[13.5px]">
            {[
              { id: "serverless" as const, label: "Agent Server (Scale-to-Zero)" },
              { id: "sandbox" as const, label: "MicroVM Sandboxes" },
              { id: "byoc" as const, label: "Hybrid / Air-Gapped VPC" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDeployMode(t.id)}
                className={`px-3.5 py-2 rounded-lg border transition-all ${
                  deployMode === t.id
                    ? "bg-[#e5f4ff] text-[#030710] border-[#e5f4ff] font-semibold"
                    : "bg-[#090f1d] text-[#cce9ff] border-[#2f4b68] hover:border-[#7fc8ff]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3.5">
            <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-4">
              <div className="font-mono text-[13px] text-[#7fc8ff]">COLD START</div>
              <div className="font-display text-[28px] font-semibold text-white mt-1">
                {deployMode === "serverless" ? "180 ms" : deployMode === "sandbox" ? "420 ms" : "0 ms"}
              </div>
              <div className="text-[14px] text-[#cce9ff]/75 mt-1">
                {deployMode === "serverless" ? "Auto-scales to 0 idle" : deployMode === "sandbox" ? "Isolated Firecracker VM" : "Dedicated K8s Helm pool"}
              </div>
            </div>
            <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-4">
              <div className="font-mono text-[13px] text-[#7fc8ff]">BUS IPC LATENCY</div>
              <div className="font-display text-[28px] font-semibold text-white mt-1">3.3 µs</div>
              <div className="text-[14px] text-[#cce9ff]/75 mt-1">Zero-Copy Shared Memory</div>
            </div>
            <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-4">
              <div className="font-mono text-[13px] text-[#7fc8ff]">ENDPOINTS</div>
              <div className="font-display text-[28px] font-semibold text-white mt-1">30+ APIs</div>
              <div className="text-[14px] text-[#cce9ff]/75 mt-1">Runs, Threads, Crons, MCP</div>
            </div>
          </div>

          <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-display text-[16px] font-semibold text-white">
                {deployMode === "serverless"
                  ? "Nexos Serverless Agent Server Cluster"
                  : deployMode === "sandbox"
                  ? "Isolated Secure Computer per Agent"
                  : "Sovereign Enterprise VPC Deployment"}
              </div>
              <div className="text-[14px] text-[#cce9ff]/80 mt-0.5">
                {deployMode === "serverless"
                  ? "Streaming SSE tokens, durable PostgreSQL checkpoints, and shared Neural Mesh memory."
                  : deployMode === "sandbox"
                  ? "Untrusted Python/Bash execution with snapshot/restore and strict network egress rules."
                  : "Zero data leaves your VPC. Full SOC 2 Type II, HIPAA & ZDR cryptographic shredding."}
              </div>
            </div>
            <CheckCircle2 className="w-8 h-8 text-[#7fc8ff] shrink-0" />
          </div>
        </div>
      )}

      {/* Stage 3: MONITOR — Large Legible Interactive Trace Waterfall */}
      {stageIndex === 3 && (
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-[18px] font-semibold text-white">
              Live Production Trace Waterfall
            </span>
            <span className="font-mono text-[13px] text-[#a6f4c5]">Click any span to inspect</span>
          </div>
          <div className="space-y-2.5">
            {[
              { name: "1. neural_mesh.route_and_slice", ms: "1.8 ms", width: "16%", detail: "Routed to ruflo-core:coder · Cut prompt 1,040 → 265 tok (-74.5%)", color: "bg-[#006ddd]" },
              { name: "2. obstacle_predictor.scm_guard", ms: "0.9 ms", width: "12%", detail: "Anticipated AB-BA deadlock + float precision drift BEFORE LLM call", color: "bg-[#7fc8ff]" },
              { name: "3. llm_gateway.route(hydrogen/sonnet)", ms: "290 ms", width: "68%", detail: "265 prompt tok + 194 completion tok · Cost: $0.0014 (vs $0.0126 Opus 5.5 baseline)", color: "bg-[#7e65ae]" },
              { name: "4. verifier.consolidate_engram", ms: "3.1 ms", width: "22%", detail: "6/6 unit tests passed · Signed engram saved to collective store (EWC protected)", color: "bg-[#027a48]" },
            ].map((sp, i) => (
              <button
                key={sp.name}
                type="button"
                onClick={() => setSelectedSpan(i)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  selectedSpan === i
                    ? "bg-[#161f34] border-[#7fc8ff]"
                    : "bg-[#090f1d] border-[#2f4b68]/60 hover:border-[#7fc8ff]/50"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[14px]">
                  <span className="text-white font-medium">{sp.name}</span>
                  <span className="text-[#7fc8ff] font-semibold">{sp.ms}</span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded bg-[#070b14] overflow-hidden">
                  <div className={`h-full rounded ${sp.color}`} style={{ width: sp.width }} />
                </div>
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 font-mono text-[14px] text-[#e5f4ff]">
            <span className="text-[#7fc8ff]">SPAN INSPECTOR:</span>{" "}
            {[
              "Routed to ruflo-core:coder · Cut prompt 1,040 → 265 tok (-74.5%)",
              "Anticipated AB-BA deadlock + float precision drift BEFORE LLM call",
              "265 prompt tok + 194 completion tok · Cost: $0.0014 (vs $0.0126 Opus 5.5 baseline)",
              "6/6 unit tests passed · Signed engram saved to collective store (EWC protected)",
            ][selectedSpan]}
          </div>
        </div>
      )}

      {/* Stage 4: ITERATE — Interactive Nexos Engine + Self-Evolution Loop */}
      {stageIndex === 4 && (
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 rounded-xl bg-[#090f1d] border border-[#2f4b68] p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-[#d5c3f7] shrink-0 mt-0.5" />
              <div>
                <div className="font-display text-[17px] font-semibold text-white">
                  Cluster #14 Detected: Duplicate Webhook Charges under HTTP 429
                </div>
                <div className="text-[14px] text-[#cce9ff]/80 mt-1">
                  Nexos Engine synthesized an atomic CAS idempotency guard + EWC synaptic update across all 42 fleet agents.
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#070b14] border border-[#2f4b68] p-4 font-mono text-[14px] space-y-1.5">
            <div className="text-[#f97066]">- if tx_id not in redis.get(&quot;seen&quot;): charge(tx_id)</div>
            <div className="text-[#a6f4c5]">+ if redis.set(f&quot;idemp:&#123;tx_id&#125;&quot;, 1, nx=True, ex=86400):</div>
            <div className="text-[#a6f4c5]">+     charge_with_jitter_backoff(tx_id)</div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-[14px] text-[#7fc8ff]">
              <Zap className="w-4 h-4" />
              <span>{appliedFix ? "Consolidated into Neural Mesh · 0% regression on 500 evals" : "Ready to consolidate & ship PR"}</span>
            </div>
            <button
              type="button"
              onClick={() => setAppliedFix(!appliedFix)}
              className="btn-primary-dark !py-2.5 !px-5"
            >
              {appliedFix ? "Engram Consolidated ✓" : "Approve & Evolve Mesh"}
            </button>
          </div>
        </div>
      )}

      {/* Stage 5: GOVERN — Interactive LLM & Tool Gateway Policy Controls */}
      {stageIndex === 5 && (
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-4">
              <div className="font-mono text-[13px] text-[#7fc8ff]">MONTHLY SPEND CAP</div>
              <div className="font-display text-[28px] font-semibold text-white mt-1">
                {budgetGuard ? "$1,180 / $5,000" : "$4,346 / Uncapped"}
              </div>
              <div className="text-[14px] text-[#a6f4c5] mt-1">
                {budgetGuard ? "72.8% saved via Neural Mesh Cache" : "Direct frontier pass-through"}
              </div>
            </div>
            <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-4">
              <div className="font-mono text-[13px] text-[#7fc8ff]">ACTIVE REGISTRY</div>
              <div className="font-display text-[28px] font-semibold text-white mt-1">148 Agents</div>
              <div className="text-[14px] text-[#cce9ff]/80 mt-1">100% RBAC + ABAC Verified</div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setPiiGuard(!piiGuard)}
              className="w-full flex items-center justify-between p-4 rounded-xl bg-[#090f1d] border border-[#2f4b68] hover:border-[#7fc8ff] transition-all"
            >
              <div className="flex items-center gap-3 text-left">
                <Lock className="w-5 h-5 text-[#7fc8ff]" />
                <div>
                  <div className="font-display text-[16px] font-semibold text-white">PII &amp; Secret Redaction Gateway</div>
                  <div className="text-[14px] text-[#cce9ff]/75">Mask SSNs, API keys &amp; payment tokens before any external LLM call</div>
                </div>
              </div>
              <span className={`font-mono text-[13px] px-3 py-1 rounded-full font-semibold ${piiGuard ? "bg-[#027a48] text-white" : "bg-[#2f4b68] text-[#cce9ff]"}`}>
                {piiGuard ? "ENFORCED" : "OFF"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBudgetGuard(!budgetGuard)}
              className="w-full flex items-center justify-between p-4 rounded-xl bg-[#090f1d] border border-[#2f4b68] hover:border-[#7fc8ff] transition-all"
            >
              <div className="flex items-center gap-3 text-left">
                <Zap className="w-5 h-5 text-[#7fc8ff]" />
                <div>
                  <div className="font-display text-[16px] font-semibold text-white">Neural Mesh Reflex Cache + Failover</div>
                  <div className="text-[14px] text-[#cce9ff]/75">Route repeat queries locally &amp; auto-failover OpenAI → Anthropic → Gemini</div>
                </div>
              </div>
              <span className={`font-mono text-[13px] px-3 py-1 rounded-full font-semibold ${budgetGuard ? "bg-[#027a48] text-white" : "bg-[#2f4b68] text-[#cce9ff]"}`}>
                {budgetGuard ? "ACTIVE" : "BYPASS"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LifecycleWheelSection() {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Genuine GSAP ScrollTrigger linking vertical scroll position directly to orbital wheel rotation on desktop (>=1024px)
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);
          const idx = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
          setActiveStage(idx);
        },
      });
    });

    return () => mm.revert();
  }, []);

  const jumpToStage = (idx: number) => {
    setActiveStage(idx);
    if (window.innerWidth < 1024) {
      setScrollProgress(idx / (STAGES.length - 1));
      return;
    }
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = docTop + ((idx + 0.35) / STAGES.length) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  // Continuous rotation angle driven smoothly by scrollProgress
  const continuousStage = scrollProgress * (STAGES.length - 1);
  const stage = STAGES[activeStage];

  return (
    <section
      ref={wrapperRef}
      id="lifecycle"
      className="relative bg-[#05070b] text-[#e8edf5] h-auto lg:h-[340vh]"
    >
      {/* Sticky Full-Viewport Stage Container on Desktop, Clean Natural Flow on Mobile */}
      <div className="relative lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-center overflow-hidden pt-20 lg:pt-28 pb-16 lg:pb-12">
        {/* Section Header — exact #7fc8ff 56px weight 300 from langchain.com */}
        <div className="text-center px-6 mb-8 lg:mb-10">
          <h2 className="font-display text-[36px] sm:text-[48px] lg:text-[56px] font-light leading-[1.08] tracking-tight text-[#7fc8ff]">
            Accelerating the
            <br />
            Agent Development Lifecycle
          </h2>

          {/* Mobile & Quick-Jump Stage Pillbar */}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpToStage(i)}
                className={`px-3.5 py-1.5 rounded-full font-mono text-[13px] border transition-all ${
                  activeStage === i
                    ? "bg-[#7fc8ff] text-[#030710] border-[#7fc8ff] font-semibold shadow-[0_0_16px_rgba(127,200,255,0.45)]"
                    : "bg-[#0d1322] text-[#cce9ff]/75 border-[#2f4b68] hover:border-[#7fc8ff]"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column Scroll-Driven Stage Layout: Left Rotating Wheel | Center Stage Copy | Right Large Interactive Graphic */}
        <div className="max-w-[1400px] w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: Rotating Orbital Wheel with Morphing Stage Logo */}
          <div className="hidden lg:flex lg:col-span-3 relative h-[480px] items-center justify-start">
            <div className="relative w-[420px] h-[420px] -ml-[180px] xl:-ml-[198px]">
              {/* Concentric Orbital SVG Rings */}
              <svg viewBox="0 0 420 420" className="w-full h-full overflow-visible">
                <defs>
                  <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="55%" stopColor="#006ddd" stopOpacity="0" />
                    <stop offset="88%" stopColor="#7fc8ff" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#7fc8ff" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="210" cy="210" r="195" fill="url(#wheelGlow)" />
                {/* Outer Govern Halo Ring */}
                <circle
                  cx="210"
                  cy="210"
                  r="192"
                  fill="none"
                  stroke={activeStage === 5 ? "#7fc8ff" : "#2f4b68"}
                  strokeWidth={activeStage === 5 ? "2.5" : "1"}
                  strokeDasharray="6 6"
                  style={{
                    transformOrigin: "210px 210px",
                    transform: `rotate(${scrollProgress * 220}deg)`,
                  }}
                />
                {/* Primary Orbital Ring */}
                <circle cx="210" cy="210" r="158" fill="none" stroke="#2f4b68" strokeWidth="1.5" />
                <circle cx="210" cy="210" r="118" fill="none" stroke="#161f34" strokeWidth="1" />
                {/* Active Horizontal Connector Laser Line */}
                <line x1="368" y1="210" x2="435" y2="210" stroke="url(#connectorGrad)" strokeWidth="1.5" />
                <defs>
                  <linearGradient id="connectorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7fc8ff" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#7fc8ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Orbiting Stage Pills positioned cleanly along arc based on scrollProgress — active stage merges icon + label with ZERO overlap! */}
              {STAGES.map((s, i) => {
                const diff = i - continuousStage;
                const angleDeg = diff * 36;
                const rad = (angleDeg * Math.PI) / 180;
                const radius = 158;
                const x = 210 + Math.cos(rad) * radius;
                const y = 210 + Math.sin(rad) * radius;
                const visible = Math.abs(diff) <= 2.4;
                const isActive = i === activeStage;
                const opacity = visible ? Math.max(0.2, 1 - Math.abs(diff) * 0.34) : 0;

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpToStage(i)}
                    style={{
                      transform: `translate(${x - (isActive ? 28 : 42)}px, ${y - (isActive ? 26 : 20)}px) scale(${isActive ? 1.06 : 0.94})`,
                      opacity,
                    }}
                    className={`absolute top-0 left-0 rounded-full border font-mono transition-colors duration-200 flex items-center gap-2.5 whitespace-nowrap ${
                      isActive
                        ? "px-4 py-2.5 bg-[#0d1322] border-2 border-[#7fc8ff] text-white text-[15px] font-semibold shadow-[0_0_32px_rgba(127,200,255,0.5)] z-30"
                        : "px-4 py-2 bg-[#0d1322]/90 border-[#2f4b68] text-[#cce9ff]/75 text-[14px] hover:text-white z-10"
                    }`}
                  >
                    {isActive && (
                      <span className="w-7 h-7 rounded-full bg-[#161f34] border border-[#7fc8ff]/60 flex items-center justify-center shrink-0">
                        <StageHubIcon index={i} />
                      </span>
                    )}
                    <span>{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER: Dynamic Stage Title, Sky-Blue Subtitle, Bullets & Deep Links */}
          <div className="lg:col-span-4 space-y-5">
            <div className="font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff]/80">
              Stage 0{activeStage + 1} / 06
            </div>
            <h3 className="font-display text-[42px] sm:text-[50px] font-light text-[#e8edf5] leading-none tracking-tight">
              {stage.name}
            </h3>
            <p className="font-display text-[21px] sm:text-[23px] font-light text-[#7fc8ff] leading-snug">
              {stage.headline}
            </p>
            <ul className="space-y-3 pt-1">
              {stage.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3 text-[16px] text-[#e5f4ff]/85 leading-relaxed">
                  <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#7fc8ff] shrink-0" />
                  <span>
                    <strong className="text-white font-semibold">{b.bold}</strong> {b.text}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2.5 pt-3">
              {stage.links.map((lk) => (
                <Link
                  key={lk.href + lk.label}
                  href={lk.href}
                  className="btn-secondary-dark !py-2.5 !px-4 !text-[14px]"
                >
                  {lk.label} <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
                </Link>
              ))}
            </div>
          </div>

          {/* RIGHT: Large, Crystal-Clear Interactive Stage Graphic */}
          <div className="lg:col-span-5">
            <InteractiveStageGraphic stageIndex={activeStage} />
          </div>
        </div>
      </div>
    </section>
  );
}
