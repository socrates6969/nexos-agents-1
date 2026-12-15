"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, ArrowRight, Sparkles, BookOpen } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PRICING_TIERS, PaidPlanTier } from "@/lib/pricing-catalog";

function fmtUsd(val: number): string {
  return `$${Math.round(val).toLocaleString("en-US")}`;
}

export default function SignupPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<PaidPlanTier | null>(null);
  const [selectedCycle, setSelectedCycle] = useState<"annual" | "monthly">("annual");
  const [selectedSeats, setSelectedSeats] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("plan") as PaidPlanTier | null;
    const c = params.get("cycle");
    const s = Number(params.get("seats"));
    if (p && p in PRICING_TIERS) setSelectedPlan(p);
    if (c === "monthly" || c === "annual") setSelectedCycle(c);
    if (Number.isInteger(s) && s >= 1 && s <= 200) setSelectedSeats(s);
  }, []);

  const planMeta = selectedPlan ? PRICING_TIERS[selectedPlan] : null;
  const isAnnual = selectedCycle === "annual";
  const activeUnitPrice = planMeta
    ? isAnnual
      ? planMeta.annualMonthlyUsd
      : planMeta.monthlyPriceUsd
    : null;

  const effectiveSeatSummary = (() => {
    if (!planMeta) return null;
    const seatsVal = selectedSeats ?? planMeta.minSeats;
    if (planMeta.id === "growth") {
      const billed = Math.max(planMeta.minSeats, seatsVal);
      const total = billed * (activeUnitPrice ?? 0);
      return `${billed} seats · ${fmtUsd(total)}/mo total`;
    }
    if (planMeta.id === "scale") {
      const extra = Math.max(0, seatsVal - planMeta.includedSeats);
      const extraUnit = isAnnual
        ? (planMeta.extraSeatAnnualUsd ?? 143)
        : (planMeta.extraSeatMonthlyUsd ?? 179);
      return extra > 0
        ? `${seatsVal} seats (10 incl. + ${extra} × ${fmtUsd(extraUnit)})`
        : `${planMeta.includedSeats} seats included${selectedSeats && selectedSeats < 10 ? ` (${selectedSeats} planned)` : ""}`;
    }
    return `${planMeta.includedSeats} ${planMeta.includedSeats === 1 ? "seat" : "seats"} included`;
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, orgName, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Account creation failed.");
        return;
      }
      await refresh();
      if (selectedPlan) {
        const seatsQuery = selectedSeats ? `&seats=${selectedSeats}` : "";
        router.push(`/pricing?activate=${selectedPlan}&cycle=${selectedCycle}${seatsQuery}`);
      } else {
        router.push("/pricing");
      }
    } catch {
      setError("Network error while creating your workspace. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030710] text-[#e5f4ff] pt-[140px] pb-20 px-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[#2f4b68] bg-[#0d1322] p-8 sm:p-9 shadow-2xl space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[12px] text-[#7fc8ff] mb-2">
            <UserPlus className="w-3.5 h-3.5" /> Create Your Nexos Workspace
          </div>
          <h1 className="font-display text-[32px] font-light text-white leading-tight">
            Get started with Nexos
          </h1>
          <p className="text-[14.5px] text-[#cce9ff]/75 mt-1.5">
            2× lowered plans from $79/mo — cut Claude, Gemini &amp; GPT spend up to 95.6%.
          </p>
        </div>

        {planMeta && activeUnitPrice !== null && (
          <div className="rounded-xl bg-[#006ddd]/15 border border-[#7fc8ff]/50 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#7fc8ff] shrink-0 mt-0.5" />
                <div className="font-mono text-[12.5px] text-[#e5f4ff]">
                  <div className="text-[#7fc8ff] font-semibold">
                    {planMeta.name} · {fmtUsd(activeUnitPrice)}
                    {planMeta.perSeat ? "/seat/mo" : "/mo"}
                  </div>
                  <div className="text-[#cce9ff]/75 text-[11.5px] mt-0.5">
                    {isAnnual ? "Billed annually (-20%)" : "Billed monthly"}
                    {effectiveSeatSummary ? ` · ${effectiveSeatSummary}` : ""}
                  </div>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center rounded-lg bg-[#070b14] border border-[#2f4b68] p-1 w-full">
              <button
                type="button"
                onClick={() => setSelectedCycle("annual")}
                className={`flex-1 py-1.5 px-2.5 rounded-md font-mono text-[11.5px] transition-all flex items-center justify-center gap-1.5 ${
                  isAnnual
                    ? "bg-[#7fc8ff] text-[#030710] font-semibold"
                    : "text-[#cce9ff]/70 hover:text-white"
                }`}
              >
                <span>Annual</span>
                <span className="px-1.5 py-0.5 rounded bg-[#027a48] text-white text-[10px] font-semibold">
                  -20%
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCycle("monthly")}
                className={`flex-1 py-1.5 px-2.5 rounded-md font-mono text-[11.5px] transition-all ${
                  !isAnnual
                    ? "bg-[#7fc8ff] text-[#030710] font-semibold"
                    : "text-[#cce9ff]/70 hover:text-white"
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-[#b42318]/20 border border-[#b42318] px-4 py-3 font-mono text-[13px] text-[#fda29b]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="signup-name"
              className="block font-mono text-[12.5px] text-[#cce9ff]/80 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="signup-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label
              htmlFor="signup-org"
              className="block font-mono text-[12.5px] text-[#cce9ff]/80 mb-1.5"
            >
              Company / Workspace Name
            </label>
            <input
              id="signup-org"
              name="organization"
              type="text"
              required
              autoComplete="organization"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Acme AI Systems"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label
              htmlFor="signup-email"
              className="block font-mono text-[12.5px] text-[#cce9ff]/80 mb-1.5"
            >
              Work Email
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@acme.ai"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label
              htmlFor="signup-password"
              className="block font-mono text-[12.5px] text-[#cce9ff]/80 mb-1.5"
            >
              Password (6+ chars)
            </label>
            <input
              id="signup-password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary-dark w-full !py-3.5">
            {submitting
              ? "Creating workspace..."
              : planMeta
              ? `Create Account & Activate ${planMeta.name}`
              : "Create Account & Choose Plan"}{" "}
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-center font-mono text-[12px] text-[#cce9ff]/65 leading-relaxed">
            By creating a workspace you agree to our{" "}
            <Link href="/legal" className="text-[#7fc8ff] hover:underline">
              Terms, Privacy &amp; Neural Mesh Solution Storage Policy
            </Link>
            .
          </p>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12.5px] text-[#cce9ff]/70">
          <span>
            Have an account?{" "}
            <Link href="/login" className="text-[#7fc8ff] hover:underline">
              Sign in →
            </Link>
          </span>
          <Link
            href="/docs/langsmith/langsmith-setup-overview"
            className="inline-flex items-center gap-1 text-[#cce9ff]/75 hover:text-[#7fc8ff] hover:underline"
          >
            <BookOpen className="w-3.5 h-3.5" /> Setup guide in Docs →
          </Link>
        </div>
      </div>
    </div>
  );
}
