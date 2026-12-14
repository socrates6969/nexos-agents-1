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
  RotateCcw,
  BookOpen,
  Scale,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";

interface Proposal {
  id: string;
  title: string;
  summary: string;
  modelUsed: string;
  votes: { worker: string; credits: number }[];
}

interface Mission {
  id: string;
  label: string;
  goal: string;
  subtasks: { role: string; model: string; task: string }[];
  proposals: Proposal[];
}

const MISSIONS: Mission[] = [
  {
    id: "payment-ledger",
    label: "Distributed Payment Settlement Engine",
    goal: "Race-free multi-currency settlement engine compliant with ASC-606 and SOX-404.",
    subtasks: [
      { role: "Architect", model: "Claude Opus 5.5 ($4/$20)", task: "Sorted lock ordering & double-entry ledger schema" },
      { role: "Coder", model: "Claude Sonnet 5.5 ($2/$10)", task: "Decimal-exact settlement core + idempotency keys" },
      { role: "Auditor", model: "Gemini 4 Neon ($3/$15)", task: "Probe race conditions, replays & rounding drift" },
      { role: "QA", model: "Gemini 4 Hydrogen ($1.50/$7.50)", task: "Run 400 fuzz cases & validate audit receipts" },
    ],
    proposals: [
      {
        id: "ledger-a",
        title: "Option A: Two-Phase Sorted Lock + Decimal Engine",
        summary: "Deterministic account-ID lock sorting eliminates deadlocks with 0.00 rounding drift.",
        modelUsed: "Claude Opus 5.5",
        votes: [
          { worker: "Architect", credits: 9 },
          { worker: "Coder", credits: 4 },
          { worker: "Auditor", credits: 9 },
          { worker: "QA", credits: 4 },
        ],
      },
      {
        id: "ledger-b",
        title: "Option B: Optimistic Float64 Retry Queue",
        summary: "Higher raw throughput, but risks IEEE-754 cent drift under burst retries.",
        modelUsed: "Gemini 4 Hydrogen",
        votes: [
          { worker: "Architect", credits: -9 },
          { worker: "Coder", credits: 1 },
          { worker: "Auditor", credits: -16 },
          { worker: "QA", credits: 4 },
        ],
      },
    ],
  },
  {
    id: "k8s-migration",
    label: "Zero-Downtime Multi-Region DB Failover",
    goal: "Active-active PostgreSQL failover across us-east and eu-central with < 500 ms RTO.",
    subtasks: [
      { role: "Architect", model: "Gemini 4 Carbon ($4/$20)", task: "Split-brain fencing quorum & Raft witness topology" },
      { role: "Infra", model: "Claude Sonnet 5.5 ($2/$10)", task: "Terraform + Helm manifests with readiness gates" },
      { role: "Auditor", model: "Gemini 4 Neon ($3/$15)", task: "mTLS rotation, KMS envelope encryption & IAM scope" },
      { role: "Chaos", model: "Gemini 4 Hydrogen ($1.50/$7.50)", task: "Synthetic packet-loss & partition chaos checks" },
    ],
    proposals: [
      {
        id: "db-a",
        title: "Option A: Raft Witness Quorum + STONITH Fencing",
        summary: "Third-region witness prevents split-brain writes with deterministic < 400 ms cutover.",
        modelUsed: "Gemini 4 Carbon",
        votes: [
          { worker: "Architect", credits: 9 },
          { worker: "Infra", credits: 4 },
          { worker: "Auditor", credits: 9 },
          { worker: "Chaos", credits: 4 },
        ],
      },
      {
        id: "db-b",
        title: "Option B: Async DNS TTL Flip + Replica Promotion",
        summary: "Simpler rollout, but risks dual-primary divergence during cross-region partition.",
        modelUsed: "Gemini 4 Hydrogen",
        votes: [
          { worker: "Architect", credits: -9 },
          { worker: "Infra", credits: 1 },
          { worker: "Auditor", credits: -16 },
          { worker: "Chaos", credits: 4 },
        ],
      },
    ],
  },
];

const cloneProposals = (list: Proposal[]): Proposal[] =>
  list.map((p) => ({ ...p, votes: p.votes.map((v) => ({ ...v })) }));

