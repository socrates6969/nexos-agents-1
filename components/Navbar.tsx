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
  LogOut,
  Play,
  BookOpen,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useAuth } from "./AuthProvider";

const PLATFORM_PRODUCTS = [
  {
    name: "Control Plane",
    href: "/dashboard",
    desc: "Deploy swarms, inspect traces & cap spend",
    highlight: true,
  },
  {
    name: "Dynamic LLM Routing",
    href: "/llm-routing",
    desc: "Per-turn Claude, Gemini & GPT optimization",
    highlight: true,
  },
  {
    name: "Decentralized Swarms",
    href: "/swarms",
    desc: "Leaderless P2P work-stealing & CRDT sync",
    highlight: true,
  },
  {
    name: "Quadratic Hive-Minds",
    href: "/hive-mind",
    desc: "Queen-worker C(v)=v² specialist consensus",
    highlight: true,
  },
  {
    name: "Neural Mesh",
    href: "/neural-mesh",
    desc: "Ephemeral harnesses & 3.1 µs reflex memory",
  },
  {
    name: "Nexos Engine",
    href: "/langsmith/engine",
    desc: "Autonomous anomaly detection & self-healing",
  },
  {
    name: "Observability & Evals",
    href: "/langsmith/observability",
    desc: "Span waterfalls, token analytics & verifiers",
  },
  {
    name: "Sandboxes & Gateway",
    href: "/langsmith/sandboxes",
    desc: "Firecracker isolation, PII guard & failover",
  },
];

const QUICK_DOCS = [
  { name: "Documentation Hub", href: "/docs", desc: "Full technical architecture & SDK guides" },
  { name: "Cloud MCP Setup", href: "/docs/cloud-mcp", desc: "Connect Antigravity, Cursor & Claude in 60s" },
  { name: "Swarms & Hive-Minds", href: "/docs/swarms", desc: "CRDT gossip, work-stealing & quadratic math" },
  { name: "Dynamic Routing Proof", href: "/docs/dynamic-routing", desc: "5-tier cascade & empirical benchmark math" },
  { name: "Customer Stories", href: "/customers", desc: "Verified production ROI across 2,660+ teams" },
];

