# How Nexos Actually Works — Simple Step-by-Step Guide

This guide explains in plain English what Nexos does, how you and your customers use it day-to-day, and exactly how **Hosted Cloud MCP** + **PyPI / npm SDKs** connect your online-trained agents and Neural Mesh to **Claude Code, VS Code, Cursor, Codex, GPT-6.3 Astra, Antigravity, Online Claude.ai, Online ChatGPT, and Local Ollama LLMs**.

---

## Part 1: What Nexos Does in One Sentence

Normally, every time an AI agent runs in Claude, Gemini, or GPT, it starts from scratch — re-reading huge tool lists, making the same mistakes over and over, burning expensive flagship tokens (`$10/$50` GPT-6.3 Astra or `$4/$20` Claude Opus 5.5) on easy chores, and forgetting what other agents already solved.

**Nexos sits between your editors/LLMs and the models as a shared brain ("Neural Mesh")** that:
1. **Picks the right agent** you trained online for the task (`nexos_pick_agent`).
2. **Predicts traps ahead of time** before writing code (`nexos_predict_hazards` — e.g., race conditions, currency float bugs, auth flaws).
3. **Picks the cheapest model that guarantees full quality** (`nexos_route_llm` — routing easy turns to `$1.50` Gemini 4 Hydrogen or `$0` local Ollama, coding to Claude Sonnet 5.5 / GPT-5.3 Codex, and only escalating truly hard proofs to GPT-6.3 Astra / Claude Opus 5.5 / Gemini 4 Carbon).
4. **Remembers verified solutions across every tool and teammate** (`nexos_shared_memory_read/write` & Reflex Cache = `$0` repeat runs).
5. **Parallelizes big tasks & votes on hard choices** via leaderless **CRDT Swarms** and **Quadratic-Voting Hive-Minds** ($C(v)=v^2$).

---

## Part 2: Step-by-Step — How You Use Nexos Today

### Step 1: Log In (Your Admin Account Unlocks Every Tier)
1. Open the website and click **Log in** (`/login`).
2. Sign in with your Founder Admin account:
   - **Email:** `admin@nexos.ai`
   - **Password:** `NexosAdmin2026!` *(change via `NEXOS_ADMIN_PASSWORD` before going public)*
   - *(Or click the blue **"Admin Sign In (All Pricing Tiers Unlocked)"** button directly.)*
3. You now have unrestricted access to **Builder, Growth Team, Scale, and Enterprise** features.

### Step 2: Create & Train Your Agents Online (No Local Setup Needed)
1. Inside `/dashboard`, click **Agents & Deployments → + Create New Agent**.
2. Choose what kind of agent you want:
   - **Deep Agent:** Long-horizon solo specialist (e.g., debugging or research).
   - **CRDT Swarm:** Parallel worker cluster that steals work from overloaded peers automatically.
   - **Hive-Mind:** Queen planner + specialist workers that vote mathematically ($C(v)=v^2$) on architectural/security choices.
3. Point it at a GitHub repository, company SOPs, or toolset (`sandbox_pytest`, `github_mcp`, `stripe_mcp`) and choose your routing policy (`Auto Frontier Cascade`, `OpenAI GPT Stack`, `Claude 5.5 Stack`, or `Gemini 4 Stack`).
4. Click **Deploy to Agent Server** — your agent is now live online and immediately discoverable via MCP!

### Step 3: Tune Your LLM Routing Rules (Claude, Gemini & GPT)
1. Open **LLM Gateway & Router** in `/dashboard`.
2. Turn ON **Neural Mesh Reflex Cache** and **Inline PII Redaction**.
3. Pick your 3 routing tiers (for example: Easy = `Gemini 4 Hydrogen`, Medium = `Claude Sonnet 5.5` or `GPT-5.3 Codex`, Hard = `GPT-6.3 Astra` or `Claude Opus 5.5`) and set a hard monthly budget cap.
4. Click **Save Gateway Routing Policy**.

### Step 4: Connect Nexos to Your Editors, Cloud AI, or Local LLMs
Open **Cloud MCP & Sandboxes** in `/dashboard` and copy your API key + live MCP URL (`https://nexos-agents-1.vercel.app/api/mcp`). Choose your mode below:

---

## Part 3: Do You Need an MCP? Cloud vs. Local Editors vs. Local LLMs

**Yes — MCP (Model Context Protocol) is the universal plug that lets ANY AI editor or cloud chat call your online Nexos agents and Neural Mesh without writing custom glue code for every app.**

