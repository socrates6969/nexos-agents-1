"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Network,
  Zap,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
  Plus,
  Lock,
  ArrowUpRight,
  Cpu,
  CheckCircle2,
  GitMerge,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";

interface SimNode {
  id: string;
  label: string;
  role: string;
  queue: string[];
  crdtVersion: number;
  status: "active" | "stealing" | "offline";
  completed: number;
}

const INITIAL_NODES: SimNode[] = [
  {
    id: "node-alpha",
    label: "Node Alpha",
    role: "Payments Verifier",
    queue: ["reconcile_inv_8821"],
    crdtVersion: 14,
    status: "active",
    completed: 42,
  },
  {
    id: "node-beta",
    label: "Node Beta",
    role: "AST Code Patcher",
    queue: ["audit_pr_412", "lint_auth_mw", "verify_lock_order", "gen_pytest_suite"],
    crdtVersion: 14,
    status: "active",
    completed: 39,
  },
  {
    id: "node-gamma",
    label: "Node Gamma",
    role: "SOX Compliance",
    queue: [],
    crdtVersion: 13,
    status: "active",
    completed: 51,
  },
  {
    id: "node-delta",
    label: "Node Delta",
    role: "Incident Triage",
    queue: ["triage_p1_redis"],
    crdtVersion: 14,
    status: "active",
    completed: 47,
  },
];

const SWARM_PYTHON_CODE = `from nexos_sdk import NexosSwarm, NexosModelRouter

# 1. Spin up a leaderless 4-node P2P CRDT Swarm backed by Dynamic Frontier Routing
router = NexosModelRouter()
swarm = NexosSwarm(cluster_id="finops-prod-swarm", router=router)

for i in range(4):
    swarm.add_node(f"worker-{i}", capabilities=["code", "audit", "sql"])

# 2. Enqueue bursty workload — idle peers automatically steal tasks from hot queues
swarm.dispatch_batch([
    {"task": "Classify 12,000 Stripe disputes", "complexity": "easy"},      # -> Gemini 4 Hydrogen ($1.50/1M)
    {"task": "Refactor settlement idempotency lock", "complexity": "med"},  # -> Claude Sonnet 5.5 ($2/1M)
    {"task": "Formal ASC-606 SOX revenue audit", "complexity": "hard"},     # -> Claude Opus 5.5 ($4/1M)
])

# 3. Run P2P gossip round (LWW-Element-Set CRDT) — converges all engrams in < 2ms
report = swarm.tick_and_converge()
print(f"Tasks stolen: {report.tasks_stolen} | CRDT keys converged: {report.crdt_keys}")`;

const SWARM_TS_CODE = `import { NexosSwarm, NexosModelRouter } from "@nexos/sdk";

// Leaderless P2P Swarm with LWW-Element-Set CRDT + Dynamic Frontier Routing
const router = new NexosModelRouter({ enableReflexCache: true });
const swarm = new NexosSwarm("finops-prod-swarm", router);

swarm.addNode("node-alpha");
swarm.addNode("node-beta");
swarm.addNode("node-gamma");
swarm.addNode("node-delta");

// Dispatch burst to a single overloaded peer — swarm self-balances automatically
swarm.enqueue("node-beta", "Classify support ticket #9910");
swarm.enqueue("node-beta", "Refactor TypeScript webhook validator");
swarm.enqueue("node-beta", "Formal security audit of CRDT consensus protocol");

const tick = swarm.rebalanceAndGossip();
console.log("Work stolen:", tick.stolenCount, "Converged CRDT:", tick.crdtSnapshot);`;

