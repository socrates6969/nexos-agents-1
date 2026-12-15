"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BookOpen,
  Compass,
  Cpu,
  CreditCard,
  KeyRound,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PlayCircle,
  Scale,
  Sparkles,
  Sun,
  Wand2,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { PaywallGate, useAuth } from "@/components/AuthProvider";
import { type PermissionRole } from "@/lib/platform-types";
import { useDashboard } from "./DashboardContext";
import { GuidedTourOverlay } from "./GuidedTourOverlay";

const DASHBOARD_NAV_LINKS = [
  { href: "/dashboard", label: "Live Control", icon: Activity, exact: true, showRunningBadge: true },
  { href: "/dashboard/studio", label: "Create", icon: Wand2, exact: false },
  { href: "/dashboard/approvals", label: "Communicate", icon: MessageSquare, exact: false, showApprovalsBadge: true },
  { href: "/dashboard/neural-mesh", label: "Neural Mesh", icon: Cpu, exact: false },
  { href: "/dashboard/setup", label: "Setup & LLMs", icon: PlayCircle, exact: false },
  { href: "/dashboard/keys", label: "Keys & Team", icon: KeyRound, exact: false },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard, exact: false },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const {
    data,
    theme,
    isLight,
    toggleTheme,
    actingRole,
    setActingRole,
    startTour,
    pendingApprovalsCount,
    runningSwarmsCount,
    toast,
    lastSyncedAt,
  } = useDashboard();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="nexos-dash flex flex-col min-h-screen" data-theme={theme}>
      {/* Dedicated Clean Dashboard Navbar (Dark/Light toggle placed cleanly at the very end) */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
        style={{
          backgroundColor: "var(--dash-nav-bg)",
          borderColor: "var(--dash-border)",
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand + Home link */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 group" title="Return to Nexos Home">
              <BrandMark
                className="w-6 h-6 transition-transform duration-300 group-hover:rotate-12"
                color={isLight ? "#0b1324" : "#ffffff"}
                accent={isLight ? "#006ddd" : "#7fc8ff"}
              />
              <span className="font-display text-[17px] font-semibold tracking-tight">Nexos</span>
            </Link>
            <span
              className="hidden 2xl:inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[10.5px] font-semibold uppercase tracking-wider whitespace-nowrap"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              Control Plane
            </span>
          </div>

          {/* Primary Dashboard Navigation */}
          <nav aria-label="Dashboard Navigation" className="hidden xl:flex items-center gap-0.5 shrink-0">
            {DASHBOARD_NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[12.5px] font-medium whitespace-nowrap transition-all"
                  style={{
                    backgroundColor: active ? "var(--dash-accent-bg)" : "transparent",
                    color: active ? "var(--dash-accent)" : "var(--dash-text-muted)",
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.showRunningBadge && runningSwarmsCount > 0 && (
                    <span
                      className="ml-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full font-mono text-[10px] font-semibold leading-none"
                      style={{
                        backgroundColor: "var(--dash-green-bg)",
                        color: "var(--dash-green)",
                      }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                      {runningSwarmsCount}
                    </span>
                  )}
                  {item.showApprovalsBadge && pendingApprovalsCount > 0 && (
                    <span
                      className="ml-0.5 px-1.5 py-0.5 rounded-full font-mono text-[10px] font-semibold leading-none"
                      style={{
                        backgroundColor: "var(--dash-amber-bg)",
                        color: "var(--dash-amber)",
                      }}
                    >
                      {pendingApprovalsCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Guided Tour + Role Context + Docs + Sign Out + Dark/Light Mode Toggle AT THE END */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => startTour(0)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[11.5px] font-medium border whitespace-nowrap transition-colors"
              style={{
                backgroundColor: "var(--dash-green-bg)",
                borderColor: "var(--dash-border)",
                color: "var(--dash-green)",
              }}
              title="Start step-by-step interactive platform walkthrough"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Guided Tour</span>
            </button>

            {user && (
              <div className="hidden 2xl:flex items-center gap-1.5">
                <label htmlFor="dash-acting-role" className="sr-only">
                  Active Permission Tier
                </label>
                <select
                  id="dash-acting-role"
                  value={actingRole}
                  onChange={(e) => setActingRole(e.target.value as PermissionRole)}
                  title="Switch active permission tier to preview RBAC enforcement"
                  className="rounded-lg px-2.5 py-1.5 font-mono text-[11.5px] border focus:outline-none cursor-pointer"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border)",
                    color: "var(--dash-text)",
                  }}
                >
                  {data.permissionTiers.map((r) => (
                    <option key={r.id} value={r.id}>
                      Role: {r.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Link
              href="/docs"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[12.5px] font-mono whitespace-nowrap transition-colors"
              style={{ color: "var(--dash-text-muted)" }}
              title="Open Documentation & Command Book"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">Docs</span>
            </Link>

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                title={`Sign out (${user.email})`}
                aria-label="Sign out"
                className="p-2 rounded-lg border transition-colors"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                  color: "var(--dash-text-muted)",
                }}
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle dashboard navigation"
              className="xl:hidden p-2 rounded-lg border"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border)",
                color: "var(--dash-text)",
              }}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Dark & Light Mode Toggle — positioned cleanly at the very end of the Dashboard Navbar */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
              title={isLight ? "Switch dashboard to Dark Mode" : "Switch dashboard to Light Mode"}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-[12px] font-medium transition-all"
              style={{
                backgroundColor: "var(--dash-surface-2)",
                borderColor: "var(--dash-border-strong)",
                color: "var(--dash-text)",
              }}
            >
              {isLight ? (
                <>
                  <Moon className="w-3.5 h-3.5" style={{ color: "#006ddd" }} />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" style={{ color: "#fec84b" }} />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="xl:hidden border-t px-4 py-3 space-y-2"
            style={{
              backgroundColor: "var(--dash-surface)",
              borderColor: "var(--dash-border)",
            }}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DASHBOARD_NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-[13px] font-medium border"
                    style={{
                      backgroundColor: active ? "var(--dash-accent-bg)" : "var(--dash-surface-2)",
                      borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                      color: active ? "var(--dash-accent)" : "var(--dash-text)",
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.showApprovalsBadge && pendingApprovalsCount > 0 && (
                      <span
                        className="ml-auto px-1.5 py-0.5 rounded-full font-mono text-[10px]"
                        style={{
                          backgroundColor: "var(--dash-amber-bg)",
                          color: "var(--dash-amber)",
                        }}
                      >
                        {pendingApprovalsCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t" style={{ borderColor: "var(--dash-border)" }}>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  startTour(0);
                }}
                className="dash-btn-primary text-[12px] py-2"
              >
                <Compass className="w-3.5 h-3.5" /> Start Guided Walkthrough
              </button>
              <Link
                href="/docs/command-book"
                onClick={() => setMobileMenuOpen(false)}
                className="dash-btn-secondary text-[12px] py-2"
              >
                Command Book
              </Link>
              <Link
                href="/legal"
                onClick={() => setMobileMenuOpen(false)}
                className="dash-btn-secondary text-[12px] py-2"
              >
                Legal &amp; Data Policy
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 max-w-md animate-in fade-in slide-in-from-top-2 duration-200">
          <div
            className="rounded-xl px-4 py-3 font-mono text-[12.5px] border shadow-xl flex items-center gap-2.5"
            style={{
              backgroundColor: toast.type === "err" ? "var(--dash-red-bg)" : "var(--dash-green-bg)",
              borderColor: toast.type === "err" ? "var(--dash-red)" : "var(--dash-green)",
              color: toast.type === "err" ? "var(--dash-red)" : "var(--dash-green)",
              backdropFilter: "blur(12px)",
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-7">
        <PaywallGate featureName="Nexos Control Plane & Cloud MCP" requiredPlan="builder">
          {children}
        </PaywallGate>
      </main>

      {/* Compact Control Plane Footer with Legal, Command Book & Live Sync Indicator */}
      <footer
        className="border-t py-4 px-4 sm:px-6 text-[12px] font-mono"
        style={{
          backgroundColor: "var(--dash-surface)",
          borderColor: "var(--dash-border)",
          color: "var(--dash-text-subtle)",
        }}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10b981]" />
              <span>MCP Live Sync{lastSyncedAt ? ` · ${lastSyncedAt}` : ""}</span>
            </span>
            {user && (
              <span>
                {user.orgName} · Plan: <strong style={{ color: "var(--dash-text)" }}>{user.isAdmin ? "ADMIN ALL-TIERS" : user.plan}</strong>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => startTour(0)}
              className="hover:underline"
              style={{ color: "var(--dash-accent)" }}
            >
              Guided Tour
            </button>
            <Link href="/docs/command-book" className="hover:underline">
              Command Book
            </Link>
            <Link href="/legal" className="inline-flex items-center gap-1 hover:underline" style={{ color: "var(--dash-accent)" }}>
              <Scale className="w-3 h-3" /> Legal &amp; Neural Mesh Data Policy
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating Interactive Guided Walkthrough */}
      <GuidedTourOverlay />
    </div>
  );
}
