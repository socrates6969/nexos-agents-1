"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Cpu,
  ShieldCheck,
  GitBranch,
  BookOpen,
  Building2,
  Layers,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { FrontierSavingsExplorer } from "@/components/FrontierSavingsExplorer";
import { CodeBlock } from "@/components/CodeBlock";

const PILLARS = [
  {
    title: "1. Shared Agent Memory",
    metric: "3.1 µs Zero-Copy IPC",
    desc: "SPMC ring buffer + 5.6 KB federated Hebbian merges share verified engrams instantly.",
  },
  {
    title: "2. Causal Hazard Pre-Check",
    metric: "SCM Pre-Flight",
    desc: "Counterfactual guards block float drift, deadlocks, and 429 storms before invocation.",
  },
  {
    title: "3. Ephemeral Harnesses",
    metric: "-65% to -80% Tokens",
    desc: "Slices only top-k engrams and 2–3 tools per task, then scrubs scratchpads on exit.",
  },
  {
    title: "4. Zero-Forgetting Learning",
    metric: "K-FAC EWC + STDP",
    desc: "Compiled Rust neuromorphic router adapts online without eroding rare domains.",
  },
  {
    title: "5. Self-Healing Agency",
    metric: "HTN + Rollback",
    desc: "Checkpointed DAG supervisor heals environment, contract, and logic faults automatically.",
  },
  {
    title: "6. Drop-In Middleware",
    metric: "3-Line SDK",
    desc: "Wraps existing LangChain, LangGraph, or custom agent loops without workflow rewrites.",
  },
];

const TRAIN_TARGETS = [
  {
    id: "repo",
    icon: GitBranch,
    label: "Code Repository",
    example: "https://github.com/my-org/payments-core",
    cmd: "nexos train --repo https://github.com/my-org/payments-core --framework pytest --ewc-protect",
    artifacts: [
      "Tree-sitter AST symbol & call-graph index (src/codemem)",
      "Scoped Ephemeral Harness with linter & race detector",
      "Signed engrams distilled from passing unit tests",
    ],
    costCurve: "Run 1: -74% tok → Run 10: -88% tok → Repeat Hit: 0 tok (3.1 µs IPC)",
  },
  {
    id: "research",
    icon: BookOpen,
    label: "Research Corpus",
    example: "arxiv://cs.AI + local PDFs + Lean4 specs",
    cmd: "nexos train --research ./papers/ --verify lean4-smt --consolidate-cls",
    artifacts: [
      "Citation & equation graph in Int8 SIMD vector store",
      "Causal guards preventing unit, sign & modulo errors",
      "Lean4/SMT verification gate before engram promotion",
    ],
    costCurve: "Run 1: -68% context → Run 25: 3.1B mesh-llm matches 27B accuracy",
  },
  {
    id: "company",
    icon: Building2,
    label: "Enterprise SOPs",
    example: "notion://finance-handbook + stripe://webhooks + sox404",
    cmd: "nexos train --company ./enterprise_sops/ --abac-namespace finops --audit-receipts",
    artifacts: [
      "ASC-606 revenue cutoff & SOX-404 invariant checks",
      "ABAC-scoped collective memory across fleet agents",
      "SHA-256 provenance receipts for every financial action",
    ],
    costCurve: "Escalations -90% · Every agent run upgrades every peer",
  },
  {
    id: "stack",
    icon: Layers,
    label: "Specific Tech Stack",
    example: "Next.js 15 + Rust + Kubernetes Helm + PostgreSQL 17",
    cmd: "nexos train --stack nextjs15,rust,k8s,postgres --pin-versions --self-heal",
    artifacts: [
      "Version-pinned API contracts eliminating deprecated syntax",
      "3-class fault healer (Env / Contract / Logic rollback)",
      "Portable 5.6 KB Hebbian router state mergeable across teams",
    ],
    costCurve: "8.7x faster CI feedback · Zero forgetting across upgrades",
  },
];

