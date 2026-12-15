"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Sparkles,
  X,
} from "lucide-react";
import { useDashboard } from "./DashboardContext";

export interface GuidedTourStep {
  id: string;
  route: string;
  sectionName: string;
  clickHint: string;
  title: string;
  whatItDoes: string;
  howItConnects: string;
  actionLabel: string;
}

export const GUIDED_TOUR_STEPS: GuidedTourStep[] = [
  {
    id: "setup",
    route: "/dashboard/setup",
    sectionName: "1. Setup & Video Guide",
    clickHint: "Start here → Click 'Setup & Video' in the top bar",
    title: "Watch the Antigravity video & connect your API key in 60 seconds",
    whatItDoes:
      "This page gives you a full narrated walkthrough video (with voiceover) and a copy-paste MCP config for Antigravity, Cursor, VS Code, or Claude Code. One click tests the live MCP connection.",
    howItConnects:
      "Once your LLM editor connects via MCP, every agent, swarm, and hive-mind you build on Nexos appears automatically inside your editor — and every call streams back here in real time.",
    actionLabel: "Open Setup & Video",
  },
  {
    id: "studio-design",
    route: "/dashboard/studio",
    sectionName: "2. Build Studio — Step 1: Design",
    clickHint: "Next → Click 'Build Studio' in the top bar",
    title: "Design your own Agent, Swarm, or Hive-Mind",
    whatItDoes:
      "Answer 5 simple questions: your company sector, agent name, how many workers you want, each worker's role & individual task, and the swarm topology (Hierarchical, Mesh, Hybrid, Ring, Star, or Adaptive).",
    howItConnects:
      "Nexos uses your answers to pre-wire specialist roles, Queen governance, and voting rules — then hands your blueprint straight to Step 2 for harness training.",
    actionLabel: "Go to Design Studio",
  },
  {
    id: "studio-train",
    route: "/dashboard/studio/train",
    sectionName: "3. Build Studio — Step 2: Train & Download",
    clickHint: "Then → Click 'Continue to Harness Training' (or jump directly)",
    title: "Train on recommended data packs, repos, or APIs — and download code",
    whatItDoes:
      "Based on your company sector, agent roles, and existing agents, Nexos recommends curated training packs (Backend, Frontend, Security, QA, UI/UX, Finance, Biology, Math, Marketing, Game Dev & more). You can also link GitHub repos, paste custom data, or attach live public APIs.",
    howItConnects:
      "Deploy straight to Cloud MCP with one click, OR download the complete TypeScript/Python agent codebase as a ZIP — either WITH the full Neural Mesh harness or standalone WITHOUT it.",
    actionLabel: "Open Harness Training",
  },
  {
    id: "overview",
    route: "/dashboard",
    sectionName: "4. Overview & Live Control Room",
    clickHint: "Monitor → Click 'Overview' to watch agents run live",
    title: "Follow every agent, live token cost, and savings in one view",
    whatItDoes:
      "See every active agent and swarm running through your API keys, live cost vs. frontier-only savings, real-time MCP activity events, and quick actions to pause, chat, or download code.",
    howItConnects:
      "Everything happening in Antigravity or any external LLM connected to your MCP endpoint updates here automatically every few seconds.",
    actionLabel: "Go to Overview",
  },
  {
    id: "approvals",
    route: "/dashboard/approvals",
    sectionName: "5. Approvals & Real-Time Agent Chat",
    clickHint: "Collaborate → Click 'Approvals & Chat' in the top bar",
    title: "Approve risky actions & talk directly to agents in real time",
    whatItDoes:
      "When an agent wants to deploy code, touch a database, or exceed a budget threshold, it pauses and sends an approval card here. Below/beside it, you can message any agent, swarm, or the Neural Mesh directly.",
    howItConnects:
      "Approvals and messages sync instantly over MCP (`nexos_agent_inbox` & `nexos_request_approval`), so your editor's LLM receives your exact decision or guidance immediately.",
    actionLabel: "Open Approvals & Chat",
  },
  {
    id: "neural-mesh",
    route: "/dashboard/neural-mesh",
    sectionName: "6. Neural Mesh Engine (1,541 Programs)",
    clickHint: "Accelerate → Click 'Neural Mesh' in the top bar",
    title: "Reuse saved solutions, craft prompts, spawn agents & run 1,541 programs",
    whatItDoes:
      "Ask the Neural Mesh to solve a problem from saved past solutions (engrams), craft an optimized LLM prompt, spawn & train a brand-new agent automatically, or explore all 1,541 Rust & Python Neural Mesh + Hebbwise programs wired to live public APIs.",
    howItConnects:
      "Every verified solution is saved as an encrypted engram so future similar tasks resolve in 3.1 microseconds for $0 instead of burning expensive frontier tokens.",
    actionLabel: "Explore Neural Mesh",
  },
  {
    id: "keys",
    route: "/dashboard/keys",
    sectionName: "7. API Keys & 5-Tier Team Permissions",
    clickHint: "Govern → Click 'Keys & Team' in the top bar",
    title: "Create multiple scoped API keys & assign 5-tier user permissions",
    whatItDoes:
      "Mint separate API keys for Antigravity, CI pipelines, or teammates — each with its own monthly spend cap and permission tier (Owner, Admin, Agent Architect, Operator, or Viewer / Auditor).",
    howItConnects:
      "Every MCP request is verified against the key's role, keeping Viewers read-only while letting Architects build agents and Admins approve production deploys. Use the Sun/Moon toggle at the far right of the top bar anytime for Light or Dark mode!",
    actionLabel: "Open Keys & Team",
  },
];

