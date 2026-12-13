"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Sparkles,
  Calculator,
  ArrowUpRight,
  Lock,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { PlanTier, useAuth } from "@/components/AuthProvider";

interface TierCard {
  id: Exclude<PlanTier, "free_locked">;
  name: string;
  subtitle: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  unit: string;
  subnote: string;
  cta: string;
  featured: boolean;
  badge?: string;
  bullets: string[];
}

const PAID_TIERS: TierCard[] = [
  {
    id: "builder",
    name: "Builder",
    subtitle: "For solo AI engineers & indie startups shipping production agents.",
    monthlyPrice: 79,
    annualMonthlyPrice: 63,
    unit: "/ month",
    subnote: "1 seat included · 50k base traces/mo · zero free freeloader tier",
    cta: "Unlock Builder",
    featured: false,
    bullets: [
      "Full Nexos Control Plane Dashboard & OTel Tracing",
      "Decentralized CRDT Swarms + 3.1 µs Zero-Copy IPC",
      "Dynamic LLM Routing (Gemini 4 & Claude 5.5) + Reflex Cache",
      "1 Serverless Agent Server included · Python & TS v2 SDK",
    ],
  },
  {
    id: "growth",
    name: "Growth Team",
    subtitle: "Profit-maximizing flagship for engineering teams scaling Swarms & Hive-Minds.",
    monthlyPrice: 149,
    annualMonthlyPrice: 119,
    unit: "/ seat / mo",
    subnote: "min 3 seats · 250k base traces/mo · recovers license cost in ~9 days",
    cta: "Unlock Growth Team",
    featured: true,
    badge: "Most Popular · 8x Avg Frontier LLM ROI",
    bullets: [
      "Queen-Worker Hive-Minds + Quadratic Voting C(v)=v²",
      "Firecracker MicroVM Sandboxes & Nexos Engine Red-Teaming",
      "Unlimited CRDT Swarms & Prompt Hub Annotation Queues",
      "Shared Org Neural Mesh Memory · Priority Support",
    ],
  },
  {
    id: "scale",
    name: "Scale Business",
    subtitle: "For fast-growing companies training custom domain agents on private repos.",
    monthlyPrice: 499,
    annualMonthlyPrice: 399,
    unit: "/ month",
    subnote: "10 seats included ($129/extra) · 1.5M base traces/mo",
    cta: "Unlock Scale Business",
    featured: false,
    bullets: [
      "Custom Domain Agent Trainer (Repos, Research & SOPs)",
      "Org-wide Agent Registry, RBAC & MCP Tool Gateway Vault",
      "Inline PII/Secret Redaction + Hard Spend Caps",
      "99.95% Uptime SLA & Dedicated Slack Engineering Channel",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise Sovereign",
    subtitle: "For regulated enterprises requiring BYOC VPC, ZDR & air-gapped security.",
    monthlyPrice: 2950,
    annualMonthlyPrice: 2360,
    unit: "/ month",
    subnote: "50 seats included · 10M traces/mo · annual commit",
    cta: "Activate Enterprise",
    featured: false,
    bullets: [
      "Self-Hosted Kubernetes Helm & Hybrid BYOC VPC Deploy",
      "Air-Gapped Rust Neural Mesh Enclave + Zero Data Retention",
      "Custom SAML SSO, SCIM, ABAC & SOX-404 Audit Receipts",
      "Dedicated Solutions Architect & 99.99% Enterprise SLA",
    ],
  },
];

const FRONTIER_BASELINES: Record<string, { label: string; traditionalPer1MRunsUsd: number; nexosRoutedPer1MRunsUsd: number }> = {
  "claude-opus-5-5": {
    label: "Claude Opus 5.5 ($4.00 / $20.00)",
    traditionalPer1MRunsUsd: 12600,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gemini-4-carbon": {
    label: "Gemini 4 Carbon ($4.00 / $20.00)",
    traditionalPer1MRunsUsd: 12600,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gemini-4-neon": {
    label: "Gemini 4 Neon ($3.00 / $15.00)",
    traditionalPer1MRunsUsd: 9450,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "claude-sonnet-5-5": {
    label: "Claude Sonnet 5.5 ($2.00 / $10.00)",
    traditionalPer1MRunsUsd: 6300,
    nexosRoutedPer1MRunsUsd: 1378,
  },
  "gemini-4-hydrogen": {
    label: "Gemini 4 Hydrogen ($1.50 / $7.50)",
    traditionalPer1MRunsUsd: 4725,
    nexosRoutedPer1MRunsUsd: 1378,
  },
};

export default function PricingPage() {
  const router = useRouter();
  const { user, upgradePlan } = useAuth();
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");
  const [upgradingId, setUpgradingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // ROI Calculator State
  const [selectedBaseline, setSelectedBaseline] = useState<string>("claude-opus-5-5");
  const [seats, setSeats] = useState(5);
  const [monthlyRunsM, setMonthlyRunsM] = useState(1.5); // 1.5M runs/mo

  const base = FRONTIER_BASELINES[selectedBaseline];
  const traditionalLlmBill = Math.round(base.traditionalPer1MRunsUsd * monthlyRunsM);
  const nexosLlmBill = Math.round(base.nexosRoutedPer1MRunsUsd * monthlyRunsM);
  const seatUnit = billingCycle === "annual" ? 119 : 149;
  const nexosLicense = seats * seatUnit;
  const nexosTotal = nexosLlmBill + nexosLicense;
  const netMonthlySavings = Math.max(0, traditionalLlmBill - nexosTotal);
  const grossLlmSavings = Math.max(0, traditionalLlmBill - nexosLlmBill);
  const paybackDays = grossLlmSavings > 0 ? Math.max(1, Math.round((nexosLicense / grossLlmSavings) * 30)) : 30;
  const netRoiX = nexosLicense > 0 ? (grossLlmSavings / nexosLicense).toFixed(1) : "0";

  const handleSelectPlan = async (tierId: Exclude<PlanTier, "free_locked">) => {
    if (!user) {
      router.push(`/signup?plan=${tierId}`);
      return;
    }
    setUpgradingId(tierId);
    setStatusMsg(null);
    const res = await upgradePlan(tierId, billingCycle, tierId === "growth" ? Math.max(3, seats) : undefined);
    setUpgradingId(null);
    if (res.ok) {
      setStatusMsg(`Activated ${tierId.toUpperCase()} (${billingCycle}) — redirecting to Control Plane...`);
      router.push("/dashboard");
    } else {
      setStatusMsg(res.error || "Unable to upgrade plan.");
    }
  };

  return (
    <div className="bg-[#f2faff]">
      {/* LIGHT PRICING HERO (starts at top=0 with pt-[164px] so light navbar detects cleanly at y=0) */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] pt-[164px] pb-24">
        <div className="max-w-[1360px] mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#e5f4ff] border border-[#b2deff] font-mono text-[13px] text-[#006ddd] font-semibold">
              <Lock className="w-3.5 h-3.5" /> Commercial Paywall · Zero Free Compute · Immediate Positive ROI
            </div>
            <h1 className="mt-4 font-display text-[42px] sm:text-[60px] font-light tracking-tight leading-[1.05] text-[#030710]">
              High-velocity pricing that pays for itself in days
            </h1>
            <p className="mt-4 text-[18px] text-[#030710]/75 leading-relaxed">
              Every Nexos runtime — Swarms, Hive-Minds, Dynamic LLM Routing, Neural Mesh Reflex Caching, Sandboxes, and the Control Plane — requires an active commercial plan. Teams cut Gemini 4 &amp; Claude 5.5 bills by up to 89.1%, recovering 100% of subscription cost in under two weeks.
            </p>

            {/* Annual vs Monthly Toggle */}
            <div className="mt-8 inline-flex items-center rounded-xl bg-white border border-[#b2deff] p-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`px-5 py-2.5 rounded-lg font-mono text-[13.5px] transition-all flex items-center gap-2 ${
                  billingCycle === "annual"
                    ? "bg-[#030710] text-white font-semibold"
                    : "text-[#030710]/70 hover:text-[#030710]"
                }`}
              >
                Annual Prepay
                <span className="px-2 py-0.5 rounded bg-[#027a48] text-white text-[11px]">SAVE 20%</span>
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-5 py-2.5 rounded-lg font-mono text-[13.5px] transition-all ${
                  billingCycle === "monthly"
                    ? "bg-[#030710] text-white font-semibold"
                    : "text-[#030710]/70 hover:text-[#030710]"
                }`}
              >
                Monthly Flexible
              </button>
            </div>
          </div>

          {statusMsg && (
            <div className="mt-6 max-w-2xl mx-auto rounded-xl bg-[#030710] text-[#a6f4c5] border border-[#006ddd] px-5 py-3 text-center font-mono text-[13.5px]">
              {statusMsg}
            </div>
          )}

          {/* 4-COLUMN PROFIT-MAXIMIZING COMMERCIAL TIERS */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
            {PAID_TIERS.map((tier) => {
              const displayPrice = billingCycle === "annual" ? tier.annualMonthlyPrice : tier.monthlyPrice;
              const isCurrent = user?.plan === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl bg-white flex flex-col justify-between overflow-hidden transition-shadow ${
                    tier.featured
                      ? "border-2 border-[#006ddd] shadow-[0_22px_55px_rgba(0,109,221,0.16)]"
                      : "border border-[#dae1e6] shadow-sm"
                  }`}
                >
                  <div>
                    {tier.featured && tier.badge ? (
                      <div className="bg-[#006ddd] text-white text-center font-mono text-[12px] py-2 px-3 font-semibold">
                        {tier.badge}
                      </div>
                    ) : (
                      <div className="h-2 bg-transparent" />
                    )}
                    <div className="p-7">
                      <h2 className="font-display text-[26px] font-semibold text-[#030710]">{tier.name}</h2>
                      <p className="mt-1.5 text-[14px] text-[#030710]/70 min-h-[44px] leading-snug">{tier.subtitle}</p>

                      <div className="mt-6 flex items-baseline gap-1.5 flex-wrap">
                        <span className="font-display text-[44px] font-light text-[#030710] leading-none">
                          ${displayPrice.toLocaleString()}
                        </span>
                        {billingCycle === "annual" && (
                          <span className="font-mono text-[14px] line-through text-[#030710]/40">
                            ${tier.monthlyPrice.toLocaleString()}
                          </span>
                        )}
                        <span className="font-mono text-[13.5px] text-[#030710]/75">{tier.unit}</span>
                      </div>
                      <div className="mt-2 font-mono text-[12px] text-[#006ddd] min-h-[34px]">{tier.subnote}</div>

                      <button
                        type="button"
                        disabled={upgradingId === tier.id || isCurrent}
                        onClick={() => handleSelectPlan(tier.id)}
                        className={`mt-5 w-full !py-3 font-mono text-[14px] rounded-md transition-all flex items-center justify-center gap-2 ${
                          isCurrent
                            ? "bg-[#027a48] text-white cursor-default"
                            : tier.featured
                            ? "bg-[#006ddd] hover:bg-[#0058b8] text-white font-semibold shadow-md"
                            : "btn-primary-light"
                        }`}
                      >
                        {isCurrent
                          ? "Active Plan · Open Dashboard"
                          : upgradingId === tier.id
                          ? "Activating..."
                          : tier.cta}
                      </button>

                      <ul className="mt-6 space-y-3">
                        {tier.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-2.5 text-[14.5px] text-[#030710]/85 leading-snug">
                            <Check className="w-4 h-4 text-[#006ddd] shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Why No Free Tier / Instant ROI Banner */}
          <div className="mt-10 rounded-2xl bg-white border border-[#b2deff] p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-mono text-[12.5px] text-[#006ddd] font-semibold">
                <TrendingUp className="w-4 h-4" /> Value-Based Commercial Guarantee
              </div>
              <div className="font-display text-[24px] font-normal text-[#030710]">
                Dedicated Rust Mesh compute &amp; instant Frontier API payback
              </div>
              <p className="text-[15.5px] text-[#030710]/75 max-w-3xl">
                Unlike legacy platforms that subsidize free hobbyists by inflating overage fees, Nexos puts 100% of our infrastructure behind paying engineering teams — delivering sub-millisecond Reflex Cache hits, Swarms, Hive-Minds, and verified savings up to <strong>89.1%</strong> on Gemini 4 &amp; Claude 5.5.
              </p>
            </div>
            <Link href={user ? "/dashboard" : "/login"} className="btn-primary-light shrink-0">
              {user ? "Go to Dashboard" : "Sign In to Workspace"} <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* INTERACTIVE FRONTIER MODEL ROI & PAYBACK CALCULATOR (#030710) */}
      <section id="calculator" className="bg-[#030710] text-[#e5f4ff] py-24 border-y border-[#2f4b68]/50">
        <div className="max-w-[1260px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff]">
                <Calculator className="w-4 h-4" /> Frontier Model ROI &amp; Payback Calculator
              </div>
              <h2 className="mt-2 font-display text-[38px] sm:text-[50px] font-light text-white leading-tight">
                Calculate your exact net profit after Nexos license cost
              </h2>
            </div>
            <span className="font-mono text-[13px] px-4 py-2 rounded-lg bg-[#0d1322] border border-[#7fc8ff]/50 text-[#a6f4c5]">
              Payback Period: ~{paybackDays} days ({netRoiX}x ROI)
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-8 space-y-6">
              <div>
                <label className="block font-mono text-[13.5px] text-[#7fc8ff] mb-2">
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
                <div className="flex justify-between font-mono text-[14px] mb-2">
                  <span className="text-[#cce9ff]">Growth Team Engineering Seats</span>
                  <span className="text-[#7fc8ff] font-semibold">{seats} seats (${nexosLicense.toLocaleString()}/mo)</span>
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
                <div className="flex justify-between font-mono text-[14px] mb-2">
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

              <div className="pt-4 border-t border-[#2f4b68]/60 font-mono text-[13px] text-[#cce9ff]/75 space-y-1.5">
                <div>• Compresses prompt tokens -64.4% via Ephemeral Harness v2</div>
                <div>• Resolves ~34% repeat runs at $0 via Neural Mesh Reflex Cache</div>
                <div>• Routes easy/medium turns to Hydrogen ($1.50) &amp; Sonnet 5.5 ($2.00)</div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#7fc8ff]/50 p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#090f1d] border border-[#2f4b68]">
                  <div>
                    <div className="font-mono text-[12.5px] text-[#d5c3f7]">Traditional Stateless {base.label.split(" (")[0]}</div>
                    <div className="text-[14px] text-[#cce9ff]/70">Uncompressed tokens + static single-model calls</div>
                  </div>
                  <div className="font-display text-[30px] font-light text-white">
                    ${traditionalLlmBill.toLocaleString()}<span className="text-[14px] opacity-60">/mo</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-5 rounded-xl bg-[#161f34] border-2 border-[#7fc8ff]">
                  <div>
                    <div className="font-mono text-[12.5px] text-[#7fc8ff] font-semibold">
                      Nexos Growth License (${nexosLicense.toLocaleString()}) + Routed LLM (${nexosLlmBill.toLocaleString()})
                    </div>
                    <div className="text-[14px] text-[#e5f4ff]/85">All-in software + frontier API spend</div>
                  </div>
                  <div className="font-display text-[34px] font-semibold text-[#7fc8ff]">
                    ${nexosTotal.toLocaleString()}<span className="text-[14px] opacity-75">/mo</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#2f4b68] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-[12.5px] text-[#a6f4c5] uppercase">Net Monthly Savings After License</div>
                  <div className="font-display text-[36px] font-semibold text-[#a6f4c5]">
                    +${netMonthlySavings.toLocaleString()}/mo
                  </div>
                  <div className="font-mono text-[13px] text-[#cce9ff]/75">
                    ${(netMonthlySavings * 12).toLocaleString()} net profit saved per year
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectPlan("growth")}
                  className="btn-primary-dark"
                >
                  <Sparkles className="w-4 h-4" /> Unlock Growth Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPLETE PAYWALLED ENTITLEMENT MATRIX (#f2faff) */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-20">
        <div className="max-w-[1320px] mx-auto px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <h2 className="font-display text-[36px] font-light text-[#030710]">
              Commercial Plan &amp; Paywall Entitlement Matrix
            </h2>
            <span className="inline-flex items-center gap-2 font-mono text-[13px] text-[#006ddd] font-semibold">
              <ShieldCheck className="w-4 h-4" /> Server-side enforced via HTTP 401/402 API guards
            </span>
          </div>
          <div className="overflow-x-auto rounded-2xl bg-white border border-[#dae1e6] shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f2faff] border-b border-[#dae1e6] font-mono text-[13px] text-[#030710]">
                  <th className="p-4">Product / Entitlement</th>
                  <th className="p-4">Builder ($79)</th>
                  <th className="p-4 text-[#006ddd]">Growth ($149/seat)</th>
                  <th className="p-4">Scale ($499)</th>
                  <th className="p-4">Enterprise ($2,950)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dae1e6] text-[14.5px]">
                {[
                  ["Control Plane Dashboard", "Included", "Included", "Included", "Dedicated HA"],
                  ["Base OTel Traces / Mo", "50,000", "250,000", "1,500,000", "10,000,000+"],
                  ["Decentralized CRDT Swarms", "Included", "Unlimited", "Unlimited", "Air-Gapped Mesh"],
                  ["Hive-Minds + Quadratic Voting", "Locked (402)", "Included", "Included", "Custom Quorums"],
                  ["Dynamic LLM Router (Gemini 4 / Claude 5.5)", "Included", "Included", "Custom Weights", "Private Endpoints"],
                  ["Firecracker Sandboxes & Engine Red-Team", "Locked", "Included", "Included", "Custom MicroVM"],
                  ["Custom Domain Agent Trainer", "Locked", "Locked", "Included", "VPC Federated"],
                  ["RBAC, ABAC, SAML SSO, ZDR & SLA", "Standard Auth", "Team Roles", "RBAC + 99.95%", "SAML/SCIM + 99.99%"],
                ].map((row) => (
                  <tr key={row[0]} className="hover:bg-[#f2faff]/60">
                    <td className="p-4 font-medium text-[#030710]">{row[0]}</td>
                    <td className="p-4 text-[#030710]/75">{row[1]}</td>
                    <td className="p-4 font-semibold text-[#006ddd]">{row[2]}</td>
                    <td className="p-4 text-[#030710]/85">{row[3]}</td>
                    <td className="p-4 text-[#030710]/90 font-medium">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