const HIVE_PYTHON_CODE = `from nexos_sdk import NexosHive, NexosModelRouter

hive = NexosHive(queen_id="cto-queen", router=NexosModelRouter(enable_reflex_cache=True))
hive.register_worker("architect-1", specialty="architecture", preferred_model="claude-opus-5-5")
hive.register_worker("coder-1", specialty="implementation", preferred_model="claude-sonnet-5-5")
hive.register_worker("auditor-1", specialty="security", preferred_model="gemini-4-neon")

plan = hive.decompose_mission("SOX-404 multi-currency settlement ledger")
winner = hive.run_quadratic_vote(
    proposals=["sorted_lock_decimal", "optimistic_float64"],
    ballots={
        "sorted_lock_decimal": {"architect-1": 9, "coder-1": 4, "auditor-1": 9},
        "optimistic_float64": {"architect-1": -9, "coder-1": 1, "auditor-1": -16},
    },
)
print(winner.proposal_id, winner.quadratic_score)  # Power = sign(c) * sqrt(|c|)`;

const HIVE_TS_CODE = `import { NexosHive, NexosModelRouter } from "@nexos/sdk";

const hive = new NexosHive("cto-queen", new NexosModelRouter());
["architect-1", "coder-1", "auditor-1"].forEach((id) => hive.registerWorker(id));

// Cost C(v) = v^2 => Effective Vote Weight = sign(credits) * Math.sqrt(Math.abs(credits))
const tally = hive.quadraticTally([
  { proposal: "sorted_lock_decimal", credits: [9, 4, 9, 4] },
  { proposal: "optimistic_float64", credits: [-9, 1, -16, 4] },
]);
console.log("Winner:", tally[0]);`;

const MECHANISMS = [
  {
    icon: Crown,
    title: "1. Queen Decomposition",
    desc: "Splits complex goals into Architecture, Code, Audit, and QA tasks matched to the cheapest valid model.",
  },
  {
    icon: Vote,
    title: "2. Quadratic Voting C(v) = v²",
    desc: "Effective power scales as sign(v)·√|v|, preventing one runaway worker from bullying cautious specialists.",
  },
  {
    icon: Database,
    title: "3. HiveMemoryBank",
    desc: "Winning designs and signed audit receipts persist in shared memory so future missions start warm.",
  },
];

function quadraticScore(votes: { credits: number }[]) {
  return votes.reduce((acc, v) => acc + Math.sign(v.credits) * Math.sqrt(Math.abs(v.credits)), 0);
}

