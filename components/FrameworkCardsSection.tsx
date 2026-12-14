"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Link2, GitBranch, Network, Crown, Lock } from "lucide-react";

const COLLECTIVE_SYSTEMS = [
  {
    id: "swarms",
    slug: "/swarms",
    monoName: "nexos.swarm · CRDT + Work-Stealing",
    badge: "Flagship Feature · Decentralized P2P",
    title: "Decentralized Swarms with zero single point of failure",
    subtitle:
      "Leaderless peer-to-peer worker clusters synchronizing state via LWW-Element-Set CRDTs, gossip protocols, and automatic queue work-stealing over a 3.1 µs shared memory bus.",
    cta: "Explore Swarms",
    icon: Network,
    nodes: [
      { id: "n1", label: "Node Alpha (Idle)", x: 20, y: 24, info: "Detects neighbor backlog > 2 tasks and autonomously steals work from Node Beta in <1ms." },
      { id: "n2", label: "Node Beta (Hot)", x: 80, y: 24, info: "Sheds overflow tasks seamlessly without a central scheduler bottleneck." },
      { id: "crdt", label: "CRDT Gossip Mesh", x: 50, y: 52, info: "Conflict-free LWW-Element-Set converges all agent discoveries deterministically across partitions.", center: true },
      { id: "n3", label: "Node Gamma", x: 22, y: 80, info: "Merges verified engrams and reflex cache keys automatically via fanout gossip." },
      { id: "n4", label: "Node Delta", x: 78, y: 80, info: "Survives node crashes with zero lost state — peers absorb its pending queue instantly." },
    ],
  },
  {
    id: "hivemind",
    slug: "/hive-mind",
    monoName: "nexos.hive · Queen-Worker + C(v)=v²",
    badge: "Flagship Feature · Collective Consensus",
    title: "Hive-Minds with Quadratic Voting consensus",
    subtitle:
      "Hierarchical Queen decomposition into Architecture, Implementation, and Security specialists — resolving architectural trade-offs with mathematical Quadratic Voting C(v)=v² so no single noisy worker hijacks consensus.",
    cta: "Explore Hive-Minds",
    icon: Crown,
    nodes: [
      { id: "queen", label: "Hive Queen Planner", x: 50, y: 18, info: "Decomposes complex goals into parallel Architecture, Code, and Security Audit subtasks.", center: true },
      { id: "w1", label: "Architect · Opus 5.5", x: 18, y: 52, info: "Routed to flagship Claude Opus 5.5 / Gemini 4 Carbon for high-stakes system design." },
      { id: "w2", label: "Coder · Sonnet 5.5", x: 50, y: 52, info: "Routed to Claude Sonnet 5.5 ($2/$10) for crisp implementation at half the token rate." },
      { id: "w3", label: "Auditor · Hydrogen", x: 82, y: 52, info: "Routed to Gemini 4 Hydrogen ($1.50/$7.50) for high-volume static & schema verification." },
      { id: "qv", label: "Quadratic Vote Tally", x: 50, y: 84, info: "Tallies weighted votes via sign(v)*sqrt(|v|) and writes winning pattern to HiveMemoryBank." },
    ],
  },
];

