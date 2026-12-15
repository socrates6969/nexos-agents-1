import {
  LLM_PROVIDER_CATALOG,
  type ConnectedLlmProvider,
  type LlmProviderId,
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
    routedModelHint?: string;
    maxTokens?: number;
  }
): Promise<LiveLlmCallResult | null> {
  const target = selectBestConnectedProvider(providers, opts.preferredProvider, opts.routedModelHint);
  if (!target) return null;

  const cleanBase = target.baseUrl.replace(/\/+$/, "");
  const model = target.defaultModel;
  const maxTokens = Math.min(800, Math.max(120, opts.maxTokens || 360));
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
