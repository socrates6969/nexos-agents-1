"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const HERO_SCENES = [
  {
    id: "einstein",
    src: "/hero/einstein-rocket.jpg",
    index: "01",
    label: "Einstein",
    caption: "Relativistic velocity · Reflex Cache & Ephemeral Harnesses",
    position: "object-[72%_8%]",
  },
  {
    id: "newton",
    src: "/hero/newton-drone-apple.jpg",
    index: "02",
    label: "Newton",
    caption: "Precision orchestration · Swarms & Quadratic Hive-Minds",
    position: "object-[50%_24%]",
  },
  {
    id: "founders",
    src: "/hero/founders-rocket.jpg",
    index: "03",
    label: "Pioneers",
    caption: "Frontier routing · Claude, Gemini & GPT as one",
    position: "object-[70%_18%]",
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

  // Shifts automatically every 5 seconds: Einstein -> Newton -> Pioneers
  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="relative bg-[#030710] text-[#e5f4ff] pt-[108px] sm:pt-[116px] pb-0 overflow-hidden">
      {/* FULL-BLEED MONOCHROME CYCLING ART HERO — Preserving Einstein, Newton & Pioneers */}
      <div className="relative isolate min-h-[600px] lg:min-h-[680px] flex flex-col justify-center overflow-hidden">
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
                className={`w-full h-full object-cover origin-top grayscale contrast-[1.08] ${
                  isNewton ? "brightness-[0.94]" : "brightness-[0.92]"
                } transition-transform duration-[5000ms] ease-out ${
                  scene.position
                } ${isActive ? "scale-[1.02]" : "scale-100"}`}
              />
              {/* Valid Tailwind v3 atmospheric readability scrims — keeps right-side art luminous & faces fully visible */}
              <div
                className={`absolute inset-0 ${
                  isNewton
                    ? "bg-gradient-to-r from-[#030710]/85 via-[#030710]/45 to-transparent"
                    : "bg-gradient-to-r from-[#030710]/90 via-[#030710]/45 to-transparent"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030710] via-transparent to-transparent" />
            </div>
          );
        })}

        {/* FOREGROUND ULTRA-MINIMALIST HERO COPY */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 py-20 sm:py-24">
          <div className="max-w-2xl">
            <h1 className="font-display text-[52px] sm:text-[68px] lg:text-[82px] font-extralight leading-[0.98] tracking-[-0.035em] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.65)]">
              Own your
              <br />
              <span className="text-[#e5f4ff]">intelligence.</span>
            </h1>

            <p className="mt-6 max-w-xl font-display text-[19px] sm:text-[22px] font-light text-[#cce9ff]/90 leading-[1.45] drop-shadow-[0_2px_16px_rgba(0,0,0,0.8)]">
              Dynamic routing across Claude, Gemini &amp; GPT — cutting agent token spend up to{" "}
              <span className="text-white font-medium">95.6%</span> with zero accuracy loss.
            </p>

            <div className="mt-9 flex flex-wrap items-center">
              <Link href="/pricing" className="btn-primary-dark px-6 py-3.5 text-[14px]">
                <span>Start from $79/mo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[12px] text-[#cce9ff]/65">
              <span>2× lower pricing</span>
              <span className="text-white/25">·</span>
              <span>&lt; 2-day payback</span>
              <span className="text-white/25">·</span>
              <span>7,100+ active builders</span>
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
