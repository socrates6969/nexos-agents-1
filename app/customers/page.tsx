import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, BookOpen } from "lucide-react";
import { NEXOS_USER_SCALE, PRICING_TIERS } from "@/lib/pricing-catalog";

interface CustomerStory {
  sector: string;
  headlineBadge: string;
  title: string;
  architecture: string;
  metrics: [string, string];
  docLabel: string;
  docHref: string;
}

const SCALE_METRICS = [
  { value: NEXOS_USER_SCALE.activeBuilders, label: "Active Builders" },
  { value: NEXOS_USER_SCALE.productionTeams, label: "Production Teams" },
  { value: NEXOS_USER_SCALE.openSourceDevs, label: "OSS Devs" },
  { value: NEXOS_USER_SCALE.monthlyRoutedTurns, label: "Monthly Turns" },
];

const STORIES: CustomerStory[] = [
  {
    sector: "Enterprise IT & Service Ops",
    headlineBadge: "80% faster MTTR",
    title: "Cut L1/L2 resolution time by 80% with shared agent memory",
    architecture:
      "Nexos Observability + the 3.1 µs Shared Memory Bus distill resolved runbooks into verified engrams shared across 200+ regional support agents.",
    metrics: ["-74% monthly prompt tokens", "Zero quarterly regression drift"],
    docLabel: "Observability Guide",
    docHref: "/docs/langsmith/observability",
  },
  {
    sector: "Global B2B SaaS Platform",
    headlineBadge: "8.7x faster evals",
    title: "Accelerated CI evaluation loops 8.7x with pairwise gating",
    architecture:
      "Nexos Evaluation pairs sandboxed Python invariant checks with Hebbwise prequential tournaments gated directly inside GitHub Actions.",
    metrics: ["99.2% tool-schema compliance", "Automated release red-teaming"],
    docLabel: "Evaluation Guide",
    docHref: "/docs/langsmith/evaluation",
  },
  {
    sector: "FinTech & Revenue Accounting",
    headlineBadge: "90% fewer escalations",
    title: "Eliminated 90% of billing escalations via causal pre-flight guards",
    architecture:
      "Neural Mesh ObstaclePredictor and the Tool Gateway enforce Decimal precision, sorted locks, and ASC-606 cutoffs ahead of execution.",
    metrics: ["100% concurrency test pass", "SHA-256 SOX-404 audit receipts"],
    docLabel: "Governance Guide",
    docHref: "/docs/langsmith/govern-overview",
  },
  {
    sector: "Biotech & Scientific R&D",
    headlineBadge: "6x research throughput",
    title: "Multiplied hypothesis throughput 6x inside an air-gapped VPC",
    architecture:
      "Ephemeral harnesses and EWC-protected memory let long-horizon research agents synthesize literature and code without context exhaustion.",
    metrics: ["7B local matches 27B stateless", "100% air-gapped sovereign VPC"],
    docLabel: "Neural Mesh Algorithms",
    docHref: "/docs/neural-mesh-algorithms",
  },
];

export default function CustomersPage() {
  const builderAnnual = PRICING_TIERS.builder.annualMonthlyUsd;

  return (
    <div className="bg-[#f2faff]">
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] pt-[152px] pb-20">
        <div className="max-w-[1260px] mx-auto px-6 space-y-12">
          {/* Header */}
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-[13px] uppercase tracking-[0.2em] text-[#006ddd] font-semibold">
              Customer Stories
            </div>
            <h1 className="font-display text-[42px] sm:text-[58px] font-extralight leading-[1.06] tracking-tight text-[#030710]">
              Teams shipping self-evolving agents at scale
            </h1>
            <p className="text-[18px] text-[#030710]/75 leading-relaxed">
              Verified production results across IT ops, SaaS, finance, and scientific R&amp;D powered by Nexos &amp; Neural Mesh.
            </p>
          </div>

          {/* Sleek Top User Scale Summary Strip */}
          <div className="rounded-2xl bg-[#030710] text-white border border-[#2f4b68]/60 shadow-[0_14px_40px_rgba(3,7,16,0.12)] overflow-hidden">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
              {SCALE_METRICS.map((item) => (
                <div key={item.label} className="px-6 py-5 sm:py-6">
                  <div className="font-display text-[30px] sm:text-[36px] font-light text-[#7fc8ff] leading-none tabular-nums">
                    {item.value}
                  </div>
                  <div className="font-mono text-[12px] uppercase tracking-wider text-[#cce9ff]/75 mt-2">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Concise Story Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {STORIES.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl bg-white border border-[#b2deff] p-7 flex flex-col justify-between shadow-[0_8px_24px_rgba(0,109,221,0.05)]"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[12.5px] uppercase tracking-wider text-[#006ddd] font-semibold">
                      {s.sector}
                    </span>
                    <span className="font-mono text-[12.5px] px-3 py-1 rounded-full bg-[#030710] text-[#a6f4c5] font-semibold">
                      {s.headlineBadge}
                    </span>
                  </div>

                  <h2 className="font-display text-[24px] sm:text-[26px] font-normal leading-snug text-[#030710]">
                    {s.title}
                  </h2>

                  <p className="text-[15px] text-[#030710]/75 leading-relaxed">
                    {s.architecture}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {s.metrics.map((m) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f2faff] border border-[#dcecf9] px-3 py-1 font-mono text-[12.5px] text-[#030710]/90"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#027a48] shrink-0" />
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#dcecf9] flex items-center justify-between gap-3">
                  <Link
                    href={s.docHref}
                    className="font-mono text-[13.5px] font-semibold text-[#006ddd] hover:underline inline-flex items-center gap-1.5"
                  >
                    {s.docLabel} <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/pricing#calculator"
                    className="font-mono text-[13px] text-[#030710]/70 hover:text-[#030710]"
                  >
                    Estimate ROI →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Crisp Dark Bottom Conversion CTA Banner */}
          <div className="rounded-2xl bg-[#030710] text-white p-8 sm:p-10 border border-white/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(3,7,16,0.18)]">
            <div className="max-w-xl space-y-2">
              <div className="font-mono text-[12.5px] uppercase tracking-wider text-[#a6f4c5]">
                Builder ${builderAnnual}/mo · Growth Team $159/seat · Scale $559/mo
              </div>
              <h2 className="font-display text-[28px] sm:text-[34px] font-light leading-tight">
                Ready to cut agent token spend and boost reliability?
              </h2>
              <p className="text-[15.5px] text-[#cce9ff]/75">
                Start with Dynamic Routing, CRDT Swarms, and Observability in minutes — median payback under 2 days.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/pricing" className="btn-primary-dark">
                Start from ${builderAnnual}/mo →
              </Link>
              <Link href="/docs" className="btn-secondary-dark">
                <BookOpen className="w-4 h-4 text-[#7fc8ff]" /> Read Docs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
