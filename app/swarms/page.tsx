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
  RotateCcw,
  BookOpen,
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

const INITIAL_CRDT_STORE: Record<string, { val: string; ts: number }> = {
  "engram:asc606_cutoff": { val: "verified_sha256_9a4f", ts: 14 },
  "guard:decimal_rounding": { val: "ROUND_HALF_EVEN", ts: 14 },
  "route:ticket_triage": { val: "gemini-4-hydrogen", ts: 13 },
};

const INITIAL_EVENT_LOG: string[] = [
  "4 P2P nodes connected over 3.1 µs Zero-Copy Shared Memory Bus.",
  "Node Beta holds 4 queued tasks; Node Gamma is idle and ready to steal.",
];

const cloneInitialNodes = (): SimNode[] =>
  INITIAL_NODES.map((n) => ({ ...n, queue: [...n.queue] }));

const SWARM_PYTHON_CODE = `from nexos_sdk import NexosSwarm, NexosModelRouter

swarm = NexosSwarm(cluster_id="finops-prod", router=NexosModelRouter())
for i in range(4):
    swarm.add_node(f"worker-{i}", capabilities=["code", "audit", "sql"])

swarm.dispatch_batch([
    {"task": "Classify 12k Stripe disputes", "complexity": "easy"},
    {"task": "Refactor settlement idempotency lock", "complexity": "med"},
    {"task": "Formal ASC-606 SOX revenue audit", "complexity": "hard"},
])
report = swarm.tick_and_converge()  # LWW-Element-Set CRDT + work-stealing
print(f"Stolen: {report.tasks_stolen} | CRDT keys: {report.crdt_keys}")`;

const SWARM_TS_CODE = `import { NexosSwarm, NexosModelRouter } from "@nexos/sdk";

const swarm = new NexosSwarm("finops-prod", new NexosModelRouter({ enableReflexCache: true }));
["node-alpha", "node-beta", "node-gamma", "node-delta"].forEach((id) => swarm.addNode(id));

swarm.enqueue("node-beta", "Classify support ticket #9910");
swarm.enqueue("node-beta", "Refactor TypeScript webhook validator");
swarm.enqueue("node-beta", "Formal CRDT consensus security audit");

const tick = swarm.rebalanceAndGossip();
console.log("Stolen:", tick.stolenCount, "CRDT:", tick.crdtSnapshot);`;

const PILLARS = [
  {
    icon: GitMerge,
    title: "LWW-Element-Set CRDT",
    desc: "Conflict-free state convergence across partitioned peers.",
  },
  {
    icon: Zap,
    title: "P2P Work-Stealing",
    desc: "Idle workers pull queued subtasks from hot peers in < 1 ms.",
  },
  {
    icon: ShieldCheck,
    title: "Zero SPOF Failover",
    desc: "Kill any node mid-flight; surviving peers absorb its queue.",
  },
  {
    icon: Cpu,
    title: "3.1 µs Shared Memory",
    desc: "Zero-copy Rust ring buffer broadcasts verified engrams.",
  },
];

