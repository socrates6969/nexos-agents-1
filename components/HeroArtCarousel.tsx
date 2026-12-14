"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Cpu, Zap, ShieldCheck, Network, Lock } from "lucide-react";

const HERO_SCENES = [
  {
    id: "einstein",
    src: "/hero/einstein-rocket.jpg",
    label: "01 · Einstein",
    caption: "Relativistic Agent Velocity — Ephemeral Harness v2 + Reflex Cache",
    position: "object-[72%_center]",
  },
  {
    id: "newton",
    src: "/hero/newton-drone-apple.jpg",
    label: "02 · Newton",
    caption: "Precision Control — Steer Decentralized Swarms & Hive-Minds Effortlessly",
    position: "object-center",
  },
  {
    id: "founders",
    src: "/hero/founders-rocket.jpg",
    label: "03 · Pioneers",
    caption: "Multi-Model Frontier Routing — Claude, Gemini & GPT Orchestrated as One",
    position: "object-[68%_center]",
  },
];

const MARQUEE_ROW_1 = [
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
  "Toyota",
  "Klarna",
];

const MARQUEE_ROW_2 = [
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
  "Salesforce",
  "Datadog",
];

export function HeroArtCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative bg-[#101318] text-[#e5f4ff] pt-[140px] pb-0 overflow-hidden">
      {/* FULL-BLEED MONOCHROME GREY CYCLING HERO BACKGROUNDS — STRICTLY FIRST SECTION ONLY */}
      <div className="relative min-h-[600px] flex flex-col justify-between overflow-hidden">
        {HERO_SCENES.map((scene, i) => {
          const isActive = i === activeIdx;
          const isNewton = scene.id === "newton";
          return (
            <div
              key={scene.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-0" : "opacity-0 -z-10"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={scene.src}
                alt={scene.caption}
                className={`w-full h-full object-cover grayscale contrast-[1.08] ${
                  isNewton ? "brightness-[0.92]" : "brightness-[0.86]"
                } transition-transform duration-[7000ms] ease-out ${
                  scene.position
                } ${isActive ? "scale-[1.04]" : "scale-100"}`}
              />
              {/* Atmospheric charcoal gradient scrim so both art subjects and white typography shine clearly */}
              <div
                className={`absolute inset-0 ${
                  isNewton
                    ? "bg-gradient-to-r from-[#0c0e12]/72 via-[#0c0e12]/38 to-[#0c0e12]/12"
                    : "bg-gradient-to-r from-[#0c0e12]/84 via-[#0c0e12]/48 to-[#0c0e12]/14"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030710] via-transparent to-[#0c0e12]/38" />
            </div>
          );
        })}

        {/* FOREGROUND HERO COPY */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 pt-10 pb-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#12161d]/85 border border-white/20 backdrop-blur-md font-mono text-[13px] text-[#e5f4ff] mb-5">
              <Network className="w-4 h-4 text-[#7fc8ff]" />
              <span>Swarms · Hive-Minds · Dynamic LLM Routing · Neural Mesh</span>
            </div>

            <h1 className="font-display text-[50px] sm:text-[64px] lg:text-[74px] font-extralight leading-[1.02] tracking-[-0.03em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]">
              Own your intelligence
            </h1>

            <p className="mt-4 max-w-2xl font-display text-[20px] sm:text-[24px] font-light text-[#e5f4ff] leading-snug drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
              Orchestrate Decentralized <strong className="font-medium text-[#7fc8ff]">Swarms</strong>,{" "}
              <strong className="font-medium text-[#7fc8ff]">Hive-Minds</strong>, and{" "}
              <strong className="font-medium text-[#7fc8ff]">Dynamic LLM Routing</strong> across Claude, Gemini &amp; GPT models — cutting token spend up to 95.6%.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link href="/dashboard" className="btn-primary-dark">
                <Lock className="w-4 h-4" /> Launch Control Plane
              </Link>
              <Link href="/swarms" className="btn-secondary-dark !bg-[#0c0e12]/72 !backdrop-blur-md !border-white/30 !text-white hover:!border-[#7fc8ff]">
                Explore Swarms &amp; Hive-Minds <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </Link>
              <Link href="/pricing" className="btn-secondary-dark !bg-[#0c0e12]/72 !backdrop-blur-md !border-white/25 !text-[#e5f4ff]">
                View Plans
              </Link>
            </div>
          </div>

          {/* Bottom Row: 4 Compact Value Pills + Interactive Scene Switcher */}
          <div className="mt-10 flex flex-col xl:flex-row xl:items-end justify-between gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl">
              {[
                { icon: Zap, label: "Frontier Spend Cut", val: "Up to -95.6% vs GPT Astra" },
                { icon: Network, label: "CRDT Swarms", val: "Work-stealing + 3.1 µs IPC" },
                { icon: Cpu, label: "Hive-Mind Voting", val: "Quadratic C(v)=v² consensus" },
                { icon: ShieldCheck, label: "Dynamic Router", val: "Claude · Gemini · GPT" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-xl bg-[#0d1118]/82 backdrop-blur-md border border-white/15 px-4 py-3 flex items-center gap-3"
                  >
                    <span className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#7fc8ff]" />
                    </span>
                    <div>
                      <div className="font-mono text-[11.5px] text-[#99d3ff]">{item.label}</div>
                      <div className="font-display text-[14px] font-semibold text-white">{item.val}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scene Switcher Controls */}
            <div className="flex flex-col items-start xl:items-end gap-2">
              <div className="flex items-center gap-2 bg-[#0c0e12]/80 backdrop-blur-md border border-white/15 p-1.5 rounded-full">
                {HERO_SCENES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`px-3.5 py-1.5 rounded-full font-mono text-[12px] transition-all ${
                      activeIdx === idx
                        ? "bg-white text-[#030710] font-semibold shadow"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="font-mono text-[12px] text-white/70 bg-[#0c0e12]/65 px-3 py-1 rounded-md backdrop-blur-sm">
                {HERO_SCENES[activeIdx].caption}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FLOATING CONTINUOUS MARQUEE ENTERPRISE CUSTOMER LOGOS DIRECTLY UNDER HERO ARTWORK */}
      <div className="relative z-10 bg-[#030710] border-y border-white/10 py-8 overflow-hidden">
        <div className="text-center font-mono text-[12px] uppercase tracking-[0.2em] text-[#cce9ff]/55 mb-6 px-4">
          Trusted by engineering &amp; AI platform teams scaling production agents worldwide
        </div>

        {/* Left-floating marquee track */}
        <div className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex shrink-0 items-center gap-12 pr-12 animate-marquee-left">
            {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((logo, idx) => (
              <div
                key={`r1-${idx}`}
                className="flex items-center gap-2.5 px-5 py-2.5 rounded-lg border border-white/10 bg-[#0d1322]/70 font-display text-[17px] font-semibold tracking-tight text-white/90 whitespace-nowrap"
              >
                <span className="w-2 h-2 rounded-full bg-[#7fc8ff]" />
                <span>{logo}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right-floating reverse marquee track */}
        <div className="relative flex overflow-hidden mt-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex shrink-0 items-center gap-12 pr-12 animate-marquee-right">
            {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((logo, idx) => (
              <div
                key={`r2-${idx}`}
                className="flex items-center gap-2.5 px-5 py-2.5 rounded-lg border border-white/10 bg-[#090f1d]/70 font-display text-[16px] font-medium tracking-tight text-white/75 whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#006ddd]" />
                <span>{logo}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
