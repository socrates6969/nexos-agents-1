import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

const STORIES = [
  {
    sector: "Enterprise IT & Service Ops",
    metric: "80% faster resolution",
    title: "Automated L1/L2 Case Resolution with Collective Agent Memory",
    challenge:
      "Stateless LLM agents repeatedly re-investigated identical production incidents, burning millions of context tokens and triggering manual escalations.",
    solution:
      "Deployed Nexos Observability + Neural Mesh Shared Memory Bus. Resolved runbooks automatically distilled into verified engrams shared across 200+ regional support agents.",
    outcomes: ["80% reduction in mean time to resolution", "74% drop in monthly prompt tokens", "Zero regression drift across quarterly releases"],
  },
  {
    sector: "Global B2B SaaS Platform",
    metric: "8.7x faster eval loops",
    title: "Code-First Evaluation Pipeline & Pairwise CI Gating",
    challenge:
      "Manual prompt QA took 3–4 days per sprint and missed subtle tool-call parameter regressions across multi-turn customer workflows.",
    solution:
      "Adopted Nexos Evaluation with sandboxed Python invariant checks, annotation queues, and Hebbwise prequential tournaments gated directly in GitHub Actions.",
    outcomes: ["8.7x faster evaluation iteration velocity", "99.2% tool-schema compliance", "Automated red teaming on every release candidate"],
  },
  {
    sector: "FinTech & Revenue Accounting",
    metric: "90% fewer escalations",
    title: "Anticipatory Causal Hazard Guards for Billing & ASC-606 Audits",
    challenge:
      "High-concurrency webhook retries caused duplicate ledger charges, floating-point rounding discrepancies, and premature revenue cutoff flags.",
    solution:
      "Integrated Neural Mesh ObstaclePredictor + LLM/Tool Gateway with strict Decimal, atomic lock, and ASC-606 control-transfer invariants enforced ahead of execution.",
    outcomes: ["90% reduction in engineering escalations", "100% pass rate on concurrency & precision unit tests", "Cryptographic SHA-256 audit receipts for SOX 404"],
  },
  {
    sector: "Biotech & Scientific R&D",
    metric: "6x research throughput",
    title: "Long-Horizon Multi-Agent Literature & Code Synthesis",
    challenge:
      "Deep multi-hour research agents suffered from context exhaustion after 15 tool turns and forgot earlier domain constraints.",
    solution:
      "Standardized on Deep Agents + EphemeralHarnessManager + SelfHealingAgentSupervisor, giving every subtask an isolated workspace and EWC-protected memory.",
    outcomes: ["6x more verified hypotheses evaluated per week", "100% air-gapped sovereign VPC compliance", "Local 7B models achieved parity with 27B stateless runs"],
  },
];

export default function CustomersPage() {
  return (
    <div className="bg-[#f2faff]">
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] pt-[168px] pb-20">
        <div className="max-w-[1260px] mx-auto px-6">
          <div className="max-w-3xl space-y-4 mb-14">
            <div className="font-mono text-[14px] text-[#006ddd] font-medium">Customer Stories</div>
            <h1 className="font-display text-[44px] sm:text-[60px] font-light leading-[1.06] tracking-tight text-[#030710]">
              Teams shipping self-evolving agents at production scale
            </h1>
            <p className="text-[18px] text-[#030710]/75 leading-relaxed">
              How modern engineering, finance, support, and research organizations combine open-source agent frameworks with Nexos &amp; Neural Mesh to cut token costs and multiply reliability.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {STORIES.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl bg-white border border-[#b2deff] p-8 flex flex-col justify-between shadow-[0_8px_28px_rgba(0,109,221,0.06)]"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[13px] uppercase tracking-wider text-[#006ddd] font-semibold">
                      {s.sector}
                    </span>
                    <span className="font-mono text-[13.5px] px-3 py-1 rounded-full bg-[#030710] text-[#7fc8ff] font-semibold">
                      {s.metric}
                    </span>
                  </div>
                  <h2 className="font-display text-[28px] font-normal leading-snug text-[#030710]">
                    {s.title}
                  </h2>
                  <p className="text-[15.5px] text-[#030710]/75 leading-relaxed">
                    <strong className="text-[#030710]">Challenge:</strong> {s.challenge}
                  </p>
                  <p className="text-[15.5px] text-[#030710]/85 leading-relaxed">
                    <strong className="text-[#030710]">Architecture:</strong> {s.solution}
                  </p>
                  <ul className="space-y-2 pt-2">
                    {s.outcomes.map((o) => (
                      <li key={o} className="flex items-start gap-2.5 text-[15px] text-[#030710]/90">
                        <CheckCircle2 className="w-4 h-4 text-[#027a48] shrink-0 mt-1" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7 pt-5 border-t border-[#f2faff] flex items-center justify-between">
                  <Link href="/neural-mesh#frontier-savings" className="font-mono text-[14px] font-semibold text-[#006ddd] inline-flex items-center gap-1.5">
                    Inspect Frontier Savings <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link href="/pricing#calculator" className="font-mono text-[14px] text-[#030710]/75 hover:text-[#030710]">
                    Estimate ROI →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
