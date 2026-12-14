"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Link2, GitBranch, Network, Crown } from "lucide-react";

const COLLECTIVE_SYSTEMS = [
  {
    id: "swarms",
    slug: "/swarms",
    monoName: "nexos.swarm",
    title: "Decentralized Swarms",
    subtitle: "Leaderless P2P work-stealing clusters synced via CRDT gossip over a 3.1 µs bus.",
    cta: "Try Swarm Simulator",
    icon: Network,
    nodes: [
      { id: "n1", label: "Alpha", x: 22, y: 22, info: "Idle peer automatically steals overflow work from Beta in < 1 ms." },
      { id: "n2", label: "Beta · Hot", x: 78, y: 22, info: "Sheds queued tasks seamlessly with zero central scheduler bottleneck." },
      { id: "crdt", label: "CRDT Gossip Mesh", x: 50, y: 51, info: "LWW-Element-Set converges discoveries deterministically across partitions.", center: true },
      { id: "n3", label: "Gamma", x: 22, y: 80, info: "Broadcasts verified engrams and reflex cache keys automatically." },
      { id: "n4", label: "Delta", x: 78, y: 80, info: "Survives node crashes with zero lost tasks — peers absorb its queue." },
    ],
  },
  {
    id: "hivemind",
    slug: "/hive-mind",
    monoName: "nexos.hive",
    title: "Quadratic Hive-Minds",
    subtitle: "Queen decomposition paired with C(v)=v² voting so specialists reach optimal consensus.",
    cta: "Try Hive-Mind Voting",
    icon: Crown,
    nodes: [
      { id: "queen", label: "Hive Queen", x: 50, y: 18, info: "Decomposes complex missions into parallel Architecture, Code & Audit tracks.", center: true },
      { id: "w1", label: "Architect", x: 20, y: 51, info: "Claude Opus 5.5 / Gemini 4 Carbon — high-stakes system design." },
      { id: "w2", label: "Coder", x: 50, y: 51, info: "Claude Sonnet 5.5 ($2/$10) — crisp implementation at half the rate." },
      { id: "w3", label: "Auditor", x: 80, y: 51, info: "Gemini 4 Hydrogen ($1.50/$7.50) — high-volume static & schema verification." },
      { id: "qv", label: "C(v)=v² Tally", x: 50, y: 84, info: "Weights consensus by sign(v)·√|v| and saves winning engram to HiveMemory." },
    ],
  },
];

const FRAMEWORKS = [
  {
    id: "deepagents",
    slug: "/deep-agents",
    monoName: "deepagents",
    title: "Autonomous long-horizon agents",
    subtitle: "Self-evolving harnesses with EWC memory and causal guards.",
    cta: "Explore deepagents",
    icon: Layers,
    nodes: [
      { id: "plan", label: "Planner", x: 22, y: 24, info: "Decomposes multi-hour goals into verified task DAGs." },
      { id: "sub", label: "Subagents", x: 78, y: 24, info: "Spawns isolated specialist workers over Zero-Copy Bus." },
      { id: "core", label: "deepagents", x: 50, y: 50, info: "Self-evolving harness with EWC consolidation & obstacle guard.", center: true },
      { id: "fs", label: "Ephemeral FS", x: 22, y: 76, info: "Per-task workspace sliced cleanly and scrubbed on exit." },
      { id: "sys", label: "Causal Guard", x: 78, y: 76, info: "Intercepts edge-case hazards before LLM execution." },
    ],
  },
  {
    id: "langchain",
    slug: "/langchain",
    monoName: "nexos-core",
    title: "Model-agnostic fast start",
    subtitle: "Drop-in Neural Mesh middleware for any LangChain stack.",
    cta: "Explore langchain",
    icon: Link2,
    nodes: [
      { id: "req", label: "Request", x: 50, y: 18, info: "Routed in < 1 ms via Dynamic Complexity Router." },
      { id: "mod", label: "Dynamic Router", x: 50, y: 48, info: "Auto-selects Hydrogen, Sonnet 5.5, Neon, or Astra per turn.", center: true },
      { id: "act", label: "Tools", x: 24, y: 78, info: "Dynamic tool slicing strips 64%+ of schema bloat." },
      { id: "res", label: "Engram", x: 76, y: 78, info: "Distilled as a 0-token reusable Cognitive Engram." },
    ],
  },
  {
    id: "langgraph",
    slug: "/langgraph",
    monoName: "nexos-graph",
    title: "Deterministic cyclic graphs",
    subtitle: "Checkpointed stateful execution with fault rollback.",
    cta: "Explore langgraph",
    icon: GitBranch,
    nodes: [
      { id: "n1", label: "Plan", x: 50, y: 18, info: "Deterministic state transition with PostgreSQL checkpoint." },
      { id: "st", label: "Start", x: 18, y: 50, info: "Typed state schema with thread persistence." },
      { id: "n2", label: "Verify", x: 50, y: 50, info: "Executes formal unit & invariant gates.", center: true },
      { id: "en", label: "End", x: 82, y: 50, info: "Commits final state & broadcasts verified engram." },
      { id: "n3", label: "Heal", x: 50, y: 82, info: "Autonomous rollback & counterfactual retry loop." },
    ],
  },
];

