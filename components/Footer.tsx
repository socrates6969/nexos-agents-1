"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  // Scroll-tracked radial spotlight across giant outlined NEXOS wordmark (recreating langchain.com inline script 5)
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
      const radius = Math.max(180, rect.width * 0.22);
      const totalRange = Math.max(1, fRect.bottom - rect.top);
      const scrolled = vh - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalRange));
      targetX = -radius * 0.5 + progress * (rect.width + radius);
      currentX += (targetX - currentX) * 0.14;

      const grad = `radial-gradient(${radius}px at ${currentX}px ${rect.height * 0.5}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.32) 100%)`;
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

  return (
    <footer ref={footerRef} className="bg-[#030710] text-[#cce9ff] border-t border-[#2f4b68]/40">
      {/* Pre-Footer Dark CTA Banner — exact langchain.com layout */}
      <div className="max-w-[1320px] mx-auto px-6 pt-24 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Converging Synaptic Mesh SVG */}
        <div className="lg:col-span-5 flex justify-center lg:justify-start">
          <svg viewBox="0 0 420 220" className="w-full max-w-[380px] h-auto" aria-hidden="true">
            <defs>
              <linearGradient id="footerWave" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#006ddd" stopOpacity="0.2" />
                <stop offset="65%" stopColor="#7fc8ff" stopOpacity="0.85" />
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

        {/* Right CTA Copy */}
        <div className="lg:col-span-7">
          <h2 className="font-display text-[44px] sm:text-[60px] font-light leading-[1.05] tracking-tight text-[#7fc8ff]">
            Get started with Nexos
          </h2>
          <div className="flex flex-wrap items-center gap-4 mt-8">
            <Link href="/dashboard" className="btn-primary-dark">
              Launch Control Plane
            </Link>
            <Link href="/pricing" className="btn-secondary-dark">
              View Plans &amp; Unlock
            </Link>
          </div>
          <p className="mt-6 text-[17px] text-[#cce9ff]/80 max-w-xl leading-relaxed">
            Use Nexos, the self-evolving agent platform with Swarms, Hive-Minds, Cloud MCP, Dynamic LLM Routing across Claude, Gemini &amp; GPT models, and Neural Mesh memory.
          </p>
        </div>
      </div>

      {/* Horizontal Hairline */}
      <div className="max-w-[1320px] mx-auto px-6">
        <div className="h-px bg-[#2f4b68]/50" />
      </div>

      {/* 4-Column Footer Navigation */}
      <div className="max-w-[1320px] mx-auto px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <h3 className="font-display text-[18px] font-normal text-[#7fc8ff] mb-5">Products</h3>
          <ul className="space-y-2.5 font-mono text-[13.5px] text-[#cce9ff]/75">
            <li><Link href="/swarms" className="hover:text-white text-[#7fc8ff]">Decentralized Swarms</Link></li>
            <li><Link href="/hive-mind" className="hover:text-white text-[#7fc8ff]">Queen-Worker Hive-Minds</Link></li>
            <li><Link href="/llm-routing" className="hover:text-white text-[#7fc8ff]">Dynamic LLM Routing</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Control Plane Dashboard</Link></li>
            <li><Link href="/langsmith/engine" className="hover:text-white">Nexos Engine</Link></li>
            <li><Link href="/langsmith/observability" className="hover:text-white">Nexos Observability</Link></li>
            <li><Link href="/langsmith/evaluation" className="hover:text-white">Nexos Evaluation</Link></li>
            <li><Link href="/langsmith/managed-agents" className="hover:text-white">Nexos Managed Agents</Link></li>
            <li><Link href="/langsmith/agent-server" className="hover:text-white">Nexos Agent Server</Link></li>
            <li><Link href="/langsmith/sandboxes" className="hover:text-white">Nexos Sandboxes</Link></li>
            <li><Link href="/langsmith/llm-gateway" className="hover:text-white">Nexos LLM Gateway</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-[18px] font-normal text-[#7fc8ff] mb-5">Resources</h3>
          <ul className="space-y-2.5 font-mono text-[13.5px] text-[#cce9ff]/75">
            <li><Link href="/docs" className="hover:text-white">Documentation</Link></li>
            <li><Link href="/docs/build-overview" className="hover:text-white">Build Overview</Link></li>
            <li><Link href="/docs/langsmith/deploy-overview" className="hover:text-white">Deploy Overview</Link></li>
            <li><Link href="/docs/langsmith/tool-gateway" className="hover:text-white">Tool Gateway Docs</Link></li>
            <li><Link href="/docs/langsmith/govern-overview" className="hover:text-white">Govern Overview</Link></li>
            <li><Link href="/docs/langsmith/agent-registry" className="hover:text-white">Agent Registry</Link></li>
            <li><Link href="/neural-mesh" className="hover:text-white">Neural Mesh Architecture</Link></li>
            <li><Link href="/neural-mesh#frontier-savings" className="hover:text-white">Frontier Savings Proof</Link></li>
            <li><Link href="/customers" className="hover:text-white">Customer Stories</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-[18px] font-normal text-[#7fc8ff] mb-5">Platform & Pricing</h3>
          <ul className="space-y-2.5 font-mono text-[13.5px] text-[#cce9ff]/75">
            <li><Link href="/pricing" className="hover:text-white">Commercial Plans &amp; Paywall</Link></li>
            <li><Link href="/login" className="hover:text-white">Customer Sign In</Link></li>
            <li><Link href="/signup" className="hover:text-white">Create Workspace Account</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Control Plane Dashboard</Link></li>
            <li><Link href="/pricing#calculator" className="hover:text-white">Frontier ROI Calculator</Link></li>
            <li><Link href="/neural-mesh#trainer" className="hover:text-white">Custom Domain Agent Trainer</Link></li>
            <li>
              <a
                href="https://github.com/socrates6969/nexos-agents-1"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                GitHub Repository &amp; SDKs <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-[18px] font-normal text-[#7fc8ff] mb-5">
            Sign up for our newsletter to stay up to date
          </h3>
          {subscribed ? (
            <div className="rounded-lg border border-[#7fc8ff]/40 bg-[#0d1322] p-4 flex items-center gap-3 text-sm text-[#e5f4ff]">
              <CheckCircle2 className="w-5 h-5 text-[#7fc8ff] shrink-0" />
              <span>Subscribed! You&apos;ll receive Neural Mesh release notes & agent engineering guides.</span>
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="w-full rounded-[6px] bg-[#0d1322] border border-[#2f4b68] px-4 py-3 text-sm text-white placeholder:text-[#cce9ff]/45 focus:outline-none focus:border-[#7fc8ff]"
              />
              <button type="submit" className="btn-primary-dark w-full sm:w-auto">
                Subscribe
              </button>
            </form>
          )}
          <p className="mt-5 font-mono text-xs text-[#cce9ff]/45">
            © 2026 Nexos Agents. Open Agent Engineering Platform powered by Neural Mesh &amp; Hebbwise.
          </p>
        </div>
      </div>

      {/* Giant Outlined Vector Wordmark with Scroll-Tracked Radial Mask */}
      <div className="max-w-[1440px] mx-auto px-4 pb-8 pt-4 overflow-hidden select-none">
        <svg
          ref={svgRef}
          viewBox="0 0 1200 185"
          className="w-full h-auto"
          aria-label="NEXOS"
        >
          <text
            x="50%"
            y="150"
            textAnchor="middle"
            fill="none"
            stroke="#40668d"
            strokeWidth="2"
            fontFamily="var(--font-display), Manrope, sans-serif"
            fontSize="178"
            fontWeight="300"
            letterSpacing="18"
          >
            NEXOS AGENTS
          </text>
        </svg>
      </div>
    </footer>
  );
}
