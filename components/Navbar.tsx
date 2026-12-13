"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, ArrowUpRight, Sparkles } from "lucide-react";
import { BrandMark } from "./BrandMark";

const PLATFORM_PRODUCTS = [
  {
    name: "Nexos Engine",
    href: "/langsmith/engine",
    desc: "Proactive agent engineer: anomaly detection, red teaming & auto-fixes",
  },
  {
    name: "Observability",
    href: "/langsmith/observability",
    desc: "End-to-end distributed tracing, span waterfalls & cost monitoring",
  },
  {
    name: "Evaluation",
    href: "/langsmith/evaluation",
    desc: "Offline/online evals, datasets, annotation queues & Hebbwise tournaments",
  },
  {
    name: "Managed Agents",
    href: "/langsmith/managed-agents",
    desc: "Build and deploy persistent long-running agents in minutes",
  },
  {
    name: "Agent Server",
    href: "/langsmith/agent-server",
    desc: "Horizontally scalable stateful runtime with scale-to-zero & 30+ APIs",
  },
  {
    name: "Sandboxes",
    href: "/langsmith/sandboxes",
    desc: "Sub-second secure computers for untrusted agent code execution",
  },
  {
    name: "Fleet",
    href: "/langsmith/fleet",
    desc: "No-code agents for every business team with shared org memory",
  },
  {
    name: "LLM Gateway",
    href: "/langsmith/llm-gateway",
    desc: "Model routing, failover, budget caps, PII controls & reflex cache",
  },
];

const OSS_AND_MOAT = [
  {
    name: "Deep Agents",
    href: "/deep-agents",
    desc: "Open-source self-evolving harness for long-horizon tasks",
  },
  {
    name: "LangChain / Nexos Core",
    href: "/langchain",
    desc: "Model-agnostic open-source agent framework for any provider",
  },
  {
    name: "LangGraph / Nexos Graph",
    href: "/langgraph",
    desc: "Stateful cyclic graph runtime with durable checkpoints & HITL",
  },
  {
    name: "Neural Mesh & Benchmarks",
    href: "/neural-mesh",
    desc: "Self-evolving synaptic fabric — 70%+ fewer tokens & verified 7-model proof",
    highlight: true,
  },
];

const RESOURCES = [
  { name: "Documentation Hub", href: "/docs", desc: "Full guides for Build, Deploy, Eval, Observe, Govern & Gateways" },
  { name: "Build Overview", href: "/docs/build-overview", desc: "Architecture patterns from full harness to low-level control" },
  { name: "Govern & Agent Registry", href: "/docs/langsmith/govern-overview", desc: "RBAC, ABAC, Tool Gateway & org-wide agent inventory" },
  { name: "Live 7-Model Benchmarks", href: "/neural-mesh#benchmarks", desc: "Empirical proof across all 7 local models: speed, tokens & accuracy" },
  { name: "Customer Stories", href: "/customers", desc: "Production metrics from enterprise teams scaling agents" },
];

