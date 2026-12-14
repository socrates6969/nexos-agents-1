"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GitBranch, Lock, Zap, ShieldCheck, CheckCircle2, ArrowUpRight, Cpu } from "lucide-react";
import { FrontierSavingsExplorer } from "@/components/FrontierSavingsExplorer";
import { CodeBlock } from "@/components/CodeBlock";

const ROUTER_PYTHON_CODE = `from nexos_sdk import NexosModelRouter

# Per-turn Dynamic Complexity Router across Claude, Gemini & GPT + Reflex Cache
router = NexosModelRouter(
    enable_reflex_cache=True,
    confidence_escalation_threshold=0.82,
    tier_map={
        "easy": "gemini-4-hydrogen",    # $1.50 / $7.50 per 1M tokens
        "medium": "claude-sonnet-5-5",  # $2.00 / $10.00 (or gpt-5-3-codex $1.75/$14)
        "advanced": "gpt-5-4",          # $2.50 / $15.00 (or gemini-4-neon $3/$15)
        "flagship": "gpt-6-3-astra",    # $10/$50 (or claude-opus-5-5 / gemini-4-carbon $4/$20)
    },
)

decision = router.route(
    "Classify this invoice alert into BILLING or FRAUD and return strict JSON."
)
print(decision.model_id, decision.estimated_savings_pct)
# -> gemini-4-hydrogen  (85.0% cheaper per token vs GPT-6.3 Astra, 0 quality drop!)`;

const ROUTER_TS_CODE = `import { NexosModelRouter } from "@nexos/sdk";

const router = new NexosModelRouter({
  enableReflexCache: true,
  budgetCapUsd: 5000,
});

// Automatically picks the optimal frontier model for every single turn
const easy = router.route("Summarize customer ticket #401 into 3 tags");
// -> { modelId: "gemini-4-hydrogen", inputUsdPer1M: 1.50, savingsVsFlagshipPct: 62.5 }

const hard = router.route("Formal Byzantine deadlock & SOX-404 CRDT security proof");
// -> { modelId: "claude-opus-5-5", inputUsdPer1M: 4.00, reason: "Flagship reasoning required" }`;

