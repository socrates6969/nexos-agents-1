"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, Sparkles, Crown, BookOpen } from "lucide-react";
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
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }
      await refresh();
      router.push("/dashboard");
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAuth = async (mode: "admin" | "demo") => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "admin" ? { adminMode: true } : { demoMode: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to open sandbox workspace.");
        return;
      }
      await refresh();
      router.push("/dashboard");
    } catch {
      setError("Network error while opening sandbox workspace.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030710] text-[#e5f4ff] pt-[140px] pb-20 px-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[#2f4b68] bg-[#0d1322] p-8 sm:p-9 shadow-2xl space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[12px] text-[#7fc8ff] mb-2">
            <Lock className="w-3.5 h-3.5" /> Nexos Cloud Control Plane
          </div>
          <h1 className="font-display text-[32px] font-light text-white leading-tight">
            Sign in to Nexos
          </h1>
          <p className="text-[14.5px] text-[#cce9ff]/75 mt-1.5">
            Sign in to your Nexos Control Plane.
          </p>
        </div>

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
              htmlFor="login-email"
              className="block font-mono text-[12.5px] text-[#cce9ff]/80 mb-1.5"
            >
              Work Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg bg-[#070b14] border border-[#2f4b68] px-4 py-3 text-[15px] text-white focus:outline-none focus:border-[#7fc8ff]"
            />
          </div>
          <div>
            <label
              htmlFor="login-password"
              className="block font-mono text-[12.5px] text-[#cce9ff]/80 mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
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

        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12.5px] text-[#cce9ff]/70">
          <span>
            New to Nexos?{" "}
            <Link href="/signup" className="text-[#7fc8ff] hover:underline">
              Create account →
            </Link>
          </span>
          <Link
            href="/docs/langsmith/langsmith-setup-overview"
            className="inline-flex items-center gap-1 text-[#cce9ff]/75 hover:text-[#7fc8ff] hover:underline"
          >
            <BookOpen className="w-3.5 h-3.5" /> Setup guide in Docs →
          </Link>
        </div>

        {/* Subtle Developer / Sandbox Access */}
        <div className="pt-4 border-t border-[#2f4b68]/50 space-y-2.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#cce9ff]/45">
            Developer &amp; Sandbox Access
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickAuth("admin")}
              disabled={submitting}
              className="py-2 px-3 rounded-lg bg-[#070b14] hover:bg-[#161f34] border border-[#2f4b68]/80 hover:border-[#7fc8ff]/60 text-[#cce9ff]/85 font-mono text-[12px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Crown className="w-3.5 h-3.5 text-[#7fc8ff] shrink-0" />
              <span>Admin Sandbox</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAuth("demo")}
              disabled={submitting}
              className="py-2 px-3 rounded-lg bg-[#070b14] hover:bg-[#161f34] border border-[#2f4b68]/80 hover:border-[#7fc8ff]/60 text-[#cce9ff]/85 font-mono text-[12px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7fc8ff] shrink-0" />
              <span>Paywalled Demo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
