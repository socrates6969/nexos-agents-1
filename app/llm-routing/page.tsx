"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GitBranch,
  Lock,
  Zap,
  ShieldCheck,
  CheckCircle2,
  ArrowUpRight,
  BookOpen,
} from "lucide-react";
import { FrontierSavingsExplorer } from "@/components/FrontierSavingsExplorer";
import { CodeBlock } from "@/components/CodeBlock";

const ROUTER_PYTHON_CODE = `from nexos_sdk import NexosModelRouter

router = NexosModelRouter(enable_reflex_cache=True, confidence_escalation_threshold=0.82)

decision = router.route("Classify invoice alert into BILLING or FRAUD as strict JSON.")
print(decision.model_id, decision.savings_vs_astra_pct)
# -> gemini-4-hydrogen ($1.50/1M in) | 85.0% cheaper vs GPT-6.3 Astra ($10/1M)

hard = router.route("Formal Byzantine deadlock & SOX-404 CRDT security proof.")
# -> claude-opus-5-5 / gpt-6-3-astra | auto-escalated for flagship reasoning`;

const ROUTER_TS_CODE = `import { NexosModelRouter } from "@nexos/sdk";

const router = new NexosModelRouter({ enableReflexCache: true, budgetCapUsd: 5000 });

const easy = router.route("Summarize customer ticket #401 into 3 JSON tags");
// -> { modelId: "gemini-4-hydrogen", inputUsdPer1M: 1.50, savingsVsAstraPct: 85.0 }

const hard = router.route("Formal Byzantine deadlock & SOX-404 CRDT security proof");
// -> { modelId: "claude-opus-5-5", inputUsdPer1M: 4.00, reason: "Flagship reasoning" }`;

const CASCADE_TIERS = [
  {
    step: "Tier 0 · $0.00/1M",
    model: "Reflex Cache",
    desc: "Verified repeat tasks return signed engrams in 3.1 µs.",
  },
  {
    step: "Tier 1 · $1.50 / $7.50",
    model: "Gemini 4 Hydrogen",
    desc: "Triage, extraction & schema checks (-85% vs GPT-6.3 Astra).",
  },
  {
    step: "Tier 2–3 · $1.75–$3",
    model: "Sonnet 5.5 · Codex · GPT-5.4",
    desc: "Code refactors, tool chains, SQL synthesis & test suites.",
  },
  {
    step: "Tier 4 · $4–$10",
    model: "Opus 5.5 · Carbon · Astra",
    desc: "Formal security proofs, compliance & confidence escalations.",
  },
];

const PROOF_METRICS = [
  {
    icon: CheckCircle2,
    stat: "100% vs 75%",
    title: "Matches or Beats Flagship Quality",
    desc: "Routing simple turns to specialists avoids over-reasoning while reserving flagship models for hard proofs.",
  },
  {
    icon: Zap,
    stat: "2.4x–4.1x Faster",
    title: "Lower Median Agent Latency",
    desc: "55–70% of agent loop turns resolve on Gemini 4 Hydrogen or 3.1 µs Reflex Cache.",
  },
  {
    icon: ShieldCheck,
    stat: "0 Regressions",
    title: "Confidence-Gated Escalation",
    desc: "Schema misses or low log-prob confidence auto-escalate that turn to Opus 5.5 or GPT-6.3 Astra.",
  },
];

