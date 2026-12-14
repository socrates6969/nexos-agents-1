"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Minus,
  Sparkles,
  Calculator,
  ArrowUpRight,
  ShieldCheck,
  TrendingUp,
  ChevronDown,
  Zap,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  NEXOS_USER_SCALE,
  PAID_TIER_LIST,
  PRICING_TIERS,
  PaidPlanTier,
} from "@/lib/pricing-catalog";

const TIER_UI: Record<
  PaidPlanTier,
  { tag: string; cta: string; featured: boolean; bullets: string[] }
> = {
  builder: {
    tag: "Solo & Indie",
    cta: "Start Builder",
    featured: false,
    bullets: [
      "Control Plane, Cloud MCP & OTel Tracing",
      "Decentralized CRDT Swarms (3.1 µs IPC)",
      "Dynamic Router (Claude, Gemini & GPT)",
      "Reflex Cache + Python & TS SDK",
    ],
  },
  growth: {
    tag: "Most Popular",
    cta: "Start Growth Team",
    featured: true,
    bullets: [
      "Queen-Worker Hive-Minds & Quadratic Voting",
      "Firecracker MicroVM Sandboxes & Red-Teaming",
      "Unlimited CRDT Swarms & Cloud MCP Tools",
      "Shared Org Neural Mesh · Priority Support",
    ],
  },
  scale: {
    tag: "Best Value · 4+ Seats",
    cta: "Start Scale",
    featured: false,
    bullets: [
      "Custom Domain Trainer (Repos & SOPs)",
      "Agent Registry, RBAC & MCP OAuth Vault",
      "Inline PII Redaction + Hard Spend Caps",
      "99.95% Uptime SLA & Dedicated Slack",
    ],
  },
  enterprise: {
    tag: "Sovereign VPC",
    cta: "Activate Enterprise",
    featured: false,
    bullets: [
      "Self-Hosted Kubernetes Helm & Hybrid BYOC",
      "Air-Gapped Rust Enclave & Zero Data Retention",
      "SAML SSO, SCIM, ABAC & SOX-404 Receipts",
      "Dedicated Solutions Architect · 99.99% SLA",
    ],
  },
};

const FRONTIER_BASELINES: Record<
  string,
  { label: string; shortName: string; traditionalPer1MRunsUsd: number; nexosRoutedPer1MRunsUsd: number }
