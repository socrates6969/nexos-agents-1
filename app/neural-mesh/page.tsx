"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Cpu, Zap, ShieldCheck, GitBranch, BookOpen, Building2, Layers, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { FrontierSavingsExplorer } from "@/components/FrontierSavingsExplorer";
import { CodeBlock } from "@/components/CodeBlock";

const TRAIN_TARGETS = [
  {
    id: "repo",
    icon: GitBranch,
    label: "Code Repository",
    example: "https://github.com/my-org/payments-core",
    cmd: "nexos train --repo https://github.com/my-org/payments-core --framework pytest --ewc-protect",
    artifacts: [
      "Tree-sitter AST symbol & call-graph index (src/codemem)",
      "Auto-synthesized Ephemeral Harness with scoped linter & race detector",
      "Verified cryptographic engrams distilled from passing unit tests",
    ],
    costCurve: "Run 1: 402 tok (-74%) → Run 10: 180 tok (-88%) → Repeat Hit: 0 tok (3.3 µs IPC)",
  },
  {
    id: "research",
    icon: BookOpen,
    label: "Scientific Research Corpus",
    example: "arxiv://cs.AI + local PDFs + Lean4 theorem specs",
    cmd: "nexos train --research ./papers/ --verify lean4-smt --consolidate-cls",
    artifacts: [
      "Citation & equation graph indexed in 512-dim quantized Int8 SIMD store",
      "Causal world-model hazard guards preventing unit/sign/modulo errors",
      "Formal Lean4/SMT witness verification loop before engram promotion",
    ],
    costCurve: "Run 1: -68% context tokens → Run 25: 3.1B mesh-llm matches 27B accuracy",
  },
  {
    id: "company",
    icon: Building2,
    label: "Enterprise Company & SOPs",
    example: "notion://finance-handbook + stripe://webhooks + sox404",
    cmd: "nexos train --company ./enterprise_sops/ --abac-namespace finops --audit-receipts",
    artifacts: [
      "ASC-606 revenue cutoff & SOX-404 segregation-of-duties invariants",
      "ABAC-scoped collective memory shared across permissioned Fleet agents",
      "SHA-256 tamper-evident provenance receipts for every financial action",
    ],
    costCurve: "Escalations cut -90% · Every employee's agent makes every peer agent smarter",
  },
  {
    id: "stack",
    icon: Layers,
    label: "Specific Tech Stack",
    example: "Next.js 15 + Rust + Kubernetes Helm + PostgreSQL 17",
    cmd: "nexos train --stack nextjs15,rust,k8s,postgres --pin-versions --self-heal",
    artifacts: [
      "Version-pinned API contracts eliminating hallucinated deprecated syntax",
      "3-class autonomous fault healer (Env / Contract / Logic rollback)",
      "Portable 5.6 KB federated Hebbian router state mergeable across teams",
    ],
    costCurve: "8.7x faster CI feedback loop · Zero catastrophic forgetting across upgrades",
  },
];

