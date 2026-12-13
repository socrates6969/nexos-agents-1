"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Sparkles, Calculator, ArrowUpRight } from "lucide-react";

const TIERS = [
  {
    name: "Developer",
    subtitle: "For solo users getting started.",
    price: "$0",
    unit: "/ seat per month",
    subnote: "then pay as you go",
    cta: "Start for free",
    ctaHref: "/docs/langsmith/langsmith-setup-overview",
    featured: false,
    bullets: [
      "Up to 5k base traces / mo, then pay-as-you-go",
      "7 Fleet NSU + 8 Sandbox NSU included monthly",
      "Full open-source Neural Mesh middleware SDK",
      "Community support · 1 seat included",
    ],
  },
  {
    name: "Plus",
    subtitle: "For teams building and deploying self-evolving agents.",
    price: "$29",
    comparePrice: "$39",
    unit: "/ seat per month",
    subnote: "then pay as you go · 25% below legacy pricing",
    cta: "Sign up",
    ctaHref: "/docs/langsmith/langsmith-setup-overview",
    featured: true,
    badge: "Includes Neural Mesh Reflex Cache & 1 Free Agent Server",
    bullets: [
      "Up to 15k base traces / mo, then pay-as-you-go",
      "1 Small Agent Server included free on serverless",
      "40 Fleet NSU + 10 Sandbox NSU + Engine access",
      "Unlimited seats · Automatic 60–80% LLM token savings",
    ],
  },
  {
    name: "Enterprise",
    subtitle: "For organizations needing sovereign VPC & governance.",
    price: "Custom",
    unit: "pricing",
    subnote: "annual commit or shared-savings model",
    cta: "Contact sales",
    ctaHref: "/neural-mesh",
    featured: false,
    bullets: [
      "Self-hosted Kubernetes Helm & Hybrid BYOC VPC",
      "Custom SSO, SCIM, ABAC & RBAC + Agent Registry",
      "Zero Data Retention (ZDR) & Air-Gapped Rust Mesh",
      "Dedicated Solutions Architect & 99.99% Uptime SLA",
    ],
  },
];

