"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
    desc: "Per-turn routing across Claude, Gemini & GPT — save up to 95.6%",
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
  { name: "Frontier Savings Study", href: "/llm-routing", desc: "Claude 5.5, Gemini 4 & GPT-6.3 Astra / GPT-5.4 token savings proof" },
  { name: "Customer Stories", href: "/customers", desc: "Production metrics from enterprise teams scaling agents" },
];

// Silky synchronized curve so nav glass, text, SVG logo, pills, and CTAs cross-dissolve seamlessly with 0 muddy-grey stops
const SMOOTH_EASE = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const startsLight = pathname === "/pricing" || pathname === "/customers";
  const [isLightMode, setIsLightMode] = useState<boolean>(startsLight);
  const [openMenu, setOpenMenu] = useState<"products" | "resources" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const lightRef = useRef<boolean>(startsLight);

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleCloseMenu = useCallback(() => {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 150);
  }, [cancelCloseTimer]);

  const openDropdown = useCallback(
    (menu: "products" | "resources") => {
      cancelCloseTimer();
      setOpenMenu(menu);
    },
    [cancelCloseTimer]
  );

  // Seamless rAF background detection centered on the floating navbar with subtle hysteresis to eliminate boundary flicker
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    cancelCloseTimer();

    const initialLight = pathname === "/pricing" || pathname === "/customers";
    lightRef.current = initialLight;
    setIsLightMode(initialLight);

    const evaluateSurface = () => {
      rafRef.current = null;
      const lightSections = document.querySelectorAll<HTMLElement>('[data-light-bg="true"]');
      if (lightSections.length === 0) {
        if (lightRef.current) {
          lightRef.current = false;
          setIsLightMode(false);
        }
        return;
      }

      const navRect = navRef.current?.getBoundingClientRect();
      const navTop = navRect ? navRect.top : 44;
      const navBottom = navRect ? navRect.bottom : 110;
      const navHeight = Math.max(1, navBottom - navTop);

      let overlap = 0;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const segTop = Math.max(navTop, rect.top);
        const segBottom = Math.min(navBottom, rect.bottom);
        if (segBottom > segTop) {
          overlap += segBottom - segTop;
        }
      });

      const ratio = overlap / navHeight;
      // Gentle hysteresis (enter light at >= 52% coverage, leave light at <= 42% coverage) prevents boundary jitter
      const nextLight = lightRef.current ? ratio > 0.42 : ratio >= 0.52;
      if (nextLight !== lightRef.current) {
        lightRef.current = nextLight;
        setIsLightMode(nextLight);
      }
    };

    const scheduleEval = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(evaluateSurface);
      }
    };

    evaluateSurface();
    const settleTimer = setTimeout(evaluateSurface, 80);

    window.addEventListener("scroll", scheduleEval, { passive: true });
    window.addEventListener("resize", scheduleEval, { passive: true });

    return () => {
      clearTimeout(settleTimer);
      window.removeEventListener("scroll", scheduleEval);
      window.removeEventListener("resize", scheduleEval);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [pathname, cancelCloseTimer]);

  // Close menus on Escape or clicking outside header
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setOpenMenu(null);
    setMobileOpen(false);
    router.push("/");
  };

  const isRouteActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div ref={headerRef} className="fixed top-0 left-0 right-0 z-50">
      {/* Top Cobalt Announcement Bar — compact & single-line safe on mobile and desktop */}
      <div className="bg-[#006ddd] text-white text-center px-3 sm:px-4 py-1.5 sm:py-2 text-[12px] sm:text-[13px] font-mono tracking-tight border-b border-white/15">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-x-2.5 truncate">
          <span className="truncate">
            <strong className="font-semibold">Nexos v2 Launch:</strong>{" "}
            <span className="hidden md:inline">
              Swarms, Hive-Minds, Cloud MCP &amp; Dynamic Routing — cut Claude, Gemini &amp; GPT bills up to 95.6%.
            </span>
            <span className="md:hidden">Swarms, Hive-Minds &amp; -95.6% Claude/Gemini/GPT Savings</span>
          </span>
          <span className="opacity-50 hidden sm:inline">|</span>
          <Link
            href="/llm-routing"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:text-[#e5f4ff] shrink-0"
          >
            <span>See Proof</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Seamless Silky Cross-Dissolving Frosted Glass Navbar */}
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 pt-2.5 sm:pt-3">
        <div
          className="relative"
          onMouseEnter={cancelCloseTimer}
          onMouseLeave={scheduleCloseMenu}
        >
          <nav
            ref={navRef}
            data-theme-mode={isLightMode ? "light" : "dark"}
            className={`relative rounded-[11px] border px-4 sm:px-5 h-[62px] sm:h-[66px] flex items-center justify-between backdrop-blur-2xl backdrop-saturate-150 transition-all ${SMOOTH_EASE} ${
              isLightMode
                ? "bg-white/90 border-[#cbd9e6] text-[#1e293b] shadow-[0_10px_30px_rgba(3,7,16,0.08)]"
                : "bg-[#030710]/85 border-[#2f4b68]/80 text-[#cce9ff] shadow-[0_14px_38px_rgba(0,0,0,0.48)]"
            }`}
          >
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <BrandMark
                className="w-6 h-6 transition-transform duration-300 group-hover:rotate-12"
                color={isLightMode ? "#030710" : "#ffffff"}
                accent={isLightMode ? "#006ddd" : "#7fc8ff"}
              />
              <span
                className={`font-display text-[20px] font-semibold tracking-tight transition-colors ${SMOOTH_EASE} ${
                  isLightMode ? "text-[#030710]" : "text-white"
                }`}
              >
                Nexos
              </span>
            </Link>

            {/* Desktop Center Navigation */}
            <div className="hidden lg:flex items-center gap-1.5 font-mono text-[13.5px]">
              <button
                type="button"
                aria-expanded={openMenu === "products"}
                onMouseEnter={() => openDropdown("products")}
                onClick={() => setOpenMenu(openMenu === "products" ? null : "products")}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  openMenu === "products"
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd]"
                      : "bg-white/10 text-[#7fc8ff]"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                Products
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openMenu === "products" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <Link
                href="/swarms"
                className={`px-3 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  isRouteActive("/swarms")
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd] font-semibold"
                      : "bg-white/10 text-[#7fc8ff] font-semibold"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                Swarms
              </Link>

              <Link
                href="/hive-mind"
                className={`px-3 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  isRouteActive("/hive-mind")
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd] font-semibold"
                      : "bg-white/10 text-[#7fc8ff] font-semibold"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                Hive-Minds
              </Link>

              <Link
                href="/llm-routing"
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition-colors ${SMOOTH_EASE} ${
                  isLightMode
                    ? isRouteActive("/llm-routing")
                      ? "bg-[#e5f4ff] text-[#006ddd] font-semibold"
                      : "text-[#006ddd] hover:bg-[#f2faff]"
                    : isRouteActive("/llm-routing")
                    ? "bg-white/10 text-[#7fc8ff] font-semibold"
                    : "text-[#7fc8ff] hover:bg-white/5"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>LLM Routing</span>
              </Link>

              <button
                type="button"
                aria-expanded={openMenu === "resources"}
                onMouseEnter={() => openDropdown("resources")}
                onClick={() => setOpenMenu(openMenu === "resources" ? null : "resources")}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  openMenu === "resources"
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd]"
                      : "bg-white/10 text-[#7fc8ff]"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                Resources
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openMenu === "resources" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <Link
                href="/pricing"
                className={`px-3 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  isRouteActive("/pricing")
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd] font-semibold"
                      : "bg-white/10 text-[#7fc8ff] font-semibold"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                Pricing
              </Link>
            </div>

            {/* Desktop Right Auth & Dashboard Controls */}
            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-[7px] font-mono text-[13.5px] font-medium shadow-sm transition-all ${SMOOTH_EASE} hover:-translate-y-[1px] ${
                      isLightMode
                        ? "bg-[#030710] text-[#f2faff] hover:bg-[#161f34]"
                        : "bg-[#e5f4ff] text-[#030710] hover:bg-white"
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <Link
                    href="/pricing"
                    className={`font-mono text-[11.5px] font-semibold uppercase px-2.5 py-1.5 rounded-md border transition-colors ${SMOOTH_EASE} ${
                      user.paid
                        ? isLightMode
                          ? "bg-[#ecfdf3] border-[#6ce9a6] text-[#027a48]"
                          : "bg-[#027a48]/25 border-[#10b981]/60 text-[#a6f4c5]"
                        : isLightMode
                        ? "bg-[#fef3c7] border-[#f59e0b]/80 text-[#92400e]"
                        : "bg-[#7a2e0e]/45 border-[#f79009]/65 text-[#fec84b]"
                    }`}
                  >
                    {user.isAdmin ? "ADMIN · ALL TIERS" : user.paid ? user.plan : "Paywall Locked"}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Log out"
                    title={`Log out (${user.email})`}
                    className={`p-2 rounded-[7px] border transition-colors ${SMOOTH_EASE} ${
                      isLightMode
                        ? "bg-white border-[#cbd5e1] text-[#030710] hover:bg-[#f2faff] hover:border-[#006ddd]"
                        : "bg-[#0d1322]/60 border-[#2f4b68] text-[#cce9ff] hover:border-[#7fc8ff] hover:text-white"
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-[7px] border font-mono text-[13.5px] font-medium transition-colors ${SMOOTH_EASE} ${
                      isLightMode
                        ? "bg-white border-[#cbd5e1] text-[#030710] hover:bg-[#f2faff] hover:border-[#006ddd]"
                        : "bg-[#0d1322]/55 border-[#2f4b68] text-[#e5f4ff] hover:border-[#7fc8ff] hover:text-white"
                    }`}
                  >
                    <LogIn className="w-4 h-4" /> Log in
                  </Link>
                  <Link
                    href="/dashboard"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-[7px] font-mono text-[13.5px] font-medium shadow-sm transition-all ${SMOOTH_EASE} hover:-translate-y-[1px] ${
                      isLightMode
                        ? "bg-[#030710] text-[#f2faff] hover:bg-[#161f34]"
                        : "bg-[#e5f4ff] text-[#030710] hover:bg-white"
                    }`}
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
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`lg:hidden p-2 rounded-lg border transition-colors ${SMOOTH_EASE} ${
                isLightMode
                  ? "border-[#cbd5e1] text-[#030710] bg-white"
                  : "border-[#2f4b68] text-white bg-[#0d1322]/60"
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </nav>

          {/* Products Mega Dropdown — opaque /95 glass + seamless top-full hover bridge */}
          {openMenu === "products" && (
            <div
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={scheduleCloseMenu}
              className="hidden lg:block absolute top-full left-0 right-0 pt-2.5 z-50"
            >
              <div
                className={`rounded-xl border p-6 shadow-2xl grid grid-cols-12 gap-6 backdrop-blur-2xl transition-colors ${SMOOTH_EASE} ${
                  isLightMode
                    ? "bg-white/95 border-[#cbd9e6] text-[#030710]"
                    : "bg-[#0d1322]/95 border-[#2f4b68] text-[#e5f4ff]"
                }`}
              >
                <div className="col-span-7">
                  <div className="font-mono text-xs uppercase tracking-wider mb-3 opacity-60">
                    Nexos Agent Control Plane (LangSmith Parity + Neural Mesh)
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PLATFORM_PRODUCTS.map((p) => (
                      <Link
                        key={p.href}
                        href={p.href}
                        onClick={() => setOpenMenu(null)}
                        className={`p-3 rounded-lg border transition-all ${
                          p.highlight
                            ? isLightMode
                              ? "bg-[#e5f4ff] border-[#006ddd]/45 hover:border-[#006ddd]"
                              : "bg-[#161f34] border-[#7fc8ff]/50 hover:border-[#7fc8ff]"
                            : isLightMode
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
                            ? isLightMode
                              ? "bg-[#e5f4ff]/75 border-[#006ddd]/35 hover:border-[#006ddd]"
                              : "bg-[#161f34]/85 border-[#7fc8ff]/40 hover:border-[#7fc8ff]"
                            : isLightMode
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
            </div>
          )}

          {/* Resources Dropdown — opaque /95 glass + seamless top-full hover bridge */}
          {openMenu === "resources" && (
            <div
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={scheduleCloseMenu}
              className="hidden lg:block absolute top-full left-1/3 pt-2.5 z-50"
            >
              <div
                className={`w-[520px] rounded-xl border p-5 shadow-2xl backdrop-blur-2xl transition-colors ${SMOOTH_EASE} ${
                  isLightMode
                    ? "bg-white/95 border-[#cbd9e6] text-[#030710]"
                    : "bg-[#0d1322]/95 border-[#2f4b68] text-[#e5f4ff]"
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
                        isLightMode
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
            </div>
          )}
        </div>

        {/* Adaptive Mobile Drawer (Crisp /95 Glass Light/Dark Matched) */}
        {mobileOpen && (
          <div
            className={`lg:hidden mt-2 rounded-xl border p-5 shadow-2xl max-h-[80vh] overflow-y-auto backdrop-blur-2xl transition-colors ${SMOOTH_EASE} ${
              isLightMode
                ? "bg-white/95 border-[#cbd9e6] text-[#030710]"
                : "bg-[#0d1322]/95 border-[#2f4b68] text-[#e5f4ff]"
            }`}
          >
            <div
              className={`font-mono text-xs uppercase tracking-wider mb-2 ${
                isLightMode ? "text-[#006ddd]" : "text-[#7fc8ff]"
              }`}
            >
              Collective Intelligence &amp; Routing
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {COLLECTIVE_AND_OSS.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  onClick={() => setMobileOpen(false)}
                  className={`p-2.5 rounded-lg font-mono text-sm border ${
                    isLightMode
                      ? "bg-[#f2faff] border-[#b2deff] text-[#030710]"
                      : "bg-[#161f34] border-[#2f4b68] text-[#e5f4ff]"
                  }`}
                >
                  {p.name}
                </Link>
              ))}
            </div>

            <div
              className={`font-mono text-xs uppercase tracking-wider mb-2 ${
                isLightMode ? "text-[#006ddd]" : "text-[#7fc8ff]"
              }`}
            >
              Platform Products
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {PLATFORM_PRODUCTS.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  onClick={() => setMobileOpen(false)}
                  className={`p-2.5 rounded-lg font-mono text-sm ${
                    isLightMode ? "bg-[#f8fafc] text-[#030710]" : "bg-[#161f34]/70 text-[#e5f4ff]"
                  }`}
                >
                  {p.name}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-3 border-t border-current/15">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className={isLightMode ? "btn-primary-light flex-1" : "btn-primary-dark flex-1"}
                  >
                    Dashboard ({user.plan})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={isLightMode ? "btn-secondary-light flex-1" : "btn-secondary-dark flex-1"}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className={isLightMode ? "btn-secondary-light flex-1" : "btn-secondary-dark flex-1"}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/pricing"
                    onClick={() => setMobileOpen(false)}
                    className={isLightMode ? "btn-primary-light flex-1" : "btn-primary-dark flex-1"}
                  >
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