export default function NeuralMeshPage() {
  const [selectedTrain, setSelectedTrain] = useState(0);
  const target = TRAIN_TARGETS[selectedTrain];

  return (
    <div className="pt-[108px]">
      {/* Dark Hero */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-16 pb-20 border-b border-[#2f4b68]/50">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0d1322] border border-[#7fc8ff]/50 font-mono text-[13.5px] text-[#7fc8ff]">
              <Cpu className="w-4 h-4" /> Dual-Process Cognitive Moat · Rust System 1 + Hebbwise System 2
            </div>
            <h1 className="font-display text-[44px] sm:text-[64px] font-light leading-[1.05] tracking-tight text-white">
              Self-evolving agents that get <span className="text-[#7fc8ff]">faster, smarter, and cheaper</span> on every run
            </h1>
            <p className="text-[19px] text-[#cce9ff]/85 leading-relaxed">
              Traditional LangChain and LangGraph agents pay a permanent stateless tax — re-sending bloated tool schemas, repeating identical failures, and never sharing discoveries across peers.{" "}
              <strong className="text-white">Neural Mesh + Hebbwise</strong> fixes all six bottlenecks natively and plugs directly into LangChain&apos;s stack in 3 lines of code.
            </p>
            <div className="flex flex-wrap gap-4 pt-3">
              <a href="#frontier-savings" className="btn-primary-dark">
                Inspect Gemini 4 &amp; Claude 5.5 Savings
              </a>
              <a href="#trainer" className="btn-secondary-dark">
                Custom Domain Agent Trainer <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* 6 Architectural Pillar Cards */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: "1. Shared Inter-Agent Communication",
                metric: "3.3 µs Zero-Copy IPC",
                desc: "SPMC binary shared-memory ring buffer (ZeroCopyMemoryBus) + federated 5.6 KB Hebbian router merges let thousands of agents share verified engrams instantly.",
              },
              {
                title: "2. Anticipate Problems Ahead of Time",
                metric: "SCM Causal Pre-Check",
                desc: "ObstaclePredictor runs Pearl counterfactual risk analysis BEFORE LLM invocation — preventing float drift, deadlocks, HTTP 429 storms, and compliance breaches.",
              },
              {
                title: "3. Ephemeral Per-Task Harnesses",
                metric: "-65% to -80% Prompt Tok",
                desc: "EphemeralHarnessManager slices only top-k engrams and 2–3 domain tools per task, then scrubs scratchpads 100% on exit so memory never bloats.",
              },
              {
                title: "4. Self-Evolution Without Forgetting",
                metric: "K-FAC EWC + STDP",
                desc: "Compiled Rust neuromorphic coprocessor + Kronecker-Factored Elastic Weight Consolidation updates routing weights online without eroding rare domains.",
              },
              {
                title: "5. Long-Horizon Self-Healing Agency",
                metric: "HTN + Atomic Rollback",
                desc: "SelfHealingAgentSupervisor decomposes massive prompts into checkpointed DAGs and heals environment, contract, and logic faults automatically.",
              },
              {
                title: "6. Drop-In LangChain Integration",
                metric: "3-Line Middleware",
                desc: "Plug directly into LangChain Runnables, LangGraph Stores, Deep Agents harnesses, and LLM/Tool Gateways without rewriting existing production workflows.",
              },
            ].map((p) => (
              <div key={p.title} className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-3">
                <div className="inline-block font-mono text-[12.5px] px-2.5 py-1 rounded bg-[#006ddd]/25 text-[#7fc8ff] border border-[#006ddd]/40">
                  {p.metric}
                </div>
                <h2 className="font-display text-[21px] font-semibold text-white">{p.title}</h2>
                <p className="text-[15.5px] text-[#cce9ff]/80 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FRONTIER MODEL SAVINGS PROOF (GEMINI 4 & CLAUDE 5.5) + DYNAMIC ROUTER */}
      <FrontierSavingsExplorer showFullDetails={true} />

      {/* CUSTOM DOMAIN-TRAINED SELF-EVOLVING AGENT FACTORY (#f2faff light band) */}
      <section id="trainer" data-light-bg="true" className="scroll-mt-32 bg-[#f2faff] text-[#030710] py-24 border-t border-[#dae1e6]">
        <div className="max-w-[1340px] mx-auto px-6 space-y-12">
          <div className="max-w-3xl">
            <div className="font-mono text-[13.5px] uppercase tracking-widest text-[#006ddd] font-semibold">
              Custom Domain Agent Factory
            </div>
            <h2 className="mt-2 font-display text-[38px] sm:text-[52px] font-light leading-tight text-[#030710]">
              Train self-evolving agents on your exact repos, research, company, or tech stack
            </h2>
            <p className="mt-4 text-[18px] text-[#030710]/75 leading-relaxed">
              Every customer gets dedicated ephemeral harnesses trained on their proprietary domain — compiling AST graphs, compliance invariants, and verified engrams so agents become dramatically faster and cheaper with every production run.
            </p>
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
                  className={`p-5 rounded-xl border-2 text-left transition-all flex items-center gap-3.5 ${
                    active
                      ? "bg-[#030710] text-white border-[#006ddd] shadow-lg"
                      : "bg-white text-[#030710] border-[#b2deff] hover:border-[#006ddd]"
                  }`}
                >
                  <Icon className={`w-6 h-6 shrink-0 ${active ? "text-[#7fc8ff]" : "text-[#006ddd]"}`} />
                  <span className="font-display text-[17px] font-semibold">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Domain Blueprint Card */}
          <div className="rounded-2xl bg-white border border-[#b2deff] p-8 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="font-mono text-[13px] text-[#006ddd] font-semibold uppercase">
                Target Source: {target.example}
              </div>
              <h3 className="font-display text-[30px] font-normal text-[#030710]">
                {target.label} Self-Evolving Pipeline
              </h3>
              <ul className="space-y-3.5">
                {target.artifacts.map((a) => (
                  <li key={a} className="flex items-start gap-3 text-[16px] text-[#030710]/85">
                    <CheckCircle2 className="w-5 h-5 text-[#027a48] shrink-0 mt-0.5" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl bg-[#e5f4ff] border border-[#b2deff] p-4 font-mono text-[14px] text-[#030710]">
                <strong className="text-[#006ddd]">Self-Evolution Trajectory:</strong> {target.costCurve}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <CodeBlock
                language="bash"
                title={`Train & Deploy ${target.label} Agent`}
                code={`${target.cmd}\n\n# Export standalone LangChain/LangGraph + Neural Mesh runtime\nnexos export --agent ${target.id}-specialist --format docker-k8s`}
              />
              <div className="flex items-center justify-between pt-2">
                <span className="font-mono text-[13.5px] text-[#030710]/70 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#006ddd]" /> Zero data leaves your VPC on BYOC/Self-Hosted
                </span>
                <Link href="/docs/build-overview" className="font-mono text-[14px] font-semibold text-[#006ddd] inline-flex items-center gap-1">
                  Read SDK Docs <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
