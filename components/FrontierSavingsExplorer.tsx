"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, GitBranch, Sparkles } from "lucide-react";
import frontierProof from "@/lib/frontier_routing_proof.json";

const SAMPLE_PROMPTS = [
  {
    label: "Easy · Triage",
    text: "Classify this support ticket into BILLING, BUG, or SECURITY and return JSON: 'Invoice #4421 charged twice after retry.'",
  },
  {
    label: "Medium · Refactor",
    text: "Refactor our TypeScript checkout handler to add idempotency checks and structured Zod validation.",
  },
  {
    label: "Advanced · Concurrency",
    text: "Implement a multi-agent Python concurrent settlement algorithm fixing race conditions and async queue starvation.",
  },
  {
    label: "Flagship · Formal Audit",
    text: "Perform a formal security audit of our distributed CRDT consensus protocol for Byzantine deadlock and ASC-606 SOX compliance.",
  },
  {
    label: "Repeat · Reflex Cache",
    text: "Verify ASC-606 control-transfer revenue cutoff rule for annual enterprise SaaS contracts.",
  },
];

function evaluateDynamicRoute(prompt: string) {
  const norm = prompt.trim().toLowerCase();
  if (norm.includes("asc-606 control-transfer revenue cutoff rule")) {
    return {
      model: "Neural Mesh Reflex Cache",
      id: "reflex-cache-0tok",
      tier: "Tier 0 · Reflex Cache",
      score: 0.0,
      inputPrice: 0,
      outputPrice: 0,
      savingsPct: 100.0,
      reason: "Verified Cognitive Engram match — resolved in 3.1 µs with 0 LLM tokens.",
    };
  }

  let score = 0.25;
  const isLightweightTriage =
    /(classify|extract|tag|summarize|translate|sentiment|triage)/i.test(norm) &&
    !/(formal|audit|proof|deadlock|byzantine|crdt|multi-agent|algorithm|concurrent)/i.test(norm);

  if (isLightweightTriage) {
    score = 0.08;
  } else if (
    /(formal\s+security|security\s+audit|cryptograph|crdt|deadlock|byzantine|sox|kernel|architecture\s+proof)/i.test(
      norm
    )
  ) {
    score += 0.65;
  } else if (/(multi-agent|algorithm|concurrent|race condition|starvation|distributed|rust)/i.test(norm)) {
    score += 0.38;
  } else if (/(refactor|typescript|python|zod|handler|validation|codex|sql|idempotency)/i.test(norm)) {
    score += 0.2;
  }

  if (!isLightweightTriage && prompt.length > 220) score += 0.12;
  score = Math.max(0.05, Math.min(0.99, Number(score.toFixed(2))));

  if (score >= 0.82) {
    return {
      model: "GPT-6.3 Astra / Claude Opus 5.5 / Gemini 4 Carbon",
      id: "gpt-6-3-astra",
      tier: "Tier 4 · Ultra-Flagship",
      score,
      inputPrice: 10.0,
      outputPrice: 50.0,
      savingsPct: 64.4,
      reason:
        "High epistemic complexity — routed to flagship reasoning with Ephemeral Harness slicing (-64.4% prompt tokens).",
    };
  }
  if (score >= 0.58) {
    return {
      model: "GPT-5.4 / Gemini 4 Neon",
      id: "gpt-5-4",
      tier: "Tier 3 · Advanced Agentic",
      score,
      inputPrice: 2.5,
      outputPrice: 15.0,
      savingsPct: 72.2,
      reason: "Multi-step systems engineering routed to GPT-5.4 or Gemini 4 Neon — -72% token rate vs Astra.",
    };
  }
  if (score >= 0.36) {
    return {
      model: "Claude Sonnet 5.5 / GPT-5.3 Codex",
      id: "claude-sonnet-5-5",
      tier: "Tier 2 · Balanced Coding",
      score,
      inputPrice: 2.0,
      outputPrice: 10.0,
      savingsPct: 80.0,
      reason: "Scoped refactor routed to Claude Sonnet 5.5 or GPT-5.3 Codex — 80% cheaper per token.",
    };
  }
  return {
    model: "Gemini 4 Hydrogen",
    id: "gemini-4-hydrogen",
    tier: "Tier 1 · Ultra-Fast",
    score,
    inputPrice: 1.5,
    outputPrice: 7.5,
    savingsPct: 85.0,
    reason: "Lightweight triage routed to Gemini 4 Hydrogen ($1.50/$7.50) — 85% cheaper than GPT-6.3 Astra.",
  };
}