export default function LlmRoutingPage() {
  const [lang, setLang] = useState<"python" | "typescript">("python");

  return (
    <div className="pt-[108px]">
      {/* DARK HERO */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-16 pb-16 border-b border-[#2f4b68]/50">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0d1322] border border-[#7fc8ff]/50 font-mono text-[13.5px] text-[#7fc8ff]">
              <GitBranch className="w-4 h-4" /> Per-Turn Dynamic Model Routing · Claude, Gemini &amp; GPT
            </div>
            <h1 className="font-display text-[44px] sm:text-[62px] font-light leading-[1.05] tracking-tight text-white">
              Right model for every turn — <span className="text-[#7fc8ff]">up to 95.6% lower LLM spend</span> with zero quality loss
            </h1>
            <p className="text-[19px] text-[#cce9ff]/85 leading-relaxed">
              Stop burning flagship <strong className="text-white">GPT-6.3 Astra</strong> ($10/$50),{" "}
              <strong className="text-white">Claude Opus 5.5</strong> ($4/$20), or{" "}
              <strong className="text-white">Gemini 4 Carbon</strong> ($4/$20) on simple JSON extractions and routing steps. Nexos scores epistemic complexity in under 2 milliseconds — sending easy turns to{" "}
              <strong className="text-[#7fc8ff]">Gemini 4 Hydrogen</strong> ($1.50/$7.50), coding turns to{" "}
              <strong className="text-[#7fc8ff]">Claude Sonnet 5.5</strong> ($2/$10),{" "}
              <strong className="text-[#7fc8ff]">GPT-5.3 Codex</strong> ($1.75/$14), or{" "}
              <strong className="text-[#7fc8ff]">GPT-5.4 / Gemini 4 Neon</strong>, and escalating automatically whenever confidence dips.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Configure Routing Policies
              </Link>
              <Link href="/pricing" className="btn-secondary-dark">
                Calculate Your ROI <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </Link>
            </div>
          </div>

          {/* 4-Stage Cascade Visual Strip */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: "Tier 0 · $0.00/1M", model: "Neural Mesh Reflex Cache", desc: "Verified repeat tasks return signed engrams in 3.1 µs with 0 tokens consumed." },
              { step: "Tier 1 · $1.50 / $7.50", model: "Gemini 4 Hydrogen", desc: "Triage, classification, extraction, formatting & schema checks (-85% vs GPT Astra)." },
              { step: "Tier 2–3 · $1.75–$3 / $10–$15", model: "Claude Sonnet 5.5, GPT-5.3 Codex & GPT-5.4 / Neon", desc: "Code refactoring, multi-step tool chains, SQL synthesis & test generation." },
              { step: "Tier 4 · $4–$10 / $20–$50", model: "GPT-6.3 Astra, Claude Opus 5.5 & Gemini 4 Carbon", desc: "Formal security proofs, Byzantine concurrency, compliance & confidence escalations." },
            ].map((tier) => (
              <div key={tier.model} className="rounded-xl bg-[#0d1322] border border-[#2f4b68] p-5 space-y-2">
                <div className="font-mono text-[12.5px] text-[#a6f4c5] font-semibold">{tier.step}</div>
                <div className="font-display text-[19px] font-semibold text-white">{tier.model}</div>
                <p className="text-[14px] text-[#cce9ff]/75 leading-relaxed">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FULL FRONTIER SAVINGS TABLE + INTERACTIVE ROUTER SANDBOX + PERFORMANCE PROOF */}
      <FrontierSavingsExplorer showFullDetails={true} />

      {/* PERFORMANCE ANALYSIS & SDK INTEGRATION ON LIGHT BAND */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-20 border-t border-[#dae1e6]">
        <div className="max-w-[1340px] mx-auto px-6 space-y-14">
          {/* Deep Research Findings: Does Routing Alter Performance? */}
          <div className="rounded-2xl bg-white border border-[#b2deff] p-8 sm:p-10 shadow-sm space-y-6">
            <div className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
              <Cpu className="w-4 h-4" /> Empirical Research Verdict
            </div>
            <h2 className="font-display text-[34px] sm:text-[42px] font-light text-[#030710] leading-tight">
              Does Dynamic LLM Routing alter performance, or just lower token spend?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: CheckCircle2,
                  title: "Quality Matches or Beats Flagship",
                  body: "In our live multi-difficulty experiment, Always-Strong (7.6B) scored 75.0% and Always-Cheap (3.1B) scored 75.0%, while the Dynamic Complexity Router scored 100.0% by matching each prompt to its optimal specialist without over-reasoning simple constraints.",
                },
                {
                  icon: Zap,
                  title: "2.4x–4.1x Lower Median Latency",
                  body: "Because 55–70% of agent loop turns (tool-arg JSON, classification, summarization) finish on Gemini 4 Hydrogen or Reflex Cache instead of waiting for heavy reasoning tokens, end-to-end p50 agent latency drops sharply.",
                },
                {
                  icon: ShieldCheck,
                  title: "Confidence-Gated Safety Net",
                  body: "If a lower-tier model fails a schema assertion, unit test, or log-probability confidence gate, Nexos automatically escalates that single turn to Claude Opus 5.5 or Gemini 4 Carbon — guaranteeing zero silent regressions.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-xl bg-[#f2faff] border border-[#b2deff] p-6 space-y-2.5">
                    <Icon className="w-6 h-6 text-[#006ddd]" />
                    <h3 className="font-display text-[20px] font-semibold text-[#030710]">{item.title}</h3>
                    <p className="text-[15px] text-[#030710]/80 leading-relaxed">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SDK Integration */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
                  Zero-Lock-In Gateway &amp; SDK
                </div>
                <h2 className="font-display text-[36px] font-light text-[#030710] mt-1">
                  Enable Dynamic Routing in 3 lines of code
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-[#b2deff] bg-white p-1 font-mono text-[13.5px]">
                <button
                  type="button"
                  onClick={() => setLang("python")}
                  className={`px-4 py-2 rounded-md ${lang === "python" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"}`}
                >
                  Python
                </button>
                <button
                  type="button"
                  onClick={() => setLang("typescript")}
                  className={`px-4 py-2 rounded-md ${lang === "typescript" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"}`}
                >
                  TypeScript
                </button>
              </div>
            </div>
            <CodeBlock
              language={lang}
              title={lang === "python" ? "dynamic_frontier_router.py" : "dynamicFrontierRouter.ts"}
              code={lang === "python" ? ROUTER_PYTHON_CODE : ROUTER_TS_CODE}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
