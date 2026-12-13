"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  ArrowUpRight,
  LayoutDashboard,
  LogIn,
  LogOut,
  Lock,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useAuth } from "./AuthProvider";

const PLATFORM_PRODUCTS = [
  {
    name: "Control Plane Dashboard",
    href: "/dashboard",
    desc: "Create agents, Swarms & Hive-Minds, inspect spans, evals & live spend",
    highlight: true,
  },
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
    name: "LLM Gateway & Fleet",
    href: "/langsmith/llm-gateway",
    desc: "Model routing, failover, budget caps, PII controls & reflex cache",
  },
];

const COLLECTIVE_AND_OSS = [
  {
    name: "Decentralized Swarms",
    href: "/swarms",
    desc: "Leaderless P2P work-stealing clusters + CRDT gossip state sync",
    highlight: true,
  },
  {
    name: "Hive-Minds (Quadratic Voting)",
    href: "/hive-mind",
    desc: "Queen-Worker decomposition with C(v)=v² quadratic consensus voting",
    highlight: true,
  },
  {
    name: "Dynamic LLM Routing",
    href: "/llm-routing",
    desc: "Per-turn routing across Gemini 4 & Claude 5.5 — save up to 89.1%",
    highlight: true,
  },
  {
    name: "Neural Mesh & Domain Trainer",
    href: "/neural-mesh",
    desc: "Self-evolving synaptic fabric, Ephemeral Harnesses & Reflex Cache",
  },
  {
    name: "Deep Agents / Core / Graph",
    href: "/deep-agents",
    desc: "Open-source frameworks + Python & TypeScript Nexos v2 SDK",
  },
];