export default function PricingPage() {
  const [seats, setSeats] = useState(10);
  const [monthlyRunsK, setMonthlyRunsK] = useState(250); // 250k agent runs/mo
  const [avgTokensPerRun, setAvgTokensPerRun] = useState(1400);
  const [useNeuralMesh, setUseNeuralMesh] = useState(true);

  // Transparent TCO math comparing Traditional LangSmith + Stateless LLM vs Nexos + Neural Mesh
  const langsmithSeats = seats * 39;
  const langsmithTraces = Math.max(0, monthlyRunsK - 10) * 0.5;
  const rawLlmTokensM = (monthlyRunsK * 1000 * avgTokensPerRun) / 1_000_000;
  const blendedFrontierPricePerM = 4.5; // blended input/output frontier $/1M tok
  const traditionalLlmBill = rawLlmTokensM * blendedFrontierPricePerM;
  const traditionalTotal = Math.round(langsmithSeats + langsmithTraces + traditionalLlmBill);

  const nexosSeats = seats * 29;
  const nexosTraces = Math.max(0, monthlyRunsK - 15) * 0.35;
  const meshTokenFactor = useNeuralMesh ? 0.28 : 1.0; // ~72% token reduction via Ephemeral Harness + Reflex Cache
  const nexosLlmBill = traditionalLlmBill * meshTokenFactor;
  const nexosTotal = Math.round(nexosSeats + nexosTraces + nexosLlmBill);
  const monthlySavings = Math.max(0, traditionalTotal - nexosTotal);
  const savingsPct = traditionalTotal > 0 ? Math.round((monthlySavings / traditionalTotal) * 100) : 0;

  return (
    <div className="bg-[#f2faff]">
      {/* Light Pricing Hero — exact match to langchain_pricing_top.png */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] pt-[168px] pb-24">
        <div className="max-w-[1260px] mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto">
            <div className="font-mono text-[14px] text-[#006ddd] font-medium">Pricing</div>
            <h1 className="mt-3 font-display text-[44px] sm:text-[62px] font-light tracking-tight leading-[1.05] text-[#030710]">
              Plans for teams of any size
            </h1>
            <p className="mt-4 text-[18px] text-[#030710]/75">
              Get access to every Nexos service — pay transparently for what you use, and slash your external LLM bills with Neural Mesh.
            </p>
          </div>

          {/* 3-Column Pricing Cards */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl bg-white flex flex-col justify-between overflow-hidden transition-shadow ${
                  tier.featured
                    ? "border-2 border-[#006ddd] shadow-[0_20px_50px_rgba(0,109,221,0.14)]"
                    : "border border-[#dae1e6] shadow-sm"
                }`}
              >
                <div>
                  {tier.featured && tier.badge ? (
                    <div className="bg-[#006ddd] text-white text-center font-mono text-[12.5px] py-2 px-4 font-medium">
                      {tier.badge}
                    </div>
                  ) : (
                    <div className="h-2 bg-transparent" />
                  )}
                  <div className="p-8">
                    <h2 className="font-display text-[30px] font-normal text-[#030710]">{tier.name}</h2>
                    <p className="mt-2 font-mono text-[13.5px] text-[#030710]/65 min-h-[42px]">{tier.subtitle}</p>

                    <div className="mt-7 flex items-baseline gap-2.5 flex-wrap">
                      <span className="font-display text-[46px] font-light text-[#030710] leading-none">
                        {tier.price}
                      </span>
                      {tier.comparePrice && (
                        <span className="font-mono text-[16px] line-through text-[#030710]/40">{tier.comparePrice}</span>
                      )}
                      <span className="font-display text-[20px] font-light text-[#030710]/85">{tier.unit}</span>
                    </div>
                    <div className="mt-2 font-mono text-[13px] text-[#030710]/60">{tier.subnote}</div>

                    <Link
                      href={tier.ctaHref}
                      className="mt-7 btn-primary-light w-full !py-3.5"
                    >
                      {tier.cta}
                    </Link>

                    <ul className="mt-8 space-y-3.5">
                      {tier.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-3 text-[15px] text-[#030710]/85">
                          <span className="mt-1.5 w-2 h-2 rounded-full bg-[#006ddd] shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Startup Credits Banner */}
          <div className="mt-10 rounded-2xl bg-white border border-[#b2deff] p-7 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="font-display text-[24px] font-normal text-[#030710]">
                Small team just getting started?
              </div>
              <p className="text-[16px] text-[#030710]/70 mt-1">
                We offer discounted rates and up to <strong>$15,000 in Nexos credits</strong> for seed &amp; Series A startups (50% more than LangSmith Startups).
              </p>
            </div>
            <Link href="/docs/langsmith/langsmith-setup-overview" className="btn-primary-light shrink-0">
              Apply for Startup Credits <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* INTERACTIVE USAGE & NEURAL MESH SAVINGS CALCULATOR (#030710 dark contrast band) */}
      <section id="calculator" className="bg-[#030710] text-[#e5f4ff] py-24 border-y border-[#2f4b68]/50">
        <div className="max-w-[1260px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff]">
                <Calculator className="w-4 h-4" /> Transparent Consumption &amp; TCO Calculator
              </div>
              <h2 className="mt-2 font-display text-[38px] sm:text-[50px] font-light text-white leading-tight">
                Estimate your monthly usage &amp; savings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setUseNeuralMesh(!useNeuralMesh)}
              className={`px-5 py-3 rounded-xl font-mono text-[14px] border transition-all flex items-center gap-2 ${
                useNeuralMesh
                  ? "bg-[#006ddd] text-white border-[#7fc8ff] font-semibold"
                  : "bg-[#0d1322] text-[#cce9ff] border-[#2f4b68]"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Neural Mesh Token Compression: {useNeuralMesh ? "ENABLED (-72%)" : "OFF"}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Sliders */}
            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-8 space-y-7">
              <div>
                <div className="flex justify-between font-mono text-[14.5px] mb-2">
                  <span className="text-[#cce9ff]">Engineering Seats</span>
                  <span className="text-[#7fc8ff] font-semibold">{seats} seats</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                  className="w-full accent-[#006ddd]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[14.5px] mb-2">
                  <span className="text-[#cce9ff]">Production Agent Runs / Month</span>
                  <span className="text-[#7fc8ff] font-semibold">{monthlyRunsK.toLocaleString()}k runs</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={2000}
                  step={10}
                  value={monthlyRunsK}
                  onChange={(e) => setMonthlyRunsK(Number(e.target.value))}
                  className="w-full accent-[#006ddd]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[14.5px] mb-2">
                  <span className="text-[#cce9ff]">Avg Traditional Tokens / Run</span>
                  <span className="text-[#7fc8ff] font-semibold">{avgTokensPerRun.toLocaleString()} tok</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={6000}
                  step={100}
                  value={avgTokensPerRun}
                  onChange={(e) => setAvgTokensPerRun(Number(e.target.value))}
                  className="w-full accent-[#006ddd]"
                />
              </div>

              <div className="pt-4 border-t border-[#2f4b68]/60 font-mono text-[13.5px] text-[#cce9ff]/75 space-y-1.5">
                <div>• Agent Server Compute: 0.052 NSU / vCPU-hr (vs 0.0675 LSU)</div>
                <div>• Sandbox MicroVM Compute: 0.045 NSU / vCPU-hr (vs 0.0576 LSU)</div>
                <div>• Tuned Evaluators: 0.012 NSU / run (vs 0.015 LSU)</div>
              </div>
            </div>

            {/* Right Live Output Comparison */}
            <div className="lg:col-span-6 rounded-2xl bg-[#0d1322] border border-[#7fc8ff]/50 p-8 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#090f1d] border border-[#2f4b68]">
                  <div>
                    <div className="font-mono text-[13px] text-[#d5c3f7]">Traditional LangSmith + Frontier LLM</div>
                    <div className="text-[14px] text-[#cce9ff]/70">Seats + Traces + Uncompressed LLM API spend</div>
                  </div>
                  <div className="font-display text-[32px] font-light text-white">
                    ${traditionalTotal.toLocaleString()}<span className="text-[15px] opacity-60">/mo</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-5 rounded-xl bg-[#161f34] border-2 border-[#7fc8ff]">
                  <div>
                    <div className="font-mono text-[13px] text-[#7fc8ff] font-semibold">Nexos Platform + Neural Mesh</div>
                    <div className="text-[14px] text-[#e5f4ff]/85">Seats + Traces + Compressed &amp; Cached LLM spend</div>
                  </div>
                  <div className="font-display text-[36px] font-semibold text-[#7fc8ff]">
                    ${nexosTotal.toLocaleString()}<span className="text-[15px] font-normal opacity-75">/mo</span>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-6 border-t border-[#2f4b68] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-[13px] text-[#a6f4c5] uppercase">Estimated Net Savings</div>
                  <div className="font-display text-[34px] font-semibold text-[#a6f4c5]">
                    ${monthlySavings.toLocaleString()}/mo ({savingsPct}%)
                  </div>
                  <div className="font-mono text-[13px] text-[#cce9ff]/70">
                    ${(monthlySavings * 12).toLocaleString()} saved annually
                  </div>
                </div>
                <Link href="/docs/langsmith/langsmith-setup-overview" className="btn-primary-dark">
                  Start saving free
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL FEATURE COMPARISON MATRIX (#f2faff) */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-20">
        <div className="max-w-[1260px] mx-auto px-6">
          <h2 className="font-display text-[36px] font-light text-[#030710] mb-8">
            Complete Service &amp; Metering Breakdown
          </h2>
          <div className="overflow-x-auto rounded-2xl bg-white border border-[#dae1e6] shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f2faff] border-b border-[#dae1e6] font-mono text-[13.5px] text-[#030710]">
                  <th className="p-4">Capability / Resource</th>
                  <th className="p-4">Developer ($0)</th>
                  <th className="p-4 text-[#006ddd]">Plus ($29/seat)</th>
                  <th className="p-4">Enterprise (Custom)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dae1e6] text-[15px]">
                {[
                  ["Base Traces Included", "5,000 / mo", "15,000 / mo", "Custom / Unlimited"],
                  ["Agent Server", "Local / Self-Hosted", "1 Small Serverless Free", "Dedicated HA / BYOC"],
                  ["Sandboxes (Firecracker)", "8 NSU free (10 VMs)", "10 NSU free · per-sec", "Unlimited + Custom Images"],
                  ["Fleet (No-Code Agents)", "7 NSU / mo", "40 NSU / mo", "Org-Wide ABAC"],
                  ["Nexos Engine & Red Team", "Preview", "Included (metered NSU)", "Dedicated + Custom Rules"],
                  ["LLM & Tool Gateways", "Pay-as-you-go credits", "Full controls + Reflex Cache", "PII Vault + ZDR + SIEM"],
                  ["Neural Mesh Self-Evolution", "Open-source SDK", "Managed Collective Store", "Air-Gapped Rust Enclave"],
                  ["RBAC, ABAC, SSO & SLA", "Standard Auth", "Team Roles", "SAML/SCIM + 99.99% SLA"],
                ].map((row) => (
                  <tr key={row[0]} className="hover:bg-[#f2faff]/60">
                    <td className="p-4 font-medium text-[#030710]">{row[0]}</td>
                    <td className="p-4 text-[#030710]/75">{row[1]}</td>
                    <td className="p-4 font-medium text-[#006ddd]">{row[2]}</td>
                    <td className="p-4 text-[#030710]/85 flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#027a48]" /> {row[3]}
                    </td>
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
