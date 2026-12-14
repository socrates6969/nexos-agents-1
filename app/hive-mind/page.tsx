"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Crown,
  Users,
  Vote,
  Lock,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Database,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";

interface Proposal {
  id: string;
  title: string;
  summary: string;
  modelUsed: string;
  votes: { worker: string; credits: number }[];
}

const MISSIONS = [
  {
    id: "payment-ledger",
    label: "Distributed Payment Settlement Engine",
    goal: "Design a race-free multi-currency settlement engine compliant with ASC-606 and SOX-404.",
    subtasks: [
      { role: "Architect Worker", model: "Claude Opus 5.5 ($4/$20)", task: "Specify deterministic lock ordering & double-entry invariant schema" },
      { role: "Implementation Worker", model: "Claude Sonnet 5.5 ($2/$10)", task: "Generate Decimal-exact Python/Rust settlement core + idempotency keys" },
      { role: "Security Auditor Worker", model: "Gemini 4 Neon ($3/$15)", task: "Probe race conditions, replay attacks & rounding drift invariants" },
      { role: "Telemetry & QA Worker", model: "Gemini 4 Hydrogen ($1.50/$7.50)", task: "Generate 400 fuzz cases & validate JSON audit receipts" },
    ],
  },
  {
    id: "k8s-migration",
    label: "Zero-Downtime Multi-Region DB Failover",
    goal: "Orchestrate active-active PostgreSQL failover across us-east and eu-central with < 500ms RTO.",
    subtasks: [
      { role: "Architect Worker", model: "Gemini 4 Carbon ($4/$20)", task: "Draft split-brain fencing quorum & Raft witness topology" },
      { role: "Implementation Worker", model: "Claude Sonnet 5.5 ($2/$10)", task: "Author Terraform + Helm manifests with automated readiness gates" },
      { role: "Security Auditor Worker", model: "Gemini 4 Neon ($3/$15)", task: "Verify mTLS rotation, KMS envelope encryption & IAM least-privilege" },
      { role: "Chaos Verifier Worker", model: "Gemini 4 Hydrogen ($1.50/$7.50)", task: "Run automated synthetic packet-loss chaos checks" },
    ],
  },
];

const INITIAL_PROPOSALS: Proposal[] = [
  {
    id: "prop-a",
    title: "Option A: Two-Phase Sorted Lock + Decimal Engine",
    summary: "Deterministic account-ID lock sorting eliminates deadlocks with 0.00 rounding drift.",
    modelUsed: "Claude Opus 5.5",
    votes: [
      { worker: "Architect", credits: 9 }, // sqrt(9) = 3.00
      { worker: "Coder", credits: 4 },     // sqrt(4) = 2.00
      { worker: "Auditor", credits: 9 },   // sqrt(9) = 3.00
      { worker: "QA", credits: 4 },        // sqrt(4) = 2.00
    ],
  },
  {
    id: "prop-b",
    title: "Option B: Optimistic Float64 Retry Queue",
    summary: "Faster nominal throughput but risks IEEE-754 cent drift under bursty retries.",
    modelUsed: "Gemini 4 Hydrogen",
    votes: [
      { worker: "Architect", credits: -9 }, // -3.00
      { worker: "Coder", credits: 1 },      // +1.00
      { worker: "Auditor", credits: -16 },  // -4.00
      { worker: "QA", credits: 4 },         // +2.00
    ],
  },
];

const HIVE_PYTHON_CODE = `from nexos_sdk import NexosHive, NexosModelRouter

# Hierarchical Queen-Worker Hive-Mind with Quadratic Voting C(v) = v^2
hive = NexosHive(
    queen_id="cto-hive-queen",
    router=NexosModelRouter(enable_reflex_cache=True),
)
hive.register_worker("architect-1", specialty="architecture", preferred_model="claude-opus-5-5")
hive.register_worker("coder-1", specialty="implementation", preferred_model="claude-sonnet-5-5")
hive.register_worker("auditor-1", specialty="security", preferred_model="gemini-4-neon")
hive.register_worker("qa-1", specialty="verification", preferred_model="gemini-4-hydrogen")

# 1. Queen decomposes complex objective into specialist subtasks
plan = hive.decompose_mission("Build SOX-404 compliant multi-currency settlement ledger")

# 2. Workers cast quadratic-cost votes: effective power = sign(credits) * sqrt(|credits|)
winner = hive.run_quadratic_vote(
    proposals=["sorted_lock_decimal", "optimistic_float64"],
    ballots={
        "sorted_lock_decimal": {"architect-1": 9, "coder-1": 4, "auditor-1": 9, "qa-1": 4},
        "optimistic_float64": {"architect-1": -9, "coder-1": 1, "auditor-1": -16, "qa-1": 4},
    },
)
print("Quadratic Consensus Winner:", winner.proposal_id, "Score:", winner.quadratic_score)`;

