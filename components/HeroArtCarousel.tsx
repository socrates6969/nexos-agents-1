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
    position: "object-[72%_6%]",
    flipX: false,
  },
  {
    id: "newton",
    src: "/hero/newton-drone-apple.jpg",
    index: "02",
    label: "Newton",
    caption: "Precision orchestration · Swarms & Quadratic Hive-Minds",
    // Horizontally mirrored (zero text in artwork) so Newton & the apple tree sit cleanly
    // unobstructed on the bright right half while the rocket-apple soars in the upper-left sky
    position: "object-[32%_22%]",
    flipX: true,
  },
  {
    id: "founders",
    src: "/hero/founders-rocket.jpg",
    index: "03",
    label: "Pioneers",
    caption: "Frontier routing · Claude, Gemini & GPT as one",
    position: "object-[70%_14%]",
    flipX: false,
  },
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
    <section className="relative bg-[#030710] text-[#e5f4ff] overflow-hidden">
      {/* FULL-BLEED MONOCHROME CYCLING ART HERO — Preserving Einstein, Newton & Pioneers */}
      <div className="relative isolate min-h-[100svh] sm:min-h-[760px] lg:min-h-[820px] flex flex-col justify-end overflow-hidden">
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
              <div className={`w-full h-full ${scene.flipX ? "-scale-x-100" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={scene.src}
                  alt={scene.caption}
                  className={`w-full h-full object-cover origin-top grayscale contrast-[1.06] ${
                    isNewton ? "brightness-[0.95]" : "brightness-[0.92]"
                  } transition-transform duration-[5000ms] ease-out ${
                    scene.position
                  } ${isActive ? "scale-[1.02]" : "scale-100"}`}
                />
              </div>
              {/* Soft editorial readability scrim: keeps right-side subjects luminous while anchoring lower-left typography */}
              <div
                className={`absolute inset-0 ${
                  isNewton
                    ? "bg-gradient-to-r from-[#030710]/85 via-[#030710]/30 to-transparent"
                    : "bg-gradient-to-r from-[#030710]/90 via-[#030710]/40 to-transparent"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030710] via-[#030710]/20 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030710]/70 to-transparent" />
            </div>
          );
        })}

        {/* FOREGROUND ULTRA-MINIMALIST HERO COPY — Anchored cleanly in lower-left so rocket-apple, Einstein's head & Pioneers stay unobstructed */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 pt-36 sm:pt-44 pb-16 sm:pb-24">
          <div className="max-w-xl">
            <h1 className="font-display text-[52px] sm:text-[68px] lg:text-[82px] font-extralight leading-[0.98] tracking-[-0.035em] text-white drop-shadow-[0_6px_32px_rgba(0,0,0,0.75)]">
              Own your
              <br />
              <span className="text-[#e5f4ff]">intelligence.</span>
            </h1>

            <p className="mt-6 max-w-lg font-display text-[18px] sm:text-[21px] font-light text-[#d7eeff]/90 leading-[1.48] drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]">
              Dynamic routing across Claude, Gemini &amp; GPT — cutting agent token spend up to{" "}
              <span className="text-white font-medium">95.6%</span> with zero accuracy loss.
            </p>

            <div className="mt-9 flex flex-wrap items-center">
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#030710] hover:bg-[#e5f4ff] px-7 py-3.5 font-display text-[14.5px] font-semibold tracking-tight shadow-[0_10px_30px_rgba(0,0,0,0.35)] hover:shadow-[0_0_28px_rgba(127,200,255,0.45)] transition-all duration-200 hover:-translate-y-[1px]"
              >
                <span>Start from $79/mo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[13px] font-normal text-[#cce9ff]/75 drop-shadow-[0_1px_10px_rgba(0,0,0,0.8)]">
              <span>2× lower pricing</span>
              <span className="text-white/30">·</span>
              <span>&lt; 2-day payback</span>
              <span className="text-white/30">·</span>
              <span>7,100+ active builders</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
