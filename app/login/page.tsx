"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "Login failed.");
      return;
    }
    await refresh();
    router.push("/dashboard");
  };

  const handleDemo = async () => {
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ demoMode: true }),
    });
    setSubmitting(false);
    if (res.ok) {
      await refresh();
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-[#030710] text-[#e5f4ff] pt-[148px] pb-24 px-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[#2f4b68] bg-[#0d1322] p-8 sm:p-10 shadow-2xl space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[12.5px] text-[#7fc8ff] mb-2">
            <Lock className="w-4 h-4" /> Nexos Cloud Control Plane
          </div>
          <h1 className="font-display text-[34px] font-light text-white">Sign in to Nexos</h1>
          <p className="text-[15px] text-[#cce9ff]/75 mt-1">
            Access your Swarms, Hive-Minds, Dynamic LLM Router, and Observability Dashboard.
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-[#b42318]/20 border border-[#b42318] px-4 py-3 font-mono text-[13px] text-[#fda29b]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[13px] text-[#cce9ff]/80 mb-1.5">Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@company.com"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label className="block font-mono text-[13px] text-[#cce9ff]/80 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary-dark w-full !py-3.5">
            {submitting ? "Signing in..." : "Sign in"} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative py-1">
          <div className="h-px bg-[#2f4b68]/60" />
          <span className="absolute left-1/2 -translate-x-1/2 -top-2 bg-[#0d1322] px-3 font-mono text-[12px] text-[#cce9ff]/60">
            OR TEST PAYWALL FLOW
          </span>
        </div>

        <button
          type="button"
          onClick={handleDemo}
          disabled={submitting}
          className="btn-secondary-dark w-full !py-3"
        >
          <Sparkles className="w-4 h-4 text-[#7fc8ff]" />
          Continue with Demo Founder Account
        </button>

        <p className="text-center font-mono text-[13px] text-[#cce9ff]/70">
          New to Nexos?{" "}
          <Link href="/signup" className="text-[#7fc8ff] hover:underline">
            Create an account →
          </Link>
        </p>
      </div>
    </div>
  );
}