const FRAMEWORKS = [
  {
    id: "deepagents",
    slug: "/deep-agents",
    monoName: "deepagents",
    title: "Build intelligent agents for open-ended work",
    subtitle: "For highly autonomous, long-horizon self-evolving agents",
    cta: "Explore deepagents",
    icon: Layers,
    nodes: [
      { id: "plan", label: "HTN Planner", x: 18, y: 24, info: "Decomposes multi-hour prompts into verified sub-task DAGs." },
      { id: "sub", label: "Sub Agents", x: 76, y: 24, info: "Spawns isolated specialist workers over Zero-Copy Memory Bus." },
      { id: "core", label: "deep agents", x: 50, y: 50, info: "Self-evolving harness with EWC memory consolidation & obstacle guard.", center: true },
      { id: "fs", label: "Ephemeral FS", x: 18, y: 76, info: "Per-task workspace sliced cleanly and scrubbed 100% upon completion." },
      { id: "sys", label: "Causal Guard", x: 76, y: 76, info: "Anticipates edge-case failures ahead of time before LLM execution." },
    ],
  },
  {
    id: "langchain",
    slug: "/langchain",
    monoName: "nexos-core / langchain",
    title: "Quick start agents with any model provider",
    subtitle: "For building model-agnostic agents fast with Neural Mesh middleware",
    cta: "Explore langchain",
    icon: Link2,
    nodes: [
      { id: "req", label: "Request", x: 50, y: 16, info: "Incoming task routed in <1ms via Dynamic Complexity Router." },
      { id: "mod", label: "Gemini 4 / Claude 5.5", x: 50, y: 46, info: "Automatically picks Hydrogen, Sonnet 5.5, Neon, Carbon, or Opus 5.5 per turn.", center: true },
      { id: "act", label: "Action", x: 22, y: 62, info: "Structured tool invocation with schema self-healing." },
      { id: "obs", label: "Observation", x: 76, y: 62, info: "Verified execution receipts fed back into Hebbian router weights." },
      { id: "tls", label: "Scoped Tools", x: 22, y: 84, info: "Dynamic tool slicing strips 64%+ of monolithic schema bloat." },
      { id: "res", label: "Result", x: 76, y: 84, info: "Consolidated as a reusable Cognitive Engram for 0-token future recall." },
    ],
  },
  {
    id: "langgraph",
    slug: "/langgraph",
    monoName: "nexos-graph / langgraph",
    title: "Build reliable agents with low-level control",
    subtitle: "For production stateful agents requiring determinism & checkpoints",
    cta: "Explore langgraph",
    icon: GitBranch,
    nodes: [
      { id: "n1", label: "Node 1: Plan", x: 50, y: 18, info: "Deterministic state transition with durable PostgreSQL checkpoint." },
      { id: "st", label: "Start", x: 16, y: 50, info: "Typed state schema entry with automatic thread persistence." },
      { id: "n2", label: "Node 2: Verify", x: 50, y: 50, info: "Executes formal unit/invariant checks & human-in-the-loop gates.", center: true },
      { id: "en", label: "End", x: 84, y: 50, info: "Commits final state & broadcasts distilled engram to agent swarm." },
      { id: "n3", label: "Node 3: Heal", x: 50, y: 82, info: "Autonomous fault rollback & counterfactual retry loop on error." },
    ],
  },
];