export function Navbar() {
  const pathname = usePathname();
  const [isLightNav, setIsLightNav] = useState(false);
  const [openMenu, setOpenMenu] = useState<"products" | "resources" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Adaptive dark/light glass navbar matching langchain.com ScrollTrigger behavior
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);

    // Pricing & Customers start on light background
    if (pathname === "/pricing" || pathname === "/customers") {
      setIsLightNav(true);
    } else {
      setIsLightNav(false);
    }

    const handleScroll = () => {
      const lightSections = document.querySelectorAll<HTMLElement>('[data-light-bg="true"]');
      const navMidY = 85;
      let overLight = false;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= navMidY && rect.bottom >= navMidY) {
          overLight = true;
        }
      });
      setIsLightNav(overLight);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Top Cobalt Announcement Bar — exact #006ddd from langchain.com */}
      <div className="bg-[#006ddd] text-white text-center px-4 py-2 text-[13px] font-mono tracking-tight">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>
            New: <strong>Nexos Managed Agents + Neural Mesh</strong>. Build self-evolving persistent agents with 65–80% fewer prompt tokens.
          </span>
          <span className="opacity-50 hidden sm:inline">|</span>
          <Link
            href="/neural-mesh"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:text-[#e5f4ff]"
          >
            See live 7-model proof <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Adaptive Rounded Glass Navbar */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-3">
        <nav
          onMouseLeave={() => setOpenMenu(null)}
          className={`relative rounded-[10px] border px-5 h-[66px] flex items-center justify-between transition-all duration-300 backdrop-blur-md ${
            isLightNav
              ? "bg-white/90 border-[#dae1e6] text-[#030710] shadow-[0_10px_30px_rgba(3,7,16,0.08)]"
              : "bg-[#030710]/85 border-[#2f4b68]/80 text-[#cce9ff] shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          }`}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <BrandMark
              className="w-6 h-6 transition-transform duration-300 group-hover:rotate-12"
              color={isLightNav ? "#030710" : "#ffffff"}
              accent={isLightNav ? "#006ddd" : "#7fc8ff"}
            />
            <span
              className={`font-display text-[20px] font-semibold tracking-tight ${
                isLightNav ? "text-[#030710]" : "text-white"
              }`}
            >
              Nexos
            </span>
          </Link>

          {/* Desktop Center Links */}
          <div className="hidden lg:flex items-center gap-7 font-mono text-[14px]">
            <button
              type="button"
              onMouseEnter={() => setOpenMenu("products")}
              onClick={() => setOpenMenu(openMenu === "products" ? null : "products")}
              className={`flex items-center gap-1.5 py-2 transition-colors ${
                isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"
              }`}
            >
              Products <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === "products" ? "rotate-180" : ""}`} />
            </button>

            <button
              type="button"
              onMouseEnter={() => setOpenMenu("resources")}
              onClick={() => setOpenMenu(openMenu === "resources" ? null : "resources")}
              className={`flex items-center gap-1.5 py-2 transition-colors ${
                isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"
              }`}
            >
              Resources <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === "resources" ? "rotate-180" : ""}`} />
            </button>

            <Link href="/docs" className={isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"}>
              Docs
            </Link>
            <Link href="/neural-mesh" className="inline-flex items-center gap-1.5 text-[#006ddd] dark:text-[#7fc8ff] font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span className={isLightNav ? "text-[#006ddd]" : "text-[#7fc8ff]"}>Neural Mesh</span>
            </Link>
            <Link href="/customers" className={isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"}>
              Customers
            </Link>
            <Link href="/pricing" className={isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"}>
              Pricing
            </Link>
          </div>

          {/* Desktop Right CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/docs/langsmith/langsmith-setup-overview"
              className={isLightNav ? "btn-primary-light !py-2.5 !px-5" : "btn-primary-dark !py-2.5 !px-5"}
            >
              Try Nexos
            </Link>
            <Link
              href="/pricing#calculator"
              className={isLightNav ? "btn-secondary-light !py-2.5 !px-5" : "btn-secondary-dark !py-2.5 !px-5"}
            >
              Get a demo
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-md border border-current/20"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Products Mega Dropdown */}
          {openMenu === "products" && (
            <div
              onMouseEnter={() => setOpenMenu("products")}
              onMouseLeave={() => setOpenMenu(null)}
              className={`absolute top-[74px] left-0 right-0 rounded-xl border p-6 shadow-2xl grid grid-cols-12 gap-6 ${
                isLightNav
                  ? "bg-white border-[#dae1e6] text-[#030710]"
                  : "bg-[#0d1322] border-[#2f4b68] text-[#e5f4ff]"
              }`}
            >
              <div className="col-span-8">
                <div className="font-mono text-xs uppercase tracking-wider mb-3 opacity-60">
                  Nexos Agent Platform (LangSmith Parity + Neural Mesh)
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {PLATFORM_PRODUCTS.map((p) => (
                    <Link
                      key={p.href}
                      href={p.href}
                      onClick={() => setOpenMenu(null)}
                      className={`p-3 rounded-lg border transition-all ${
                        isLightNav
                          ? "border-transparent hover:border-[#b2deff] hover:bg-[#f2faff]"
                          : "border-transparent hover:border-[#2f4b68] hover:bg-[#161f34]"
                      }`}
                    >
                      <div className="font-mono text-[14px] font-medium flex items-center justify-between">
                        {p.name}
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
                      </div>
                      <p className="text-[12.5px] mt-1 opacity-70 leading-snug">{p.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="col-span-4 border-l pl-6 border-current/10">
                <div className="font-mono text-xs uppercase tracking-wider mb-3 opacity-60">
                  Open Source Stack & Cognitive Moat
                </div>
                <div className="flex flex-col gap-2.5">
                  {OSS_AND_MOAT.map((p) => (
                    <Link
                      key={p.href}
                      href={p.href}
                      onClick={() => setOpenMenu(null)}
                      className={`p-3 rounded-lg border transition-all ${
                        p.highlight
                          ? isLightNav
                            ? "bg-[#e5f4ff] border-[#006ddd]/40 hover:border-[#006ddd]"
                            : "bg-[#161f34] border-[#7fc8ff]/50 hover:border-[#7fc8ff]"
                          : isLightNav
                          ? "border-transparent hover:border-[#b2deff] hover:bg-[#f2faff]"
                          : "border-transparent hover:border-[#2f4b68] hover:bg-[#161f34]"
                      }`}
                    >
                      <div className="font-mono text-[14px] font-medium flex items-center justify-between">
                        <span>{p.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                      </div>
                      <p className="text-[12.5px] mt-1 opacity-75 leading-snug">{p.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Resources Dropdown */}
          {openMenu === "resources" && (
            <div
              onMouseEnter={() => setOpenMenu("resources")}
              onMouseLeave={() => setOpenMenu(null)}
              className={`absolute top-[74px] left-1/4 w-[520px] rounded-xl border p-5 shadow-2xl ${
                isLightNav
                  ? "bg-white border-[#dae1e6] text-[#030710]"
                  : "bg-[#0d1322] border-[#2f4b68] text-[#e5f4ff]"
              }`}
            >
              <div className="font-mono text-xs uppercase tracking-wider mb-3 opacity-60">
                Developer Resources & Empirical Proof
              </div>
              <div className="flex flex-col gap-2">
                {RESOURCES.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    onClick={() => setOpenMenu(null)}
                    className={`p-3 rounded-lg border border-transparent transition-all ${
                      isLightNav
                        ? "hover:border-[#b2deff] hover:bg-[#f2faff]"
                        : "hover:border-[#2f4b68] hover:bg-[#161f34]"
                    }`}
                  >
                    <div className="font-mono text-[14px] font-medium flex items-center justify-between">
                      {r.name}
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
                    </div>
                    <p className="text-[12.5px] mt-0.5 opacity-70">{r.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mt-2 rounded-xl border border-[#2f4b68] bg-[#0d1322] text-[#e5f4ff] p-5 shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="font-mono text-xs uppercase tracking-wider text-[#7fc8ff] mb-2">Platform Products</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {PLATFORM_PRODUCTS.map((p) => (
                <Link key={p.href} href={p.href} onClick={() => setMobileOpen(false)} className="p-2.5 rounded-lg bg-[#161f34]/70 font-mono text-sm">
                  {p.name}
                </Link>
              ))}
            </div>
            <div className="font-mono text-xs uppercase tracking-wider text-[#7fc8ff] mb-2">Open Source & Neural Mesh</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {OSS_AND_MOAT.map((p) => (
                <Link key={p.href} href={p.href} onClick={() => setMobileOpen(false)} className="p-2.5 rounded-lg bg-[#161f34]/70 font-mono text-sm">
                  {p.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-3 border-t border-[#2f4b68]">
              <Link href="/docs" onClick={() => setMobileOpen(false)} className="btn-secondary-dark flex-1">
                Docs
              </Link>
              <Link href="/pricing" onClick={() => setMobileOpen(false)} className="btn-primary-dark flex-1">
                Pricing
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
