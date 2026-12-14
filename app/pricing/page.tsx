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
  Lock,
  ShieldCheck,
  TrendingUp,
  ChevronDown,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { PlanTier, useAuth } from "@/components/AuthProvider";

interface TierCard {
  id: Exclude<PlanTier, "free_locked">;
  name: string;
  tag: string;
  subtitle: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  unit: string;
  subnote: string;
  cta: string;
  featured: boolean;
  bullets: string[];
}

const PAID_TIERS: TierCard[] = [
  {
    id: "builder",
    name: "Builder",
    tag: "Solo & Indie",
    subtitle: "For solo AI engineers & indie startups shipping production agents.",
    monthlyPrice: 237,
    annualMonthlyPrice: 189,
    unit: "/mo",
    subnote: "1 seat · 50k base traces/mo · Cloud MCP + Agent Server",
    cta: "Start Builder",
    featured: false,
    bullets: [
      "Full Nexos Control Plane, Cloud MCP & Tracing",
      "Decentralized CRDT Swarms + 3.1 µs IPC",
      "Dynamic Routing across Claude, Gemini & GPT",
      "Neural Mesh Reflex Cache + Python & TS SDK",
    ],
  },
  {
    id: "growth",
    name: "Growth Team",
    tag: "Most Popular · 10x ROI",
    subtitle: "For engineering teams scaling Swarms, Hive-Minds & Sandboxes.",
    monthlyPrice: 447,
    annualMonthlyPrice: 357,
    unit: "/seat/mo",
    subnote: "Min 3 seats · 250k base traces/mo · ~4-day payback",
    cta: "Unlock Growth Team",
    featured: true,
    bullets: [
      "Queen-Worker Hive-Minds + Quadratic Voting",
      "Firecracker MicroVM Sandboxes & Red-Teaming",
      "Unlimited CRDT Swarms & Cloud MCP Tools",
      "Shared Org Neural Mesh · Priority Support",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tag: "High-Volume Org",
    subtitle: "For scaling companies training domain agents on private repos.",
    monthlyPrice: 1497,
    annualMonthlyPrice: 1197,
    unit: "/mo",
    subnote: "10 seats included ($387/extra) · 1.5M traces/mo",
    cta: "Unlock Scale",
    featured: false,
    bullets: [
      "Custom Domain Agent Trainer (Repos & SOPs)",
      "Agent Registry, RBAC & MCP Tool Vault",
      "Inline PII Redaction + Hard Spend Caps",
      "99.95% Uptime SLA & Dedicated Slack Channel",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tag: "Sovereign VPC",
    subtitle: "For regulated organizations requiring BYOC VPC & air-gapped ZDR.",
    monthlyPrice: 8850,
    annualMonthlyPrice: 7080,
    unit: "/mo",
    subnote: "50 seats included · 10M traces/mo · Custom commit",
    cta: "Activate Enterprise",
    featured: false,
    bullets: [
      "Self-Hosted Kubernetes Helm & Hybrid BYOC",
      "Air-Gapped Rust Enclave & Zero Data Retention",
      "SAML SSO, SCIM, ABAC & SOX-404 Receipts",
      "Dedicated Solutions Architect & 99.99% SLA",
    ],
  },
];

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

const MATRIX_ROWS: {
  feature: string;
  builder: string | boolean;
  growth: string | boolean;
  scale: string | boolean;
  enterprise: string | boolean;
}[] = [
  { feature: "Control Plane Dashboard & Agent Studio", builder: true, growth: true, scale: true, enterprise: "Dedicated HA" },
  { feature: "Included Base OTel Traces / Month", builder: "50,000", growth: "250,000", scale: "1,500,000", enterprise: "10,000,000+" },
  { feature: "Decentralized CRDT Swarms (Work-Stealing)", builder: true, growth: "Unlimited", scale: "Unlimited", enterprise: "Air-Gapped Mesh" },
  { feature: "Queen-Worker Hive-Minds + Quadratic Voting", builder: false, growth: true, scale: true, enterprise: "Custom Quorums" },
  { feature: "Dynamic LLM Router (Claude, Gemini & GPT)", builder: true, growth: true, scale: "Custom Weights", enterprise: "Private Endpoints" },
  { feature: "Firecracker MicroVM Sandboxes & Red-Teaming", builder: false, growth: true, scale: true, enterprise: "Custom Images" },
  { feature: "Custom Domain Agent Trainer (Repos & SOPs)", builder: false, growth: false, scale: true, enterprise: "VPC Federated" },
  { feature: "Governance, SSO/SCIM, ZDR & Uptime SLA", builder: "Standard Auth", growth: "Team Roles", scale: "RBAC · 99.95%", enterprise: "SAML/ZDR · 99.99%" },
];

const PRICING_FAQS = [
  {
    q: "Why does Nexos require a commercial plan instead of a free compute tier?",
    a: "Rather than subsidizing unmonetized hobbyist clusters with inflated overage fees, 100% of our Rust Neural Mesh infrastructure, Cloud MCP gateways, Firecracker MicroVM pools, and Reflex Cache nodes are dedicated to paying production teams. Teams running GPT-6.3 Astra, Claude Opus 5.5, or Gemini 4 Carbon typically recover their entire Nexos subscription inside the first 2–7 days from token savings alone.",
  },
  {
    q: "How does Dynamic LLM Routing save up to 95.6% without losing accuracy?",
    a: "Nexos combines Ephemeral Harness v2 prompt compression (-64.4% prompt tokens), zero-token Reflex Cache hits for verified repeats, and a sub-2ms complexity router that dispatches routine triage to Gemini 4 Hydrogen ($1.50/$7.50) and coding to Claude Sonnet 5.5 ($2/$10) or GPT-5.3 Codex ($1.75/$14), escalating automatically to GPT-6.3 Astra ($10/$50), Claude Opus 5.5 ($4/$20), or Gemini 4 Carbon ($4/$20) only when epistemic complexity demands flagship depth.",
  },
  {
    q: "How do I connect Nexos to Claude Code, VS Code, Codex, Antigravity, or online Claude/ChatGPT?",
    a: "For cloud web apps (Claude.ai, ChatGPT/Codex online) and modern editors, just add our hosted Remote MCP URL (/api/mcp) with your Nexos API key — zero downloads required. For local CLI workflows and local Ollama/vLLM models, install pip install nexos-sdk or npm i -g @nexos/sdk to run the local stdio bridge synced with your online Neural Mesh agents.",
  },
  {
    q: "Do we bring our own Claude, Gemini, and GPT API keys?",
    a: "Yes — Nexos connects cleanly to your existing Anthropic, Google Vertex/AI Studio, OpenAI, and local Ollama endpoints with zero markup on provider tokens, or routes through our managed multi-provider failover gateway with inline PII redaction and hard spend caps.",
  },
  {
    q: "Can we switch plans or add seats at any time?",
    a: "Yes. You can upgrade instantaneously inside the Control Plane Billing tab with immediate entitlement provisioning for Hive-Minds, Sandboxes, Custom Domain Training, or Enterprise Sovereign VPC.",
  },
];

function fmtUsd(val: number): string {
  return `$${Math.round(val).toLocaleString("en-US")}`;
}

export default function PricingPage() {
  const router = useRouter();
  const { user, upgradePlan } = useAuth();
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");
  const [upgradingId, setUpgradingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [highlightedPlan, setHighlightedPlan] = useState<Exclude<PlanTier, "free_locked"> | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // ROI Calculator State
  const [selectedBaseline, setSelectedBaseline] = useState<string>("gpt-6-3-astra");
  const [seats, setSeats] = useState(5);
  const [monthlyRunsM, setMonthlyRunsM] = useState(1.5);

  // Respect ?activate= or ?plan= and ?cycle= query parameters cleanly without static prerender bailout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = (params.get("activate") || params.get("plan")) as Exclude<PlanTier, "free_locked"> | null;
    const c = params.get("cycle");
    if (c === "monthly" || c === "annual") setBillingCycle(c);
    if (p && ["builder", "growth", "scale", "enterprise"].includes(p)) {
      setHighlightedPlan(p);
    }
  }, []);

  const base = FRONTIER_BASELINES[selectedBaseline];
  const traditionalLlmBill = Math.round(base.traditionalPer1MRunsUsd * monthlyRunsM);
  const nexosLlmBill = Math.round(base.nexosRoutedPer1MRunsUsd * monthlyRunsM);
  const seatUnit = billingCycle === "annual" ? 357 : 447;
  const nexosLicense = seats * seatUnit;
  const nexosTotal = nexosLlmBill + nexosLicense;
  const grossLlmSavings = Math.max(0, traditionalLlmBill - nexosLlmBill);
  const netMonthlySavings = Math.max(0, traditionalLlmBill - nexosTotal);
  const paybackDays = grossLlmSavings > 0 ? Math.max(1, Math.round((nexosLicense / grossLlmSavings) * 30)) : 30;
  const netRoiX = nexosLicense > 0 ? (grossLlmSavings / nexosLicense).toFixed(1) : "0";
  const nexosBarPct = traditionalLlmBill > 0 ? Math.max(8, Math.min(100, Math.round((nexosTotal / traditionalLlmBill) * 100))) : 20;

  const handleSelectPlan = async (tierId: Exclude<PlanTier, "free_locked">) => {
    if (user?.plan === tierId) {
      router.push("/dashboard");
      return;
    }
    if (!user) {
      router.push(`/signup?plan=${tierId}&cycle=${billingCycle}`);
      return;
    }
    setUpgradingId(tierId);
    setStatusMsg(null);
    const res = await upgradePlan(tierId, billingCycle, tierId === "growth" ? Math.max(3, seats) : undefined);
    setUpgradingId(null);
    if (res.ok) {
      setStatusMsg({
        type: "ok",
        text: `Activated ${tierId.toUpperCase()} (${billingCycle}) — opening Control Plane...`,
      });
      router.push("/dashboard");
    } else {
      setStatusMsg({ type: "err", text: res.error || "Unable to update plan." });
    }
  };

  return (
    <div className="bg-[#f2faff]">
      {/* ====================================================================
          SECTION 1: LIGHT PRICING HERO + ALIGNED 4-COLUMN COMMERCIAL TIERS
         ==================================================================== */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] pt-[148px] sm:pt-[164px] pb-24">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#b2deff] shadow-sm font-mono text-[12.5px] text-[#006ddd] font-semibold">
              <Lock className="w-3.5 h-3.5" /> Dedicated Commercial Infrastructure · Pays Back in Under 14 Days
            </div>
            <h1 className="mt-5 font-display text-[40px] sm:text-[58px] font-light tracking-[-0.025em] leading-[1.06] text-[#030710]">
              Pricing engineered for immediate positive ROI
            </h1>
            <p className="mt-4 text-[17.5px] sm:text-[18.5px] text-[#030710]/72 leading-relaxed">
              Every plan unlocks dedicated Rust Neural Mesh compute, Cloud MCP, Dynamic LLM Routing across Claude, Gemini &amp; GPT models, and the Nexos Control Plane — cutting external API bills up to 95.6%.
            </p>

            {/* Annual vs Monthly Toggle */}
            <div className="mt-8 inline-flex items-center rounded-xl bg-white border border-[#cbd9e6] p-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`px-3.5 sm:px-5 py-2.5 rounded-lg font-mono text-[12.5px] sm:text-[13.5px] whitespace-nowrap transition-all flex items-center gap-2 ${
                  billingCycle === "annual"
                    ? "bg-[#030710] text-white font-semibold shadow-sm"
                    : "text-[#030710]/70 hover:text-[#030710]"
                }`}
              >
                <span>Annual</span>
                <span className="px-2 py-0.5 rounded bg-[#027a48] text-white text-[11px] font-semibold">
                  -20%
                </span>
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-3.5 sm:px-5 py-2.5 rounded-lg font-mono text-[12.5px] sm:text-[13.5px] whitespace-nowrap transition-all ${
                  billingCycle === "monthly"
                    ? "bg-[#030710] text-white font-semibold shadow-sm"
                    : "text-[#030710]/70 hover:text-[#030710]"
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Pending Plan Activation Banner (when returning from /signup?plan=...) */}
          {highlightedPlan && user && user.plan !== highlightedPlan && (
            <div className="mt-8 max-w-3xl mx-auto rounded-2xl bg-[#030710] text-white border-2 border-[#006ddd] p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-[#7fc8ff] shrink-0" />
                <div>
                  <div className="font-display text-[17px] font-semibold">
                    Workspace ready — activate your selected{" "}
                    <span className="text-[#7fc8ff] uppercase">{highlightedPlan}</span> plan
                  </div>
                  <div className="font-mono text-[12.5px] text-[#cce9ff]/75">
                    Signed in as {user.email} · Instant Control Plane provisioning
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={upgradingId === highlightedPlan}
                onClick={() => handleSelectPlan(highlightedPlan)}
                className="btn-primary-dark !py-2.5"
              >
                {upgradingId === highlightedPlan ? "Activating..." : `Activate ${highlightedPlan.toUpperCase()} Now`}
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

          {/* 4-COLUMN PRECISION-ALIGNED COMMERCIAL TIERS */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
            {PAID_TIERS.map((tier) => {
              const displayPrice = billingCycle === "annual" ? tier.annualMonthlyPrice : tier.monthlyPrice;
              const isCurrent = user?.plan === tier.id;
              const isHighlighted = highlightedPlan === tier.id;
              const darkCard = tier.featured;

              return (
                <div
                  key={tier.id}
                  className={`relative rounded-2xl p-7 flex flex-col justify-between transition-all duration-200 ${
                    darkCard
                      ? "bg-[#030710] text-white border-2 border-[#006ddd] shadow-[0_24px_60px_rgba(0,109,221,0.22)]"
                      : isHighlighted
                      ? "bg-white text-[#030710] border-2 border-[#006ddd] shadow-[0_18px_42px_rgba(0,109,221,0.14)]"
                      : "bg-white text-[#030710] border border-[#d0dde8] shadow-[0_6px_22px_rgba(3,7,16,0.04)] hover:border-[#7fc8ff]"
                  }`}
                >
                  <div>
                    {/* Uniform Height Top Badge Row — Keeps ALL 4 cards perfectly aligned horizontally! */}
                    <div className="h-7 flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[11.5px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          darkCard
                            ? "bg-[#006ddd] text-white"
                            : "bg-[#e5f4ff] text-[#006ddd] border border-[#b2deff]"
                        }`}
                      >
                        {darkCard && <Sparkles className="w-3 h-3" />}
                        {tier.tag}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#027a48] text-white">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>

                    {/* Single-Line Tier Title */}
                    <h2
                      className={`font-display text-[26px] font-semibold tracking-tight leading-tight ${
                        darkCard ? "text-white" : "text-[#030710]"
                      }`}
                    >
                      {tier.name}
                    </h2>

                    {/* Uniform 2-Line Subtitle Slot */}
                    <p
                      className={`mt-2 text-[14.5px] leading-snug min-h-[44px] ${
                        darkCard ? "text-[#cce9ff]/80" : "text-[#030710]/70"
                      }`}
                    >
                      {tier.subtitle}
                    </p>

                    {/* Crisp Non-Wrapping Tabular Price Lockup */}
                    <div className="mt-6 pt-5 border-t border-current/10">
                      <div className="flex items-baseline gap-2 whitespace-nowrap tabular-nums">
                        <span
                          className={`font-display text-[38px] xl:text-[40px] font-semibold tracking-tight leading-none ${
                            darkCard ? "text-white" : "text-[#030710]"
                          }`}
                        >
                          {fmtUsd(displayPrice)}
                        </span>
                        <span
                          className={`font-mono text-[13.5px] ${
                            darkCard ? "text-[#7fc8ff]" : "text-[#030710]/70"
                          }`}
                        >
                          {tier.unit}
                        </span>
                        {billingCycle === "annual" && (
                          <span
                            className={`font-mono text-[13px] line-through ml-auto ${
                              darkCard ? "text-[#cce9ff]/40" : "text-[#030710]/40"
                            }`}
                          >
                            {fmtUsd(tier.monthlyPrice)}
                          </span>
                        )}
                      </div>
                      <div
                        className={`mt-2.5 font-mono text-[12px] leading-snug min-h-[34px] ${
                          darkCard ? "text-[#99d3ff]" : "text-[#006ddd]"
                        }`}
                      >
                        {tier.subnote}
                      </div>
                    </div>

                    {/* Uniform Baseline CTA Button (ALWAYS clickable, even for Active Plan!) */}
                    <button
                      type="button"
                      disabled={upgradingId === tier.id}
                      onClick={() => handleSelectPlan(tier.id)}
                      className={`mt-5 w-full py-3 px-4 rounded-lg font-mono text-[13.5px] font-semibold transition-all flex items-center justify-center gap-2 ${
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
                        <span>Activating...</span>
                      ) : (
                        <>
                          <span>{tier.cta}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    {/* Feature Checklist */}
                    <ul className="mt-6 space-y-3">
                      {tier.bullets.map((b) => (
                        <li
                          key={b}
                          className={`flex items-start gap-2.5 text-[14.5px] leading-snug ${
                            darkCard ? "text-[#e5f4ff]/90" : "text-[#030710]/85"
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

          {/* Commercial Value Strip */}
          <div className="mt-10 rounded-2xl bg-white border border-[#b2deff] p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-mono text-[12.5px] text-[#006ddd] font-semibold uppercase tracking-wider">
                <TrendingUp className="w-4 h-4" /> Immediate Net-Positive Economics
              </div>
              <div className="font-display text-[24px] font-medium text-[#030710]">
                Dedicated Rust Neural Mesh compute &amp; zero markup on frontier tokens
              </div>
              <p className="text-[15.5px] text-[#030710]/75 max-w-3xl leading-relaxed">
                Bring your own Claude, Gemini, and GPT API keys (or connect local Ollama models). Nexos compresses prompts by 64.4%, resolves verified repeat runs at $0 via Reflex Cache, and dynamically routes every turn — recovering 100% of license spend in days.
              </p>
            </div>
            <Link href={user ? "/dashboard" : "/login"} className="btn-primary-light shrink-0">
              {user ? "Open Control Plane" : "Sign In to Workspace"} <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2: INTERACTIVE FRONTIER ROI & PAYBACK CALCULATOR (#030710)
         ==================================================================== */}
      <section
        id="calculator"
        className="scroll-mt-32 bg-[#030710] text-[#e5f4ff] py-24 border-y border-[#2f4b68]/50"
      >
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff]">
                <Calculator className="w-4 h-4" /> Frontier Model ROI &amp; Payback Calculator
              </div>
              <h2 className="mt-2 font-display text-[36px] sm:text-[48px] font-light text-white leading-tight">
                Estimate your net savings after Nexos license cost
              </h2>
            </div>
            <div className="inline-flex items-center gap-2.5 font-mono text-[13.5px] px-4 py-2.5 rounded-xl bg-[#0d1322] border border-[#7fc8ff]/50 text-[#a6f4c5] whitespace-nowrap">
              <Zap className="w-4 h-4 text-[#7fc8ff]" />
              <span>
                Payback: <strong>~{paybackDays} {paybackDays === 1 ? "day" : "days"}</strong> · <strong>{netRoiX}x ROI</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Sliders */}
            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-7 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-6">
                <div>
                  <label className="block font-mono text-[13px] text-[#7fc8ff] mb-2">
                    Current Unrouted Frontier Baseline Model
                  </label>
                  <select
                    value={selectedBaseline}
                    onChange={(e) => setSelectedBaseline(e.target.value)}
                    className="w-full rounded-xl bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-white font-mono text-[14px] focus:outline-none focus:border-[#7fc8ff]"
                  >
                    {Object.entries(FRONTIER_BASELINES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-[14px] mb-2 tabular-nums">
                    <span className="text-[#cce9ff]">Growth Team Engineering Seats</span>
                    <span className="text-[#7fc8ff] font-semibold">
                      {seats} seats ({fmtUsd(nexosLicense)}/mo)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={50}
                    value={seats}
                    onChange={(e) => setSeats(Number(e.target.value))}
                    className="w-full accent-[#006ddd]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-mono text-[14px] mb-2 tabular-nums">
                    <span className="text-[#cce9ff]">Monthly Production Agent Runs</span>
                    <span className="text-[#7fc8ff] font-semibold">{monthlyRunsM.toFixed(1)}M runs/mo</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={monthlyRunsM}
                    onChange={(e) => setMonthlyRunsM(Number(e.target.value))}
                    className="w-full accent-[#006ddd]"
                  />
                </div>
              </div>

              <div className="pt-5 border-t border-[#2f4b68]/60 font-mono text-[13px] text-[#cce9ff]/75 space-y-2">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#7fc8ff] shrink-0" />
                  <span>Ephemeral Harness v2 compresses input tokens by -64.4%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#7fc8ff] shrink-0" />
                  <span>Reflex Cache resolves ~34% repeat runs at $0 provider cost</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#7fc8ff] shrink-0" />
                  <span>Dynamic Router shifts routine turns to Hydrogen &amp; Sonnet 5.5</span>
                </div>
              </div>
            </div>

            {/* Right Visual Cost Comparison Output */}
            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#7fc8ff]/50 p-7 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                {/* Visual Bar 1: Traditional */}
                <div className="p-4 rounded-xl bg-[#090f1d] border border-[#2f4b68] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-[12.5px] text-[#d5c3f7]">
                        Traditional Stateless {base.shortName}
                      </div>
                      <div className="text-[13.5px] text-[#cce9ff]/70">
                        Uncompressed prompts + single-tier API spend
                      </div>
                    </div>
                    <div className="font-display text-[28px] sm:text-[32px] font-light text-white tabular-nums whitespace-nowrap">
                      {fmtUsd(traditionalLlmBill)}
                      <span className="text-[14px] opacity-60">/mo</span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#161f34] overflow-hidden">
                    <div className="h-full w-full rounded-full bg-[#7e65ae]" />
                  </div>
                </div>

                {/* Visual Bar 2: Nexos All-In */}
                <div className="p-5 rounded-xl bg-[#161f34] border-2 border-[#7fc8ff] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-[12.5px] text-[#7fc8ff] font-semibold">
                        Nexos Growth ({fmtUsd(nexosLicense)}) + Routed LLM ({fmtUsd(nexosLlmBill)})
                      </div>
                      <div className="text-[13.5px] text-[#e5f4ff]/85">
                        All-in software license + compressed frontier API spend
                      </div>
                    </div>
                    <div className="font-display text-[30px] sm:text-[34px] font-semibold text-[#7fc8ff] tabular-nums whitespace-nowrap">
                      {fmtUsd(nexosTotal)}
                      <span className="text-[14px] font-normal opacity-75">/mo</span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#070b14] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#006ddd] to-[#7fc8ff] transition-all duration-300"
                      style={{ width: `${nexosBarPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#2f4b68] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-[12px] text-[#a6f4c5] uppercase tracking-wider">
                    Net Monthly Savings After License
                  </div>
                  <div className="font-display text-[34px] sm:text-[38px] font-semibold text-[#a6f4c5] tabular-nums leading-tight">
                    +{fmtUsd(netMonthlySavings)}/mo
                  </div>
                  <div className="font-mono text-[13px] text-[#cce9ff]/75 tabular-nums">
                    {fmtUsd(netMonthlySavings * 12)} net budget returned annually
                  </div>
                </div>
                <button type="button" onClick={() => handleSelectPlan("growth")} className="btn-primary-dark">
                  <Sparkles className="w-4 h-4" />
                  {user?.plan === "growth" ? "Open Dashboard" : "Unlock Growth Plan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3: COMPLETE ENTITLEMENT MATRIX & PRICING FAQ (#f2faff)
         ==================================================================== */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6 space-y-16">
          {/* Entitlement Matrix */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <div className="font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
                  Full Capability Breakdown
                </div>
                <h2 className="mt-1 font-display text-[34px] sm:text-[42px] font-light text-[#030710]">
                  Compare commercial plan entitlements
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-[13px] text-[#006ddd] font-semibold bg-white border border-[#b2deff] px-3.5 py-2 rounded-lg">
                <ShieldCheck className="w-4 h-4" /> Role-Based Workspace Controls
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl bg-white border border-[#d0dde8] shadow-sm">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="bg-[#f8fbff] border-b border-[#dae1e6] font-mono text-[13px] text-[#030710]">
                    <th className="p-4 sm:p-5">Capability / Resource</th>
                    <th className="p-4 sm:p-5">Builder ({fmtUsd(billingCycle === "annual" ? 189 : 237)})</th>
                    <th className="p-4 sm:p-5 bg-[#e5f4ff]/70 text-[#006ddd] font-semibold">
                      Growth ({fmtUsd(billingCycle === "annual" ? 357 : 447)}/seat)
                    </th>
                    <th className="p-4 sm:p-5">Scale ({fmtUsd(billingCycle === "annual" ? 1197 : 1497)})</th>
                    <th className="p-4 sm:p-5">Enterprise ({fmtUsd(billingCycle === "annual" ? 7080 : 8850)})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6eef5] text-[14.5px]">
                  {MATRIX_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-[#f2faff]/50 transition-colors">
                      <td className="p-4 sm:p-5 font-medium text-[#030710]">{row.feature}</td>
                      {(["builder", "growth", "scale", "enterprise"] as const).map((col) => {
                        const val = row[col];
                        const isGrowth = col === "growth";
                        return (
                          <td
                            key={col}
                            className={`p-4 sm:p-5 ${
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

          {/* Pricing FAQs */}
          <div className="max-w-4xl space-y-4">
            <div className="font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
              Billing &amp; Architecture Questions
            </div>
            <h2 className="font-display text-[32px] sm:text-[40px] font-light text-[#030710]">
              Frequently asked questions
            </h2>
            <div className="space-y-3 pt-2">
              {PRICING_FAQS.map((f, idx) => (
                <div key={f.q} className="rounded-xl bg-white border border-[#cbd9e6] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left font-display text-[18px] sm:text-[19px] font-medium text-[#030710]"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#006ddd] shrink-0 transition-transform duration-200 ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-6 pb-5 pt-1 text-[15.5px] text-[#030710]/75 leading-relaxed border-t border-[#f2faff]">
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