> = {
  "gpt-6-3-astra": {
    label: "GPT-6.3 Astra ($10.00 / $50.00 per 1M)",
    shortName: "GPT-6.3 Astra",
    traditionalPer1MRunsUsd: 31500,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gpt-6-2-astra": {
    label: "GPT-6.2 Astra ($8.00 / $40.00 per 1M)",
    shortName: "GPT-6.2 Astra",
    traditionalPer1MRunsUsd: 25200,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "claude-opus-5-5": {
    label: "Claude Opus 5.5 ($4.00 / $20.00 per 1M)",
    shortName: "Claude Opus 5.5",
    traditionalPer1MRunsUsd: 12600,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gemini-4-carbon": {
    label: "Gemini 4 Carbon ($4.00 / $20.00 per 1M)",
    shortName: "Gemini 4 Carbon",
    traditionalPer1MRunsUsd: 12600,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gemini-4-neon": {
    label: "Gemini 4 Neon ($3.00 / $15.00 per 1M)",
    shortName: "Gemini 4 Neon",
    traditionalPer1MRunsUsd: 9450,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gpt-5-4": {
    label: "GPT-5.4 ($2.50 / $15.00 per 1M)",
    shortName: "GPT-5.4",
    traditionalPer1MRunsUsd: 8750,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gpt-5-3-codex": {
    label: "GPT-5.3 Codex ($1.75 / $14.00 per 1M)",
    shortName: "GPT-5.3 Codex",
    traditionalPer1MRunsUsd: 7350,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "claude-sonnet-5-5": {
    label: "Claude Sonnet 5.5 ($2.00 / $10.00 per 1M)",
    shortName: "Claude Sonnet 5.5",
    traditionalPer1MRunsUsd: 6300,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gemini-4-hydrogen": {
    label: "Gemini 4 Hydrogen ($1.50 / $7.50 per 1M)",
    shortName: "Gemini 4 Hydrogen",
    traditionalPer1MRunsUsd: 4725,
    nexosRoutedPer1MRunsUsd: 1378,
  },
};

const STATIC_MATRIX_ROWS: {
  feature: string;
  builder: string | boolean;
  growth: string | boolean;
  scale: string | boolean;
  enterprise: string | boolean;
}[] = [
  { feature: "Included OTel Traces / Month", builder: "50,000", growth: "250,000", scale: "1,500,000", enterprise: "10,000,000+" },
  { feature: "Control Plane & Cloud MCP", builder: true, growth: true, scale: true, enterprise: "Dedicated HA" },
  { feature: "Decentralized CRDT Swarms", builder: true, growth: "Unlimited", scale: "Unlimited", enterprise: "Air-Gapped Mesh" },
  { feature: "Hive-Minds & Quadratic Voting", builder: false, growth: true, scale: true, enterprise: "Custom Quorums" },
  { feature: "Dynamic LLM Router & Reflex Cache", builder: true, growth: true, scale: "Custom Weights", enterprise: "Private Endpoints" },
  { feature: "Firecracker Sandboxes & Red-Teaming", builder: false, growth: true, scale: true, enterprise: "Custom Images" },
  { feature: "Custom Domain Trainer (Repos & SOPs)", builder: false, growth: false, scale: true, enterprise: "VPC Federated" },
  { feature: "Governance, SSO & Uptime SLA", builder: "Standard Auth", growth: "Team Roles", scale: "RBAC · 99.95%", enterprise: "SAML/ZDR · 99.99%" },
];

const PRICING_FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: "Why did Nexos cut pricing 2× across every tier?",
    a: (
      <>
        Rust Neural Mesh efficiencies let us drop Builder to $79/mo (annual) and Scale to $559/mo for 10 seats, eliminating corporate-card friction while keeping dedicated production compute. Most teams recover license cost in under 2 days — see the{" "}
        <Link href="/docs/pricing-roi" className="text-[#006ddd] font-medium hover:underline">
          ROI math &amp; pricing guide
        </Link>
        .
      </>
    ),
  },
  {
    q: "How does Dynamic Routing cut LLM bills up to 95.6%?",
    a: (
      <>
        Harness v2 trims prompt tokens (-64.4%), Reflex Cache serves verified repeats at $0, and a sub-2ms router sends routine turns to Gemini 4 Hydrogen or Claude Sonnet 5.5 — escalating to GPT-6.3 Astra, Claude Opus 5.5, or Gemini 4 Carbon only when needed.
      </>
    ),
  },
  {
    q: "How do I connect Claude Code, Cursor, VS Code, or Antigravity?",
    a: (
      <>
        Point your editor or web client at our hosted Remote MCP endpoint with your Bearer key — zero downloads required. Full snippets live in the{" "}
        <Link href="/docs/cloud-mcp" className="text-[#006ddd] font-medium hover:underline">
          Cloud MCP docs
        </Link>
        .
      </>
    ),
  },
  {
    q: "Do we bring our own Claude, Gemini, and GPT API keys?",
    a: "Yes. Connect Anthropic, Google Vertex/AI Studio, OpenAI, or local Ollama with zero token markup, or use our failover gateway with inline PII redaction and hard spend caps.",
  },
  {
    q: "Can we switch tiers or billing cycles anytime?",
    a: "Yes. Upgrade, downgrade, add seats ($143/extra annual or $179/extra monthly on Scale), or switch between Monthly and Annual billing instantaneously inside the Control Plane Billing tab.",
  },
];

function fmtUsd(val: number): string {
  return `$${Math.round(val).toLocaleString("en-US")}`;
}