export default function SwarmsPage() {
  const [nodes, setNodes] = useState<SimNode[]>(cloneInitialNodes);
  const [crdtStore, setCrdtStore] = useState<Record<string, { val: string; ts: number }>>(() => ({
    ...INITIAL_CRDT_STORE,
  }));
  const [eventLog, setEventLog] = useState<string[]>(() => [...INITIAL_EVENT_LOG]);
  const [lang, setLang] = useState<"python" | "typescript">("python");

  const pushLogs = (msgs: string[]) => {
    setEventLog((prev) => [...msgs, ...prev].slice(0, 6));
  };

  const burstTarget =
    nodes.find((n) => n.id === "node-beta" && n.status !== "offline") ??
    nodes.find((n) => n.status !== "offline");

  const handleDispatchBurst = () => {
    if (!burstTarget) {
      pushLogs(["Burst skipped: all 4 peers are offline — restore a node first."]);
      return;
    }

    const burst = [
      `classify_ticket_${Math.floor(1000 + Math.random() * 9000)}`,
      `patch_api_${Math.floor(100 + Math.random() * 900)}`,
      `audit_ledger_${Math.floor(10 + Math.random() * 90)}`,
    ];

    setNodes((prev) =>
      prev.map((n) =>
        n.id === burstTarget.id
          ? { ...n, queue: [...n.queue, ...burst], status: "active" }
          : n
      )
    );
    pushLogs([
      `Burst injected: +3 tasks pushed to ${burstTarget.label}${
        burstTarget.id !== "node-beta" ? " (Node Beta offline)" : ""
      } — tick to rebalance.`,
    ]);
  };

  const handleWorkStealAndGossip = () => {
    const next: SimNode[] = nodes.map((n) => ({
      ...n,
      queue: [...n.queue],
      status: n.status === "offline" ? "offline" : "active",
    }));
    const activeNodes = next.filter((n) => n.status !== "offline");

    if (activeNodes.length === 0) {
      pushLogs(["Cluster offline: 0 active peers — restore at least one node to process queues."]);
      return;
    }

    const maxVer = Math.max(...next.map((n) => n.crdtVersion)) + 1;
    const stealLogs: string[] = [];
    let stolenTotal = 0;

    if (activeNodes.length >= 2) {
      activeNodes.forEach((thief) => {
        if (thief.queue.length <= 1) {
          const victim = [...activeNodes].sort((a, b) => b.queue.length - a.queue.length)[0];
          if (victim && victim.id !== thief.id && victim.queue.length - thief.queue.length >= 2) {
            const stolenTask = victim.queue.pop()!;
            thief.queue.push(stolenTask);
            thief.status = "stealing";
            stolenTotal += 1;
            stealLogs.push(`Work-Steal: ${thief.label} stole '${stolenTask}' from ${victim.label} (0.4 ms).`);
          }
        }
      });
    }

    let executedTotal = 0;
    activeNodes.forEach((n) => {
      n.crdtVersion = maxVer;
      if (n.queue.length > 0) {
        n.queue.shift();
        n.completed += 1;
        executedTotal += 1;
      }
    });

    setNodes(next);
    setCrdtStore((prev) => {
      const merged = {
        ...prev,
        [`engram:tick_${maxVer}`]: { val: `converged_${activeNodes.length}_peers`, ts: maxVer },
      };
      const entries = Object.entries(merged);
      return entries.length > 6 ? Object.fromEntries(entries.slice(entries.length - 6)) : merged;
    });

    const summary =
      activeNodes.length === 1
        ? `Single-node tick v${maxVer}: ${activeNodes[0].label} completed ${executedTotal} task(s) (no other peers online).`
        : `Gossip v${maxVer}: ${stolenTotal} stolen, ${executedTotal} completed across ${activeNodes.length} peers · 100% CRDT sync.`;

    pushLogs([summary, ...stealLogs]);
  };

  const handleToggleFailure = (id: string) => {
    const target = nodes.find((n) => n.id === id);
    if (!target) return;

    const goingOffline = target.status !== "offline";

    if (goingOffline) {
      const orphaned = [...target.queue];
      const survivors = nodes.filter((n) => n.id !== id && n.status !== "offline");
      const updated: SimNode[] = nodes.map((n) =>
        n.id === id
          ? { ...n, status: "offline", queue: [] }
          : { ...n, queue: [...n.queue] }
      );

      let msg: string;
      if (survivors.length === 0) {
        msg = `Cluster offline: ${target.label} crashed — 0 active peers remain${
          orphaned.length > 0 ? ` (${orphaned.length} queued task(s) paused)` : ""
        }.`;
      } else if (orphaned.length > 0) {
        orphaned.forEach((t, idx) => {
          const receiver = updated.find((u) => u.id === survivors[idx % survivors.length].id);
          if (receiver) receiver.queue.push(t);
        });
        msg = `Failover: ${target.label} offline — ${orphaned.length} task(s) absorbed by ${survivors.length} surviving peer(s).`;
      } else {
        msg = `Failover: ${target.label} offline — ${survivors.length} peer(s) active with 0 downtime.`;
      }

      setNodes(updated);
      pushLogs([msg]);
    } else {
      const maxVer = Math.max(...nodes.map((n) => n.crdtVersion));
      const updated: SimNode[] = nodes.map((n) =>
        n.id === id ? { ...n, status: "active", crdtVersion: maxVer } : n
      );
      setNodes(updated);
      pushLogs([`Recovery: ${target.label} rejoined mesh & synced CRDT v${maxVer} in 1.2 ms.`]);
    }
  };

  const handleResetSimulator = () => {
    setNodes(cloneInitialNodes());
    setCrdtStore({ ...INITIAL_CRDT_STORE });
    setEventLog([...INITIAL_EVENT_LOG]);
  };

  return (
    <div className="pt-[108px]">
      {/* DARK HERO */}
      <section className="bg-[#030710] text-[#e5f4ff] pt-14 pb-16 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0a0f1d] border border-[#7fc8ff]/40 font-mono text-[13px] text-[#7fc8ff]">
              <Network className="w-4 h-4" /> nexos.swarm · Leaderless P2P Runtime
            </div>
            <h1 className="font-display text-[42px] sm:text-[60px] font-extralight leading-[1.05] tracking-tight text-white">
              Leaderless <span className="text-[#7fc8ff]">CRDT Swarms</span> with zero bottlenecks
            </h1>
            <p className="text-[18px] text-[#cce9ff]/80 leading-relaxed">
              Autonomous peers sync via <strong className="text-white">LWW-Element-Set CRDTs</strong>, balance spikes through P2P work-stealing, and share verified engrams over a 3.1 µs memory bus.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Deploy Swarm
              </Link>
              <a href="#simulator" className="btn-secondary-dark">
                Live Simulator <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </a>
              <Link
                href="/docs/swarms"
                className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[13.5px] text-[#7fc8ff] hover:text-white transition-colors"
              >
                <BookOpen className="w-4 h-4" /> Read Full Swarms Architecture Docs →
              </Link>
            </div>
          </div>

          {/* 4 Minimal Pillar Cards */}
          <div className="mt-11 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl bg-[#0a0f1d] border border-white/10 p-5 space-y-2">
                  <Icon className="w-5 h-5 text-[#7fc8ff]" />
                  <h2 className="font-display text-[17px] font-medium text-white">{item.title}</h2>
                  <p className="text-[14px] text-[#cce9ff]/70 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE LIVE SWARM WORK-STEALING & CRDT SIMULATOR */}
      <section id="simulator" className="scroll-mt-32 bg-[#080d18] text-[#e5f4ff] py-16 sm:py-20 border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-6 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <div className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#7fc8ff]">
                Interactive Topology Simulator
              </div>
              <h2 className="mt-1.5 font-display text-[32px] sm:text-[42px] font-extralight text-white leading-tight">
                Test Work-Stealing, CRDT Sync &amp; Crash Failover
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={handleDispatchBurst} className="btn-secondary-dark">
                <Plus className="w-4 h-4 text-[#7fc8ff]" /> Inject Burst (
                {burstTarget ? burstTarget.label.replace("Node ", "") : "Offline"})
              </button>
              <button type="button" onClick={handleWorkStealAndGossip} className="btn-primary-dark">
                <RefreshCw className="w-4 h-4" /> Tick Work-Steal &amp; Gossip
              </button>
              <button
                type="button"
                onClick={handleResetSimulator}
                aria-label="Reset swarm simulator"
                className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-lg bg-[#0a0f1d] border border-white/15 hover:border-[#7fc8ff] font-mono text-[13px] text-[#cce9ff]/80 hover:text-white transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
          </div>

          {/* 4 High-Contrast Interactive Swarm Nodes */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {nodes.map((node) => (
              <div
                key={node.id}
                className={`rounded-2xl border-2 p-5 flex flex-col justify-between transition-all ${
                  node.status === "offline"
                    ? "bg-[#1a0d12] border-[#b42318]/80 opacity-85"
                    : node.status === "stealing"
                    ? "bg-[#161f34] border-[#7fc8ff] shadow-[0_0_28px_rgba(127,200,255,0.22)]"
                    : "bg-[#0a0f1d] border-[#2f4b68]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[19px] font-semibold text-white">{node.label}</span>
                    <span
                      className={`font-mono text-[11.5px] px-2.5 py-0.5 rounded-full uppercase font-semibold ${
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
                  <div className="font-mono text-[12.5px] text-[#7fc8ff] mt-1">{node.role}</div>

                  <div className="mt-3.5 flex items-center justify-between font-mono text-[12.5px] text-[#cce9ff]/80 bg-[#050811] rounded-lg px-3 py-2 border border-white/10">
                    <span>CRDT v{node.crdtVersion}</span>
                    <span>Done: {node.completed}</span>
                  </div>

                  {/* Queue Visualization */}
                  <div className="mt-4 space-y-2">
                    <div className="font-mono text-[12px] uppercase text-[#cce9ff]/60">
                      Queue ({node.queue.length})
                    </div>
                    {node.queue.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[#2f4b68] px-3 py-3 font-mono text-[12.5px] text-[#cce9ff]/45 text-center">
                        {node.status === "offline" ? "Offline" : "Idle — ready to steal"}
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-[136px] overflow-y-auto">
                        {node.queue.map((t, idx) => (
                          <div
                            key={`${t}-${idx}`}
                            className="rounded-md bg-[#161f34] border border-[#2f4b68] px-3 py-1.5 font-mono text-[12.5px] text-[#e5f4ff] truncate"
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
                  className={`mt-5 w-full py-2.5 rounded-lg font-mono text-[12.5px] border transition-colors flex items-center justify-center gap-2 ${
                    node.status === "offline"
                      ? "bg-[#027a48]/25 border-[#027a48] text-[#a6f4c5] hover:bg-[#027a48]/40"
                      : "bg-[#050811] border-[#2f4b68] text-[#fda29b] hover:border-[#b42318]"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                  {node.status === "offline" ? "Restore & Sync CRDT" : "Simulate Crash"}
                </button>
              </div>
            ))}
          </div>

          {/* CRDT State Snapshot (Capped to 6) + Event Stream */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl bg-[#0a0f1d] border border-white/15 p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] uppercase tracking-wider text-[#7fc8ff]">
                  LWW-Element-Set CRDT Memory
                </span>
                <span className="font-mono text-[11px] text-[#cce9ff]/50">Latest 6 keys</span>
              </div>
              <div className="space-y-2 font-mono text-[13px]">
                {Object.entries(crdtStore).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[#050811] border border-white/10 px-3.5 py-2"
                  >
                    <span className="text-[#7fc8ff] truncate">{k}</span>
                    <span className="text-[#a6f4c5] shrink-0">
                      {v.val} (v{v.ts})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#0a0f1d] border border-white/15 p-5 sm:p-6 space-y-3">
              <div className="font-mono text-[12px] uppercase tracking-wider text-[#a6f4c5]">
                Live Gossip &amp; Work-Stealing Log
              </div>
              <div className="space-y-2 font-mono text-[13px]">
                {eventLog.map((line, i) => (
                  <div
                    key={`${i}-${line}`}
                    className="flex items-start gap-2.5 rounded-lg bg-[#050811] border border-white/10 px-3.5 py-2 text-[#e5f4ff]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#7fc8ff] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SDK CODE + COMMERCIAL CTA ON LIGHT SECTION */}
      <section data-light-bg="true" className="bg-[#f2faff] text-[#030710] py-16 sm:py-20">
        <div className="max-w-[1340px] mx-auto px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[12.5px] uppercase tracking-widest text-[#006ddd] font-semibold">
                Nexos v2 SDK
              </div>
              <h2 className="font-display text-[32px] sm:text-[42px] font-light text-[#030710] mt-1">
                Launch a production Swarm in 10 lines
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/docs/swarms"
                className="font-mono text-[13.5px] font-semibold text-[#006ddd] hover:underline inline-flex items-center gap-1"
              >
                Read Full Swarms Architecture Docs →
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
            title={lang === "python" ? "finops_crdt_swarm.py" : "finopsCrdtSwarm.ts"}
            code={lang === "python" ? SWARM_PYTHON_CODE : SWARM_TS_CODE}
          />

          <div className="rounded-2xl bg-[#030710] text-white p-8 sm:p-10 border border-white/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-[13px] text-[#7fc8ff]">
                <Lock className="w-4 h-4" /> Included in Builder ($79/mo annual · $99/mo) &amp; Above
              </div>
              <h3 className="font-display text-[28px] sm:text-[32px] font-light">
                Ready to orchestrate managed Swarms?
              </h3>
              <p className="text-[15.5px] text-[#cce9ff]/75">
                CRDT Swarm clusters, Cloud MCP, and dynamic frontier routing in one Control Plane.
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
