"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Link2, GitBranch } from "lucide-react";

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
      { id: "req", label: "Request", x: 50, y: 16, info: "Incoming task routed in <1ms via Hierarchical Domain Gating." },
      { id: "mod", label: "Any LLM", x: 50, y: 46, info: "Drop-in support for OpenAI, Anthropic, Gemini, Qwen, Llama & Ollama.", center: true },
      { id: "act", label: "Action", x: 22, y: 62, info: "Structured tool invocation with schema self-healing." },
      { id: "obs", label: "Observation", x: 76, y: 62, info: "Verified execution receipts fed back into Hebbian router weights." },
      { id: "tls", label: "Scoped Tools", x: 22, y: 84, info: "Dynamic tool slicing strips 75% of monolithic schema bloat." },
      { id: "res", label: "Result", x: 76, y: 84, info: "Consolidated as a reusable Cognitive Engram for sub-5ms future recall." },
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
    deepagents: "Hover or click any node above to inspect how Deep Agents executes long-horizon tasks.",
    langchain: "Hover or click any node above to trace model-agnostic execution with Neural Mesh slicing.",
    langgraph: "Hover or click any node above to inspect cyclic state transitions and rollback healing.",
  });

  return (
    <section
      data-light-bg="true"
      className="bg-[#f2faff] text-[#030710] py-24 sm:py-28 border-t border-[#dae1e6]"
    >
      <div className="max-w-[1340px] mx-auto px-6">
        {/* Section Header matching langchain.com exact grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[40px] sm:text-[56px] font-light leading-[1.06] tracking-tight text-[#030710]">
              Build with our open
              <br />
              source frameworks
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[18px] text-[#030710]/80 leading-relaxed">
              Build agents fast with any model provider — and accelerate every framework with drop-in{" "}
              <strong className="font-semibold text-[#006ddd]">Neural Mesh</strong> shared memory and ephemeral harnesses.
            </p>
          </div>
        </div>

        {/* 3 Interactive Large-Text Dark Diagram Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {FRAMEWORKS.map((fw) => {
            const Icon = fw.icon;
            return (
              <div key={fw.id} className="flex flex-col">
                {/* Interactive Dark Diagram Canvas */}
                <div className="relative rounded-xl bg-[#090f1d] border border-[#2f4b68] p-5 h-[290px] overflow-hidden shadow-lg">
                  {/* Connecting Dotted SVG Lines */}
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

                  {/* Interactive High-Contrast Large Pills (14px legible text!) */}
                  {fw.nodes.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onMouseEnter={() => setActiveInfo((prev) => ({ ...prev, [fw.id]: `${node.label}: ${node.info}` }))}
                      onClick={() => setActiveInfo((prev) => ({ ...prev, [fw.id]: `${node.label}: ${node.info}` }))}
                      style={{ left: `${node.x}%`, top: `${node.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-md font-mono text-[13.5px] font-medium whitespace-nowrap transition-all ${
                        node.center
                          ? "bg-[#161f34] border-2 border-[#7fc8ff] text-white shadow-[0_0_20px_rgba(127,200,255,0.35)]"
                          : "bg-[#b2deff] text-[#030710] hover:bg-white hover:scale-105 shadow-md"
                      }`}
                    >
                      {node.label}
                    </button>
                  ))}
                </div>

                {/* Live Interactive Node Inspector Strip */}
                <div className="mt-2.5 rounded-lg bg-white border border-[#b2deff] px-4 py-2.5 text-[13.5px] text-[#030710]/85 min-h-[54px] flex items-center">
                  {activeInfo[fw.id]}
                </div>

                {/* Framework Title, Copy & Deep Link */}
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
