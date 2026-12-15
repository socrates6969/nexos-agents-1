"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Lock,
  Minus,
  PlugZap,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Trash2,
  UserPlus,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import { LlmProvidersPanel } from "@/components/dashboard/LlmProvidersPanel";
import {
  BUILT_IN_CAPABILITIES,
  MCP_ENFORCEABLE_TOOLS,
  TIER_BADGE_COLORS,
  type BuiltInPermissionKey,
  type CustomCapabilityCategory,
  type CustomCapabilitySpec,
  type PermissionRole,
  type RolePermissionSpec,
  type TierBadgeColor,
  type WorkspaceApiKey,
  type WorkspaceMember,
} from "@/lib/platform-types";

type ActiveTab = "tiers" | "members" | "capabilities" | "keys" | "llm_providers";
type OverrideTriState = "inherit" | "allow" | "deny";

const CLIENT_HINT_PRESETS = ["Antigravity IDE", "Cursor", "GitHub Actions", "Python SDK"];
const DEPARTMENT_PRESETS = ["Engineering", "AI Research", "Security", "Finance", "Operations", "Product"];

const BUILT_IN_TIER_IDS = new Set(["owner", "admin", "architect", "operator", "viewer"]);

const CAPABILITY_CATEGORY_OPTIONS: { id: CustomCapabilityCategory; label: string }[] = [
  { id: "governance", label: "Governance" },
  { id: "agents", label: "Agents & Swarms" },
  { id: "neural_mesh", label: "Neural Mesh" },
  { id: "mcp_tools", label: "MCP Tools" },
  { id: "data_security", label: "Data & Security" },
  { id: "custom", label: "Custom" },
];

const RISK_LEVEL_OPTIONS: { id: CustomCapabilitySpec["riskLevel"]; label: string }[] = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
  { id: "critical", label: "Critical" },
];

function isBuiltInTier(tier: RolePermissionSpec): boolean {
  return Boolean(tier.isBuiltIn || BUILT_IN_TIER_IDS.has(tier.id));
}

function getTierBadgeStyle(badgeColor: string, isLight: boolean): React.CSSProperties {
  switch (badgeColor) {
    case "emerald":
      return {
        backgroundColor: "var(--dash-green-bg)",
        color: "var(--dash-green)",
        borderColor: "var(--dash-green)",
      };
    case "cyan":
      return isLight
        ? {
            backgroundColor: "#ecfeff",
            color: "#0e7490",
            borderColor: "#0891b2",
          }
        : {
            backgroundColor: "rgba(6, 182, 212, 0.18)",
            color: "#67e8f9",
            borderColor: "#22d3ee",
          };
    case "blue":
      return {
        backgroundColor: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
        borderColor: "var(--dash-accent)",
      };
    case "violet":
      return {
        backgroundColor: "var(--dash-purple-bg)",
        color: "var(--dash-purple)",
        borderColor: "var(--dash-purple)",
      };
    case "amber":
      return {
        backgroundColor: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
        borderColor: "var(--dash-amber)",
      };
    case "rose":
      return {
        backgroundColor: "var(--dash-red-bg)",
        color: "var(--dash-red)",
        borderColor: "var(--dash-red)",
      };
    case "slate":
    default:
      return {
        backgroundColor: "var(--dash-surface-2)",
        color: "var(--dash-text-muted)",
        borderColor: "var(--dash-border-strong)",
      };
  }
}

function getSwatchDotColor(badgeColor: TierBadgeColor, isLight: boolean): string {
  switch (badgeColor) {
    case "emerald":
      return "var(--dash-green)";
    case "cyan":
      return isLight ? "#0891b2" : "#22d3ee";
    case "blue":
      return "var(--dash-accent)";
    case "violet":
      return "var(--dash-purple)";
    case "amber":
      return "var(--dash-amber)";
    case "rose":
      return "var(--dash-red)";
    case "slate":
    default:
      return "var(--dash-text-muted)";
  }
}

function getRiskBadgeStyle(risk: CustomCapabilitySpec["riskLevel"]): React.CSSProperties {
  switch (risk) {
    case "low":
      return {
        backgroundColor: "var(--dash-green-bg)",
        color: "var(--dash-green)",
        borderColor: "var(--dash-border)",
      };
    case "medium":
      return {
        backgroundColor: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
        borderColor: "var(--dash-border)",
      };
    case "high":
      return {
        backgroundColor: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
        borderColor: "var(--dash-border)",
      };
    case "critical":
      return {
        backgroundColor: "var(--dash-red-bg)",
        color: "var(--dash-red)",
        borderColor: "var(--dash-border)",
      };
  }
}

function getStatusBadgeStyle(status: WorkspaceMember["status"]): React.CSSProperties {
  if (status === "active") {
    return { backgroundColor: "var(--dash-green-bg)", color: "var(--dash-green)" };
  }
  if (status === "suspended") {
    return { backgroundColor: "var(--dash-red-bg)", color: "var(--dash-red)" };
  }
  return { backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" };
}

function getCategoryLabel(category: CustomCapabilityCategory): string {
  return CAPABILITY_CATEGORY_OPTIONS.find((c) => c.id === category)?.label ?? category;
}

function makeCapabilitySlug(raw: string): string {
  const clean = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36);
  if (!clean) return "";
  return clean.startsWith("cap_") ? clean : `cap_${clean}`;
}

