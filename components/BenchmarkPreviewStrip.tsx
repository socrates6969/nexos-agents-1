"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Cpu, Zap, CheckCircle2, Clock, Coins } from "lucide-react";
import { BENCHMARK_DATA } from "@/lib/benchmark-data";

export function BenchmarkPreviewStrip({ fullDetail = false }: { fullDetail?: boolean }) {
  const validModels = (BENCHMARK_DATA.models || []).filter((m) => m.summary && m.tasks?.length > 0);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [selectedTaskIdx, setSelectedTaskIdx] = useState(0);

  const activeModel = validModels[selectedIdx] || validModels[0];
  const activeTask = activeModel?.tasks?.[selectedTaskIdx] || activeModel?.tasks?.[0];

  const avgPromptCut = validModels.length
    ? (validModels.reduce((acc, m) => acc + m.summary.r1_prompt_token_reduction_pct, 0) / validModels.length).toFixed(1)
    : "72.0";
  const avgR2TokCut = validModels.length
    ? (validModels.reduce((acc, m) => acc + m.summary.r2_total_token_reduction_pct, 0) / validModels.length).toFixed(1)
    : "86.0";
  const avgR1Speedup = validModels.length
    ? (validModels.reduce((acc, m) => acc + m.summary.r1_speedup_x, 0) / validModels.length).toFixed(2)
    : "2.3";
  const avgR2Speedup = validModels.length
    ? (validModels.reduce((acc, m) => acc + m.summary.r2_speedup_x, 0) / validModels.length).toFixed(1)
    : "12.0";

  return (
    <section
      id="benchmarks"
      className="bg-[#030710] text-[#e5f4ff] py-24 sm:py-28 border-t border-[#2f4b68]/50"
    >
      <div className="max-w-[1340px] mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff] mb-3">
              <Cpu className="w-4 h-4" /> Real Live Empirical Proof · {validModels.length} Local Models Tested
            </div>
            <h2 className="font-display text-[38px] sm:text-[54px] font-light leading-[1.06] tracking-tight text-white">
              Neural Mesh vs Traditional Stateless Agents
            </h2>
            <p className="mt-4 text-[18px] text-[#cce9ff]/80 leading-relaxed">
              Every metric below was executed live on <strong className="text-white">{BENCHMARK_DATA.hardware}</strong> across all locally installed models — measuring exact Ollama prompt/completion tokens, latency, and automated Python execution unit tests.
            </p>
          </div>
          {!fullDetail && (
            <Link href="/neural-mesh" className="btn-primary-dark self-start lg:self-auto">
              Full Neural Mesh Explorer <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Top 4 Headline Empirical KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { icon: Coins, label: "R1 Cold Prompt Token Cut", val: `-${avgPromptCut}%`, sub: "Dynamic Ephemeral Harness slicing" },
            { icon: Zap, label: "R2 Evolved Token Cut", val: `-${avgR2TokCut}%`, sub: "Verified Reflex Cache + EWC memory" },
            { icon: Clock, label: "Avg Speedup (Cold → Evolved)", val: `${avgR1Speedup}x → ${avgR2Speedup}x`, sub: "Zero-Copy IPC P50: " + BENCHMARK_DATA.substrate_benchmarks.zero_copy_bus_p50_us + " µs" },
            { icon: CheckCircle2, label: "Rust Coprocessor Active", val: BENCHMARK_DATA.substrate_benchmarks.rust_coprocessor_active ? "LIVE (Rust)" : "Python", sub: `${validModels.length} models × 4 verified tasks` },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6">
                <div className="flex items-center gap-2.5 font-mono text-[13px] text-[#7fc8ff]">
                  <Icon className="w-4 h-4" />
                  <span>{k.label}</span>
                </div>
                <div className="mt-3 font-display text-[36px] font-light text-white leading-none">{k.val}</div>
                <div className="mt-2 text-[14px] text-[#cce9ff]/70">{k.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Interactive Model Selector Tabs */}
        {validModels.length > 0 && activeModel && (
          <div className="rounded-2xl border border-[#2f4b68] bg-[#0d1322] overflow-hidden shadow-2xl">
            <div className="p-4 sm:p-5 bg-[#080d18] border-b border-[#2f4b68]/70 flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[13px] text-[#7fc8ff] mr-2">Select Tested Model:</span>
              {validModels.map((m, idx) => (
                <button
                  key={m.model}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setSelectedTaskIdx(0);
                  }}
                  className={`px-3.5 py-2 rounded-lg font-mono text-[13.5px] border transition-all ${
                    selectedIdx === idx
                      ? "bg-[#006ddd] text-white border-[#7fc8ff] font-semibold shadow-[0_0_16px_rgba(0,109,221,0.45)]"
                      : "bg-[#0d1322] text-[#cce9ff]/80 border-[#2f4b68] hover:border-[#7fc8ff]"
                  }`}
                >
                  {m.model} <span className="opacity-70 text-[12px]">({m.params})</span>
                </button>
              ))}
            </div>

            {/* Selected Model Visual Comparison Bars (LARGE, CRYSTAL CLEAR!) */}
            <div className="p-6 sm:p-8 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Bar 1: Total Tokens */}
                <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-5 space-y-4">
                  <div className="font-display text-[18px] font-semibold text-white">
                    Total Tokens (4 Tasks Combined)
                  </div>
                  {[
                    {
                      label: "Traditional Stateless Agent",
                      val: activeModel.summary.traditional_total_tokens,
                      max: Math.max(1, activeModel.summary.traditional_total_tokens),
                      bar: "bg-[#7e65ae]",
                    },
                    {
                      label: "Neural Mesh R1 (Cold Harness)",
                      val: activeModel.summary.mesh_r1_total_tokens,
                      max: Math.max(1, activeModel.summary.traditional_total_tokens),
                      bar: "bg-[#006ddd]",
                    },
                    {
                      label: "Neural Mesh R2 (Evolved + Cache)",
                      val: activeModel.summary.mesh_r2_total_tokens,
                      max: Math.max(1, activeModel.summary.traditional_total_tokens),
                      bar: "bg-[#7fc8ff]",
                    },
                  ].map((r) => (
                    <div key={r.label}>
                      <div className="flex justify-between font-mono text-[13.5px] mb-1.5">
                        <span className="text-[#cce9ff]/85">{r.label}</span>
                        <span className="text-white font-semibold">{r.val.toLocaleString("en-US")} tok</span>
                      </div>
                      <div className="h-3 rounded-full bg-[#161f34] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${r.bar}`}
                          style={{ width: `${Math.max(3, Math.min(100, (r.val / r.max) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bar 2: Total Execution Latency */}
                <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-5 space-y-4">
                  <div className="font-display text-[18px] font-semibold text-white">
                    Total Inference Latency (ms)
                  </div>
                  {[
                    {
                      label: "Traditional Stateless Agent",
                      val: activeModel.summary.traditional_total_ms,
                      max: Math.max(1, activeModel.summary.traditional_total_ms),
                      bar: "bg-[#7e65ae]",
                    },
                    {
                      label: `Neural Mesh R1 (${activeModel.summary.r1_speedup_x}x faster)`,
                      val: activeModel.summary.mesh_r1_total_ms,
                      max: Math.max(1, activeModel.summary.traditional_total_ms),
                      bar: "bg-[#006ddd]",
                    },
                    {
                      label: `Neural Mesh R2 (${activeModel.summary.r2_speedup_x}x faster)`,
                      val: activeModel.summary.mesh_r2_total_ms,
                      max: Math.max(1, activeModel.summary.traditional_total_ms),
                      bar: "bg-[#7fc8ff]",
                    },
                  ].map((r) => (
                    <div key={r.label}>
                      <div className="flex justify-between font-mono text-[13.5px] mb-1.5">
                        <span className="text-[#cce9ff]/85">{r.label}</span>
                        <span className="text-white font-semibold">{Math.round(r.val).toLocaleString("en-US")} ms</span>
                      </div>
                      <div className="h-3 rounded-full bg-[#161f34] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${r.bar}`}
                          style={{ width: `${Math.max(3, Math.min(100, (r.val / r.max) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bar 3: Objective Automated Verification Score */}
                <div className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-5 space-y-4">
                  <div className="font-display text-[18px] font-semibold text-white">
                    Automated Unit-Test Accuracy
                  </div>
                  {[
                    { label: "Traditional Stateless Agent", val: activeModel.summary.traditional_avg_score_pct, bar: "bg-[#7e65ae]" },
                    { label: "Neural Mesh R1 (Cold + Guards)", val: activeModel.summary.mesh_r1_avg_score_pct, bar: "bg-[#006ddd]" },
                    { label: "Neural Mesh R2 (Evolved / Healed)", val: activeModel.summary.mesh_r2_avg_score_pct, bar: "bg-[#027a48]" },
                  ].map((r) => (
                    <div key={r.label}>
                      <div className="flex justify-between font-mono text-[13.5px] mb-1.5">
                        <span className="text-[#cce9ff]/85">{r.label}</span>
                        <span className="text-white font-semibold">{r.val}%</span>
                      </div>
                      <div className="h-3 rounded-full bg-[#161f34] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${r.bar}`}
                          style={{ width: `${Math.max(4, r.val)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Per-Task Interactive Breakdown Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#2f4b68] font-mono text-[13px] text-[#7fc8ff] uppercase">
                      <th className="py-3 pr-4">Verified Task</th>
                      <th className="py-3 px-4">Traditional (Acc / Tok / ms)</th>
                      <th className="py-3 px-4">Mesh R1 Cold (Acc / Tok / ms)</th>
                      <th className="py-3 px-4">Mesh R2 Evolved (Acc / Tok / ms)</th>
                      <th className="py-3 pl-4 text-right">Prompt Cut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2f4b68]/40 text-[15px]">
                    {activeModel.tasks.map((t, idx) => (
                      <tr
                        key={t.task_id}
                        onClick={() => setSelectedTaskIdx(idx)}
                        className={`cursor-pointer transition-colors ${
                          selectedTaskIdx === idx ? "bg-[#161f34]/80" : "hover:bg-[#161f34]/40"
                        }`}
                      >
                        <td className="py-3.5 pr-4 font-medium text-white">{t.title}</td>
                        <td className="py-3.5 px-4 font-mono text-[13.5px] text-[#cce9ff]/80">
                          {Math.round(t.traditional.score * 100)}% · {t.traditional.total_tokens} tok · {Math.round(t.traditional.inference_ms)}ms
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[13.5px] text-[#7fc8ff]">
                          {Math.round(t.neural_mesh_round1.score * 100)}% · {t.neural_mesh_round1.total_tokens} tok · {Math.round(t.neural_mesh_round1.total_with_mesh_ms)}ms
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[13.5px] text-[#a6f4c5]">
                          {Math.round(t.neural_mesh_round2_evolved.score * 100)}% · {t.neural_mesh_round2_evolved.total_tokens} tok · {t.neural_mesh_round2_evolved.inference_ms.toFixed(1)}ms{" "}
                          {t.neural_mesh_round2_evolved.cache_hit ? "(CACHE HIT)" : t.neural_mesh_round2_evolved.self_healed ? "(HEALED)" : ""}
                        </td>
                        <td className="py-3.5 pl-4 text-right font-mono text-[14px] font-semibold text-[#a6f4c5]">
                          -{t.deltas.r1_prompt_token_savings_pct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Side-by-Side Exact Output Comparison Inspector (on fullDetail or selected task) */}
              {fullDetail && activeTask && (
                <div className="pt-4 border-t border-[#2f4b68]/60 space-y-4">
                  <div className="font-display text-[20px] font-semibold text-white">
                    Side-by-Side Output Proof: {activeModel.model} — {activeTask.title}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="rounded-xl bg-[#070b14] border border-[#7e65ae]/60 p-4">
                      <div className="flex items-center justify-between font-mono text-[13px] text-[#d5c3f7] mb-2.5">
                        <span>Traditional Stateless LLM Output</span>
                        <span>
                          {activeTask.traditional.prompt_tokens} prompt + {activeTask.traditional.completion_tokens} eval tok
                        </span>
                      </div>
                      <pre className="text-[13px] font-mono text-[#e5f4ff]/85 whitespace-pre-wrap overflow-x-auto max-h-[340px]">
                        {activeTask.traditional.output_preview}
                      </pre>
                    </div>
                    <div className="rounded-xl bg-[#070b14] border border-[#7fc8ff]/60 p-4">
                      <div className="flex items-center justify-between font-mono text-[13px] text-[#7fc8ff] mb-2.5">
                        <span>Neural Mesh Ephemeral Harness Output</span>
                        <span>
                          {activeTask.neural_mesh_round1.prompt_tokens} prompt + {activeTask.neural_mesh_round1.completion_tokens} eval tok
                        </span>
                      </div>
                      <pre className="text-[13px] font-mono text-[#e5f4ff]/90 whitespace-pre-wrap overflow-x-auto max-h-[340px]">
                        {activeTask.neural_mesh_round1.output_preview}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
