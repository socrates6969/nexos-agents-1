"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Minus,
  Plus,
  Shield,
  ShieldCheck,
  Terminal,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import {
  PERMISSION_ROLE_LIST,
  PERMISSION_TIERS,
  type PermissionRole,
  type RolePermissionSpec,
  type WorkspaceApiKey,
} from "@/lib/platform-types";

const CLIENT_HINT_PRESETS = ["Antigravity IDE", "Cursor", "GitHub Actions", "Python SDK"];

const PERMISSION_MATRIX_ROWS: {
  key: keyof RolePermissionSpec["permissions"];
  label: string;
  detail: string;
}[] = [
  {
    key: "manageBilling",
    label: "Manage Billing",
    detail: "Switch plans, seats, invoices, and legal/ZDR retention policies",
  },
  {
    key: "manageTeamAndAllKeys",
    label: "Manage Team & All Keys",
    detail: "Invite/remove members, change roles, mint Admin/Owner keys, revoke any key",
  },
  {
    key: "createOwnApiKey",
    label: "Create Own API Key",
    detail: "Mint personal scoped keys for Antigravity, IDE, or CI within tier limits",
  },
  {
    key: "createAndTrainAgents",
    label: "Create & Train Agents",
    detail: "Build swarms & hive-minds, train harnesses, and export agent repositories",
  },
  {
    key: "approveCriticalActions",
    label: "Approve Critical Actions",
    detail: "Resolve high & critical human-in-the-loop gates (deploys, refunds, prod PRs)",
  },
  {
    key: "approveOperationalActions",
    label: "Approve Operational Actions",
    detail: "Approve low & medium day-to-day staging or routine workflow requests",
  },
  {
    key: "chatAndInvokeAgents",
    label: "Chat & Invoke Agents",
    detail: "Send live prompts, dispatch swarm tasks, and invoke Neural Mesh tools",
  },
  {
    key: "writeSharedMemory",
    label: "Write Shared Memory",
    detail: "Store verified engrams and hazard overrides into workspace Neural Mesh",
  },
  {
    key: "viewLiveTelemetryAndCosts",
    label: "View Live Telemetry & Costs",
    detail: "Inspect live traces, spend attribution, approval audit trails, and engrams",
  },
];

