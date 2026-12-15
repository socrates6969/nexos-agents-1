import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  Lock,
  Mail,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Legal, Privacy, Terms & Neural Mesh Data Storage Policy | Nexos",
  description:
    "Plain-English legal transparency on how Nexos Neural Mesh stores distilled past-solution engrams, tenant isolation, Zero Data Retention (ZDR), BYOK LLM routing, RBAC governance, and your data rights.",
};

const JUMP_LINKS = [
  { href: "#summary", label: "30-Second Summary" },
  { href: "#engram-storage", label: "Neural Mesh Engram Storage" },
  { href: "#data-rights", label: "Opt-Out, ZDR & Data Rights" },
  { href: "#subprocessors", label: "BYOK & Subprocessors" },
  { href: "#terms-governance", label: "Terms, RBAC & Ownership" },
  { href: "#dpa-contact", label: "DPA & Legal Contact" },
];

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-[#030710] text-[#cce9ff] pt-[148px] pb-24">
      <div className="max-w-4xl mx-auto px-6 space-y-12">
        {/* Hero Header */}
        <header className="space-y-5 border-b border-white/10 pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#006ddd]/20 border border-[#7fc8ff]/30 font-mono text-[12px] text-[#7fc8ff]">
            <Scale className="w-3.5 h-3.5" /> Legal Transparency · Effective December 15, 2026
          </div>
          <h1 className="font-display text-[34px] sm:text-[44px] font-extralight text-white leading-tight tracking-tight">
            Terms of Service, Privacy &amp;{" "}
            <span className="text-[#7fc8ff]">Neural Mesh Solution Storage Policy</span>
          </h1>
          <p className="text-[16px] text-[#cce9ff]/80 leading-relaxed max-w-3xl">
            Nexos is built on radical transparency. This page explains in plain English and binding legal terms
            exactly how Nexos Agents, Cloud MCP, and the Neural Mesh store distilled past solutions (&ldquo;engrams&rdquo;)
            to cut your LLM bills up to 95.6%, how your workspace stays strictly isolated, and how you can opt out,
            export, or delete every byte of your data at any time.
          </p>

          {/* Jump Links Navigation */}
          <nav aria-label="Legal sections" className="flex flex-wrap gap-2 pt-2">
            {JUMP_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 rounded-lg bg-[#0a101f] border border-white/10 hover:border-[#7fc8ff]/50 font-mono text-[12px] text-[#cce9ff]/85 hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        {/* 1. Executive Plain-English Summary (4 Cards) */}
        <section id="summary" className="scroll-mt-32 space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#7fc8ff]" />
            <h2 className="font-display text-[24px] font-semibold text-white">
              1. Executive Plain-English Summary (30-Second Overview)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-5 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-[#6ce9a6]">
                <Cpu className="w-4 h-4" /> Past-Solution Memory (Engrams)
              </div>
              <h3 className="font-display text-[17px] font-semibold text-white">
                We store distilled solutions so agents never pay twice
              </h3>
              <p className="text-[14px] text-[#cce9ff]/80 leading-relaxed">
                When your agents solve a task, Neural Mesh can store a compact, verified solution (&ldquo;engram&rdquo;)
                so future identical or similar requests resolve in ~3.1 µs — saving tokens, cutting API costs up to
                95.6%, and increasing reliability.
              </p>
            </div>

            <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-5 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-[#7fc8ff]">
                <Lock className="w-4 h-4" /> Strict Tenant Isolation
              </div>
              <h3 className="font-display text-[17px] font-semibold text-white">
                Zero cross-customer leakage by default
              </h3>
              <p className="text-[14px] text-[#cce9ff]/80 leading-relaxed">
                Every engram, routing spline, and custom training corpus is cryptographically scoped to your
                workspace (<code className="font-mono text-[#7fc8ff]">workspaceId</code>). Community pattern sharing is strictly <strong className="text-white">OFF</strong>{" "}
                by default and requires explicit Owner opt-in.
              </p>
            </div>

            <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-5 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-[#d5c3f7]">
                <KeyRound className="w-4 h-4" /> You Own Your Code &amp; Secrets
              </div>
              <h3 className="font-display text-[17px] font-semibold text-white">
                100% IP ownership &amp; PII/BYOK protection
              </h3>
              <p className="text-[14px] text-[#cce9ff]/80 leading-relaxed">
                You own 100% of every agent, swarm, prompt, and exported codebase (with or without the Nexos
                Harness). PII is scrubbed before consolidation, and raw BYOK provider keys are never stored in
                engrams.
              </p>
            </div>

            <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-5 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-[#fec84b]">
                <EyeOff className="w-4 h-4" /> Instant Opt-Out, ZDR &amp; Erasure
              </div>
              <h3 className="font-display text-[17px] font-semibold text-white">
                Turn off storage, export, or purge anytime
              </h3>
              <p className="text-[14px] text-[#cce9ff]/80 leading-relaxed">
                Workspace Owners can disable Reflex Engram storage per workspace, purge engrams immediately, export
                all workspace records (JSON/ZIP), or request complete deletion within 30 days under GDPR &amp;
                CCPA/CPRA.
              </p>
            </div>
          </div>
        </section>

        {/* 2. How Nexos Stores Data & Neural Mesh Past-Solution Memory (Engrams) */}
        <section id="engram-storage" className="scroll-mt-32 space-y-5">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#7fc8ff]" />
            <h2 className="font-display text-[24px] font-semibold text-white">
              2. How Nexos Stores Data &amp; Neural Mesh Past-Solution Memory (Engrams)
            </h2>
          </div>

          <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-6 sm:p-7 space-y-6">
            <div className="space-y-3">
              <h3 className="font-display text-[18px] font-semibold text-white">
                2.1 Explicit Disclosure of Past-Solution Storage
              </h3>
              <p className="text-[14.5px] text-[#cce9ff]/85 leading-relaxed">
                When Reflex Engram Caching is enabled for your workspace, the <strong className="text-white">Nexos Neural Mesh stores distilled, verified solutions (&ldquo;engrams&rdquo;) to problems and tasks previously encountered by your agents</strong>,
                together with lightweight numerical routing weight vectors (Hebbwise &amp; Kolmogorov-Arnold Network
                [KAN] splines) and failure-avoidance obstacle signatures (ObstaclePredictor hazard rules).
              </p>
            </div>

            <div className="rounded-xl bg-[#050914] border border-[#7fc8ff]/25 p-5 space-y-2.5">
              <div className="font-mono text-[12px] uppercase tracking-wider text-[#6ce9a6] font-semibold">
                Why We Store Past Solutions (Engrams)
              </div>
              <p className="text-[14.5px] text-[#e5f4ff] leading-relaxed">
                When your agents encounter the <strong className="text-white">same or a semantically similar problem or prompt in the future</strong>,
                the Neural Mesh recalls the verified solution directly from your workspace&apos;s Reflex Cache in
                approximately <strong className="text-[#7fc8ff] font-mono">3.1 µs</strong> — eliminating redundant
                frontier LLM round-trips. This architecture{" "}
                <strong className="text-white">
                  dramatically saves LLM tokens, cuts third-party API bills by up to 95.6%, and makes your agents
                  significantly faster, more deterministic, and more accurate
                </strong>{" "}
                on recurring engineering, finance, support, and research tasks.
              </p>
            </div>

            {/* Stored vs NOT Stored Comparison */}
            <div className="space-y-3">
              <h3 className="font-display text-[18px] font-semibold text-white">
                2.2 What Is Stored vs. What Is NEVER Stored in Engrams
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#050914] border border-[#6ce9a6]/25 p-5 space-y-3">
                  <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-[#6ce9a6] font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> Stored (Scoped to Your Workspace)
                  </div>
                  <ul className="space-y-2.5 text-[13.5px] text-[#cce9ff]/85 leading-relaxed">
                    <li>
                      <strong className="text-white">Verified Solution Engrams:</strong> Distilled, redacted solution
                      patterns, invariant checks, and tool-slicing templates from completed agent runs.
                    </li>
                    <li>
                      <strong className="text-white">Hebbwise &amp; KAN Routing Weights:</strong> Numeric complexity
                      splines that map prompt difficulty to Easy, Medium, or Flagship models.
                    </li>
                    <li>
                      <strong className="text-white">Obstacle Signatures:</strong> Hazard-avoidance rules (e.g., lock
                      ordering, schema guards, rate-limit backoff) that prevent repeated failures.
                    </li>
                    <li>
                      <strong className="text-white">Operational Telemetry &amp; Audit Receipts:</strong> Timestamps,
                      model routed, token counts, cost/savings ledger, and SHA-256 human approval logs.
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl bg-[#050914] border border-[#fda29b]/25 p-5 space-y-3">
                  <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-[#fda29b] font-semibold">
                    <XCircle className="w-4 h-4" /> NEVER Placed Into Engrams
                  </div>
                  <ul className="space-y-2.5 text-[13.5px] text-[#cce9ff]/85 leading-relaxed">
                    <li>
                      <strong className="text-white">Raw BYOK Third-Party API Keys:</strong> Your Anthropic, Google,
                      OpenAI, or internal service credentials stay in your local environment or KMS-encrypted vault
                      and are never written into engrams, traces, or prompts.
                    </li>
                    <li>
                      <strong className="text-white">PII &amp; Sensitive Secrets:</strong> When Inline PII Redaction
                      is active (enabled by default), SSNs, payment card PANs, passwords, bearer tokens, and private
                      keys are scrubbed prior to engram consolidation.
                    </li>
                    <li>
                      <strong className="text-white">Foundation Model Training Corpora:</strong> Nexos never uses
                      your private workspace prompts, source code, or engrams to train shared public foundation
                      models.
                    </li>
                    <li>
                      <strong className="text-white">Zero-Retention Payloads:</strong> When Reflex Cache is disabled
                      or Enterprise ZDR is active, task payloads are processed strictly in volatile memory and never
                      persisted.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-[18px] font-semibold text-white">
                2.3 Strict Tenant Isolation &amp; Zero Cross-Customer Leakage by Default
              </h3>
              <p className="text-[14.5px] text-[#cce9ff]/85 leading-relaxed">
                Every engram, Hebbwise routing table, shared memory entry, and custom training dataset in Nexos is
                hard-partitioned by your tenant identifier (<code className="font-mono text-[#7fc8ff]">workspaceId</code>)
                and governed by Attribute-Based Access Control (ABAC). No other customer, organization, or external
                agent can query, retrieve, or infer solutions from your private Neural Mesh.
              </p>
              <p className="text-[14.5px] text-[#cce9ff]/85 leading-relaxed">
                Any optional community pattern sharing program is <strong className="text-white">strictly OFF by default</strong>{" "}
                and can only be activated through an explicit, auditable Workspace Owner opt-in after automated
                anonymization and secret scrubbing.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Your Data Rights: Opt-Out, ZDR, Export & Deletion */}
        <section id="data-rights" className="scroll-mt-32 space-y-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#6ce9a6]" />
            <h2 className="font-display text-[24px] font-semibold text-white">
              3. Your Data Rights: Opt-Out, Zero Data Retention (ZDR), Export &amp; Deletion
            </h2>
          </div>

          <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-6 sm:p-7 space-y-5">
            <p className="text-[14.5px] text-[#cce9ff]/85 leading-relaxed">
              You retain complete sovereign control over how Nexos handles your workspace data. Consistent with{" "}
              <strong className="text-white">GDPR Articles 15–20</strong> (access, rectification, erasure,
              restriction, and data portability) and <strong className="text-white">CCPA / CPRA</strong> (right to
              know, delete, correct, and non-discrimination — Nexos never sells or shares personal information for
              cross-context behavioral advertising), you may exercise the following controls at any time:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-[12px] text-[#7fc8ff] font-semibold">
                  <EyeOff className="w-4 h-4" /> Instant Opt-Out &amp; ZDR Mode
                </div>
                <p className="text-[13.5px] text-[#cce9ff]/80 leading-relaxed">
                  Workspace Owners can toggle <strong className="text-white">Reflex Engram Cache OFF</strong> in{" "}
                  <Link href="/dashboard/billing" className="text-[#7fc8ff] hover:underline">
                    Dashboard → Billing &amp; Guardrails
                  </Link>{" "}
                  at any time to stop storing new engrams immediately. Enterprise workspaces may also enable
                  contractual Zero Data Retention (ZDR).
                </p>
              </div>

              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-[12px] text-[#6ce9a6] font-semibold">
                  <Trash2 className="w-4 h-4" /> On-Demand Engram Purge
                </div>
                <p className="text-[13.5px] text-[#cce9ff]/80 leading-relaxed">
                  Delete individual engrams, reset routing splines, or wipe your workspace&apos;s entire shared memory
                  and custom training datasets immediately via the Control Plane or API.
                </p>
              </div>

              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-[12px] text-[#d5c3f7] font-semibold">
                  <Download className="w-4 h-4" /> Machine-Readable Export (JSON / ZIP)
                </div>
                <p className="text-[13.5px] text-[#cce9ff]/80 leading-relaxed">
                  Export all agents, swarm specifications, engrams, routing policies, and audit trails in open JSON or
                  ZIP archives so you are never locked into Nexos.
                </p>
              </div>

              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-[12px] text-[#fec84b] font-semibold">
                  <FileText className="w-4 h-4" /> Complete 30-Day Deletion Guarantee
                </div>
                <p className="text-[13.5px] text-[#cce9ff]/80 leading-relaxed">
                  Request full workspace termination by emailing{" "}
                  <a href="mailto:legal@nexos.ai" className="text-[#7fc8ff] hover:underline">
                    legal@nexos.ai
                  </a>
                  . Active records are purged promptly and all encrypted disaster-recovery backups are permanently
                  erased within <strong className="text-white">30 calendar days</strong>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. BYOK & Third-Party LLM Subprocessors */}
        <section id="subprocessors" className="scroll-mt-32 space-y-5">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-[#7fc8ff]" />
            <h2 className="font-display text-[24px] font-semibold text-white">
              4. BYOK (Bring Your Own Key) &amp; Third-Party LLM Subprocessors
            </h2>
          </div>

          <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-6 sm:p-7 space-y-5">
            <p className="text-[14.5px] text-[#cce9ff]/85 leading-relaxed">
              Nexos operates as an intelligent orchestration, routing, and Cloud MCP control plane (
              <code className="font-mono text-[#7fc8ff]">POST /api/mcp</code>). Depending on how you configure your
              agents and IDE integrations, requests may interact with the following external ecosystems:
            </p>

            <div className="space-y-4">
              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1.5">
                <h3 className="font-display text-[16px] font-semibold text-white">
                  4.1 Connected MCP Clients &amp; Developer Environments
                </h3>
                <p className="text-[13.5px] text-[#cce9ff]/80 leading-relaxed">
                  When connecting <strong className="text-white">Google Antigravity</strong>, Cursor, VS Code, Claude
                  Code, Codex CLI, or custom Python/TypeScript SDKs using scoped Nexos API keys, only tool payloads
                  dispatched through Nexos MCP are processed by our servers. Local files remain on your machine unless
                  explicitly passed into a tool call or training upload.
                </p>
              </div>

              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1.5">
                <h3 className="font-display text-[16px] font-semibold text-white">
                  4.2 Frontier LLM Providers (BYOK &amp; Routed Inference)
                </h3>
                <p className="text-[13.5px] text-[#cce9ff]/80 leading-relaxed">
                  When Dynamic Routing escalates a non-cached turn to{" "}
                  <strong className="text-white">Anthropic (Claude 5.5 Sonnet / Opus)</strong>,{" "}
                  <strong className="text-white">Google (Gemini 4 Hydrogen / Neon / Carbon)</strong>, or{" "}
                  <strong className="text-white">OpenAI (GPT-6.3 Astra / GPT-6.2 Astra / GPT-5.4 / GPT-5.3 Codex)</strong>{" "}
                  under Bring Your Own Key (BYOK), inference executes under your own commercial agreement and data
                  retention terms with that provider. Nexos transmits only the minimum context-sliced prompt required
                  after applying Inline PII Redaction (when enabled).
                </p>
              </div>

              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1.5">
                <h3 className="font-display text-[16px] font-semibold text-white">
                  4.3 Open Public Knowledge &amp; Tool APIs
                </h3>
                <p className="text-[13.5px] text-[#cce9ff]/80 leading-relaxed">
                  Agents configured with public-API training packs or live lookup tools may issue read-only queries to
                  open public endpoints including{" "}
                  <strong className="text-white">
                    GitHub, OpenAlex, UniProt, Frankfurter, Hugging Face, OSV Security, MDN Web Docs, and Wikipedia
                  </strong>
                  . Customers are responsible for ensuring agents do not include confidential proprietary strings inside
                  outbound public search queries. Nexos never forwards workspace API keys or private engrams to public
                  APIs.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Terms of Service, Acceptable Use & Human-in-the-Loop Governance */}
        <section id="terms-governance" className="scroll-mt-32 space-y-5">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#7fc8ff]" />
            <h2 className="font-display text-[24px] font-semibold text-white">
              5. Terms of Service, Acceptable Use &amp; Human-in-the-Loop Governance
            </h2>
          </div>

          <div className="rounded-2xl bg-[#0a101f] border border-white/10 p-6 sm:p-7 space-y-5 text-[14.5px] text-[#cce9ff]/85 leading-relaxed">
            <div className="space-y-2">
              <h3 className="font-display text-[17px] font-semibold text-white">
                5.1 Customer Ownership of Created &amp; Downloaded Agent Source Code
              </h3>
              <p>
                As between you and Nexos, <strong className="text-white">you retain 100% ownership and all intellectual property rights</strong>{" "}
                in every agent definition, swarm topology, prompt template, custom training dataset, and generated
                output you create on the platform — including all downloaded agent source code repositories exported{" "}
                <strong className="text-white">with or without the Nexos Harness</strong>. Nexos grants you a
                perpetual, royalty-free license to run exported harness glue code alongside your agents.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-[17px] font-semibold text-white">
                5.2 5-Tier RBAC Access Controls &amp; Human-in-the-Loop Approval Gates
              </h3>
              <p>
                Nexos provides five granular workspace roles (<strong className="text-white">Owner, Admin, Agent Architect, Operator, and Viewer / Auditor</strong>),
                scoped API keys with hard monthly USD spend limits, and Human-in-the-Loop (HITL) approval gates for
                high-risk or production actions (code merges, deployments, database mutations, financial refunds, and
                spend overrides). Because autonomous agents operate on external systems at your direction, you are
                responsible for assigning appropriate RBAC roles, configuring spend caps, and reviewing gated actions
                before approving execution.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-[17px] font-semibold text-white">
                5.3 Acceptable Use Policy
              </h3>
              <p>
                You agree not to use Nexos, its swarms, or Cloud MCP to: (a) conduct unauthorized intrusion, exploit
                development, credential stuffing, or distributed denial-of-service attacks; (b) violate applicable
                export controls, sanctions, privacy laws, or third-party intellectual property rights; (c) attempt to
                bypass tenant isolation, rate limits, or safety guardrails; or (d) automate deceptive spam or unlawful
                surveillance. We may suspend offending API keys upon verified security abuse.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-[17px] font-semibold text-white">
                5.4 Security Posture &amp; Cryptographic Safeguards
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 font-mono text-[12.5px]">
                {[
                  "TLS 1.3 enforced for all API, Dashboard & Cloud MCP traffic",
                  "AES-256-GCM encryption at rest with managed KMS key rotation",
                  "SHA-256 tamper-evident signed audit & approval provenance logs",
                  "Firecracker microVM isolation for sandboxed agent code execution",
                  "Per-key scoped RBAC roles & hard monthly USD spend ceilings",
                  "SOC 2 Type II, GDPR & HIPAA-ready Enterprise architecture",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-lg bg-[#050914] border border-white/10 px-3.5 py-2.5 flex items-start gap-2 text-[#e5f4ff]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#6ce9a6] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-[17px] font-semibold text-white">
                5.5 Subscriptions, Cancellation &amp; Limitation of Liability
              </h3>
              <p>
                Paid plans (Builder, Growth Team, Scale, Enterprise) renew monthly or annually according to your
                selected cycle and may be upgraded, downgraded, or cancelled anytime from{" "}
                <Link href="/dashboard/billing" className="text-[#7fc8ff] hover:underline">
                  Dashboard → Billing
                </Link>
                . To the maximum extent permitted by law, Nexos provides the platform on a commercially reasonable
                basis (with formal 99.99% uptime SLAs on Enterprise agreements), and neither party is liable for
                indirect, incidental, or consequential damages; aggregate liability for standard plans is capped at
                fees paid in the preceding 12 months.
              </p>
            </div>
          </div>
        </section>

        {/* 6. DPA & Legal Contact */}
        <section id="dpa-contact" className="scroll-mt-32 space-y-5">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-[#7fc8ff]" />
            <h2 className="font-display text-[24px] font-semibold text-white">
              6. Data Processing Addendum (DPA) &amp; Legal Contact
            </h2>
          </div>

          <div className="rounded-2xl bg-[#0a101f] border border-[#7fc8ff]/30 p-6 sm:p-7 space-y-5">
            <p className="text-[14.5px] text-[#cce9ff]/85 leading-relaxed">
              Enterprise, Scale, and regulated organizations may request a countersigned{" "}
              <strong className="text-white">Data Processing Addendum (DPA)</strong> incorporating EU Standard
              Contractual Clauses (SCCs), a <strong className="text-white">Zero Data Retention (ZDR)</strong>{" "}
              addendum, a <strong className="text-white">HIPAA Business Associate Agreement (BAA)</strong>, or our
              latest third-party security &amp; penetration-test attestation package.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-[13px]">
              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#cce9ff]/55">Legal &amp; DPA Requests</div>
                <a href="mailto:legal@nexos.ai" className="text-[#7fc8ff] font-semibold hover:underline break-all">
                  legal@nexos.ai
                </a>
              </div>
              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#cce9ff]/55">Privacy &amp; Erasure</div>
                <a href="mailto:privacy@nexos.ai" className="text-[#6ce9a6] font-semibold hover:underline break-all">
                  privacy@nexos.ai
                </a>
              </div>
              <div className="rounded-xl bg-[#050914] border border-white/10 p-4 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#cce9ff]/55">Security Disclosures</div>
                <a href="mailto:security@nexos.ai" className="text-[#d5c3f7] font-semibold hover:underline break-all">
                  security@nexos.ai
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
              <Link href="/dashboard" className="btn-primary-dark !py-2.5 !px-4 !text-[13px]">
                Open Control Plane <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/keys" className="btn-secondary-dark !py-2.5 !px-4 !text-[13px]">
                <KeyRound className="w-4 h-4" /> Manage Keys &amp; RBAC
              </Link>
              <Link href="/docs" className="btn-secondary-dark !py-2.5 !px-4 !text-[13px]">
                <BookOpen className="w-4 h-4" /> Read Documentation
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
