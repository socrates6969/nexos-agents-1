import {
  LLM_PROVIDER_CATALOG,
  type ConnectedLlmProvider,
  type ConnectedLlmRoutingPlan,
  type LlmProviderId,
  type PublicConnectedLlmProvider,
  type ProviderRoutingTierSlot,
  type RoutedModelOption,
} from "./platform-types";

export interface ProviderTestResult {
  verified: boolean;
  latencyMs: number;
  detectedModels: string[];
  message: string;
}

export interface LiveLlmCallResult {
  live: boolean;
  provider: LlmProviderId | "nexos-mesh";
  providerLabel: string;
  model: string;
  reply: string;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  baselineFlagshipCostUsd: number;
  savedUsd: number;
  latencyMs: number;
  error?: string;
}

export function maskSecretKey(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "Local / No Key";
  if (clean.length <= 10) return `${clean.slice(0, 4)}••••`;
  return `${clean.slice(0, 7)}••••${clean.slice(-4)}`;
}

export function estimateProviderCostUsd(
  providerId: LlmProviderId,
  modelId: string,
  promptTokens: number,
  completionTokens: number
): { costUsd: number; baselineFlagshipCostUsd: number; savedUsd: number } {
  const spec = LLM_PROVIDER_CATALOG.find((p) => p.id === providerId);
  const modelSpec =
    spec?.models.find((m) => m.id === modelId) ||
    spec?.models[0] || { inputPer1M: 1.5, outputPer1M: 7.5 };

  const costUsd = Number(
    ((promptTokens / 1_000_000) * modelSpec.inputPer1M + (completionTokens / 1_000_000) * modelSpec.outputPer1M).toFixed(
      6
    )
  );
  // Baseline flagship comparison: GPT-6.3 Astra / Opus tier ($10 / $50 per 1M)
  const baselineFlagshipCostUsd = Number(
    ((promptTokens / 1_000_000) * 10.0 + (completionTokens / 1_000_000) * 50.0).toFixed(6)
  );
  const savedUsd = Number(Math.max(0, baselineFlagshipCostUsd - costUsd).toFixed(6));
  return { costUsd, baselineFlagshipCostUsd, savedUsd };
}

/**
 * Strictly computes the active Dynamic LLM Routing cascade using ONLY the user's connected
 * & enabled LLM provider APIs.
 * - 0 connected providers -> returns empty routing plan + clear advisory to link APIs.
 * - 1 connected provider  -> routes ONLY across that 1 provider's models + advises adding more.
 * - 2+ connected providers -> pools ALL models across those connected providers for optimal
 *   multi-model cost & quality routing.
 */