function fmtTraces(count: number): string {
  if (count >= 1_000_000) {
    const m = count / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  return `${Math.round(count / 1000)}k`;
}

export default function PricingPage() {
  const router = useRouter();
  const { user, upgradePlan } = useAuth();
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");
  const [upgradingId, setUpgradingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [highlightedPlan, setHighlightedPlan] = useState<PaidPlanTier | null>(null);
  const [pendingSeats, setPendingSeats] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // ROI Calculator State
  const [selectedBaseline, setSelectedBaseline] = useState<string>("gpt-6-3-astra");
  const [seats, setSeats] = useState(5);
  const [monthlyRunsM, setMonthlyRunsM] = useState(1.5);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = (params.get("activate") || params.get("plan")) as PaidPlanTier | null;
    const c = params.get("cycle");
    const s = Number(params.get("seats"));
    if (c === "monthly" || c === "annual") setBillingCycle(c);
    if (p && p in PRICING_TIERS) {
      setHighlightedPlan(p);
    }
    if (Number.isInteger(s) && s >= 1 && s <= 200) {
      setPendingSeats(s);
    }
  }, []);

  const isAnnual = billingCycle === "annual";
  const base = FRONTIER_BASELINES[selectedBaseline];
  const traditionalLlmBill = Math.round(base.traditionalPer1MRunsUsd * monthlyRunsM);
  const nexosLlmBill = Math.round(base.nexosRoutedPer1MRunsUsd * monthlyRunsM);

  // Auto-select cheapest real tier for the chosen seat count (4+ seats -> Scale, 31+ -> Enterprise)
  const builderUnit = isAnnual ? PRICING_TIERS.builder.annualMonthlyUsd : PRICING_TIERS.builder.monthlyPriceUsd;
  const growthSeatUnit = isAnnual ? PRICING_TIERS.growth.annualMonthlyUsd : PRICING_TIERS.growth.monthlyPriceUsd;
  const scaleBase = isAnnual ? PRICING_TIERS.scale.annualMonthlyUsd : PRICING_TIERS.scale.monthlyPriceUsd;
  const scaleExtraUnit = isAnnual
    ? (PRICING_TIERS.scale.extraSeatAnnualUsd ?? 143)
    : (PRICING_TIERS.scale.extraSeatMonthlyUsd ?? 179);
  const enterpriseBase = isAnnual
    ? PRICING_TIERS.enterprise.annualMonthlyUsd
    : PRICING_TIERS.enterprise.monthlyPriceUsd;

  let calcTierId: PaidPlanTier;
  let nexosLicense: number;
  let calcTierSummary: string;

  if (seats <= 1) {
    calcTierId = "builder";
    nexosLicense = builderUnit;
    calcTierSummary = `Builder (1 seat)`;
  } else if (seats <= 3) {
    calcTierId = "growth";
    const billedSeats = Math.max(PRICING_TIERS.growth.minSeats, seats);
    nexosLicense = billedSeats * growthSeatUnit;
    calcTierSummary = `Growth Team (${billedSeats} × ${fmtUsd(growthSeatUnit)})`;
  } else {
    const extraScaleSeats = Math.max(0, seats - PRICING_TIERS.scale.includedSeats);
    const scaleTotal = scaleBase + extraScaleSeats * scaleExtraUnit;
    if (scaleTotal < enterpriseBase) {
      calcTierId = "scale";
      nexosLicense = scaleTotal;
      calcTierSummary =
        extraScaleSeats > 0
          ? `Scale (10 incl. + ${extraScaleSeats} × ${fmtUsd(scaleExtraUnit)})`
          : `Scale (10 seats incl. · cheaper than Growth)`;
    } else {
      calcTierId = "enterprise";
      nexosLicense = enterpriseBase;
      calcTierSummary = `Enterprise (50 seats incl.)`;
    }
  }

  const calcTierMeta = PRICING_TIERS[calcTierId];
  const nexosTotal = nexosLlmBill + nexosLicense;
  const grossLlmSavings = traditionalLlmBill - nexosLlmBill;
  const netMonthlySavings = traditionalLlmBill - nexosTotal;
  const isNetPositive = netMonthlySavings > 0;
  const rawPaybackDays = grossLlmSavings > 0 ? (nexosLicense / grossLlmSavings) * 30 : Infinity;
  const paybackLabel =
    rawPaybackDays < 1 ? "< 1 day" : `~${Math.round(rawPaybackDays)} ${Math.round(rawPaybackDays) === 1 ? "day" : "days"}`;
  const roiMultiple = nexosLicense > 0 ? grossLlmSavings / nexosLicense : 0;
  const licenseOffsetPct = nexosLicense > 0 ? Math.max(0, Math.round((grossLlmSavings / nexosLicense) * 100)) : 0;

  // Scale both bars proportionally against max(traditional, nexosTotal)
  const maxBarBill = Math.max(1, traditionalLlmBill, nexosTotal);
  const traditionalBarPct = Math.max(6, Math.round((traditionalLlmBill / maxBarBill) * 100));
  const nexosBarPct = Math.max(6, Math.round((nexosTotal / maxBarBill) * 100));

  const isCalcTierActive = Boolean(user && user.plan === calcTierId && user.billingCycle === billingCycle);

  const calcCtaSeats = calcTierId === "growth" ? Math.max(PRICING_TIERS.growth.minSeats, seats) : seats;

  const matrixRows: {
    feature: string;
    builder: string | boolean;
    growth: string | boolean;
    scale: string | boolean;
    enterprise: string | boolean;
  }[] = [
    {
      feature: "Included Seats",
      builder: "1 seat",
      growth: "Min 3 seats",
      scale: `10 seats (${fmtUsd(scaleExtraUnit)}/extra)`,
      enterprise: "50 seats",
    },
    ...STATIC_MATRIX_ROWS,
  ];

  const handleSelectPlan = async (tierId: PaidPlanTier, requestedSeats?: number) => {
    const tier = PRICING_TIERS[tierId];
    const urlSeats =
      tierId === "growth"
        ? Math.max(tier.minSeats, requestedSeats ?? tier.minSeats)
        : requestedSeats ?? tier.minSeats;

    if (user?.plan === tierId && user?.billingCycle === billingCycle) {
      router.push("/dashboard");
      return;
    }
    if (!user) {
      router.push(`/signup?plan=${tierId}&cycle=${billingCycle}&seats=${urlSeats}`);
      return;
    }

    const checkoutSeats =
      tierId === "growth"
        ? Math.max(tier.minSeats, urlSeats)
        : Math.max(tier.includedSeats, urlSeats);

    setUpgradingId(tierId);
    setStatusMsg(null);
    try {
      const res = await upgradePlan(tierId, billingCycle, checkoutSeats);
      if (res.ok) {
        setStatusMsg({
          type: "ok",
          text: `Activated ${tier.name} (${billingCycle}, ${checkoutSeats} seat${checkoutSeats === 1 ? "" : "s"}) — opening Control Plane...`,
        });
        router.push("/dashboard");
      } else {
        setStatusMsg({ type: "err", text: res.error || "Unable to update plan." });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error while updating plan. Please try again." });
    } finally {
      setUpgradingId(null);
    }
  };

  const renderCycleToggle = (dark = false) => (
    <div
      className={`inline-flex items-center rounded-xl p-1.5 border ${
        dark
          ? "bg-[#070b14] border-[#2f4b68]"
          : "bg-white border-[#cbd9e6] shadow-sm"
      }`}
    >
      <button
        type="button"
        onClick={() => setBillingCycle("annual")}
        className={`px-3.5 sm:px-4 py-2 rounded-lg font-mono text-[12.5px] sm:text-[13px] whitespace-nowrap transition-all flex items-center gap-2 ${
          isAnnual
            ? dark
              ? "bg-[#7fc8ff] text-[#030710] font-semibold"
              : "bg-[#030710] text-white font-semibold shadow-sm"
            : dark
            ? "text-[#cce9ff]/70 hover:text-white"
            : "text-[#030710]/70 hover:text-[#030710]"
        }`}
      >
        <span>Annual</span>
        <span className="px-1.5 py-0.5 rounded bg-[#027a48] text-white text-[10.5px] font-semibold">
          -20%
        </span>
      </button>
      <button
        type="button"
        onClick={() => setBillingCycle("monthly")}
        className={`px-3.5 sm:px-4 py-2 rounded-lg font-mono text-[12.5px] sm:text-[13px] whitespace-nowrap transition-all ${
          !isAnnual
            ? dark
              ? "bg-[#7fc8ff] text-[#030710] font-semibold"
              : "bg-[#030710] text-white font-semibold shadow-sm"
            : dark
            ? "text-[#cce9ff]/70 hover:text-white"
            : "text-[#030710]/70 hover:text-[#030710]"
        }`}
      >
        Monthly
      </button>
    </div>
  );

  return (
    <div className="bg-[#f2faff]">
      {/* ====================================================================
          SECTION 1: LIGHT PRICING HERO + 4-COLUMN COMMERCIAL TIERS
         ==================================================================== */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] pt-[144px] sm:pt-[156px] pb-20">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#b2deff] shadow-sm font-mono text-[12.5px] text-[#006ddd] font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> 2× Lower Pricing · Plans from $79/mo
            </div>
            <h1 className="mt-5 font-display text-[38px] sm:text-[54px] font-light tracking-[-0.025em] leading-[1.06] text-[#030710]">
              Built to pay for itself in under 2 days
            </h1>
            <p className="mt-3.5 text-[17px] text-[#030710]/72 leading-relaxed">
              Dedicated Rust Neural Mesh, Cloud MCP, and Dynamic LLM Routing cutting frontier API spend up to 95.6%.
            </p>

            {/* User-scale social proof + Docs link */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-mono text-[12.5px] text-[#030710]/70">
              <span>
                <strong className="text-[#030710]">{NEXOS_USER_SCALE.activeBuilders}</strong> active builders
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[#030710]">{NEXOS_USER_SCALE.productionTeams}</strong> teams
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[#027a48]">{NEXOS_USER_SCALE.medianPayback}</strong> typical ROI payback
              </span>
              <Link
                href="/docs/pricing-roi"
                className="inline-flex items-center gap-1 text-[#006ddd] font-semibold hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" /> Read full ROI math &amp; pricing guide in Docs →
              </Link>
            </div>

            <div className="mt-7">{renderCycleToggle(false)}</div>
          </div>

          {/* Pending Plan Activation Banner */}
          {highlightedPlan &&
            user &&
            (user.plan !== highlightedPlan || user.billingCycle !== billingCycle) && (
              <div className="mt-8 max-w-3xl mx-auto rounded-2xl bg-[#030710] text-white border-2 border-[#006ddd] p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-[#7fc8ff] shrink-0" />
                  <div>
                    <div className="font-display text-[17px] font-semibold">
                      Activate{" "}
                      <span className="text-[#7fc8ff]">{PRICING_TIERS[highlightedPlan].name}</span>{" "}
                      ({billingCycle}
                      {pendingSeats ? ` · ${pendingSeats} seat${pendingSeats === 1 ? "" : "s"}` : ""})
                    </div>
                    <div className="font-mono text-[12px] text-[#cce9ff]/75">
                      {user.email} · Instant Control Plane provisioning
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={upgradingId === highlightedPlan}
                  onClick={() =>
                    handleSelectPlan(
                      highlightedPlan,
                      pendingSeats ?? PRICING_TIERS[highlightedPlan].minSeats
                    )
                  }
                  className="btn-primary-dark !py-2.5"
                >
                  {upgradingId === highlightedPlan
                    ? "Activating..."
                    : `Activate ${PRICING_TIERS[highlightedPlan].name}`}
                </button>
              </div>
            )}

          {statusMsg && (
            <div
              className={`mt-6 max-w-2xl mx-auto rounded-xl border px-5 py-3 text-center font-mono text-[13.5px] ${
                statusMsg.type === "ok"
                  ? "bg-[#030710] text-[#a6f4c5] border-[#027a48]"
                  : "bg-[#fef3f2] text-[#b42318] border-[#fecdca]"
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* 4-COLUMN COMMERCIAL TIERS */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
            {PAID_TIER_LIST.map((tier) => {
              const ui = TIER_UI[tier.id];
              const displayPrice = isAnnual ? tier.annualMonthlyUsd : tier.monthlyPriceUsd;
              const unit = tier.perSeat ? "/seat/mo" : "/mo";
              const isCurrent = Boolean(user && user.plan === tier.id && user.billingCycle === billingCycle);
              const isSameTierOtherCycle = Boolean(
                user && user.plan === tier.id && user.billingCycle !== billingCycle
              );
              const isHighlighted = highlightedPlan === tier.id;
              const darkCard = ui.featured;

              const scaleExtra = isAnnual ? tier.extraSeatAnnualUsd : tier.extraSeatMonthlyUsd;
              const seatMeta =
                tier.id === "builder"
                  ? "1 seat"
                  : tier.id === "growth"
                  ? `Min ${tier.minSeats} seats`
                  : tier.id === "scale"
                  ? `${tier.includedSeats} seats (${fmtUsd(scaleExtra ?? 143)}/extra)`
                  : `${tier.includedSeats} seats`;

              const billingNote = isAnnual ? "Billed annually" : "Billed monthly";

              return (
                <div
                  key={tier.id}
                  className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 ${
                    darkCard
                      ? "bg-[#030710] text-white border-2 border-[#006ddd] shadow-[0_24px_60px_rgba(0,109,221,0.22)]"
                      : isHighlighted
                      ? "bg-white text-[#030710] border-2 border-[#006ddd] shadow-[0_18px_42px_rgba(0,109,221,0.14)]"
                      : "bg-white text-[#030710] border border-[#d0dde8] shadow-[0_6px_22px_rgba(3,7,16,0.04)] hover:border-[#7fc8ff]"
                  }`}
                >
                  <div>
                    <div className="h-7 flex items-center justify-between gap-2 mb-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          darkCard
                            ? "bg-[#006ddd] text-white"
                            : "bg-[#e5f4ff] text-[#006ddd] border border-[#b2deff]"
                        }`}
                      >
                        {darkCard && <Sparkles className="w-3 h-3" />}
                        {ui.tag}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#027a48] text-white">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>

                    <h2
                      className={`font-display text-[25px] font-semibold tracking-tight leading-tight ${
                        darkCard ? "text-white" : "text-[#030710]"
                      }`}
                    >
                      {tier.name}
                    </h2>

                    <p
                      className={`mt-1.5 text-[14px] leading-snug min-h-[40px] ${
                        darkCard ? "text-[#cce9ff]/75" : "text-[#030710]/68"
                      }`}
                    >
                      {tier.tagline}
                    </p>

                    {/* Price Lockup */}
                    <div className="mt-5 pt-4 border-t border-current/10">
                      <div className="flex items-baseline gap-1.5 whitespace-nowrap tabular-nums">
                        <span
                          className={`font-display text-[38px] font-semibold tracking-tight leading-none ${
                            darkCard ? "text-white" : "text-[#030710]"
                          }`}
                        >
                          {fmtUsd(displayPrice)}
                        </span>
                        <span
                          className={`font-mono text-[13px] ${
                            darkCard ? "text-[#7fc8ff]" : "text-[#030710]/65"
                          }`}
                        >
                          {unit}
                        </span>
                        {isAnnual && (
                          <span
                            className={`font-mono text-[13px] line-through ml-auto ${
                              darkCard ? "text-[#cce9ff]/40" : "text-[#030710]/40"
                            }`}
                          >
                            {fmtUsd(tier.monthlyPriceUsd)}
                          </span>
                        )}
                      </div>
                      <div
                        className={`mt-2 font-mono text-[11.5px] leading-snug min-h-[34px] ${
                          darkCard ? "text-[#99d3ff]" : "text-[#006ddd]"
                        }`}
                      >
                        <div>{billingNote}</div>
                        <div className={darkCard ? "text-[#cce9ff]/70" : "text-[#030710]/60"}>
                          {seatMeta} · {fmtTraces(tier.monthlyTracesIncluded)} traces/mo
                        </div>
                      </div>
                    </div>

                    {/* Primary CTA — passes tier.minSeats (e.g. 3 for Growth Team) */}
                    <button
                      type="button"
                      disabled={upgradingId === tier.id}
                      onClick={() => handleSelectPlan(tier.id, tier.minSeats)}
                      className={`mt-5 w-full py-2.5 px-4 rounded-lg font-mono text-[13px] font-semibold transition-all flex items-center justify-center gap-2 ${
                        isCurrent
                          ? "bg-[#027a48] hover:bg-[#05603a] text-white shadow-sm"
                          : darkCard
                          ? "bg-[#7fc8ff] hover:bg-white text-[#030710] shadow-[0_0_24px_rgba(127,200,255,0.3)]"
                          : "bg-[#030710] hover:bg-[#161f34] text-[#e5f4ff]"
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <span>Open Active Dashboard</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </>
                      ) : upgradingId === tier.id ? (
                        <span>Updating...</span>
                      ) : isSameTierOtherCycle ? (
                        <>
                          <span>{isAnnual ? "Switch to Annual (-20%)" : "Switch to Monthly"}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <span>{ui.cta}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <ul className="mt-5 space-y-2.5">
                      {ui.bullets.map((b) => (
                        <li
                          key={b}
                          className={`flex items-start gap-2 text-[14px] leading-snug ${
                            darkCard ? "text-[#e5f4ff]/90" : "text-[#030710]/82"
                          }`}
                        >
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              darkCard ? "text-[#7fc8ff]" : "text-[#006ddd]"
                            }`}
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Compact Value Strip */}
          <div className="mt-8 rounded-2xl bg-white border border-[#b2deff] px-6 py-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 font-mono text-[12px] text-[#006ddd] font-semibold uppercase tracking-wider">
                <TrendingUp className="w-3.5 h-3.5" /> Zero Markup on Provider Tokens
              </div>
              <p className="text-[15px] text-[#030710]/78">
                Bring your own Claude, Gemini, GPT, or local Ollama keys. Prompt compression (-64.4%) + Reflex Cache pay back license cost in days.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/docs/pricing-roi" className="btn-secondary-light !py-2.5">
                ROI Docs
              </Link>
              <Link href={user ? "/dashboard" : "/login"} className="btn-primary-light !py-2.5">
                {user ? "Open Control Plane" : "Sign In"} <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2: INTERACTIVE FRONTIER ROI & PAYBACK CALCULATOR (#030710)
         ==================================================================== */}
      <section
        id="calculator"
        className="scroll-mt-32 bg-[#030710] text-[#e5f4ff] py-20 border-y border-[#2f4b68]/50"
      >
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[12.5px] uppercase tracking-widest text-[#7fc8ff]">
                <Calculator className="w-4 h-4" /> ROI &amp; Payback Calculator
              </div>
              <h2 className="mt-1.5 font-display text-[32px] sm:text-[42px] font-light text-white leading-tight">
                Estimate net savings after license cost
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {renderCycleToggle(true)}
              <div
                className={`inline-flex items-center gap-2 font-mono text-[13px] px-4 py-2.5 rounded-xl bg-[#0d1322] border whitespace-nowrap ${
                  isNetPositive
                    ? "border-[#7fc8ff]/50 text-[#a6f4c5]"
                    : "border-[#fec84b]/60 text-[#fec84b]"
                }`}
              >
                <Zap className="w-4 h-4 shrink-0" />
                {isNetPositive ? (
                  <span>
                    Payback: <strong>{paybackLabel}</strong> · <strong>{roiMultiple.toFixed(1)}× ROI</strong>
                  </span>
                ) : (
                  <span>
                    Below break-even · <strong>{licenseOffsetPct}%</strong> of license offset
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {/* Left Sliders */}
            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="calc-baseline"
                    className="block font-mono text-[12.5px] text-[#7fc8ff] mb-2"
                  >
                    Unrouted Baseline Model
                  </label>
                  <select
                    id="calc-baseline"
                    value={selectedBaseline}
                    onChange={(e) => setSelectedBaseline(e.target.value)}
                    className="w-full rounded-xl bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-white font-mono text-[13.5px] focus:outline-none focus:border-[#7fc8ff]"
                  >
                    {Object.entries(FRONTIER_BASELINES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex flex-wrap justify-between gap-2 font-mono text-[13.5px] mb-2 tabular-nums">
                    <label htmlFor="calc-seats" className="text-[#cce9ff]">
                      Team Seats ({seats})
                    </label>
                    <span className="text-[#7fc8ff] font-semibold">
                      {calcTierSummary} · {fmtUsd(nexosLicense)}/mo
                    </span>
                  </div>
                  <input
                    id="calc-seats"
                    type="range"
                    min={1}
                    max={50}
                    value={seats}
                    onChange={(e) => setSeats(Number(e.target.value))}
                    className="w-full accent-[#006ddd]"
                  />
                  <div className="mt-1.5 flex justify-between font-mono text-[11.5px] text-[#cce9ff]/55">
                    <span>Auto-picks cheapest tier ({isAnnual ? "annual" : "monthly"})</span>
                    <span>1–50 seats</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-[13.5px] mb-2 tabular-nums">
                    <label htmlFor="calc-runs" className="text-[#cce9ff]">
                      Monthly Agent Runs
                    </label>
                    <span className="text-[#7fc8ff] font-semibold">{monthlyRunsM.toFixed(1)}M runs/mo</span>
                  </div>
                  <input
                    id="calc-runs"
                    type="range"
                    min={0.1}
                    max={10}
                    step={0.1}
                    value={monthlyRunsM}
                    onChange={(e) => setMonthlyRunsM(Number(e.target.value))}
                    className="w-full accent-[#006ddd]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#2f4b68]/60 font-mono text-[12.5px] text-[#cce9ff]/75 flex flex-wrap gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#7fc8ff]" /> -64.4% prompt tokens
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#7fc8ff]" /> ~34% $0 Reflex Cache
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#7fc8ff]" /> Auto frontier routing
                </span>
              </div>
            </div>

            {/* Right Visual Cost Comparison Output */}
            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#7fc8ff]/50 p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                {/* Bar 1: Traditional (scaled relative to maxBarBill) */}
                <div className="p-4 rounded-xl bg-[#090f1d] border border-[#2f4b68] space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-[12.5px] text-[#d5c3f7]">
                        Unrouted {base.shortName}
                      </div>
                      <div className="text-[13px] text-[#cce9ff]/65">Single-tier API spend</div>
                    </div>
                    <div className="font-display text-[28px] font-light text-white tabular-nums whitespace-nowrap">
                      {fmtUsd(traditionalLlmBill)}
                      <span className="text-[13px] opacity-60">/mo</span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#161f34] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#7e65ae] transition-all duration-300"
                      style={{ width: `${traditionalBarPct}%` }}
                    />
                  </div>
                </div>

                {/* Bar 2: Nexos All-In (scaled relative to maxBarBill) */}
                <div
                  className={`p-4 rounded-xl bg-[#161f34] border-2 space-y-2.5 ${
                    isNetPositive ? "border-[#7fc8ff]" : "border-[#fec84b]/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div
                        className={`font-mono text-[12.5px] font-semibold ${
                          isNetPositive ? "text-[#7fc8ff]" : "text-[#fec84b]"
                        }`}
                      >
                        Nexos {calcTierMeta.name} ({fmtUsd(nexosLicense)}) + Routed LLM ({fmtUsd(nexosLlmBill)})
                      </div>
                      <div className="text-[13px] text-[#e5f4ff]/80">
                        All-in license ({isAnnual ? "billed annually" : "monthly"}) + routed API spend
                      </div>
                    </div>
                    <div
                      className={`font-display text-[28px] sm:text-[32px] font-semibold tabular-nums whitespace-nowrap ${
                        isNetPositive ? "text-[#7fc8ff]" : "text-[#fec84b]"
                      }`}
                    >
                      {fmtUsd(nexosTotal)}
                      <span className="text-[13px] font-normal opacity-75">/mo</span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#070b14] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isNetPositive
                          ? "bg-gradient-to-r from-[#006ddd] to-[#7fc8ff]"
                          : "bg-gradient-to-r from-[#b54708] to-[#fec84b]"
                      }`}
                      style={{ width: `${nexosBarPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-[#2f4b68] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div
                    className={`font-mono text-[11.5px] uppercase tracking-wider ${
                      isNetPositive ? "text-[#a6f4c5]" : "text-[#fec84b]"
                    }`}
                  >
                    {isNetPositive ? "Net Monthly Savings After License" : "Net Monthly Impact After License"}
                  </div>
                  <div
                    className={`font-display text-[32px] sm:text-[36px] font-semibold tabular-nums leading-tight ${
                      isNetPositive ? "text-[#a6f4c5]" : "text-[#fda29b]"
                    }`}
                  >
                    {netMonthlySavings >= 0
                      ? `+${fmtUsd(netMonthlySavings)}/mo`
                      : `-${fmtUsd(Math.abs(netMonthlySavings))}/mo`}
                  </div>
                  <div className="font-mono text-[12.5px] text-[#cce9ff]/70 tabular-nums">
                    {isNetPositive
                      ? `${fmtUsd(netMonthlySavings * 12)}/yr net savings returned`
                      : "Higher run volume or fewer seats reaches positive ROI"}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={upgradingId === calcTierId}
                  onClick={() => handleSelectPlan(calcTierId, calcCtaSeats)}
                  className="btn-primary-dark"
                >
                  <Sparkles className="w-4 h-4" />
                  {isCalcTierActive
                    ? "Open Dashboard"
                    : upgradingId === calcTierId
                    ? "Updating..."
                    : `Start ${calcTierMeta.name} (${calcCtaSeats} ${calcCtaSeats === 1 ? "seat" : "seats"})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3: ENTITLEMENT MATRIX & CONCISE FAQ (#f2faff)
         ==================================================================== */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6 space-y-14">
          {/* Entitlement Matrix */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <div className="font-mono text-[12.5px] uppercase tracking-widest text-[#006ddd] font-semibold">
                  Plan Comparison
                </div>
                <h2 className="mt-1 font-display text-[30px] sm:text-[38px] font-light text-[#030710]">
                  Compare commercial entitlements
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-[12.5px] text-[#006ddd] font-semibold bg-white border border-[#b2deff] px-3.5 py-2 rounded-lg">
                <ShieldCheck className="w-4 h-4" /> {isAnnual ? "Annual pricing (-20%)" : "Monthly pricing"}
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl bg-white border border-[#d0dde8] shadow-sm">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="bg-[#f8fbff] border-b border-[#dae1e6] font-mono text-[12.5px] text-[#030710]">
                    <th className="p-4">Capability</th>
                    {PAID_TIER_LIST.map((t) => {
                      const p = isAnnual ? t.annualMonthlyUsd : t.monthlyPriceUsd;
                      return (
                        <th
                          key={t.id}
                          className={`p-4 ${
                            t.id === "growth" ? "bg-[#e5f4ff]/70 text-[#006ddd] font-semibold" : ""
                          }`}
                        >
                          {t.name} ({fmtUsd(p)}
                          {t.perSeat ? "/seat" : "/mo"})
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6eef5] text-[14px]">
                  {matrixRows.map((row) => (
                    <tr key={row.feature} className="hover:bg-[#f2faff]/50 transition-colors">
                      <td className="p-4 font-medium text-[#030710]">{row.feature}</td>
                      {(["builder", "growth", "scale", "enterprise"] as const).map((col) => {
                        const val = row[col];
                        const isGrowth = col === "growth";
                        return (
                          <td
                            key={col}
                            className={`p-4 ${
                              isGrowth ? "bg-[#f2faff]/70 font-semibold text-[#006ddd]" : "text-[#030710]/80"
                            }`}
                          >
                            {val === true ? (
                              <span className="inline-flex items-center gap-1.5 text-[#027a48] font-medium">
                                <Check className="w-4 h-4" /> Included
                              </span>
                            ) : val === false ? (
                              <span className="inline-flex items-center text-[#94a3b8]" aria-label="Not included">
                                <Minus className="w-4 h-4" />
                              </span>
                            ) : (
                              <span>{val}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Concise FAQs */}
          <div className="max-w-3xl space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[28px] sm:text-[36px] font-light text-[#030710]">
                Frequently asked questions
              </h2>
              <Link
                href="/docs/pricing-roi"
                className="font-mono text-[13px] text-[#006ddd] font-semibold hover:underline"
              >
                Pricing &amp; ROI Docs →
              </Link>
            </div>
            <div className="space-y-2.5 pt-1">
              {PRICING_FAQS.map((f, idx) => (
                <div key={f.q} className="rounded-xl bg-white border border-[#cbd9e6] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-display text-[17px] font-medium text-[#030710]"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#006ddd] shrink-0 transition-transform duration-200 ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-4 pt-1 text-[14.5px] text-[#030710]/75 leading-relaxed border-t border-[#f2faff]">
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
