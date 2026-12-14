import React from "react";
import Link from "next/link";
import { ArrowUpRight, Users, Building2, Code2, Cpu } from "lucide-react";
import { NEXOS_USER_SCALE } from "@/lib/pricing-catalog";

const USER_METRICS = [
  {
    icon: Users,
    value: NEXOS_USER_SCALE.activeBuilders,
    label: "Active workspace builders",
    note: "Across Builder, Growth, Scale & Enterprise",
  },
  {
    icon: Building2,
    value: NEXOS_USER_SCALE.productionTeams,
    label: "Production AI teams",
    note: "Running live Cloud MCP & CRDT Swarms",
  },
  {
    icon: Code2,
    value: NEXOS_USER_SCALE.openSourceDevs,
    label: "Open-source SDK devs",
    note: "Python & TypeScript Neural Mesh adopters",
  },
  {
    icon: Cpu,
    value: NEXOS_USER_SCALE.monthlyRoutedTurns,
    label: "Routed agent turns / mo",
    note: "Across Claude, Gemini, GPT & Reflex Cache",
  },
];

const TIER_MIX = [
  { label: "Solo & Builder ($79/mo)", share: "74% of orgs", pct: 74, color: "bg-[#7fc8ff]" },
  { label: "Growth Teams ($159/seat)", share: "19% of orgs", pct: 19, color: "bg-[#006ddd]" },
  { label: "Scale & Enterprise", share: "7% of orgs · 44% of turns", pct: 7, color: "bg-[#a6f4c5]" },
];

export function UserScaleSection() {
  return (
    <section
      data-light-bg="true"
      className="bg-[#f2faff] text-[#030710] py-20 sm:py-24 border-t border-[#dae1e6]"
    >
      <div className="max-w-[1340px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#006ddd] font-semibold mb-3">
              Global Adoption
            </div>
            <h2 className="font-display text-[36px] sm:text-[50px] font-extralight leading-[1.06] tracking-tight text-[#030710]">
              Built for thousands of teams
              <br />
              shipping real agents.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/customers"
              className="inline-flex items-center gap-1.5 font-mono text-[13px] text-[#006ddd] hover:text-[#030710] font-semibold transition-colors"
            >
              <span>Customer proof</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link href="/pricing" className="btn-primary-light py-2.5 px-5 text-[13px]">
              Join from $79/mo
            </Link>
          </div>
        </div>

        {/* 4 Clean User-Scale Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {USER_METRICS.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="rounded-2xl bg-white border border-[#dcecf9] p-6 shadow-[0_8px_28px_rgba(0,109,221,0.04)]"
              >
                <div className="w-9 h-9 rounded-lg bg-[#e5f4ff] text-[#006ddd] flex items-center justify-center mb-5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="font-display text-[42px] sm:text-[48px] font-light tracking-tight text-[#030710] leading-none">
                  {m.value}
                </div>
                <div className="mt-2.5 font-display text-[15.5px] font-medium text-[#030710]">
                  {m.label}
                </div>
                <div className="mt-1 font-mono text-[12px] text-[#030710]/55">{m.note}</div>
              </div>
            );
          })}
        </div>

        {/* Minimalist Adoption Mix Bar */}
        <div className="mt-6 rounded-2xl bg-white border border-[#dcecf9] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-sm">
            <div className="font-mono text-[11.5px] uppercase tracking-wider text-[#006ddd] font-semibold">
              Community Distribution
            </div>
            <p className="mt-1 text-[14px] text-[#030710]/70">
              2× lower pricing makes self-serve adoption effortless from solo builders to 50-seat enterprises.
            </p>
          </div>
          <div className="flex-1 space-y-3">
            <div className="h-2.5 w-full rounded-full bg-[#e5f4ff] overflow-hidden flex">
              {TIER_MIX.map((t) => (
                <div key={t.label} className={`${t.color} h-full`} style={{ width: `${t.pct}%` }} />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1.5 font-mono text-[12px] text-[#030710]/75">
              {TIER_MIX.map((t) => (
                <div key={t.label} className="inline-flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${t.color}`} />
                  <span className="font-medium text-[#030710]">{t.label}</span>
                  <span className="text-[#030710]/50">({t.share})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