export function FrameworkCardsSection() {
  const [activeInfo, setActiveInfo] = useState<Record<string, string>>({
    swarms: "Hover or click any swarm node above to inspect P2P work-stealing & CRDT gossip sync.",
    hivemind: "Hover or click any Hive-Mind stage above to inspect Queen decomposition & quadratic voting.",
    deepagents: "Hover or click any node above to inspect how Deep Agents executes long-horizon tasks.",
    langchain: "Hover or click any node above to trace model-agnostic execution with Dynamic LLM Routing.",
    langgraph: "Hover or click any node above to inspect cyclic state transitions and rollback healing.",
  });

  return (
    <section
      data-light-bg="true"
      className="bg-[#f2faff] text-[#030710] py-24 sm:py-28 border-t border-[#dae1e6]"
    >
      <div className="max-w-[1340px] mx-auto px-6">
        {/* FLAGSHIP SWARMS & HIVE-MINDS HEADER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold mb-3">
              <Network className="w-4 h-4" /> Collective Agent Intelligence
            </div>
            <h2 className="font-display text-[40px] sm:text-[56px] font-light leading-[1.06] tracking-tight text-[#030710]">
              Swarms &amp; Hive-Minds
              <br />
              built for production scale
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[18px] text-[#030710]/80 leading-relaxed">
              Go beyond single-threaded chatbots. Deploy leaderless{" "}
              <strong className="font-semibold text-[#006ddd]">CRDT Swarms</strong> for massive throughput or{" "}
              <strong className="font-semibold text-[#006ddd]">Quadratic-Voting Hive-Minds</strong> for mission-critical consensus — natively in the Nexos Python &amp; TypeScript SDK.
            </p>
          </div>
        </div>

        {/* 2 LARGE INTERACTIVE SWARMS & HIVE-MINDS CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
          {COLLECTIVE_SYSTEMS.map((sys) => {
            const Icon = sys.icon;
            return (
              <div
                key={sys.id}
                className="rounded-2xl bg-white border-2 border-[#b2deff] p-6 sm:p-7 shadow-[0_14px_40px_rgba(0,109,221,0.08)] flex flex-col justify-between"
              >
                <div>
                  {/* Interactive Dark Topology Canvas */}
                  <div className="relative rounded-xl bg-[#090f1d] border border-[#2f4b68] p-5 h-[300px] overflow-hidden shadow-inner">
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {sys.id === "swarms" ? (
                        <>
                          <line x1="20" y1="24" x2="80" y2="24" stroke="#7fc8ff" strokeWidth="0.9" strokeDasharray="3 2" />
                          <line x1="20" y1="24" x2="50" y2="52" stroke="#7fc8ff" strokeWidth="0.8" />
                          <line x1="80" y1="24" x2="50" y2="52" stroke="#7fc8ff" strokeWidth="0.8" />
                          <line x1="22" y1="80" x2="50" y2="52" stroke="#7fc8ff" strokeWidth="0.8" />
                          <line x1="78" y1="80" x2="50" y2="52" stroke="#7fc8ff" strokeWidth="0.8" />
                          <line x1="22" y1="80" x2="78" y2="80" stroke="#40668d" strokeWidth="0.7" strokeDasharray="2 2" />
                        </>
                      ) : (
                        <>
                          <path d="M 50 18 L 18 52 L 50 84" fill="none" stroke="#7fc8ff" strokeWidth="0.8" strokeDasharray="2 2" />
                          <path d="M 50 18 L 50 52 L 50 84" fill="none" stroke="#7fc8ff" strokeWidth="0.9" />
                          <path d="M 50 18 L 82 52 L 50 84" fill="none" stroke="#7fc8ff" strokeWidth="0.8" strokeDasharray="2 2" />
                        </>
                      )}
                    </svg>

                    {sys.nodes.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        onMouseEnter={() => setActiveInfo((prev) => ({ ...prev, [sys.id]: `${node.label}: ${node.info}` }))}
                        onClick={() => setActiveInfo((prev) => ({ ...prev, [sys.id]: `${node.label}: ${node.info}` }))}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg font-mono text-[11px] sm:text-[13.5px] font-medium whitespace-nowrap transition-all ${
                          node.center
                            ? "bg-[#161f34] border-2 border-[#7fc8ff] text-white shadow-[0_0_24px_rgba(127,200,255,0.4)]"
                            : "bg-[#b2deff] text-[#030710] hover:bg-white hover:scale-105 shadow-md"
                        }`}
                      >
                        {node.label}
                      </button>
                    ))}
                  </div>

                  {/* Interactive Inspector Strip */}
                  <div className="mt-3 rounded-lg bg-[#f2faff] border border-[#b2deff] px-4 py-3 text-[14px] text-[#030710]/90 min-h-[58px] flex items-center">
                    {activeInfo[sys.id]}
                  </div>

                  {/* Header + Copy */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-lg bg-[#030710] text-[#7fc8ff] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="font-mono text-[14px] font-semibold text-[#030710]">{sys.monoName}</span>
                    </div>
                    <span className="font-mono text-[12px] px-2.5 py-1 rounded-full bg-[#e5f4ff] text-[#006ddd] font-semibold border border-[#b2deff]">
                      {sys.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[28px] sm:text-[32px] font-normal leading-[1.15] tracking-tight text-[#030710]">
                    {sys.title}
                  </h3>
                  <p className="mt-2.5 text-[15.5px] text-[#030710]/75 leading-relaxed">{sys.subtitle}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#e5f4ff] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={sys.slug}
                    className="inline-flex items-center gap-2 font-mono text-[14.5px] text-[#006ddd] hover:text-[#030710] font-semibold"
                  >
                    {sys.cta} &amp; Live Simulator <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 font-mono text-[13px] px-3 py-1.5 rounded-md bg-[#030710] text-[#7fc8ff] hover:bg-[#161f34]"
                  >
                    <Lock className="w-3.5 h-3.5" /> Deploy in Dashboard
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* OPEN SOURCE FRAMEWORKS SUB-HEADER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 pt-10 border-t border-[#dae1e6]">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[36px] sm:text-[48px] font-light leading-[1.08] tracking-tight text-[#030710]">
              Plus full open-source framework compatibility
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[17px] text-[#030710]/80 leading-relaxed">
              Accelerate Deep Agents, LangChain, and LangGraph with drop-in{" "}
              <strong className="font-semibold text-[#006ddd]">Neural Mesh</strong> shared memory and Dynamic LLM Routing.
            </p>
          </div>
        </div>

        {/* 3 Interactive Large-Text Dark Diagram Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {FRAMEWORKS.map((fw) => {
            const Icon = fw.icon;
            return (
              <div key={fw.id} className="flex flex-col">
                <div className="relative rounded-xl bg-[#090f1d] border border-[#2f4b68] p-5 h-[290px] overflow-hidden shadow-lg">
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {fw.id === "deepagents" && (
                      <>
                        <path d="M 18 24 C 35 24, 38 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                        <path d="M 76 24 C 62 24, 60 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                        <path d="M 18 76 C 35 76, 38 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                        <path d="M 76 76 C 62 76, 60 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                      </>
                    )}
                    {fw.id === "langchain" && (
                      <>
                        <line x1="50" y1="16" x2="50" y2="46" stroke="#7fc8ff" strokeWidth="0.8" />
                        <path d="M 50 46 L 22 62 L 22 84" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                        <path d="M 50 46 L 76 62 L 76 84" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                        <line x1="22" y1="84" x2="76" y2="62" stroke="#40668d" strokeWidth="0.6" />
                      </>
                    )}
                    {fw.id === "langgraph" && (
                      <>
                        <path d="M 16 50 L 50 50 L 84 50" fill="none" stroke="#7fc8ff" strokeWidth="0.8" />
                        <path d="M 16 50 C 16 18, 30 18, 50 18 C 70 18, 84 18, 84 50" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                        <path d="M 16 50 C 16 82, 30 82, 50 82 C 70 82, 84 82, 84 50" fill="none" stroke="#7fc8ff" strokeWidth="0.7" strokeDasharray="2 2" />
                      </>
                    )}
                  </svg>

                  {fw.nodes.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onMouseEnter={() => setActiveInfo((prev) => ({ ...prev, [fw.id]: `${node.label}: ${node.info}` }))}
                      onClick={() => setActiveInfo((prev) => ({ ...prev, [fw.id]: `${node.label}: ${node.info}` }))}
                      style={{ left: `${node.x}%`, top: `${node.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 sm:px-3.5 py-1.5 rounded-md font-mono text-[11.5px] sm:text-[13.5px] font-medium whitespace-nowrap transition-all ${
                        node.center
                          ? "bg-[#161f34] border-2 border-[#7fc8ff] text-white shadow-[0_0_20px_rgba(127,200,255,0.35)]"
                          : "bg-[#b2deff] text-[#030710] hover:bg-white hover:scale-105 shadow-md"
                      }`}
                    >
                      {node.label}
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 rounded-lg bg-white border border-[#b2deff] px-4 py-2.5 text-[13.5px] text-[#030710]/85 min-h-[54px] flex items-center">
                  {activeInfo[fw.id]}
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-[#030710] text-[#7fc8ff] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="font-mono text-[15px] font-medium text-[#030710]">{fw.monoName}</span>
                </div>

                <h3 className="mt-4 font-display text-[28px] font-normal leading-[1.18] tracking-tight text-[#030710]">
                  {fw.title}
                </h3>
                <p className="mt-2.5 text-[15.5px] text-[#030710]/70">{fw.subtitle}</p>
                <Link
                  href={fw.slug}
                  className="mt-5 inline-flex items-center gap-2 font-mono text-[14.5px] text-[#030710] hover:text-[#006ddd] font-medium"
                >
                  {fw.cta} <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
