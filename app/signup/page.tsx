"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const PLAN_NAMES: Record<string, string> = {
  builder: "Builder ($189/mo annual · $237/mo monthly)",
  growth: "Growth Team ($357/seat annual · $447/seat monthly)",
  scale: "Scale ($1,197/mo annual · $1,497/mo monthly)",
  enterprise: "Enterprise ($7,080/mo annual · $8,850/mo monthly)",
};

export default function SignupPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedCycle, setSelectedCycle] = useState<string>("annual");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("plan");
    const c = params.get("cycle");
    if (p && p in PLAN_NAMES) setSelectedPlan(p);
    if (c === "monthly" || c === "annual") setSelectedCycle(c);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, orgName, email, password }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "Account creation failed.");
      return;
    }
    await refresh();
    if (selectedPlan) {
      router.push(`/pricing?activate=${selectedPlan}&cycle=${selectedCycle}`);
    } else {
      router.push("/pricing");
    }
  };

  return (
    <div className="min-h-screen bg-[#030710] text-[#e5f4ff] pt-[148px] pb-24 px-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[#2f4b68] bg-[#0d1322] p-8 sm:p-10 shadow-2xl space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[12.5px] text-[#7fc8ff] mb-2">
            <UserPlus className="w-4 h-4" /> Create Your Nexos Workspace
          </div>
          <h1 className="font-display text-[34px] font-light text-white">Get started with Nexos</h1>
          <p className="text-[15px] text-[#cce9ff]/75 mt-1">
            Create your account, activate your plan, and start saving up to 95.6% on Claude, Gemini &amp; GPT agent bills.
          </p>
        </div>

        {selectedPlan && (
          <div className="rounded-xl bg-[#006ddd]/15 border border-[#7fc8ff]/50 px-4 py-3 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#7fc8ff] shrink-0 mt-0.5" />
            <div className="font-mono text-[12.5px] text-[#e5f4ff]">
              <div className="text-[#7fc8ff] font-semibold uppercase">Selected Plan</div>
              <div>{PLAN_NAMES[selectedPlan]}</div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-[#b42318]/20 border border-[#b42318] px-4 py-3 font-mono text-[13px] text-[#fda29b]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[13px] text-[#cce9ff]/80 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label className="block font-mono text-[13px] text-[#cce9ff]/80 mb-1.5">Company / Workspace Name</label>
            <input
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Acme AI Systems"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label className="block font-mono text-[13px] text-[#cce9ff]/80 mb-1.5">Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@acme.ai"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label className="block font-mono text-[13px] text-[#cce9ff]/80 mb-1.5">Password (6+ chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary-dark w-full !py-3.5">
            {submitting
              ? "Creating workspace..."
              : selectedPlan
              ? `Create Account & Activate ${selectedPlan.toUpperCase()}`
              : "Create Account & Choose Plan"}{" "}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center font-mono text-[13px] text-[#cce9ff]/70">
          Already have an account?{" "}
          <Link href="/login" className="text-[#7fc8ff] hover:underline">
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  );
}