export default function HiveMindPage() {
  const [missionIdx, setMissionIdx] = useState(0);
  const [proposals, setProposals] = useState<Proposal[]>(() => cloneProposals(MISSIONS[0].proposals));
  const [lang, setLang] = useState<"python" | "typescript">("python");

  const mission = MISSIONS[missionIdx];

  const handleSelectMission = (idx: number) => {
    setMissionIdx(idx);
    setProposals(cloneProposals(MISSIONS[idx].proposals));
  };

  const handleResetBallots = () => {
    setProposals(cloneProposals(MISSIONS[missionIdx].proposals));
  };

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

  const scores = proposals.map((p) => ({
    id: p.id,
    title: p.title,
    score: quadraticScore(p.votes),
  }));
  const sortedScores = [...scores].sort((a, b) => b.score - a.score);
  const isTie =
    sortedScores.length > 1 && Math.abs(sortedScores[0].score - sortedScores[1].score) < 0.005;
  const winner = isTie ? null : sortedScores[0];

  return (
    <div className="pt-[108px]">
      {/* DARK HERO */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-14 pb-16 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0a0f1d] border border-[#7fc8ff]/40 font-mono text-[13px] text-[#7fc8ff]">
              <Crown className="w-4 h-4" /> nexos.hive · Hierarchical Consensus
            </div>
            <h1 className="font-display text-[42px] sm:text-[60px] font-extralight leading-[1.05] tracking-tight text-white">
              <span className="text-[#7fc8ff]">Hive-Minds</span> with Queen Planning &amp; Quadratic Voting
            </h1>
            <p className="text-[18px] text-[#cce9ff]/80 leading-relaxed">
              Pair a <strong className="text-white">Hive Queen Planner</strong> with multi-model specialists and resolve high-stakes disagreements via{" "}
              <strong className="text-[#7fc8ff]">Quadratic Voting</strong> so high-conviction consensus wins.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Launch Hive-Mind
              </Link>
              <a href="#quadratic-sim" className="btn-secondary-dark">
                Quadratic Voting Sim <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </a>
              <Link
                href="/docs/hive-mind"
                className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[13.5px] text-[#7fc8ff] hover:text-white transition-colors"
              >
                <BookOpen className="w-4 h-4" /> Read Full Hive-Mind &amp; Quadratic Math Docs →
              </Link>
            </div>
          </div>

          {/* 3 Minimal Mechanism Cards */}
          <div className="mt-11 grid grid-cols-1 md:grid-cols-3 gap-4">
            {MECHANISMS.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="rounded-xl bg-[#0a0f1d] border border-white/10 p-5 space-y-2">
                  <Icon className="w-5 h-5 text-[#7fc8ff]" />
                  <h2 className="font-display text-[18px] font-medium text-white">{c.title}</h2>
                  <p className="text-[14px] text-[#cce9ff]/75 leading-relaxed">{c.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE QUEEN DECOMPOSITION + QUADRATIC VOTING SIMULATOR */}
      <section id="quadratic-sim" className="scroll-mt-32 bg-[#080d18] text-[#e5f4ff] py-16 sm:py-20 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6 space-y-10">
          {/* Stage 1: Queen Decomposition */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#7fc8ff]">
                  Stage 1 · Queen Decomposition + Dynamic Model Routing
                </div>
                <h2 className="mt-1.5 font-display text-[30px] sm:text-[40px] font-extralight text-white">
                  Inspect how the Queen routes each specialist
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {MISSIONS.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMission(idx)}
                    className={`px-4 py-2 rounded-lg font-mono text-[12.5px] border transition-all ${
                      missionIdx === idx
                        ? "bg-[#006ddd] text-white border-[#7fc8ff] font-semibold"
                        : "bg-[#0a0f1d] text-[#cce9ff]/80 border-white/15 hover:border-[#7fc8ff]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#0a0f1d] border border-white/15 p-5 sm:p-6 space-y-5">
              <div className="rounded-xl bg-[#050811] border border-[#7fc8ff]/40 p-4 flex items-center gap-3">
                <Crown className="w-5 h-5 text-[#7fc8ff] shrink-0" />
                <div>
                  <div className="font-mono text-[11.5px] uppercase text-[#7fc8ff]">Active Queen Objective</div>
                  <div className="font-display text-[17px] font-medium text-white">{mission.goal}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {mission.subtasks.map((st) => (
                  <div key={st.role} className="rounded-xl bg-[#050811] border border-white/10 p-4 space-y-2">
                    <div className="flex items-center gap-2 font-display text-[16px] font-semibold text-white">
                      <Users className="w-4 h-4 text-[#7fc8ff]" /> {st.role} Worker
                    </div>
                    <div className="inline-block font-mono text-[11.5px] px-2 py-0.5 rounded bg-[#006ddd]/25 border border-[#006ddd]/50 text-[#99d3ff]">
                      {st.model}
                    </div>
                    <p className="text-[13.5px] text-[#cce9ff]/75 leading-relaxed">{st.task}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stage 2: Live Interactive Quadratic Voting Simulator */}
          <div className="space-y-5 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#a6f4c5]">
                  Stage 2 · Quadratic Ballot Tally · Power = sign(v) × √|v|
                </div>
                <h2 className="mt-1.5 font-display text-[30px] sm:text-[40px] font-extralight text-white">
                  Adjust vote credits (−25 to +25) &amp; watch consensus update
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetBallots}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0a0f1d] border border-white/15 hover:border-[#7fc8ff] font-mono text-[12.5px] text-[#cce9ff]/80 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" /> Reset Ballots
                </button>

                {isTie ? (
                  <div className="rounded-xl bg-[#006ddd]/20 border border-[#7fc8ff]/60 px-4 py-2.5 flex items-center gap-3">
                    <Scale className="w-5 h-5 text-[#7fc8ff]" />
                    <div>
                      <div className="font-mono text-[11px] uppercase text-[#7fc8ff]">Consensus Tie</div>
                      <div className="font-display text-[15px] font-semibold text-white">
                        Queen Tie-Breaker ({sortedScores[0].score.toFixed(2)} pts each)
                      </div>
                    </div>
                  </div>
                ) : (
                  winner && (
                    <div className="rounded-xl bg-[#027a48]/25 border border-[#027a48] px-4 py-2.5 flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#a6f4c5]" />
                      <div>
                        <div className="font-mono text-[11px] uppercase text-[#a6f4c5]">Consensus Winner</div>
                        <div className="font-display text-[15px] font-semibold text-white">
                          {winner.title} ({winner.score >= 0 ? "+" : ""}
                          {winner.score.toFixed(2)} pts)
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {proposals.map((prop) => {
                const totalScore = quadraticScore(prop.votes);
                const isWinner = !isTie && winner?.id === prop.id;
                return (
                  <div
                    key={prop.id}
                    className={`rounded-2xl border-2 p-6 space-y-5 transition-all ${
                      isTie
                        ? "bg-[#11192d] border-[#7fc8ff]/60"
                        : isWinner
                        ? "bg-[#161f34] border-[#7fc8ff] shadow-[0_0_28px_rgba(127,200,255,0.2)]"
                        : "bg-[#0a0f1d] border-[#2f4b68]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[12px] text-[#7fc8ff]">Proposed by {prop.modelUsed}</span>
                          {isTie && (
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#006ddd]/30 text-[#7fc8ff] uppercase font-semibold">
                              Tied
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-[21px] font-semibold text-white mt-0.5">{prop.title}</h3>
                        <p className="text-[14px] text-[#cce9ff]/75 mt-1">{prop.summary}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-[11.5px] text-[#cce9ff]/60">Score</div>
                        <div
                          className={`font-display text-[30px] font-semibold leading-none mt-1 tabular-nums ${
                            totalScore >= 0 ? "text-[#a6f4c5]" : "text-[#fda29b]"
                          }`}
                        >
                          {totalScore >= 0 ? `+${totalScore.toFixed(2)}` : totalScore.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {prop.votes.map((v, wIdx) => {
                        const power = Math.sign(v.credits) * Math.sqrt(Math.abs(v.credits));
                        const atMin = v.credits <= -25;
                        const atMax = v.credits >= 25;
                        return (
                          <div
                            key={v.worker}
                            className="flex items-center justify-between gap-3 rounded-xl bg-[#050811] border border-white/10 px-4 py-2.5"
                          >
                            <div>
                              <div className="font-mono text-[13.5px] text-white font-medium">{v.worker} Worker</div>
                              <div className="font-mono text-[12px] text-[#cce9ff]/65 tabular-nums">
                                Credits: {v.credits} → Power:{" "}
                                <span className={power >= 0 ? "text-[#a6f4c5]" : "text-[#fda29b]"}>
                                  {power >= 0 ? `+${power.toFixed(2)}` : power.toFixed(2)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={atMin}
                                onClick={() => adjustVote(prop.id, wIdx, -3)}
                                className="px-3 py-1 rounded bg-[#161f34] border border-[#2f4b68] hover:border-[#fda29b] font-mono text-[12.5px] text-[#fda29b] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-[#2f4b68] transition-opacity"
                              >
                                -3 cr
                              </button>
                              <button
                                type="button"
                                disabled={atMax}
                                onClick={() => adjustVote(prop.id, wIdx, 3)}
                                className="px-3 py-1 rounded bg-[#161f34] border border-[#2f4b68] hover:border-[#a6f4c5] font-mono text-[12.5px] text-[#a6f4c5] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-[#2f4b68] transition-opacity"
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
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-16 sm:py-20">
        <div className="max-w-[1340px] mx-auto px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[12.5px] uppercase tracking-widest text-[#006ddd] font-semibold">
                Nexos v2 SDK
              </div>
              <h2 className="font-display text-[32px] sm:text-[42px] font-light text-[#030710] mt-1">
                Embed Hive-Mind consensus in 12 lines
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/docs/hive-mind"
                className="font-mono text-[13.5px] font-semibold text-[#006ddd] hover:underline inline-flex items-center gap-1"
              >
                Read Full Hive-Mind &amp; Quadratic Math Docs →
              </Link>
              <div className="inline-flex rounded-lg border border-[#b2deff] bg-white p-1 font-mono text-[13px]">
                <button
                  type="button"
                  onClick={() => setLang("python")}
                  className={`px-3.5 py-1.5 rounded-md ${
                    lang === "python" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"
                  }`}
                >
                  Python
                </button>
                <button
                  type="button"
                  onClick={() => setLang("typescript")}
                  className={`px-3.5 py-1.5 rounded-md ${
                    lang === "typescript" ? "bg-[#030710] text-white font-semibold" : "text-[#030710]/70"
                  }`}
                >
                  TypeScript
                </button>
              </div>
            </div>
          </div>

          <CodeBlock
            language={lang}
            title={lang === "python" ? "hivemind_quadratic_consensus.py" : "hiveMindConsensus.ts"}
            code={lang === "python" ? HIVE_PYTHON_CODE : HIVE_TS_CODE}
          />

          <div className="rounded-2xl bg-[#030710] text-white p-8 sm:p-10 border border-white/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-[13px] text-[#7fc8ff]">
                <ShieldCheck className="w-4 h-4" /> Included in Growth Team ($159/seat annual), Scale &amp; Enterprise
              </div>
              <h3 className="font-display text-[28px] sm:text-[32px] font-light">
                Deploy your first Hive-Mind Cluster
              </h3>
              <p className="text-[15.5px] text-[#cce9ff]/75">
                Queen-Worker planning, Quadratic Voting guardrails, and persistent HiveMemoryBank in the Control Plane.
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