function getRoleBadgeStyle(role: PermissionRole): React.CSSProperties {
  switch (role) {
    case "owner":
      return {
        backgroundColor: "var(--dash-green-bg)",
        color: "var(--dash-green)",
        borderColor: "var(--dash-green)",
      };
    case "admin":
      return {
        backgroundColor: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
        borderColor: "var(--dash-accent)",
      };
    case "architect":
      return {
        backgroundColor: "var(--dash-purple-bg)",
        color: "var(--dash-purple)",
        borderColor: "var(--dash-purple)",
      };
    case "operator":
      return {
        backgroundColor: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
        borderColor: "var(--dash-amber)",
      };
    case "viewer":
    default:
      return {
        backgroundColor: "var(--dash-surface-2)",
        color: "var(--dash-text-muted)",
        borderColor: "var(--dash-border-strong)",
      };
  }
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DashboardKeysPage() {
  const { data, actingRole, setActingRole, postAction, showToast } = useDashboard();

  // New API key form state
  const [keyName, setKeyName] = useState("");
  const [keyRole, setKeyRole] = useState<PermissionRole>("architect");
  const [keySpendCap, setKeySpendCap] = useState<number>(1000);
  const [keyClientHint, setKeyClientHint] = useState("Antigravity IDE");
  const [creatingKey, setCreatingKey] = useState(false);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<WorkspaceApiKey | null>(null);

  // Key list visibility & copy states
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  // Team member form & mutation state
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState<PermissionRole>("operator");
  const [addingMember, setAddingMember] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);

  const activeTier = PERMISSION_TIERS[actingRole];
  const canManageTeamAndAllKeys = activeTier.permissions.manageTeamAndAllKeys;
  const canCreateOwnKey = activeTier.permissions.createOwnApiKey;

  const activeKeysCount = useMemo(
    () => data.apiKeys.filter((k) => !k.revoked).length,
    [data.apiKeys]
  );

  const totalKeyCapUsd = useMemo(
    () => data.apiKeys.filter((k) => !k.revoked).reduce((acc, k) => acc + k.monthlySpendCapUsd, 0),
    [data.apiKeys]
  );

  const copyToClipboard = async (text: string, markerId: string, label = "API key") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(markerId);
      showToast(`${label} copied to clipboard.`, "ok");
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === markerId ? null : curr));
      }, 2200);
    } catch {
      showToast("Clipboard access blocked by browser.", "err");
    }
  };

  const toggleRevealKey = (id: string) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingKey(true);
    try {
      const res = await postAction<{ apiKey?: WorkspaceApiKey }>("create_api_key", {
        name: keyName.trim() || "Scoped MCP Key",
        role: keyRole,
        monthlySpendCapUsd: Number(keySpendCap) || 1000,
        clientHint: keyClientHint.trim() || "Antigravity IDE",
      });
      if (res.ok && res.data?.apiKey) {
        setNewlyCreatedKey(res.data.apiKey);
        setKeyName("");
        showToast(`Created scoped API key "${res.data.apiKey.name}".`, "ok");
      }
    } finally {
      setCreatingKey(false);
    }
  };

  const handleRevokeKey = async (key: WorkspaceApiKey) => {
    setRevokingId(key.id);
    try {
      const res = await postAction("revoke_api_key", { id: key.id });
      if (res.ok) {
        if (newlyCreatedKey?.id === key.id) setNewlyCreatedKey(null);
        showToast(`Revoked API key "${key.name}".`, "ok");
      }
    } finally {
      setRevokingId(null);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberEmail.trim()) {
      showToast("Enter a valid team email address.", "err");
      return;
    }
    setAddingMember(true);
    try {
      const res = await postAction("add_member", {
        name: memberName.trim() || memberEmail.split("@")[0],
        email: memberEmail.trim(),
        role: memberRole,
      });
      if (res.ok) {
        showToast(`Added ${memberEmail.trim()} as ${PERMISSION_TIERS[memberRole].label}.`, "ok");
        setMemberName("");
        setMemberEmail("");
      }
    } finally {
      setAddingMember(false);
    }
  };

  const handleUpdateMemberRole = async (id: string, nextRole: PermissionRole, name: string) => {
    setBusyMemberId(id);
    try {
      const res = await postAction("update_member_role", { id, role: nextRole });
      if (res.ok) {
        showToast(`Updated ${name} to ${PERMISSION_TIERS[nextRole].label}.`, "ok");
      }
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleRemoveMember = async (id: string, name: string) => {
    setBusyMemberId(id);
    try {
      const res = await postAction("remove_member", { id });
      if (res.ok) {
        showToast(`Removed ${name} from workspace.`, "ok");
      }
    } finally {
      setBusyMemberId(null);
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
              backgroundColor: "var(--dash-accent-bg)",
              color: "var(--dash-accent)",
              borderColor: "var(--dash-border-strong)",
            }}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Scoped Credentials &amp; 5-Tier RBAC
          </div>
          <h1 className="font-display text-[28px] sm:text-[32px] font-semibold tracking-tight leading-tight">
            API Keys &amp; Team Permissions
          </h1>
          <p className="dash-text-muted text-[14.5px] max-w-3xl leading-relaxed">
            Isolate Antigravity IDE sessions, CI/CD release bots, and team members with separate scoped{" "}
            <span className="font-mono text-[13px]">nx_live_*</span> keys, per-key monthly USD spend caps, and
            server-enforced 5-tier role permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/dashboard/setup" className="dash-btn-secondary">
            <Terminal className="w-4 h-4" /> Connect Key in Setup
          </Link>
          <Link href="/legal#terms-governance" className="dash-btn-secondary">
            <Lock className="w-4 h-4" /> Security &amp; RBAC Policy
          </Link>
        </div>
      </div>

      {/* Compact Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="dash-card p-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Active Scoped Keys
            </div>
            <div className="font-display text-[26px] font-semibold mt-0.5 tabular-nums">
              {activeKeysCount.toLocaleString("en-US")}{" "}
              <span className="font-mono text-[12.5px] font-normal dash-text-subtle">
                / {data.apiKeys.length.toLocaleString("en-US")} total
              </span>
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--dash-accent-bg)", color: "var(--dash-accent)" }}
          >
            <KeyRound className="w-5 h-5" />
          </div>
        </div>

        <div className="dash-card p-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Combined Key Spend Caps
            </div>
            <div className="font-display text-[26px] font-semibold mt-0.5 tabular-nums">
              ${totalKeyCapUsd.toLocaleString("en-US")}
              <span className="font-mono text-[12.5px] font-normal dash-text-subtle">/mo</span>
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--dash-green-bg)", color: "var(--dash-green)" }}
          >
            <Shield className="w-5 h-5" />
          </div>
        </div>

        <div className="dash-card p-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Workspace Team Members
            </div>
            <div className="font-display text-[26px] font-semibold mt-0.5 tabular-nums">
              {data.members.length.toLocaleString("en-US")}{" "}
              <span className="font-mono text-[12.5px] font-normal dash-text-subtle">assigned</span>
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--dash-purple-bg)", color: "var(--dash-purple)" }}
          >
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Interactive Acting Role Previewer Card */}
      <section className="dash-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
              <h2 className="font-display text-[19px] font-semibold">
                Interactive Acting Role Previewer
              </h2>
            </div>
            <p className="dash-text-muted text-[13.5px]">
              Switch your active permission tier to test live server-side RBAC enforcement across API key
              creation, revocations, member management, approvals, and agent deploys.
            </p>
          </div>
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[12px] font-semibold border"
            style={getRoleBadgeStyle(actingRole)}
          >
            Active Role: {activeTier.label}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PERMISSION_ROLE_LIST.map((tier) => {
            const selected = actingRole === tier.id;
            const roleStyle = getRoleBadgeStyle(tier.id);
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setActingRole(tier.id);
                  showToast(`Acting role switched to ${tier.label}.`, "ok");
                }}
                aria-pressed={selected}
                className="px-3.5 py-2 rounded-xl font-mono text-[12.5px] font-medium border transition-all flex items-center gap-2"
                style={
                  selected
                    ? {
                        ...roleStyle,
                        boxShadow: "0 0 0 2px var(--dash-border-strong)",
                      }
                    : {
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }
                }
              >
                {selected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{tier.label}</span>
              </button>
            );
          })}
        </div>

        <div
          className="dash-card-muted p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
          style={{ borderColor: "var(--dash-border)" }}
        >
          <div className="space-y-1">
            <div className="font-mono text-[11.5px] uppercase tracking-wider dash-text-subtle">
              {activeTier.label} Authority Scope
            </div>
            <p className="text-[13.5px]" style={{ color: "var(--dash-text)" }}>
              {activeTier.tagline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 font-mono text-[11.5px]">
            <span
              className="px-2.5 py-1 rounded-lg border"
              style={{
                backgroundColor: canCreateOwnKey ? "var(--dash-green-bg)" : "var(--dash-red-bg)",
                color: canCreateOwnKey ? "var(--dash-green)" : "var(--dash-red)",
                borderColor: "var(--dash-border)",
              }}
            >
              {canCreateOwnKey ? "✓ Mint Own Key" : "✕ Key Mint Blocked"}
            </span>
            <span
              className="px-2.5 py-1 rounded-lg border"
              style={{
                backgroundColor: canManageTeamAndAllKeys ? "var(--dash-green-bg)" : "var(--dash-amber-bg)",
                color: canManageTeamAndAllKeys ? "var(--dash-green)" : "var(--dash-amber)",
                borderColor: "var(--dash-border)",
              }}
            >
              {canManageTeamAndAllKeys ? "✓ Team & Revoke Admin" : "Limited to Personal Scope"}
            </span>
          </div>
        </div>
      </section>

      {/* Section 1: Workspace API Keys (Multiple Scoped Keys) */}
      <section className="dash-card p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
              <h2 className="font-display text-[20px] font-semibold">
                Workspace API Keys (Multiple Scoped Keys)
              </h2>
            </div>
            <p className="dash-text-muted text-[13.5px]">
              Mint separate keys per developer laptop, Antigravity IDE, CI pipeline, or auditor with independent
              role scopes and hard monthly spend ceilings.
            </p>
          </div>
          <span className="font-mono text-[12px] dash-text-subtle">
            Endpoint: POST /api/mcp · Bearer Auth
          </span>
        </div>

        {/* Mint New Key Form */}
        <form onSubmit={handleCreateApiKey} className="dash-card-muted p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-display text-[15.5px] font-semibold">Mint a New Scoped API Key</div>
            {!canCreateOwnKey && (
              <span
                className="inline-flex items-center gap-1.5 font-mono text-[11.5px] px-2.5 py-1 rounded-lg"
                style={{ backgroundColor: "var(--dash-red-bg)", color: "var(--dash-red)" }}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Acting as Viewer: server will reject key minting (403)
              </span>
            )}
            {canCreateOwnKey && !canManageTeamAndAllKeys && (keyRole === "owner" || keyRole === "admin") && (
              <span
                className="inline-flex items-center gap-1.5 font-mono text-[11.5px] px-2.5 py-1 rounded-lg"
                style={{ backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" }}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Only Owners/Admins can mint Owner or Admin keys
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="new-key-name" className="block font-mono text-[12px] dash-text-muted">
                Key Name
              </label>
              <input
                id="new-key-name"
                type="text"
                required
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g., Antigravity Laptop, CI Release Bot"
                className="dash-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-key-role" className="block font-mono text-[12px] dash-text-muted">
                Permission Tier
              </label>
              <select
                id="new-key-role"
                value={keyRole}
                onChange={(e) => setKeyRole(e.target.value as PermissionRole)}
                className="dash-input cursor-pointer"
              >
                {PERMISSION_ROLE_LIST.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-key-cap" className="block font-mono text-[12px] dash-text-muted">
                Monthly Spend Cap (USD)
              </label>
              <input
                id="new-key-cap"
                type="number"
                min={25}
                max={250000}
                step={25}
                required
                value={keySpendCap}
                onChange={(e) => setKeySpendCap(Number(e.target.value))}
                className="dash-input font-mono tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-key-client" className="block font-mono text-[12px] dash-text-muted">
                Client Hint
              </label>
              <input
                id="new-key-client"
                type="text"
                value={keyClientHint}
                onChange={(e) => setKeyClientHint(e.target.value)}
                placeholder="Antigravity IDE"
                className="dash-input"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] dash-text-subtle mr-1">Quick client presets:</span>
              {CLIENT_HINT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setKeyClientHint(preset)}
                  className="px-2.5 py-1 rounded-lg font-mono text-[11px] border transition-colors"
                  style={{
                    backgroundColor:
                      keyClientHint === preset ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                    borderColor:
                      keyClientHint === preset ? "var(--dash-accent)" : "var(--dash-border)",
                    color: keyClientHint === preset ? "var(--dash-accent)" : "var(--dash-text-muted)",
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>

            <button type="submit" disabled={creatingKey} className="dash-btn-primary">
              <Plus className="w-4 h-4" />
              {creatingKey ? "Minting Scoped Key..." : "Create Scoped API Key"}
            </button>
          </div>
        </form>

        {/* Newly Created Key Highlighted Reveal Box */}
        {newlyCreatedKey && (
          <div
            className="rounded-2xl p-4 sm:p-5 border-2 space-y-3"
            style={{
              backgroundColor: "var(--dash-green-bg)",
              borderColor: "var(--dash-green)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: "var(--dash-green)" }} />
                <span className="font-display text-[16px] font-semibold" style={{ color: "var(--dash-text)" }}>
                  Scoped API Key Ready: {newlyCreatedKey.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setNewlyCreatedKey(null)}
                className="font-mono text-[11.5px] underline dash-text-muted"
              >
                Dismiss
              </button>
            </div>

            <div className="dash-code p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <code className="text-[13px] break-all select-all">{newlyCreatedKey.key}</code>
              <button
                type="button"
                onClick={() => copyToClipboard(newlyCreatedKey.key, `new_${newlyCreatedKey.id}`, "Full API key")}
                className="dash-btn-primary shrink-0 !py-1.5 !px-3 !text-[12px]"
              >
                {copiedId === `new_${newlyCreatedKey.id}` ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Full Key
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[12px]">
              <div className="flex flex-wrap items-center gap-2 dash-text-muted">
                <span>Role: {PERMISSION_TIERS[newlyCreatedKey.role].label}</span>
                <span>·</span>
                <span>Cap: ${newlyCreatedKey.monthlySpendCapUsd.toLocaleString("en-US")}/mo</span>
                {newlyCreatedKey.clientHint && (
                  <>
                    <span>·</span>
                    <span>Client: {newlyCreatedKey.clientHint}</span>
                  </>
                )}
              </div>
              <Link
                href="/dashboard/setup"
                className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                style={{ color: "var(--dash-accent)" }}
              >
                Configure in Antigravity / MCP Setup <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Active & Revoked API Keys List */}
        <div className="space-y-3">
          {data.apiKeys.length === 0 ? (
            <div className="dash-card-muted p-6 text-center font-mono text-[13px] dash-text-muted">
              No workspace API keys found yet. Mint your first scoped key above.
            </div>
          ) : (
            data.apiKeys.map((k) => {
              const isRevealed = Boolean(revealedKeys[k.id]);
              const isCopied = copiedId === k.id;
              const isRevoking = revokingId === k.id;
              return (
                <div
                  key={k.id}
                  className="dash-card-muted p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  style={{ opacity: k.revoked ? 0.65 : 1 }}
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-[15.5px] font-semibold truncate">{k.name}</span>
                      <span
                        className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border"
                        style={getRoleBadgeStyle(k.role)}
                      >
                        {PERMISSION_TIERS[k.role]?.label ?? k.role}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                        style={
                          k.revoked
                            ? { backgroundColor: "var(--dash-red-bg)", color: "var(--dash-red)" }
                            : { backgroundColor: "var(--dash-green-bg)", color: "var(--dash-green)" }
                        }
                      >
                        {k.revoked ? "Revoked" : "Active"}
                      </span>
                      {k.clientHint && (
                        <span
                          className="px-2 py-0.5 rounded-md font-mono text-[11px] border"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: "var(--dash-border)",
                            color: "var(--dash-text-muted)",
                          }}
                        >
                          {k.clientHint}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <code
                        className="dash-code px-3 py-1.5 text-[12.5px] break-all max-w-full"
                        style={{ borderRadius: "8px" }}
                      >
                        {isRevealed ? k.key : k.preview}
                      </code>
                      <button
                        type="button"
                        onClick={() => toggleRevealKey(k.id)}
                        className="dash-btn-secondary !py-1.5 !px-2.5 !text-[11.5px]"
                        title={isRevealed ? "Hide full API key" : "Show full API key"}
                      >
                        {isRevealed ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Show
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(k.key, k.id, `Key "${k.name}"`)}
                        className="dash-btn-secondary !py-1.5 !px-2.5 !text-[11.5px]"
                        title="Copy full API key"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11.5px] dash-text-subtle">
                      <span className="tabular-nums">
                        Spend Cap:{" "}
                        <strong style={{ color: "var(--dash-text)" }}>
                          ${k.monthlySpendCapUsd.toLocaleString("en-US")}/mo
                        </strong>
                      </span>
                      <span>Created: {formatDate(k.createdAt)}</span>
                      <span>By: {k.createdBy}</span>
                      {k.lastUsedAt && <span>Last used: {formatDate(k.lastUsedAt)}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={k.revoked || isRevoking}
                      onClick={() => handleRevokeKey(k)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-mono text-[12px] font-medium border transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: k.revoked ? "var(--dash-surface)" : "var(--dash-red-bg)",
                        borderColor: k.revoked ? "var(--dash-border)" : "var(--dash-red)",
                        color: k.revoked ? "var(--dash-text-subtle)" : "var(--dash-red)",
                      }}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      {k.revoked ? "Revoked" : isRevoking ? "Revoking..." : "Revoke"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Section 2: Team Members & Role Assignments */}
      <section className="dash-card p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
              <h2 className="font-display text-[20px] font-semibold">
                Team Members &amp; Role Assignments
              </h2>
            </div>
            <p className="dash-text-muted text-[13.5px]">
              Assign least-privilege roles to engineers, operators, and compliance auditors. Only Owners and
              Admins can invite members, change tiers, or remove seats.
            </p>
          </div>
          {!canManageTeamAndAllKeys && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-[11.5px]"
              style={{ backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" }}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Acting as {activeTier.label}: team edits require Owner/Admin
            </span>
          )}
        </div>

        {/* Invite Member Form */}
        <form onSubmit={handleAddMember} className="dash-card-muted p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 items-end">
            <div className="space-y-1.5">
              <label htmlFor="member-name" className="block font-mono text-[12px] dash-text-muted">
                Full Name
              </label>
              <input
                id="member-name"
                type="text"
                required
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Maya Lin"
                className="dash-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="member-email" className="block font-mono text-[12px] dash-text-muted">
                Work Email
              </label>
              <input
                id="member-email"
                type="email"
                required
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="maya@acme.ai"
                className="dash-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="member-role" className="block font-mono text-[12px] dash-text-muted">
                Permission Tier
              </label>
              <select
                id="member-role"
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value as PermissionRole)}
                className="dash-input cursor-pointer"
              >
                {PERMISSION_ROLE_LIST.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.label}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" disabled={addingMember} className="dash-btn-primary h-[42px] w-full">
              <UserPlus className="w-4 h-4" />
              {addingMember ? "Inviting..." : "Add Member"}
            </button>
          </div>
        </form>

        {/* Team Members Table */}
        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--dash-border)" }}>
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr
                className="border-b font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-[13.5px]" style={{ borderColor: "var(--dash-border)" }}>
              {data.members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center font-mono text-[12.5px] dash-text-muted">
                    No team members assigned yet.
                  </td>
                </tr>
              ) : (
                data.members.map((m) => {
                  const isBusy = busyMemberId === m.id;
                  const isOwnerMember = m.role === "owner";
                  return (
                    <tr
                      key={m.id}
                      className="transition-colors"
                      style={{ borderColor: "var(--dash-border)" }}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-medium">{m.name}</div>
                        <div className="font-mono text-[12px] dash-text-subtle">{m.email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold capitalize"
                          style={
                            m.status === "active"
                              ? { backgroundColor: "var(--dash-green-bg)", color: "var(--dash-green)" }
                              : { backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" }
                          }
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[12px] dash-text-muted">
                        {formatDate(m.addedAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <label htmlFor={`role-${m.id}`} className="sr-only">
                            Change role for {m.name}
                          </label>
                          <select
                            id={`role-${m.id}`}
                            value={m.role}
                            disabled={isBusy}
                            onChange={(e) =>
                              handleUpdateMemberRole(m.id, e.target.value as PermissionRole, m.name)
                            }
                            className="dash-input !py-1.5 !px-2.5 !text-[12.5px] font-mono !w-auto min-w-[165px] cursor-pointer"
                          >
                            {PERMISSION_ROLE_LIST.map((tier) => (
                              <option key={tier.id} value={tier.id}>
                                {tier.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isOwnerMember ? (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-[11px] border"
                            style={getRoleBadgeStyle("owner")}
                          >
                            <Lock className="w-3 h-3" /> Protected Owner
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRemoveMember(m.id, m.name)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] border transition-colors disabled:opacity-50"
                            style={{
                              backgroundColor: "var(--dash-red-bg)",
                              borderColor: "var(--dash-red)",
                              color: "var(--dash-red)",
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {isBusy ? "Updating..." : "Remove"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: 5-Tier Permission Matrix Table */}
      <section className="dash-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
              <h2 className="font-display text-[20px] font-semibold">
                5-Tier Permission Matrix
              </h2>
            </div>
            <p className="dash-text-muted text-[13.5px]">
              Exact capabilities enforced across the Control Plane API and Cloud MCP endpoint. The highlighted
              column reflects your active preview role ({activeTier.label}).
            </p>
          </div>
          <span className="font-mono text-[11.5px] dash-text-subtle">
            9 Capabilities · 5 RBAC Tiers
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--dash-border)" }}>
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr
                className="border-b"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <th className="py-3.5 px-4 font-mono text-[11.5px] uppercase tracking-wider dash-text-subtle w-[34%]">
                  Workspace Capability
                </th>
                {PERMISSION_ROLE_LIST.map((tier) => {
                  const isSelected = actingRole === tier.id;
                  return (
                    <th
                      key={tier.id}
                      className="py-3.5 px-3 text-center align-bottom"
                      style={{
                        backgroundColor: isSelected ? "var(--dash-accent-bg)" : undefined,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setActingRole(tier.id)}
                        className="inline-flex flex-col items-center gap-1 group"
                        title={`Switch preview role to ${tier.label}`}
                      >
                        <span
                          className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border"
                          style={getRoleBadgeStyle(tier.id)}
                        >
                          {tier.label}
                        </span>
                        {isSelected && (
                          <span
                            className="font-mono text-[9.5px] uppercase tracking-wider"
                            style={{ color: "var(--dash-accent)" }}
                          >
                            Active
                          </span>
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--dash-border)" }}>
              {PERMISSION_MATRIX_ROWS.map((row) => (
                <tr key={row.key} style={{ borderColor: "var(--dash-border)" }}>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[13.5px]">{row.label}</div>
                    <div className="text-[12px] dash-text-subtle leading-snug mt-0.5">{row.detail}</div>
                  </td>
                  {PERMISSION_ROLE_LIST.map((tier) => {
                    const allowed = tier.permissions[row.key];
                    const isSelected = actingRole === tier.id;
                    return (
                      <td
                        key={`${row.key}-${tier.id}`}
                        className="py-3 px-3 text-center"
                        style={{
                          backgroundColor: isSelected ? "var(--dash-accent-bg)" : undefined,
                        }}
                      >
                        {allowed ? (
                          <span
                            className="inline-flex items-center justify-center w-7 h-7 rounded-lg"
                            style={{
                              backgroundColor: "var(--dash-green-bg)",
                              color: "var(--dash-green)",
                            }}
                            aria-label={`${tier.label}: Allowed`}
                          >
                            <Check className="w-4 h-4" />
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center justify-center w-7 h-7 rounded-lg dash-text-subtle"
                            aria-label={`${tier.label}: Restricted`}
                          >
                            <Minus className="w-4 h-4" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
