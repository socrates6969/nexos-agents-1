import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  Cpu,
  Layers,
  Network,
  Play,
  Shield,
  Terminal,
  Zap,
} from "lucide-react";
import { DOC_GROUPS, DocGroupId, getDocPage } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Documentation Hub — Nexos Agents & Neural Mesh",
  description:
    "Authoritative technical documentation for Nexos Cloud MCP, Decentralized CRDT Swarms, Quadratic Voting Hive-Minds, 5-Tier Dynamic LLM Routing, Neural Mesh algorithms, Domain Training, and FinOps ROI.",
};

const GROUP_ICONS: Record<DocGroupId, React.ComponentType<{ className?: string }>> = {
  "getting-started": Terminal,
  "collective-intelligence": Network,
  "neural-mesh": Cpu,
  "agent-runtime": Layers,
  "agent-improvement": Activity,
  "governance-economics": Shield,
};

export default function DocsHomePage() {
  const totalGuides = DOC_GROUPS.reduce((sum, g) => sum + g.slugs.length, 0);

  return (
    <div className="pt-[108px] bg-[#030710] text-[#e5f4ff] min-h-screen">
      <div className="max-w-[1340px] mx-auto px-6 py-14 sm:py-16 space-y-14">
        {/* Clean Authoritative Hero */}
        <header className="space-y-6 pb-12 border-b border-[#2f4b68]/50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d1322] border border-[#2f4b68] font-mono text-[12.5px] text-[#7fc8ff]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Nexos Technical Knowledge Hub · {totalGuides} Deep Guides · Apache-2.0 SDKs</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/#how-it-works"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0d1322] border border-[#2f4b68] hover:border-[#7fc8ff] font-mono text-[12.5px] text-[#cce9ff] hover:text-white transition-colors"
              >
                <Play className="w-3.5 h-3.5 text-[#7fc8ff] fill-current" />
                <span>How It Works Video</span>
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006ddd]/20 border border-[#7fc8ff]/45 hover:bg-[#006ddd]/35 font-mono text-[12.5px] text-[#e5f4ff] transition-colors"
              >
                <span>2× Lower Pricing · From $79/mo</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#7fc8ff]" />
              </Link>
            </div>
          </div>

          <div className="max-w-3xl space-y-3.5">
            <h1 className="font-display text-[42px] sm:text-[58px] font-light text-white leading-[1.06] tracking-tight">
              Documentation Hub
            </h1>
            <p className="text-[17.5px] sm:text-[18.5px] text-[#cce9ff]/80 leading-relaxed">
              Every architectural proof, CRDT convergence equation, Quadratic Voting ballot, 5-tier Dynamic Routing benchmark, Cloud MCP JSON-RPC schema, and FinOps ROI formula behind Nexos Agents and Neural Mesh.
            </p>
          </div>

          {/* Quick-Jump Category Pills */}
          <nav aria-label="Documentation categories" className="flex flex-wrap gap-2 pt-1">
            {DOC_GROUPS.map((group) => {
              const Icon = GROUP_ICONS[group.id];
              return (
                <a
                  key={group.id}
                  href={`#${group.id}`}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0d1322] border border-[#2f4b68]/80 hover:border-[#7fc8ff] hover:bg-[#161f34] font-mono text-[12.5px] text-[#cce9ff] hover:text-white transition-colors"
                >
                  <Icon className="w-3.5 h-3.5 text-[#7fc8ff]" />
                  <span>{group.title}</span>
                  <span className="text-[11px] text-[#7fc8ff]/70">{group.slugs.length}</span>
                </a>
              );
            })}
          </nav>
        </header>

        {/* Quickstart Cloud MCP Callout + FinOps ROI Shortcut */}
        <section aria-label="Quickstart highlights" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 rounded-2xl bg-gradient-to-br from-[#0d1322] via-[#0c162b] to-[#081020] border border-[#006ddd]/60 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_14px_40px_rgba(0,109,221,0.12)]">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-widest text-[#a6f4c5]">
                <Zap className="w-3.5 h-3.5" /> Quickstart · Streamable HTTP Cloud MCP (2025-03-26)
              </div>
              <h2 className="font-display text-[26px] sm:text-[30px] font-normal text-white leading-snug">
                Wire Neural Mesh into Antigravity, Cursor, VS Code, or Claude Code in 60 seconds
              </h2>
              <p className="text-[15.5px] text-[#cce9ff]/80 leading-relaxed max-w-2xl">
                Connect directly to our live JSON-RPC 2.0 endpoint for instant access to 8 orchestration tools, 2 live JSON resources, and cross-editor CRDT shared memory — zero local daemon required.
              </p>
              <div className="inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#050914] border border-[#2f4b68] px-3.5 py-2 font-mono text-[12.5px] text-[#7fc8ff]">
                <span className="text-[#a6f4c5]">POST</span>
                <span className="break-all">https://nexos-agents-1.vercel.app/api/mcp</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/docs/cloud-mcp" className="btn-primary-dark py-2.5 px-5 text-[13px]">
                Open Cloud MCP Guide <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link href="/docs/langsmith/langsmith-setup-overview" className="btn-secondary-dark py-2.5 px-4 text-[13px]">
                Platform Setup
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="font-mono text-[12px] uppercase tracking-widest text-[#7fc8ff]">
                FinOps &amp; Benchmark Proofs
              </div>
              <h2 className="font-display text-[23px] font-normal text-white leading-snug">
                Up to 95.6% lower frontier LLM spend &amp; &lt; 2-day payback
              </h2>
              <p className="text-[14.5px] text-[#cce9ff]/75 leading-relaxed">
                Inspect our 9-model cascade table, KAN Chebyshev spline routing thresholds (0.36 / 0.58 / 0.82), and worked dollar ROI across 1.5M monthly runs.
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/docs/dynamic-routing"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#161f34] border border-[#2f4b68] hover:border-[#7fc8ff] font-mono text-[13px] text-white transition-colors"
              >
                <span>Dynamic Routing Proof</span>
                <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </Link>
              <Link
                href="/docs/pricing-roi"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#161f34] border border-[#2f4b68] hover:border-[#7fc8ff] font-mono text-[13px] text-white transition-colors"
              >
                <span>Pricing &amp; ROI Economics</span>
                <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </Link>
            </div>
          </div>
        </section>

        {/* 6 Logical Documentation Groups */}
        <div className="space-y-16">
          {DOC_GROUPS.map((group) => {
            const Icon = GROUP_ICONS[group.id];
            return (
              <section key={group.id} id={group.id} className="scroll-mt-32 space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[#2f4b68]/45">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 font-mono text-[13.5px] uppercase tracking-widest text-[#7fc8ff]">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{group.title}</span>
                    </div>
                    <p className="text-[15px] text-[#cce9ff]/70 max-w-2xl">{group.subtitle}</p>
                  </div>
                  <span className="font-mono text-[12px] px-2.5 py-1 rounded-md bg-[#0d1322] border border-[#2f4b68] text-[#7fc8ff]/85">
                    {group.slugs.length} {group.slugs.length === 1 ? "guide" : "guides"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.slugs.map((slug) => {
                    const doc = getDocPage(slug);
                    if (!doc) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/docs/${slug}`}
                        className="group rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 hover:border-[#7fc8ff] hover:bg-[#131d33] transition-all flex flex-col justify-between gap-5"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-display text-[21px] font-medium text-white group-hover:text-[#7fc8ff] transition-colors leading-snug">
                              {doc.title}
                            </h3>
                            <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]/75 group-hover:text-[#7fc8ff] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 mt-1" />
                          </div>
                          <p className="text-[14.5px] text-[#cce9ff]/75 leading-relaxed line-clamp-3">
                            {doc.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/5 font-mono text-[12px]">
                          <span className="text-[#7fc8ff]/90 truncate">/docs/{slug}</span>
                          {doc.readingTime && (
                            <span className="inline-flex items-center gap-1 text-[#cce9ff]/55 shrink-0">
                              <Clock className="w-3 h-3" />
                              {doc.readingTime}
                            </span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
