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
    headline: "Compose self-evolving agents without framework lock-in.",
    bullets: [
      { bold: "Slice context", text: "with Ephemeral Harnesses (-64.4% prompt tokens)" },
      { bold: "Own your stack", text: "across Claude, Gemini, GPT, or local weights" },
      { bold: "Load only", text: "the 2–3 tools each turn actually needs" },
    ],
    links: [
      { label: "Deep Agents", href: "/deep-agents" },
      { label: "LangGraph", href: "/langgraph" },
      { label: "Fleet", href: "/langsmith/fleet" },
    ],
  },
  {
    id: "test",
    name: "Test",
    headline: "Verify every prompt and invariant before shipping.",
    bullets: [
      { bold: "Benchmark", text: "accuracy, latency, and token cost side-by-side" },
      { bold: "Anticipate", text: "race conditions and schema bugs pre-execution" },
      { bold: "Gate deploys", text: "with deterministic unit & invariant verifiers" },
    ],
    links: [
      { label: "Evaluation", href: "/langsmith/evaluation" },
      { label: "Savings Proof", href: "/llm-routing" },
    ],
  },
  {
    id: "deploy",
    name: "Deploy",
    headline: "Scale stateful agents with sub-second isolation.",
    bullets: [
      { bold: "Scale to zero", text: "on Serverless Agent Server in 180 ms" },
      { bold: "Isolate code", text: "in Firecracker MicroVM Sandboxes" },
      { bold: "Sync peers", text: "over a 3.3 µs zero-copy shared memory bus" },
    ],
    links: [
      { label: "Agent Server", href: "/langsmith/agent-server" },
      { label: "Sandboxes", href: "/langsmith/sandboxes" },
    ],
  },
  {
    id: "monitor",
    name: "Monitor",
    headline: "Trace every span, route, and dollar in real time.",
    bullets: [
      { bold: "Inspect", text: "full subagent waterfalls and routing telemetry" },
      { bold: "Track", text: "reflex cache hit ratios and live token savings" },
      { bold: "Alert", text: "on latency spikes or drift before users notice" },
    ],
    links: [
      { label: "Observability", href: "/langsmith/observability" },
      { label: "Control Plane", href: "/dashboard" },
    ],
  },
  {
    id: "iterate",
    name: "Iterate",
    headline: "Turn production failures into permanent immunity.",
    bullets: [
      { bold: "Detect", text: "repeating failure clusters automatically" },
      { bold: "Consolidate", text: "verified fixes with zero catastrophic forgetting" },
      { bold: "Compound", text: "speed and savings on every repeat workflow" },
    ],
    links: [
      { label: "Nexos Engine", href: "/langsmith/engine" },
      { label: "Neural Mesh", href: "/neural-mesh" },
    ],
  },
  {
    id: "govern",
    name: "Govern",
    headline: "Enforce budgets, PII redaction, and zero-trust tools.",
    bullets: [
      { bold: "Cap spend", text: "with hard org-wide LLM Gateway guardrails" },
      { bold: "Redact PII", text: "before prompts ever leave your boundary" },
      { bold: "Deploy anywhere", text: "across Cloud, BYOC, or air-gapped VPC" },
    ],
    links: [
      { label: "LLM Gateway", href: "/langsmith/llm-gateway" },
      { label: "Govern Docs", href: "/docs/langsmith/govern-overview" },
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

function InteractiveStageGraphic({ stageIndex }: { stageIndex: number }) {
  const [selectedBuildNode, setSelectedBuildNode] = useState<"harness" | "graph" | "mesh" | "tools">("mesh");
  const [testMode, setTestMode] = useState<"mesh" | "traditional">("mesh");
  const [deployMode, setDeployMode] = useState<"serverless" | "sandbox" | "byoc">("serverless");
  const [selectedSpan, setSelectedSpan] = useState<number>(0);
  const [appliedFix, setAppliedFix] = useState(false);
  const [piiGuard, setPiiGuard] = useState(true);
  const [budgetGuard, setBudgetGuard] = useState(true);

  return (
    <div className="w-full rounded-2xl border border-white/15 bg-[#0a0f1d]/95 shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden">
      {/* Minimalist Window Bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-[#060a14] border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#7fc8ff]" />
          <span className="ml-2.5 font-mono text-[12px] text-[#7fc8ff]">
            nexos://{STAGES[stageIndex].id}
          </span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#cce9ff]/55">
          Interactive
        </span>
      </div>

      {/* Stage 0: BUILD */}
      {stageIndex === 0 && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { key: "mesh" as const, title: "Neural Mesh Slicer", metric: "-64.4% prompt tokens" },
              { key: "harness" as const, title: "Ephemeral Harness", metric: "Isolated scratchpad" },
              { key: "graph" as const, title: "Cyclic StateGraph", metric: "Durable checkpoints" },
              { key: "tools" as const, title: "Scoped MCP Tools", metric: "2–3 active tools only" },
            ].map((node) => {
              const active = selectedBuildNode === node.key;
              return (
                <button
                  key={node.key}
                  type="button"
                  onClick={() => setSelectedBuildNode(node.key)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    active
                      ? "bg-[#121c31] border-[#7fc8ff] shadow-[0_0_24px_rgba(127,200,255,0.16)]"
                      : "bg-[#070b15] border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="font-display text-[16px] font-medium text-white">{node.title}</div>
                  <div className="mt-2 font-mono text-[12px] text-[#7fc8ff]">{node.metric}</div>
                </button>
              );
            })}
          </div>
          <div className="rounded-xl bg-[#050811] border border-white/10 p-4 font-mono text-[13px] leading-relaxed text-[#e5f4ff]">
            {selectedBuildNode === "mesh" && (
              <>
                <span className="text-[#7fc8ff]">mesh.prepare()</span> → Domain <strong className="text-white">finance</strong> · Pre-injected <strong className="text-[#a6f4c5]">Decimal + Lock-Order guards</strong>
              </>
            )}
            {selectedBuildNode === "harness" && (
              <>
                <span className="text-[#7fc8ff]">harness.run()</span> → Isolated workspace · Distills verified engram &amp; scrubs state 100% on exit.
              </>
            )}
            {selectedBuildNode === "graph" && (
              <>
                <span className="text-[#7fc8ff]">StateGraph</span> → Checkpointed at Step 4/6 · Time-travel replay &amp; human approval gates.
              </>
            )}
            {selectedBuildNode === "tools" && (
              <>
                <span className="text-[#7fc8ff]">scope_tools()</span> → Pruned 15 schemas → <strong className="text-[#a6f4c5]">[ledger_verifier, race_guard]</strong>.
              </>
            )}
          </div>
        </div>
      )}

      {/* Stage 1: TEST — Fixed Honest Progress Direction */}
      {stageIndex === 1 && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-[17px] font-medium text-white">Eval Comparator</span>
            <div className="inline-flex rounded-lg border border-white/15 bg-[#050811] p-1 font-mono text-[12px]">
              <button
                type="button"
                onClick={() => setTestMode("mesh")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  testMode === "mesh" ? "bg-[#006ddd] text-white font-semibold" : "text-[#cce9ff]/65 hover:text-white"
                }`}
              >
                Neural Mesh
              </button>
              <button
                type="button"
                onClick={() => setTestMode("traditional")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  testMode === "traditional" ? "bg-[#2f4b68] text-white font-semibold" : "text-[#cce9ff]/65 hover:text-white"
                }`}
              >
                Stateless Baseline
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {[
              {
                label: "Invariant Pass Rate (Higher is better)",
                meshVal: 96,
                tradVal: 68,
                meshText: "96% PASS",
                tradText: "68% PASS",
              },
              {
                label: "Prompt Token Efficiency (Higher is better)",
                meshVal: 92,
                tradVal: 25,
                meshText: "260 tok (-75%)",
                tradText: "1,040 tok",
              },
              {
                label: "Repeat Speedup (Higher is better)",
                meshVal: 98,
                tradVal: 14,
                meshText: "4.2 ms · $0",
                tradText: "6,480 ms",
              },
            ].map((row) => {
              const pct = testMode === "mesh" ? row.meshVal : row.tradVal;
              const txt = testMode === "mesh" ? row.meshText : row.tradText;
              return (
                <div key={row.label} className="rounded-xl bg-[#060a14] border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-[13.5px] mb-2">
                    <span className="text-[#e5f4ff]/90">{row.label}</span>
                    <span className={`font-mono font-semibold ${testMode === "mesh" ? "text-[#a6f4c5]" : "text-[#d5c3f7]"}`}>
                      {txt}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#161f34] overflow-hidden">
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

      {/* Stage 2: DEPLOY — Responsive Mobile-Safe Grid */}
      {stageIndex === 2 && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2 font-mono text-[12px]">
            {[
              { id: "serverless" as const, label: "Agent Server" },
              { id: "sandbox" as const, label: "MicroVM Sandbox" },
              { id: "byoc" as const, label: "Air-Gapped VPC" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDeployMode(t.id)}
                className={`px-3 py-1.5 rounded-lg border transition-all ${
                  deployMode === t.id
                    ? "bg-[#e5f4ff] text-[#030710] border-[#e5f4ff] font-semibold"
                    : "bg-[#060a14] text-[#cce9ff]/80 border-white/15 hover:border-[#7fc8ff]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#060a14] border border-white/10 p-4">
              <div className="font-mono text-[11px] text-[#7fc8ff]">COLD START</div>
              <div className="font-display text-[24px] font-medium text-white mt-1">
                {deployMode === "serverless" ? "180 ms" : deployMode === "sandbox" ? "420 ms" : "0 ms"}
              </div>
            </div>
            <div className="rounded-xl bg-[#060a14] border border-white/10 p-4">
              <div className="font-mono text-[11px] text-[#7fc8ff]">BUS IPC</div>
              <div className="font-display text-[24px] font-medium text-white mt-1">3.3 µs</div>
            </div>
            <div className="rounded-xl bg-[#060a14] border border-white/10 p-4">
              <div className="font-mono text-[11px] text-[#7fc8ff]">APIS</div>
              <div className="font-display text-[24px] font-medium text-white mt-1">30+</div>
            </div>
          </div>

          <div className="rounded-xl bg-[#050811] border border-white/10 p-4 flex items-center justify-between gap-4">
            <div className="text-[13.5px] text-[#cce9ff]/85">
              {deployMode === "serverless"
                ? "Scale-to-zero streaming runtime with durable checkpoints & shared Neural Mesh."
                : deployMode === "sandbox"
                ? "Isolated Firecracker computer per agent with instant snapshot & egress controls."
                : "Zero data leaves your VPC. SOC 2 Type II, HIPAA & ZDR cryptographic shredding."}
            </div>
            <CheckCircle2 className="w-6 h-6 text-[#a6f4c5] shrink-0" />
          </div>
        </div>
      )}

      {/* Stage 3: MONITOR */}
      {stageIndex === 3 && (
        <div className="p-5 sm:p-6 space-y-3.5">
          <div className="space-y-2">
            {[
              { name: "1. mesh.route_and_slice", ms: "1.8 ms", width: "16%", color: "bg-[#006ddd]" },
              { name: "2. obstacle_predictor", ms: "0.9 ms", width: "12%", color: "bg-[#7fc8ff]" },
              { name: "3. gateway.route(sonnet/hydrogen)", ms: "290 ms", width: "68%", color: "bg-[#7e65ae]" },
              { name: "4. verifier.consolidate_engram", ms: "3.1 ms", width: "22%", color: "bg-[#027a48]" },
            ].map((sp, i) => (
              <button
                key={sp.name}
                type="button"
                onClick={() => setSelectedSpan(i)}
                className={`w-full text-left p-3 rounded-xl border transition-all ${
                  selectedSpan === i
                    ? "bg-[#121c31] border-[#7fc8ff]"
                    : "bg-[#060a14] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[12.5px]">
                  <span className="text-white">{sp.name}</span>
                  <span className="text-[#7fc8ff]">{sp.ms}</span>
                </div>
                <div className="mt-2 h-2 w-full rounded bg-[#050811] overflow-hidden">
                  <div className={`h-full rounded ${sp.color}`} style={{ width: sp.width }} />
                </div>
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-[#050811] border border-white/10 p-3.5 font-mono text-[12.5px] text-[#e5f4ff]">
            <span className="text-[#7fc8ff]">SPAN:</span>{" "}
            {[
              "Cut prompt 1,040 → 265 tok (-74.5%) via specialist tool slicing.",
              "Intercepted AB-BA deadlock + float precision drift pre-execution.",
              "Routed turn at $0.0014 vs $0.0126 flagship baseline (-88.9%).",
              "6/6 invariants passed · Saved verified engram to collective store.",
            ][selectedSpan]}
          </div>
        </div>
      )}

      {/* Stage 4: ITERATE */}
      {stageIndex === 4 && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-[#060a14] border border-white/10 p-4">
            <AlertTriangle className="w-5 h-5 text-[#d5c3f7] shrink-0 mt-0.5" />
            <div>
              <div className="font-display text-[15.5px] font-medium text-white">
                Duplicate Webhook Charges under HTTP 429
              </div>
              <div className="text-[13px] text-[#cce9ff]/70 mt-0.5">
                Engine synthesized an atomic CAS guard across all 42 fleet agents.
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#050811] border border-white/10 p-4 font-mono text-[12.5px] space-y-1">
            <div className="text-[#f97066]">- if tx_id not in redis.get(&quot;seen&quot;): charge(tx_id)</div>
            <div className="text-[#a6f4c5]">+ if redis.set(f&quot;idemp:&#123;tx_id&#125;&quot;, 1, nx=True, ex=86400):</div>
            <div className="text-[#a6f4c5]">+     charge_with_jitter_backoff(tx_id)</div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-[12.5px] text-[#7fc8ff]">
              <Zap className="w-4 h-4" />
              <span>{appliedFix ? "Consolidated · 0% regression" : "Ready to evolve mesh"}</span>
            </div>
            <button
              type="button"
              onClick={() => setAppliedFix(!appliedFix)}
              className="btn-primary-dark py-2 px-4 text-[13px]"
            >
              {appliedFix ? "Engram Active ✓" : "Approve & Evolve"}
            </button>
          </div>
        </div>
      )}

      {/* Stage 5: GOVERN */}
      {stageIndex === 5 && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#060a14] border border-white/10 p-4">
              <div className="font-mono text-[11px] text-[#7fc8ff]">MONTHLY SPEND</div>
              <div className="font-display text-[24px] font-medium text-white mt-1">
                {budgetGuard ? "$1,180 / $5,000" : "$4,346 / Uncapped"}
              </div>
              <div className="text-[12.5px] text-[#a6f4c5] mt-1">
                {budgetGuard ? "-72.8% via Reflex Cache" : "Direct pass-through"}
              </div>
            </div>
            <div className="rounded-xl bg-[#060a14] border border-white/10 p-4">
              <div className="font-mono text-[11px] text-[#7fc8ff]">AGENT REGISTRY</div>
              <div className="font-display text-[24px] font-medium text-white mt-1">148 Agents</div>
              <div className="text-[12.5px] text-[#cce9ff]/70 mt-1">100% RBAC verified</div>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setPiiGuard(!piiGuard)}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-[#060a14] border border-white/10 hover:border-[#7fc8ff]/60 transition-all"
            >
              <div className="flex items-center gap-3 text-left">
                <Lock className="w-4 h-4 text-[#7fc8ff]" />
                <span className="font-display text-[15px] text-white">PII &amp; Secret Redaction</span>
              </div>
              <span className={`font-mono text-[11.5px] px-2.5 py-0.5 rounded-full font-semibold ${piiGuard ? "bg-[#027a48] text-white" : "bg-[#2f4b68] text-[#cce9ff]"}`}>
                {piiGuard ? "ON" : "OFF"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBudgetGuard(!budgetGuard)}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-[#060a14] border border-white/10 hover:border-[#7fc8ff]/60 transition-all"
            >
              <div className="flex items-center gap-3 text-left">
                <Zap className="w-4 h-4 text-[#7fc8ff]" />
                <span className="font-display text-[15px] text-white">Reflex Cache + Multi-Model Failover</span>
              </div>
              <span className={`font-mono text-[11.5px] px-2.5 py-0.5 rounded-full font-semibold ${budgetGuard ? "bg-[#027a48] text-white" : "bg-[#2f4b68] text-[#cce9ff]"}`}>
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

  // Synchronized scroll math: continuousStage = p * 5 matches Math.round(p * 5) exactly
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
          const idx = Math.max(0, Math.min(STAGES.length - 1, Math.round(p * (STAGES.length - 1))));
          setActiveStage(idx);
        },
      });
    });

    return () => mm.revert();
  }, []);

  const jumpToStage = (idx: number) => {
    setActiveStage(idx);
    const targetProgress = idx / (STAGES.length - 1);
    if (window.innerWidth < 1024) {
      setScrollProgress(targetProgress);
      return;
    }
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: docTop + targetProgress * scrollable, behavior: "smooth" });
  };

  const continuousStage = scrollProgress * (STAGES.length - 1);
  const stage = STAGES[activeStage];

  return (
    <section
      ref={wrapperRef}
      id="lifecycle"
      className="relative bg-[#05070b] text-[#e8edf5] h-auto lg:h-[310vh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-center overflow-hidden pt-20 lg:pt-24 pb-16 lg:pb-12">
        {/* Minimalist Section Header */}
        <div className="text-center px-6 mb-10">
          <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#7fc8ff]/75 mb-2.5">
            The Agent Lifecycle
          </div>
          <h2 className="font-display text-[36px] sm:text-[48px] lg:text-[54px] font-extralight leading-[1.06] tracking-tight text-white">
            One loop. <span className="text-[#7fc8ff]">Six stages.</span>
          </h2>

          {/* Clean Stage Selector Pills */}
          <div className="mt-6 flex flex-wrap justify-center gap-1.5">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpToStage(i)}
                className={`px-3.5 py-1.5 rounded-full font-mono text-[12px] border transition-all ${
                  activeStage === i
                    ? "bg-[#7fc8ff] text-[#030710] border-[#7fc8ff] font-semibold shadow-[0_0_16px_rgba(127,200,255,0.4)]"
                    : "bg-transparent text-[#cce9ff]/65 border-white/15 hover:border-[#7fc8ff]/60 hover:text-white"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column Scroll-Driven Stage Layout */}
        <div className="max-w-[1360px] w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: Synchronized Rotating Orbital Wheel */}
          <div className="hidden lg:flex lg:col-span-3 relative h-[460px] items-center justify-start">
            <div className="relative w-[420px] h-[420px] -ml-[185px] xl:-ml-[198px]">
              <svg viewBox="0 0 420 420" className="w-full h-full overflow-visible" aria-hidden="true">
                <defs>
                  <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="55%" stopColor="#006ddd" stopOpacity="0" />
                    <stop offset="88%" stopColor="#7fc8ff" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#7fc8ff" stopOpacity="0" />
                  </radialGradient>
                  {/* userSpaceOnUse fixes SVG zero-height horizontal gradient rendering */}
                  <linearGradient id="connectorGrad" gradientUnits="userSpaceOnUse" x1="368" y1="210" x2="438" y2="210">
                    <stop offset="0%" stopColor="#7fc8ff" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#7fc8ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <circle cx="210" cy="210" r="195" fill="url(#wheelGlow)" />
                <circle
                  cx="210"
                  cy="210"
                  r="192"
                  fill="none"
                  stroke={activeStage === 5 ? "#7fc8ff" : "#2f4b68"}
                  strokeWidth={activeStage === 5 ? "2" : "1"}
                  strokeDasharray="5 7"
                  style={{
                    transformOrigin: "210px 210px",
                    transform: `rotate(${scrollProgress * 220}deg)`,
                  }}
                />
                <circle cx="210" cy="210" r="158" fill="none" stroke="#2f4b68" strokeWidth="1.25" />
                <circle cx="210" cy="210" r="118" fill="none" stroke="#161f34" strokeWidth="1" />
                <line x1="368" y1="210" x2="438" y2="210" stroke="url(#connectorGrad)" strokeWidth="1.75" />
                <circle cx="368" cy="210" r="3" fill="#7fc8ff" />
              </svg>

              {STAGES.map((s, i) => {
                const diff = i - continuousStage;
                const angleDeg = diff * 36;
                const rad = (angleDeg * Math.PI) / 180;
                const radius = 158;
                const x = 210 + Math.cos(rad) * radius;
                const y = 210 + Math.sin(rad) * radius;
                const visible = Math.abs(diff) <= 2.3;
                const isActive = i === activeStage;
                const opacity = visible ? Math.max(0.22, 1 - Math.abs(diff) * 0.34) : 0;

                return (
                  <button
                    key={s.id}
                    type="button"
                    tabIndex={visible ? 0 : -1}
                    aria-hidden={!visible}
                    onClick={() => jumpToStage(i)}
                    style={{
                      transform: `translate(${x - (isActive ? 28 : 42)}px, ${y - (isActive ? 25 : 19)}px) scale(${isActive ? 1.06 : 0.94})`,
                      opacity,
                    }}
                    className={`absolute top-0 left-0 rounded-full border font-mono transition-colors duration-200 flex items-center gap-2.5 whitespace-nowrap ${
                      !visible ? "pointer-events-none" : ""
                    } ${
                      isActive
                        ? "px-4 py-2.5 bg-[#0a0f1d] border-2 border-[#7fc8ff] text-white text-[14.5px] font-semibold shadow-[0_0_28px_rgba(127,200,255,0.45)] z-30"
                        : "px-4 py-2 bg-[#0a0f1d]/90 border-white/15 text-[#cce9ff]/70 text-[13.5px] hover:text-white z-10"
                    }`}
                  >
                    {isActive && (
                      <span className="w-6 h-6 rounded-full bg-[#161f34] border border-[#7fc8ff]/60 flex items-center justify-center shrink-0">
                        <StageHubIcon index={i} />
                      </span>
                    )}
                    <span>{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER: Concise Minimalist Stage Copy */}
          <div className="lg:col-span-4 space-y-5">
            <div className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#7fc8ff]/70">
              0{activeStage + 1} / 06
            </div>
            <h3 className="font-display text-[40px] sm:text-[48px] font-extralight text-white leading-none tracking-tight">
              {stage.name}
            </h3>
            <p className="font-display text-[20px] sm:text-[22px] font-light text-[#7fc8ff] leading-snug">
              {stage.headline}
            </p>
            <ul className="space-y-2.5 pt-1">
              {stage.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3 text-[15px] text-[#cce9ff]/80 leading-relaxed">
                  <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#7fc8ff] shrink-0" />
                  <span>
                    <strong className="text-white font-medium">{b.bold}</strong> {b.text}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4 pt-3">
              {stage.links.map((lk) => (
                <Link
                  key={lk.href + lk.label}
                  href={lk.href}
                  className="inline-flex items-center gap-1.5 font-mono text-[13px] text-[#e5f4ff] hover:text-[#7fc8ff] transition-colors border-b border-white/20 hover:border-[#7fc8ff] pb-0.5"
                >
                  {lk.label} <ArrowUpRight className="w-3.5 h-3.5 text-[#7fc8ff]" />
                </Link>
              ))}
            </div>
          </div>

          {/* RIGHT: Interactive Stage Graphic */}
          <div className="lg:col-span-5">
            <InteractiveStageGraphic stageIndex={activeStage} />
          </div>
        </div>
      </div>
    </section>
  );
}
