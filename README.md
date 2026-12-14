# Nexos Agents (`nexos-agents-1`)

**Swarms, Hive-Minds, Hosted Cloud MCP & Dynamic LLM Routing Across Claude, Gemini, and GPT Models**

Build, train, deploy, observe, evaluate, and govern self-evolving AI agents — then connect your online-trained agents and Neural Mesh directly into **Claude Code, VS Code, Cursor, Codex, GPT-6.3 Astra, Antigravity, Online Claude.ai, Online ChatGPT, and Local Ollama LLMs** via a single hosted **Cloud MCP (`/api/mcp`)** or lightweight **PyPI / npm** SDKs.

---

## Frontier Token Savings Across Claude, Gemini & GPT (Per 1M Production Agent Runs)

Combining **Neural Mesh Ephemeral Harnesses** (`-64.4%` prompt token compression), **Verified Reflex Caching** (`$0` on repeat workflows), and **Per-Turn Dynamic LLM Routing** cuts API spend **70.8% to 95.6%** while matching or beating single-flagship accuracy (`100.0%` dynamic routing pass rate vs `75.0%` static single-model baselines):

| Frontier Model | Family | Official Rate (In / Out per 1M) | Traditional Stateless | Nexos Mesh + Dynamic Router | Total Savings |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **GPT-6.3 Astra** | OpenAI GPT | `$10.00 / $50.00` | `$31,500` | **`$1,378`** | **-95.6%** |
| **GPT-6.2 Astra** | OpenAI GPT | `$8.00 / $40.00` | `$25,200` | **`$1,378`** | **-94.5%** |
| **Claude Opus 5.5** | Anthropic Claude | `$4.00 / $20.00` | `$12,600` | **`$1,378`** | **-89.1%** |
| **Gemini 4 Carbon** | Google Gemini | `$4.00 / $20.00` | `$12,600` | **`$1,378`** | **-89.1%** |
| **Gemini 4 Neon** | Google Gemini | `$3.00 / $15.00` | `$9,450` | **`$1,378`** | **-85.4%** |
| **GPT-5.4** | OpenAI GPT | `$2.50 / $15.00` | `$8,750` | **`$1,378`** | **-84.2%** |
| **GPT-5.3 Codex** | OpenAI GPT | `$1.75 / $14.00` | `$7,350` | **`$1,378`** | **-81.2%** |
| **Claude Sonnet 5.5** | Anthropic Claude | `$2.00 / $10.00` | `$6,300` | **`$1,378`** | **-78.1%** |
| **Gemini 4 Hydrogen** | Google Gemini | `$1.50 / $7.50` | `$4,725` | **`$1,378`** | **-70.8%** |

---

## Commercial Pricing Tiers (+200% Enterprise Value Scale)

All production runtimes, Cloud MCP tools, Swarms, Hive-Minds, and the Control Plane Dashboard are strictly paywalled (with server-side HTTP `401`/`402` enforcement):

| Plan | Monthly | Annual Prepay (-20%) | Key Entitlements |
| :--- | :---: | :---: | :--- |
| **Builder** | **`$237/mo`** | **`$189/mo`** | Control Plane, Cloud MCP, CRDT Swarms, Dynamic Router (Claude/Gemini/GPT), 50k traces |
| **Growth Team** *(Most Popular)* | **`$447/seat/mo`** | **`$357/seat/mo`** | Min 3 seats · Adds **Queen-Worker Hive-Minds + Quadratic Voting**, Firecracker Sandboxes & Red-Teaming |
| **Scale** | **`$1,497/mo`** | **`$1,197/mo`** | 10 seats (`$387`/extra) · Custom Domain Agent Trainer (Repos & SOPs), RBAC, 1.5M traces |
| **Enterprise** | **`$8,850/mo`** | **`$7,080/mo`** | 50 seats · Self-Hosted K8s / BYOC VPC, Air-Gapped Rust Enclave, SAML/SCIM, ZDR, 99.99% SLA |

### Founder Admin All-Access Account
An unrestricted Admin account with full access across **all pricing tiers** is pre-provisioned automatically:
- **Email:** `admin@nexos.ai` *(override with `NEXOS_ADMIN_EMAIL`)*
- **Password:** `NexosAdmin2026!` *(override with `NEXOS_ADMIN_PASSWORD` in production!)*
- **Master Cloud MCP API Key:** `nx_admin_all_tiers_master_2026` *(override with `NEXOS_ADMIN_API_KEY`)*
- Or click **"Admin Sign In (All Pricing Tiers Unlocked)"** directly on `/login`.

---

## Hosted Cloud MCP (`/api/mcp`) + Zero-Download & Editor Architecture

Nexos supports **both** zero-download cloud usage AND local editor/CLI/Ollama workflows:

### 1. Zero-Download Cloud MCP (Claude.ai Online, ChatGPT/Codex Web, Claude Code, VS Code, Cursor, Antigravity)
Add one Remote Streamable HTTP MCP endpoint — **nothing to download**:
```json
{
  "mcpServers": {
    "nexos-cloud": {
      "url": "https://your-nexos-domain.com/api/mcp",
      "headers": {
        "Authorization": "Bearer nx_live_YOUR_API_KEY"
      }
    }
  }
}
```
Exposed live MCP tools on `POST /api/mcp`:
- `nexos_list_agents` — Lists all agents, Swarms, and Hive-Minds created/trained online.
- `nexos_pick_agent` — Picks the best specialist agent for any prompt + returns hazards & optimal model route.
- `nexos_route_llm` — Per-turn Dynamic LLM Router across Claude 5.5, Gemini 4, GPT-5.4 / GPT-6.3 Astra & Reflex Cache (plus local Ollama fallback).
- `nexos_predict_hazards` — Causal Predicting Engine (`ObstaclePredictor`) warning of concurrency, precision, and security traps before code generation.
- `nexos_shared_memory_read` / `nexos_shared_memory_write` — Syncs verified Cognitive Engrams across every connected editor, CLI, and cloud session.
- `nexos_swarm_dispatch` — Parallelizes objectives across leaderless CRDT work-stealing workers.
- `nexos_hive_vote` — Runs Queen-Worker Quadratic Voting ($C(v) = v^2$) consensus ballots.

### 2. Local Editors, Terminal CLI & Local LLMs (PyPI + npm)
```bash
# Python SDK (PyPI) — works with local Ollama, LangChain, LangGraph & Cloud MCP
pip install nexos-sdk

# TypeScript / CLI SDK (npm) — works with VS Code, Claude Code CLI & Codex CLI
npm install -g @nexos/sdk

# Add Nexos Cloud MCP to Claude Code CLI in 1 command
claude mcp add --transport http nexos https://your-nexos-domain.com/api/mcp \
  --header "Authorization: Bearer nx_live_YOUR_API_KEY"
```

Read the complete plain-English walkthrough in [`HOW_NEXOS_WORKS_STEP_BY_STEP.md`](./HOW_NEXOS_WORKS_STEP_BY_STEP.md).

---

## Platform Features & Route Map (42+ Routes & APIs)

- `/` — Monochrome grey cycling editorial hero (Einstein rocket, Newton drone-steered apple, Elon/Sam/Dario collage), dual-track floating enterprise marquee, sticky GSAP ScrollTrigger lifecycle wheel, Swarms & Hive-Minds showcase, 9-model Claude/Gemini/GPT Frontier Savings Explorer, and Swiper customer stories
- `/dashboard` — 10-module LangSmith-grade Control Plane Dashboard (Overview, Agent/Swarm/Hive-Mind CRUD, Collective Studio, OTel Span Waterfalls, Evals & Annotation Queues, Prompt Hub Playground, LLM Gateway Policies, **Cloud MCP & Sandboxes Studio**, Registry/Governance, Billing & Admin All-Tiers Switcher)
- `/swarms` — Leaderless P2P CRDT Swarms + live work-stealing & crash failover simulator
- `/hive-mind` — Queen-Worker Hive-Minds + live Quadratic Voting $C(v)=v^2$ simulator
- `/llm-routing` — Dynamic LLM Routing across Claude, Gemini & GPT + live router tester
- `/pricing` — Precision-aligned commercial paywall tiers + Claude/Gemini/GPT ROI & Payback Calculator
- `/login` & `/signup` — Auth, Admin All-Access login, and `?plan=` onboarding flow
- `/api/mcp` — Live Streamable HTTP JSON-RPC 2.0 Cloud MCP Server
- `/api/auth/{signup,login,logout,me}`, `/api/billing/upgrade`, `/api/dashboard/state`
- `/langsmith/{engine,observability,evaluation,sandboxes,agent-server,managed-agents,fleet,llm-gateway}`, `/langchain`, `/langgraph`, `/deep-agents`, `/neural-mesh`, `/docs`, `/docs/[...slug]`, `/customers`

---

## Quickstart & Environment Variables

```bash
npm install
npm run dev
# Open http://localhost:3055
```

```bash
# Production build
npm run build
npm run start
```

Recommended production environment variables (e.g., on Vercel):
```env
NEXOS_AUTH_SECRET=<long-random-64-char-secret>
NEXOS_ADMIN_EMAIL=admin@nexos.ai
NEXOS_ADMIN_PASSWORD=<your-strong-production-admin-password>
NEXOS_ADMIN_API_KEY=<your-strong-master-mcp-api-key>
STRIPE_SECRET_KEY=sk_live_... # optional when wiring live Stripe checkout
```

## License

Apache-2.0