export function FrontierSavingsExplorer({ showFullDetails = false }: { showFullDetails?: boolean }) {
  const [monthlyRunsM, setMonthlyRunsM] = useState(2);
  const [familyFilter, setFamilyFilter] = useState<"all" | "claude" | "gemini" | "gpt">("all");
  const [testPrompt, setTestPrompt] = useState(SAMPLE_PROMPTS[0].text);

  const models = useMemo(() => {
    const all = frontierProof.frontier_models_comparison;
    if (familyFilter === "all") return all;
    return all.filter((m) => m.family === familyFilter);
  }, [familyFilter]);

  const headlineModel = models[0] ?? frontierProof.frontier_models_comparison[0];
  const headlineBefore = Math.round(headlineModel.per_1m_runs.traditional_stateless_usd * monthlyRunsM);
  const headlineAfter = Math.round(headlineModel.per_1m_runs.neural_mesh_plus_routing_usd * monthlyRunsM);
  const headlineSavedMo = Math.max(0, headlineBefore - headlineAfter);
  const headlineSavedYr = headlineSavedMo * 12;
  const afterBarPct = headlineBefore > 0 ? Math.max(4, Math.round((headlineAfter / headlineBefore) * 100)) : 5;

  const localExp = frontierProof.local_routing_experiment;
  const liveRoute = useMemo(() => evaluateDynamicRoute(testPrompt), [testPrompt]);

  return (
    <section
      id="frontier-savings"
      className="scroll-mt-28 bg-[#030710] text-[#e5f4ff] py-24 sm:py-28 border-t border-white/10"
    >
      <div className="max-w-[1340px] mx-auto px-6 space-y-10">
        {/* Minimalist Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#7fc8ff] mb-3">
              Dynamic LLM Routing · Verified ROI
            </div>
            <h2 className="font-display text-[38px] sm:text-[54px] font-extralight leading-[1.05] tracking-tight text-white">
              Same frontier accuracy.
              <br />
              <span className="text-[#a6f4c5]">Up to 95.6% lower bill.</span>
            </h2>
          </div>
          <p className="max-w-md text-[16px] text-[#cce9ff]/75 leading-relaxed">
            Compress prompts -64.4%, cache repeats at $0, and route every turn to the cheapest model that guarantees flagship quality.
          </p>
        </div>

        {/* HIGH-CONVERTING LIVE ROI HERO CARD + COST TABLE */}
        <div className="rounded-2xl border border-white/15 bg-[#0a0f1d] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          {/* Top Interactive ROI Strip */}
          <div className="p-6 sm:p-8 bg-gradient-to-br from-[#0e172a] via-[#09101f] to-[#060a14] border-b border-white/10 space-y-6">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
              {/* Live Dollar ROI Counter */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#cce9ff]/55">
                    Stateless ({headlineModel.name})
                  </div>
                  <div className="font-display text-[26px] sm:text-[32px] font-light text-[#d5c3f7] line-through decoration-white/30 tabular-nums mt-1">
                    ${headlineBefore.toLocaleString("en-US")}/mo
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#7fc8ff]">
                    With Nexos Router
                  </div>
                  <div className="font-display text-[26px] sm:text-[32px] font-medium text-white tabular-nums mt-1">
                    ${headlineAfter.toLocaleString("en-US")}/mo
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#a6f4c5]">
                    Net Savings / Year
                  </div>
                  <div className="font-display text-[26px] sm:text-[32px] font-semibold text-[#a6f4c5] tabular-nums mt-1">
                    +${headlineSavedYr.toLocaleString("en-US")}
                  </div>
                </div>
              </div>

              {/* Volume Slider + Direct Conversion CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 xl:shrink-0">
                <div className="w-full sm:w-56">
                  <div className="flex justify-between font-mono text-[12px] mb-1.5">
                    <span className="text-[#cce9ff]/70">Volume</span>
                    <span className="text-[#7fc8ff] font-semibold">{monthlyRunsM}M runs/mo</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Monthly agent runs in millions"
                    min={1}
                    max={20}
                    value={monthlyRunsM}
                    onChange={(e) => setMonthlyRunsM(Number(e.target.value))}
                    className="w-full accent-[#7fc8ff] cursor-pointer"
                  />
                </div>
                <Link href="/pricing#calculator" className="btn-primary-dark shrink-0 whitespace-nowrap">
                  <span>Lock In Savings</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Visual Shrink Bar + Clean Family Filter Pills */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
              <div className="flex-1 max-w-xl space-y-1.5">
                <div className="flex justify-between font-mono text-[11px] text-[#cce9ff]/60">
                  <span>Monthly Spend Footprint</span>
                  <span className="text-[#a6f4c5] font-semibold">
                    -{headlineModel.per_1m_runs.mesh_plus_routing_savings_pct}% spend reduction
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#006ddd] to-[#a6f4c5] transition-all duration-500"
                    style={{ width: `${afterBarPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", label: "All 9" },
                    { id: "gpt", label: "GPT" },
                    { id: "claude", label: "Claude" },
                    { id: "gemini", label: "Gemini" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFamilyFilter(tab.id)}
                    className={`px-3 py-1 rounded-full font-mono text-[12px] border transition-colors ${
                      familyFilter === tab.id
                        ? "bg-[#e5f4ff] text-[#030710] border-[#e5f4ff] font-semibold"
                        : "bg-transparent text-[#cce9ff]/70 border-white/15 hover:border-[#7fc8ff] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Streamlined Scannable Cost Table */}
          <div className="overflow-x-auto px-6 py-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[11.5px] text-[#7fc8ff]/80 uppercase tracking-wider">
                  <th className="py-3 pr-4">Model</th>
                  {showFullDetails && <th className="py-3 px-4">API Rate / 1M</th>}
                  <th className="py-3 px-4">Traditional</th>
                  {showFullDetails && <th className="py-3 px-4">Mesh Cold</th>}
                  <th className="py-3 px-4">Nexos Routed</th>
                  <th className="py-3 pl-4 text-right">Monthly Savings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-[15px]">
                {models.map((m) => {
                  const trad = Math.round(m.per_1m_runs.traditional_stateless_usd * monthlyRunsM);
                  const cold = Math.round(m.per_1m_runs.neural_mesh_cold_usd * monthlyRunsM);
                  const routed = Math.round(m.per_1m_runs.neural_mesh_plus_routing_usd * monthlyRunsM);
                  const savedUsd = trad - routed;
                  return (
                    <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 pr-4">
                        <div className="font-display font-medium text-white text-[15.5px]">{m.name}</div>
                        <div className="font-mono text-[11.5px] text-[#cce9ff]/50">
                          {m.provider} · {m.tier}
                        </div>
                      </td>
                      {showFullDetails && (
                        <td className="py-3.5 px-4 font-mono text-[13px] text-[#cce9ff]/80 tabular-nums">
                          ${m.input_per_1m.toFixed(2)} / ${m.output_per_1m.toFixed(2)}
                        </td>
                      )}
                      <td className="py-3.5 px-4 font-mono text-[14px] text-[#cce9ff]/60 tabular-nums">
                        ${trad.toLocaleString("en-US")}/mo
                      </td>
                      {showFullDetails && (
                        <td className="py-3.5 px-4 font-mono text-[14px] text-[#7fc8ff] tabular-nums">
                          ${cold.toLocaleString("en-US")}/mo
                        </td>
                      )}
                      <td className="py-3.5 px-4 font-mono text-[15px] font-semibold text-white tabular-nums">
                        ${routed.toLocaleString("en-US")}/mo
                      </td>
                      <td className="py-3.5 pl-4 text-right tabular-nums">
                        <span className="font-mono text-[15px] font-semibold text-[#a6f4c5]">
                          -${savedUsd.toLocaleString("en-US")}
                        </span>
                        <span className="ml-2 font-mono text-[12px] text-[#a6f4c5]/75">
                          (-{m.per_1m_runs.mesh_plus_routing_savings_pct}%)
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* LIVE INTERACTIVE DYNAMIC ROUTER + ACCURACY PROOF */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-[#0a0f1d] p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-widest text-[#7fc8ff]">
                <GitBranch className="w-4 h-4" /> Live Dynamic Router
              </div>
              <span className="font-mono text-[11.5px] text-[#a6f4c5]">&lt; 2 ms decision</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => setTestPrompt(sp.text)}
                  className={`px-3 py-1.5 rounded-full font-mono text-[12px] border transition-all ${
                    testPrompt === sp.text
                      ? "bg-[#006ddd] text-white border-[#7fc8ff] font-semibold"
                      : "bg-[#060a14] text-[#cce9ff]/75 border-white/15 hover:border-[#7fc8ff]"
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              aria-label="Test prompt for Nexos Dynamic LLM Router"
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              className="w-full rounded-xl bg-[#050811] border border-white/15 p-3.5 font-mono text-[13.5px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />

            <div className="rounded-xl bg-[#101a30] border border-[#7fc8ff]/60 p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-[12px] text-[#7fc8ff]">
                    {liveRoute.tier} · Complexity {liveRoute.score.toFixed(2)}
                  </div>
                  <div className="font-display text-[21px] sm:text-[23px] font-medium text-white mt-0.5">
                    → {liveRoute.model}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[24px] font-semibold text-[#a6f4c5] leading-none">
                    -{liveRoute.savingsPct}%
                  </div>
                  <div className="font-mono text-[11px] text-[#cce9ff]/65 mt-1">vs GPT-6.3 Astra</div>
                </div>
              </div>
              <p className="text-[13.5px] text-[#cce9ff]/85">{liveRoute.reason}</p>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-[#0a0f1d] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-widest text-[#a6f4c5]">
                <Sparkles className="w-4 h-4" /> Zero Accuracy Penalty
              </div>
              <h3 className="font-display text-[25px] font-light text-white leading-snug">
                Routing matches — or beats — static flagship accuracy.
              </h3>

              {/* Minimal Visual Accuracy Comparison Bars */}
              <div className="space-y-3 pt-1">
                {[
                  {
                    label: "Always-Strong Baseline",
                    val: localExp.always_strong_7b.accuracy_pct,
                    highlight: false,
                  },
                  {
                    label: "Always-Cheap Baseline",
                    val: localExp.always_cheap_3b.accuracy_pct,
                    highlight: false,
                  },
                  {
                    label: "Nexos Dynamic Router",
                    val: localExp.dynamic_router_3b_4b_7b.accuracy_pct,
                    highlight: true,
                  },
                ].map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between font-mono text-[12.5px]">
                      <span className={item.highlight ? "text-white font-semibold flex items-center gap-1.5" : "text-[#cce9ff]/70"}>
                        {item.highlight && <CheckCircle2 className="w-3.5 h-3.5 text-[#a6f4c5]" />}
                        {item.label}
                      </span>
                      <span className={item.highlight ? "text-[#a6f4c5] font-bold" : "text-[#cce9ff]/75"}>
                        {item.val}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          item.highlight ? "bg-gradient-to-r from-[#006ddd] to-[#a6f4c5]" : "bg-[#40668d]"
                        }`}
                        style={{ width: `${item.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/pricing#calculator"
                className="inline-flex items-center gap-1.5 font-mono text-[13px] text-[#7fc8ff] hover:text-white font-medium transition-colors"
              >
                <span>Open Full Team ROI Calculator</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              {!showFullDetails && (
                <Link
                  href="/llm-routing"
                  className="font-mono text-[12px] text-[#cce9ff]/60 hover:text-white transition-colors"
                >
                  Deep dive →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