export function computeConnectedLlmRoutingPlan(
  providers: (ConnectedLlmProvider | PublicConnectedLlmProvider)[]
): ConnectedLlmRoutingPlan {
  const activeProviders = (providers || []).filter((p) => p.enabled);
  const connectedProviderIds = activeProviders.map((p) => p.id);
  const connectedProviderNames = activeProviders.map((p) => {
    const cat = LLM_PROVIDER_CATALOG.find((c) => c.id === p.id);
    return cat?.shortName || p.label;
  });

  if (activeProviders.length === 0) {
    return {
      connectedProviderCount: 0,
      connectedProviderIds: [],
      connectedProviderNames: [],
      allAvailableModels: [],
      tiers: [],
      estimatedSavingsPct: 0,
      advisoryLevel: "none",
      advisoryTitle: "Connect Your LLM APIs to Activate Live Routing",
      advisoryText:
        "Link at least 1 API key in Setup (Gemini, Claude, OpenAI/Codex, Grok, DeepSeek, OpenRouter, or Ollama). Connect as many LLM APIs as possible so Nexos can route easy tasks to ultra-cheap models and reserve flagship models only for hard steps.",
    };
  }

  const allAvailableModels: RoutedModelOption[] = [];
  for (const p of activeProviders) {
    const spec = LLM_PROVIDER_CATALOG.find((c) => c.id === p.id);
    if (!spec) continue;
    for (const m of spec.models) {
      const blended = Number((0.8 * m.inputPer1M + 0.2 * m.outputPer1M).toFixed(4));
      allAvailableModels.push({
        providerId: spec.id,
        providerName: spec.name,
        providerShortName: spec.shortName,
        modelId: m.id,
        modelLabel: m.label,
        inputPer1M: m.inputPer1M,
        outputPer1M: m.outputPer1M,
        blendedPer1M: blended,
      });
    }
  }

  // Sort from lowest blended cost (fast/easy) to highest capability/cost (flagship/hard)
  const sorted = [...allAvailableModels].sort((a, b) => a.blendedPer1M - b.blendedPer1M);
  const easyModel = sorted[0];
  const hardModel = sorted[sorted.length - 1];
  const midIndex = Math.floor(sorted.length / 2);
  const mediumModel = sorted[Math.min(sorted.length - 1, Math.max(0, midIndex))];

  const tiers: ProviderRoutingTierSlot[] = sorted.length
    ? [
        {
          tier: "easy",
          tierLabel: "Easy · Fast Triage & File Scanning",
          useCase: "Repo tree scanning, log triage, JSON extraction & routine status checks",
          model: easyModel,
        },
        {
          tier: "medium",
          tierLabel: "Medium · Code Writing & Bug Fixing",
          useCase: "Feature implementation, unit tests, refactoring & multi-file edits",
          model: mediumModel,
        },
        {
          tier: "hard",
          tierLabel: "Hard · Deep Architecture & Security Audits",
          useCase: "Queen planning, race-condition proofs, security reviews & consensus synthesis",
          model: hardModel,
        },
      ]
    : [];

  // Calculate real blended savings vs running every turn on the connected flagship model
  const blendedCascade =
    0.55 * (easyModel?.blendedPer1M || 0) +
    0.32 * (mediumModel?.blendedPer1M || 0) +
    0.13 * (hardModel?.blendedPer1M || 0);
  const flagshipCost = Math.max(hardModel?.blendedPer1M || 0, 0.01);
  const rawSavings = hardModel && hardModel.blendedPer1M > 0 ? (1 - blendedCascade / flagshipCost) * 100 : 100;
  const estimatedSavingsPct = Math.max(0, Math.min(96, Math.round(rawSavings)));

  if (activeProviders.length === 1) {
    const onlyName = connectedProviderNames[0];
    return {
      connectedProviderCount: 1,
      connectedProviderIds,
      connectedProviderNames,
      allAvailableModels: sorted,
      tiers,
      estimatedSavingsPct,
      advisoryLevel: "single",
      advisoryTitle: `Routing Strictly Across ${onlyName} (${sorted.length} Models)`,
      advisoryText: `Only ${onlyName} is connected right now, so Nexos routes exclusively across ${onlyName}'s models. Connect 1–2 more LLM APIs (such as Claude, Gemini, OpenAI/Codex, or DeepSeek) to unlock cross-provider routing and reduce token spend even further.`,
    };
  }

  return {
    connectedProviderCount: activeProviders.length,
    connectedProviderIds,
    connectedProviderNames,
    allAvailableModels: sorted,
    tiers,
    estimatedSavingsPct,
    advisoryLevel: "multi",
    advisoryTitle: `Multi-LLM Routing Active Across ${activeProviders.length} Providers (${sorted.length} Models)`,
    advisoryText: `Routing live across ${connectedProviderNames.join(", ")} — saving an estimated ${estimatedSavingsPct}% vs. running every step on your flagship model.`,
  };
}

/**
 * Picks a specific model & provider for a worker strictly from the user's connected providers.
 */
export function pickConnectedModelForTier(
  providers: (ConnectedLlmProvider | PublicConnectedLlmProvider)[],
  complexity: "easy" | "medium" | "hard"
): { providerId: LlmProviderId | "nexos-mesh"; modelId: string; providerLabel: string } {
  const plan = computeConnectedLlmRoutingPlan(providers);
  const slot = plan.tiers.find((t) => t.tier === complexity) || plan.tiers[0];
  if (!slot) {
    return {
      providerId: "nexos-mesh",
      modelId: "neural-mesh-local-router",
      providerLabel: "Neural Mesh (No External LLM Linked)",
    };
  }
  return {
    providerId: slot.model.providerId,
    modelId: slot.model.modelId,
    providerLabel: slot.model.providerShortName,
  };
}

/**
 * Verifies a user's real BYOK API key against the selected LLM provider's models endpoint.
 */