export default function SwarmsPage() {
  const [nodes, setNodes] = useState<SimNode[]>(INITIAL_NODES);
  const [crdtStore, setCrdtStore] = useState<Record<string, { val: string; ts: number }>>({
    "engram:asc606_cutoff": { val: "verified_sha256_9a4f", ts: 14 },
    "guard:decimal_rounding": { val: "ROUND_HALF_EVEN", ts: 14 },
    "route:ticket_triage": { val: "gemini-4-hydrogen", ts: 13 },
  });
  const [eventLog, setEventLog] = useState<string[]>([
    "Swarm healthy: 4 P2P nodes connected over 3.1 µs Zero-Copy Shared Memory Bus.",
    "Node Beta currently holds 4 queued tasks while Node Gamma is idle (0 queued).",
  ]);
  const [lang, setLang] = useState<"python" | "typescript">("python");

  const logEvent = (msg: string) => {
    setEventLog((prev) => [msg, ...prev].slice(0, 6));
  };

  const handleDispatchBurst = () => {
    const burst = [
      `classify_ticket_${Math.floor(1000 + Math.random() * 9000)}`,
      `patch_api_${Math.floor(100 + Math.random() * 900)}`,
      `audit_ledger_${Math.floor(10 + Math.random() * 90)}`,
    ];
    setNodes((prev) =>
      prev.map((n, idx) =>
        idx === 1 && n.status !== "offline"
          ? { ...n, queue: [...n.queue, ...burst], status: "active" }
          : n
      )
    );
    logEvent(`Burst injected: +3 tasks pushed onto Node Beta (now overloaded — trigger Work-Stealing!).`);
  };

  const handleWorkStealAndGossip = () => {
    const next = nodes.map((n) => ({ ...n, queue: [...n.queue], status: n.status === "offline" ? "offline" : "active" as SimNode["status"] }));
    const activeNodes = next.filter((n) => n.status !== "offline");
    if (activeNodes.length < 2) return;

    let stolenTotal = 0;
    const maxVer = Math.max(...activeNodes.map((n) => n.crdtVersion)) + 1;

    // Real work-stealing loop matching nexos/swarm.py: idle/light peers steal from peers with > 1 task
    activeNodes.forEach((thief) => {
      if (thief.queue.length <= 1) {
        const victim = [...activeNodes].sort((a, b) => b.queue.length - a.queue.length)[0];
        if (victim && victim.id !== thief.id && victim.queue.length - thief.queue.length >= 2) {
          const stolenTask = victim.queue.pop()!;
          thief.queue.push(stolenTask);
          thief.status = "stealing";
          stolenTotal += 1;
          logEvent(`Work-Stealing: ${thief.label} stole '${stolenTask}' from ${victim.label} in 0.4ms.`);
        }
      }
    });

    // Execute 1 task per active node & converge CRDT version
    activeNodes.forEach((n) => {
      n.crdtVersion = maxVer;
      if (n.queue.length > 0) {
        n.queue.shift();
        n.completed += 1;
      }
    });

    setNodes(next);
    setCrdtStore((prev) => ({
      ...prev,
      [`engram:tick_${maxVer}`]: { val: `converged_${activeNodes.length}_peers`, ts: maxVer },
    }));
    logEvent(
      `Gossip Round v${maxVer}: ${stolenTotal} task(s) rebalanced across ${activeNodes.length} active peers · 100% CRDT convergence.`
    );
  };

  const handleToggleFailure = (id: string) => {
    setNodes((prev) => {
      const target = prev.find((n) => n.id === id);
      if (!target) return prev;
      const goingOffline = target.status !== "offline";
      if (goingOffline) {
        const orphaned = [...target.queue];
        const survivors = prev.filter((n) => n.id !== id && n.status !== "offline");
        const updated = prev.map((n) => {
          if (n.id === id) return { ...n, status: "offline" as const, queue: [] };
          return { ...n, queue: [...n.queue] };
        });
        if (orphaned.length > 0 && survivors.length > 0) {
          orphaned.forEach((t, idx) => {
            const receiver = updated.find((u) => u.id === survivors[idx % survivors.length].id);
            if (receiver) receiver.queue.push(t);
          });
          logEvent(
            `Fault Tolerance: ${target.label} went offline — ${orphaned.length} task(s) instantaneously absorbed by surviving peers!`
          );
        } else {
          logEvent(`Fault Tolerance: ${target.label} marked offline — cluster remains operational with 0 downtime.`);
        }
        return updated;
      } else {
        const maxVer = Math.max(...prev.map((n) => n.crdtVersion));
        logEvent(`Recovery: ${target.label} rejoined mesh & synced CRDT snapshot v${maxVer} in 1.2ms.`);
        return prev.map((n) => (n.id === id ? { ...n, status: "active" as const, crdtVersion: maxVer } : n));
      }
    });
  };

  return (
    <div className="pt-[108px]">
      {/* DARK HERO */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-16 pb-20 border-b border-[#2f4b68]/50">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0d1322] border border-[#7fc8ff]/50 font-mono text-[13.5px] text-[#7fc8ff]">
              <Network className="w-4 h-4" /> Decentralized Collective Intelligence · nexos.swarm
            </div>
            <h1 className="font-display text-[44px] sm:text-[64px] font-light leading-[1.05] tracking-tight text-white">
              Leaderless <span className="text-[#7fc8ff]">CRDT Swarms</span> that never bottleneck or drop a task
            </h1>
            <p className="text-[19px] text-[#cce9ff]/85 leading-relaxed">
              Inspired by biological ant colonies and distributed systems theory, Nexos Swarms remove central orchestrator bottlenecks. Hundreds of autonomous nodes share state via{" "}
              <strong className="text-white">LWW-Element-Set CRDTs</strong>, rebalance load through{" "}
              <strong className="text-[#7fc8ff]">P2P Work-Stealing</strong>, and dynamically route every task to the cheapest Gemini 4 or Claude 5.5 tier.
            </p>
            <div className="flex flex-wrap gap-4 pt-3">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Deploy Swarm in Dashboard
              </Link>
              <a href="#simulator" className="btn-secondary-dark">
                Run Live Swarm Simulator <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </a>
            </div>
          </div>

          {/* 4 Architecture Pillar Pills */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: GitMerge, title: "LWW-Element-Set CRDT", desc: "Conflict-free eventual consistency across partitioned agents with deterministic timestamp merges." },
              { icon: Zap, title: "Autonomous Work-Stealing", desc: "Idle workers steal queued subtasks from overloaded peers in sub-millisecond gossip rounds." },
              { icon: ShieldCheck, title: "Zero Single Point of Failure", desc: "Kill any node mid-flight — surviving peers instantaneously absorb orphaned queues and state." },
              { icon: Cpu, title: "3.1 µs Shared Memory Bus", desc: "Rust SPMC zero-copy ring buffer broadcasts verified Reflex Cache engrams across the cluster." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl bg-[#0d1322] border border-[#2f4b68] p-5 space-y-2.5">
                  <Icon className="w-6 h-6 text-[#7fc8ff]" />
                  <h2 className="font-display text-[18px] font-semibold text-white">{item.title}</h2>
                  <p className="text-[14.5px] text-[#cce9ff]/75 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE LIVE SWARM WORK-STEALING & CRDT SIMULATOR */}
      <section id="simulator" className="scroll-mt-32 bg-[#080d18] text-[#e5f4ff] py-20 border-b border-[#2f4b68]/50">
        <div className="max-w-[1340px] mx-auto px-6 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff]">
                Interactive Topology Simulator
              </div>
              <h2 className="mt-2 font-display text-[36px] sm:text-[46px] font-light text-white leading-tight">
                Test P2P Work-Stealing, Gossip Sync &amp; Node Crash Failover
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleDispatchBurst} className="btn-secondary-dark">
                <Plus className="w-4 h-4 text-[#7fc8ff]" /> Inject Task Burst (Node Beta)
              </button>
              <button type="button" onClick={handleWorkStealAndGossip} className="btn-primary-dark">
                <RefreshCw className="w-4 h-4" /> Tick Work-Steal &amp; CRDT Gossip
              </button>
            </div>
          </div>

          {/* 4 Large High-Contrast Interactive Swarm Nodes */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {nodes.map((node) => (
              <div
                key={node.id}
                className={`rounded-2xl border-2 p-6 flex flex-col justify-between transition-all ${
                  node.status === "offline"
                    ? "bg-[#1a0d12] border-[#b42318]/80 opacity-85"
                    : node.status === "stealing"
                    ? "bg-[#161f34] border-[#7fc8ff] shadow-[0_0_30px_rgba(127,200,255,0.25)]"
                    : "bg-[#0d1322] border-[#2f4b68]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[20px] font-semibold text-white">{node.label}</span>
                    <span
                      className={`font-mono text-[12px] px-2.5 py-0.5 rounded-full uppercase font-semibold ${
                        node.status === "offline"
                          ? "bg-[#b42318]/30 text-[#fda29b]"
                          : node.status === "stealing"
                          ? "bg-[#006ddd] text-white"
                          : "bg-[#027a48]/30 text-[#a6f4c5]"
                      }`}
                    >
                      {node.status}
                    </span>
                  </div>
                  <div className="font-mono text-[13px] text-[#7fc8ff] mt-1">{node.role}</div>

                  <div className="mt-4 flex items-center justify-between font-mono text-[13px] text-[#cce9ff]/80 bg-[#070b14] rounded-lg px-3 py-2 border border-[#2f4b68]/70">
                    <span>CRDT v{node.crdtVersion}</span>
                    <span>Done: {node.completed}</span>
                  </div>

                  {/* Queue Visualization */}
                  <div className="mt-4 space-y-2">
                    <div className="font-mono text-[12.5px] uppercase text-[#cce9ff]/65">
                      Local Queue ({node.queue.length} tasks)
                    </div>
                    {node.queue.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[#2f4b68] px-3 py-3 font-mono text-[13px] text-[#cce9ff]/45 text-center">
                        {node.status === "offline" ? "Node offline (tasks absorbed)" : "Idle — ready to steal work"}
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                        {node.queue.map((t, idx) => (
                          <div
                            key={`${t}-${idx}`}
                            className="rounded-md bg-[#161f34] border border-[#2f4b68] px-3 py-1.5 font-mono text-[13px] text-[#e5f4ff] truncate"
                          >
                            {t}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFailure(node.id)}
                  className={`mt-5 w-full py-2.5 rounded-lg font-mono text-[13px] border transition-colors flex items-center justify-center gap-2 ${
                    node.status === "offline"
                      ? "bg-[#027a48]/25 border-[#027a48] text-[#a6f4c5] hover:bg-[#027a48]/40"
                      : "bg-[#090f1d] border-[#2f4b68] text-[#fda29b] hover:border-[#b42318]"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                  {node.status === "offline" ? "Restore & Sync CRDT" : "Simulate Node Crash"}
                </button>
              </div>
            ))}
          </div>

          {/* CRDT State Snapshot + Event Stream */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-3">
              <div className="font-mono text-[13px] uppercase tracking-wider text-[#7fc8ff]">
                Converged LWW-Element-Set CRDT Memory
              </div>
              <div className="space-y-2 font-mono text-[13.5px]">
                {Object.entries(crdtStore).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3 rounded-lg bg-[#070b14] border border-[#2f4b68]/60 px-3.5 py-2">
                    <span className="text-[#7fc8ff] truncate">{k}</span>
                    <span className="text-[#a6f4c5] shrink-0">{v.val} (v{v.ts})</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-3">
              <div className="font-mono text-[13px] uppercase tracking-wider text-[#a6f4c5]">
                Live Swarm Gossip &amp; Work-Stealing Log
              </div>
              <div className="space-y-2 font-mono text-[13.5px]">
                {eventLog.map((line, i) => (
                  <div key={i} className="flex items-start gap-2.5 rounded-lg bg-[#070b14] border border-[#2f4b68]/60 px-3.5 py-2 text-[#e5f4ff]">
                    <CheckCircle2 className="w-4 h-4 text-[#7fc8ff] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SDK CODE + COMMERCIAL PAYWALL CTA ON LIGHT SECTION */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-20">
        <div className="max-w-[1340px] mx-auto px-6 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[13px] uppercase tracking-widest text-[#006ddd] font-semibold">
                Nexos v2 SDK (Python &amp; TypeScript)
              </div>
              <h2 className="font-display text-[36px] sm:text-[46px] font-light text-[#030710] mt-1">
                Launch a production Swarm in 15 lines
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
            title={lang === "python" ? "finops_crdt_swarm.py" : "finopsCrdtSwarm.ts"}
            code={lang === "python" ? SWARM_PYTHON_CODE : SWARM_TS_CODE}
          />

          <div className="rounded-2xl bg-[#030710] text-white p-8 sm:p-10 border border-[#2f4b68] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-[13px] text-[#7fc8ff]">
                <Lock className="w-4 h-4" /> Included in Builder ($237/mo) &amp; Above
              </div>
              <h3 className="font-display text-[30px] font-light">Ready to orchestrate managed Swarms?</h3>
              <p className="text-[16px] text-[#cce9ff]/80">
                Unlock unlimited CRDT Swarm clusters, Cloud MCP, real-time span waterfalls, and automated Claude, Gemini &amp; GPT cost optimization inside the Nexos Control Plane.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/dashboard" className="btn-primary-dark">
                Open Control Plane
              </Link>
              <Link href="/pricing" className="btn-secondary-dark">
                Compare Plans
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
