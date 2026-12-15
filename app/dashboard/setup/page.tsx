"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  Crown,
  Download,
  KeyRound,
  Layers,
  Lock,
  Network,
  PlayCircle,
  PlugZap,
  Plus,
  Radio,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wand2,
  Wrench,
  Zap,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/DashboardContext";
import { LlmProvidersPanel } from "@/components/dashboard/LlmProvidersPanel";
import {
  buildAgentCommandSlug,
  buildAgentPromptName,
  type WorkspaceApiKey,
} from "@/lib/platform-types";

type EditorTabId = "antigravity" | "cursor" | "vscode" | "claude" | "codex" | "byok";

const COMMAND_ORIGIN_EDITORS = [
  "Antigravity",
  "Cursor",
  "Claude Code",
  "VS Code",
  "Codex",
] as const;

type CommandOriginEditor = (typeof COMMAND_ORIGIN_EDITORS)[number];

function getArchitectureBadgeStyle(architecture: string): React.CSSProperties {
  switch (architecture) {
    case "hive-mind":
      return {
        backgroundColor: "var(--dash-purple-bg)",
        color: "var(--dash-purple)",
      };
    case "swarm":
      return {
        backgroundColor: "var(--dash-green-bg)",
        color: "var(--dash-green)",
      };
    case "nexos-graph":
      return {
        backgroundColor: "var(--dash-accent-bg)",
        color: "var(--dash-accent)",
      };
    default:
      return {
        backgroundColor: "var(--dash-amber-bg)",
        color: "var(--dash-amber)",
      };
  }
}

interface VideoChapter {
  timeLabel: string;
  seconds: number;
  title: string;
}

const VIDEO_CHAPTERS: VideoChapter[] = [
  { timeLabel: "0:00", seconds: 0, title: "What Nexos Does" },
  { timeLabel: "0:14", seconds: 14, title: "Create Scoped API Key" },
  { timeLabel: "0:28", seconds: 28, title: "Paste into Antigravity mcp_config.json" },
  { timeLabel: "0:46", seconds: 46, title: "Live Dashboard Control & Approvals" },
];

interface McpToolSummary {
  name: string;
  description: string;
}

interface McpPingResult {
  connected: boolean;
  latencyMs: number;
  serverName?: string;
  serverVersion?: string;
  protocolVersion?: string;
  tools: McpToolSummary[];
  error?: string;
}

const EDITOR_TABS: {
  id: EditorTabId;
  label: string;
  badge?: string;
  filePath: string;
  instructions: string;
}[] = [
  {
    id: "antigravity",
    label: "Antigravity",
    badge: "Recommended",
    filePath: "~/.gemini/config/mcp_config.json",
    instructions:
      "Open your Antigravity MCP config file, paste the JSON below, and reload MCP servers. All 21 Nexos MCP tools (including nexos_run_agent, nexos_swarm_report_step, nexos_swarm_communicate, nexos_list_llm_providers & nexos_list_permissions) and dedicated agent prompts appear immediately.",
  },
  {
    id: "cursor",
    label: "Cursor",
    filePath: ".cursor/mcp.json",
    instructions:
      "Save this inside your project's .cursor/mcp.json (or global ~/.cursor/mcp.json), then enable nexos-cloud in Cursor Settings → MCP for all 21 Nexos MCP tools and dedicated agent commands.",
  },
  {
    id: "vscode",
    label: "VS Code / Copilot",
    filePath: ".vscode/mcp.json",
    instructions:
      "Add this workspace file to .vscode/mcp.json and start the server in GitHub Copilot Agent Mode to expose all 21 Nexos MCP tools, live swarms, and Neural Mesh routing.",
  },
  {
    id: "claude",
    label: "Claude Code / Desktop",
    filePath: "~/.claude.json · claude_desktop_config.json",
    instructions:
      "Paste into Claude Desktop / Claude Code MCP config, or run the one-line CLI command right below to connect all 21 Nexos MCP tools and dynamic prompts.",
  },
  {
    id: "codex",
    label: "OpenAI Codex CLI",
    filePath: "~/.codex/config.toml",
    instructions:
      "Add the [mcp_servers.nexos-cloud] block to ~/.codex/config.toml or run the one-line Codex CLI command below to unlock all 21 Nexos MCP tools and dedicated agent prompts inside OpenAI Codex CLI.",
  },
  {
    id: "byok",
    label: "Any LLM + Own API Key (BYOK SDK)",
    filePath: "nexos-byok-client.ts",
    instructions:
      "Bring your own Gemini, Claude, OpenAI / Codex, Grok, DeepSeek, OpenRouter, or Ollama endpoints in any Node.js, Python, or custom runtime — Nexos Cloud MCP exposes all 21 tools for routing, live swarm streaming, engram recall, and approvals.",
  },
];

