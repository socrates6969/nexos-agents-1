import React from "react";
import Link from "next/link";
import { ArrowUpRight, Cpu, Zap, ShieldCheck, Layers } from "lucide-react";
import { HeroParticleField } from "@/components/HeroParticleField";
import { LifecycleWheelSection } from "@/components/LifecycleWheelSection";
import { FrameworkCardsSection } from "@/components/FrameworkCardsSection";
import { CustomerCarouselSection } from "@/components/CustomerCarouselSection";
import { BenchmarkPreviewStrip } from "@/components/BenchmarkPreviewStrip";

const ENTERPRISE_LOGOS_ROW1 = [
  "ServiceNow",
  "Workday",
  "NVIDIA",
  "Cisco",
  "Bridgewater",
  "Coinbase",
  "Rippling",
  "Harvey",
  "Autodesk",
  "Expedia",
];

const ENTERPRISE_LOGOS_ROW2 = [
  "monday.com",
  "Nubank",
  "Vanta",
  "Clay",
  "Lyft",
  "Abridge",
  "Mercor",
  "Bristol Myers Squibb",
  "Rillet",
  "Listen",
];

export default function HomePage() {
  return (
    <div>
      {/* ====================================================================
          SECTION 1: FULL-BLEED DARK HERO (#030710) + INTERACTIVE PARTICLE FIELD
          Exact visual rhythm, typography, buttons & logo grid of langchain.com
         ==================================================================== */}
      <section className="relative bg-[#030710] text-[#cce9ff] pt-[152px] pb-20 min-h-[820px] flex flex-col justify-between overflow-hidden">
        <HeroParticleField />

        <div className="relative z-10 max-w-[1340px] w-full mx-auto px-6 pt-12 pb-16">
          <div className="max-w-3xl">
            <h1 className="font-display text-[52px] sm:text-[68px] lg:text-[78px] font-extralight leading-[1.03] tracking-[-0.03em] text-[#f2faff]">
              Own your intelligence
            </h1>
            <p className="mt-5 font-display text-[22px] sm:text-[28px] font-light text-[#7fc8ff] leading-snug">
              Run, Improve, and Govern Self-Evolving Agents with Nexos &amp; Neural Mesh
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/docs/langsmith/langsmith-setup-overview" className="btn-primary-dark">
                Start building
              </Link>
              <Link href="/neural-mesh#benchmarks" className="btn-secondary-dark">
                See 7-model benchmark proof <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </Link>
            </div>
          </div>

          {/* Quick Cognitive Moat Pills */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-5xl">
            {[
              { icon: Zap, label: "Prompt Token Cut", val: "Up to 80% fewer tokens" },
              { icon: Cpu, label: "Zero-Copy Mesh IPC", val: "3.3 µs cross-agent sync" },
              { icon: Layers, label: "Ephemeral Harnesses", val: "Self-evolving per task" },
              { icon: ShieldCheck, label: "Full Stack Parity", val: "100% LangChain/Graph ready" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#0d1322]/85 backdrop-blur-sm border border-[#2f4b68]/80 px-4 py-3.5 flex items-center gap-3.5"
                >
                  <span className="w-10 h-10 rounded-lg bg-[#161f34] border border-[#2f4b68] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#7fc8ff]" />
                  </span>
                  <div>
                    <div className="font-mono text-[12px] text-[#7fc8ff]">{item.label}</div>
                    <div className="font-display text-[15px] font-semibold text-white">{item.val}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2-Row Monochrome Enterprise Ecosystem Strip (matching langchain.com hero bottom) */}
        <div className="relative z-10 max-w-[1340px] w-full mx-auto px-6 pt-6 border-t border-white/10">
          <div className="text-center font-mono text-[12px] uppercase tracking-widest text-[#cce9ff]/50 mb-5">
            Engineered for the exact enterprise workflows trusted across the modern AI ecosystem
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-y-4 gap-x-4 items-center text-center">
            {ENTERPRISE_LOGOS_ROW1.map((name) => (
              <div
                key={name}
                className="font-display text-[15px] font-semibold tracking-tight text-white/80 hover:text-white transition-colors"
              >
                {name}
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-y-4 gap-x-4 items-center text-center">
            {ENTERPRISE_LOGOS_ROW2.map((name) => (
              <div
                key={name}
                className="font-display text-[14.5px] font-medium tracking-tight text-white/65 hover:text-white transition-colors"
              >
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2: STICKY GSAP SCROLL-DRIVEN ROTATING LIFECYCLE WHEEL
          Exact Build -> Test -> Deploy -> Monitor -> Iterate -> Govern Wheel!
         ==================================================================== */}
      <LifecycleWheelSection />

      {/* ====================================================================
          SECTION 3: OPEN SOURCE FRAMEWORKS ON LIGHT ICE-BLUE (#f2faff)
          Interactive Large-Text Node Architecture Diagrams
         ==================================================================== */}
      <FrameworkCardsSection />

      {/* ====================================================================
          SECTION 4: LIVE VERIFIED 7-MODEL NEURAL MESH BENCHMARK SHOWCASE (#030710)
          Real Empirical Proof Across All Local Models
         ==================================================================== */}
      <BenchmarkPreviewStrip />

      {/* ====================================================================
          SECTION 5: CUSTOMER STORIES SWIPER + SCRUBBED TIMELINE + STATS (#f2faff)
         ==================================================================== */}
      <CustomerCarouselSection />
    </div>
  );
}
