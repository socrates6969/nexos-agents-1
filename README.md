# Nexos Agents (`nexos-agents-1`)

**Swarms, Hive-Minds, Dynamic Frontier LLM Routing & Self-Evolving Agents Powered by Neural Mesh**

Orchestrate leaderless **CRDT Swarms**, **Queen-Worker Hive-Minds** with Quadratic Voting ($C(v)=v^2$), and **Per-Turn Dynamic LLM Routing** across **Gemini 4 (Hydrogen, Neon, Carbon)** and **Claude 5.5 (Sonnet, Opus)** — cutting frontier LLM spend up to **89.1%** while preserving full LangChain & LangSmith stack parity.

---

## Flagship Launch Capabilities

- **Monochrome Editorial Art Hero & Floating Logo Marquee (`/`):** 3 cycling greyscale vintage archival illustrations strictly in the top hero fold (Einstein on a rocket, Isaac Newton steering a rocket-powered apple via drone controller, and Elon Musk, Sam Altman & Dario Amodei aerospace collage) above dual-track continuous left/right enterprise customer marquees.
- **Decentralized CRDT Swarms (`/swarms`):** Leaderless P2P agent clusters with LWW-Element-Set CRDT gossip convergence, sub-millisecond work-stealing, crash failover, and an interactive live cluster simulator.
- **Hive-Minds with Quadratic Voting (`/hive-mind`):** Hierarchical Queen decomposition into specialist workers routed across Gemini 4 & Claude 5.5, resolving architectural trade-offs via mathematical Quadratic Voting ($\text{sign}(c)\sqrt{|c|}$) and `HiveMemoryBank`.
- **Dynamic Frontier LLM Routing (`/llm-routing`):** Per-turn epistemic complexity scoring (<2ms) + Neural Mesh Reflex Cache (`$0` repeat hits) + confidence escalation across Gemini 4 Hydrogen (`$1.50/$7.50`), Claude Sonnet 5.5 (`$2/$10`), Gemini 4 Neon (`$3/$15`), Gemini 4 Carbon (`$4/$20`), and Claude Opus 5.5 (`$4/$20`), backed by live empirical proof (`100.0%` dynamic routing accuracy vs `75.0%` static single-model baselines).
- **LangSmith-Grade Control Plane Dashboard (`/dashboard`):** 10 interactive workspace modules (Overview & Spend Attribution, Agent/Swarm/Hive-Mind CRUD, Collective Studio, OpenTelemetry Span Waterfall Tracing, Evals & Human Annotation Queues, Prompt Hub & Live Router Playground, Persisted LLM Gateway Policies, Firecracker Sandboxes & MCP Tool Gateway, Agent Registry & Governance, and Billing/API Keys).
- **Full Auth & Strict Commercial Paywall (`/login`, `/signup`, `/pricing`):** HMAC-SHA256 HTTP-only cookie sessions, `scrypt` password hashing, server-side HTTP `401`/`402` enforcement on `/api/dashboard/state`, and 4 profit-maximizing commercial tiers (`Builder $79/mo`, `Growth Team $149/seat/mo`, `Scale Business $499/mo`, `Enterprise Sovereign $2,950/mo`, `-20%` Annual Prepay) with zero free compute tier.
- **Dual Production SDKs (`sdk/python` & `sdk/ts`):** Native `NexosModelRouter`, `NexosSwarm`/`SwarmCluster`, `CRDTRegister`, `NexosHive`/`HiveQueen`, and `NexosClient` in both Python (`nexos-sdk`) and TypeScript (`@nexos/sdk`).

---

## Architecture & Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Animations & Scroll Interactions:** **GSAP (`gsap` + `ScrollTrigger`)** driving the sticky 6-stage rotating Agent Development Lifecycle wheel (`Build -> Test -> Deploy -> Monitor -> Iterate -> Govern`), adaptive dark/light glass navbar, vertical timeline dot scrubbing, and scroll-tracked footer wordmark spotlight
- **Carousels & Syntax Highlighting:** **Swiper.js** customer story carousel + **Highlight.js** Python/TypeScript/Bash SDK code blocks
- **Design System:** Dual-surface v2 token palette (`#030710` obsidian navy, `#0d1322` / `#161f34` card surfaces, `#2f4b68` borders, `#006ddd` cobalt accent, `#7fc8ff` sky-blue display highlights, `#f2faff` / `#ffffff` ice-light content sections) paired with **Manrope** + **IBM Plex Mono** typography

---

## Route Map (34+ App Routes & APIs)

- `/` — Monochrome cycling art hero, floating customer marquees, sticky GSAP lifecycle wheel, Swarms & Hive-Minds + OSS interactive cards, Frontier Savings Explorer, and customer stories
- `/swarms` — Decentralized CRDT Swarms + live work-stealing & failover simulator
- `/hive-mind` — Queen-Worker Hive-Minds + live Quadratic Voting $C(v)=v^2$ simulator
- `/llm-routing` — Dynamic Frontier LLM Routing + interactive Gemini 4 / Claude 5.5 router & empirical proof
- `/dashboard` — Paywalled LangSmith-grade Control Plane Dashboard (10 modules)
- `/pricing` — Profit-maximizing commercial paywall tiers + Frontier ROI & Payback Calculator
- `/login` & `/signup` — Workspace authentication & onboarding
- `/langsmith/{engine,observability,evaluation,sandboxes,agent-server,managed-agents,fleet,llm-gateway}` — Complete product pages
- `/langchain`, `/langgraph`, `/deep-agents`, `/neural-mesh`, `/docs`, `/docs/[...slug]`, `/customers`
- `/api/auth/{signup,login,logout,me}`, `/api/billing/upgrade`, `/api/dashboard/state`

---

## Quickstart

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

### Using the Bundled SDKs

- **Python SDK:** [`sdk/python/nexos_sdk/__init__.py`](./sdk/python/nexos_sdk/__init__.py)
- **TypeScript SDK:** [`sdk/ts/src/index.ts`](./sdk/ts/src/index.ts)

## License

Apache-2.0
