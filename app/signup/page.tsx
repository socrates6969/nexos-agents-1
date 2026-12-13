"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function SignupPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
    router.push("/pricing");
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
            Create your account, pick your plan, and start saving up to 89.1% on Gemini 4 &amp; Claude 5.5 agent bills.
          </p>
        </div>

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
            {submitting ? "Creating workspace..." : "Create Account & Choose Plan"} <ArrowRight className="w-4 h-4" />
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
