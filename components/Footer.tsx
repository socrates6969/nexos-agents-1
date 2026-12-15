"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  // Scroll-tracked radial spotlight across full-width outlined NEXOS AGENTS wordmark
  useEffect(() => {
    const svg = svgRef.current;
    const footer = footerRef.current;
    if (!svg || !footer) return;

    let currentX = 200;
    let targetX = 200;
    let rafId: number | null = null;

    const tick = () => {
      const rect = svg.getBoundingClientRect();
      const fRect = footer.getBoundingClientRect();
      const vh = window.innerHeight;
      const radius = Math.max(180, rect.width * 0.24);
      const totalRange = Math.max(1, fRect.bottom - rect.top);
      const scrolled = vh - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalRange));
      targetX = -radius * 0.5 + progress * (rect.width + radius);
      currentX += (targetX - currentX) * 0.14;

      const grad = `radial-gradient(${radius}px at ${currentX}px ${rect.height * 0.5}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.34) 100%)`;
      svg.style.webkitMaskImage = grad;
      svg.style.maskImage = grad;

      if (Math.abs(targetX - currentX) > 0.5) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    tick();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer ref={footerRef} className="bg-[#030710] text-[#cce9ff] border-t border-white/10">
      {/* High-Converting Minimalist Pre-Footer Close */}
      <div className="max-w-[1320px] mx-auto px-6 pt-24 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Converging Synaptic Mesh SVG (userSpaceOnUse fixes center horizontal line!) */}
        <div className="lg:col-span-5 flex justify-center lg:justify-start">
          <svg viewBox="0 0 420 220" className="w-full max-w-[380px] h-auto" aria-hidden="true">
            <defs>
              <linearGradient id="footerWave" gradientUnits="userSpaceOnUse" x1="10" y1="110" x2="395" y2="110">
                <stop offset="0%" stopColor="#006ddd" stopOpacity="0.22" />
                <stop offset="65%" stopColor="#7fc8ff" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#e5f4ff" stopOpacity="1" />
              </linearGradient>
            </defs>
            {[-75, -50, -25, 0, 25, 50, 75].map((offset, idx) => (
              <path
                key={idx}
                d={`M 10 ${110 + offset} C 130 ${110 + offset * 0.9}, 210 ${110 + offset * 0.15}, 395 110`}
                fill="none"
                stroke="url(#footerWave)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                className="animate-dash-flow"
              />
            ))}
            {[60, 120, 180, 240, 310, 395].map((x, i) => (
              <circle
                key={i}
                cx={x}
                cy={110}
                r={i === 5 ? 6 : 3}
                fill="#7fc8ff"
                opacity={0.35 + i * 0.12}
              />
            ))}
          </svg>
        </div>

        {/* Right Conversion CTA */}
        <div className="lg:col-span-7">
          <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#7fc8ff] mb-3">
            2× Lower Pricing · Plans from $79/mo · Cloud MCP
          </div>
          <h2 className="font-display text-[40px] sm:text-[56px] font-extralight leading-[1.04] tracking-tight text-white">
            Keep 95% of your
            <br />
            <span className="text-[#7fc8ff]">AI budget.</span>
          </h2>
          <div className="flex flex-wrap items-center gap-3.5 mt-8">
            <Link href="/pricing" className="btn-primary-dark px-6 py-3.5">
              <span>Start from $79/mo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/docs" className="btn-secondary-dark px-6 py-3.5">
              Read Architecture Docs
            </Link>
          </div>
        </div>
      </div>

      {/* Hairline */}
      <div className="max-w-[1320px] mx-auto px-6">
        <div className="h-px bg-white/10" />
      </div>

      {/* Clean 4-Column Footer Navigation */}
      <div className="max-w-[1320px] mx-auto px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <h3 className="font-mono text-[12px] uppercase tracking-widest text-[#7fc8ff] mb-5">Platform</h3>
          <ul className="space-y-2.5 font-mono text-[13px] text-[#cce9ff]/70">
            <li><Link href="/swarms" className="hover:text-white text-[#7fc8ff]">Decentralized Swarms</Link></li>
            <li><Link href="/hive-mind" className="hover:text-white text-[#7fc8ff]">Quadratic Hive-Minds</Link></li>
            <li><Link href="/llm-routing" className="hover:text-white text-[#7fc8ff]">Dynamic LLM Routing</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Control Plane</Link></li>
            <li><Link href="/langsmith/engine" className="hover:text-white">Nexos Engine</Link></li>
            <li><Link href="/langsmith/observability" className="hover:text-white">Observability</Link></li>
            <li><Link href="/langsmith/sandboxes" className="hover:text-white">Sandboxes</Link></li>
            <li><Link href="/langsmith/llm-gateway" className="hover:text-white">LLM Gateway</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[12px] uppercase tracking-widest text-[#7fc8ff] mb-5">Resources</h3>
          <ul className="space-y-2.5 font-mono text-[13px] text-[#cce9ff]/70">
            <li><Link href="/docs" className="hover:text-white">Documentation</Link></li>
            <li><Link href="/docs/build-overview" className="hover:text-white">Build Overview</Link></li>
            <li><Link href="/docs/langsmith/deploy-overview" className="hover:text-white">Deploy Overview</Link></li>
            <li><Link href="/docs/langsmith/govern-overview" className="hover:text-white">Govern Overview</Link></li>
            <li><Link href="/neural-mesh" className="hover:text-white">Neural Mesh</Link></li>
            <li><Link href="/customers" className="hover:text-white">Customer Stories</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[12px] uppercase tracking-widest text-[#7fc8ff] mb-5">Account</h3>
          <ul className="space-y-2.5 font-mono text-[13px] text-[#cce9ff]/70">
            <li><Link href="/pricing" className="hover:text-white">Plans &amp; Pricing</Link></li>
            <li><Link href="/pricing#calculator" className="hover:text-white">ROI Calculator</Link></li>
            <li><Link href="/login" className="hover:text-white">Sign In</Link></li>
            <li><Link href="/signup" className="hover:text-white">Create Workspace</Link></li>
            <li><Link href="/legal" className="hover:text-white text-[#7fc8ff]">Legal &amp; Data Policy</Link></li>
            <li>
              <a
                href="https://github.com/socrates6969/nexos-agents-1"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                GitHub &amp; SDKs <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[12px] uppercase tracking-widest text-[#7fc8ff] mb-5">
            Release Notes
          </h3>
          {subscribed ? (
            <div className="rounded-lg border border-[#7fc8ff]/40 bg-[#0a0f1d] p-4 flex items-center gap-3 text-sm text-[#e5f4ff]">
              <CheckCircle2 className="w-5 h-5 text-[#a6f4c5] shrink-0" />
              <span>Subscribed to Neural Mesh updates.</span>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
              className="space-y-3"
            >
              <input
                type="email"
                required
                aria-label="Email address for release notes"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg bg-[#0a0f1d] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#cce9ff]/40 focus:outline-none focus:border-[#7fc8ff]"
              />
              <button type="submit" className="btn-primary-dark w-full sm:w-auto py-2.5 px-5 text-[13px]">
                Subscribe
              </button>
            </form>
          )}
          <p className="mt-5 font-mono text-[11.5px] text-[#cce9ff]/40">
            © 2026 Nexos Agents · Powered by Neural Mesh.
          </p>
        </div>
      </div>

      {/* Full-Width Unclipped Outlined Vector Wordmark with Scroll-Tracked Spotlight */}
      <div className="max-w-[1440px] mx-auto px-4 pb-8 pt-2 overflow-hidden select-none">
        <svg
          ref={svgRef}
          viewBox="0 0 1680 185"
          className="w-full h-auto"
          role="img"
          aria-label="NEXOS AGENTS"
        >
          <text
            x="50%"
            y="148"
            textAnchor="middle"
            fill="none"
            stroke="#40668d"
            strokeWidth="2"
            fontFamily="var(--font-display), Manrope, sans-serif"
            fontSize="148"
            fontWeight="300"
            letterSpacing="14"
          >
            NEXOS AGENTS
          </text>
        </svg>
      </div>
    </footer>
  );
}
