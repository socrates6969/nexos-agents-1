"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const HERO_SCENES = [
  {
    id: "einstein",
    src: "/hero/einstein-rocket.jpg",
    index: "01",
    label: "Einstein",
    caption: "Relativistic velocity · Reflex Cache & Ephemeral Harnesses",
    position: "object-[74%_center]",
  },
  {
    id: "newton",
    src: "/hero/newton-drone-apple.jpg",
    index: "02",
    label: "Newton",
    caption: "Precision orchestration · Swarms & Quadratic Hive-Minds",
    position: "object-center",
  },
  {
    id: "founders",
    src: "/hero/founders-rocket.jpg",
    index: "03",
    label: "Pioneers",
    caption: "Frontier routing · Claude, Gemini & GPT as one",
    position: "object-[70%_center]",
  },
];

const ENTERPRISE_LOGOS = [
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
  "Nubank",
  "Vanta",
  "Clay",
  "Datadog",
];

export function HeroArtCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // Resets clean 6.5s interval whenever the user selects a scene or pauses on hover
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 6500);
    return () => clearTimeout(id);
  }, [activeIdx, paused]);

  const activeScene = HERO_SCENES[activeIdx];

  return (
    <section className="relative bg-[#030710] text-[#e5f4ff] pt-[108px] sm:pt-[116px] pb-0 overflow-hidden">
      {/* FULL-BLEED MONOCHROME CYCLING ART HERO — Preserving Einstein, Newton & Pioneers */}
      <div
        className="relative isolate min-h-[640px] lg:min-h-[700px] flex flex-col justify-between overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {HERO_SCENES.map((scene, i) => {
          const isActive = i === activeIdx;
          const isNewton = scene.id === "newton";
          return (
            <div
              key={scene.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-[1]" : "opacity-0 z-0"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={scene.src}
                alt={scene.caption}
                className={`w-full h-full object-cover grayscale contrast-[1.08] ${
                  isNewton ? "brightness-[0.94]" : "brightness-[0.88]"
                } transition-transform duration-[7000ms] ease-out ${
                  scene.position
                } ${isActive ? "scale-[1.04]" : "scale-100"}`}
              />
              {/* Valid Tailwind v3 atmospheric readability scrims — keeps right-side art luminous & typography WCAG AAA */}
              <div
                className={`absolute inset-0 ${
                  isNewton
                    ? "bg-gradient-to-r from-[#030710]/85 via-[#030710]/45 to-transparent"
                    : "bg-gradient-to-r from-[#030710]/90 via-[#030710]/50 to-[#030710]/10"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030710] via-[#030710]/15 to-[#030710]/40" />
            </div>
          );
        })}

        {/* FOREGROUND MINIMALIST EDITORIAL HERO COPY */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 pt-16 sm:pt-24 pb-10 flex-1 flex flex-col justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.22em] text-[#7fc8ff] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7fc8ff] shadow-[0_0_10px_#7fc8ff]" />
              <span>Neural Mesh · Swarms · Hive-Minds</span>
            </div>

            <h1 className="font-display text-[52px] sm:text-[68px] lg:text-[82px] font-extralight leading-[0.98] tracking-[-0.035em] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.65)]">
              Own your
              <br />
              <span className="text-[#e5f4ff]">intelligence.</span>
            </h1>

            <p className="mt-6 max-w-xl font-display text-[19px] sm:text-[22px] font-light text-[#cce9ff]/90 leading-[1.45] drop-shadow-[0_2px_16px_rgba(0,0,0,0.8)]">
              Dynamic routing across Claude, Gemini &amp; GPT — cutting agent token spend up to{" "}
              <span className="text-white font-medium">95.6%</span> with zero accuracy loss.
            </p>

            {/* Focused Two-Action Conversion Funnel (Hick's Law) */}
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link href="/pricing" className="btn-primary-dark px-6 py-3.5 text-[14px]">
                <span>Start from $79/mo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="btn-secondary-dark px-6 py-3.5 text-[14px] backdrop-blur-md bg-[#030710]/65 border-white/25 text-white hover:border-[#7fc8ff]"
              >
                <span>Watch 25s Film</span>
                <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
              </a>
            </div>

            {/* Quiet Confidence Proof Line */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[12px] text-[#cce9ff]/65">
              <span>2× lower pricing</span>
              <span className="text-white/25">·</span>
              <span>&lt; 2-day payback</span>
              <span className="text-white/25">·</span>
              <span>7,100+ active builders</span>
            </div>
          </div>

          {/* BOTTOM GLASS STRIP: 3 Minimalist Proof Numbers + Sleek Art Scene Switcher */}
          <div className="mt-16 pt-6 border-t border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="grid grid-cols-3 gap-6 sm:gap-10 max-w-xl">
              <div>
                <div className="font-display text-[28px] sm:text-[34px] font-light tracking-tight text-white leading-none">
                  -95.6%
                </div>
                <div className="mt-1.5 font-mono text-[11.5px] text-[#cce9ff]/70">
                  Frontier token spend
                </div>
              </div>
              <div>
                <div className="font-display text-[28px] sm:text-[34px] font-light tracking-tight text-[#7fc8ff] leading-none">
                  3.1 µs
                </div>
                <div className="mt-1.5 font-mono text-[11.5px] text-[#cce9ff]/70">
                  Swarm memory IPC
                </div>
              </div>
              <div>
                <div className="font-display text-[28px] sm:text-[34px] font-light tracking-tight text-[#a6f4c5] leading-none">
                  100%
                </div>
                <div className="mt-1.5 font-mono text-[11.5px] text-[#cce9ff]/70">
                  Verified pass rate
                </div>
              </div>
            </div>

            {/* Minimalist Scene Switcher with Hairline Progress */}
            <div className="flex flex-col items-start lg:items-end gap-2">
              <div
                role="group"
                aria-label="Hero artwork switcher"
                className="inline-flex items-center gap-1 bg-[#030710]/75 backdrop-blur-xl border border-white/15 p-1 rounded-full"
              >
                {HERO_SCENES.map((s, idx) => {
                  const isCurrent = activeIdx === idx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={isCurrent}
                      onClick={() => setActiveIdx(idx)}
                      className={`relative overflow-hidden px-3.5 py-1.5 rounded-full font-mono text-[12px] transition-all ${
                        isCurrent
                          ? "bg-white text-[#030710] font-semibold"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      <span className="relative z-10">
                        {s.index} · {s.label}
                      </span>
                      {isCurrent && !paused && (
                        <span
                          key={`prog-${activeIdx}`}
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#006ddd] animate-hero-progress"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="font-mono text-[11.5px] text-[#cce9ff]/60 tracking-tight">
                {activeScene.caption}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SINGLE SLEEK TYPOGRAPHIC TRUST MARQUEE — Zero Box Clutter */}
      <div className="relative z-10 bg-[#030710] border-y border-white/10 py-6 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-6 flex items-center gap-8">
          <div className="hidden md:block shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-[#cce9ff]/45">
            Trusted by AI teams
          </div>
          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="flex shrink-0 items-center gap-10 pr-10 animate-marquee-left">
              {[...ENTERPRISE_LOGOS, ...ENTERPRISE_LOGOS].map((logo, idx) => (
                <div
                  key={`logo-${idx}`}
                  className="flex items-center gap-10 whitespace-nowrap font-display text-[16px] font-medium tracking-tight text-white/55 hover:text-white transition-colors"
                >
                  <span>{logo}</span>
                  <span className="w-1 h-1 rounded-full bg-[#7fc8ff]/40" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