export default function NeuralMeshPage() {
  const [selectedTrain, setSelectedTrain] = useState(0);
  const target = TRAIN_TARGETS[selectedTrain];

  return (
    <div className="pt-[108px]">
      {/* DARK HERO */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-14 pb-16 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0a0f1d] border border-[#7fc8ff]/40 font-mono text-[13px] text-[#7fc8ff]">
              <Cpu className="w-4 h-4" /> Rust System 1 + Hebbwise System 2
            </div>
            <h1 className="font-display text-[42px] sm:text-[60px] font-extralight leading-[1.05] tracking-tight text-white">
              Self-evolving agents that get <span className="text-[#7fc8ff]">faster and cheaper</span> every run
            </h1>
            <p className="text-[18px] text-[#cce9ff]/80 leading-relaxed">
              Stateless agent loops resend bloated schemas and repeat past failures.{" "}
              <strong className="text-white">Neural Mesh + Hebbwise</strong> adds shared 3.1 µs memory, causal pre-checks, and continual learning in 3 lines of code.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/dashboard" className="btn-primary-dark">
                Train in Control Plane →
              </Link>
              <a href="#trainer" className="btn-secondary-dark">
                Custom Domain Trainer <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </a>
              <Link
                href="/docs/neural-mesh-algorithms"
                className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[13.5px] text-[#7fc8ff] hover:text-white transition-colors"
              >
                <BookOpen className="w-4 h-4" /> Neural Mesh Algorithms Docs →
              </Link>
            </div>
          </div>

          {/* 6 Concise Architectural Pillar Cards */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PILLARS.map((p) => (
              <div key={p.title} className="rounded-xl bg-[#0a0f1d] border border-white/10 p-5 space-y-2.5">
                <div className="inline-block font-mono text-[12px] px-2.5 py-0.5 rounded bg-[#006ddd]/25 text-[#7fc8ff] border border-[#006ddd]/40">
                  {p.metric}
                </div>
                <h2 className="font-display text-[19px] font-medium text-white">{p.title}</h2>
                <p className="text-[14px] text-[#cce9ff]/75 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMPACT FRONTIER MODEL SAVINGS SUMMARY (FULL TABLE LIVES ON /llm-routing) */}
      <FrontierSavingsExplorer showFullDetails={false} />

      {/* CUSTOM DOMAIN-TRAINED SELF-EVOLVING AGENT FACTORY (#f2faff light band) */}
      <section id="trainer" data-light-bg="true" className="scroll-mt-32 bg-[#f2faff] text-[#030710] py-16 sm:py-20 border-t border-[#dae1e6]">
        <div className="max-w-[1340px] mx-auto px-6 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="font-mono text-[12.5px] uppercase tracking-widest text-[#006ddd] font-semibold">
                Custom Domain Agent Factory
              </div>
              <h2 className="mt-1.5 font-display text-[34px] sm:text-[46px] font-light leading-tight text-[#030710]">
                Train agents on your repos, research, SOPs, or stack
              </h2>
              <p className="mt-3 text-[16.5px] text-[#030710]/75 leading-relaxed">
                Compile dedicated AST graphs, compliance invariants, and verified engrams so your fleet gets faster with every run.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/dashboard" className="btn-primary-light">
                Train in Control Plane →
              </Link>
              <Link
                href="/docs/domain-trainer"
                className="btn-secondary-light"
              >
                Domain Trainer Docs <ArrowUpRight className="w-4 h-4 text-[#006ddd]" />
              </Link>
            </div>
          </div>

          {/* Interactive Domain Selector */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {TRAIN_TARGETS.map((t, idx) => {
              const Icon = t.icon;
              const active = selectedTrain === idx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTrain(idx)}
                  className={`p-4 sm:p-5 rounded-xl border-2 text-left transition-all flex items-center gap-3 ${
                    active
                      ? "bg-[#030710] text-white border-[#006ddd] shadow-lg"
                      : "bg-white text-[#030710] border-[#b2deff] hover:border-[#006ddd]"
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${active ? "text-[#7fc8ff]" : "text-[#006ddd]"}`} />
                  <span className="font-display text-[16px] font-semibold">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Domain Blueprint Card */}
          <div className="rounded-2xl bg-white border border-[#b2deff] p-7 sm:p-9 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="font-mono text-[12.5px] text-[#006ddd] font-semibold uppercase">
                Source: {target.example}
              </div>
              <h3 className="font-display text-[26px] sm:text-[28px] font-normal text-[#030710]">
                {target.label} Pipeline
              </h3>
              <ul className="space-y-2.5">
                {target.artifacts.map((a) => (
                  <li key={a} className="flex items-start gap-2.5 text-[15px] text-[#030710]/85">
                    <CheckCircle2 className="w-4 h-4 text-[#027a48] shrink-0 mt-1" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl bg-[#e5f4ff] border border-[#b2deff] p-3.5 font-mono text-[13.5px] text-[#030710]">
                <strong className="text-[#006ddd]">Trajectory:</strong> {target.costCurve}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <CodeBlock
                language="bash"
                title={`Train & Export ${target.label} Agent`}
                code={`${target.cmd}\n\n# Export standalone Neural Mesh runtime\nnexos export --agent ${target.id}-specialist --format docker-k8s`}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-mono text-[13px] text-[#030710]/70 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#006ddd]" /> Zero data leaves your VPC (Scale $559/mo · Enterprise $3,520/mo)
                </span>
                <div className="flex items-center gap-4">
                  <Link
                    href="/docs/domain-trainer"
                    className="font-mono text-[13.5px] font-semibold text-[#006ddd] inline-flex items-center gap-1 hover:underline"
                  >
                    Domain Trainer Docs <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/docs/neural-mesh-algorithms"
                    className="font-mono text-[13.5px] text-[#030710]/75 hover:text-[#030710] inline-flex items-center gap-1"
                  >
                    Algorithms Docs →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