export function FrameworkCardsSection() {
  const [activeInfo, setActiveInfo] = useState<Record<string, string>>({
    swarms: "Select any node to inspect P2P work-stealing & CRDT gossip.",
    hivemind: "Select any node to inspect Queen decomposition & quadratic voting.",
    deepagents: "Select any node to inspect long-horizon autonomous execution.",
    langchain: "Select any node to trace drop-in Dynamic LLM Routing.",
    langgraph: "Select any node to inspect cyclic checkpoints & rollback.",
  });

  const handleInspect = (groupId: string, label: string, info: string) => {
    setActiveInfo((prev) => ({ ...prev, [groupId]: `${label} — ${info}` }));
  };

  return (
    <section
      data-light-bg="true"
      className="bg-[#f2faff] text-[#030710] py-24 sm:py-28 border-t border-[#dae1e6]"
    >
      <div className="max-w-[1340px] mx-auto px-6">
        {/* Minimalist Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#006ddd] font-semibold mb-3">
              Collective Intelligence
            </div>
            <h2 className="font-display text-[38px] sm:text-[52px] font-extralight leading-[1.06] tracking-tight text-[#030710]">
              Swarms &amp; Hive-Minds,
              <br />
              built for scale.
            </h2>
          </div>
          <p className="max-w-md text-[16.5px] text-[#030710]/70 leading-relaxed">
            Move beyond single-threaded prompts with leaderless CRDT clusters and quadratic-voting specialist teams.
          </p>
        </div>

        {/* 2 Airy Flagship Interactive Architecture Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
          {COLLECTIVE_SYSTEMS.map((sys) => {
            const Icon = sys.icon;
            return (
              <div
                key={sys.id}
                className="group rounded-2xl bg-white border border-[#cfe5f7] hover:border-[#7fc8ff] p-6 sm:p-7 shadow-[0_10px_36px_rgba(0,109,221,0.06)] transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Animated Dark Topology Canvas — Zero Node Overlap */}
                  <div className="relative rounded-xl bg-[#070c18] border border-[#233a54] p-4 h-[280px] overflow-hidden">
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      {sys.id === "swarms" ? (
                        <>
                          <path id="sw-top" d="M 22 22 L 78 22" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2.5 2" opacity="0.7" />
                          <path id="sw-tl" d="M 22 22 L 50 51" fill="none" stroke="#7fc8ff" strokeWidth="0.7" opacity="0.8" />
                          <path id="sw-tr" d="M 78 22 L 50 51" fill="none" stroke="#7fc8ff" strokeWidth="0.7" opacity="0.8" />
                          <path id="sw-bl" d="M 22 80 L 50 51" fill="none" stroke="#7fc8ff" strokeWidth="0.7" opacity="0.8" />
                          <path id="sw-br" d="M 78 80 L 50 51" fill="none" stroke="#7fc8ff" strokeWidth="0.7" opacity="0.8" />
                          <line x1="22" y1="80" x2="78" y2="80" stroke="#40668d" strokeWidth="0.55" strokeDasharray="2 2" opacity="0.6" />
                          {/* Live Synaptic Pulse Packets */}
                          <circle r="1.2" fill="#a6f4c5">
                            <animateMotion dur="2.6s" repeatCount="indefinite" path="M 78 22 L 22 22" />
                          </circle>
                          <circle r="1.1" fill="#7fc8ff">
                            <animateMotion dur="3.1s" repeatCount="indefinite" path="M 22 80 L 50 51 L 78 80" />
                          </circle>
                        </>
                      ) : (
                        <>
                          <path d="M 50 18 L 20 51 L 50 84" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                          <path d="M 50 18 L 50 51 L 50 84" fill="none" stroke="#7fc8ff" strokeWidth="0.75" opacity="0.85" />
                          <path d="M 50 18 L 80 51 L 50 84" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                          <circle r="1.2" fill="#7fc8ff">
                            <animateMotion dur="2.8s" repeatCount="indefinite" path="M 50 18 L 20 51 L 50 84" />
                          </circle>
                          <circle r="1.2" fill="#a6f4c5">
                            <animateMotion dur="2.4s" repeatCount="indefinite" path="M 50 18 L 80 51 L 50 84" />
                          </circle>
                        </>
                      )}
                    </svg>

                    {sys.nodes.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        onMouseEnter={() => handleInspect(sys.id, node.label, node.info)}
                        onFocus={() => handleInspect(sys.id, node.label, node.info)}
                        onClick={() => handleInspect(sys.id, node.label, node.info)}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 sm:px-3.5 py-1.5 rounded-lg font-mono text-[11px] sm:text-[12.5px] font-medium whitespace-nowrap transition-all ${
                          node.center
                            ? "bg-[#121c31] border border-[#7fc8ff] text-white shadow-[0_0_24px_rgba(127,200,255,0.35)]"
                            : "bg-[#e5f4ff] text-[#030710] hover:bg-white hover:scale-105 shadow-md"
                        }`}
                      >
                        {node.label}
                      </button>
                    ))}
                  </div>

                  {/* Minimalist Live Node Inspector */}
                  <div
                    aria-live="polite"
                    className="mt-3 rounded-lg bg-[#f2faff] border border-[#dcecf9] px-3.5 py-2.5 text-[13px] text-[#030710]/80 min-h-[46px] flex items-center"
                  >
                    {activeInfo[sys.id]}
                  </div>

                  {/* Clean Card Copy */}
                  <div className="mt-5 flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#030710] text-[#7fc8ff] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-[12.5px] text-[#006ddd] font-medium">{sys.monoName}</span>
                  </div>

                  <h3 className="mt-3 font-display text-[26px] sm:text-[30px] font-normal leading-tight tracking-tight text-[#030710]">
                    {sys.title}
                  </h3>
                  <p className="mt-2 text-[15px] text-[#030710]/70 leading-relaxed">{sys.subtitle}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#e8f2fa] flex items-center justify-between">
                  <Link
                    href={sys.slug}
                    className="inline-flex items-center gap-1.5 font-mono text-[13.5px] text-[#006ddd] hover:text-[#030710] font-semibold transition-colors"
                  >
                    {sys.cta} <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/pricing"
                    className="font-mono text-[12.5px] text-[#030710]/55 hover:text-[#030710] transition-colors"
                  >
                    View Plans →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* OPEN SOURCE FRAMEWORKS SUB-HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pt-10 border-t border-[#dae1e6]">
          <h3 className="font-display text-[30px] sm:text-[40px] font-extralight leading-tight tracking-tight text-[#030710]">
            Native to every open-source agent framework.
          </h3>
          <p className="text-[15px] text-[#030710]/65 max-w-md">
            Drop-in Neural Mesh memory and dynamic routing for Deep Agents, LangChain, and LangGraph.
          </p>
        </div>

        {/* 3 Sleek Interactive Framework Diagram Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {FRAMEWORKS.map((fw) => {
            const Icon = fw.icon;
            return (
              <div
                key={fw.id}
                className="rounded-2xl bg-white border border-[#dcecf9] hover:border-[#7fc8ff] p-5 shadow-[0_6px_24px_rgba(3,7,16,0.04)] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative rounded-xl bg-[#070c18] border border-[#233a54] p-4 h-[235px] overflow-hidden">
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      {fw.id === "deepagents" && (
                        <>
                          <path d="M 22 24 C 36 24, 38 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                          <path d="M 78 24 C 64 24, 62 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                          <path d="M 22 76 C 36 76, 38 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                          <path d="M 78 76 C 64 76, 62 50, 50 50" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                        </>
                      )}
                      {fw.id === "langchain" && (
                        <>
                          <line x1="50" y1="18" x2="50" y2="48" stroke="#7fc8ff" strokeWidth="0.75" opacity="0.8" />
                          <path d="M 50 48 L 24 78" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                          <path d="M 50 48 L 76 78" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.75" />
                        </>
                      )}
                      {fw.id === "langgraph" && (
                        <>
                          <path d="M 18 50 L 50 50 L 82 50" fill="none" stroke="#7fc8ff" strokeWidth="0.75" opacity="0.85" />
                          <path d="M 18 50 C 18 18, 32 18, 50 18 C 68 18, 82 18, 82 50" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.7" />
                          <path d="M 18 50 C 18 82, 32 82, 50 82 C 68 82, 82 82, 82 50" fill="none" stroke="#7fc8ff" strokeWidth="0.65" strokeDasharray="2 2" opacity="0.7" />
                        </>
                      )}
                    </svg>

                    {fw.nodes.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        onMouseEnter={() => handleInspect(fw.id, node.label, node.info)}
                        onFocus={() => handleInspect(fw.id, node.label, node.info)}
                        onClick={() => handleInspect(fw.id, node.label, node.info)}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md font-mono text-[11px] font-medium whitespace-nowrap transition-all ${
                          node.center
                            ? "bg-[#121c31] border border-[#7fc8ff] text-white shadow-[0_0_18px_rgba(127,200,255,0.3)]"
                            : "bg-[#e5f4ff] text-[#030710] hover:bg-white hover:scale-105"
                        }`}
                      >
                        {node.label}
                      </button>
                    ))}
                  </div>

                  <div
                    aria-live="polite"
                    className="mt-2.5 rounded-lg bg-[#f2faff] border border-[#e4f0fa] px-3 py-2 text-[12.5px] text-[#030710]/75 min-h-[42px] flex items-center"
                  >
                    {activeInfo[fw.id]}
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#030710] text-[#7fc8ff] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-[13px] font-medium text-[#006ddd]">{fw.monoName}</span>
                  </div>

                  <h4 className="mt-3 font-display text-[22px] font-normal leading-snug tracking-tight text-[#030710]">
                    {fw.title}
                  </h4>
                  <p className="mt-1.5 text-[14px] text-[#030710]/65 leading-relaxed">{fw.subtitle}</p>
                </div>

                <Link
                  href={fw.slug}
                  className="mt-5 pt-3 border-t border-[#eef5fb] inline-flex items-center gap-1.5 font-mono text-[13px] text-[#030710] hover:text-[#006ddd] font-medium transition-colors"
                >
                  {fw.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