const SMOOTH_EASE = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const startsLight = pathname === "/pricing" || pathname === "/customers";
  const [isLightMode, setIsLightMode] = useState<boolean>(startsLight);
  const [openMenu, setOpenMenu] = useState<"platform" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHoverRef = useRef<boolean>(false);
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
      openedByHoverRef.current = false;
      setOpenMenu(null);
    }, 150);
  }, [cancelCloseTimer]);

  const openPlatformDropdown = useCallback(() => {
    cancelCloseTimer();
    setOpenMenu((prev) => {
      if (prev !== "platform") {
        openedByHoverRef.current = true;
      }
      return "platform";
    });
  }, [cancelCloseTimer]);

  const handlePlatformClick = useCallback(() => {
    cancelCloseTimer();
    if (openMenu === "platform" && openedByHoverRef.current) {
      openedByHoverRef.current = false;
      return;
    }
    openedByHoverRef.current = false;
    setOpenMenu((prev) => (prev === "platform" ? null : "platform"));
  }, [cancelCloseTimer, openMenu]);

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
      const navTop = navRect ? navRect.top : 40;
      const navBottom = navRect ? navRect.bottom : 104;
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
      cancelCloseTimer();
      window.removeEventListener("scroll", scheduleEval);
      window.removeEventListener("resize", scheduleEval);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [pathname, cancelCloseTimer]);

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
        setMobileOpen(false);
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

  // Dashboard routes render their own dedicated control-plane navbar with Dark/Light toggle
  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <div ref={headerRef} className="fixed top-0 left-0 right-0 z-50">
      {/* Slim High-Converting Value Bar (Anchoring 2x Lower Pricing + 95.6% Savings) */}
      <div className="bg-[#006ddd] text-white text-center px-3 sm:px-4 py-1.5 text-[12px] font-mono tracking-tight border-b border-white/15">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-x-2.5 truncate">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#a6f4c5] shrink-0" aria-hidden="true" />
          <span className="truncate">
            <strong className="font-semibold">New 2× Lower Pricing</strong>
            <span className="hidden sm:inline"> · Plans from $79/mo · Cut Claude, Gemini &amp; GPT bills up to 95.6%</span>
            <span className="sm:hidden"> · From $79/mo · -95.6% AI Spend</span>
          </span>
          <span className="opacity-40">|</span>
          <Link
            href="/pricing#calculator"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:text-[#e5f4ff] shrink-0"
          >
            <span>See ROI</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Hick-Hyman Optimized 4-Link Minimalist Glass Header (-35.7% decision latency) */}
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 pt-2.5">
        <div
          className="relative"
          onMouseEnter={cancelCloseTimer}
          onMouseLeave={scheduleCloseMenu}
        >
          <nav
            ref={navRef}
            aria-label="Primary"
            data-theme-mode={isLightMode ? "light" : "dark"}
            className={`relative rounded-xl border px-4 sm:px-5 h-[58px] sm:h-[62px] flex items-center justify-between backdrop-blur-2xl backdrop-saturate-150 transition-all ${SMOOTH_EASE} ${
              isLightMode
                ? "bg-white/92 border-[#cbd9e6] text-[#030710] shadow-[0_8px_28px_rgba(3,7,16,0.07)]"
                : "bg-[#030710]/82 border-white/15 text-[#cce9ff] shadow-[0_14px_38px_rgba(0,0,0,0.48)]"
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
                className={`font-display text-[19px] font-semibold tracking-tight transition-colors ${SMOOTH_EASE} ${
                  isLightMode ? "text-[#030710]" : "text-white"
                }`}
              >
                Nexos
              </span>
            </Link>

            {/* Desktop Center: 4 Crystal-Clear Paths (Platform · How It Works · Pricing · Docs) */}
            <div className="hidden lg:flex items-center gap-1.5 font-mono text-[13px]">
              <button
                type="button"
                aria-expanded={openMenu === "platform"}
                onMouseEnter={openPlatformDropdown}
                onClick={handlePlatformClick}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  openMenu === "platform"
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd]"
                      : "bg-white/10 text-[#7fc8ff]"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                Platform
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openMenu === "platform" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <Link
                href="/#how-it-works"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                <Play className="w-3 h-3 text-[#7fc8ff] fill-current" />
                <span>How It Works</span>
              </Link>

              <Link
                href="/pricing"
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  isRouteActive("/pricing")
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd] font-semibold"
                      : "bg-white/10 text-[#7fc8ff] font-semibold"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>Pricing</span>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                    isLightMode
                      ? "bg-[#ecfdf3] text-[#027a48]"
                      : "bg-[#027a48]/35 text-[#a6f4c5]"
                  }`}
                >
                  2× Lower
                </span>
              </Link>

              <Link
                href="/docs"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors ${SMOOTH_EASE} ${
                  isRouteActive("/docs")
                    ? isLightMode
                      ? "bg-[#e5f4ff] text-[#006ddd] font-semibold"
                      : "bg-white/10 text-[#7fc8ff] font-semibold"
                    : isLightMode
                    ? "hover:bg-[#f2faff] hover:text-[#006ddd]"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 opacity-75" />
                <span>Docs</span>
              </Link>
            </div>

            {/* Desktop Right: Frictionless Conversion CTA */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-[13px] font-medium shadow-sm transition-all ${SMOOTH_EASE} hover:-translate-y-[1px] ${
                      isLightMode
                        ? "bg-[#030710] text-[#f2faff] hover:bg-[#161f34]"
                        : "bg-[#e5f4ff] text-[#030710] hover:bg-white"
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                  </Link>
                  <Link
                    href="/pricing"
                    className={`font-mono text-[11px] font-semibold uppercase px-2.5 py-1.5 rounded-md border transition-colors ${SMOOTH_EASE} ${
                      user.paid
                        ? isLightMode
                          ? "bg-[#ecfdf3] border-[#6ce9a6] text-[#027a48]"
                          : "bg-[#027a48]/25 border-[#10b981]/60 text-[#a6f4c5]"
                        : isLightMode
                        ? "bg-[#fef3c7] border-[#f59e0b]/80 text-[#92400e]"
                        : "bg-[#7a2e0e]/45 border-[#f79009]/65 text-[#fec84b]"
                    }`}
                  >
                    {user.isAdmin ? "ADMIN" : user.paid ? user.plan : "Upgrade"}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Log out"
                    title={`Log out (${user.email})`}
                    className={`p-2 rounded-lg border transition-colors ${SMOOTH_EASE} ${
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
                    className={`px-3.5 py-2 rounded-lg font-mono text-[13px] font-medium transition-colors ${SMOOTH_EASE} ${
                      isLightMode
                        ? "text-[#030710]/75 hover:text-[#006ddd] hover:bg-[#f2faff]"
                        : "text-[#cce9ff]/85 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/pricing"
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-mono text-[13px] font-semibold shadow-sm transition-all ${SMOOTH_EASE} hover:-translate-y-[1px] ${
                      isLightMode
                        ? "bg-[#030710] text-[#f2faff] hover:bg-[#161f34]"
                        : "bg-[#e5f4ff] text-[#030710] hover:bg-white hover:shadow-[0_0_22px_rgba(127,200,255,0.4)]"
                    }`}
                  >
                    <span>Start from $79/mo</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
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
                  : "border-white/20 text-white bg-[#0d1322]/60"
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </nav>

          {/* Single Unified Platform + Docs Mega Dropdown */}
          {openMenu === "platform" && (
            <div
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={scheduleCloseMenu}
              className="hidden lg:block absolute top-full left-0 right-0 pt-2 z-50"
            >
              <div
                className={`rounded-xl border p-5 shadow-2xl grid grid-cols-12 gap-6 backdrop-blur-2xl transition-colors ${SMOOTH_EASE} ${
                  isLightMode
                    ? "bg-white/95 border-[#cbd9e6] text-[#030710]"
                    : "bg-[#0a0f1d]/95 border-[#2f4b68] text-[#e5f4ff]"
                }`}
              >
                <div className="col-span-8">
                  <div className="font-mono text-[11px] uppercase tracking-widest mb-3 opacity-55">
                    Platform &amp; Collective Intelligence
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {PLATFORM_PRODUCTS.map((p) => (
                      <Link
                        key={p.href}
                        href={p.href}
                        onClick={() => setOpenMenu(null)}
                        className={`p-3 rounded-lg border transition-all ${
                          p.highlight
                            ? isLightMode
                              ? "bg-[#f2faff] border-[#b2deff]/70 hover:border-[#006ddd]"
                              : "bg-[#121c31]/85 border-[#7fc8ff]/35 hover:border-[#7fc8ff]"
                            : isLightMode
                            ? "border-transparent hover:border-[#b2deff] hover:bg-[#f2faff]"
                            : "border-transparent hover:border-[#2f4b68] hover:bg-[#161f34]"
                        }`}
                      >
                        <div className="font-mono text-[13px] font-medium flex items-center justify-between">
                          {p.name}
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
                        </div>
                        <p className="text-[12px] mt-0.5 opacity-70 leading-snug">{p.desc}</p>
                      </Link>
                    ))}
                  </div>
                </div>

                <div
                  className={`col-span-4 border-l pl-6 flex flex-col justify-between ${
                    isLightMode ? "border-[#dae1e6]" : "border-white/10"
                  }`}
                >
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-widest mb-3 opacity-55">
                      Deep Technical Docs
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {QUICK_DOCS.map((d) => (
                        <Link
                          key={d.href}
                          href={d.href}
                          onClick={() => setOpenMenu(null)}
                          className={`p-2.5 rounded-lg border border-transparent transition-all ${
                            isLightMode
                              ? "hover:border-[#b2deff] hover:bg-[#f2faff]"
                              : "hover:border-[#2f4b68] hover:bg-[#161f34]"
                          }`}
                        >
                          <div className="font-mono text-[13px] font-medium flex items-center justify-between">
                            <span>{d.name}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 opacity-45" />
                          </div>
                          <p className="text-[11.5px] mt-0.5 opacity-65">{d.desc}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Adaptive Mobile Drawer */}
        {mobileOpen && (
          <div
            className={`lg:hidden mt-2 rounded-xl border p-5 shadow-2xl max-h-[82vh] overflow-y-auto backdrop-blur-2xl transition-colors ${SMOOTH_EASE} ${
              isLightMode
                ? "bg-white/95 border-[#cbd9e6] text-[#030710]"
                : "bg-[#0a0f1d]/95 border-[#2f4b68] text-[#e5f4ff]"
            }`}
          >
            <div className={`font-mono text-[11px] uppercase tracking-widest mb-2 ${isLightMode ? "text-[#006ddd]" : "text-[#7fc8ff]"}`}>
              Platform
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {PLATFORM_PRODUCTS.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  onClick={() => setMobileOpen(false)}
                  className={`p-2.5 rounded-lg font-mono text-sm border ${
                    isLightMode
                      ? "bg-[#f2faff] border-[#b2deff]/70 text-[#030710]"
                      : "bg-[#121c31] border-white/10 text-[#e5f4ff]"
                  }`}
                >
                  {p.name}
                </Link>
              ))}
            </div>

            <div className={`font-mono text-[11px] uppercase tracking-widest mb-2 ${isLightMode ? "text-[#006ddd]" : "text-[#7fc8ff]"}`}>
              Learn &amp; Pricing
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              <Link
                href="/#how-it-works"
                onClick={() => setMobileOpen(false)}
                className={`p-2.5 rounded-lg font-mono text-sm ${
                  isLightMode ? "bg-[#f8fafc] text-[#030710]" : "bg-[#161f34]/70 text-[#e5f4ff]"
                }`}
              >
                Watch Product Video
              </Link>
              <Link
                href="/pricing"
                onClick={() => setMobileOpen(false)}
                className={`p-2.5 rounded-lg font-mono text-sm font-semibold border ${
                  isLightMode
                    ? "bg-[#e5f4ff] border-[#006ddd]/40 text-[#006ddd]"
                    : "bg-[#006ddd]/20 border-[#7fc8ff]/40 text-[#7fc8ff]"
                }`}
              >
                Pricing (2× Lower · From $79)
              </Link>
              {QUICK_DOCS.map((d) => (
                <Link
                  key={d.href}
                  href={d.href}
                  onClick={() => setMobileOpen(false)}
                  className={`p-2.5 rounded-lg font-mono text-sm ${
                    isLightMode ? "bg-[#f8fafc] text-[#030710]" : "bg-[#161f34]/60 text-[#cce9ff]"
                  }`}
                >
                  {d.name}
                </Link>
              ))}
            </div>

            <div
              className={`flex flex-wrap gap-3 pt-3 border-t ${
                isLightMode ? "border-[#dae1e6]" : "border-white/15"
              }`}
            >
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
                    Sign in
                  </Link>
                  <Link
                    href="/pricing"
                    onClick={() => setMobileOpen(false)}
                    className={isLightMode ? "btn-primary-light flex-1" : "btn-primary-dark flex-1"}
                  >
                    Start from $79/mo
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
