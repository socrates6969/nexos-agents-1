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
    metric: "-80% resolution time",
    headline: "Shared synaptic memory let triage agents inherit verified runbooks in 3.3 µs.",
    href: "/customers",
  },
  {
    company: "Global FinTech",
    metric: "-90% escalations",
    headline: "Causal obstacle guards intercepted deadlocks and ASC-606 cutoffs pre-flight.",
    href: "/customers",
  },
  {
    company: "Multi-Agent Research Lab",
    metric: "-74% token spend",
    headline: "Ephemeral Harness slicing replaced monolithic 15-tool prompts with reflex caching.",
    href: "/neural-mesh",
  },
  {
    company: "SaaS Support Platform",
    metric: "8.7× faster evals",
    headline: "Automated invariant verifiers compressed release QA from days to minutes.",
    href: "/customers",
  },
  {
    company: "Sovereign Legal AI",
    metric: "100% air-gapped",
    headline: "Self-evolving 7B VPC agents outperformed stateless 27B baselines with zero data egress.",
    href: "/neural-mesh",
  },
];

export function CustomerCarouselSection() {
  const lineRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const line = lineRef.current;
    const dot = dotRef.current;
    if (!line || !dot) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1280px)", () => {
      ScrollTrigger.create({
        trigger: line,
        start: "top 60%",
        end: "bottom 50%",
        onUpdate: (self) => {
          const pct = 8 + self.progress * 84;
          gsap.set(dot, { top: `${pct}%` });
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      data-light-bg="true"
      className="bg-[#f2faff] text-[#030710] py-24 sm:py-28 border-t border-[#dae1e6]"
    >
      <div className="max-w-[1340px] mx-auto px-6 relative">
        {/* Scrubbed Milestone Guide on XL */}
        <div
          ref={lineRef}
          className="hidden xl:block absolute left-2 top-0 bottom-0 w-px bg-[#dae1e6]"
          aria-hidden="true"
        >
          <div
            ref={dotRef}
            className="absolute -left-[5px] top-[8%] w-[11px] h-[11px] rounded-full bg-[#006ddd] shadow-[0_0_12px_rgba(0,109,221,0.55)]"
          />
        </div>

        <div className="xl:pl-14 space-y-20">
          {/* Sculptural Proof Metrics First — Immediate Visual Authority */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-16 border-b border-[#dae1e6]">
            <div>
              <div className="font-display text-[52px] sm:text-[66px] font-extralight tracking-tight text-[#030710] leading-none">
                -95.6%
              </div>
              <div className="mt-3 font-mono text-[13px] text-[#030710]/65">
                Max frontier spend reduction
              </div>
            </div>
            <div>
              <div className="font-display text-[52px] sm:text-[66px] font-extralight tracking-tight text-[#006ddd] leading-none">
                3.3 µs
              </div>
              <div className="mt-3 font-mono text-[13px] text-[#030710]/65">
                Zero-copy shared memory IPC
              </div>
            </div>
            <div>
              <div className="font-display text-[52px] sm:text-[66px] font-extralight tracking-tight text-[#030710] leading-none">
                &lt; 14d
              </div>
              <div className="mt-3 font-mono text-[13px] text-[#030710]/65">
                Typical license payback window
              </div>
            </div>
          </div>

          {/* Minimalist Case Study Carousel */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#006ddd] font-semibold mb-2.5">
                  Production Proof
                </div>
                <h2 className="font-display text-[36px] sm:text-[48px] font-extralight leading-[1.06] tracking-tight text-[#030710]">
                  Teams scaling on Nexos.
                </h2>
              </div>
              <Link href="/customers" className="btn-secondary-light self-start md:self-auto">
                All stories <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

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
                  <SwiperSlide key={cs.company} className="!h-auto">
                    <div className="h-full rounded-2xl bg-white border border-[#dcecf9] p-7 flex flex-col justify-between shadow-[0_6px_24px_rgba(0,109,221,0.04)] hover:border-[#006ddd] hover:-translate-y-0.5 transition-all">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-6">
                          <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[#006ddd]">
                            {cs.company}
                          </span>
                          <span className="font-mono text-[12px] px-2.5 py-0.5 rounded-full bg-[#e5f4ff] text-[#030710] font-semibold">
                            {cs.metric}
                          </span>
                        </div>
                        <p className="font-display text-[20px] font-normal leading-snug text-[#030710]">
                          {cs.headline}
                        </p>
                      </div>
                      <Link
                        href={cs.href}
                        className="mt-8 inline-flex items-center gap-1.5 font-mono text-[13px] font-medium text-[#030710]/70 hover:text-[#006ddd] transition-colors"
                      >
                        Read case <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>

              <div className="mt-6 flex items-center justify-between">
                <div className="nexos-swiper-dots flex items-center gap-2" />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    className="nexos-swiper-prev w-10 h-10 rounded-lg border border-[#030710]/15 bg-white flex items-center justify-center text-[#030710] hover:border-[#006ddd] hover:text-[#006ddd] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    className="nexos-swiper-next w-10 h-10 rounded-lg border border-[#030710]/15 bg-white flex items-center justify-center text-[#030710] hover:border-[#006ddd] hover:text-[#006ddd] transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