export default function LlmRoutingPage() {
  const [lang, setLang] = useState<"python" | "typescript">("python");

  return (
    <div className="pt-[108px]">
      {/* DARK HERO — Concise, complements FrontierSavingsExplorer */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-14 pb-14 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0a0f1d] border border-[#7fc8ff]/40 font-mono text-[13px] text-[#7fc8ff]">
              <GitBranch className="w-4 h-4" /> Per-Turn Dynamic Model Routing
            </div>
            <h1 className="font-display text-[42px] sm:text-[60px] font-extralight leading-[1.05] tracking-tight text-white">
              Route every turn to the <span className="text-[#7fc8ff]">exact right model</span>
            </h1>
            <p className="text-[18px] text-[#cce9ff]/80 leading-relaxed">
              Score epistemic complexity in under 2 ms across Reflex Cache, Gemini 4, Claude 5.5, and GPT-6.3 — escalating automatically whenever confidence dips.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Configure Routing Policies
              </Link>
              <Link href="/pricing#calculator" className="btn-secondary-dark">
                ROI Calculator <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </Link>
              <Link
                href="/docs/dynamic-routing"
                className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[13.5px] text-[#7fc8ff] hover:text-white transition-colors"
              >
                <BookOpen className="w-4 h-4" /> Read Full Dynamic Routing Docs →
              </Link>
            </div>
          </div>

          {/* 4-Stage Cascade Visual Strip */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CASCADE_TIERS.map((tier) => (
              <div key={tier.model} className="rounded-xl bg-[#0a0f1d] border border-white/10 p-5 space-y-1.5">
                <div className="font-mono text-[12px] text-[#a6f4c5] font-semibold">{tier.step}</div>
                <div className="font-display text-[18px] font-medium text-white">{tier.model}</div>
                <p className="text-[13.5px] text-[#cce9ff]/70 leading-relaxed">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FULL FRONTIER SAVINGS TABLE + INTERACTIVE ROUTER SANDBOX + PERFORMANCE PROOF */}
      <FrontierSavingsExplorer showFullDetails={true} />

      {/* SLEEK PROOF STRIP & SDK INTEGRATION ON LIGHT BAND */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-16 sm:py-20 border-t border-[#dae1e6]">
        <div className="max-w-[1340px] mx-auto px-6 space-y-12">
          {/* Streamlined 3-Column Empirical Proof Strip */}
          <div className="rounded-2xl bg-white border border-[#b2deff] shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#dcecf9]">
              {PROOF_METRICS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="p-6 sm:p-7 space-y-2">
                    <div className="flex items-center gap-2 font-mono text-[13px] font-semibold text-[#006ddd]">
                      <Icon className="w-4 h-4" />
                      <span>{item.stat}</span>
                    </div>
                    <h2 className="font-display text-[19px] font-semibold text-[#030710]">{item.title}</h2>
                    <p className="text-[14.5px] text-[#030710]/75 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SDK Integration */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[12.5px] uppercase tracking-widest text-[#006ddd] font-semibold">
                  Zero-Lock-In Gateway &amp; SDK
                </div>
                <h2 className="font-display text-[32px] sm:text-[40px] font-light text-[#030710] mt-1">
                  Enable Dynamic Routing in 3 lines
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/docs/dynamic-routing"
                  className="font-mono text-[13.5px] font-semibold text-[#006ddd] hover:underline inline-flex items-center gap-1"
                >
                  Read Full Dynamic Routing Docs →
                </Link>
                <div className="inline-flex rounded-lg border border-[#b2deff] bg-white p-1 font-mono text-[13px]">
                  <button
                    type="button"
                    onClick={() => setLang("python")}
                    className={`px-3.5 py-1.5 rounded-md ${
                      lang === "python" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"
                    }`}
                  >
                    Python
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang("typescript")}
                    className={`px-3.5 py-1.5 rounded-md ${
                      lang === "typescript" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"
                    }`}
                  >
                    TypeScript
                  </button>
                </div>
              </div>
            </div>
            <CodeBlock
              language={lang}
              title={lang === "python" ? "dynamic_frontier_router.py" : "dynamicFrontierRouter.ts"}
              code={lang === "python" ? ROUTER_PYTHON_CODE : ROUTER_TS_CODE}
            />
          </div>

          {/* Compact Conversion Banner */}
          <div className="rounded-2xl bg-[#030710] text-white p-7 sm:p-9 border border-white/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="font-mono text-[12.5px] text-[#a6f4c5]">
                Included in Builder ($79/mo annual · $99/mo) &amp; Above · Median payback &lt; 2 days
              </div>
              <h3 className="font-display text-[26px] sm:text-[30px] font-light">
                Cut your frontier token bill on day one
              </h3>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/pricing" className="btn-primary-dark">
                Start from $79/mo
              </Link>
              <Link href="/docs/pricing-roi" className="btn-secondary-dark">
                Read Pricing &amp; ROI Docs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
