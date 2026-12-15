"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  CreditCard,
  Crown,
  KeyRound,
  Layers,
  Lock,
  Save,
  Scale,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingDown,
  Zap,
} from "lucide-react";
import { type PlanTier, useAuth } from "@/components/AuthProvider";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import { PAID_TIER_LIST, PRICING_TIERS, type PaidPlanTier } from "@/lib/pricing-catalog";

const PLAN_RANK: Record<PlanTier, number> = {
  free_locked: 0,
  builder: 1,
  growth: 2,
  scale: 3,
  enterprise: 4,
};

const EASY_MODEL_OPTIONS = [
  { value: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen ($1.50 / $7.50 per 1M tok)" },
  { value: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 ($2.00 / $10.00 per 1M tok)" },
  { value: "gpt-5-3-codex", label: "GPT-5.3 Codex ($1.75 / $14.00 per 1M tok)" },
];

const MEDIUM_MODEL_OPTIONS = [
  { value: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 ($2.00 / $10.00 per 1M tok)" },
  { value: "gpt-5-3-codex", label: "GPT-5.3 Codex ($1.75 / $14.00 per 1M tok)" },
  { value: "gpt-5-4", label: "GPT-5.4 ($2.50 / $15.00 per 1M tok)" },
  { value: "gemini-4-neon", label: "Gemini 4 Neon ($3.00 / $15.00 per 1M tok)" },
];

const HARD_MODEL_OPTIONS = [
  { value: "gpt-6-3-astra", label: "GPT-6.3 Astra ($10.00 / $50.00 per 1M tok)" },
  { value: "gpt-6-2-astra", label: "GPT-6.2 Astra ($8.00 / $40.00 per 1M tok)" },
  { value: "claude-opus-5-5", label: "Claude Opus 5.5 ($4.00 / $20.00 per 1M tok)" },
  { value: "gemini-4-carbon", label: "Gemini 4 Carbon ($4.00 / $20.00 per 1M tok)" },
  { value: "gemini-4-neon", label: "Gemini 4 Neon ($3.00 / $15.00 per 1M tok)" },
];

const BUDGET_PRESETS = [500, 2500, 10000, 25000];

function normalizeModelValue(raw: string, fallback: string): string {
  const lower = raw.trim().toLowerCase();
  if (lower.includes("hydrogen")) return "gemini-4-hydrogen";
  if (lower.includes("sonnet")) return "claude-sonnet-5-5";
  if (lower.includes("opus")) return "claude-opus-5-5";
  if (lower.includes("codex")) return "gpt-5-3-codex";
  if (lower.includes("5.4") || lower.includes("5-4")) return "gpt-5-4";
  if (lower.includes("6.2") || lower.includes("6-2")) return "gpt-6-2-astra";
  if (lower.includes("6.3") || lower.includes("6-3") || lower.includes("astra")) return "gpt-6-3-astra";
  if (lower.includes("carbon")) return "gemini-4-carbon";
  if (lower.includes("neon")) return "gemini-4-neon";
  return raw || fallback;
}

export default function DashboardBillingPage() {
  const { user, upgradePlan } = useAuth();
  const { data, postAction, showToast, activeRoleSpec } = useDashboard();

  // Gateway guardrails controlled state
  const [monthlyBudgetCapUsd, setMonthlyBudgetCapUsd] = useState<number>(
    data.routingConfig.monthlyBudgetCapUsd
  );
  const [reflexCacheEnabled, setReflexCacheEnabled] = useState<boolean>(
    data.routingConfig.reflexCacheEnabled
  );
  const [piiRedactionEnabled, setPiiRedactionEnabled] = useState<boolean>(
    data.routingConfig.piiRedactionEnabled
  );
  const [easyModel, setEasyModel] = useState<string>(
    normalizeModelValue(data.routingConfig.easyModel, "gemini-4-hydrogen")
  );
  const [mediumModel, setMediumModel] = useState<string>(
    normalizeModelValue(data.routingConfig.mediumModel, "claude-sonnet-5-5")
  );
  const [hardModel, setHardModel] = useState<string>(
    normalizeModelValue(data.routingConfig.hardModel, "gpt-6-3-astra")
  );
  const [savingRouting, setSavingRouting] = useState(false);

  // Plan switcher state
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">(
    user?.billingCycle === "monthly" ? "monthly" : "annual"
  );
  const [switchingTierId, setSwitchingTierId] = useState<PaidPlanTier | null>(null);

  // Sync local routing state whenever backend state refreshes
  useEffect(() => {
    setMonthlyBudgetCapUsd(data.routingConfig.monthlyBudgetCapUsd);
    setReflexCacheEnabled(data.routingConfig.reflexCacheEnabled);
    setPiiRedactionEnabled(data.routingConfig.piiRedactionEnabled);
    setEasyModel(normalizeModelValue(data.routingConfig.easyModel, "gemini-4-hydrogen"));
    setMediumModel(normalizeModelValue(data.routingConfig.mediumModel, "claude-sonnet-5-5"));
    setHardModel(normalizeModelValue(data.routingConfig.hardModel, "gpt-6-3-astra"));
  }, [data.routingConfig]);

  useEffect(() => {
    if (user?.billingCycle === "monthly" || user?.billingCycle === "annual") {
      setBillingCycle(user.billingCycle);
    }
  }, [user?.billingCycle]);

  // Fleet cost & savings metrics
  const fleetTotals = useMemo(() => {
    const runs = data.agents.reduce((s, a) => s + a.monthlyRuns, 0);
    const spend = data.agents.reduce((s, a) => s + a.monthlyCostUsd, 0);
    const saved = data.agents.reduce((s, a) => s + a.monthlySavedUsd, 0);
    const baseline = spend + saved;
    const avgCache =
      data.agents.length > 0
        ? data.agents.reduce((s, a) => s + a.cacheHitPct, 0) / data.agents.length
        : 0;
    const savingsPct = baseline > 0 ? Math.round((saved / baseline) * 100) : 0;
    const roiMultiple = spend > 0 ? saved / spend : 0;
    const capUtilizationPct =
      monthlyBudgetCapUsd > 0 ? Math.min(100, Math.round((spend / monthlyBudgetCapUsd) * 100)) : 0;
    return { runs, spend, saved, baseline, avgCache, savingsPct, roiMultiple, capUtilizationPct };
  }, [data.agents, monthlyBudgetCapUsd]);

  const currentPlanMeta =
    user && user.plan !== "free_locked" ? PRICING_TIERS[user.plan] : null;

  const canManageBilling = activeRoleSpec.permissions.manageBilling;

  const handleSaveGuardrails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRouting(true);
    try {
      const safeCap = Math.max(100, Math.min(250000, Math.round(Number(monthlyBudgetCapUsd) || 2500)));
      const res = await postAction("update_routing", {
        monthlyBudgetCapUsd: safeCap,
        reflexCacheEnabled,
        piiRedactionEnabled,
        easyModel,
        mediumModel,
        hardModel,
      });
      if (res.ok) {
        showToast("Gateway spend cap & routing guardrails saved.", "ok");
      }
    } finally {
      setSavingRouting(false);
    }
  };

  const handleSwitchPlan = async (tierId: PaidPlanTier) => {
    setSwitchingTierId(tierId);
    try {
      const res = await upgradePlan(tierId, billingCycle);
      if (res.ok) {
        const tierName = PRICING_TIERS[tierId].name;
        showToast(
          `Workspace plan switched to ${tierName} (${billingCycle === "annual" ? "Annual -20%" : "Monthly"}).`,
          "ok"
        );
      } else {
        showToast(res.error || "Unable to update plan.", "err");
      }
    } catch {
      showToast("Network error while switching plan.", "err");
    } finally {
      setSwitchingTierId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold uppercase tracking-wider border"
            style={{
              backgroundColor: "var(--dash-green-bg)",
              color: "var(--dash-green)",
              borderColor: "var(--dash-border-strong)",
            }}
          >
            <CreditCard className="w-3.5 h-3.5" /> FinOps · 2× Lowered Pricing &amp; Cost Attribution
          </div>
          <h1 className="font-display text-[28px] sm:text-[32px] font-semibold tracking-tight leading-tight">
            Billing, Spend Caps &amp; Cost Attribution
          </h1>
          <p className="dash-text-muted text-[14.5px] max-w-3xl leading-relaxed">
            Control frontier LLM spend ceilings, configure Reflex Engram caching and PII redaction, audit
            per-agent savings ROI, and switch across our 2× lowered subscription plans anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/dashboard/keys" className="dash-btn-secondary">
            <KeyRound className="w-4 h-4" /> Per-Key Spend Caps
          </Link>
          <Link href="/legal#engram-storage" className="dash-btn-secondary">
            <Scale className="w-4 h-4" /> Engram &amp; ZDR Policy
          </Link>
        </div>
      </div>

      {/* Active Subscription Banner Card */}
      <section className="dash-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-wider dash-text-subtle">
                Active Workspace Subscription
              </span>
              {(user?.isAdmin || user?.allTiersAccess) && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border"
                  style={{
                    backgroundColor: "var(--dash-purple-bg)",
                    color: "var(--dash-purple)",
                    borderColor: "var(--dash-purple)",
                  }}
                >
                  <Crown className="w-3 h-3" /> ADMIN · ALL-TIERS UNLOCKED
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-[26px] font-semibold">
                {currentPlanMeta ? currentPlanMeta.name : "Free Preview"} Plan
              </h2>
              <span
                className="px-2.5 py-0.5 rounded-full font-mono text-[12px] font-semibold"
                style={{ backgroundColor: "var(--dash-accent-bg)", color: "var(--dash-accent)" }}
              >
                {user?.billingCycle === "monthly" ? "Monthly Billing" : "Annual Billing (-20%)"}
              </span>
              <span className="font-mono text-[13px] dash-text-muted tabular-nums">
                {(user?.seats ?? 1).toLocaleString("en-US")} seat{(user?.seats ?? 1) === 1 ? "" : "s"} active
              </span>
            </div>
            <p className="text-[13.5px] dash-text-muted">
              {user?.orgName} · Signed in as{" "}
              <span className="font-mono text-[12.5px]" style={{ color: "var(--dash-text)" }}>
                {user?.email}
              </span>
              {currentPlanMeta
                ? ` · ${currentPlanMeta.monthlyTracesIncluded.toLocaleString("en-US")} routed traces/mo included`
                : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!canManageBilling && (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-[11.5px] border"
                style={{
                  backgroundColor: "var(--dash-amber-bg)",
                  borderColor: "var(--dash-amber)",
                  color: "var(--dash-amber)",
                }}
              >
                <Lock className="w-3.5 h-3.5" /> Previewing {activeRoleSpec.label}
                {activeRoleSpec.isBuiltIn === false ? " · Custom" : ""} (Requires Manage Billing permission)
              </span>
            )}
            <a href="#plan-switcher" className="dash-btn-primary">
              <Sparkles className="w-4 h-4" /> Compare &amp; Switch Plans
            </a>
          </div>
        </div>

        {/* 4 FinOps KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="dash-card-muted p-4 space-y-1">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Actual Monthly LLM Spend
            </div>
            <div className="font-display text-[26px] font-semibold tabular-nums">
              ${fleetTotals.spend.toLocaleString("en-US")}
            </div>
            <div className="font-mono text-[11.5px] dash-text-muted tabular-nums">
              Across {fleetTotals.runs.toLocaleString("en-US")} agent runs
            </div>
          </div>

          <div className="dash-card-muted p-4 space-y-1">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Saved vs Flagship-Only
            </div>
            <div
              className="font-display text-[26px] font-semibold tabular-nums flex items-baseline gap-2"
              style={{ color: "var(--dash-green)" }}
            >
              <span>+${fleetTotals.saved.toLocaleString("en-US")}</span>
              {fleetTotals.savingsPct > 0 && (
                <span className="font-mono text-[12px]">(-{fleetTotals.savingsPct}%)</span>
              )}
            </div>
            <div className="font-mono text-[11.5px] dash-text-muted tabular-nums">
              Flagship baseline: ${fleetTotals.baseline.toLocaleString("en-US")}/mo
            </div>
          </div>

          <div className="dash-card-muted p-4 space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              <span>Monthly Spend Cap</span>
              <span className="tabular-nums">{fleetTotals.capUtilizationPct}% used</span>
            </div>
            <div className="font-display text-[26px] font-semibold tabular-nums">
              ${monthlyBudgetCapUsd.toLocaleString("en-US")}
            </div>
            <div
              className="w-full h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--dash-surface)" }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${fleetTotals.capUtilizationPct}%`,
                  backgroundColor:
                    fleetTotals.capUtilizationPct > 85 ? "var(--dash-amber)" : "var(--dash-accent)",
                }}
              />
            </div>
          </div>

          <div className="dash-card-muted p-4 space-y-1">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Avg Reflex Cache Hit
            </div>
            <div
              className="font-display text-[26px] font-semibold tabular-nums"
              style={{ color: "var(--dash-accent)" }}
            >
              {fleetTotals.avgCache.toFixed(1)}%
            </div>
            <div className="font-mono text-[11.5px] dash-text-muted">
              $0 token cost · ~3.1 µs engram recall
            </div>
          </div>
        </div>
      </section>

      {/* Monthly Spend Cap & Gateway Guardrails Card */}
      <section className="dash-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
              <h2 className="font-display text-[20px] font-semibold">
                Monthly Spend Cap &amp; Gateway Guardrails
              </h2>
            </div>
            <p className="dash-text-muted text-[13.5px]">
              Enforce hard monthly LLM ceilings, Neural Mesh Reflex caching, inline PII redaction, and
              complexity-cascade model routing across every workspace agent.
            </p>
          </div>
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11.5px] font-semibold"
            style={{ backgroundColor: "var(--dash-green-bg)", color: "var(--dash-green)" }}
          >
            <Zap className="w-3.5 h-3.5" /> Hebbwise + KAN Router Active
          </span>
        </div>

        <form onSubmit={handleSaveGuardrails} className="space-y-5">
          {/* Spend Cap Slider + Numeric Input */}
          <div className="dash-card-muted p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label htmlFor="budget-cap-input" className="font-display text-[15.5px] font-semibold block">
                  Hard Monthly Frontier Spend Cap
                </label>
                <p className="text-[12.5px] dash-text-muted mt-0.5">
                  Automatically pauses non-critical escalations and triggers an approval gate if monthly LLM
                  spend reaches this ceiling.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[14px] dash-text-muted">$</span>
                <input
                  id="budget-cap-input"
                  type="number"
                  min={100}
                  max={250000}
                  step={100}
                  value={monthlyBudgetCapUsd}
                  onChange={(e) => setMonthlyBudgetCapUsd(Number(e.target.value))}
                  className="dash-input font-mono font-semibold tabular-nums !w-[136px] text-right"
                />
                <span className="font-mono text-[12.5px] dash-text-subtle">/mo</span>
              </div>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                aria-label="Monthly budget cap slider"
                min={100}
                max={50000}
                step={100}
                value={Math.min(50000, Math.max(100, monthlyBudgetCapUsd))}
                onChange={(e) => setMonthlyBudgetCapUsd(Number(e.target.value))}
                className="w-full accent-[#006ddd] cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] dash-text-subtle">
                  Range: $100 – $250,000/mo (slider covers up to $50,000)
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {BUDGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMonthlyBudgetCapUsd(preset)}
                      className="px-2.5 py-1 rounded-lg font-mono text-[11px] border tabular-nums transition-colors"
                      style={{
                        backgroundColor:
                          monthlyBudgetCapUsd === preset ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                        borderColor:
                          monthlyBudgetCapUsd === preset ? "var(--dash-accent)" : "var(--dash-border)",
                        color:
                          monthlyBudgetCapUsd === preset ? "var(--dash-accent)" : "var(--dash-text-muted)",
                      }}
                    >
                      ${preset.toLocaleString("en-US")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Toggles: Reflex Cache + PII Redaction */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="dash-card-muted p-4 flex items-start justify-between gap-4 cursor-pointer">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
                  <span className="font-display text-[15px] font-semibold">
                    Neural Mesh Reflex Engram Cache
                  </span>
                </div>
                <p className="text-[12.5px] dash-text-muted leading-relaxed">
                  Recall verified past solutions in ~3.1 µs at $0 token cost. Toggle off anytime for strict
                  Zero Data Retention (ZDR) stateless pass-through.
                </p>
              </div>
              <input
                type="checkbox"
                checked={reflexCacheEnabled}
                onChange={(e) => setReflexCacheEnabled(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#006ddd] shrink-0 cursor-pointer"
              />
            </label>

            <label className="dash-card-muted p-4 flex items-start justify-between gap-4 cursor-pointer">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: "var(--dash-green)" }} />
                  <span className="font-display text-[15px] font-semibold">
                    Inline PII &amp; Secret Redaction
                  </span>
                </div>
                <p className="text-[12.5px] dash-text-muted leading-relaxed">
                  Automatically scrub SSNs, payment PANs, bearer tokens, and private credentials before
                  frontier LLM calls or engram consolidation.
                </p>
              </div>
              <input
                type="checkbox"
                checked={piiRedactionEnabled}
                onChange={(e) => setPiiRedactionEnabled(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#006ddd] shrink-0 cursor-pointer"
              />
            </label>
          </div>

          {/* Tier 1 / Tier 2 / Tier 3 Model Pickers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="tier-easy-model" className="block font-mono text-[12px] dash-text-muted">
                Tier 1 · Easy Turns Model
              </label>
              <select
                id="tier-easy-model"
                value={easyModel}
                onChange={(e) => setEasyModel(e.target.value)}
                className="dash-input font-mono text-[13px] cursor-pointer"
              >
                {EASY_MODEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tier-medium-model" className="block font-mono text-[12px] dash-text-muted">
                Tier 2 · Medium Coding &amp; Analysis
              </label>
              <select
                id="tier-medium-model"
                value={mediumModel}
                onChange={(e) => setMediumModel(e.target.value)}
                className="dash-input font-mono text-[13px] cursor-pointer"
              >
                {MEDIUM_MODEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tier-hard-model" className="block font-mono text-[12px] dash-text-muted">
                Tier 3 · Hard / Flagship Escalation
              </label>
              <select
                id="tier-hard-model"
                value={hardModel}
                onChange={(e) => setHardModel(e.target.value)}
                className="dash-input font-mono text-[13px] cursor-pointer"
              >
                {HARD_MODEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="font-mono text-[12px] dash-text-subtle">
              Changes apply immediately to Cloud MCP (<code>/api/mcp</code>) and all active swarms.
            </span>
            <button type="submit" disabled={savingRouting} className="dash-btn-primary">
              <Save className="w-4 h-4" />
              {savingRouting ? "Saving Guardrails..." : "Save Gateway Guardrails"}
            </button>
          </div>
        </form>
      </section>

      {/* Per-Agent Cost & Savings Ledger */}
      <section className="dash-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5" style={{ color: "var(--dash-green)" }} />
              <h2 className="font-display text-[20px] font-semibold">
                Per-Agent Cost &amp; Savings Ledger
              </h2>
            </div>
            <p className="dash-text-muted text-[13.5px]">
              Real-time monthly cost attribution comparing Nexos dynamic cascade + Reflex Cache against
              unrouted flagship-only execution.
            </p>
          </div>
          <Link href="/dashboard/studio" className="dash-btn-secondary !py-1.5 !px-3 !text-[12px]">
            <Bot className="w-3.5 h-3.5" /> Deploy New Agent
          </Link>
        </div>

        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--dash-border)" }}>
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr
                className="border-b font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <th className="py-3 px-4">Agent / Architecture</th>
                <th className="py-3 px-4 text-right">Monthly Runs</th>
                <th className="py-3 px-4 text-right">Actual Spend</th>
                <th className="py-3 px-4 text-right">Saved vs Flagship</th>
                <th className="py-3 px-4 text-right">Cache Hit %</th>
                <th className="py-3 px-4 text-right">Net ROI</th>
              </tr>
            </thead>
            <tbody className="divide-y text-[13.5px]" style={{ borderColor: "var(--dash-border)" }}>
              {data.agents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center font-mono text-[13px] dash-text-muted">
                    No agents deployed yet. Build your first swarm in Build Studio to track live cost
                    attribution.
                  </td>
                </tr>
              ) : (
                data.agents.map((ag) => {
                  const baseline = ag.monthlyCostUsd + ag.monthlySavedUsd;
                  const reductionPct = baseline > 0 ? Math.round((ag.monthlySavedUsd / baseline) * 100) : 0;
                  const roiMultiple = ag.monthlyCostUsd > 0 ? ag.monthlySavedUsd / ag.monthlyCostUsd : 0;

                  return (
                    <tr key={ag.id} style={{ borderColor: "var(--dash-border)" }}>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                ag.status === "running" ? "var(--dash-green)" : "var(--dash-amber)",
                            }}
                          />
                          <span className="font-medium">{ag.name}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1 pl-4 font-mono text-[11px] dash-text-subtle">
                          <span className="uppercase">{ag.architecture}</span>
                          <span>·</span>
                          <span>{ag.routingPolicy}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {ag.monthlyRuns.toLocaleString("en-US")}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums">
                        ${ag.monthlyCostUsd.toLocaleString("en-US")}
                      </td>

                      <td
                        className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums"
                        style={{ color: "var(--dash-green)" }}
                      >
                        +${ag.monthlySavedUsd.toLocaleString("en-US")}
                        {reductionPct > 0 && (
                          <span className="block text-[11px] font-normal dash-text-subtle">
                            -{reductionPct}% bill cut
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        <div className="inline-flex flex-col items-end gap-1">
                          <span>{ag.cacheHitPct.toFixed(1)}%</span>
                          <div
                            className="w-20 h-1.5 rounded-full overflow-hidden"
                            style={{ backgroundColor: "var(--dash-surface-2)" }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, ag.cacheHitPct)}%`,
                                backgroundColor: "var(--dash-accent)",
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {roiMultiple > 0 ? (
                          <span
                            className="inline-flex items-center px-2.5 py-1 rounded-lg text-[12px] font-semibold"
                            style={{
                              backgroundColor: "var(--dash-green-bg)",
                              color: "var(--dash-green)",
                            }}
                          >
                            {roiMultiple.toFixed(1)}× ROI
                          </span>
                        ) : (
                          <span className="text-[12px] dash-text-subtle">Ready · 0 runs</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {data.agents.length > 0 && (
              <tfoot>
                <tr
                  className="border-t font-mono text-[12.5px] font-semibold"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border-strong)",
                  }}
                >
                  <td className="py-3.5 px-4">
                    Fleet Total ({data.agents.length.toLocaleString("en-US")} agent
                    {data.agents.length === 1 ? "" : "s"})
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">
                    {fleetTotals.runs.toLocaleString("en-US")}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">
                    ${fleetTotals.spend.toLocaleString("en-US")}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums" style={{ color: "var(--dash-green)" }}>
                    +${fleetTotals.saved.toLocaleString("en-US")}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">
                    {fleetTotals.avgCache.toFixed(1)}% avg
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums" style={{ color: "var(--dash-green)" }}>
                    {fleetTotals.roiMultiple > 0 ? `${fleetTotals.roiMultiple.toFixed(1)}× net` : "—"}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      {/* 2× Lowered Plan Switcher */}
      <section id="plan-switcher" className="dash-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
              <h2 className="font-display text-[20px] font-semibold">
                {user?.isAdmin ? "Admin All-Tiers Plan Switcher" : "2× Lowered Pricing Plans"}
              </h2>
            </div>
            <p className="dash-text-muted text-[13.5px]">
              {user?.isAdmin
                ? "Admin retains 100% entitlements across every tier while testing subscription plans."
                : "Pareto-optimal 2× lowered pricing with < 2-day median payback. Switch tiers or billing cycles anytime."}
            </p>
          </div>

          {/* Annual (-20%) / Monthly Toggle */}
          <div
            className="inline-flex items-center rounded-xl p-1 border self-start sm:self-auto"
            style={{
              backgroundColor: "var(--dash-surface-2)",
              borderColor: "var(--dash-border)",
            }}
          >
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className="px-3.5 py-1.5 rounded-lg font-mono text-[12px] font-semibold transition-all flex items-center gap-1.5"
              style={
                billingCycle === "annual"
                  ? { backgroundColor: "#006ddd", color: "#ffffff" }
                  : { color: "var(--dash-text-muted)" }
              }
            >
              <span>Annual</span>
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                style={{
                  backgroundColor: billingCycle === "annual" ? "rgba(255,255,255,0.22)" : "var(--dash-green-bg)",
                  color: billingCycle === "annual" ? "#ffffff" : "var(--dash-green)",
                }}
              >
                -20%
              </span>
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className="px-3.5 py-1.5 rounded-lg font-mono text-[12px] font-semibold transition-all"
              style={
                billingCycle === "monthly"
                  ? { backgroundColor: "#006ddd", color: "#ffffff" }
                  : { color: "var(--dash-text-muted)" }
              }
            >
              Monthly
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {PAID_TIER_LIST.map((tier) => {
            const isAnnual = billingCycle === "annual";
            const activePrice = isAnnual ? tier.annualMonthlyUsd : tier.monthlyPriceUsd;
            const unitLabel = tier.perSeat ? "/seat/mo" : "/mo";
            const isExactCurrent = Boolean(
              user && user.plan === tier.id && user.billingCycle === billingCycle
            );
            const isSameTierOtherCycle = Boolean(
              user && user.plan === tier.id && user.billingCycle !== billingCycle
            );
            const isDowngrade = Boolean(user && PLAN_RANK[user.plan] > PLAN_RANK[tier.id]);
            const isBusy = switchingTierId === tier.id;

            const buttonLabel = isBusy
              ? "Switching Plan..."
              : isExactCurrent
              ? "Current Plan"
              : isSameTierOtherCycle
              ? isAnnual
                ? "Switch to Annual (-20%)"
                : "Switch to Monthly"
              : isDowngrade && !user?.isAdmin
              ? `Switch to ${tier.name}`
              : `Switch Plan → ${tier.name}`;

            return (
              <div
                key={tier.id}
                className="rounded-2xl p-5 border flex flex-col justify-between gap-5 transition-all"
                style={{
                  backgroundColor:
                    isExactCurrent || isSameTierOtherCycle
                      ? "var(--dash-accent-bg)"
                      : "var(--dash-surface-2)",
                  borderColor:
                    isExactCurrent || isSameTierOtherCycle
                      ? "var(--dash-accent)"
                      : "var(--dash-border)",
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-[19px] font-semibold">{tier.name}</h3>
                      <div className="text-[12px] dash-text-subtle mt-0.5">{tier.tagline}</div>
                    </div>
                    {user?.plan === tier.id ? (
                      <span
                        className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold uppercase shrink-0"
                        style={{ backgroundColor: "var(--dash-green-bg)", color: "var(--dash-green)" }}
                      >
                        Active
                      </span>
                    ) : tier.badge ? (
                      <span
                        className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold shrink-0"
                        style={{ backgroundColor: "var(--dash-accent-bg)", color: "var(--dash-accent)" }}
                      >
                        {tier.badge}
                      </span>
                    ) : null}
                  </div>

                  <div className="pt-1">
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span
                        className="font-display text-[28px] font-bold"
                        style={{ color: "var(--dash-text)" }}
                      >
                        ${activePrice.toLocaleString("en-US")}
                      </span>
                      <span className="font-mono text-[12px] dash-text-muted">{unitLabel}</span>
                      {isAnnual && (
                        <span className="font-mono text-[12px] dash-text-subtle line-through ml-auto">
                          ${tier.monthlyPriceUsd.toLocaleString("en-US")}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] mt-1" style={{ color: "var(--dash-green)" }}>
                      {isAnnual ? "Billed annually (-20%)" : "Billed monthly"} ·{" "}
                      {tier.includedSeats.toLocaleString("en-US")} seat
                      {tier.includedSeats === 1 ? "" : "s"}
                      {tier.id === "scale" &&
                        ` · $${(isAnnual ? tier.extraSeatAnnualUsd ?? 143 : tier.extraSeatMonthlyUsd ?? 179).toLocaleString("en-US")}/extra`}
                    </div>
                  </div>

                  <div
                    className="pt-3 border-t space-y-2 text-[12.5px] dash-text-muted"
                    style={{ borderColor: "var(--dash-border)" }}
                  >
                    <p className="leading-snug">{tier.summary}</p>
                    <div className="flex items-center gap-1.5 font-mono text-[11.5px] tabular-nums">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--dash-green)" }} />
                      <span>{tier.monthlyTracesIncluded.toLocaleString("en-US")} routed traces/mo</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isExactCurrent || switchingTierId !== null}
                  onClick={() => handleSwitchPlan(tier.id)}
                  className={isExactCurrent ? "dash-btn-secondary w-full" : "dash-btn-primary w-full"}
                  style={
                    isExactCurrent
                      ? {
                          backgroundColor: "var(--dash-green-bg)",
                          borderColor: "var(--dash-green)",
                          color: "var(--dash-green)",
                          opacity: 1,
                          cursor: "default",
                        }
                      : undefined
                  }
                >
                  {isExactCurrent && <CheckCircle2 className="w-4 h-4" />}
                  <span>{buttonLabel}</span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t text-[12.5px] font-mono dash-text-subtle" style={{ borderColor: "var(--dash-border)" }}>
          <span>Need custom seats, Enterprise ZDR, HIPAA BAA, or air-gapped Kubernetes deployment?</span>
          <Link
            href="/legal#dpa-contact"
            className="inline-flex items-center gap-1 hover:underline"
            style={{ color: "var(--dash-accent)" }}
          >
            View Enterprise DPA &amp; Legal Terms <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
