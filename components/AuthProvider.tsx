"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Lock, Sparkles, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";

export type PlanTier = "free_locked" | "builder" | "growth" | "scale" | "enterprise";

export interface ClientUser {
  id: string;
  email: string;
  name: string;
  orgName: string;
  role: "admin" | "member";
  isAdmin: boolean;
  allTiersAccess: boolean;
  plan: PlanTier;
  billingCycle: "monthly" | "annual";
  seats: number;
  paid: boolean;
  apiKeyPreview: string;
  apiKeyFull?: string;
  createdAt: string;
  upgradedAt?: string;
  entitlements: {
    dashboard: boolean;
    swarms: boolean;
    hiveMind: boolean;
    dynamicRouting: boolean;
    sandboxes: boolean;
    engineRedTeam: boolean;
    customTraining: boolean;
    enterpriseGovernance: boolean;
    cloudMcp: boolean;
  };
}

interface AuthContextValue {
  user: ClientUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  upgradePlan: (
    plan: Exclude<PlanTier, "free_locked">,
    billingCycle?: "monthly" | "annual",
    seats?: number
  ) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refresh: async () => {},
  logout: async () => {},
  upgradePlan: async () => ({ ok: false }),
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const upgradePlan = useCallback(
    async (plan: Exclude<PlanTier, "free_locked">, billingCycle: "monthly" | "annual" = "annual", seats?: number) => {
      const res = await fetch("/api/billing/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, billingCycle, seats }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        return { ok: true };
      }
      return { ok: false, error: data.error || "Upgrade failed" };
    },
    []
  );

  return (
    <AuthContext.Provider value={{ user, loading, refresh, logout, upgradePlan }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

const TIER_RANK: Record<PlanTier, number> = {
  free_locked: 0,
  builder: 1,
  growth: 2,
  scale: 3,
  enterprise: 4,
};

export function PaywallGate({
  featureName,
  requiredPlan = "builder",
  children,
}: {
  featureName: string;
  requiredPlan?: Exclude<PlanTier, "free_locked">;
  children: React.ReactNode;
}) {
  const { user, loading, upgradePlan } = useAuth();
  const [upgrading, setUpgrading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#2f4b68] bg-[#0d1322] p-12 text-center font-mono text-[15px] text-[#7fc8ff]">
        Verifying workspace license &amp; session...
      </div>
    );
  }

  // Admin account has unrestricted access across ALL pricing tiers
  const unlocked = Boolean(user && (user.isAdmin || user.allTiersAccess || TIER_RANK[user.plan] >= TIER_RANK[requiredPlan]));
  if (unlocked) {
    return <>{children}</>;
  }

  const planLabels: Record<Exclude<PlanTier, "free_locked">, { name: string; price: string }> = {
    builder: { name: "Builder", price: "$189/mo billed annually · $237/mo monthly" },
    growth: { name: "Growth Team", price: "$357/seat billed annually · $447/seat monthly" },
    scale: { name: "Scale", price: "$1,197/mo billed annually · $1,497/mo monthly" },
    enterprise: { name: "Enterprise", price: "$7,080/mo billed annually · $8,850/mo monthly" },
  };
  const target = planLabels[requiredPlan];

  const handleInstantUnlock = async () => {
    setUpgrading(true);
    setMsg(null);
    const res = await upgradePlan(requiredPlan, "annual");
    setUpgrading(false);
    if (!res.ok) setMsg(res.error || "Please sign in first.");
  };

  return (
    <div className="rounded-2xl border-2 border-[#006ddd] bg-[#0d1322] p-8 sm:p-12 shadow-[0_24px_70px_rgba(0,0,0,0.65)] max-w-3xl mx-auto my-8">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#006ddd]/20 border border-[#7fc8ff]/50 font-mono text-[13px] text-[#7fc8ff]">
        <Lock className="w-4 h-4" /> Commercial License Required · Paywall Protected
      </div>
      <h2 className="mt-5 font-display text-[32px] sm:text-[42px] font-light text-white leading-tight">
        Unlock <span className="text-[#7fc8ff]">{featureName}</span>
      </h2>
      <p className="mt-3 text-[17px] text-[#cce9ff]/85 leading-relaxed">
        All Nexos Agents production runtimes — Swarms, Hive-Minds, Cloud MCP, Dynamic LLM Routing across Claude, Gemini &amp; GPT models, Neural Mesh Reflex Caching, Sandboxes, and the Control Plane Dashboard — require an active{" "}
        <strong className="text-white">{target.name}</strong> subscription ({target.price}).
      </p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {[
          "Cut GPT Astra 6.3, Claude Opus 5.5 & Gemini Carbon bills up to 95.3%",
          "Cloud MCP + P2P CRDT Swarms & Queen-Worker Hive-Minds",
          "Avg team recovers 100% of license cost in under 7 days",
        ].map((item) => (
          <div
            key={item}
            className="rounded-xl bg-[#090f1d] border border-[#2f4b68] p-3.5 flex items-start gap-2.5 text-[14px] text-[#e5f4ff]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#7fc8ff] shrink-0 mt-0.5" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      {msg && (
        <div className="mt-5 rounded-lg bg-[#b42318]/20 border border-[#b42318] px-4 py-3 font-mono text-[13.5px] text-[#fda29b]">
          {msg}
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {!user ? (
          <>
            <Link href="/login" className="btn-primary-dark">
              Sign in to Unlock <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/signup" className="btn-secondary-dark">
              Create Account
            </Link>
            <Link href="/pricing" className="font-mono text-[14px] text-[#7fc8ff] hover:underline ml-auto">
              Compare All Plans →
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={upgrading}
              onClick={handleInstantUnlock}
              className="btn-primary-dark"
            >
              <Sparkles className="w-4 h-4" />
              {upgrading ? "Activating Subscription..." : `Upgrade to ${target.name} (${target.price})`}
            </button>
            <Link href="/pricing" className="btn-secondary-dark">
              Choose Custom Plan &amp; Seats
            </Link>
            <span className="font-mono text-[12.5px] text-[#cce9ff]/65 flex items-center gap-1.5 ml-auto">
              <ShieldCheck className="w-4 h-4 text-[#7fc8ff]" /> Signed in as {user.email} ({user.plan})
            </span>
          </>
        )}
      </div>
    </div>
  );
}