Here is the exact breakdown of how it works in every environment:

| Where the User Works | What They Have to Install | How They Connect to Nexos | What Works Automatically |
| :--- | :--- | :--- | :--- |
| **Online Cloud AI** (Claude.ai web, ChatGPT / Codex web) | **NOTHING (0 downloads!)** | Add Remote MCP URL `https://nexos-agents-1.vercel.app/api/mcp` + `Authorization: Bearer <API_KEY>` in Connectors/MCP settings | Agent picking, hazard prediction, shared CRDT memory, Swarm dispatch, Hive-Mind quadratic voting, and cloud-executed routed sub-tasks |
| **Desktop Code Editors & CLI** (Antigravity, Claude Code, VS Code, Cursor, Codex CLI) | **Zero download** (Remote HTTP MCP) **OR** optional `npm i -g @nexos/sdk` / `pip install nexos-sdk` | Paste the 8-line `mcpServers` JSON into `~/.gemini/config/mcp_config.json` (Antigravity), `~/.cursor/mcp.json` (Cursor), or `.vscode/mcp.json` (VS Code) — or run `claude mcp add --transport http nexos-cloud ...` | All 8 Neural Mesh MCP tools directly inside your coding loop — sharing memory between Antigravity, VS Code, Claude Code, and Codex in real time |
| **Local LLMs** (Ollama, Qwen, Llama, vLLM, local Python/TS agents) | `pip install nexos-sdk` (PyPI) **or** `npm install @nexos/sdk` (npm) | Use `NexosCloudMcpClient(api_key)` or `NexosModelRouter()` in 3 lines of Python/TS | Routes easy turns to local Ollama (`$0`), syncs discoveries to Cloud Neural Mesh shared memory, and escalates hard turns to Claude/Gemini/GPT |

### Important Technical Detail About LLM Routing Inside Third-Party Chat UIs
- Inside **your own apps / SDK / local LLMs / multi-model IDEs** (VS Code with Continue/Cline/Roo, Cursor, custom Python/TS agents): Nexos routes EVERY turn directly to the cheapest API (`Gemini 4 Hydrogen`, `Claude Sonnet 5.5`, `GPT-5.3 Codex`, `GPT-5.4`, `Claude Opus 5.5`, `GPT-6.3 Astra`, or local Ollama).
- Inside **locked single-vendor web chats** (like Claude.ai web): Anthropic controls the outer chat box model, so Nexos Cloud MCP acts as an **intelligent sub-agent & memory engine** — when you ask Claude.ai to solve a big task, it calls `nexos_swarm_dispatch` / `nexos_pick_agent` / `nexos_route_llm` on your Nexos cloud server, which executes the heavy subtasks on the optimal cheap/specialist Claude/Gemini/GPT models + Reflex Cache and hands back the compact verified result! That cuts outer chat token bloat dramatically with **zero local installs**.

---

## Part 4: Quick Copy-Paste Commands for Every Tool

### A. Claude Code (CMD / Terminal / VS Code)
```bash
claude mcp add --transport http nexos-cloud https://nexos-agents-1.vercel.app/api/mcp \
  --header "Authorization: Bearer nx_admin_all_tiers_master_2026"
```

### B. Antigravity (`~/.gemini/config/mcp_config.json`) / Cursor (`~/.cursor/mcp.json`) / VS Code (`.vscode/mcp.json`)
```json
{
  "mcpServers": {
    "nexos-cloud": {
      "url": "https://nexos-agents-1.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer nx_admin_all_tiers_master_2026"
      }
    }
  }
}
```

### C. Local Python / Local Ollama (`pip install nexos-sdk`)
```python
from nexos_sdk import NexosCloudMcpClient

mcp = NexosCloudMcpClient(
    api_key="nx_admin_all_tiers_master_2026",
    base_url="https://nexos-agents-1.vercel.app",
)
# 1. Pick your online agent + predict hazards + get cheapest Claude/Gemini/GPT route
plan = mcp.call_tool("nexos_pick_agent", {"prompt": "Refactor Stripe webhook settlement locks"})
# 2. Save verified solution so VS Code, Claude Code & Cloud Claude.ai all learn it instantly
mcp.call_tool("nexos_shared_memory_write", {
    "key": "engram:stripe_lock_fix",
    "value": "Sort account IDs before acquiring row locks; use Decimal(ROUND_HALF_EVEN).",
    "source_agent": "local-ollama-coder",
})
```
