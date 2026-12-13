"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";

gsap.registerPlugin(ScrollTrigger);

const CASE_STUDIES = [
  {
    company: "Enterprise Service Ops",
    metric: "80% faster",
    headline: "Reduced production case resolution time by 80% with Observability + Neural Mesh",
    detail: "Shared synaptic memory let L2 triage agents inherit verified runbooks from peer agents in 3.3 µs.",
    href: "/customers",
  },
  {
    company: "SaaS Support Platform",
    metric: "8.7x faster",
    headline: "Built a code-first evaluation pipeline achieving 8.7x faster feedback loops",
    detail: "Pairwise experiments + automated invariant verifiers cut release verification from days to minutes.",
    href: "/customers",
  },
  {
    company: "Global FinTech Infrastructure",
    metric: "90% fewer escalations",
    headline: "Cut engineering escalations by 90% with anticipatory hazard guards",
    detail: "Obstacle Predictor intercepted concurrency deadlocks and ASC-606 billing cutoffs before execution.",
    href: "/customers",
  },
  {
    company: "Multi-Agent Research Lab",
    metric: "74% token savings",
    headline: "Slashed monthly LLM token spend by 74% using Ephemeral Harness slicing",
    detail: "Replaced monolithic 15-tool prompts with domain-scoped harnesses and verified engram reflex caching.",
    href: "/neural-mesh",
  },
  {
    company: "Sovereign Legal AI",
    metric: "100% air-gapped",
    headline: "Deployed self-evolving 7B local agents outperforming stateless 27B baselines",
    detail: "Zero-data-retention Kubernetes Helm cluster running compiled Rust Hebbian coprocessors.",
    href: "/neural-mesh",
  },
];

export function CustomerCarouselSection() {
  const lineRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  // Exact GSAP ScrollTrigger scrubbed vertical blue milestone dot matching langchain.com inline script 4!
  useEffect(() => {
    const line = lineRef.current;
    const dot = dotRef.current;
    if (!line || !dot) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: line,
        start: "top 60%",
        end: "bottom 50%",
        onUpdate: (self) => {
          const pct = 8 + self.progress * 84;
          gsap.set(dot, { top: `${pct}%` });
        },
      });
    }, lineRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      data-light-bg="true"
      className="bg-[#f2faff] text-[#030710] py-24 sm:py-28 border-t border-[#dae1e6]"
    >
      <div className="max-w-[1340px] mx-auto px-6 relative">
        {/* Left Vertical Timeline Guide & Scrubbed #006ddd Milestone Dot */}
        <div
          ref={lineRef}
          className="hidden xl:block absolute left-2 top-0 bottom-0 w-px bg-[#dae1e6]"
        >
          <div
            ref={dotRef}
            className="absolute -left-[5px] top-[8%] w-[11px] h-[11px] rounded-full bg-[#006ddd] shadow-[0_0_12px_rgba(0,109,221,0.55)]"
          />
        </div>

        <div className="xl:pl-14">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <h2 className="font-display text-[38px] sm:text-[54px] font-light leading-[1.06] tracking-tight text-[#030710] max-w-2xl">
              Learn from teams running agents in production
            </h2>
            <Link href="/customers" className="btn-primary-light self-start md:self-auto">
              More customer stories
            </Link>
          </div>

          {/* Swiper.js Production Case Study Carousel */}
          <div className="relative">
            <Swiper
              modules={[Navigation, Pagination]}
              spaceBetween={20}
              slidesPerView={1}
              breakpoints={{
                768: { slidesPerView: 2 },
                1100: { slidesPerView: 3 },
              }}
              navigation={{
                prevEl: ".nexos-swiper-prev",
                nextEl: ".nexos-swiper-next",
              }}
              pagination={{
                el: ".nexos-swiper-dots",
                clickable: true,
              }}
              className="!pb-4"
            >
              {CASE_STUDIES.map((cs) => (
                <SwiperSlide key={cs.headline} className="!h-auto">
                  <div className="h-full rounded-2xl bg-white border border-[#b2deff] p-7 flex flex-col justify-between shadow-[0_6px_24px_rgba(0,109,221,0.05)] hover:border-[#006ddd] transition-colors">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-5">
                        <span className="font-mono text-[13px] font-semibold uppercase tracking-wider text-[#006ddd]">
                          {cs.company}
                        </span>
                        <span className="font-mono text-[13px] px-2.5 py-1 rounded bg-[#e5f4ff] text-[#030710] font-semibold">
                          {cs.metric}
                        </span>
                      </div>
                      <h3 className="font-display text-[23px] font-normal leading-snug text-[#030710]">
                        {cs.headline}
                      </h3>
                      <p className="mt-3.5 text-[15px] text-[#030710]/70 leading-relaxed">
                        {cs.detail}
                      </p>
                    </div>
                    <Link
                      href={cs.href}
                      className="mt-7 inline-flex items-center gap-2 font-mono text-[14px] font-medium text-[#030710] hover:text-[#006ddd]"
                    >
                      Read Use Case <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Controls Row: Dots + Prev/Next Buttons */}
            <div className="mt-6 flex items-center justify-between">
              <div className="nexos-swiper-dots flex items-center gap-2" />
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Previous slide"
                  className="nexos-swiper-prev w-11 h-11 rounded-md border border-[#030710]/15 bg-white flex items-center justify-center text-[#030710] hover:border-[#006ddd] hover:text-[#006ddd] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  className="nexos-swiper-next w-11 h-11 rounded-md border border-[#030710]/15 bg-white flex items-center justify-center text-[#030710] hover:border-[#006ddd] hover:text-[#006ddd] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Community Scale & Empirical Metrics Band */}
          <div className="mt-24 pt-16 border-t border-[#dae1e6]">
            <h2 className="font-display text-[38px] sm:text-[58px] font-light leading-[1.06] tracking-tight text-[#030710] max-w-3xl">
              Built for the largest agent builder ecosystem in AI
            </h2>
            <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-10">
              <div>
                <div className="font-display text-[56px] sm:text-[72px] font-light tracking-tight text-[#030710] leading-none">
                  70%+
                </div>
                <div className="mt-3 font-mono text-[14.5px] text-[#030710]/70">
                  Prompt token reduction via Ephemeral Harness slicing
                </div>
              </div>
              <div>
                <div className="font-display text-[56px] sm:text-[72px] font-light tracking-tight text-[#030710] leading-none">
                  3.3 µs
                </div>
                <div className="mt-3 font-mono text-[14.5px] text-[#030710]/70">
                  P50 Zero-Copy Shared Memory Bus agent IPC latency
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-[56px] sm:text-[72px] font-light tracking-tight text-[#030710] leading-none">
                    100%
                  </span>
                  <span className="font-mono text-[17px] leading-tight text-[#030710]/85">
                    LangChain &amp;
                    <br />
                    LangGraph compatible
                  </span>
                </div>
                <div className="mt-3 font-mono text-[14.5px] text-[#030710]/70">
                  Drop-in Neural Mesh middleware for any agent stack
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