function defaultCorePermissions(): Record<BuiltInPermissionKey, boolean> {
  return {
    manageBilling: false,
    manageTeamAndAllKeys: false,
    createOwnApiKey: true,
    createAndTrainAgents: false,
    approveCriticalActions: false,
    approveOperationalActions: true,
    chatAndInvokeAgents: true,
    writeSharedMemory: false,
    viewLiveTelemetryAndCosts: true,
  };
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

function getMemberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DashboardKeysPage() {
  const {
    data,
    actingRole,
    setActingRole,
    activeRoleSpec,
    resolveRoleSpec,
    postAction,
    showToast,
    isLight,
  } = useDashboard();

  // Active workspace tab
  const [activeTab, setActiveTab] = useState<ActiveTab>("tiers");

  // ---------------------------------------------------------------------------
  // TAB 1 STATE: Permission Tiers & Matrix
  // ---------------------------------------------------------------------------
  const [showCreateTier, setShowCreateTier] = useState(false);
  const [newTierPreset, setNewTierPreset] = useState<string>("operator");
  const [newTierLabel, setNewTierLabel] = useState("");
  const [newTierTagline, setNewTierTagline] = useState("");
  const [newTierColor, setNewTierColor] = useState<TierBadgeColor>("amber");
  const [newTierSpendCap, setNewTierSpendCap] = useState<number>(1500);
  const [newTierPerms, setNewTierPerms] = useState<Record<BuiltInPermissionKey, boolean>>(
    defaultCorePermissions
  );
  const [newTierCustomCaps, setNewTierCustomCaps] = useState<Record<string, boolean>>({});
  const [creatingTier, setCreatingTier] = useState(false);

  // Inline Edit Tier panel state
  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  const [editTierLabel, setEditTierLabel] = useState("");
  const [editTierTagline, setEditTierTagline] = useState("");
  const [editTierColor, setEditTierColor] = useState<TierBadgeColor>("blue");
  const [editTierSpendCap, setEditTierSpendCap] = useState<number>(1000);
  const [editTierPerms, setEditTierPerms] = useState<Record<BuiltInPermissionKey, boolean>>(
    defaultCorePermissions
  );
  const [editTierCustomCaps, setEditTierCustomCaps] = useState<Record<string, boolean>>({});
  const [savingTier, setSavingTier] = useState(false);

  // Safe Delete Tier inline confirmation state
  const [deletingTierId, setDeletingTierId] = useState<string | null>(null);
  const [deleteFallbackRole, setDeleteFallbackRole] = useState<string>("operator");
  const [busyDeleteTierId, setBusyDeleteTierId] = useState<string | null>(null);

  // Matrix cell busy tracking
  const [busyMatrixCell, setBusyMatrixCell] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // TAB 2 STATE: Custom Team Members & Per-Member Overrides
  // ---------------------------------------------------------------------------
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberTitle, setMemberTitle] = useState("");
  const [memberDepartment, setMemberDepartment] = useState("Engineering");
  const [memberRole, setMemberRole] = useState<PermissionRole>("operator");
  const [memberStatus, setMemberStatus] = useState<"active" | "invited">("active");
  const [memberNotes, setMemberNotes] = useState("");
  const [memberOverridesOpen, setMemberOverridesOpen] = useState(false);
  const [memberOverrides, setMemberOverrides] = useState<Record<string, boolean>>({});
  const [addingMember, setAddingMember] = useState(false);

  // Search & filter roster
  const [memberSearch, setMemberSearch] = useState("");
  const [memberTierFilter, setMemberTierFilter] = useState<string>("all");
  const [memberDeptFilter, setMemberDeptFilter] = useState<string>("all");
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);

  // Inline Member Editor state
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editMemberName, setEditMemberName] = useState("");
  const [editMemberEmail, setEditMemberEmail] = useState("");
  const [editMemberTitle, setEditMemberTitle] = useState("");
  const [editMemberDepartment, setEditMemberDepartment] = useState("");
  const [editMemberRole, setEditMemberRole] = useState<PermissionRole>("operator");
  const [editMemberStatus, setEditMemberStatus] = useState<WorkspaceMember["status"]>("active");
  const [editMemberNotes, setEditMemberNotes] = useState("");
  const [editMemberOverrides, setEditMemberOverrides] = useState<Record<string, boolean>>({});
  const [savingMember, setSavingMember] = useState(false);

  // ---------------------------------------------------------------------------
  // TAB 3 STATE: Custom Capabilities
  // ---------------------------------------------------------------------------
  const [capLabel, setCapLabel] = useState("");
  const [capKey, setCapKey] = useState("");
  const [capKeyManual, setCapKeyManual] = useState(false);
  const [capDescription, setCapDescription] = useState("");
  const [capCategory, setCapCategory] = useState<CustomCapabilityCategory>("governance");
  const [capRiskLevel, setCapRiskLevel] = useState<CustomCapabilitySpec["riskLevel"]>("medium");
  const [capMcpTools, setCapMcpTools] = useState<string[]>([]);
  const [capEnabledTiers, setCapEnabledTiers] = useState<Record<string, boolean>>({
    owner: true,
    admin: true,
  });
  const [creatingCap, setCreatingCap] = useState(false);

  // Edit / Delete / Toggle Capability state
  const [editingCapId, setEditingCapId] = useState<string | null>(null);
  const [editCapLabel, setEditCapLabel] = useState("");
  const [editCapDescription, setEditCapDescription] = useState("");
  const [editCapCategory, setEditCapCategory] = useState<CustomCapabilityCategory>("custom");
  const [editCapRiskLevel, setEditCapRiskLevel] = useState<CustomCapabilitySpec["riskLevel"]>("medium");
  const [editCapMcpTools, setEditCapMcpTools] = useState<string[]>([]);
  const [savingCap, setSavingCap] = useState(false);
  const [confirmDeleteCapId, setConfirmDeleteCapId] = useState<string | null>(null);
  const [busyCapId, setBusyCapId] = useState<string | null>(null);
  const [busyCapTierToggle, setBusyCapTierToggle] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // TAB 4 STATE: Scoped API Keys
  // ---------------------------------------------------------------------------
  const [keyName, setKeyName] = useState("");
  const [keyRole, setKeyRole] = useState<PermissionRole>("architect");
  const [keySpendCap, setKeySpendCap] = useState<number>(2500);
  const [keyClientHint, setKeyClientHint] = useState("Antigravity IDE");
  const [creatingKey, setCreatingKey] = useState(false);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<WorkspaceApiKey | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // DERIVED METRICS & GUARDS
  // ---------------------------------------------------------------------------
  const canManageTeamAndAllKeys = activeRoleSpec.permissions.manageTeamAndAllKeys;
  const canCreateOwnKey = activeRoleSpec.permissions.createOwnApiKey;

  const builtInTiersCount = useMemo(
    () => data.permissionTiers.filter(isBuiltInTier).length,
    [data.permissionTiers]
  );
  const customTiersCount = Math.max(0, data.permissionTiers.length - builtInTiersCount);
  const totalCapabilitiesCount = BUILT_IN_CAPABILITIES.length + data.customCapabilities.length;

  const activeKeysCount = useMemo(
    () => data.apiKeys.filter((k) => !k.revoked).length,
    [data.apiKeys]
  );
  const totalKeyCapUsd = useMemo(
    () => data.apiKeys.filter((k) => !k.revoked).reduce((acc, k) => acc + k.monthlySpendCapUsd, 0),
    [data.apiKeys]
  );
  const activeMembersCount = useMemo(
    () => data.members.filter((m) => m.status === "active").length,
    [data.members]
  );
  const connectedProvidersCount = useMemo(
    () => data.llmProviders.filter((p) => p.enabled).length,
    [data.llmProviders]
  );

  const memberCountByTier = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of data.members) {
      map[m.role] = (map[m.role] || 0) + 1;
    }
    return map;
  }, [data.members]);

  const activeKeyCountByTier = useMemo(() => {
    const map: Record<string, number> = {};
    for (const k of data.apiKeys) {
      if (!k.revoked) {
        map[k.role] = (map[k.role] || 0) + 1;
      }
    }
    return map;
  }, [data.apiKeys]);

  const departmentFilterOptions = useMemo(() => {
    const set = new Set<string>();
    for (const m of data.members) {
      if (m.department && m.department.trim()) {
        set.add(m.department.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data.members]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return data.members.filter((m) => {
      if (memberTierFilter !== "all" && m.role !== memberTierFilter) return false;
      if (memberDeptFilter !== "all" && (m.department || "") !== memberDeptFilter) return false;
      if (!q) return true;
      const tierLabel = resolveRoleSpec(m.role).label.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.title || "").toLowerCase().includes(q) ||
        (m.department || "").toLowerCase().includes(q) ||
        (m.notes || "").toLowerCase().includes(q) ||
        tierLabel.includes(q)
      );
    });
  }, [data.members, memberSearch, memberTierFilter, memberDeptFilter, resolveRoleSpec]);

  const selectedKeyTierSpec = useMemo(() => resolveRoleSpec(keyRole), [keyRole, resolveRoleSpec]);
  const isSelectedKeyTierPrivileged =
    selectedKeyTierSpec.id === "owner" ||
    selectedKeyTierSpec.id === "admin" ||
    selectedKeyTierSpec.permissions.manageTeamAndAllKeys ||
    selectedKeyTierSpec.permissions.manageBilling;

  // Keep form tier selectors synced if a custom tier gets deleted
  useEffect(() => {
    if (data.permissionTiers.length === 0) return;
    const ids = new Set(data.permissionTiers.map((t) => t.id));
    if (!ids.has(keyRole)) {
      const fallback = resolveRoleSpec("architect");
      setKeyRole(fallback.id);
      setKeySpendCap(fallback.defaultMonthlySpendCapUsd ?? 1000);
    }
    if (!ids.has(memberRole)) {
      setMemberRole("operator");
    }
    if (memberTierFilter !== "all" && !ids.has(memberTierFilter)) {
      setMemberTierFilter("all");
    }
    if (editingTierId && !ids.has(editingTierId)) {
      setEditingTierId(null);
    }
  }, [data.permissionTiers, keyRole, memberRole, memberTierFilter, editingTierId, resolveRoleSpec]);

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------
  const countTierEnabledCapabilities = (tier: RolePermissionSpec): number => {
    const core = BUILT_IN_CAPABILITIES.filter((c) => Boolean(tier.permissions[c.key])).length;
    const custom = data.customCapabilities.filter((c) => Boolean(tier.customCapabilities?.[c.key])).length;
    return core + custom;
  };

  const applyTierPresetToBuilder = (presetId: string) => {
    setNewTierPreset(presetId);
    if (presetId === "__blank__") {
      setNewTierPerms({
        manageBilling: false,
        manageTeamAndAllKeys: false,
        createOwnApiKey: false,
        createAndTrainAgents: false,
        approveCriticalActions: false,
        approveOperationalActions: false,
        chatAndInvokeAgents: false,
        writeSharedMemory: false,
        viewLiveTelemetryAndCosts: true,
      });
      const blankCustom: Record<string, boolean> = {};
      for (const cap of data.customCapabilities) blankCustom[cap.key] = false;
      setNewTierCustomCaps(blankCustom);
      setNewTierSpendCap(500);
      return;
    }
    const source = data.permissionTiers.find((t) => t.id === presetId);
    if (!source) return;
    setNewTierPerms({ ...source.permissions });
    const nextCustom: Record<string, boolean> = {};
    for (const cap of data.customCapabilities) {
      nextCustom[cap.key] = Boolean(source.customCapabilities?.[cap.key]);
    }
    setNewTierCustomCaps(nextCustom);
    setNewTierSpendCap(source.defaultMonthlySpendCapUsd ?? 1500);
    if (TIER_BADGE_COLORS.some((c) => c.id === source.badgeColor)) {
      setNewTierColor(source.badgeColor as TierBadgeColor);
    }
  };

  const openCreateTierBuilder = () => {
    if (!showCreateTier) {
      applyTierPresetToBuilder(newTierPreset);
    }
    setShowCreateTier((prev) => !prev);
  };

  const openEditTier = (tier: RolePermissionSpec) => {
    setEditingTierId(tier.id);
    setEditTierLabel(tier.label);
    setEditTierTagline(tier.tagline);
    setEditTierColor(
      (TIER_BADGE_COLORS.some((c) => c.id === tier.badgeColor) ? tier.badgeColor : "blue") as TierBadgeColor
    );
    setEditTierSpendCap(tier.defaultMonthlySpendCapUsd ?? 1000);
    setEditTierPerms({ ...tier.permissions });
    const customMap: Record<string, boolean> = {};
    for (const cap of data.customCapabilities) {
      customMap[cap.key] = Boolean(tier.customCapabilities?.[cap.key]);
    }
    setEditTierCustomCaps(customMap);
    setDeletingTierId(null);
  };

  const openEditMember = (member: WorkspaceMember) => {
    setEditingMemberId(member.id);
    setEditMemberName(member.name);
    setEditMemberEmail(member.email);
    setEditMemberTitle(member.title || "");
    setEditMemberDepartment(member.department || "Engineering");
    setEditMemberRole(member.role);
    setEditMemberStatus(member.status);
    setEditMemberNotes(member.notes || "");
    setEditMemberOverrides({ ...(member.capabilityOverrides || {}) });
  };

  const openEditCapability = (cap: CustomCapabilitySpec) => {
    setEditingCapId(cap.id);
    setEditCapLabel(cap.label);
    setEditCapDescription(cap.description);
    setEditCapCategory(cap.category);
    setEditCapRiskLevel(cap.riskLevel);
    setEditCapMcpTools([...(cap.enforcedOnMcpTools || [])]);
    setConfirmDeleteCapId(null);
  };

  const getTriState = (overrides: Record<string, boolean>, key: string): OverrideTriState => {
    if (!(key in overrides)) return "inherit";
    return overrides[key] ? "allow" : "deny";
  };

  const setTriStateInMap = (
    setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>,
    key: string,
    state: OverrideTriState
  ) => {
    setter((prev) => {
      const next = { ...prev };
      if (state === "inherit") {
        delete next[key];
      } else {
        next[key] = state === "allow";
      }
      return next;
    });
  };

  const getOverrideSummary = (overrides?: Record<string, boolean>) => {
    if (!overrides) return { allowed: 0, denied: 0 };
    let allowed = 0;
    let denied = 0;
    for (const v of Object.values(overrides)) {
      if (v === true) allowed += 1;
      else if (v === false) denied += 1;
    }
    return { allowed, denied };
  };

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

  // ---------------------------------------------------------------------------
  // ACTION HANDLERS
  // ---------------------------------------------------------------------------
  const handleCreateTier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTierLabel.trim()) {
      showToast("Enter a name for the custom permission tier.", "err");
      return;
    }
    setCreatingTier(true);
    try {
      const res = await postAction<{ tier?: RolePermissionSpec }>("create_permission_tier", {
        label: newTierLabel.trim(),
        tagline: newTierTagline.trim() || "Custom workspace permission tier.",
        badgeColor: newTierColor,
        defaultMonthlySpendCapUsd: Number(newTierSpendCap) || 1500,
        permissions: newTierPerms,
        customCapabilities: newTierCustomCaps,
      });
      if (res.ok) {
        showToast(`Created custom tier "${res.data?.tier?.label || newTierLabel.trim()}".`, "ok");
        setNewTierLabel("");
        setNewTierTagline("");
        setShowCreateTier(false);
      }
    } finally {
      setCreatingTier(false);
    }
  };

  const handleSaveTierEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTierId) return;
    setSavingTier(true);
    try {
      const res = await postAction("update_permission_tier", {
        id: editingTierId,
        label: editingTierId === "owner" ? undefined : editTierLabel.trim(),
        tagline: editTierTagline.trim(),
        badgeColor: editTierColor,
        defaultMonthlySpendCapUsd: Number(editTierSpendCap) || 1000,
        permissions: editTierPerms,
        customCapabilities: editTierCustomCaps,
      });
      if (res.ok) {
        showToast(`Saved permission tier "${editTierLabel.trim() || editingTierId}".`, "ok");
        setEditingTierId(null);
      }
    } finally {
      setSavingTier(false);
    }
  };

  const handleDeleteTier = async (tier: RolePermissionSpec) => {
    setBusyDeleteTierId(tier.id);
    try {
      const safeFallback =
        deleteFallbackRole && deleteFallbackRole !== tier.id ? deleteFallbackRole : "operator";
      const res = await postAction("delete_permission_tier", {
        id: tier.id,
        fallbackRole: safeFallback,
      });
      if (res.ok) {
        const fbLabel = resolveRoleSpec(safeFallback).label;
        showToast(`Deleted "${tier.label}" and reassigned items to ${fbLabel}.`, "ok");
        setDeletingTierId(null);
      }
    } finally {
      setBusyDeleteTierId(null);
    }
  };

  const handleMatrixToggleCore = async (tier: RolePermissionSpec, key: BuiltInPermissionKey) => {
    if (!canManageTeamAndAllKeys) return;
    if (tier.id === "owner" && (key === "manageBilling" || key === "manageTeamAndAllKeys")) return;
    const cellKey = `core:${tier.id}:${key}`;
    setBusyMatrixCell(cellKey);
    try {
      const nextValue = !tier.permissions[key];
      const res = await postAction("update_permission_tier", {
        id: tier.id,
        permissions: { [key]: nextValue },
      });
      if (res.ok) {
        const meta = BUILT_IN_CAPABILITIES.find((c) => c.key === key);
        showToast(
          `${tier.label}: ${meta?.label || key} ${nextValue ? "enabled" : "disabled"}.`,
          "ok"
        );
      }
    } finally {
      setBusyMatrixCell(null);
    }
  };

  const handleMatrixToggleCustom = async (tier: RolePermissionSpec, cap: CustomCapabilitySpec) => {
    if (!canManageTeamAndAllKeys) return;
    const cellKey = `custom:${tier.id}:${cap.key}`;
    setBusyMatrixCell(cellKey);
    try {
      const nextValue = !Boolean(tier.customCapabilities?.[cap.key]);
      const res = await postAction("update_permission_tier", {
        id: tier.id,
        customCapabilities: { [cap.key]: nextValue },
      });
      if (res.ok) {
        showToast(`${tier.label}: ${cap.label} ${nextValue ? "enabled" : "disabled"}.`, "ok");
      }
    } finally {
      setBusyMatrixCell(null);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberEmail.trim() || !memberEmail.includes("@")) {
      showToast("Enter a valid team email address.", "err");
      return;
    }
    setAddingMember(true);
    try {
      const tierLabel = resolveRoleSpec(memberRole).label;
      const res = await postAction("add_member", {
        name: memberName.trim() || memberEmail.split("@")[0],
        email: memberEmail.trim(),
        title: memberTitle.trim() || tierLabel,
        department: memberDepartment.trim() || "Engineering",
        role: memberRole,
        status: memberStatus,
        notes: memberNotes.trim() || undefined,
        capabilityOverrides: memberOverrides,
      });
      if (res.ok) {
        showToast(`Added ${memberName.trim() || memberEmail.trim()} (${tierLabel}).`, "ok");
        setMemberName("");
        setMemberEmail("");
        setMemberTitle("");
        setMemberNotes("");
        setMemberOverrides({});
        setMemberOverridesOpen(false);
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
        showToast(`Updated ${name} to ${resolveRoleSpec(nextRole).label}.`, "ok");
      }
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleSaveMemberEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMemberId) return;
    setSavingMember(true);
    try {
      const res = await postAction("update_member", {
        id: editingMemberId,
        name: editMemberName.trim(),
        email: editMemberEmail.trim(),
        title: editMemberTitle.trim(),
        department: editMemberDepartment.trim() || "Engineering",
        role: editMemberRole,
        status: editMemberStatus,
        notes: editMemberNotes.trim(),
        capabilityOverrides: editMemberOverrides,
      });
      if (res.ok) {
        showToast(`Updated member "${editMemberName.trim()}".`, "ok");
        setEditingMemberId(null);
      }
    } finally {
      setSavingMember(false);
    }
  };

  const handleRemoveMember = async (id: string, name: string) => {
    setBusyMemberId(id);
    try {
      const res = await postAction("remove_member", { id });
      if (res.ok) {
        if (editingMemberId === id) setEditingMemberId(null);
        showToast(`Removed ${name} from workspace.`, "ok");
      }
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleCreateCapability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!capLabel.trim()) {
      showToast("Enter a name for the custom capability.", "err");
      return;
    }
    setCreatingCap(true);
    try {
      const enabledTierIds = data.permissionTiers
        .filter((t) => t.id === "owner" || Boolean(capEnabledTiers[t.id]))
        .map((t) => t.id);
      const res = await postAction<{ capability?: CustomCapabilitySpec }>("create_custom_capability", {
        label: capLabel.trim(),
        key: capKey.trim() || makeCapabilitySlug(capLabel),
        description:
          capDescription.trim() ||
          "Custom workspace capability enforced across permission tiers and Cloud MCP.",
        category: capCategory,
        riskLevel: capRiskLevel,
        enforcedOnMcpTools: capMcpTools,
        enabledTierIds,
      });
      if (res.ok) {
        showToast(`Created custom capability "${res.data?.capability?.label || capLabel.trim()}".`, "ok");
        setCapLabel("");
        setCapKey("");
        setCapKeyManual(false);
        setCapDescription("");
        setCapCategory("governance");
        setCapRiskLevel("medium");
        setCapMcpTools([]);
        setCapEnabledTiers({ owner: true, admin: true });
      }
    } finally {
      setCreatingCap(false);
    }
  };

  const handleSaveCapabilityEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCapId) return;
    setSavingCap(true);
    try {
      const res = await postAction("update_custom_capability", {
        id: editingCapId,
        label: editCapLabel.trim(),
        description: editCapDescription.trim(),
        category: editCapCategory,
        riskLevel: editCapRiskLevel,
        enforcedOnMcpTools: editCapMcpTools,
      });
      if (res.ok) {
        showToast(`Updated capability "${editCapLabel.trim()}".`, "ok");
        setEditingCapId(null);
      }
    } finally {
      setSavingCap(false);
    }
  };

  const handleDeleteCapability = async (cap: CustomCapabilitySpec) => {
    setBusyCapId(cap.id);
    try {
      const res = await postAction("delete_custom_capability", { id: cap.id });
      if (res.ok) {
        if (editingCapId === cap.id) setEditingCapId(null);
        setConfirmDeleteCapId(null);
        showToast(`Deleted custom capability "${cap.label}".`, "ok");
      }
    } finally {
      setBusyCapId(null);
    }
  };

  const handleToggleCapOnTierCard = async (cap: CustomCapabilitySpec, tier: RolePermissionSpec) => {
    if (!canManageTeamAndAllKeys) {
      showToast(`Switch preview role to Owner or Admin to edit tier capabilities.`, "err");
      return;
    }
    const toggleId = `${cap.id}:${tier.id}`;
    setBusyCapTierToggle(toggleId);
    try {
      const nextVal = !Boolean(tier.customCapabilities?.[cap.key]);
      const res = await postAction("update_permission_tier", {
        id: tier.id,
        customCapabilities: { [cap.key]: nextVal },
      });
      if (res.ok) {
        showToast(`${tier.label}: ${cap.label} ${nextVal ? "enabled" : "disabled"}.`, "ok");
      }
    } finally {
      setBusyCapTierToggle(null);
    }
  };

  const handleKeyRoleChange = (nextRoleId: PermissionRole) => {
    setKeyRole(nextRoleId);
    const spec = resolveRoleSpec(nextRoleId);
    if (spec.defaultMonthlySpendCapUsd) {
      setKeySpendCap(spec.defaultMonthlySpendCapUsd);
    }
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

  // ---------------------------------------------------------------------------
  // REUSABLE SUB-RENDERER FOR PER-MEMBER TRI-STATE OVERRIDES
  // ---------------------------------------------------------------------------
  const renderOverridesMatrix = (
    tierId: PermissionRole,
    overrides: Record<string, boolean>,
    setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  ) => {
    const tierSpec = resolveRoleSpec(tierId);
    const overrideCounts = getOverrideSummary(overrides);
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[12.5px] dash-text-muted">
            Base tier:{" "}
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold border ml-1"
              style={getTierBadgeStyle(tierSpec.badgeColor, isLight)}
            >
              {tierSpec.label}
            </span>
          </div>
          {(overrideCounts.allowed > 0 || overrideCounts.denied > 0) && (
            <button
              type="button"
              onClick={() => setter({})}
              className="font-mono text-[11.5px] underline dash-text-muted"
            >
              Reset all overrides to Inherit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          {BUILT_IN_CAPABILITIES.map((cap) => {
            const baseAllowed = Boolean(tierSpec.permissions[cap.key]);
            const tri = getTriState(overrides, cap.key);
            const effective = tri === "inherit" ? baseAllowed : tri === "allow";
            return (
              <div
                key={cap.key}
                className="p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: tri !== "inherit" ? "var(--dash-border-strong)" : "var(--dash-border)",
                }}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-medium text-[13px] truncate">{cap.label}</span>
                    <span
                      className="px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase tracking-wider"
                      style={{
                        backgroundColor: "var(--dash-surface-2)",
                        color: "var(--dash-text-subtle)",
                      }}
                    >
                      Core
                    </span>
                  </div>
                  <div className="font-mono text-[11px] dash-text-subtle flex flex-wrap items-center gap-1.5">
                    <span>Tier: {baseAllowed ? "Allow" : "Deny"}</span>
                    <span>·</span>
                    <span
                      className="font-semibold"
                      style={{ color: effective ? "var(--dash-green)" : "var(--dash-red)" }}
                    >
                      Effective: {effective ? "Allowed" : "Denied"}
                    </span>
                  </div>
                </div>

                <div
                  className="inline-flex items-center rounded-lg p-0.5 border shrink-0 self-start sm:self-center"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border)",
                  }}
                >
                  {(["inherit", "allow", "deny"] as OverrideTriState[]).map((mode) => {
                    const active = tri === mode;
                    const activeStyle: React.CSSProperties =
                      mode === "allow"
                        ? {
                            backgroundColor: "var(--dash-green-bg)",
                            color: "var(--dash-green)",
                          }
                        : mode === "deny"
                        ? {
                            backgroundColor: "var(--dash-red-bg)",
                            color: "var(--dash-red)",
                          }
                        : {
                            backgroundColor: "var(--dash-surface)",
                            color: "var(--dash-text)",
                          };
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTriStateInMap(setter, cap.key, mode)}
                        className="px-2 py-1 rounded-md font-mono text-[10.5px] font-medium transition-colors"
                        style={active ? activeStyle : { color: "var(--dash-text-subtle)" }}
                      >
                        {mode === "inherit" ? "Inherit" : mode === "allow" ? "Allow" : "Deny"}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {data.customCapabilities.map((cap) => {
            const baseAllowed = Boolean(tierSpec.customCapabilities?.[cap.key]);
            const tri = getTriState(overrides, cap.key);
            const effective = tri === "inherit" ? baseAllowed : tri === "allow";
            return (
              <div
                key={cap.id}
                className="p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: tri !== "inherit" ? "var(--dash-border-strong)" : "var(--dash-border)",
                }}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-medium text-[13px] truncate">{cap.label}</span>
                    <span
                      className="px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase tracking-wider"
                      style={{
                        backgroundColor: "var(--dash-purple-bg)",
                        color: "var(--dash-purple)",
                      }}
                    >
                      Custom
                    </span>
                  </div>
                  <div className="font-mono text-[11px] dash-text-subtle flex flex-wrap items-center gap-1.5">
                    <span>Tier: {baseAllowed ? "Allow" : "Deny"}</span>
                    <span>·</span>
                    <span
                      className="font-semibold"
                      style={{ color: effective ? "var(--dash-green)" : "var(--dash-red)" }}
                    >
                      Effective: {effective ? "Allowed" : "Denied"}
                    </span>
                  </div>
                </div>

                <div
                  className="inline-flex items-center rounded-lg p-0.5 border shrink-0 self-start sm:self-center"
                  style={{
                    backgroundColor: "var(--dash-surface-2)",
                    borderColor: "var(--dash-border)",
                  }}
                >
                  {(["inherit", "allow", "deny"] as OverrideTriState[]).map((mode) => {
                    const active = tri === mode;
                    const activeStyle: React.CSSProperties =
                      mode === "allow"
                        ? {
                            backgroundColor: "var(--dash-green-bg)",
                            color: "var(--dash-green)",
                          }
                        : mode === "deny"
                        ? {
                            backgroundColor: "var(--dash-red-bg)",
                            color: "var(--dash-red)",
                          }
                        : {
                            backgroundColor: "var(--dash-surface)",
                            color: "var(--dash-text)",
                          };
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTriStateInMap(setter, cap.key, mode)}
                        className="px-2 py-1 rounded-md font-mono text-[10.5px] font-medium transition-colors"
                        style={active ? activeStyle : { color: "var(--dash-text-subtle)" }}
                      >
                        {mode === "inherit" ? "Inherit" : mode === "allow" ? "Allow" : "Deny"}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* =====================================================================
          1. CLEAN PAGE HEADER & 4 SUMMARY KPI PILLS
      ====================================================================== */}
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
            <ShieldCheck className="w-3.5 h-3.5" /> Custom RBAC · Capabilities · Scoped Credentials
          </div>
          <h1 className="font-display text-[28px] sm:text-[32px] font-semibold tracking-tight leading-tight">
            Team, Permission Tiers, Capabilities &amp; API Keys
          </h1>
          <p className="dash-text-muted text-[14.5px] max-w-3xl leading-relaxed">
            Design your own permission tiers, define custom capabilities with live MCP tool gates,
            customize team members with per-member overrides, and mint scoped{" "}
            <span className="font-mono text-[13px]">nx_live_*</span> API keys for any built-in or custom tier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/dashboard/setup" className="dash-btn-secondary">
            <Terminal className="w-4 h-4" /> Connect Key in Setup
          </Link>
          <Link href="/legal#terms-governance" className="dash-btn-secondary">
            <Lock className="w-4 h-4" /> Legal &amp; RBAC Policy
          </Link>
        </div>
      </div>

      {/* 4 Summary KPI Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("keys")}
          className="dash-card p-4 flex items-center justify-between gap-3 text-left transition-all"
          style={{
            borderColor: activeTab === "keys" ? "var(--dash-accent)" : undefined,
          }}
        >
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Active API Keys
            </div>
            <div className="font-display text-[24px] font-semibold mt-0.5 tabular-nums">
              {activeKeysCount.toLocaleString("en-US")}{" "}
              <span className="font-mono text-[12px] font-normal dash-text-subtle">
                / {data.apiKeys.length.toLocaleString("en-US")} total
              </span>
            </div>
            <div className="font-mono text-[11px] dash-text-subtle mt-0.5 tabular-nums">
              ${totalKeyCapUsd.toLocaleString("en-US")}/mo combined cap
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--dash-accent-bg)", color: "var(--dash-accent)" }}
          >
            <KeyRound className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("members")}
          className="dash-card p-4 flex items-center justify-between gap-3 text-left transition-all"
          style={{
            borderColor: activeTab === "members" ? "var(--dash-accent)" : undefined,
          }}
        >
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Team Members
            </div>
            <div className="font-display text-[24px] font-semibold mt-0.5 tabular-nums">
              {data.members.length.toLocaleString("en-US")}{" "}
              <span className="font-mono text-[12px] font-normal dash-text-subtle">
                ({activeMembersCount.toLocaleString("en-US")} active)
              </span>
            </div>
            <div className="font-mono text-[11px] dash-text-subtle mt-0.5">
              Custom titles &amp; overrides
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--dash-purple-bg)", color: "var(--dash-purple)" }}
          >
            <Users className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("tiers")}
          className="dash-card p-4 flex items-center justify-between gap-3 text-left transition-all"
          style={{
            borderColor: activeTab === "tiers" ? "var(--dash-accent)" : undefined,
          }}
        >
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Permission Tiers
            </div>
            <div className="font-display text-[24px] font-semibold mt-0.5 tabular-nums">
              {data.permissionTiers.length.toLocaleString("en-US")}{" "}
              <span className="font-mono text-[12px] font-normal dash-text-subtle">tiers</span>
            </div>
            <div className="font-mono text-[11px] dash-text-subtle mt-0.5 tabular-nums">
              {builtInTiersCount.toLocaleString("en-US")} built-in + {customTiersCount.toLocaleString("en-US")} custom
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--dash-green-bg)", color: "var(--dash-green)" }}
          >
            <Layers className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("capabilities")}
          className="dash-card p-4 flex items-center justify-between gap-3 text-left transition-all"
          style={{
            borderColor: activeTab === "capabilities" ? "var(--dash-accent)" : undefined,
          }}
        >
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Capabilities
            </div>
            <div className="font-display text-[24px] font-semibold mt-0.5 tabular-nums">
              {totalCapabilitiesCount.toLocaleString("en-US")}{" "}
              <span className="font-mono text-[12px] font-normal dash-text-subtle">rules</span>
            </div>
            <div className="font-mono text-[11px] dash-text-subtle mt-0.5 tabular-nums">
              {BUILT_IN_CAPABILITIES.length.toLocaleString("en-US")} core +{" "}
              {data.customCapabilities.length.toLocaleString("en-US")} custom
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" }}
          >
            <SlidersHorizontal className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* =====================================================================
          2. INTERACTIVE LIVE ROLE PREVIEWER STRIP (Compact, Always Visible)
      ====================================================================== */}
      <section className="dash-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
            <span className="font-display text-[15.5px] font-semibold">Live Role Previewer</span>
            <span className="font-mono text-[11.5px] dash-text-subtle hidden sm:inline">
              · Test server-enforced RBAC across built-in &amp; custom tiers
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold border"
              style={getTierBadgeStyle(activeRoleSpec.badgeColor, isLight)}
            >
              Previewing: {activeRoleSpec.label}
            </span>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border"
              style={{
                backgroundColor: canManageTeamAndAllKeys ? "var(--dash-green-bg)" : "var(--dash-amber-bg)",
                color: canManageTeamAndAllKeys ? "var(--dash-green)" : "var(--dash-amber)",
                borderColor: "var(--dash-border)",
              }}
            >
              {canManageTeamAndAllKeys ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Can Manage Tiers, Team &amp; Keys
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" /> Read-Only for Tier &amp; Team Admin
                </>
              )}
            </span>
          </div>
        </div>

        {/* Clickable pills for ALL workspace tiers */}
        <div className="flex flex-wrap gap-2">
          {data.permissionTiers.map((tier) => {
            const selected = actingRole === tier.id;
            const custom = !isBuiltInTier(tier);
            const badgeStyle = getTierBadgeStyle(tier.badgeColor, isLight);
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setActingRole(tier.id);
                  showToast(`Acting role switched to ${tier.label}.`, "ok");
                }}
                aria-pressed={selected}
                className="px-3 py-1.5 rounded-xl font-mono text-[12px] font-medium border transition-all inline-flex items-center gap-1.5"
                style={
                  selected
                    ? {
                        ...badgeStyle,
                        boxShadow: "0 0 0 2px var(--dash-border-strong)",
                      }
                    : {
                        backgroundColor: "var(--dash-surface-2)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }
                }
              >
                {selected ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: getSwatchDotColor(
                        (TIER_BADGE_COLORS.some((c) => c.id === tier.badgeColor)
                          ? tier.badgeColor
                          : "slate") as TierBadgeColor,
                        isLight
                      ),
                    }}
                  />
                )}
                <span>{tier.label}</span>
                {custom && (
                  <span
                    className="px-1.5 py-0.5 rounded text-[9.5px] uppercase tracking-wider"
                    style={{
                      backgroundColor: "var(--dash-surface)",
                      color: "var(--dash-text-subtle)",
                    }}
                  >
                    Custom
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active role tagline & spend ceiling */}
        <div className="dash-card-muted px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]">
          <p className="leading-snug" style={{ color: "var(--dash-text)" }}>
            <span className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle mr-2">
              Scope:
            </span>
            {activeRoleSpec.tagline}
          </p>
          <div className="flex items-center gap-2 shrink-0 font-mono text-[11.5px] dash-text-muted tabular-nums">
            <span>
              Default cap: ${(activeRoleSpec.defaultMonthlySpendCapUsd ?? 1000).toLocaleString("en-US")}/mo
            </span>
            {!canManageTeamAndAllKeys && (
              <button
                type="button"
                onClick={() => {
                  setActingRole("owner");
                  showToast("Switched back to Owner role for full editing.", "ok");
                }}
                className="underline font-semibold"
                style={{ color: "var(--dash-accent)" }}
              >
                Switch to Owner
              </button>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. CLEAN 5-TAB NAVIGATION BAR
      ====================================================================== */}
      <nav
        aria-label="RBAC, API Keys & LLM Providers Sections"
        className="dash-card p-1.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-1.5"
      >
        {(
          [
            {
              id: "tiers" as ActiveTab,
              label: "Permission Tiers & Matrix",
              hint: undefined,
              count: data.permissionTiers.length,
              icon: Layers,
            },
            {
              id: "members" as ActiveTab,
              label: "Custom Team Members",
              hint: undefined,
              count: data.members.length,
              icon: Users,
            },
            {
              id: "capabilities" as ActiveTab,
              label: "Custom Capabilities",
              hint: undefined,
              count: data.customCapabilities.length,
              icon: SlidersHorizontal,
            },
            {
              id: "keys" as ActiveTab,
              label: "Scoped API Keys",
              hint: undefined,
              count: activeKeysCount,
              icon: KeyRound,
            },
            {
              id: "llm_providers" as ActiveTab,
              label: "LLM Providers",
              hint: "Gemini · Claude · Codex",
              count: connectedProvidersCount,
              icon: PlugZap,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className="px-3.5 py-2.5 rounded-xl font-mono text-[12.5px] font-medium border transition-all flex items-center justify-between gap-2"
              style={
                isActive
                  ? {
                      backgroundColor: "var(--dash-accent-bg)",
                      borderColor: "var(--dash-accent)",
                      color: "var(--dash-accent)",
                    }
                  : {
                      backgroundColor: "transparent",
                      borderColor: "transparent",
                      color: "var(--dash-text-muted)",
                    }
              }
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="min-w-0 text-left">
                  <span className="block truncate leading-tight">{tab.label}</span>
                  {tab.hint && (
                    <span className="block truncate text-[10px] font-normal dash-text-subtle leading-tight mt-0.5">
                      {tab.hint}
                    </span>
                  )}
                </span>
              </span>
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums shrink-0"
                style={
                  isActive
                    ? {
                        backgroundColor: "var(--dash-surface)",
                        color: "var(--dash-accent)",
                      }
                    : {
                        backgroundColor: "var(--dash-surface-2)",
                        color: "var(--dash-text-subtle)",
                      }
                }
              >
                {tab.count.toLocaleString("en-US")}
              </span>
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          TAB 1: PERMISSION TIERS & MATRIX
      ====================================================================== */}
      {activeTab === "tiers" && (
        <div className="space-y-6">
          {/* Header + Create Custom Tier Toggle */}
          <section className="dash-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
                  <h2 className="font-display text-[20px] font-semibold">
                    Workspace Permission Tiers
                  </h2>
                </div>
                <p className="dash-text-muted text-[13.5px]">
                  Customize any of the {builtInTiersCount.toLocaleString("en-US")} built-in roles or create
                  unlimited custom tiers tailored to security leads, FinOps approvers, contractors, or CI bots.
                </p>
              </div>

              <button
                type="button"
                onClick={openCreateTierBuilder}
                className="dash-btn-primary shrink-0"
              >
                {showCreateTier ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showCreateTier ? "Close Tier Builder" : "Create Custom Permission Tier"}
              </button>
            </div>

            {!canManageTeamAndAllKeys && (
              <div
                className="p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-[13px]"
                style={{
                  backgroundColor: "var(--dash-amber-bg)",
                  borderColor: "var(--dash-amber)",
                  color: "var(--dash-amber)",
                }}
              >
                <span className="inline-flex items-center gap-2 font-mono text-[12px]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Previewing as {activeRoleSpec.label}: tier creation, edits, and matrix toggles require Manage Team &amp; All Keys.
                </span>
                <button
                  type="button"
                  onClick={() => setActingRole("owner")}
                  className="font-mono text-[11.5px] font-semibold underline"
                >
                  Switch Preview to Owner
                </button>
              </div>
            )}

            {/* Expandable "+ Create Custom Permission Tier" Builder Card */}
            {showCreateTier && (
              <form
                onSubmit={handleCreateTier}
                className="dash-card-muted p-4 sm:p-5 space-y-5 border-2"
                style={{ borderColor: "var(--dash-accent)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <h3 className="font-display text-[17px] font-semibold">
                      Create Custom Permission Tier
                    </h3>
                  </div>
                  <span
                    className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border"
                    style={getTierBadgeStyle(newTierColor, isLight)}
                  >
                    Preview: {newTierLabel.trim() || "New Custom Tier"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="new-tier-name" className="block font-mono text-[12px] dash-text-muted">
                      Tier Name
                    </label>
                    <input
                      id="new-tier-name"
                      type="text"
                      required
                      value={newTierLabel}
                      onChange={(e) => setNewTierLabel(e.target.value)}
                      placeholder="e.g., Security Lead, FinOps Approver"
                      className="dash-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="new-tier-preset" className="block font-mono text-[12px] dash-text-muted">
                      Start From Preset (1-Click Clone)
                    </label>
                    <select
                      id="new-tier-preset"
                      value={newTierPreset}
                      onChange={(e) => applyTierPresetToBuilder(e.target.value)}
                      className="dash-input cursor-pointer"
                    >
                      {data.permissionTiers.map((t) => (
                        <option key={t.id} value={t.id}>
                          Clone: {t.label}
                        </option>
                      ))}
                      <option value="__blank__">Blank (Telemetry View Only)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="new-tier-cap" className="block font-mono text-[12px] dash-text-muted">
                      Default Monthly Spend Cap (USD)
                    </label>
                    <input
                      id="new-tier-cap"
                      type="number"
                      min={25}
                      max={250000}
                      step={25}
                      required
                      value={newTierSpendCap}
                      onChange={(e) => setNewTierSpendCap(Number(e.target.value))}
                      className="dash-input font-mono tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="new-tier-tagline" className="block font-mono text-[12px] dash-text-muted">
                      Tagline / Description
                    </label>
                    <input
                      id="new-tier-tagline"
                      type="text"
                      value={newTierTagline}
                      onChange={(e) => setNewTierTagline(e.target.value)}
                      placeholder="Short summary of who holds this tier"
                      className="dash-input"
                    />
                  </div>
                </div>

                {/* Badge Color Swatch Selector */}
                <div className="space-y-2">
                  <div className="font-mono text-[12px] dash-text-muted">Badge Color</div>
                  <div className="flex flex-wrap gap-2">
                    {TIER_BADGE_COLORS.map((color) => {
                      const selected = newTierColor === color.id;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => setNewTierColor(color.id)}
                          className="px-3 py-1.5 rounded-xl font-mono text-[12px] border transition-all inline-flex items-center gap-2"
                          style={
                            selected
                              ? getTierBadgeStyle(color.id, isLight)
                              : {
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: "var(--dash-text-muted)",
                                }
                          }
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: getSwatchDotColor(color.id, isLight) }}
                          />
                          {color.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Core Capabilities Checkboxes */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[12px] uppercase tracking-wider dash-text-muted">
                      Core Capabilities ({BUILT_IN_CAPABILITIES.filter((c) => newTierPerms[c.key]).length.toLocaleString("en-US")} /{" "}
                      {BUILT_IN_CAPABILITIES.length.toLocaleString("en-US")})
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          const allOn = { ...newTierPerms };
                          for (const c of BUILT_IN_CAPABILITIES) allOn[c.key] = true;
                          setNewTierPerms(allOn);
                        }}
                        className="underline"
                        style={{ color: "var(--dash-accent)" }}
                      >
                        Enable All Core
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const minimal = { ...newTierPerms };
                          for (const c of BUILT_IN_CAPABILITIES) minimal[c.key] = c.key === "viewLiveTelemetryAndCosts";
                          setNewTierPerms(minimal);
                        }}
                        className="underline dash-text-subtle"
                      >
                        Read-Only
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {BUILT_IN_CAPABILITIES.map((cap) => {
                      const checked = Boolean(newTierPerms[cap.key]);
                      return (
                        <label
                          key={cap.key}
                          className="p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors"
                          style={{
                            backgroundColor: checked ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                            borderColor: checked ? "var(--dash-accent)" : "var(--dash-border)",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setNewTierPerms((prev) => ({ ...prev, [cap.key]: e.target.checked }))
                            }
                            className="mt-0.5 shrink-0"
                          />
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-medium text-[13px]">{cap.label}</span>
                              <span
                                className="px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase border"
                                style={getRiskBadgeStyle(cap.riskLevel)}
                              >
                                {cap.riskLevel}
                              </span>
                            </div>
                            <p className="text-[11.5px] dash-text-subtle leading-snug">{cap.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Capabilities Checkboxes */}
                {data.customCapabilities.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="block font-mono text-[12px] uppercase tracking-wider dash-text-muted">
                      Workspace Custom Capabilities (
                      {data.customCapabilities.filter((c) => Boolean(newTierCustomCaps[c.key])).length.toLocaleString("en-US")}{" "}
                      / {data.customCapabilities.length.toLocaleString("en-US")})
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                      {data.customCapabilities.map((cap) => {
                        const checked = Boolean(newTierCustomCaps[cap.key]);
                        return (
                          <label
                            key={cap.id}
                            className="p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors"
                            style={{
                              backgroundColor: checked ? "var(--dash-purple-bg)" : "var(--dash-surface)",
                              borderColor: checked ? "var(--dash-purple)" : "var(--dash-border)",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setNewTierCustomCaps((prev) => ({ ...prev, [cap.key]: e.target.checked }))
                              }
                              className="mt-0.5 shrink-0"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-medium text-[13px]">{cap.label}</span>
                                <span
                                  className="px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase border"
                                  style={getRiskBadgeStyle(cap.riskLevel)}
                                >
                                  {cap.riskLevel}
                                </span>
                              </div>
                              <p className="text-[11.5px] dash-text-subtle leading-snug">
                                {cap.description}
                              </p>
                              {cap.enforcedOnMcpTools && cap.enforcedOnMcpTools.length > 0 && (
                                <div className="font-mono text-[10.5px]" style={{ color: "var(--dash-accent)" }}>
                                  MCP Gate: {cap.enforcedOnMcpTools.length.toLocaleString("en-US")} tool
                                  {cap.enforcedOnMcpTools.length === 1 ? "" : "s"}
                                </div>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateTier(false)}
                    className="dash-btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={creatingTier} className="dash-btn-primary">
                    <Plus className="w-4 h-4" />
                    {creatingTier ? "Creating Tier..." : "Create Custom Permission Tier"}
                  </button>
                </div>
              </form>
            )}

            {/* Inline Edit Tier Panel */}
            {editingTierId && (
              <form
                onSubmit={handleSaveTierEdit}
                className="dash-card-muted p-4 sm:p-5 space-y-5 border-2"
                style={{ borderColor: "var(--dash-border-strong)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Edit3 className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <h3 className="font-display text-[17px] font-semibold">
                      Editing Tier: {editTierLabel || editingTierId}
                    </h3>
                    <span
                      className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold border"
                      style={getTierBadgeStyle(editTierColor, isLight)}
                    >
                      {BUILT_IN_TIER_IDS.has(editingTierId) ? "Built-in" : "Custom"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingTierId(null)}
                    className="dash-btn-secondary !py-1 !px-2.5 !text-[11.5px]"
                  >
                    <X className="w-3.5 h-3.5" /> Close
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="edit-tier-name" className="block font-mono text-[12px] dash-text-muted">
                      Tier Name {editingTierId === "owner" && "(Protected)"}
                    </label>
                    <input
                      id="edit-tier-name"
                      type="text"
                      required
                      disabled={editingTierId === "owner"}
                      value={editTierLabel}
                      onChange={(e) => setEditTierLabel(e.target.value)}
                      className="dash-input disabled:opacity-60"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-tier-cap" className="block font-mono text-[12px] dash-text-muted">
                      Default Monthly Spend Cap (USD)
                    </label>
                    <input
                      id="edit-tier-cap"
                      type="number"
                      min={25}
                      max={250000}
                      step={25}
                      required
                      value={editTierSpendCap}
                      onChange={(e) => setEditTierSpendCap(Number(e.target.value))}
                      className="dash-input font-mono tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-tier-tagline" className="block font-mono text-[12px] dash-text-muted">
                      Tagline / Description
                    </label>
                    <input
                      id="edit-tier-tagline"
                      type="text"
                      value={editTierTagline}
                      onChange={(e) => setEditTierTagline(e.target.value)}
                      className="dash-input"
                    />
                  </div>
                </div>

                {/* Color Swatch Selector */}
                <div className="space-y-2">
                  <div className="font-mono text-[12px] dash-text-muted">Badge Color</div>
                  <div className="flex flex-wrap gap-2">
                    {TIER_BADGE_COLORS.map((color) => {
                      const selected = editTierColor === color.id;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => setEditTierColor(color.id)}
                          className="px-3 py-1.5 rounded-xl font-mono text-[12px] border transition-all inline-flex items-center gap-2"
                          style={
                            selected
                              ? getTierBadgeStyle(color.id, isLight)
                              : {
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: "var(--dash-text-muted)",
                                }
                          }
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: getSwatchDotColor(color.id, isLight) }}
                          />
                          {color.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Core Capabilities Toggles */}
                <div className="space-y-2.5">
                  <div className="font-mono text-[12px] uppercase tracking-wider dash-text-muted">
                    Core Capabilities
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {BUILT_IN_CAPABILITIES.map((cap) => {
                      const lockedOnOwner =
                        editingTierId === "owner" &&
                        (cap.key === "manageBilling" || cap.key === "manageTeamAndAllKeys");
                      const checked = lockedOnOwner ? true : Boolean(editTierPerms[cap.key]);
                      return (
                        <label
                          key={cap.key}
                          title={
                            lockedOnOwner
                              ? "Safeguarded on Owner so your workspace can never lock itself out of billing or RBAC."
                              : undefined
                          }
                          className={`p-3 rounded-xl border flex items-start gap-2.5 transition-colors ${
                            lockedOnOwner ? "cursor-not-allowed opacity-85" : "cursor-pointer"
                          }`}
                          style={{
                            backgroundColor: checked ? "var(--dash-green-bg)" : "var(--dash-surface)",
                            borderColor: checked ? "var(--dash-green)" : "var(--dash-border)",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={lockedOnOwner}
                            onChange={(e) =>
                              setEditTierPerms((prev) => ({ ...prev, [cap.key]: e.target.checked }))
                            }
                            className="mt-0.5 shrink-0"
                          />
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-medium text-[13px]">{cap.label}</span>
                              {lockedOnOwner && (
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[9.5px]"
                                  style={{
                                    backgroundColor: "var(--dash-surface)",
                                    color: "var(--dash-green)",
                                  }}
                                >
                                  <Lock className="w-2.5 h-2.5" /> Safeguard
                                </span>
                              )}
                            </div>
                            <p className="text-[11.5px] dash-text-subtle leading-snug">{cap.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Capabilities Toggles */}
                {data.customCapabilities.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="font-mono text-[12px] uppercase tracking-wider dash-text-muted">
                      Workspace Custom Capabilities
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                      {data.customCapabilities.map((cap) => {
                        const checked = Boolean(editTierCustomCaps[cap.key]);
                        return (
                          <label
                            key={cap.id}
                            className="p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors"
                            style={{
                              backgroundColor: checked ? "var(--dash-purple-bg)" : "var(--dash-surface)",
                              borderColor: checked ? "var(--dash-purple)" : "var(--dash-border)",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setEditTierCustomCaps((prev) => ({
                                  ...prev,
                                  [cap.key]: e.target.checked,
                                }))
                              }
                              className="mt-0.5 shrink-0"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="font-medium text-[13px]">{cap.label}</div>
                              <p className="text-[11.5px] dash-text-subtle leading-snug">
                                {cap.description}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingTierId(null)}
                    className="dash-btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={savingTier} className="dash-btn-primary">
                    <Check className="w-4 h-4" />
                    {savingTier ? "Saving Tier Changes..." : "Save Tier Changes"}
                  </button>
                </div>
              </form>
            )}

            {/* All Permission Tiers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {data.permissionTiers.map((tier) => {
                const builtIn = isBuiltInTier(tier);
                const isPreviewing = actingRole === tier.id;
                const enabledCount = countTierEnabledCapabilities(tier);
                const mCount = memberCountByTier[tier.id] || 0;
                const kCount = activeKeyCountByTier[tier.id] || 0;
                const isConfirmingDelete = deletingTierId === tier.id;
                const isDeletingThis = busyDeleteTierId === tier.id;
                const fallbackCandidates = data.permissionTiers.filter((t) => t.id !== tier.id);

                return (
                  <div
                    key={tier.id}
                    className="dash-card-muted p-4 flex flex-col justify-between gap-4 border transition-all"
                    style={{
                      borderColor: isPreviewing ? "var(--dash-accent)" : "var(--dash-border)",
                    }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="px-2.5 py-0.5 rounded-full font-mono text-[12px] font-semibold border"
                            style={getTierBadgeStyle(tier.badgeColor, isLight)}
                          >
                            {tier.label}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded-md font-mono text-[10px] uppercase tracking-wider border"
                            style={
                              builtIn
                                ? {
                                    backgroundColor: "var(--dash-surface)",
                                    borderColor: "var(--dash-border)",
                                    color: "var(--dash-text-subtle)",
                                  }
                                : {
                                    backgroundColor: "var(--dash-purple-bg)",
                                    borderColor: "var(--dash-purple)",
                                    color: "var(--dash-purple)",
                                  }
                            }
                          >
                            {builtIn ? "Built-in" : "Custom"}
                          </span>
                        </div>

                        {isPreviewing && (
                          <span
                            className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold"
                            style={{ color: "var(--dash-accent)" }}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </span>
                        )}
                      </div>

                      <p className="text-[13px] dash-text-muted leading-relaxed">{tier.tagline}</p>

                      {/* Mini stats strip */}
                      <div
                        className="grid grid-cols-3 gap-2 p-2.5 rounded-xl border text-center"
                        style={{
                          backgroundColor: "var(--dash-surface)",
                          borderColor: "var(--dash-border)",
                        }}
                      >
                        <div>
                          <div className="font-mono text-[10px] uppercase dash-text-subtle">Spend Cap</div>
                          <div className="font-mono text-[12px] font-semibold tabular-nums mt-0.5">
                            ${(tier.defaultMonthlySpendCapUsd ?? 1000).toLocaleString("en-US")}/mo
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase dash-text-subtle">Assigned</div>
                          <div className="font-mono text-[12.5px] font-semibold tabular-nums mt-0.5">
                            {mCount.toLocaleString("en-US")}m · {kCount.toLocaleString("en-US")}k
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase dash-text-subtle">Capabilities</div>
                          <div className="font-mono text-[12.5px] font-semibold tabular-nums mt-0.5">
                            {enabledCount.toLocaleString("en-US")}/
                            {totalCapabilitiesCount.toLocaleString("en-US")}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions or Safe Delete Confirmation */}
                    {isConfirmingDelete ? (
                      <div
                        className="p-3 rounded-xl border space-y-2.5"
                        style={{
                          backgroundColor: "var(--dash-red-bg)",
                          borderColor: "var(--dash-red)",
                        }}
                      >
                        <div className="font-mono text-[11.5px] font-semibold" style={{ color: "var(--dash-red)" }}>
                          Delete &ldquo;{tier.label}&rdquo;? Reassign {mCount.toLocaleString("en-US")} members &amp;{" "}
                          {kCount.toLocaleString("en-US")} keys to:
                        </div>
                        <select
                          value={
                            fallbackCandidates.some((t) => t.id === deleteFallbackRole)
                              ? deleteFallbackRole
                              : "operator"
                          }
                          onChange={(e) => setDeleteFallbackRole(e.target.value)}
                          className="dash-input !py-1.5 !text-[12px] font-mono"
                        >
                          {fallbackCandidates.map((fb) => (
                            <option key={fb.id} value={fb.id}>
                              Fallback: {fb.label}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDeletingTierId(null)}
                            className="dash-btn-secondary !py-1 !px-2.5 !text-[11.5px]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={isDeletingThis}
                            onClick={() => handleDeleteTier(tier)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] font-semibold border"
                            style={{
                              backgroundColor: "var(--dash-surface)",
                              borderColor: "var(--dash-red)",
                              color: "var(--dash-red)",
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {isDeletingThis ? "Deleting..." : "Confirm Delete"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActingRole(tier.id);
                            showToast(`Previewing workspace as ${tier.label}.`, "ok");
                          }}
                          className="dash-btn-secondary !py-1.5 !px-2.5 !text-[11.5px]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {isPreviewing ? "Previewing" : "Preview as Role"}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditTier(tier)}
                          className="dash-btn-secondary !py-1.5 !px-2.5 !text-[11.5px]"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit Capabilities &amp; Details
                        </button>

                        {!builtIn && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeletingTierId(tier.id);
                              setDeleteFallbackRole("operator");
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] border transition-colors ml-auto"
                            style={{
                              backgroundColor: "var(--dash-red-bg)",
                              borderColor: "var(--dash-red)",
                              color: "var(--dash-red)",
                            }}
                            title={`Delete custom tier ${tier.label}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Interactive Live Permission Matrix Table */}
          <section className="dash-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
                  <h2 className="font-display text-[20px] font-semibold">
                    Interactive Live Permission Matrix
                  </h2>
                </div>
                <p className="dash-text-muted text-[13.5px]">
                  {canManageTeamAndAllKeys
                    ? "Click any cell below to flip a core or custom capability on or off for that tier in real time. The highlighted column is your active preview role."
                    : `Read-only matrix view while previewing as ${activeRoleSpec.label}. Switch to Owner or Admin to click-toggle capabilities live.`}
                </p>
              </div>
              <span className="font-mono text-[11.5px] dash-text-subtle tabular-nums">
                {BUILT_IN_CAPABILITIES.length.toLocaleString("en-US")} Core +{" "}
                {data.customCapabilities.length.toLocaleString("en-US")} Custom ·{" "}
                {data.permissionTiers.length.toLocaleString("en-US")} Tiers
              </span>
            </div>

            <div
              className="overflow-x-auto rounded-xl border"
              style={{ borderColor: "var(--dash-border)" }}
            >
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr
                    className="border-b"
                    style={{
                      backgroundColor: "var(--dash-surface-2)",
                      borderColor: "var(--dash-border)",
                    }}
                  >
                    <th className="py-3.5 px-4 font-mono text-[11px] uppercase tracking-wider dash-text-subtle min-w-[280px]">
                      Capability (Core &amp; Custom)
                    </th>
                    {data.permissionTiers.map((tier) => {
                      const isSelected = actingRole === tier.id;
                      return (
                        <th
                          key={tier.id}
                          className="py-3.5 px-2.5 text-center align-bottom min-w-[110px]"
                          style={{
                            backgroundColor: isSelected ? "var(--dash-accent-bg)" : undefined,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setActingRole(tier.id)}
                            className="inline-flex flex-col items-center gap-1"
                            title={`Preview as ${tier.label}`}
                          >
                            <span
                              className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border whitespace-nowrap"
                              style={getTierBadgeStyle(tier.badgeColor, isLight)}
                            >
                              {tier.label}
                            </span>
                            {isSelected && (
                              <span
                                className="font-mono text-[9.5px] uppercase tracking-wider"
                                style={{ color: "var(--dash-accent)" }}
                              >
                                Previewing
                              </span>
                            )}
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--dash-border)" }}>
                  {/* Core Capabilities Rows */}
                  {BUILT_IN_CAPABILITIES.map((cap) => (
                    <tr key={cap.key} style={{ borderColor: "var(--dash-border)" }}>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[13.5px]">{cap.label}</span>
                          <span
                            className="px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase tracking-wider border"
                            style={{
                              backgroundColor: "var(--dash-surface-2)",
                              borderColor: "var(--dash-border)",
                              color: "var(--dash-text-subtle)",
                            }}
                          >
                            CORE
                          </span>
                        </div>
                        <div className="text-[12px] dash-text-subtle leading-snug mt-0.5">
                          {cap.description}
                        </div>
                      </td>

                      {data.permissionTiers.map((tier) => {
                        const allowed = Boolean(tier.permissions[cap.key]);
                        const isSelected = actingRole === tier.id;
                        const lockedOwnerSafeguard =
                          tier.id === "owner" &&
                          (cap.key === "manageBilling" || cap.key === "manageTeamAndAllKeys");
                        const cellBusy = busyMatrixCell === `core:${tier.id}:${cap.key}`;

                        return (
                          <td
                            key={`${cap.key}-${tier.id}`}
                            className="py-3 px-2.5 text-center"
                            style={{
                              backgroundColor: isSelected ? "var(--dash-accent-bg)" : undefined,
                            }}
                          >
                            {lockedOwnerSafeguard ? (
                              <span
                                title="Locked on for Owner to protect billing & RBAC governance"
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border"
                                style={{
                                  backgroundColor: "var(--dash-green-bg)",
                                  borderColor: "var(--dash-green)",
                                  color: "var(--dash-green)",
                                }}
                                aria-label={`${tier.label}: Protected Allowed`}
                              >
                                <Lock className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={!canManageTeamAndAllKeys || cellBusy}
                                onClick={() => handleMatrixToggleCore(tier, cap.key)}
                                title={
                                  canManageTeamAndAllKeys
                                    ? `Click to ${allowed ? "disable" : "enable"} "${cap.label}" for ${tier.label}`
                                    : "Switch to Owner or Admin to toggle capabilities"
                                }
                                aria-label={`${tier.label} ${cap.label}: ${allowed ? "Allowed" : "Restricted"}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-transform hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed"
                                style={
                                  allowed
                                    ? {
                                        backgroundColor: "var(--dash-green-bg)",
                                        borderColor: "var(--dash-green)",
                                        color: "var(--dash-green)",
                                        opacity: cellBusy ? 0.5 : 1,
                                      }
                                    : {
                                        backgroundColor: "var(--dash-surface-2)",
                                        borderColor: "var(--dash-border)",
                                        color: "var(--dash-text-subtle)",
                                        opacity: cellBusy ? 0.5 : 1,
                                      }
                                }
                              >
                                {allowed ? <Check className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {/* Custom Capabilities Rows */}
                  {data.customCapabilities.map((cap) => {
                    const mcpCount = cap.enforcedOnMcpTools?.length || 0;
                    return (
                      <tr key={cap.id} style={{ borderColor: "var(--dash-border)" }}>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-[13.5px]">{cap.label}</span>
                            <span
                              className="px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase tracking-wider border"
                              style={{
                                backgroundColor: "var(--dash-purple-bg)",
                                borderColor: "var(--dash-purple)",
                                color: "var(--dash-purple)",
                              }}
                            >
                              CUSTOM
                            </span>
                            {mcpCount > 0 && (
                              <span
                                title={`Enforced on MCP tools: ${(cap.enforcedOnMcpTools || []).join(", ")}`}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[9.5px] border"
                                style={{
                                  backgroundColor: "var(--dash-accent-bg)",
                                  borderColor: "var(--dash-accent)",
                                  color: "var(--dash-accent)",
                                }}
                              >
                                <Cpu className="w-2.5 h-2.5" />
                                MCP Gate ({mcpCount.toLocaleString("en-US")})
                              </span>
                            )}
                          </div>
                          <div className="text-[12px] dash-text-subtle leading-snug mt-0.5">
                            {cap.description}
                          </div>
                        </td>

                        {data.permissionTiers.map((tier) => {
                          const allowed = Boolean(tier.customCapabilities?.[cap.key]);
                          const isSelected = actingRole === tier.id;
                          const cellBusy = busyMatrixCell === `custom:${tier.id}:${cap.key}`;
                          return (
                            <td
                              key={`${cap.id}-${tier.id}`}
                              className="py-3 px-2.5 text-center"
                              style={{
                                backgroundColor: isSelected ? "var(--dash-accent-bg)" : undefined,
                              }}
                            >
                              <button
                                type="button"
                                disabled={!canManageTeamAndAllKeys || cellBusy}
                                onClick={() => handleMatrixToggleCustom(tier, cap)}
                                title={
                                  canManageTeamAndAllKeys
                                    ? `Click to ${allowed ? "disable" : "enable"} "${cap.label}" for ${tier.label}`
                                    : "Switch to Owner or Admin to toggle capabilities"
                                }
                                aria-label={`${tier.label} ${cap.label}: ${allowed ? "Allowed" : "Restricted"}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-transform hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed"
                                style={
                                  allowed
                                    ? {
                                        backgroundColor: "var(--dash-green-bg)",
                                        borderColor: "var(--dash-green)",
                                        color: "var(--dash-green)",
                                        opacity: cellBusy ? 0.5 : 1,
                                      }
                                    : {
                                        backgroundColor: "var(--dash-surface-2)",
                                        borderColor: "var(--dash-border)",
                                        color: "var(--dash-text-subtle)",
                                        opacity: cellBusy ? 0.5 : 1,
                                      }
                                }
                              >
                                {allowed ? <Check className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          TAB 2: CUSTOM TEAM MEMBERS
      ====================================================================== */}
      {activeTab === "members" && (
        <div className="space-y-6">
          {/* Add Custom Team Member Card */}
          <section className="dash-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
                  <h2 className="font-display text-[20px] font-semibold">
                    Add Custom Team Member
                  </h2>
                </div>
                <p className="dash-text-muted text-[13.5px]">
                  Assign any built-in or custom permission tier, record job title &amp; department, and
                  optionally override individual capabilities for that specific seat.
                </p>
              </div>
              {!canManageTeamAndAllKeys && (
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-[11.5px]"
                  style={{ backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" }}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Acting as {activeRoleSpec.label}: requires Manage Team &amp; All Keys
                </span>
              )}
            </div>

            <form onSubmit={handleAddMember} className="dash-card-muted p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="add-mem-name" className="block font-mono text-[12px] dash-text-muted">
                    Full Name
                  </label>
                  <input
                    id="add-mem-name"
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Maya Lin"
                    className="dash-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-mem-email" className="block font-mono text-[12px] dash-text-muted">
                    Work Email
                  </label>
                  <input
                    id="add-mem-email"
                    type="email"
                    required
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    placeholder="maya@acme.ai"
                    className="dash-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-mem-title" className="block font-mono text-[12px] dash-text-muted">
                    Custom Job Title
                  </label>
                  <input
                    id="add-mem-title"
                    type="text"
                    value={memberTitle}
                    onChange={(e) => setMemberTitle(e.target.value)}
                    placeholder="e.g., Staff Security Engineer"
                    className="dash-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-mem-dept" className="block font-mono text-[12px] dash-text-muted">
                    Department
                  </label>
                  <input
                    id="add-mem-dept"
                    type="text"
                    value={memberDepartment}
                    onChange={(e) => setMemberDepartment(e.target.value)}
                    placeholder="Engineering"
                    className="dash-input"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {DEPARTMENT_PRESETS.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => setMemberDepartment(dept)}
                        className="px-2 py-0.5 rounded-md font-mono text-[10.5px] border transition-colors"
                        style={{
                          backgroundColor:
                            memberDepartment === dept ? "var(--dash-accent-bg)" : "var(--dash-surface)",
                          borderColor:
                            memberDepartment === dept ? "var(--dash-accent)" : "var(--dash-border)",
                          color:
                            memberDepartment === dept ? "var(--dash-accent)" : "var(--dash-text-muted)",
                        }}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-mem-tier" className="block font-mono text-[12px] dash-text-muted">
                    Assigned Permission Tier
                  </label>
                  <select
                    id="add-mem-tier"
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value as PermissionRole)}
                    className="dash-input cursor-pointer"
                  >
                    {data.permissionTiers.map((tier) => (
                      <option key={tier.id} value={tier.id}>
                        {tier.label} {!isBuiltInTier(tier) ? "(Custom)" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-mem-status" className="block font-mono text-[12px] dash-text-muted">
                    Initial Status
                  </label>
                  <select
                    id="add-mem-status"
                    value={memberStatus}
                    onChange={(e) => setMemberStatus(e.target.value as "active" | "invited")}
                    className="dash-input cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="invited">Invited</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="add-mem-notes" className="block font-mono text-[12px] dash-text-muted">
                  Notes (Optional)
                </label>
                <input
                  id="add-mem-notes"
                  type="text"
                  value={memberNotes}
                  onChange={(e) => setMemberNotes(e.target.value)}
                  placeholder="e.g., On-call security reviewer for production MCP rollouts"
                  className="dash-input"
                />
              </div>

              {/* Expandable Optional Per-Member Capability Overrides */}
              <div
                className="rounded-xl border overflow-hidden"
                style={{ borderColor: "var(--dash-border)", backgroundColor: "var(--dash-surface)" }}
              >
                <button
                  type="button"
                  onClick={() => setMemberOverridesOpen((prev) => !prev)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <span className="font-mono text-[12.5px] font-semibold">
                      Optional Per-Member Capability Overrides
                    </span>
                    {Object.keys(memberOverrides).length > 0 && (
                      <span
                        className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold"
                        style={{
                          backgroundColor: "var(--dash-accent-bg)",
                          color: "var(--dash-accent)",
                        }}
                      >
                        {Object.keys(memberOverrides).length.toLocaleString("en-US")} override
                        {Object.keys(memberOverrides).length === 1 ? "" : "s"} set
                      </span>
                    )}
                  </div>
                  {memberOverridesOpen ? (
                    <ChevronUp className="w-4 h-4 dash-text-muted shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 dash-text-muted shrink-0" />
                  )}
                </button>

                {memberOverridesOpen && (
                  <div
                    className="p-4 border-t"
                    style={{
                      borderColor: "var(--dash-border)",
                      backgroundColor: "var(--dash-surface-2)",
                    }}
                  >
                    {renderOverridesMatrix(memberRole, memberOverrides, setMemberOverrides)}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button type="submit" disabled={addingMember} className="dash-btn-primary">
                  <UserPlus className="w-4 h-4" />
                  {addingMember ? "Adding Member..." : "Add Custom Team Member"}
                </button>
              </div>
            </form>
          </section>

          {/* Team Roster Section */}
          <section className="dash-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
                  <h2 className="font-display text-[20px] font-semibold">Workspace Team Roster</h2>
                </div>
                <p className="dash-text-muted text-[13.5px]">
                  Showing {filteredMembers.length.toLocaleString("en-US")} of{" "}
                  {data.members.length.toLocaleString("en-US")} team members. Switch tiers inline or edit
                  individual profiles &amp; capability overrides.
                </p>
              </div>

              {/* Search & Filters */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                  <Search className="w-4 h-4 dash-text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search name, email, title..."
                    className="dash-input !pl-9 !py-2 !text-[13px]"
                  />
                </div>

                <select
                  aria-label="Filter members by tier"
                  value={memberTierFilter}
                  onChange={(e) => setMemberTierFilter(e.target.value)}
                  className="dash-input !w-auto !py-2 !text-[12.5px] font-mono cursor-pointer"
                >
                  <option value="all">All Tiers</option>
                  {data.permissionTiers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter members by department"
                  value={memberDeptFilter}
                  onChange={(e) => setMemberDeptFilter(e.target.value)}
                  className="dash-input !w-auto !py-2 !text-[12.5px] font-mono cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  {departmentFilterOptions.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Inline Member Editor Panel */}
            {editingMemberId && (
              <form
                onSubmit={handleSaveMemberEdit}
                className="dash-card-muted p-4 sm:p-5 space-y-5 border-2"
                style={{ borderColor: "var(--dash-accent)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <h3 className="font-display text-[17px] font-semibold">
                      Edit Member &amp; Capability Overrides: {editMemberName || editingMemberId}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingMemberId(null)}
                    className="dash-btn-secondary !py-1 !px-2.5 !text-[11.5px]"
                  >
                    <X className="w-3.5 h-3.5" /> Close
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="edit-mem-name" className="block font-mono text-[12px] dash-text-muted">
                      Full Name
                    </label>
                    <input
                      id="edit-mem-name"
                      type="text"
                      required
                      value={editMemberName}
                      onChange={(e) => setEditMemberName(e.target.value)}
                      className="dash-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-mem-email" className="block font-mono text-[12px] dash-text-muted">
                      Work Email
                    </label>
                    <input
                      id="edit-mem-email"
                      type="email"
                      required
                      value={editMemberEmail}
                      onChange={(e) => setEditMemberEmail(e.target.value)}
                      className="dash-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-mem-title" className="block font-mono text-[12px] dash-text-muted">
                      Custom Job Title
                    </label>
                    <input
                      id="edit-mem-title"
                      type="text"
                      value={editMemberTitle}
                      onChange={(e) => setEditMemberTitle(e.target.value)}
                      className="dash-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-mem-dept" className="block font-mono text-[12px] dash-text-muted">
                      Department
                    </label>
                    <input
                      id="edit-mem-dept"
                      type="text"
                      value={editMemberDepartment}
                      onChange={(e) => setEditMemberDepartment(e.target.value)}
                      className="dash-input"
                    />
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {DEPARTMENT_PRESETS.map((dept) => (
                        <button
                          key={dept}
                          type="button"
                          onClick={() => setEditMemberDepartment(dept)}
                          className="px-2 py-0.5 rounded-md font-mono text-[10.5px] border"
                          style={{
                            backgroundColor:
                              editMemberDepartment === dept
                                ? "var(--dash-accent-bg)"
                                : "var(--dash-surface)",
                            borderColor:
                              editMemberDepartment === dept ? "var(--dash-accent)" : "var(--dash-border)",
                            color:
                              editMemberDepartment === dept
                                ? "var(--dash-accent)"
                                : "var(--dash-text-muted)",
                          }}
                        >
                          {dept}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-mem-role" className="block font-mono text-[12px] dash-text-muted">
                      Permission Tier {editingMemberId === "mem_owner_01" && "(Primary Owner Locked)"}
                    </label>
                    <select
                      id="edit-mem-role"
                      disabled={editingMemberId === "mem_owner_01"}
                      value={editMemberRole}
                      onChange={(e) => setEditMemberRole(e.target.value as PermissionRole)}
                      className="dash-input cursor-pointer disabled:opacity-60"
                    >
                      {data.permissionTiers.map((tier) => (
                        <option key={tier.id} value={tier.id}>
                          {tier.label} {!isBuiltInTier(tier) ? "(Custom)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-mem-status" className="block font-mono text-[12px] dash-text-muted">
                      Seat Status
                    </label>
                    <select
                      id="edit-mem-status"
                      value={editMemberStatus}
                      onChange={(e) => setEditMemberStatus(e.target.value as WorkspaceMember["status"])}
                      className="dash-input cursor-pointer"
                    >
                      <option value="active">Active</option>
                      <option value="invited">Invited</option>
                      <option value="suspended" disabled={editingMemberId === "mem_owner_01"}>
                        Suspended
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-mem-notes" className="block font-mono text-[12px] dash-text-muted">
                    Notes
                  </label>
                  <input
                    id="edit-mem-notes"
                    type="text"
                    value={editMemberNotes}
                    onChange={(e) => setEditMemberNotes(e.target.value)}
                    placeholder="Operational notes or escalation scope"
                    className="dash-input"
                  />
                </div>

                {/* Tri-state capability overrides with live effective result */}
                <div className="space-y-2.5">
                  <div className="font-mono text-[12px] uppercase tracking-wider dash-text-muted">
                    Per-Member Capability Overrides (Inherit from Tier / Force Allow / Force Deny)
                  </div>
                  {renderOverridesMatrix(editMemberRole, editMemberOverrides, setEditMemberOverrides)}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingMemberId(null)}
                    className="dash-btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={savingMember} className="dash-btn-primary">
                    <Check className="w-4 h-4" />
                    {savingMember ? "Saving Member..." : "Save Member & Overrides"}
                  </button>
                </div>
              </form>
            )}

            {/* Roster List Cards */}
            <div className="space-y-3">
              {filteredMembers.length === 0 ? (
                <div className="dash-card-muted p-6 text-center font-mono text-[13px] dash-text-muted">
                  No team members match your current filters.
                </div>
              ) : (
                filteredMembers.map((m) => {
                  const tierSpec = resolveRoleSpec(m.role);
                  const isBusy = busyMemberId === m.id;
                  const isPrimaryOwner = m.id === "mem_owner_01";
                  const overrideCounts = getOverrideSummary(m.capabilityOverrides);
                  const isBeingEdited = editingMemberId === m.id;

                  return (
                    <div
                      key={m.id}
                      className="dash-card-muted p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border transition-colors"
                      style={{
                        borderColor: isBeingEdited ? "var(--dash-accent)" : "var(--dash-border)",
                      }}
                    >
                      {/* Left: Identity, Title, Department, Status & Override Pills */}
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-mono text-[12.5px] font-bold border shrink-0"
                          style={getTierBadgeStyle(tierSpec.badgeColor, isLight)}
                        >
                          {getMemberInitials(m.name)}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-[15.5px] font-semibold">{m.name}</span>
                            <span
                              className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold capitalize"
                              style={getStatusBadgeStyle(m.status)}
                            >
                              {m.status}
                            </span>
                            {m.department && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10.5px] border"
                                style={{
                                  backgroundColor: "var(--dash-surface)",
                                  borderColor: "var(--dash-border)",
                                  color: "var(--dash-text-muted)",
                                }}
                              >
                                <Building2 className="w-3 h-3" /> {m.department}
                              </span>
                            )}
                            {overrideCounts.allowed > 0 && (
                              <span
                                className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold"
                                style={{
                                  backgroundColor: "var(--dash-green-bg)",
                                  color: "var(--dash-green)",
                                }}
                              >
                                +{overrideCounts.allowed.toLocaleString("en-US")} Allowed
                              </span>
                            )}
                            {overrideCounts.denied > 0 && (
                              <span
                                className="px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold"
                                style={{
                                  backgroundColor: "var(--dash-red-bg)",
                                  color: "var(--dash-red)",
                                }}
                              >
                                -{overrideCounts.denied.toLocaleString("en-US")} Denied
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] dash-text-muted">
                            <span className="font-mono text-[12px]">{m.email}</span>
                            {m.title && (
                              <span className="inline-flex items-center gap-1">
                                <Briefcase className="w-3.5 h-3.5 dash-text-subtle" /> {m.title}
                              </span>
                            )}
                            <span className="font-mono text-[11.5px] dash-text-subtle">
                              Joined {formatDate(m.addedAt)}
                            </span>
                          </div>

                          {m.notes && (
                            <p className="text-[12px] dash-text-subtle leading-snug">{m.notes}</p>
                          )}
                        </div>
                      </div>

                      {/* Right: Inline Tier Dropdown + Edit + Remove */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1.5">
                          <label htmlFor={`roster-tier-${m.id}`} className="sr-only">
                            Permission tier for {m.name}
                          </label>
                          <select
                            id={`roster-tier-${m.id}`}
                            value={m.role}
                            disabled={isBusy || isPrimaryOwner}
                            onChange={(e) =>
                              handleUpdateMemberRole(m.id, e.target.value as PermissionRole, m.name)
                            }
                            className="dash-input !py-1.5 !px-2.5 !text-[12px] font-mono !w-auto min-w-[165px] cursor-pointer disabled:opacity-65"
                          >
                            {data.permissionTiers.map((tier) => (
                              <option key={tier.id} value={tier.id}>
                                {tier.label} {!isBuiltInTier(tier) ? "(Custom)" : ""}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditMember(m)}
                          className="dash-btn-secondary !py-1.5 !px-2.5 !text-[11.5px]"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit &amp; Overrides
                        </button>

                        {isPrimaryOwner ? (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[11px] border"
                            style={getTierBadgeStyle("emerald", isLight)}
                          >
                            <Lock className="w-3 h-3" /> Primary Owner
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRemoveMember(m.id, m.name)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] border transition-colors disabled:opacity-50"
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
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          TAB 3: CUSTOM CAPABILITIES
      ====================================================================== */}
      {activeTab === "capabilities" && (
        <div className="space-y-6">
          {/* Create Custom Capability Card */}
          <section className="dash-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
                  <h2 className="font-display text-[20px] font-semibold">
                    Create Custom Capability &amp; MCP Tool Gate
                  </h2>
                </div>
                <p className="dash-text-muted text-[13.5px]">
                  Define fine-grained permissions for your organization — optionally bind them to live
                  Cloud MCP tools so unauthorized API keys are blocked server-side.
                </p>
              </div>
              {!canManageTeamAndAllKeys && (
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-[11.5px]"
                  style={{ backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" }}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Acting as {activeRoleSpec.label}: requires Manage Team &amp; All Keys
                </span>
              )}
            </div>

            <form onSubmit={handleCreateCapability} className="dash-card-muted p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="cap-label" className="block font-mono text-[12px] dash-text-muted">
                    Capability Name
                  </label>
                  <input
                    id="cap-label"
                    type="text"
                    required
                    value={capLabel}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCapLabel(val);
                      if (!capKeyManual) {
                        setCapKey(makeCapabilitySlug(val));
                      }
                    }}
                    placeholder="e.g., Approve Refunds Over $5K"
                    className="dash-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="cap-key" className="block font-mono text-[12px] dash-text-muted">
                      Slug Key
                    </label>
                    {capKeyManual && (
                      <button
                        type="button"
                        onClick={() => {
                          setCapKeyManual(false);
                          setCapKey(makeCapabilitySlug(capLabel));
                        }}
                        className="font-mono text-[10.5px] underline"
                        style={{ color: "var(--dash-accent)" }}
                      >
                        Auto-sync
                      </button>
                    )}
                  </div>
                  <input
                    id="cap-key"
                    type="text"
                    value={capKey}
                    onChange={(e) => {
                      setCapKeyManual(true);
                      setCapKey(e.target.value);
                    }}
                    placeholder="cap_approve_refunds_5k"
                    className="dash-input font-mono text-[13px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cap-category" className="block font-mono text-[12px] dash-text-muted">
                    Category
                  </label>
                  <select
                    id="cap-category"
                    value={capCategory}
                    onChange={(e) => setCapCategory(e.target.value as CustomCapabilityCategory)}
                    className="dash-input cursor-pointer"
                  >
                    {CAPABILITY_CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cap-risk" className="block font-mono text-[12px] dash-text-muted">
                    Risk Level
                  </label>
                  <select
                    id="cap-risk"
                    value={capRiskLevel}
                    onChange={(e) =>
                      setCapRiskLevel(e.target.value as CustomCapabilitySpec["riskLevel"])
                    }
                    className="dash-input cursor-pointer"
                  >
                    {RISK_LEVEL_OPTIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cap-desc" className="block font-mono text-[12px] dash-text-muted">
                  Plain-English Description
                </label>
                <input
                  id="cap-desc"
                  type="text"
                  value={capDescription}
                  onChange={(e) => setCapDescription(e.target.value)}
                  placeholder="Describe what action or workflow this capability authorizes."
                  className="dash-input"
                />
              </div>

              {/* Optional MCP Tool Gate Binding */}
              <div
                className="p-4 rounded-xl border space-y-2.5"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4" style={{ color: "var(--dash-accent)" }} />
                    <span className="font-mono text-[12px] font-semibold">
                      Optional MCP Tool Gate Binding ({capMcpTools.length.toLocaleString("en-US")} selected)
                    </span>
                  </div>
                  {capMcpTools.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCapMcpTools([])}
                      className="font-mono text-[11px] underline dash-text-subtle"
                    >
                      Clear selection
                    </button>
                  )}
                </div>
                <p className="text-[12px] dash-text-subtle leading-snug">
                  Any scoped MCP API key whose permission tier lacks this capability will be automatically
                  blocked by <span className="font-mono">/api/mcp</span> when calling the bound tools below.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {MCP_ENFORCEABLE_TOOLS.map((tool) => {
                    const selected = capMcpTools.includes(tool.id);
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() =>
                          setCapMcpTools((prev) =>
                            prev.includes(tool.id)
                              ? prev.filter((id) => id !== tool.id)
                              : [...prev, tool.id]
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] border transition-colors inline-flex items-center gap-1.5"
                        style={
                          selected
                            ? {
                                backgroundColor: "var(--dash-accent-bg)",
                                borderColor: "var(--dash-accent)",
                                color: "var(--dash-accent)",
                              }
                            : {
                                backgroundColor: "var(--dash-surface-2)",
                                borderColor: "var(--dash-border)",
                                color: "var(--dash-text-muted)",
                              }
                        }
                      >
                        {selected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3 h-3" />}
                        <span>{tool.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Initial Enabled Tiers */}
              <div className="space-y-2">
                <div className="font-mono text-[12px] dash-text-muted">
                  Initial Enabled Tiers (Owner is always enabled)
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.permissionTiers.map((tier) => {
                    const isOwner = tier.id === "owner";
                    const checked = isOwner || Boolean(capEnabledTiers[tier.id]);
                    return (
                      <label
                        key={tier.id}
                        className={`px-3 py-1.5 rounded-xl font-mono text-[12px] border inline-flex items-center gap-2 transition-colors ${
                          isOwner ? "cursor-not-allowed" : "cursor-pointer"
                        }`}
                        style={
                          checked
                            ? getTierBadgeStyle(tier.badgeColor, isLight)
                            : {
                                backgroundColor: "var(--dash-surface)",
                                borderColor: "var(--dash-border)",
                                color: "var(--dash-text-muted)",
                              }
                        }
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={isOwner}
                          onChange={(e) =>
                            setCapEnabledTiers((prev) => ({ ...prev, [tier.id]: e.target.checked }))
                          }
                        />
                        <span>{tier.label}</span>
                        {isOwner && <Lock className="w-3 h-3" />}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button type="submit" disabled={creatingCap} className="dash-btn-primary">
                  <Plus className="w-4 h-4" />
                  {creatingCap ? "Creating Capability..." : "Create Custom Capability"}
                </button>
              </div>
            </form>
          </section>

          {/* Active Custom Capabilities List */}
          <section className="dash-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
                  <h2 className="font-display text-[20px] font-semibold">
                    Active Custom Capabilities ({data.customCapabilities.length.toLocaleString("en-US")})
                  </h2>
                </div>
                <p className="dash-text-muted text-[13.5px]">
                  Click any tier pill directly on a capability card to grant or revoke it live, or edit
                  its MCP tool bindings.
                </p>
              </div>
            </div>

            {data.customCapabilities.length === 0 ? (
              <div className="dash-card-muted p-6 text-center font-mono text-[13px] dash-text-muted">
                No custom capabilities defined yet. Create your first workspace capability above.
              </div>
            ) : (
              <div className="space-y-4">
                {data.customCapabilities.map((cap) => {
                  const isEditing = editingCapId === cap.id;
                  const isConfirmingDel = confirmDeleteCapId === cap.id;
                  const isBusyDel = busyCapId === cap.id;
                  const mcpTools = cap.enforcedOnMcpTools || [];

                  return (
                    <div
                      key={cap.id}
                      className="dash-card-muted p-4 sm:p-5 space-y-4 border"
                      style={{
                        borderColor: isEditing ? "var(--dash-accent)" : "var(--dash-border)",
                      }}
                    >
                      {isEditing ? (
                        <form onSubmit={handleSaveCapabilityEdit} className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display text-[16px] font-semibold">
                              Editing Capability: <span className="font-mono text-[13px]">{cap.key}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingCapId(null)}
                              className="dash-btn-secondary !py-1 !px-2.5 !text-[11.5px]"
                            >
                              <X className="w-3.5 h-3.5" /> Cancel
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                            <div className="space-y-1">
                              <label className="block font-mono text-[11.5px] dash-text-muted">
                                Label
                              </label>
                              <input
                                type="text"
                                required
                                value={editCapLabel}
                                onChange={(e) => setEditCapLabel(e.target.value)}
                                className="dash-input"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block font-mono text-[11.5px] dash-text-muted">
                                Category
                              </label>
                              <select
                                value={editCapCategory}
                                onChange={(e) =>
                                  setEditCapCategory(e.target.value as CustomCapabilityCategory)
                                }
                                className="dash-input cursor-pointer"
                              >
                                {CAPABILITY_CATEGORY_OPTIONS.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="block font-mono text-[11.5px] dash-text-muted">
                                Risk Level
                              </label>
                              <select
                                value={editCapRiskLevel}
                                onChange={(e) =>
                                  setEditCapRiskLevel(
                                    e.target.value as CustomCapabilitySpec["riskLevel"]
                                  )
                                }
                                className="dash-input cursor-pointer"
                              >
                                {RISK_LEVEL_OPTIONS.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="block font-mono text-[11.5px] dash-text-muted">
                              Description
                            </label>
                            <input
                              type="text"
                              value={editCapDescription}
                              onChange={(e) => setEditCapDescription(e.target.value)}
                              className="dash-input"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="font-mono text-[11.5px] dash-text-muted">
                              Bound MCP Tools ({editCapMcpTools.length.toLocaleString("en-US")})
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {MCP_ENFORCEABLE_TOOLS.map((tool) => {
                                const selected = editCapMcpTools.includes(tool.id);
                                return (
                                  <button
                                    key={tool.id}
                                    type="button"
                                    onClick={() =>
                                      setEditCapMcpTools((prev) =>
                                        prev.includes(tool.id)
                                          ? prev.filter((id) => id !== tool.id)
                                          : [...prev, tool.id]
                                      )
                                    }
                                    className="px-2.5 py-1 rounded-lg font-mono text-[11px] border inline-flex items-center gap-1"
                                    style={
                                      selected
                                        ? {
                                            backgroundColor: "var(--dash-accent-bg)",
                                            borderColor: "var(--dash-accent)",
                                            color: "var(--dash-accent)",
                                          }
                                        : {
                                            backgroundColor: "var(--dash-surface)",
                                            borderColor: "var(--dash-border)",
                                            color: "var(--dash-text-muted)",
                                          }
                                    }
                                  >
                                    {selected ? (
                                      <Check className="w-3 h-3" />
                                    ) : (
                                      <Plus className="w-3 h-3" />
                                    )}
                                    {tool.id}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCapId(null)}
                              className="dash-btn-secondary !py-1.5 !px-3"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={savingCap}
                              className="dash-btn-primary !py-1.5 !px-3"
                            >
                              <Check className="w-4 h-4" />
                              {savingCap ? "Saving..." : "Save Capability"}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display text-[16px] font-semibold">
                                  {cap.label}
                                </span>
                                <code
                                  className="px-2 py-0.5 rounded-md font-mono text-[11.5px] border"
                                  style={{
                                    backgroundColor: "var(--dash-surface)",
                                    borderColor: "var(--dash-border)",
                                    color: "var(--dash-accent)",
                                  }}
                                >
                                  {cap.key}
                                </code>
                                <span
                                  className="px-2 py-0.5 rounded-md font-mono text-[10.5px] border"
                                  style={{
                                    backgroundColor: "var(--dash-surface)",
                                    borderColor: "var(--dash-border)",
                                    color: "var(--dash-text-muted)",
                                  }}
                                >
                                  {getCategoryLabel(cap.category)}
                                </span>
                                <span
                                  className="px-2 py-0.5 rounded-full font-mono text-[10.5px] uppercase font-semibold border"
                                  style={getRiskBadgeStyle(cap.riskLevel)}
                                >
                                  {cap.riskLevel} risk
                                </span>
                              </div>

                              <p className="text-[13px] dash-text-muted leading-relaxed">
                                {cap.description}
                              </p>

                              {/* Bound MCP Tools */}
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                <span className="font-mono text-[11px] dash-text-subtle mr-1">
                                  MCP Tool Gates:
                                </span>
                                {mcpTools.length === 0 ? (
                                  <span className="font-mono text-[11px] dash-text-subtle">
                                    None bound (workspace policy capability)
                                  </span>
                                ) : (
                                  mcpTools.map((toolId) => (
                                    <span
                                      key={toolId}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] border"
                                      style={{
                                        backgroundColor: "var(--dash-accent-bg)",
                                        borderColor: "var(--dash-accent)",
                                        color: "var(--dash-accent)",
                                      }}
                                    >
                                      <Cpu className="w-3 h-3" /> {toolId}
                                    </span>
                                  ))
                                )}
                              </div>
                            </div>

                            {/* Edit / Delete Buttons */}
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditCapability(cap)}
                                className="dash-btn-secondary !py-1.5 !px-2.5 !text-[11.5px]"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit
                              </button>

                              {isConfirmingDel ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteCapId(null)}
                                    className="dash-btn-secondary !py-1.5 !px-2.5 !text-[11.5px]"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusyDel}
                                    onClick={() => handleDeleteCapability(cap)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] font-semibold border"
                                    style={{
                                      backgroundColor: "var(--dash-red-bg)",
                                      borderColor: "var(--dash-red)",
                                      color: "var(--dash-red)",
                                    }}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    {isBusyDel ? "Deleting..." : "Confirm Delete"}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCapId(cap.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono text-[11.5px] border"
                                  style={{
                                    backgroundColor: "var(--dash-red-bg)",
                                    borderColor: "var(--dash-red)",
                                    color: "var(--dash-red)",
                                  }}
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Delete
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Inline Tier Toggle Pills */}
                          <div
                            className="pt-3 border-t space-y-2"
                            style={{ borderColor: "var(--dash-border)" }}
                          >
                            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
                              Granted on Permission Tiers (click pill to toggle)
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {data.permissionTiers.map((tier) => {
                                const enabled = Boolean(tier.customCapabilities?.[cap.key]);
                                const isToggling = busyCapTierToggle === `${cap.id}:${tier.id}`;
                                return (
                                  <button
                                    key={tier.id}
                                    type="button"
                                    disabled={isToggling}
                                    onClick={() => handleToggleCapOnTierCard(cap, tier)}
                                    className="px-2.5 py-1 rounded-full font-mono text-[11.5px] font-medium border transition-all inline-flex items-center gap-1.5 disabled:opacity-50"
                                    style={
                                      enabled
                                        ? getTierBadgeStyle(tier.badgeColor, isLight)
                                        : {
                                            backgroundColor: "var(--dash-surface)",
                                            borderColor: "var(--dash-border)",
                                            color: "var(--dash-text-subtle)",
                                          }
                                    }
                                    title={`Click to ${enabled ? "revoke" : "grant"} "${cap.label}" on ${tier.label}`}
                                  >
                                    {enabled ? (
                                      <Check className="w-3.5 h-3.5" />
                                    ) : (
                                      <Minus className="w-3.5 h-3.5" />
                                    )}
                                    <span>{tier.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* =====================================================================
          TAB 4: SCOPED API KEYS
      ====================================================================== */}
      {activeTab === "keys" && (
        <section className="dash-card p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5" style={{ color: "var(--dash-accent)" }} />
                <h2 className="font-display text-[20px] font-semibold">
                  Scoped Workspace API Keys (Built-in &amp; Custom Tiers)
                </h2>
              </div>
              <p className="dash-text-muted text-[13.5px]">
                Mint separate <span className="font-mono text-[12.5px]">nx_live_*</span> keys for laptops,
                Antigravity IDE, Cursor, CI bots, or external auditors scoped to ANY built-in or custom
                permission tier.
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
                  Acting as {activeRoleSpec.label}: server will reject key minting (403)
                </span>
              )}
              {canCreateOwnKey && !canManageTeamAndAllKeys && isSelectedKeyTierPrivileged && (
                <span
                  className="inline-flex items-center gap-1.5 font-mono text-[11.5px] px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: "var(--dash-amber-bg)", color: "var(--dash-amber)" }}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Minting &ldquo;{selectedKeyTierSpec.label}&rdquo; keys requires Manage Team &amp; All Keys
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
                  placeholder="e.g., Antigravity Laptop, Security CI"
                  className="dash-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-key-role" className="block font-mono text-[12px] dash-text-muted">
                  Permission Tier (Built-in &amp; Custom)
                </label>
                <select
                  id="new-key-role"
                  value={keyRole}
                  onChange={(e) => handleKeyRoleChange(e.target.value as PermissionRole)}
                  className="dash-input cursor-pointer"
                >
                  {data.permissionTiers.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.label} {!isBuiltInTier(tier) ? "(Custom)" : ""} — $
                      {(tier.defaultMonthlySpendCapUsd ?? 1000).toLocaleString("en-US")}/mo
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

          {/* Newly Created Key Reveal Box */}
          {newlyCreatedKey && (() => {
            const mintedTier = resolveRoleSpec(newlyCreatedKey.role);
            return (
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
                    <span
                      className="font-display text-[16px] font-semibold"
                      style={{ color: "var(--dash-text)" }}
                    >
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
                    onClick={() =>
                      copyToClipboard(newlyCreatedKey.key, `new_${newlyCreatedKey.id}`, "Full API key")
                    }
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
                    <span>Tier: {mintedTier.label}</span>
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
            );
          })()}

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
                const keyTier = resolveRoleSpec(k.role);

                return (
                  <div
                    key={k.id}
                    className="dash-card-muted p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    style={{ opacity: k.revoked ? 0.65 : 1 }}
                  >
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-[15.5px] font-semibold truncate">
                          {k.name}
                        </span>
                        <span
                          className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border"
                          style={getTierBadgeStyle(keyTier.badgeColor, isLight)}
                        >
                          {keyTier.label}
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
                          onClick={() =>
                            setRevealedKeys((prev) => ({ ...prev, [k.id]: !prev[k.id] }))
                          }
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
                              <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />{" "}
                              Copied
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
      )}

      {/* =====================================================================
          TAB 5: BYOK LLM PROVIDERS (GEMINI, CLAUDE, OPENAI / CODEX, GROK & MORE)
      ====================================================================== */}
      {activeTab === "llm_providers" && (
        <section aria-label="Connected LLM Providers">
          <LlmProvidersPanel />
        </section>
      )}
    </div>
  );
}