export default function DashboardSetupPage() {
  const { data, postAction, showToast, startTour } = useDashboard();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  const [origin, setOrigin] = useState<string>("https://nexos-agents-1.vercel.app");
  const [selectedKeyId, setSelectedKeyId] = useState<string>("");
  const [mintingKey, setMintingKey] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<EditorTabId>("antigravity");
  const [commandOriginEditor, setCommandOriginEditor] =
    useState<CommandOriginEditor>("Antigravity");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [pinging, setPinging] = useState<boolean>(false);
  const [pingResult, setPingResult] = useState<McpPingResult | null>(null);

  const connectedLlmCount = useMemo(
    () => data.llmProviders.filter((p) => p.enabled).length,
    [data.llmProviders]
  );

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const activeKeys = useMemo(
    () => data.apiKeys.filter((k) => !k.revoked),
    [data.apiKeys]
  );

  useEffect(() => {
    if (activeKeys.length === 0) {
      setSelectedKeyId("");
      return;
    }
    const stillExists = activeKeys.some((k) => k.id === selectedKeyId);
    if (!stillExists) {
      setSelectedKeyId(activeKeys[0].id);
    }
  }, [activeKeys, selectedKeyId]);

  const selectedKey: WorkspaceApiKey | null = useMemo(
    () => activeKeys.find((k) => k.id === selectedKeyId) || activeKeys[0] || null,
    [activeKeys, selectedKeyId]
  );

  const activeKeyToken = selectedKey?.key || "<YOUR_NEXOS_API_KEY>";
  const mcpEndpoint = `${origin}/api/mcp`;

  const currentTabMeta = useMemo(
    () => EDITOR_TABS.find((t) => t.id === activeTab) || EDITOR_TABS[0],
    [activeTab]
  );

  const configSnippet = useMemo(() => {
    switch (activeTab) {
      case "antigravity":
        return JSON.stringify(
          {
            mcpServers: {
              "nexos-cloud": {
                serverUrl: mcpEndpoint,
                headers: {
                  Authorization: `Bearer ${activeKeyToken}`,
                },
              },
            },
          },
          null,
          2
        );
      case "cursor":
        return JSON.stringify(
          {
            mcpServers: {
              "nexos-cloud": {
                url: mcpEndpoint,
                headers: {
                  Authorization: `Bearer ${activeKeyToken}`,
                },
              },
            },
          },
          null,
          2
        );
      case "vscode":
        return JSON.stringify(
          {
            servers: {
              "nexos-cloud": {
                type: "http",
                url: mcpEndpoint,
                headers: {
                  Authorization: `Bearer ${activeKeyToken}`,
                },
              },
            },
          },
          null,
          2
        );
      case "claude":
        return JSON.stringify(
          {
            mcpServers: {
              "nexos-cloud": {
                type: "http",
                url: mcpEndpoint,
                headers: {
                  Authorization: `Bearer ${activeKeyToken}`,
                },
              },
            },
          },
          null,
          2
        );
      case "codex":
        return [
          `# ~/.codex/config.toml — OpenAI Codex CLI Streamable HTTP MCP`,
          `[mcp_servers.nexos-cloud]`,
          `url = "${mcpEndpoint}"`,
          `http_headers = { Authorization = "Bearer ${activeKeyToken}" }`,
        ].join("\n");
      case "byok":
        return [
          `// Connect ANY LLM using your own provider API keys (Gemini, Claude, OpenAI / Codex, Grok, DeepSeek, OpenRouter, Ollama)`,
          `// Nexos Cloud MCP exposes all 21 tools for neural routing, live swarm streaming, CRDT shared memory & telemetry`,
          `const NEXOS_MCP_URL = "${mcpEndpoint}";`,
          `const NEXOS_API_KEY = "${activeKeyToken}";`,
          ``,
          `async function callNexosTool(name: string, args: Record<string, unknown>) {`,
          `  const res = await fetch(NEXOS_MCP_URL, {`,
          `    method: "POST",`,
          `    headers: {`,
          `      "Content-Type": "application/json",`,
          `      Authorization: \`Bearer \${NEXOS_API_KEY}\`,`,
          `    },`,
          `    body: JSON.stringify({`,
          `      jsonrpc: "2.0",`,
          `      id: Date.now(),`,
          `      method: "tools/call",`,
          `      params: { name, arguments: args },`,
          `    }),`,
          `  });`,
          `  return res.json();`,
          `}`,
          ``,
          `// 1) Ask Nexos Neural Mesh to recall past engrams & choose the optimal model`,
          `const route = await callNexosTool("nexos_route_llm", {`,
          `  prompt: "Audit payment webhook idempotency and fix decimal rounding",`,
          `});`,
          `// 2) Or invoke any dashboard-created agent/swarm directly via nexos_run_agent`,
          `console.log("Recommended model & engrams:", route.result?.structuredContent);`,
        ].join("\n");
    }
  }, [activeTab, mcpEndpoint, activeKeyToken]);

  const claudeCliCommand = `claude mcp add --transport http nexos-cloud "${mcpEndpoint}" --header "Authorization: Bearer ${activeKeyToken}"`;
  const codexCliCommand = `export NEXOS_API_KEY="${activeKeyToken}" && codex mcp add nexos-cloud --url "${mcpEndpoint}" --bearer-token-env-var NEXOS_API_KEY`;

  const handleSeekChapter = (idx: number, seconds: number) => {
    setActiveChapterIdx(idx);
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = seconds;
    el.play().catch(() => {
      // Autoplay may be blocked until user interaction
    });
  };

  const handleVideoTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    const t = el.currentTime;
    let found = 0;
    for (let i = 0; i < VIDEO_CHAPTERS.length; i += 1) {
      if (t >= VIDEO_CHAPTERS[i].seconds) {
        found = i;
      }
    }
    setActiveChapterIdx(found);
  };

  const handleCopy = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast(`${label} copied to clipboard.`);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2200);
    } catch {
      showToast("Unable to access clipboard — please copy manually.", "err");
    }
  };

  const handleQuickMintKey = async () => {
    setMintingKey(true);
    const res = await postAction<{ apiKey?: WorkspaceApiKey }>("create_api_key", {
      name: "Antigravity IDE Key",
      role: "architect",
      monthlySpendCapUsd: 1000,
      clientHint: "Antigravity IDE",
    });
    if (res.ok && res.data?.apiKey) {
      setSelectedKeyId(res.data.apiKey.id);
      showToast("Minted Antigravity IDE Key and injected it into your MCP config.");
    }
    setMintingKey(false);
  };

  const handleRunLivePing = async () => {
    setPinging(true);
    const started = performance.now();
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${activeKeyToken}`,
      };

      const initRes = await fetch("/api/mcp", {
        method: "POST",
        headers,
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "nexos-dashboard-setup", version: "1.0.0" },
          },
        }),
      });
      const initJson = await initRes.json().catch(() => ({}));

      const toolsRes = await fetch("/api/mcp", {
        method: "POST",
        headers,
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 2,
          method: "tools/list",
          params: {},
        }),
      });
      const toolsJson = await toolsRes.json().catch(() => ({}));
      const elapsed = Math.max(1, Math.round(performance.now() - started));

      if (!toolsRes.ok || toolsJson.error) {
        setPingResult({
          connected: false,
          latencyMs: elapsed,
          tools: [],
          error:
            toolsJson?.error?.message ||
            `MCP endpoint returned HTTP ${toolsRes.status}.`,
        });
        showToast("MCP connection check failed.", "err");
      } else {
        const rawTools = Array.isArray(toolsJson?.result?.tools)
          ? toolsJson.result.tools
          : [];
        const tools: McpToolSummary[] = rawTools.map(
          (t: { name?: unknown; description?: unknown }) => ({
            name: String(t.name || "unknown_tool"),
            description: String(t.description || ""),
          })
        );
        setPingResult({
          connected: true,
          latencyMs: elapsed,
          serverName: initJson?.result?.serverInfo?.name || "nexos-cloud-mcp",
          serverVersion: initJson?.result?.serverInfo?.version || "2.3.0",
          protocolVersion: initJson?.result?.protocolVersion || "2025-03-26",
          tools,
        });
        showToast(
          `Connected! ${tools.length.toLocaleString("en-US")} live MCP tools verified in ${elapsed.toLocaleString("en-US")} ms.`
        );
      }
    } catch {
      const elapsed = Math.max(1, Math.round(performance.now() - started));
      setPingResult({
        connected: false,
        latencyMs: elapsed,
        tools: [],
        error: "Network error reaching /api/mcp. Verify the workspace server is reachable.",
      });
      showToast("Network error during live MCP ping.", "err");
    } finally {
      setPinging(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="dash-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--dash-accent-bg)",
                  color: "var(--dash-accent)",
                }}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                60-Second Quickstart
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  color: "var(--dash-green)",
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Streamable HTTP · JSON-RPC 2.0 · 21 MCP Tools
              </span>
              <a
                href="#llm-providers"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor:
                    connectedLlmCount >= 2
                      ? "var(--dash-green-bg)"
                      : connectedLlmCount === 1
                      ? "var(--dash-accent-bg)"
                      : "var(--dash-amber-bg)",
                  color:
                    connectedLlmCount >= 2
                      ? "var(--dash-green)"
                      : connectedLlmCount === 1
                      ? "var(--dash-accent)"
                      : "var(--dash-amber)",
                }}
              >
                <PlugZap className="w-3.5 h-3.5" />
                {connectedLlmCount > 0
                  ? `${connectedLlmCount.toLocaleString("en-US")} LLM API${connectedLlmCount === 1 ? "" : "s"} Connected`
                  : "Connect Gemini / Claude / Codex APIs"}
              </a>
            </div>

            <h1 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-tight leading-tight">
              Setup Nexos, Connect LLM APIs &amp; Editor MCP
            </h1>
            <p className="text-[14.5px] dash-text-muted leading-relaxed">
              Follow 3 clean steps: first connect your LLM API keys (Gemini, Claude, OpenAI /
              Codex, Grok, DeepSeek, OpenRouter, or Ollama), then watch the guided walkthrough and
              connect your editor via MCP, and invoke every dashboard agent via its dedicated
              command.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => startTour(0)}
              className="dash-btn-primary"
            >
              <Compass className="w-4 h-4" />
              <span>Start Step-by-Step Platform Tour</span>
            </button>
            <a href="#editor-mcp" className="dash-btn-secondary">
              <Terminal className="w-4 h-4" />
              <span>Jump to Editor MCP</span>
            </a>
            <Link href="/dashboard" className="dash-btn-secondary">
              <span>Back to Control Room</span>
            </Link>
          </div>
        </div>

        {/* 3-Step Setup Roadmap Quick Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <a
            href="#llm-providers"
            className="rounded-xl p-3.5 border transition-colors flex items-start gap-3"
            style={{
              backgroundColor: "var(--dash-surface-2)",
              borderColor: connectedLlmCount >= 2 ? "var(--dash-green)" : "var(--dash-accent)",
            }}
          >
            <span
              className="px-2 py-0.5 rounded-lg font-mono text-[11px] font-bold shrink-0 mt-0.5"
              style={{
                backgroundColor: connectedLlmCount >= 2 ? "var(--dash-green-bg)" : "var(--dash-accent-bg)",
                color: connectedLlmCount >= 2 ? "var(--dash-green)" : "var(--dash-accent)",
              }}
            >
              Step 1
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold leading-snug">Connect LLM APIs</div>
              <div className="font-mono text-[11px] dash-text-muted mt-0.5">
                {connectedLlmCount.toLocaleString("en-US")} of 7 providers active · multi-LLM routing
              </div>
            </div>
          </a>

          <a
            href="#editor-mcp"
            className="rounded-xl p-3.5 border transition-colors flex items-start gap-3"
            style={{
              backgroundColor: "var(--dash-surface-2)",
              borderColor: "var(--dash-border)",
            }}
          >
            <span
              className="px-2 py-0.5 rounded-lg font-mono text-[11px] font-bold shrink-0 mt-0.5"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              Step 2
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold leading-snug">
                Watch Video &amp; Connect Editor via MCP
              </div>
              <div className="font-mono text-[11px] dash-text-muted mt-0.5">
                Antigravity, Cursor, VS Code, Claude, Codex, BYOK
              </div>
            </div>
          </a>

          <a
            href="#dedicated-commands"
            className="rounded-xl p-3.5 border transition-colors flex items-start gap-3"
            style={{
              backgroundColor: "var(--dash-surface-2)",
              borderColor: "var(--dash-border)",
            }}
          >
            <span
              className="px-2 py-0.5 rounded-lg font-mono text-[11px] font-bold shrink-0 mt-0.5"
              style={{
                backgroundColor: "var(--dash-purple-bg)",
                color: "var(--dash-purple)",
              }}
            >
              Step 3
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold leading-snug">
                Use Dedicated Editor Commands
              </div>
              <div className="font-mono text-[11px] dash-text-muted mt-0.5">
                /nexos:swarm, /nexos:hive &amp; {data.agents.length.toLocaleString("en-US")} custom commands
              </div>
            </div>
          </a>
        </div>
      </section>

      {/* STEP 1: Connect Your LLM APIs (Prominent Top Section) */}
      <section id="llm-providers" className="space-y-3 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11.5px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              Step 1
            </span>
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-tight">
              Connect Your LLM APIs
            </h2>
          </div>
          <span className="font-mono text-[11.5px] dash-text-subtle">
            7 Providers Supported · Gemini, Claude, OpenAI/Codex, Grok, DeepSeek, OpenRouter, Ollama
          </span>
        </div>

        <LlmProvidersPanel />
      </section>

      {/* STEP 2: Watch Video & Connect Your Editor via MCP */}
      <section id="editor-mcp" className="space-y-5 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11.5px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              Step 2
            </span>
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-tight">
              Watch Video &amp; Connect Your Editor via MCP
            </h2>
          </div>
          <span className="font-mono text-[11.5px] dash-text-subtle">
            1-Minute Walkthrough · Scoped Key · Editor Config · 21-Tool Live MCP Ping
          </span>
        </div>

        {/* Narrated Antigravity Setup Video Showcase Card */}
        <div className="dash-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11.5px] font-semibold"
                style={{
                  backgroundColor: "var(--dash-purple-bg)",
                  color: "var(--dash-purple)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Narrated Walkthrough · Female Voiceover + Background Music · Antigravity IDE · 1:05
              </span>
            </div>
            <button
              type="button"
              onClick={() => startTour(0)}
              className="dash-btn-secondary py-1.5 px-3 text-[12px]"
            >
              <Compass className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
              <span>Start Step-by-Step Platform Tour</span>
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* 16:9 HTML5 Video Container */}
            <div className="xl:col-span-8">
              <div
                className="relative aspect-video w-full overflow-hidden rounded-2xl border shadow-lg"
                style={{
                  backgroundColor: "var(--dash-code-bg)",
                  borderColor: "var(--dash-border-strong)",
                }}
              >
                <video
                  ref={videoRef}
                  src="/video/nexos-antigravity-setup.webm"
                  poster="/video/nexos-antigravity-setup-poster.jpg"
                  controls
                  preload="metadata"
                  playsInline
                  onTimeUpdate={handleVideoTimeUpdate}
                  className="w-full h-full object-cover"
                >
                  Your browser does not support HTML5 WebM video playback.
                </video>
              </div>
            </div>

            {/* 4 Timestamp Chapter Pills */}
            <div className="xl:col-span-4 space-y-3">
              <div>
                <h3 className="text-[16px] font-semibold tracking-tight">
                  Jump to a Video Chapter
                </h3>
                <p className="text-[12.5px] dash-text-muted mt-0.5">
                  Click any timestamp to seek and play that exact step in Antigravity IDE.
                </p>
              </div>

              <div className="space-y-2">
                {VIDEO_CHAPTERS.map((chapter, idx) => {
                  const isActive = activeChapterIdx === idx;
                  return (
                    <button
                      key={chapter.timeLabel}
                      type="button"
                      onClick={() => handleSeekChapter(idx, chapter.seconds)}
                      className="w-full text-left rounded-xl px-3.5 py-3 border transition-all flex items-center gap-3"
                      style={{
                        backgroundColor: isActive
                          ? "var(--dash-accent-bg)"
                          : "var(--dash-surface-2)",
                        borderColor: isActive
                          ? "var(--dash-accent)"
                          : "var(--dash-border)",
                      }}
                    >
                      <span
                        className="px-2 py-1 rounded-md font-mono text-[11.5px] font-semibold shrink-0"
                        style={{
                          backgroundColor: isActive
                            ? "var(--dash-surface)"
                            : "var(--dash-accent-bg)",
                          color: "var(--dash-accent)",
                        }}
                      >
                        {chapter.timeLabel}
                      </span>
                      <span
                        className="text-[13.5px] font-medium leading-snug"
                        style={{
                          color: isActive ? "var(--dash-accent)" : "var(--dash-text)",
                        }}
                      >
                        {chapter.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="dash-card-muted p-3.5 text-[12.5px] dash-text-muted leading-relaxed">
                <strong style={{ color: "var(--dash-text)" }}>Tip:</strong> Follow along below —
                every config snippet automatically inserts your selected API key and workspace MCP
                URL.
              </div>
            </div>
          </div>
        </div>

        {/* STEP 2A: Pick or Create Your Scoped API Key */}
        <div className="dash-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className="px-2.5 h-8 rounded-xl font-mono text-[12.5px] font-bold flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--dash-accent-bg)",
                  color: "var(--dash-accent)",
                }}
              >
                2A
              </span>
              <div>
                <h3 className="text-[18px] font-semibold tracking-tight">
                  Pick or Create Your Scoped API Key
                </h3>
                <p className="text-[13.5px] dash-text-muted mt-0.5">
                  Select an active workspace key below or mint a dedicated Antigravity IDE key
                  right here — it auto-fills Step 2B and Step 2C.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={mintingKey}
              onClick={handleQuickMintKey}
              className="dash-btn-primary shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{mintingKey ? "Minting Key..." : "Quick Mint Antigravity Key"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-7 space-y-1.5">
              <label
                htmlFor="setup-api-key-select"
                className="block font-mono text-[11px] uppercase tracking-wider dash-text-subtle"
              >
                Active Workspace API Key ({activeKeys.length.toLocaleString("en-US")} available)
              </label>
              <select
                id="setup-api-key-select"
                value={selectedKey?.id || ""}
                onChange={(e) => setSelectedKeyId(e.target.value)}
                disabled={activeKeys.length === 0}
                className="dash-input font-mono text-[13px] cursor-pointer"
              >
                {activeKeys.length === 0 ? (
                  <option value="">
                    No active keys yet — using placeholder &lt;YOUR_NEXOS_API_KEY&gt;
                  </option>
                ) : (
                  activeKeys.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} · {k.role} · Cap $
                      {(k.monthlySpendCapUsd || 0).toLocaleString("en-US")}/mo · {k.preview}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="lg:col-span-5 flex flex-wrap items-center gap-2">
              {selectedKey ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleCopy("raw-key", selectedKey.key, "API key")}
                    className="dash-btn-secondary flex-1"
                  >
                    {copiedId === "raw-key" ? (
                      <>
                        <Check className="w-4 h-4" style={{ color: "var(--dash-green)" }} />
                        <span>Key Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Raw Key</span>
                      </>
                    )}
                  </button>
                  <Link href="/dashboard/keys" className="dash-btn-secondary">
                    <KeyRound className="w-4 h-4" />
                    <span>All Keys</span>
                  </Link>
                </>
              ) : (
                <div
                  className="w-full rounded-xl px-3.5 py-2.5 border font-mono text-[12px]"
                  style={{
                    backgroundColor: "var(--dash-amber-bg)",
                    borderColor: "var(--dash-amber)",
                    color: "var(--dash-amber)",
                  }}
                >
                  Click &ldquo;Quick Mint Antigravity Key&rdquo; to auto-fill a real scoped key.
                </div>
              )}
            </div>
          </div>

          {selectedKey && (
            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11.5px]">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  color: "var(--dash-green)",
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Role: {selectedKey.role}
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                  color: "var(--dash-text-muted)",
                }}
              >
                Monthly Cap: ${(selectedKey.monthlySpendCapUsd || 0).toLocaleString("en-US")}
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border"
                style={{
                  backgroundColor: "var(--dash-surface-2)",
                  borderColor: "var(--dash-border)",
                  color: "var(--dash-text-muted)",
                }}
              >
                Endpoint: {mcpEndpoint}
              </span>
            </div>
          )}
        </div>

        {/* STEP 2B: Copy Your MCP Config for Your Editor / LLM */}
        <div className="dash-card p-5 sm:p-6 space-y-5">
          <div className="flex items-start gap-3">
            <span
              className="px-2.5 h-8 rounded-xl font-mono text-[12.5px] font-bold flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--dash-accent-bg)",
                color: "var(--dash-accent)",
              }}
            >
              2B
            </span>
            <div>
              <h3 className="text-[18px] font-semibold tracking-tight">
                Copy Your MCP Config for Your Editor / LLM
              </h3>
              <p className="text-[13.5px] dash-text-muted mt-0.5">
                Pick your editor or SDK below. Your selected API key and live MCP URL are already
                injected and ready to paste.
              </p>
            </div>
          </div>

          {/* Editor Tabs */}
          <div
            role="tablist"
            aria-label="MCP Client Configurations"
            className="flex flex-wrap items-center gap-2"
          >
            {EDITOR_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium border transition-all"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--dash-accent-bg)"
                      : "var(--dash-surface-2)",
                    borderColor: isSelected
                      ? "var(--dash-accent)"
                      : "var(--dash-border)",
                    color: isSelected ? "var(--dash-accent)" : "var(--dash-text)",
                    fontWeight: isSelected ? 600 : 500,
                  }}
                >
                  {tab.id === "byok" ? (
                    <Code2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Terminal className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className="px-1.5 py-0.5 rounded-md font-mono text-[10px] font-semibold"
                      style={{
                        backgroundColor: "var(--dash-green-bg)",
                        color: "var(--dash-green)",
                      }}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Tab Config Box */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="font-mono text-[12px] font-semibold" style={{ color: "var(--dash-accent)" }}>
                  File: {currentTabMeta.filePath}
                </div>
                <p className="text-[13px] dash-text-muted">{currentTabMeta.instructions}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopy("mcp-config", configSnippet, `${currentTabMeta.label} MCP config`)
                }
                className="dash-btn-primary py-2 px-3.5 text-[12px] shrink-0"
              >
                {copiedId === "mcp-config" ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>1-Click Copy Config</span>
                  </>
                )}
              </button>
            </div>

            <pre className="dash-code p-4 sm:p-5 text-[12.5px] leading-relaxed overflow-x-auto">
              <code>{configSnippet}</code>
            </pre>

            {activeTab === "claude" && (
              <div className="dash-card-muted p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11.5px] font-semibold dash-text-muted">
                    Or add via Claude Code CLI in one line:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy("claude-cli", claudeCliCommand, "Claude Code CLI command")
                    }
                    className="dash-btn-secondary py-1 px-2.5 text-[11.5px]"
                  >
                    {copiedId === "claude-cli" ? (
                      <>
                        <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Command</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="dash-code p-3 text-[12px] overflow-x-auto">
                  <code>{claudeCliCommand}</code>
                </pre>
              </div>
            )}

            {activeTab === "codex" && (
              <div className="dash-card-muted p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11.5px] font-semibold dash-text-muted">
                    Or register in OpenAI Codex CLI in one line:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy("codex-cli", codexCliCommand, "OpenAI Codex CLI command")
                    }
                    className="dash-btn-secondary py-1 px-2.5 text-[11.5px]"
                  >
                    {copiedId === "codex-cli" ? (
                      <>
                        <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Command</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="dash-code p-3 text-[12px] overflow-x-auto">
                  <code>{codexCliCommand}</code>
                </pre>
              </div>
            )}
          </div>

          {/* Clear BYOK Explanation Box */}
          <div
            className="rounded-xl p-4 border flex flex-col sm:flex-row sm:items-start gap-3"
            style={{
              backgroundColor: "var(--dash-surface-2)",
              borderColor: "var(--dash-border)",
            }}
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--dash-green-bg)",
                color: "var(--dash-green)",
              }}
            >
              <Lock className="w-4 h-4" />
            </div>
            <div className="space-y-1 text-[13px] leading-relaxed">
              <div className="font-semibold">
                Bring Your Own Key (BYOK) — 21 Nexos MCP Tools · Zero Provider Lock-In
              </div>
              <p className="dash-text-muted">
                Connect your own{" "}
                <strong style={{ color: "var(--dash-text)" }}>
                  Gemini, Claude, OpenAI / Codex, Grok, DeepSeek, OpenRouter, or Ollama
                </strong>{" "}
                keys in the BYOK vault above or directly inside Antigravity, Cursor, VS Code,
                Claude Code, or OpenAI Codex CLI. All 21 Nexos Cloud MCP tools — including{" "}
                <code className="font-mono">nexos_run_agent</code>,{" "}
                <code className="font-mono">nexos_swarm_report_step</code>,{" "}
                <code className="font-mono">nexos_swarm_communicate</code>,{" "}
                <code className="font-mono">nexos_list_llm_providers</code>, and{" "}
                <code className="font-mono">nexos_list_permissions</code> — power neural routing,
                CRDT shared memory, 3.1 µs Cognitive Engrams, approvals, and live cost telemetry
                without locking you into one vendor.
              </p>
            </div>
          </div>
        </div>

        {/* STEP 2C: Test Live MCP Connection Right Here */}
        <div className="dash-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <span
                className="px-2.5 h-8 rounded-xl font-mono text-[12.5px] font-bold flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--dash-accent-bg)",
                  color: "var(--dash-accent)",
                }}
              >
                2C
              </span>
              <div>
                <h3 className="text-[18px] font-semibold tracking-tight">
                  Test Live MCP Connection Right Here
                </h3>
                <p className="text-[13.5px] dash-text-muted mt-0.5">
                  Send a real JSON-RPC 2.0 <code className="font-mono">initialize</code> and{" "}
                  <code className="font-mono">tools/list</code> handshake to{" "}
                  <code className="font-mono">/api/mcp</code> using your selected key to verify all
                  21 Nexos MCP tools are live.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={pinging}
              onClick={handleRunLivePing}
              className="dash-btn-primary shrink-0"
            >
              {pinging ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Pinging /api/mcp...</span>
                </>
              ) : (
                <>
                  <Radio className="w-4 h-4" />
                  <span>Run Live MCP Ping (initialize + tools/list)</span>
                </>
              )}
            </button>
          </div>

          {pingResult && pingResult.connected && (
            <div className="space-y-4">
              <div
                className="rounded-xl p-4 border flex flex-wrap items-center justify-between gap-3"
                style={{
                  backgroundColor: "var(--dash-green-bg)",
                  borderColor: "var(--dash-green)",
                }}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className="w-5 h-5 shrink-0"
                    style={{ color: "var(--dash-green)" }}
                  />
                  <div>
                    <div
                      className="font-semibold text-[14.5px]"
                      style={{ color: "var(--dash-green)" }}
                    >
                      Connected to {pingResult.serverName} v{pingResult.serverVersion} ·{" "}
                      {pingResult.tools.length.toLocaleString("en-US")} MCP Tools Live
                    </div>
                    <div className="font-mono text-[11.5px] dash-text-muted mt-0.5">
                      Protocol {pingResult.protocolVersion} · Round-trip{" "}
                      {pingResult.latencyMs.toLocaleString("en-US")} ms · Auth{" "}
                      {selectedKey ? `${selectedKey.name} (${selectedKey.role})` : "Active Session"}
                    </div>
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--dash-surface)",
                    color: "var(--dash-green)",
                  }}
                >
                  <Zap className="w-3 h-3" />
                  Healthy
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-wider dash-text-subtle">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>
                    Exposed Cloud MCP Tools ({pingResult.tools.length.toLocaleString("en-US")})
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {pingResult.tools.map((tool) => (
                    <div
                      key={tool.name}
                      className="dash-card-muted p-3 space-y-1"
                    >
                      <div
                        className="font-mono text-[12.5px] font-semibold"
                        style={{ color: "var(--dash-accent)" }}
                      >
                        {tool.name}
                      </div>
                      <p className="text-[12px] dash-text-muted leading-snug">
                        {tool.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {pingResult && !pingResult.connected && (
            <div
              className="rounded-xl p-4 border text-[13.5px]"
              style={{
                backgroundColor: "var(--dash-red-bg)",
                borderColor: "var(--dash-red)",
                color: "var(--dash-red)",
              }}
            >
              <strong>Connection check failed:</strong> {pingResult.error}
            </div>
          )}
        </div>
      </section>

      {/* STEP 3: Use Your Dedicated Editor Commands */}
      <section id="dedicated-commands" className="space-y-3 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11.5px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: "var(--dash-purple-bg)",
                color: "var(--dash-purple)",
              }}
            >
              Step 3
            </span>
            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-tight">
              Use Your Dedicated Editor Commands
            </h2>
          </div>
          <span className="font-mono text-[11.5px] dash-text-subtle">
            MCP prompts/list · nexos_run_agent · {data.agents.length.toLocaleString("en-US")} Custom Command
            {data.agents.length === 1 ? "" : "s"} Ready
          </span>
        </div>

        <div className="dash-card p-5 sm:p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--dash-accent-bg)",
                    color: "var(--dash-accent)",
                  }}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  MCP prompts/list + nexos_run_agent
                </span>
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--dash-green-bg)",
                    color: "var(--dash-green)",
                  }}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {data.agents.length.toLocaleString("en-US")} Dedicated Agent Command
                  {data.agents.length === 1 ? "" : "s"} Ready
                </span>
              </div>

              <h3 className="text-[19px] sm:text-[21px] font-semibold tracking-tight">
                Access Every Dashboard Agent, Swarm &amp; Hive-Mind From Your Editor
              </h3>
            <p className="text-[13.5px] dash-text-muted leading-relaxed">
              Every agent, swarm, and hive-mind you build on the Nexos Dashboard is immediately
              callable inside{" "}
              <strong style={{ color: "var(--dash-text)" }}>
                Antigravity, Cursor, Claude Code, VS Code, or OpenAI Codex CLI
              </strong>{" "}
              using its own dedicated command — exposed automatically through MCP{" "}
              <code className="font-mono">prompts/list</code> and{" "}
              <code className="font-mono">nexos_run_agent</code>. Runs stream live worker steps,
              token usage, and bidirectional steering straight back to your Control Room.
            </p>
          </div>

          <Link href="/dashboard/studio" className="dash-btn-secondary shrink-0">
            <Plus className="w-4 h-4" />
            <span>Create Agent / Swarm</span>
          </Link>
        </div>

        {/* 2 Universal Commands */}
        <div className="space-y-2.5">
          <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
            Universal Workspace Commands (Always Available in Every Editor)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* /nexos:swarm */}
            <div className="dash-card-muted p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[13px] font-semibold"
                      style={{
                        backgroundColor: "var(--dash-green-bg)",
                        color: "var(--dash-green)",
                      }}
                    >
                      <Network className="w-3.5 h-3.5" />
                      /nexos:swarm
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-md font-mono text-[11px] border"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }}
                    >
                      MCP prompt: nexos_swarm
                    </span>
                  </div>
                  <p className="text-[12.5px] dash-text-muted leading-snug pt-0.5">
                    Dispatches a parallel Neural Mesh swarm via{" "}
                    <code className="font-mono">nexos_swarm_dispatch</code> with live worker
                    telemetry, cost metering, and real-time steering streaming to the Dashboard.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy("univ-swarm", "/nexos:swarm", "/nexos:swarm command")}
                  className="dash-btn-secondary py-1.5 px-2.5 text-[11.5px] shrink-0"
                >
                  {copiedId === "univ-swarm" ? (
                    <>
                      <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="dash-code p-3 text-[11.5px] overflow-x-auto">
                <code>{`/nexos:swarm Build and verify end-to-end checkout tests`}</code>
              </pre>
            </div>

            {/* /nexos:hive */}
            <div className="dash-card-muted p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[13px] font-semibold"
                      style={{
                        backgroundColor: "var(--dash-purple-bg)",
                        color: "var(--dash-purple)",
                      }}
                    >
                      <Crown className="w-3.5 h-3.5" />
                      /nexos:hive
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-md font-mono text-[11px] border"
                      style={{
                        backgroundColor: "var(--dash-surface)",
                        borderColor: "var(--dash-border)",
                        color: "var(--dash-text-muted)",
                      }}
                    >
                      MCP prompt: nexos_hive
                    </span>
                  </div>
                  <p className="text-[12.5px] dash-text-muted leading-snug pt-0.5">
                    Launches a Queen-Worker Hive-Mind ballot via{" "}
                    <code className="font-mono">nexos_hive_vote</code> (Quadratic Voting{" "}
                    <code className="font-mono">C(v)=v²</code>) with live streaming to the
                    Dashboard.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy("univ-hive", "/nexos:hive", "/nexos:hive command")}
                  className="dash-btn-secondary py-1.5 px-2.5 text-[11.5px] shrink-0"
                >
                  {copiedId === "univ-hive" ? (
                    <>
                      <Check className="w-3.5 h-3.5" style={{ color: "var(--dash-green)" }} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="dash-code p-3 text-[11.5px] overflow-x-auto">
                <code>{`/nexos:hive Compare read-replica vs sharding architecture`}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* User-Created Dashboard Agents, Swarms & Hive-Minds */}
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="font-mono text-[11px] uppercase tracking-wider dash-text-subtle">
              Every Dashboard Agent, Swarm &amp; Hive-Mind ({data.agents.length.toLocaleString("en-US")})
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] dash-text-subtle mr-1">
                origin_editor:
              </span>
              {COMMAND_ORIGIN_EDITORS.map((ed) => {
                const active = commandOriginEditor === ed;
                return (
                  <button
                    key={ed}
                    type="button"
                    onClick={() => setCommandOriginEditor(ed)}
                    className="px-2.5 py-1 rounded-lg font-mono text-[11px] border transition-colors"
                    style={{
                      backgroundColor: active
                        ? "var(--dash-accent-bg)"
                        : "var(--dash-surface-2)",
                      borderColor: active ? "var(--dash-accent)" : "var(--dash-border)",
                      color: active ? "var(--dash-accent)" : "var(--dash-text-muted)",
                      fontWeight: active ? 600 : 500,
                    }}
                  >
                    {ed}
                  </button>
                );
              })}
            </div>
          </div>

          {data.agents.length === 0 ? (
            <div className="dash-card-muted p-6 text-center space-y-3">
              <p className="text-[13.5px] dash-text-muted">
                You have not created a custom agent, swarm, or hive-mind yet. Build one in Studio
                and its dedicated <code className="font-mono">/nexos:&lt;slug&gt;</code> slash
                command and MCP prompt will appear here automatically.
              </p>
              <Link href="/dashboard/studio" className="dash-btn-primary">
                <Wand2 className="w-4 h-4" />
                <span>Build Your First Agent in Studio</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {data.agents.map((ag) => {
                const slug = buildAgentCommandSlug(ag.name);
                const slashCommand = `/nexos:${slug}`;
                const promptName = buildAgentPromptName(ag.name);
                const mcpToolCall = `nexos_run_agent({ "command": "${slug}", "origin_editor": "${commandOriginEditor}", "task": "..." })`;
                const downloadHref = `/api/agents/${ag.id}/download?mode=with-harness&lang=ts`;
                const cmdCopyKey = `cmd-${ag.id}`;
                const callCopyKey = `call-${ag.id}`;

                return (
                  <div
                    key={ag.id}
                    className="dash-card-muted p-4 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-3">
                      {/* Agent Title & Architecture Badge */}
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <h3 className="text-[15.5px] font-semibold leading-snug">
                            {ag.name}
                          </h3>
                          {ag.useCase && (
                            <p className="text-[12px] dash-text-muted line-clamp-2">
                              {ag.useCase}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <span
                            className="px-2.5 py-0.5 rounded-full font-mono text-[10.5px] font-semibold uppercase tracking-wide"
                            style={getArchitectureBadgeStyle(ag.architecture)}
                          >
                            {ag.architecture}
                          </span>
                          {ag.topology && (
                            <span
                              className="px-2 py-0.5 rounded-full font-mono text-[10.5px] border"
                              style={{
                                backgroundColor: "var(--dash-surface)",
                                borderColor: "var(--dash-border)",
                                color: "var(--dash-text-subtle)",
                              }}
                            >
                              {ag.topology}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Slash Command + MCP Prompt Name */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div
                          className="rounded-lg px-3 py-2 border space-y-0.5"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: "var(--dash-border)",
                          }}
                        >
                          <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                            Dedicated Slash Command
                          </div>
                          <div
                            className="font-mono text-[12.5px] font-semibold truncate"
                            style={{ color: "var(--dash-accent)" }}
                            title={slashCommand}
                          >
                            {slashCommand}
                          </div>
                        </div>

                        <div
                          className="rounded-lg px-3 py-2 border space-y-0.5"
                          style={{
                            backgroundColor: "var(--dash-surface)",
                            borderColor: "var(--dash-border)",
                          }}
                        >
                          <div className="font-mono text-[10px] uppercase tracking-wider dash-text-subtle">
                            MCP Prompt Name
                          </div>
                          <div
                            className="font-mono text-[12.5px] font-medium truncate"
                            style={{ color: "var(--dash-text)" }}
                            title={promptName}
                          >
                            {promptName}
                          </div>
                        </div>
                      </div>

                      {/* Copyable MCP Tool Call */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10.5px] uppercase tracking-wider dash-text-subtle">
                            MCP Tool Call
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(callCopyKey, mcpToolCall, `${ag.name} MCP tool call`)
                            }
                            className="inline-flex items-center gap-1 font-mono text-[11px] hover:underline"
                            style={{ color: "var(--dash-accent)" }}
                          >
                            {copiedId === callCopyKey ? (
                              <>
                                <Check
                                  className="w-3 h-3"
                                  style={{ color: "var(--dash-green)" }}
                                />
                                <span style={{ color: "var(--dash-green)" }}>Copied Call</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Tool Call</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="dash-code p-3 text-[11.5px] leading-relaxed overflow-x-auto">
                          <code>{mcpToolCall}</code>
                        </pre>
                      </div>
                    </div>

                    {/* Footer Actions: 1-Click Copy Command + Download ZIP */}
                    <div
                      className="flex flex-wrap items-center gap-2 pt-2.5 border-t"
                      style={{ borderColor: "var(--dash-border)" }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(cmdCopyKey, slashCommand, `${ag.name} slash command`)
                        }
                        className="dash-btn-primary py-1.5 px-3 text-[12px]"
                      >
                        {copiedId === cmdCopyKey ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Command Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>1-Click Copy Command</span>
                          </>
                        )}
                      </button>

                      <a
                        href={downloadHref}
                        download
                        title="Download full TypeScript agent ZIP including .antigravity/commands and .claude/commands"
                        className="dash-btn-secondary py-1.5 px-3 text-[12px] flex-1"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          Download ZIP (.antigravity/commands &amp; .claude/commands)
                        </span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </div>
      </section>

      {/* Next Steps Card */}
      <section className="dash-card p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[18px] font-semibold tracking-tight">
            Ready to launch your workspace?
          </h2>
          <p className="text-[13.5px] dash-text-muted">
            Build your first custom Agent or Swarm, explore every slash/MCP command, or review our
            Neural Mesh data retention policy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/dashboard/studio" className="dash-btn-primary">
            <Wand2 className="w-4 h-4" />
            <span>Build Your First Agent</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/docs/command-book" className="dash-btn-secondary">
            <BookOpen className="w-4 h-4" />
            <span>Open Command Book</span>
          </Link>
          <Link href="/legal" className="dash-btn-secondary">
            <Scale className="w-4 h-4" />
            <span>Read Legal &amp; Data Storage Policy</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