const HIVE_TS_CODE = `import { NexosHive, NexosModelRouter } from "@nexos/sdk";

const hive = new NexosHive("cto-hive-queen", new NexosModelRouter());
hive.registerWorker("architect-1", "architecture");
hive.registerWorker("coder-1", "implementation");
hive.registerWorker("auditor-1", "security");

// Quadratic Voting prevents a single runaway worker from overpowering consensus:
// Cost C(v) = v^2  =>  Effective Vote Weight = sign(credits) * Math.sqrt(Math.abs(credits))
const tally = hive.quadraticTally([
  { proposal: "sorted_lock_decimal", credits: [9, 4, 9, 4] },
  { proposal: "optimistic_float64", credits: [-9, 1, -16, 4] },
]);
console.log("Winning Architecture:", tally[0]);`;

function quadraticScore(votes: { credits: number }[]) {
  return votes.reduce((acc, v) => acc + Math.sign(v.credits) * Math.sqrt(Math.abs(v.credits)), 0);
}

export default function HiveMindPage() {
  const [missionIdx, setMissionIdx] = useState(0);
  const [proposals, setProposals] = useState<Proposal[]>(INITIAL_PROPOSALS);
  const [lang, setLang] = useState<"python" | "typescript">("python");

  const mission = MISSIONS[missionIdx];

  const adjustVote = (propId: string, workerIdx: number, delta: number) => {
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id !== propId) return p;
        const nextVotes = p.votes.map((v, i) =>
          i === workerIdx ? { ...v, credits: Math.max(-25, Math.min(25, v.credits + delta)) } : v
        );
        return { ...p, votes: nextVotes };
      })
    );
  };

  const scores = proposals.map((p) => ({ id: p.id, title: p.title, score: quadraticScore(p.votes) }));
  const winner = [...scores].sort((a, b) => b.score - a.score)[0];

  return (
    <div className="pt-[108px]">
      {/* DARK HERO */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-16 pb-20 border-b border-[#2f4b68]/50">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0d1322] border border-[#7fc8ff]/50 font-mono text-[13.5px] text-[#7fc8ff]">
              <Crown className="w-4 h-4" /> Hierarchical Collective Intelligence · nexos.hive
            </div>
            <h1 className="font-display text-[44px] sm:text-[64px] font-light leading-[1.05] tracking-tight text-white">
              <span className="text-[#7fc8ff]">Hive-Minds</span> with Queen Planning &amp; Quadratic Voting Consensus
            </h1>
            <p className="text-[19px] text-[#cce9ff]/85 leading-relaxed">
              When high-stakes engineering, financial, or security decisions cannot be trusted to one LLM call, Nexos Hive-Minds pair a{" "}
              <strong className="text-white">Hive Queen Planner</strong> with specialist workers routed across Gemini 4 &amp; Claude 5.5 — resolving disagreements mathematically via{" "}
              <strong className="text-[#7fc8ff]">Quadratic Voting</strong> so high-conviction consensus wins while runaway hallucinations are damped out.
            </p>
            <div className="flex flex-wrap gap-4 pt-3">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Launch Hive-Mind Cluster
              </Link>
              <a href="#quadratic-sim" className="btn-secondary-dark">
                Try Interactive Quadratic Voting <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </a>
            </div>
          </div>

          {/* 3 Core Mechanisms */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: Crown,
                title: "1. Queen Task Decomposition",
                desc: "Splits open-ended objectives into Architecture, Implementation, Security Audit, and QA subtasks — matching each role to the exact right frontier model tier.",
              },
              {
                icon: Vote,
                title: "2. Quadratic Voting C(v) = v²",
                desc: "Each worker spends bounded vote credits. Effective power scales as sign(v)·√|v|, stopping one overconfident worker from bullying three cautious specialists.",
              },
              {
                icon: Database,
                title: "3. HiveMemoryBank Persistence",
                desc: "Winning architectures, rejected anti-patterns, and cryptographic audit receipts are consolidated into shared semantic memory for all future missions.",
              },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-3">
                  <Icon className="w-6 h-6 text-[#7fc8ff]" />
                  <h2 className="font-display text-[20px] font-semibold text-white">{c.title}</h2>
                  <p className="text-[15px] text-[#cce9ff]/80 leading-relaxed">{c.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE QUEEN DECOMPOSITION + QUADRATIC VOTING SIMULATOR */}
      <section id="quadratic-sim" className="scroll-mt-32 bg-[#080d18] text-[#e5f4ff] py-20 border-b border-[#2f4b68]/50">
        <div className="max-w-[1340px] mx-auto px-6 space-y-10">
          {/* Part A: Queen Decomposition */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff]">
                  Stage 1 · Queen Specialist Decomposition + Dynamic Model Routing
                </div>
                <h2 className="mt-1 font-display text-[34px] sm:text-[44px] font-light text-white">
                  Inspect how the Hive Queen routes each specialist
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {MISSIONS.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMissionIdx(idx)}
                    className={`px-4 py-2 rounded-lg font-mono text-[13px] border transition-all ${
                      missionIdx === idx
                        ? "bg-[#006ddd] text-white border-[#7fc8ff] font-semibold"
                        : "bg-[#0d1322] text-[#cce9ff] border-[#2f4b68] hover:border-[#7fc8ff]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-5">
              <div className="rounded-xl bg-[#070b14] border border-[#7fc8ff]/50 p-4 flex items-center gap-3">
                <Crown className="w-6 h-6 text-[#7fc8ff] shrink-0" />
                <div>
                  <div className="font-mono text-[12px] uppercase text-[#7fc8ff]">Active Hive Queen Objective</div>
                  <div className="font-display text-[18px] font-medium text-white">{mission.goal}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {mission.subtasks.map((st) => (
                  <div key={st.role} className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-5 space-y-2.5">
                    <div className="flex items-center gap-2 font-display text-[17px] font-semibold text-white">
                      <Users className="w-4 h-4 text-[#7fc8ff]" /> {st.role}
                    </div>
                    <div className="inline-block font-mono text-[12px] px-2.5 py-1 rounded bg-[#006ddd]/25 border border-[#006ddd]/50 text-[#99d3ff]">
                      {st.model}
                    </div>
                    <p className="text-[14px] text-[#cce9ff]/80 leading-relaxed">{st.task}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Part B: Live Interactive Quadratic Voting Simulator */}
          <div className="space-y-5 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[13px] uppercase tracking-widest text-[#a6f4c5]">
                  Stage 2 · Live Quadratic Voting Ballot Tally · Power = sign(v) × √|v|
                </div>
                <h2 className="mt-1 font-display text-[34px] sm:text-[44px] font-light text-white">
                  Adjust worker vote credits and watch consensus update live
                </h2>
              </div>
              <div className="rounded-xl bg-[#027a48]/25 border border-[#027a48] px-5 py-3 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#a6f4c5]" />
                <div>
                  <div className="font-mono text-[11.5px] uppercase text-[#a6f4c5]">Current Consensus Winner</div>
                  <div className="font-display text-[16px] font-semibold text-white">
                    {winner.title} ({winner.score.toFixed(2)} pts)
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {proposals.map((prop) => {
                const totalScore = quadraticScore(prop.votes);
                const isWinner = winner.id === prop.id;
                return (
                  <div
                    key={prop.id}
                    className={`rounded-2xl border-2 p-6 space-y-5 transition-all ${
                      isWinner
                        ? "bg-[#161f34] border-[#7fc8ff] shadow-[0_0_32px_rgba(127,200,255,0.2)]"
                        : "bg-[#0d1322] border-[#2f4b68]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[12px] text-[#7fc8ff]">Proposed by {prop.modelUsed}</span>
                        <h3 className="font-display text-[22px] font-semibold text-white mt-0.5">{prop.title}</h3>
                        <p className="text-[14.5px] text-[#cce9ff]/80 mt-1">{prop.summary}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-[12px] text-[#cce9ff]/65">Quadratic Score</div>
                        <div className={`font-display text-[32px] font-semibold leading-none mt-1 ${totalScore >= 0 ? "text-[#a6f4c5]" : "text-[#fda29b]"}`}>
                          {totalScore >= 0 ? `+${totalScore.toFixed(2)}` : totalScore.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {prop.votes.map((v, wIdx) => {
                        const power = Math.sign(v.credits) * Math.sqrt(Math.abs(v.credits));
                        return (
                          <div
                            key={v.worker}
                            className="flex items-center justify-between gap-3 rounded-xl bg-[#070b14] border border-[#2f4b68]/70 px-4 py-2.5"
                          >
                            <div>
                              <div className="font-mono text-[14px] text-white font-medium">{v.worker} Worker</div>
                              <div className="font-mono text-[12px] text-[#cce9ff]/65">
                                Credits: {v.credits} → Power:{" "}
                                <span className={power >= 0 ? "text-[#a6f4c5]" : "text-[#fda29b]"}>
                                  {power >= 0 ? `+${power.toFixed(2)}` : power.toFixed(2)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => adjustVote(prop.id, wIdx, -3)}
                                className="px-3 py-1 rounded bg-[#161f34] border border-[#2f4b68] hover:border-[#fda29b] font-mono text-[13px] text-[#fda29b]"
                              >
                                -3 cr
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustVote(prop.id, wIdx, 3)}
                                className="px-3 py-1 rounded bg-[#161f34] border border-[#2f4b68] hover:border-[#a6f4c5] font-mono text-[13px] text-[#a6f4c5]"
                              >
                                +3 cr
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SDK CODE + PAYWALL CTA */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-20">
        <div className="max-w-[1340px] mx-auto px-6 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
                Nexos v2 SDK (Python &amp; TypeScript)
              </div>
              <h2 className="font-display text-[36px] sm:text-[46px] font-light text-[#030710] mt-1">
                Embed Hive-Mind consensus in your codebase
              </h2>
            </div>
            <div className="inline-flex rounded-lg border border-[#b2deff] bg-white p-1 font-mono text-[13.5px]">
              <button
                type="button"
                onClick={() => setLang("python")}
                className={`px-4 py-2 rounded-md ${lang === "python" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"}`}
              >
                Python (nexos-sdk)
              </button>
              <button
                type="button"
                onClick={() => setLang("typescript")}
                className={`px-4 py-2 rounded-md ${lang === "typescript" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"}`}
              >
                TypeScript (@nexos/sdk)
              </button>
            </div>
          </div>

          <CodeBlock
            language={lang}
            title={lang === "python" ? "hivemind_quadratic_consensus.py" : "hiveMindConsensus.ts"}
            code={lang === "python" ? HIVE_PYTHON_CODE : HIVE_TS_CODE}
          />

          <div className="rounded-2xl bg-[#030710] text-white p-8 sm:p-10 border border-[#2f4b68] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-[13px] text-[#7fc8ff]">
                <ShieldCheck className="w-4 h-4" /> Included in Growth Team ($447/seat) &amp; Enterprise
              </div>
              <h3 className="font-display text-[30px] font-light">Deploy your first Hive-Mind Cluster</h3>
              <p className="text-[16px] text-[#cce9ff]/80">
                Give your teams Queen-Worker planning, Quadratic Voting guardrails across Claude, Gemini &amp; GPT models, and shared HiveMemoryBank inside the Nexos Control Plane.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/dashboard" className="btn-primary-dark">
                <Sparkles className="w-4 h-4" /> Unlock in Dashboard
              </Link>
              <Link href="/pricing" className="btn-secondary-dark">
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