const RESOURCES = [
  { name: "Documentation Hub", href: "/docs", desc: "Full guides for Build, Deploy, Eval, Observe, Govern & Gateways" },
  { name: "Build Overview", href: "/docs/build-overview", desc: "Architecture patterns from Swarms & Hive-Minds to low-level graphs" },
  { name: "Govern & Agent Registry", href: "/docs/langsmith/govern-overview", desc: "RBAC, ABAC, Tool Gateway & org-wide agent inventory" },
  { name: "Frontier Savings Study", href: "/llm-routing", desc: "Gemini 4 (Hydrogen/Neon/Carbon) vs Claude 5.5 (Sonnet/Opus) proof" },
  { name: "Customer Stories", href: "/customers", desc: "Production metrics from enterprise teams scaling agents" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isLightNav, setIsLightNav] = useState(false);
  const [openMenu, setOpenMenu] = useState<"products" | "resources" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);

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

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Top Cobalt Announcement Bar — exact #006ddd */}
      <div className="bg-[#006ddd] text-white text-center px-4 py-2 text-[13px] font-mono tracking-tight">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>
            Launch: <strong>Nexos Swarms, Hive-Minds &amp; Dynamic LLM Routing</strong> — cut Gemini 4 Carbon &amp; Claude Opus 5.5 bills up to 89.1%.
          </span>
          <span className="opacity-50 hidden sm:inline">|</span>
          <Link
            href="/llm-routing"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:text-[#e5f4ff]"
          >
            Inspect Frontier Savings <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Adaptive Rounded Glass Navbar */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-3">
        <nav
          onMouseLeave={() => setOpenMenu(null)}
          className={`relative rounded-[10px] border px-5 h-[66px] flex items-center justify-between transition-all duration-300 backdrop-blur-md ${
            isLightNav
              ? "bg-white/92 border-[#dae1e6] text-[#030710] shadow-[0_10px_30px_rgba(3,7,16,0.08)]"
              : "bg-[#030710]/88 border-[#2f4b68]/80 text-[#cce9ff] shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          }`}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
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
          <div className="hidden lg:flex items-center gap-6 font-mono text-[13.5px]">
            <button
              type="button"
              onMouseEnter={() => setOpenMenu("products")}
              onClick={() => setOpenMenu(openMenu === "products" ? null : "products")}
              className={`flex items-center gap-1 py-2 transition-colors ${
                isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"
              }`}
            >
              Products <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === "products" ? "rotate-180" : ""}`} />
            </button>

            <Link
              href="/swarms"
              className={pathname === "/swarms" ? "text-[#7fc8ff] font-semibold" : isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"}
            >
              Swarms
            </Link>

            <Link
              href="/hive-mind"
              className={pathname === "/hive-mind" ? "text-[#7fc8ff] font-semibold" : isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"}
            >
              Hive-Minds
            </Link>

            <Link
              href="/llm-routing"
              className={`inline-flex items-center gap-1 font-medium ${
                isLightNav ? "text-[#006ddd]" : "text-[#7fc8ff]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> LLM Routing
            </Link>

            <button
              type="button"
              onMouseEnter={() => setOpenMenu("resources")}
              onClick={() => setOpenMenu(openMenu === "resources" ? null : "resources")}
              className={`flex items-center gap-1 py-2 transition-colors ${
                isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"
              }`}
            >
              Resources <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === "resources" ? "rotate-180" : ""}`} />
            </button>

            <Link href="/pricing" className={isLightNav ? "hover:text-[#006ddd]" : "hover:text-white"}>
              Pricing
            </Link>
          </div>

          {/* Desktop Right Auth & Dashboard Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className={isLightNav ? "btn-primary-light !py-2 !px-4" : "btn-primary-dark !py-2 !px-4"}
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <span
                  className={`font-mono text-[11.5px] uppercase px-2.5 py-1.5 rounded-md border ${
                    user.paid
                      ? "bg-[#027a48]/20 border-[#027a48]/60 text-[#a6f4c5]"
                      : isLightNav
                      ? "bg-[#fef3c7] border-[#f59e0b] text-[#92400e]"
                      : "bg-[#7a2e0e]/40 border-[#f79009]/60 text-[#fec84b]"
                  }`}
                >
                  {user.paid ? user.plan : "Paywall Locked"}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={`Log out (${user.email})`}
                  className={`p-2 rounded-md border transition-colors ${
                    isLightNav
                      ? "border-[#dae1e6] text-[#030710] hover:bg-[#f2faff]"
                      : "border-[#2f4b68] text-[#cce9ff] hover:border-[#7fc8ff] hover:text-white"
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={isLightNav ? "btn-secondary-light !py-2 !px-4" : "btn-secondary-dark !py-2 !px-4"}
                >
                  <LogIn className="w-4 h-4" /> Log in
                </Link>
                <Link
                  href="/dashboard"
                  className={isLightNav ? "btn-primary-light !py-2 !px-4" : "btn-primary-dark !py-2 !px-4"}
                >
                  <Lock className="w-3.5 h-3.5" /> Dashboard
                </Link>
              </>
            )}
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
              <div className="col-span-7">
                <div className="font-mono text-xs uppercase tracking-wider mb-3 opacity-60">
                  Nexos Agent Control Plane (LangSmith Parity + Paywall Suite)
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {PLATFORM_PRODUCTS.map((p) => (
                    <Link
                      key={p.href}
                      href={p.href}
                      onClick={() => setOpenMenu(null)}
                      className={`p-3 rounded-lg border transition-all ${
                        p.highlight
                          ? isLightNav
                            ? "bg-[#e5f4ff] border-[#006ddd]/50 hover:border-[#006ddd]"
                            : "bg-[#161f34] border-[#7fc8ff]/50 hover:border-[#7fc8ff]"
                          : isLightNav
                          ? "border-transparent hover:border-[#b2deff] hover:bg-[#f2faff]"
                          : "border-transparent hover:border-[#2f4b68] hover:bg-[#161f34]"
                      }`}
                    >
                      <div className="font-mono text-[13.5px] font-medium flex items-center justify-between">
                        {p.name}
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-55" />
                      </div>
                      <p className="text-[12.5px] mt-1 opacity-75 leading-snug">{p.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="col-span-5 border-l pl-6 border-current/10">
                <div className="font-mono text-xs uppercase tracking-wider mb-3 opacity-60">
                  Collective Intelligence, Routing &amp; SDKs
                </div>
                <div className="flex flex-col gap-2">
                  {COLLECTIVE_AND_OSS.map((p) => (
                    <Link
                      key={p.href}
                      href={p.href}
                      onClick={() => setOpenMenu(null)}
                      className={`p-3 rounded-lg border transition-all ${
                        p.highlight
                          ? isLightNav
                            ? "bg-[#e5f4ff]/70 border-[#006ddd]/35 hover:border-[#006ddd]"
                            : "bg-[#161f34]/80 border-[#7fc8ff]/40 hover:border-[#7fc8ff]"
                          : isLightNav
                          ? "border-transparent hover:border-[#b2deff] hover:bg-[#f2faff]"
                          : "border-transparent hover:border-[#2f4b68] hover:bg-[#161f34]"
                      }`}
                    >
                      <div className="font-mono text-[13.5px] font-medium flex items-center justify-between">
                        <span>{p.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                      </div>
                      <p className="text-[12.5px] mt-0.5 opacity-75 leading-snug">{p.desc}</p>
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
              className={`absolute top-[74px] left-1/3 w-[520px] rounded-xl border p-5 shadow-2xl ${
                isLightNav
                  ? "bg-white border-[#dae1e6] text-[#030710]"
                  : "bg-[#0d1322] border-[#2f4b68] text-[#e5f4ff]"
              }`}
            >
              <div className="font-mono text-xs uppercase tracking-wider mb-3 opacity-60">
                Developer Docs, SDKs &amp; Frontier Research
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
            <div className="font-mono text-xs uppercase tracking-wider text-[#7fc8ff] mb-2">
              Collective Intelligence &amp; Routing
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {COLLECTIVE_AND_OSS.map((p) => (
                <Link key={p.href} href={p.href} onClick={() => setMobileOpen(false)} className="p-2.5 rounded-lg bg-[#161f34] font-mono text-sm border border-[#2f4b68]">
                  {p.name}
                </Link>
              ))}
            </div>
            <div className="font-mono text-xs uppercase tracking-wider text-[#7fc8ff] mb-2">Platform Products</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {PLATFORM_PRODUCTS.map((p) => (
                <Link key={p.href} href={p.href} onClick={() => setMobileOpen(false)} className="p-2.5 rounded-lg bg-[#161f34]/70 font-mono text-sm">
                  {p.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-3 border-t border-[#2f4b68]">
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="btn-primary-dark flex-1">
                    Dashboard ({user.plan})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="btn-secondary-dark flex-1"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-secondary-dark flex-1">
                    Log in
                  </Link>
                  <Link href="/pricing" onClick={() => setMobileOpen(false)} className="btn-primary-dark flex-1">
                    Unlock Plans
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
