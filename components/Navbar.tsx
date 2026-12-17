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
  { name: "Command Book", href: "/docs/command-book", desc: "All 21 MCP tools, slash commands & SDK reference" },
  { name: "Swarms & Hive-Minds", href: "/docs/swarms", desc: "CRDT gossip, work-stealing & quadratic math" },
  { name: "Customer Stories", href: "/customers", desc: "Verified production ROI across 2,660+ teams" },
];

const SMOOTH_EASE = "duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const startsLight = pathname === "/pricing" || pathname === "/customers";
  const [isLightMode, setIsLightMode] = useState<boolean>(startsLight);
  const [scrolled, setScrolled] = useState<boolean>(false);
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
    }, 160);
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
      setScrolled(window.scrollY > 18);

      const lightSections = document.querySelectorAll<HTMLElement>('[data-light-bg="true"]');
      if (lightSections.length === 0) {
        if (lightRef.current) {
          lightRef.current = false;
          setIsLightMode(false);
        }
        return;
      }

      const navRect = navRef.current?.getBoundingClientRect();
      const navTop = navRect ? navRect.top : 18;
      const navBottom = navRect ? navRect.bottom : 80;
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
    <div ref={headerRef} className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4">
        <div
          className="relative pointer-events-auto"
          onMouseEnter={cancelCloseTimer}
          onMouseLeave={scheduleCloseMenu}
        >
          {/* Floating Editorial Glass Capsule Navbar */}
          <nav
            ref={navRef}
            aria-label="Primary"
            data-theme-mode={isLightMode ? "light" : "dark"}
            className={`relative rounded-full px-5 sm:px-6 h-[60px] grid grid-cols-[1fr_auto_1fr] items-center backdrop-blur-2xl backdrop-saturate-150 transition-all ${SMOOTH_EASE} ${
              isLightMode
                ? "bg-white/90 border border-[#030710]/10 text-[#030710] shadow-[0_10px_36px_rgba(3,7,16,0.08)]"
                : scrolled
                ? "bg-[#060b16]/85 border border-white/[0.12] text-[#e5f4ff] shadow-[0_18px_48px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "bg-[#060b16]/60 border border-white/[0.11] text-[#e5f4ff] shadow-[0_12px_36px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.09)]"
            }`}
          >
            {/* Left: Refined Brand Lockup */}
            <div className="flex items-center justify-start">
              <Link href="/" className="inline-flex items-center gap-2.5 group shrink-0">
                <BrandMark
                  className="w-[22px] h-[22px] transition-transform duration-300 group-hover:rotate-12"
                  color={isLightMode ? "#030710" : "#ffffff"}
                  accent={isLightMode ? "#006ddd" : "#7fc8ff"}
                />
                <span
                  className={`font-display text-[18px] font-semibold tracking-[-0.02em] transition-colors ${SMOOTH_EASE} ${
                    isLightMode ? "text-[#030710]" : "text-white"
                  }`}
                >
                  Nexos
                </span>
              </Link>
            </div>

            {/* Center: Mathematically Centered Editorial Nav Links */}
            <div className="hidden lg:flex items-center justify-center gap-1 font-display text-[13.5px] font-medium">
              <button
                type="button"
                aria-expanded={openMenu === "platform"}
                onMouseEnter={openPlatformDropdown}
                onClick={handlePlatformClick}
                className={`inline-flex items-center gap-1 px-4 py-2 rounded-full transition-all ${SMOOTH_EASE} ${
                  openMenu === "platform"
                    ? isLightMode
                      ? "bg-[#030710]/[0.06] text-[#030710]"
                      : "bg-white/[0.1] text-white"
                    : isLightMode
                    ? "text-[#030710]/75 hover:text-[#030710] hover:bg-[#030710]/[0.04]"
                    : "text-white/75 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <span>Platform</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${
                    openMenu === "platform" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <Link
                href="/#how-it-works"
                className={`px-4 py-2 rounded-full transition-all ${SMOOTH_EASE} ${
                  isLightMode
                    ? "text-[#030710]/75 hover:text-[#030710] hover:bg-[#030710]/[0.04]"
                    : "text-white/75 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                How It Works
              </Link>

              <Link
                href="/pricing"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all ${SMOOTH_EASE} ${
                  isRouteActive("/pricing")
                    ? isLightMode
                      ? "bg-[#030710]/[0.07] text-[#030710]"
                      : "bg-white/[0.11] text-white"
                    : isLightMode
                    ? "text-[#030710]/75 hover:text-[#030710] hover:bg-[#030710]/[0.04]"
                    : "text-white/75 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <span>Pricing</span>
              </Link>

              <Link
                href="/docs"
                className={`px-4 py-2 rounded-full transition-all ${SMOOTH_EASE} ${
                  isRouteActive("/docs")
                    ? isLightMode
                      ? "bg-[#030710]/[0.07] text-[#030710]"
                      : "bg-white/[0.11] text-white"
                    : isLightMode
                    ? "text-[#030710]/75 hover:text-[#030710] hover:bg-[#030710]/[0.04]"
                    : "text-white/75 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                Docs
              </Link>
            </div>

            {/* Right: Tactile Pill Actions */}
            <div className="flex items-center justify-end gap-2">
              <div className="hidden lg:flex items-center gap-2 shrink-0">
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-display text-[13.5px] font-semibold tracking-tight transition-all ${SMOOTH_EASE} hover:-translate-y-[0.5px] ${
                        isLightMode
                          ? "bg-[#030710] text-white hover:bg-[#161f34]"
                          : "bg-white text-[#030710] hover:bg-[#e5f4ff] shadow-[0_4px_18px_rgba(255,255,255,0.16)]"
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span>Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      aria-label="Log out"
                      title={`Log out (${user.email})`}
                      className={`p-2 rounded-full transition-colors ${SMOOTH_EASE} ${
                        isLightMode
                          ? "text-[#030710]/60 hover:text-[#030710] hover:bg-[#030710]/[0.06]"
                          : "text-white/65 hover:text-white hover:bg-white/[0.08]"
                      }`}
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className={`px-4 py-2 rounded-full font-display text-[13.5px] font-medium transition-colors ${SMOOTH_EASE} ${
                        isLightMode
                          ? "text-[#030710]/75 hover:text-[#030710] hover:bg-[#030710]/[0.05]"
                          : "text-white/75 hover:text-white hover:bg-white/[0.07]"
                      }`}
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/pricing"
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-display text-[13.5px] font-semibold tracking-tight transition-all ${SMOOTH_EASE} hover:-translate-y-[0.5px] ${
                        isLightMode
                          ? "bg-[#030710] text-white hover:bg-[#161f34]"
                          : "bg-white text-[#030710] hover:bg-[#e5f4ff] shadow-[0_4px_18px_rgba(255,255,255,0.16)]"
                      }`}
                    >
                      <span>Get Started</span>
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
                className={`lg:hidden p-2 rounded-full transition-colors ${SMOOTH_EASE} ${
                  isLightMode
                    ? "text-[#030710] hover:bg-[#030710]/[0.06]"
                    : "text-white hover:bg-white/[0.08]"
                }`}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </nav>

          {/* Refined Floating Mega Dropdown */}
          {openMenu === "platform" && (
            <div
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={scheduleCloseMenu}
              className="hidden lg:block absolute top-full left-0 right-0 pt-3 z-50"
            >
              <div
                className={`rounded-3xl border p-6 shadow-2xl grid grid-cols-12 gap-6 backdrop-blur-2xl transition-colors ${SMOOTH_EASE} ${
                  isLightMode
                    ? "bg-white/95 border-[#030710]/10 text-[#030710]"
                    : "bg-[#080e1c]/95 border-white/[0.12] text-[#e5f4ff]"
                }`}
              >
                <div className="col-span-8">
                  <div className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] mb-3.5 opacity-50">
                    Platform &amp; Collective Intelligence
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {PLATFORM_PRODUCTS.map((p) => (
                      <Link
                        key={p.href}
                        href={p.href}
                        onClick={() => setOpenMenu(null)}
                        className={`p-3 rounded-2xl border transition-all ${
                          p.highlight
                            ? isLightMode
                              ? "bg-[#f5f9ff] border-[#006ddd]/15 hover:border-[#006ddd]/50"
                              : "bg-white/[0.04] border-white/[0.08] hover:border-[#7fc8ff]/50 hover:bg-white/[0.07]"
                            : isLightMode
                            ? "border-transparent hover:bg-[#f5f9ff]"
                            : "border-transparent hover:bg-white/[0.05]"
                        }`}
                      >
                        <div className="font-display text-[13.5px] font-medium flex items-center justify-between">
                          <span>{p.name}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-45" />
                        </div>
                        <p className="text-[12px] mt-0.5 opacity-65 leading-snug">{p.desc}</p>
                      </Link>
                    ))}
                  </div>
                </div>

                <div
                  className={`col-span-4 border-l pl-6 flex flex-col justify-between ${
                    isLightMode ? "border-[#030710]/10" : "border-white/10"
                  }`}
                >
                  <div>
                    <div className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] mb-3.5 opacity-50">
                      Resources &amp; Docs
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {QUICK_DOCS.map((d) => (
                        <Link
                          key={d.href}
                          href={d.href}
                          onClick={() => setOpenMenu(null)}
                          className={`p-2.5 rounded-2xl transition-all ${
                            isLightMode ? "hover:bg-[#f5f9ff]" : "hover:bg-white/[0.05]"
                          }`}
                        >
                          <div className="font-display text-[13.5px] font-medium flex items-center justify-between">
                            <span>{d.name}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 opacity-45" />
                          </div>
                          <p className="text-[11.5px] mt-0.5 opacity-60">{d.desc}</p>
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
            className={`lg:hidden mt-3 rounded-3xl border p-5 shadow-2xl max-h-[82vh] overflow-y-auto backdrop-blur-2xl pointer-events-auto transition-colors ${SMOOTH_EASE} ${
              isLightMode
                ? "bg-white/95 border-[#030710]/10 text-[#030710]"
                : "bg-[#080e1c]/95 border-white/[0.12] text-[#e5f4ff]"
            }`}
          >
            <div className={`font-display text-[11px] font-semibold uppercase tracking-[0.18em] mb-2.5 opacity-55`}>
              Platform
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {PLATFORM_PRODUCTS.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  onClick={() => setMobileOpen(false)}
                  className={`p-3 rounded-2xl font-display text-sm font-medium border ${
                    isLightMode
                      ? "bg-[#f5f9ff] border-[#030710]/10 text-[#030710]"
                      : "bg-white/[0.04] border-white/10 text-[#e5f4ff]"
                  }`}
                >
                  {p.name}
                </Link>
              ))}
            </div>

            <div className={`font-display text-[11px] font-semibold uppercase tracking-[0.18em] mb-2.5 opacity-55`}>
              Learn &amp; Pricing
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              <Link
                href="/#how-it-works"
                onClick={() => setMobileOpen(false)}
                className={`p-3 rounded-2xl font-display text-sm ${
                  isLightMode ? "bg-[#f8fafc] text-[#030710]" : "bg-white/[0.04] text-[#e5f4ff]"
                }`}
              >
                How It Works
              </Link>
              <Link
                href="/pricing"
                onClick={() => setMobileOpen(false)}
                className={`p-3 rounded-2xl font-display text-sm font-semibold ${
                  isLightMode ? "bg-[#eef6ff] text-[#006ddd]" : "bg-white/[0.08] text-white"
                }`}
              >
                Pricing · From $79/mo
              </Link>
              {QUICK_DOCS.map((d) => (
                <Link
                  key={d.href}
                  href={d.href}
                  onClick={() => setMobileOpen(false)}
                  className={`p-3 rounded-2xl font-display text-sm ${
                    isLightMode ? "bg-[#f8fafc] text-[#030710]" : "bg-white/[0.04] text-[#cce9ff]"
                  }`}
                >
                  {d.name}
                </Link>
              ))}
            </div>

            <div
              className={`flex flex-wrap gap-3 pt-4 border-t ${
                isLightMode ? "border-[#030710]/10" : "border-white/10"
              }`}
            >
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 flex-1 rounded-full bg-white text-[#030710] py-2.5 px-5 font-display text-sm font-semibold"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center flex-1 rounded-full border border-white/15 py-2.5 px-5 font-display text-sm"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center flex-1 rounded-full border border-white/15 py-2.5 px-5 font-display text-sm"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/pricing"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center flex-1 rounded-full bg-white text-[#030710] py-2.5 px-5 font-display text-sm font-semibold"
                  >
                    Get Started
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
