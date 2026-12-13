import React from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Cpu, Shield, Terminal, Layers } from "lucide-react";
import { DOC_PAGES } from "@/lib/site-data";

const GROUPS = [
  { title: "Getting Started", icon: Terminal, slugs: ["langsmith/langsmith-setup-overview"] },
  { title: "Agent Runtime", icon: Layers, slugs: ["build-overview", "langsmith/deploy-overview"] },
  {
    title: "Agent Improvement",
    icon: Cpu,
    slugs: ["langsmith/observability", "langsmith/evaluation", "langsmith/engine"],
  },
  {
    title: "Governance & Gateways",
    icon: Shield,
    slugs: [
      "langsmith/llm-gateway",
      "langsmith/tool-gateway",
      "langsmith/govern-overview",
      "langsmith/agent-registry",
    ],
  },
];

export default function DocsHomePage() {
  return (
    <div className="pt-[108px] bg-[#030710] text-[#e5f4ff] min-h-screen">
      <div className="max-w-[1340px] mx-auto px-6 py-16">
        <div className="max-w-3xl space-y-4 pb-12 border-b border-[#2f4b68]/50">
          <div className="inline-flex items-center gap-2 font-mono text-[13.5px] text-[#7fc8ff]">
            <BookOpen className="w-4 h-4" /> Docs by Nexos · Full LangChain &amp; LangSmith Parity + Neural Mesh
          </div>
          <h1 className="font-display text-[44px] sm:text-[58px] font-light text-white leading-tight">
            Documentation Hub
          </h1>
          <p className="text-[18px] text-[#cce9ff]/80 leading-relaxed">
            Comprehensive architectural guides, SDK references, and production playbooks covering Build, Deploy, Observability, Evaluation, Engine, Gateways, Governance, Agent Registry, and Neural Mesh self-evolution.
          </p>
        </div>

        <div className="mt-12 space-y-14">
          {GROUPS.map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.title}>
                <div className="flex items-center gap-2.5 font-mono text-[14px] uppercase tracking-widest text-[#7fc8ff] mb-5">
                  <Icon className="w-4 h-4" /> {g.title}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {g.slugs.map((slug) => {
                    const doc = DOC_PAGES[slug];
                    if (!doc) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/docs/${slug}`}
                        className="group rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 hover:border-[#7fc8ff] hover:bg-[#161f34]/80 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="font-display text-[22px] font-medium text-white group-hover:text-[#7fc8ff] transition-colors">
                              {doc.title}
                            </h2>
                            <ArrowUpRight className="w-4 h-4 text-[#7fc8ff] shrink-0" />
                          </div>
                          <p className="mt-2.5 text-[15px] text-[#cce9ff]/75 leading-relaxed">{doc.description}</p>
                        </div>
                        <div className="mt-5 font-mono text-[12.5px] text-[#7fc8ff]">/docs/{slug}</div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