export function GuidedTourOverlay() {
  const { tourOpen, tourStep, setTourStep, closeTour } = useDashboard();
  const pathname = usePathname();
  const router = useRouter();

  const safeIndex = Math.max(0, Math.min(GUIDED_TOUR_STEPS.length - 1, tourStep));
  const step = GUIDED_TOUR_STEPS[safeIndex];

  // Auto-navigate to Step 1 (/dashboard/setup) when the user launches the guided tour
  useEffect(() => {
    if (tourOpen && safeIndex === 0 && pathname !== step.route) {
      router.push(step.route);
    }
  }, [tourOpen, safeIndex, pathname, step.route, router]);

  if (!tourOpen) return null;

  const isLast = safeIndex === GUIDED_TOUR_STEPS.length - 1;
  const isOnStepRoute = pathname === step.route;

  const goToStep = (nextIndex: number) => {
    const bounded = Math.max(0, Math.min(GUIDED_TOUR_STEPS.length - 1, nextIndex));
    setTourStep(bounded);
    const targetRoute = GUIDED_TOUR_STEPS[bounded].route;
    if (pathname !== targetRoute) {
      router.push(targetRoute);
    }
  };

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[460px] z-50 animate-in fade-in slide-in-from-bottom-4 duration-200"
      role="dialog"
      aria-label="Nexos Platform Guided Walkthrough"
    >
      <div
        className="dash-card overflow-hidden"
        style={{
          borderColor: "var(--dash-accent)",
          boxShadow: "0 20px 56px rgba(0, 109, 221, 0.25)",
        }}
      >
        {/* Top progress header */}
        <div
          className="px-5 py-3.5 flex items-center justify-between border-b"
          style={{
            backgroundColor: "var(--dash-accent-bg)",
            borderColor: "var(--dash-border)",
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Compass className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
            <span
              className="font-mono text-[11.5px] font-semibold uppercase tracking-wider truncate"
              style={{ color: "var(--dash-accent)" }}
            >
              Guided Walkthrough · Step {safeIndex + 1} of {GUIDED_TOUR_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={closeTour}
            aria-label="Close guided walkthrough"
            className="p-1 rounded-lg hover:opacity-80 transition-opacity"
            style={{ color: "var(--dash-text-muted)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step progress bar */}
        <div className="h-1 w-full" style={{ backgroundColor: "var(--dash-surface-2)" }}>
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${((safeIndex + 1) / GUIDED_TOUR_STEPS.length) * 100}%`,
              backgroundColor: "#006ddd",
            }}
          />
        </div>

        <div className="p-5 space-y-3.5">
          {/* Click here hint pill */}
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] font-medium"
            style={{
              backgroundColor: "var(--dash-green-bg)",
              color: "var(--dash-green)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{step.clickHint}</span>
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              {step.sectionName}
            </div>
            <h3 className="mt-1 text-[17px] font-semibold leading-snug">{step.title}</h3>
          </div>

          <p className="text-[13.5px] leading-relaxed dash-text-muted">{step.whatItDoes}</p>

          <div
            className="rounded-xl p-3 text-[12.5px] leading-relaxed border"
            style={{
              backgroundColor: "var(--dash-surface-2)",
              borderColor: "var(--dash-border)",
            }}
          >
            <span className="font-mono text-[10.5px] uppercase tracking-wider font-semibold block mb-1" style={{ color: "var(--dash-accent)" }}>
              How it fits together
            </span>
            <span className="dash-text-muted">{step.howItConnects}</span>
          </div>

          {/* Step dots */}
          <div className="flex items-center gap-1.5 pt-1">
            {GUIDED_TOUR_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goToStep(idx)}
                title={s.sectionName}
                aria-label={`Jump to ${s.sectionName}`}
                className="h-2 rounded-full transition-all"
                style={{
                  width: idx === safeIndex ? "24px" : "8px",
                  backgroundColor: idx <= safeIndex ? "#006ddd" : "var(--dash-border-strong)",
                }}
              />
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: "var(--dash-border)" }}>
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => goToStep(safeIndex - 1)}
              className="dash-btn-secondary py-2 px-3 text-[12px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>

            <div className="flex items-center gap-2">
              {!isOnStepRoute && (
                <button
                  type="button"
                  onClick={() => router.push(step.route)}
                  className="dash-btn-secondary py-2 px-3 text-[12px]"
                >
                  {step.actionLabel}
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}

              {isLast ? (
                <button
                  type="button"
                  onClick={closeTour}
                  className="dash-btn-primary py-2 px-3.5 text-[12px]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Finish Tour
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToStep(safeIndex + 1)}
                  className="dash-btn-primary py-2 px-3.5 text-[12px]"
                >
                  Next Step
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