export async function testLlmProviderConnection(
  providerId: LlmProviderId,
  apiKey: string,
  baseUrl?: string
): Promise<ProviderTestResult> {
  const spec = LLM_PROVIDER_CATALOG.find((p) => p.id === providerId);
  const cleanBase = (baseUrl || spec?.defaultBaseUrl || "").replace(/\/+$/, "");
  const cleanKey = apiKey.trim();

  if (spec?.requiresKey && cleanKey.length < 8) {
    return {
      verified: false,
      latencyMs: 0,
      detectedModels: [],
      message: `Please provide a valid ${spec.name} key (${spec.keyPrefixHint}).`,
    };
  }

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  try {
    let res: Response;
    if (providerId === "gemini") {
      res = await fetch(`${cleanBase}/models?key=${encodeURIComponent(cleanKey)}`, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
    } else if (providerId === "anthropic") {
      res = await fetch(`${cleanBase}/models`, {
        headers: {
          "x-api-key": cleanKey,
          "anthropic-version": "2023-06-01",
          Accept: "application/json",
        },
        signal: controller.signal,
      });
    } else if (providerId === "ollama") {
      const rootBase = cleanBase.replace(/\/v1$/, "");
      res = await fetch(`${rootBase}/api/tags`, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
    } else {
      // OpenAI / Codex, xAI Grok, DeepSeek, OpenRouter (OpenAI-compatible)
      res = await fetch(`${cleanBase}/models`, {
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          Accept: "application/json",
        },
        signal: controller.signal,
      });
    }

    clearTimeout(timer);
    const latencyMs = Date.now() - started;

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      return {
        verified: false,
        latencyMs,
        detectedModels: [],
        message: `${spec?.shortName || providerId} returned HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 140)}` : ""}. Check key permissions or base URL.`,
      };
    }

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    let detectedModels: string[] = [];
    if (providerId === "gemini" && Array.isArray(json.models)) {
      detectedModels = json.models
        .slice(0, 8)
        .map((m: Record<string, unknown>) => String(m.name || "").replace(/^models\//, ""))
        .filter(Boolean);
    } else if (providerId === "ollama" && Array.isArray(json.models)) {
      detectedModels = json.models
        .slice(0, 8)
        .map((m: Record<string, unknown>) => String(m.name || ""))
        .filter(Boolean);
    } else if (Array.isArray(json.data)) {
      detectedModels = json.data
        .slice(0, 8)
        .map((m: Record<string, unknown>) => String(m.id || ""))
        .filter(Boolean);
    }

    return {
      verified: true,
      latencyMs,
      detectedModels,
      message: `Connected & verified ${spec?.name || providerId} in ${latencyMs} ms (${detectedModels.length || spec?.models.length || 1} models ready).`,
    };
  } catch (err) {
    clearTimeout(timer);
    const latencyMs = Date.now() - started;
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      verified: false,
      latencyMs,
      detectedModels: [],
      message: isAbort
        ? `${spec?.shortName || providerId} verification timed out after 5.5s (key saved for runtime use).`
        : `Could not reach ${cleanBase} right now (key saved; will retry on live calls).`,
    };
  }
}

/**
 * Picks the best enabled BYOK LLM provider for the current turn, matching preferredProvider
 * or routed model hint when available.
 */
export function selectBestConnectedProvider(
  providers: ConnectedLlmProvider[],
  preferredProvider?: LlmProviderId,
  routedModelHint?: string
): ConnectedLlmProvider | null {
  const active = (providers || []).filter((p) => p.enabled && (p.apiKey.trim().length > 0 || p.id === "ollama"));
  if (active.length === 0) return null;

  if (preferredProvider) {
    const exact = active.find((p) => p.id === preferredProvider);
    if (exact) return exact;
  }

  const hint = (routedModelHint || "").toLowerCase();
  if (hint.includes("gemini")) {
    const g = active.find((p) => p.id === "gemini");
    if (g) return g;
  }
  if (hint.includes("claude")) {
    const c = active.find((p) => p.id === "anthropic");
    if (c) return c;
  }
  if (hint.includes("gpt") || hint.includes("codex") || hint.includes("o3")) {
    const o = active.find((p) => p.id === "openai");
    if (o) return o;
  }
  if (hint.includes("grok")) {
    const x = active.find((p) => p.id === "xai");
    if (x) return x;
  }
  if (hint.includes("deepseek")) {
    const d = active.find((p) => p.id === "deepseek");
    if (d) return d;
  }

  return active.find((p) => p.verified) || active[0];
}

/**
 * Invokes the workspace's linked BYOK LLM provider (Gemini, Claude, OpenAI/Codex, Grok, DeepSeek,
 * OpenRouter, or Ollama) with real token & cost metering.
 */
export async function invokeConnectedLlm(
  providers: ConnectedLlmProvider[],
  opts: {
    prompt: string;
    systemPrompt: string;
    preferredProvider?: LlmProviderId;
    explicitModel?: string;
    routedModelHint?: string;
    maxTokens?: number;
  }
): Promise<LiveLlmCallResult | null> {
  const target = selectBestConnectedProvider(providers, opts.preferredProvider, opts.routedModelHint);
  if (!target) return null;

  const cleanBase = target.baseUrl.replace(/\/+$/, "");
  const model = opts.explicitModel || target.defaultModel;
  const maxTokens = Math.min(900, Math.max(140, opts.maxTokens || 420));
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    let reply = "";
    let promptTokens = Math.max(40, Math.round((opts.systemPrompt.length + opts.prompt.length) / 4));
    let completionTokens = 80;

    if (target.id === "gemini") {
      const res = await fetch(
        `${cleanBase}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(target.apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: opts.systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
            generationConfig: { maxOutputTokens: maxTokens, temperature: 0.3 },
          }),
          signal: controller.signal,
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, unknown>;
      const candidates = Array.isArray(json.candidates) ? json.candidates : [];
      const first = candidates[0] as Record<string, unknown> | undefined;
      const content = first?.content as Record<string, unknown> | undefined;
      const parts = Array.isArray(content?.parts) ? content.parts : [];
      reply = parts
        .map((p: Record<string, unknown>) => String(p.text || ""))
        .join("\n")
        .trim();
      const usage = json.usageMetadata as Record<string, unknown> | undefined;
      if (usage?.promptTokenCount) promptTokens = Number(usage.promptTokenCount);
      if (usage?.candidatesTokenCount) completionTokens = Number(usage.candidatesTokenCount);
    } else if (target.id === "anthropic") {
      const res = await fetch(`${cleanBase}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": target.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          system: opts.systemPrompt,
          messages: [{ role: "user", content: opts.prompt }],
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, unknown>;
      const blocks = Array.isArray(json.content) ? json.content : [];
      reply = blocks
        .map((b: Record<string, unknown>) => String(b.text || ""))
        .join("\n")
        .trim();
      const usage = json.usage as Record<string, unknown> | undefined;
      if (usage?.input_tokens) promptTokens = Number(usage.input_tokens);
      if (usage?.output_tokens) completionTokens = Number(usage.output_tokens);
    } else {
      // OpenAI / Codex, xAI Grok, DeepSeek, OpenRouter, Ollama
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (target.apiKey.trim()) headers.Authorization = `Bearer ${target.apiKey.trim()}`;
      const res = await fetch(`${cleanBase}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          messages: [
            { role: "system", content: opts.systemPrompt },
            { role: "user", content: opts.prompt },
          ],
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`${target.label} HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, unknown>;
      const choices = Array.isArray(json.choices) ? json.choices : [];
      const first = choices[0] as Record<string, unknown> | undefined;
      const msg = first?.message as Record<string, unknown> | undefined;
      reply = String(msg?.content || "").trim();
      const usage = json.usage as Record<string, unknown> | undefined;
      if (usage?.prompt_tokens) promptTokens = Number(usage.prompt_tokens);
      if (usage?.completion_tokens) completionTokens = Number(usage.completion_tokens);
    }

    clearTimeout(timer);
    if (!reply) return null;

    const latencyMs = Date.now() - started;
    const { costUsd, baselineFlagshipCostUsd, savedUsd } = estimateProviderCostUsd(
      target.id,
      model,
      promptTokens,
      completionTokens
    );

    // Update live usage stats on the connected provider record
    target.totalCalls = (target.totalCalls || 0) + 1;
    target.monthlySpendUsd = Number(((target.monthlySpendUsd || 0) + costUsd).toFixed(6));
    target.verified = true;
    target.lastVerifiedAt = new Date().toISOString();
    target.lastError = undefined;

    return {
      live: true,
      provider: target.id,
      providerLabel: target.label,
      model,
      reply,
      promptTokens,
      completionTokens,
      costUsd,
      baselineFlagshipCostUsd,
      savedUsd,
      latencyMs,
    };
  } catch (err) {
    clearTimeout(timer);
    target.lastError = err instanceof Error ? err.message : "Provider call failed";
    return null;
  }
}
