"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Pause,
  Play,
  PlugZap,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { useDashboard } from "./DashboardContext";
import {
  LLM_PROVIDER_CATALOG,
  type LlmProviderCatalogSpec,
  type LlmProviderId,
} from "@/lib/platform-types";

function formatUsd(val: number): string {
  return `$${val.toLocaleString("en-US", {
    minimumFractionDigits: val > 0 && val < 0.01 ? 4 : 2,
    maximumFractionDigits: val > 0 && val < 0.01 ? 4 : 2,
  })}`;
}

export function LlmProvidersPanel({ compact = false }: { compact?: boolean }) {
  const { data, postAction, showToast } = useDashboard();

  const [editingId, setEditingId] = useState<LlmProviderId | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [baseUrlInput, setBaseUrlInput] = useState("");
  const [savingId, setSavingId] = useState<LlmProviderId | null>(null);
  const [testingId, setTestingId] = useState<LlmProviderId | null>(null);
  const [lastMessage, setLastMessage] = useState<Record<string, { ok: boolean; text: string }>>({});

  const connectedMap = useMemo(() => {
    const map = new Map<LlmProviderId, (typeof data.llmProviders)[number]>();
    data.llmProviders.forEach((p) => map.set(p.id, p));
    return map;
  }, [data.llmProviders]);

  const connectedCount = data.llmProviders.filter((p) => p.enabled).length;
  const routingPlan = data.routingPlan;

  const openEditor = (spec: LlmProviderCatalogSpec) => {
    const existing = connectedMap.get(spec.id);
    if (editingId === spec.id) {
      setEditingId(null);
      return;
    }
    setEditingId(spec.id);
    setApiKeyInput("");
    setModelInput(existing?.defaultModel || spec.defaultModel);
    setBaseUrlInput(existing?.baseUrl || spec.defaultBaseUrl);
  };

  const handleConnect = async (spec: LlmProviderCatalogSpec, verifyNow: boolean) => {
    const existing = connectedMap.get(spec.id);
    if (spec.requiresKey && !apiKeyInput.trim() && !existing) {
      showToast(`Paste your ${spec.name} key (${spec.keyPrefixHint}) first.`, "err");
      return;
    }
    setSavingId(spec.id);
    const res = await postAction<{
      testResult?: { verified: boolean; message: string; latencyMs: number };
    }>("connect_llm_provider", {
      providerId: spec.id,
      apiKey: apiKeyInput.trim(),
      defaultModel: modelInput || spec.defaultModel,
      baseUrl: baseUrlInput.trim() || spec.defaultBaseUrl,
      verifyNow,
    });
    setSavingId(null);

    if (res.ok) {
      const tr = res.data?.testResult;
      setLastMessage((prev) => ({
        ...prev,
        [spec.id]: {
          ok: Boolean(tr?.verified ?? true),
          text: tr?.message || `${spec.name} linked.`,
        },
      }));
      showToast(
        tr?.verified
          ? `${spec.name} verified & ready for live swarms!`
          : `${spec.name} saved to your workspace BYOK vault.`
      );
      setApiKeyInput("");
      setEditingId(null);
    }
  };

  const handleRetest = async (id: LlmProviderId, label: string) => {
    setTestingId(id);
    const res = await postAction<{ testResult?: { verified: boolean; message: string } }>(
      "test_llm_provider",
      { providerId: id }
    );
    setTestingId(null);
    if (res.ok && res.data?.testResult) {
      setLastMessage((prev) => ({
        ...prev,
        [id]: { ok: res.data!.testResult!.verified, text: res.data!.testResult!.message },
      }));
      showToast(
        res.data.testResult.verified ? `${label} live connection verified!` : res.data.testResult.message,
        res.data.testResult.verified ? "ok" : "err"
      );
    }
  };

  const handleToggle = async (id: LlmProviderId) => {
    const res = await postAction("toggle_llm_provider", { providerId: id });
    if (res.ok) showToast("Provider active state updated.");
  };

  const handleRemove = async (id: LlmProviderId, label: string) => {
    const res = await postAction("remove_llm_provider", { providerId: id });
    if (res.ok) {
      showToast(`Disconnected ${label}.`);
      if (editingId === id) setEditingId(null);
    }
  };

  return (
    <div className="dash-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              <PlugZap className="w-3.5 h-3.5" /> BYOK LLM Vault
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: connectedCount > 0 ? "var(--dash-green-bg)" : "var(--dash-amber-bg)",
                color: connectedCount > 0 ? "var(--dash-green)" : "var(--dash-amber)",
              }}
            >
              {connectedCount > 0
                ? `${connectedCount} Provider${connectedCount === 1 ? "" : "s"} Connected`
                : "Link Gemini, Claude or Codex API Key"}
            </span>
          </div>
          <h2 className="text-[19px] sm:text-[21px] font-semibold tracking-tight">
            Connect Your LLM APIs (Gemini, Claude, OpenAI / Codex, Grok &amp; More)
          </h2>
          <p className="text-[13.5px] dash-text-muted max-w-3xl leading-relaxed">
            <strong>Connect as many LLM API keys as possible.</strong> Giving Nexos access to multiple providers (for
            example Gemini + Claude + OpenAI/Codex or DeepSeek) unlocks more models for dynamic routing so easy turns
            use ultra-low-cost models while flagship models run only when needed. If you link 1 provider, routing stays
            strictly inside that provider&apos;s models.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-[12px] font-mono shrink-0"
          style={{
            backgroundColor: "var(--dash-surface-2)",
            borderColor: "var(--dash-border)",
            color: "var(--dash-text-muted)",
          }}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: "var(--dash-green)" }} />
          <span>Masked server-side BYOK storage</span>
        </div>
      </div>

      {/* Strict Connected-Provider-Only Live LLM Routing Showcase */}
      <div
        className="rounded-xl p-4 border space-y-3"
        style={{
          backgroundColor:
            routingPlan.advisoryLevel === "multi"
              ? "var(--dash-green-bg)"
              : routingPlan.advisoryLevel === "single"
              ? "var(--dash-accent-bg)"
              : "var(--dash-amber-bg)",
          borderColor:
            routingPlan.advisoryLevel === "multi"
              ? "var(--dash-green)"
              : routingPlan.advisoryLevel === "single"
              ? "var(--dash-accent)"
              : "var(--dash-amber)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles
              className="w-4 h-4 shrink-0"
              style={{
                color:
                  routingPlan.advisoryLevel === "multi"
                    ? "var(--dash-green)"
                    : routingPlan.advisoryLevel === "single"
                    ? "var(--dash-accent)"
                    : "var(--dash-amber)",
              }}
            />
            <span className="font-mono text-[12.5px] font-semibold">{routingPlan.advisoryTitle}</span>
          </div>
          {routingPlan.connectedProviderCount > 0 && (
            <span
              className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--dash-surface)",
                color: "var(--dash-text)",
              }}
            >
              Est. -{routingPlan.estimatedSavingsPct}% token spend · {routingPlan.allAvailableModels.length} active models
            </span>
          )}
        </div>

        <p className="text-[12.5px] leading-relaxed" style={{ color: "var(--dash-text)" }}>
          {routingPlan.advisoryText}
        </p>

        {routingPlan.tiers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
            {routingPlan.tiers.map((slot) => (
              <div
                key={slot.tier}
                className="rounded-xl p-3 border"
                style={{
                  backgroundColor: "var(--dash-surface)",
                  borderColor: "var(--dash-border)",
                }}
              >
                <div className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                  {slot.tierLabel}
                </div>
                <div className="mt-1 font-semibold text-[13.5px] truncate">{slot.model.modelId}</div>
                <div className="mt-0.5 flex items-center justify-between text-[11.5px] font-mono dash-text-muted">
                  <span>{slot.model.providerShortName}</span>
                  <span>
                    ${slot.model.inputPer1M}/${slot.model.outputPer1M} /1M
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Provider Cards Grid */}
      <div className={`grid grid-cols-1 ${compact ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2 xl:grid-cols-3"} gap-3.5`}>
        {LLM_PROVIDER_CATALOG.map((spec) => {
          const connected = connectedMap.get(spec.id);
          const isEditing = editingId === spec.id;
          const feedback = lastMessage[spec.id];

          return (
            <div
              key={spec.id}
              className="dash-card-muted p-4 flex flex-col justify-between gap-3.5 transition-all"
              style={{
                borderColor: connected?.enabled
                  ? connected.verified
                    ? "var(--dash-green)"
                    : "var(--dash-accent)"
                  : "var(--dash-border)",
              }}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[15px] font-semibold leading-tight">{spec.name}</h3>
                    </div>
                    <p className="text-[12.5px] dash-text-muted mt-1 leading-snug">{spec.tagline}</p>
                  </div>

                  {connected ? (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold shrink-0"
                      style={{
                        backgroundColor: !connected.enabled
                          ? "var(--dash-surface)"
                          : connected.verified
                          ? "var(--dash-green-bg)"
                          : "var(--dash-accent-bg)",
                        color: !connected.enabled
                          ? "var(--dash-text-subtle)"
                          : connected.verified
                          ? "var(--dash-green)"
                          : "var(--dash-accent)",
                      }}
                    >
                      {connected.enabled ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          {connected.verified ? "Verified" : "Linked"}
                        </>
                      ) : (
                        "Paused"
                      )}
                    </span>
                  ) : (
                    <span
                      className="px-2 py-0.5 rounded-full font-mono text-[10.5px] shrink-0"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        color: "var(--dash-text-subtle)",
                      }}
                    >
                      Not linked
                    </span>
                  )}
                </div>

                {connected && (
                  <div
                    className="rounded-lg p-2.5 border font-mono text-[11.5px] space-y-1"
                    style={{
                      backgroundColor: "var(--dash-surface)",
                      borderColor: "var(--dash-border)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="dash-text-subtle">Key:</span>
                      <span className="truncate font-medium">{connected.apiKeyPreview}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="dash-text-subtle">Model:</span>
                      <span className="truncate" style={{ color: "var(--dash-accent)" }}>
                        {connected.defaultModel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="dash-text-subtle">Live Calls / Spend:</span>
                      <span>
                        {connected.totalCalls.toLocaleString("en-US")} · {formatUsd(connected.monthlySpendUsd)}
                      </span>
                    </div>
                  </div>
                )}

                {feedback && (
                  <div
                    className="rounded-lg px-2.5 py-2 text-[11.5px] font-mono border"
                    style={{
                      backgroundColor: feedback.ok ? "var(--dash-green-bg)" : "var(--dash-amber-bg)",
                      borderColor: feedback.ok ? "var(--dash-green)" : "var(--dash-amber)",
                      color: feedback.ok ? "var(--dash-green)" : "var(--dash-amber)",
                    }}
                  >
                    {feedback.text}
                  </div>
                )}

                {isEditing && (
                  <div
                    className="rounded-xl p-3 border space-y-2.5"
                    style={{
                      backgroundColor: "var(--dash-surface)",
                      borderColor: "var(--dash-accent)",
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11.5px] font-mono font-medium">
                          {spec.requiresKey ? "API Key" : "API Key (Optional for local)"}
                        </label>
                        <a
                          href={spec.docsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-mono hover:underline"
                          style={{ color: "var(--dash-accent)" }}
                        >
                          Get Key <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <input
                        type="password"
                        value={apiKeyInput}
                        onChange={(e) => setApiKeyInput(e.target.value)}
                        placeholder={connected ? `Leave blank to keep ${connected.apiKeyPreview}` : spec.keyPrefixHint}
                        className="dash-input font-mono text-[12.5px] py-2"
                        autoComplete="off"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-mono font-medium mb-1">Default Model</label>
                      <select
                        value={modelInput}
                        onChange={(e) => setModelInput(e.target.value)}
                        className="dash-input font-mono text-[12px] py-2"
                      >
                        {spec.models.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label} (${m.inputPer1M}/${m.outputPer1M} per 1M)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-mono font-medium mb-1">Base URL</label>
                      <input
                        type="text"
                        value={baseUrlInput}
                        onChange={(e) => setBaseUrlInput(e.target.value)}
                        className="dash-input font-mono text-[12px] py-2"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={savingId === spec.id}
                        onClick={() => handleConnect(spec, true)}
                        className="dash-btn-primary py-1.5 px-3 text-[12px] flex-1"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        {savingId === spec.id ? "Verifying..." : "Save & Verify Live"}
                      </button>
                      <button
                        type="button"
                        disabled={savingId === spec.id}
                        onClick={() => handleConnect(spec, false)}
                        className="dash-btn-secondary py-1.5 px-2.5 text-[11.5px]"
                      >
                        Save Only
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Card footer buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t" style={{ borderColor: "var(--dash-border)" }}>
                <button
                  type="button"
                  onClick={() => openEditor(spec)}
                  className={connected ? "dash-btn-secondary py-1.5 px-3 text-[12px] flex-1" : "dash-btn-primary py-1.5 px-3 text-[12px] flex-1"}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  {isEditing ? "Close" : connected ? "Update Key / Model" : `Connect ${spec.shortName}`}
                </button>

                {connected && (
                  <>
                    <button
                      type="button"
                      disabled={testingId === spec.id}
                      onClick={() => handleRetest(spec.id, spec.shortName)}
                      title="Test live API key against provider endpoint"
                      className="dash-btn-secondary py-1.5 px-2.5 text-[12px]"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${testingId === spec.id ? "animate-spin" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggle(spec.id)}
                      title={connected.enabled ? "Pause provider routing" : "Enable provider routing"}
                      className="dash-btn-secondary py-1.5 px-2.5 text-[12px]"
                    >
                      {connected.enabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(spec.id, spec.name)}
                      title="Disconnect API key"
                      className="dash-btn-secondary py-1.5 px-2.5 text-[12px]"
                      style={{ color: "var(--dash-red)" }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {connectedCount === 0 && (
        <div
          className="rounded-xl px-4 py-3 border text-[12.5px] flex items-center gap-2.5"
          style={{
            backgroundColor: "var(--dash-surface-2)",
            borderColor: "var(--dash-border)",
            color: "var(--dash-text-muted)",
          }}
        >
          <Sparkles className="w-4 h-4 shrink-0" style={{ color: "var(--dash-accent)" }} />
          <span>
            Tip: Connect at least one provider (Gemini, Claude, or OpenAI / Codex) so live swarm steering, real-time
            dashboard chat, and editor-invoked agents execute directly against your LLM of choice with real token metering.
          </span>
        </div>
      )}
    </div>
  );
}
