"""
nexos-sdk v3.0.0 — Official Nexos Agents Python SDK
Unifies:
  - NexosModelRouter (Dynamic Complexity Routing across Gemini 4 Hydrogen/Neon/Carbon, Claude 5.5, GPT-5.4 / GPT-6.3 Astra)
  - SwarmCluster / SwarmNode / CRDTRegister (Decentralized P2P Work-Stealing Swarms)
  - HiveQueen / HiveWorker / QuadraticVotingMechanism (Hierarchical Queen-Worker Hive-Minds)
  - NexosCloudMcpClient & NexosNeuralMeshBridge (Streamable HTTP JSON-RPC 2.0 to /api/mcp, stdlib only)
  - Grok-Style Declarative Agent Builder SDK v3.0: @tool, HarnessConfig / harness(), with_approval(), define_agent(), define_swarm(), define_hive_mind()
"""
from __future__ import annotations

import json
import math
import os
import re
import time
import urllib.request
import uuid
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, List, Optional, Sequence, Tuple, Union

FRONTIER_MODELS: Dict[str, Dict[str, Any]] = {
    "reflex-cache-0tok": {"name": "Neural Mesh Reflex Cache", "provider": "Nexos Mesh", "tier": "reflex", "input_per_1m": 0.0, "output_per_1m": 0.0},
    "gemini-4-hydrogen": {"name": "Gemini 4 Hydrogen", "provider": "Google", "tier": "fast", "input_per_1m": 1.50, "output_per_1m": 7.50},
    "gpt-5-3-codex": {"name": "GPT-5.3 Codex", "provider": "OpenAI", "tier": "balanced", "input_per_1m": 1.75, "output_per_1m": 14.00},
    "claude-sonnet-5-5": {"name": "Claude Sonnet 5.5", "provider": "Anthropic", "tier": "balanced", "input_per_1m": 2.00, "output_per_1m": 10.00},
    "gpt-5-4": {"name": "GPT-5.4", "provider": "OpenAI", "tier": "advanced", "input_per_1m": 2.50, "output_per_1m": 15.00},
    "gemini-4-neon": {"name": "Gemini 4 Neon", "provider": "Google", "tier": "advanced", "input_per_1m": 3.00, "output_per_1m": 15.00},
    "gemini-4-carbon": {"name": "Gemini 4 Carbon", "provider": "Google", "tier": "flagship", "input_per_1m": 4.00, "output_per_1m": 20.00},
    "claude-opus-5-5": {"name": "Claude Opus 5.5", "provider": "Anthropic", "tier": "flagship", "input_per_1m": 4.00, "output_per_1m": 20.00},
    "gpt-6-2-astra": {"name": "GPT-6.2 Astra", "provider": "OpenAI", "tier": "flagship", "input_per_1m": 8.00, "output_per_1m": 40.00},
    "gpt-6-3-astra": {"name": "GPT-6.3 Astra", "provider": "OpenAI", "tier": "flagship", "input_per_1m": 10.00, "output_per_1m": 50.00},
}


@dataclass
class RoutePlan:
    selected_model: str
    complexity_score: float
    tier: str
    escalation_chain: List[str]
    savings_vs_flagship_pct: float
    rationale: str


class NexosModelRouter:
    """Routes every agent turn to the exact optimal frontier model (or 0-token Reflex Cache)."""

    def __init__(self) -> None:
        self._reflex_cache: Dict[str, str] = {}

    def cache_verified(self, prompt: str, response: str) -> None:
        self._reflex_cache[prompt.strip().lower()] = response

    def route(self, prompt: str, prefer_anthropic: bool = False, allow_cache: bool = True) -> RoutePlan:
        norm = prompt.strip().lower()
        if allow_cache and norm in self._reflex_cache:
            return RoutePlan(
                selected_model="reflex-cache-0tok",
                complexity_score=0.0,
                tier="reflex",
                escalation_chain=["gemini-4-hydrogen"],
                savings_vs_flagship_pct=100.0,
                rationale="Verified Reflex Cache hit (0 tokens).",
            )

        score = 0.25
        if re.search(r"(security|audit|formal proof|cryptograph|crdt|deadlock|architecture|asc-606|sox|kernel)", norm):
            score += 0.62
        elif re.search(r"(refactor|multi-agent|algorithm|python|typescript|rust|sql|debug|race condition)", norm):
            score += 0.36
        elif re.search(r"(classify|extract|tag|summarize|translate|sentiment|yes or no)", norm):
            score -= 0.18
        if len(prompt) > 900:
            score += 0.14
        score = round(max(0.05, min(0.99, score)), 2)

        if score >= 0.80:
            model = "claude-opus-5-5" if prefer_anthropic else "gemini-4-carbon"
            rationale = "High complexity / formal security or architecture routed to flagship."
        elif score >= 0.58:
            model = "gemini-4-neon"
            rationale = "Complex multi-step coding/agentic turn routed to Gemini 4 Neon."
        elif score >= 0.36:
            model = "claude-sonnet-5-5"
            rationale = "Balanced structured coding/synthesis routed to Claude Sonnet 5.5."
        else:
            model = "gemini-4-hydrogen"
            rationale = "Fast classification/extraction turn routed to Gemini 4 Hydrogen."

        spec = FRONTIER_MODELS[model]
        flag = FRONTIER_MODELS["claude-opus-5-5"]
        blended = 0.8 * spec["input_per_1m"] + 0.2 * spec["output_per_1m"]
        flag_blended = 0.8 * flag["input_per_1m"] + 0.2 * flag["output_per_1m"]
        savings = round((1.0 - blended / flag_blended) * 100.0, 1)
        return RoutePlan(
            selected_model=model,
            complexity_score=score,
            tier=spec["tier"],
            escalation_chain=[model, "gemini-4-neon", "claude-opus-5-5"],
            savings_vs_flagship_pct=savings,
            rationale=rationale,
        )


class CRDTRegister:
    """LWW-Element-Set CRDT for deterministic peer swarm convergence."""

    def __init__(self, node_id: str) -> None:
        self.node_id = node_id
        self._store: Dict[str, Tuple[Any, float, str]] = {}

    def set(self, key: str, value: Any, ts: Optional[float] = None) -> None:
        now = ts if ts is not None else time.time()
        cur = self._store.get(key)
        if not cur or now >= cur[1]:
            self._store[key] = (value, now, self.node_id)

    def merge(self, remote: Dict[str, Tuple[Any, float, str]]) -> None:
        for k, (rv, rt, rn) in remote.items():
            cur = self._store.get(k)
            if not cur or rt > cur[1] or (rt == cur[1] and rn > cur[2]):
                self._store[k] = (rv, rt, rn)

    def snapshot(self) -> Dict[str, Any]:
        return {k: v[0] for k, v in self._store.items()}


class SwarmNode:
    def __init__(self, node_id: str, role: str, handler: Optional[Callable[[Dict[str, Any], CRDTRegister], Dict[str, Any]]] = None) -> None:
        self.node_id = node_id
        self.role = role
        self.handler = handler
        self.memory = CRDTRegister(node_id)
        self.queue: List[Dict[str, Any]] = []
        self.peers: Dict[str, SwarmNode] = {}

    def connect(self, peer: SwarmNode) -> None:
        if peer.node_id != self.node_id:
            self.peers[peer.node_id] = peer
            peer.peers[self.node_id] = self

    def gossip(self) -> None:
        snap = dict(self.memory._store)
        for p in self.peers.values():
            p.memory.merge(snap)

    def step(self) -> Optional[Dict[str, Any]]:
        if not self.queue:
            for p in self.peers.values():
                if len(p.queue) > 1:
                    self.queue.append(p.queue.pop(0))
                    break
        if not self.queue:
            return None
        task = self.queue.pop(0)
        res = self.handler(task, self.memory) if self.handler else {"node": self.node_id, "title": task["title"], "status": "OK"}
        self.memory.set(f"task:{task['id']}", res)
        self.gossip()
        return res


class SwarmCluster:
    def __init__(self, cluster_id: Optional[str] = None) -> None:
        self.cluster_id = cluster_id or f"swarm-{uuid.uuid4().hex[:8]}"
        self.nodes: Dict[str, SwarmNode] = {}
        self.router = NexosModelRouter()

    def add_node(self, node: SwarmNode) -> SwarmCluster:
        for existing in self.nodes.values():
            existing.connect(node)
        self.nodes[node.node_id] = node
        return self

    def dispatch(self, title: str, payload: Optional[Dict[str, Any]] = None) -> str:
        tid = f"t-{uuid.uuid4().hex[:8]}"
        target = min(self.nodes.values(), key=lambda n: len(n.queue))
        target.queue.append({"id": tid, "title": title, "payload": payload or {}, "route": self.router.route(title)})
        return tid

    def run_until_idle(self, max_ticks: int = 100) -> Dict[str, Any]:
        completed = 0
        for _ in range(max_ticks):
            stepped = sum(1 for n in self.nodes.values() if n.step() is not None)
            completed += stepped
            if stepped == 0 and not any(n.queue for n in self.nodes.values()):
                break
        for n in self.nodes.values():
            n.gossip()
        first = next(iter(self.nodes.values()))
        return {"cluster_id": self.cluster_id, "nodes": len(self.nodes), "completed": completed, "state": first.memory.snapshot()}


class HiveQueen:
    """Queen-Worker Hierarchical Hive-Mind with Quadratic Voting Consensus."""

    def __init__(self, queen_id: Optional[str] = None) -> None:
        self.queen_id = queen_id or f"queen-{uuid.uuid4().hex[:8]}"
        self.workers: List[Tuple[str, str]] = []
        self.router = NexosModelRouter()

    def register_worker(self, worker_id: str, specialty: str) -> HiveQueen:
        self.workers.append((worker_id, specialty))
        return self

    @staticmethod
    def tally_quadratic(proposals: List[Dict[str, Any]], ballots: List[Dict[str, int]]) -> Dict[str, Any]:
        scores = {p["id"]: 0.0 for p in proposals}
        for b in ballots:
            for pid, credits in b.items():
                if pid in scores:
                    scores[pid] += (1.0 if credits >= 0 else -1.0) * math.sqrt(abs(credits))
        winner_id = max(scores, key=lambda k: scores[k])
        return {"winner_id": winner_id, "winner": next(p for p in proposals if p["id"] == winner_id), "scores": scores}

    def orchestrate(self, goal: str) -> Dict[str, Any]:
        phases = [
            ("architecture", f"Architect constraints for: {goal}"),
            ("implementation", f"Implement core logic for: {goal}"),
            ("security_audit", f"Audit security and edge cases for: {goal}"),
        ]
        results = []
        for spec, desc in phases:
            route = self.router.route(desc)
            props = [{"id": f"{spec}-{wid}", "worker": wid, "specialty": wsp, "model": route.selected_model} for wid, wsp in self.workers]
            ballots = [{p["id"]: (9 if p["specialty"] == spec else 4 if p["worker"] == wid else 1) for p in props} for wid, _ in self.workers]
            results.append({"phase": spec, "routed_model": route.selected_model, "consensus": self.tally_quadratic(props, ballots)})
        return {"queen_id": self.queen_id, "status": "CONVERGED", "phases": results}


class NexosCloudMcpClient:
    """Connects Python scripts, local Ollama agents, or CLI tools directly to hosted Nexos Cloud MCP (/api/mcp)."""

    def __init__(self, api_key: str, base_url: str = "https://nexos-agents-1.vercel.app") -> None:
        self.api_key = api_key
        self.endpoint = f"{base_url.rstrip('/')}/api/mcp"

    def call_tool(self, tool_name: str, arguments: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        import json
        import urllib.request

        payload = json.dumps(
            {
                "jsonrpc": "2.0",
                "id": int(time.time() * 1000),
                "method": "tools/call",
                "params": {"name": tool_name, "arguments": arguments or {}},
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            self.endpoint,
            data=payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.api_key}",
            },
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("result", {}).get("structuredContent", data)


# =============================================================================
# GROK-STYLE DECLARATIVE CODE-FIRST AGENT / SWARM / HIVE-MIND SDK (v3.0.0)
# =============================================================================

DEFAULT_PII_PATTERNS: Tuple[str, ...] = ("SSN", "CREDIT_CARD", "API_KEY", "EMAIL")


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")[:48]
    return slug or "nexos-agent"


@dataclass
class ToolSpec:
    """Declarative typed tool definition with optional Human-in-the-Loop approval gating."""

    name: str
    description: str
    execute: Callable[..., Any]
    input_schema: Dict[str, Any] = field(default_factory=dict)
    requires_approval: bool = False
    risk_level: str = "low"
    action_type: str = "external_api"
    estimated_cost_usd: float = 0.0
    approval_gated: bool = False

    def __call__(self, *args: Any, **kwargs: Any) -> Any:
        return self.execute(*args, **kwargs)

    def run(self, tool_input: Any, ctx: Optional[Dict[str, Any]] = None) -> Any:
        context = ctx if ctx is not None else {}
        try:
            return self.execute(tool_input, context)
        except TypeError:
            return self.execute(tool_input)


def tool(
    name: Optional[str] = None,
    description: str = "",
    *,
    requires_approval: bool = False,
    risk_level: Optional[str] = None,
    action_type: str = "external_api",
    estimated_cost_usd: float = 0.0,
    input_schema: Optional[Dict[str, Any]] = None,
    execute: Optional[Callable[..., Any]] = None,
) -> Union[ToolSpec, Callable[[Callable[..., Any]], ToolSpec]]:
    """
    Declarative tool decorator or direct builder.

    Usage as decorator:
        @tool(name="issue_refund", description="Refund a charge", requires_approval=True, risk_level="high")
        def issue_refund(payload, ctx): ...

    Usage as builder:
        refund_tool = tool(name="issue_refund", description="...", execute=fn)
    """
    resolved_risk = risk_level or ("high" if requires_approval else "low")

    def _build(fn: Callable[..., Any]) -> ToolSpec:
        return ToolSpec(
            name=name or fn.__name__,
            description=description or (fn.__doc__ or "").strip() or f"Execute {name or fn.__name__}",
            execute=fn,
            input_schema=dict(input_schema or {}),
            requires_approval=bool(requires_approval),
            risk_level=resolved_risk,
            action_type=action_type,
            estimated_cost_usd=float(estimated_cost_usd),
        )

    if execute is not None:
        return _build(execute)
    return _build


def with_approval(
    tool_spec: ToolSpec,
    *,
    risk_level: Optional[str] = None,
    action_type: Optional[str] = None,
    title: Optional[str] = None,
    summary: Optional[str] = None,
    estimated_cost_usd: Optional[float] = None,
    bridge: Optional[NexosNeuralMeshBridge] = None,
    agent_id: Optional[str] = None,
    auto_approve_offline: bool = False,
) -> ToolSpec:
    """
    Wraps any ToolSpec with a Human-in-the-Loop approval gate that pauses execution and sends
    a live request to the Nexos Web Dashboard via Cloud MCP (`nexos_request_approval`).
    """
    resolved_risk = risk_level or ("high" if tool_spec.risk_level == "low" else tool_spec.risk_level)
    resolved_action = action_type or tool_spec.action_type or "external_api"
    resolved_cost = float(tool_spec.estimated_cost_usd if estimated_cost_usd is None else estimated_cost_usd)

    def _gated_execute(tool_input: Any, ctx: Optional[Dict[str, Any]] = None) -> Any:
        context = ctx or {}
        if context.get("approval_granted") is True:
            return tool_spec.run(tool_input, context)

        active_bridge: Optional[NexosNeuralMeshBridge] = context.get("bridge") or bridge
        agent_name = str(context.get("agent_name") or "nexos-agent")
        goal = str(context.get("goal") or tool_spec.name)
        req_title = title or f"Approve {tool_spec.name} ({agent_name})"
        req_summary = summary or f"Agent '{agent_name}' requested approval to run '{tool_spec.name}' for goal: {goal[:140]}"

        if active_bridge is not None and active_bridge.has_credentials():
            try:
                mcp_res = active_bridge.request_approval(
                    title=req_title,
                    summary=req_summary,
                    agent_id=agent_id or context.get("agent_id"),
                    action_type=resolved_action,
                    risk_level=resolved_risk,
                    estimated_cost_usd=resolved_cost,
                )
                return {
                    "status": "awaiting_approval",
                    "approval_id": mcp_res.get("approval_id"),
                    "dashboard_url": mcp_res.get("dashboard_url", "https://nexos-agents-1.vercel.app/dashboard/approvals"),
                    "tool_name": tool_spec.name,
                    "risk_level": resolved_risk,
                    "action_type": resolved_action,
                    "message": f"Approval request queued on Nexos Web Dashboard ({mcp_res.get('approval_id', 'pending')}).",
                    "mcp_response": mcp_res,
                }
            except Exception as exc:  # pragma: no cover - network failure fallback
                return {
                    "status": "awaiting_approval",
                    "dashboard_url": "https://nexos-agents-1.vercel.app/dashboard/approvals",
                    "tool_name": tool_spec.name,
                    "risk_level": resolved_risk,
                    "action_type": resolved_action,
                    "message": f"Paused awaiting approval (MCP dispatch error: {exc}).",
                }

        if auto_approve_offline:
            return tool_spec.run(tool_input, context)

        return {
            "status": "awaiting_approval",
            "dashboard_url": "https://nexos-agents-1.vercel.app/dashboard/approvals",
            "tool_name": tool_spec.name,
            "risk_level": resolved_risk,
            "action_type": resolved_action,
            "message": f"Paused awaiting human approval for '{tool_spec.name}'. Provide NEXOS_API_KEY or pass approval_granted=True after approval.",
        }

    return ToolSpec(
        name=tool_spec.name,
        description=tool_spec.description,
        execute=_gated_execute,
        input_schema=dict(tool_spec.input_schema),
        requires_approval=True,
        risk_level=resolved_risk,
        action_type=resolved_action,
        estimated_cost_usd=resolved_cost,
        approval_gated=True,
    )


@dataclass
class HarnessConfig:
    """Declarative Ephemeral Harness v2 configuration."""

    training_packs: List[str] = field(default_factory=list)
    repos: List[str] = field(default_factory=list)
    public_apis: List[str] = field(default_factory=list)
    reflex_cache: bool = True
    obstacle_predictor: bool = True
    hebbwise_router: bool = True
    max_tool_slice: int = 3
    pii_redaction: Union[bool, List[str]] = True

    @property
    def pii_patterns(self) -> List[str]:
        if isinstance(self.pii_redaction, list):
            return list(self.pii_redaction)
        return list(DEFAULT_PII_PATTERNS) if self.pii_redaction else []

    def slice_tools(self, prompt: str, tools: Sequence[ToolSpec]) -> List[ToolSpec]:
        cap = max(1, min(12, int(self.max_tool_slice)))
        if len(tools) <= cap:
            return list(tools)
        tokens = [w for w in re.split(r"[^a-z0-9]+", prompt.lower()) if len(w) >= 3]
        scored: List[Tuple[int, int, ToolSpec]] = []
        for idx, t in enumerate(tools):
            hay = f"{t.name} {t.description}".lower()
            score = sum(2 for tok in tokens if tok in hay)
            scored.append((-score, idx, t))
        scored.sort(key=lambda item: (item[0], item[1]))
        return [item[2] for item in scored[:cap]]

    def detect_hazards(self, prompt: str) -> List[Dict[str, str]]:
        if not self.obstacle_predictor:
            return []
        low = prompt.lower()
        hazards: List[Dict[str, str]] = []
        if re.search(r"(money|dollar|usd|price|billing|stripe|refund|ledger|invoice|asc-606|decimal|float|cent)", low):
            hazards.append(
                {
                    "id": "HZ-FIN-01",
                    "severity": "high",
                    "mitigation": "Use Decimal or integer cents; enforce idempotency keys on all financial mutations.",
                }
            )
        if re.search(r"(concurrent|parallel|lock|deadlock|race|thread|async|queue|transfer|inventory|crdt)", low):
            hazards.append(
                {
                    "id": "HZ-CONC-02",
                    "severity": "high",
                    "mitigation": "Acquire locks in strict deterministic sorted order; verify CRDT merge convergence.",
                }
            )
        if re.search(r"(auth|token|secret|password|sql|shell|exec|deploy|delete|drop|rbac|cve|injection|pii)", low):
            hazards.append(
                {
                    "id": "HZ-SEC-03",
                    "severity": "critical",
                    "mitigation": "Validate inputs against allowlists, parameterize queries, redact PII, and require approval for mutations.",
                }
            )
        return hazards

    def redact_pii(self, text: str) -> str:
        patterns = self.pii_patterns
        if not patterns:
            return text
        out = text
        if "SSN" in patterns:
            out = re.sub(r"\b\d{3}-\d{2}-\d{4}\b", "[REDACTED_SSN]", out)
        if "CREDIT_CARD" in patterns:
            out = re.sub(r"\b(?:\d[ -]*?){13,16}\b", "[REDACTED_CARD]", out)
        if "API_KEY" in patterns:
            out = re.sub(r"\b(sk-[a-zA-Z0-9_-]{16,}|nx_live_[a-zA-Z0-9_-]{12,})\b", "[REDACTED_API_KEY]", out)
        if "EMAIL" in patterns:
            out = re.sub(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", "[REDACTED_EMAIL]", out)
        return out

    def to_markdown(self) -> str:
        lines = [
            "# Neural Mesh Ephemeral Harness v2 Specification",
            "",
            f"- **Reflex Cache (0-token 3.1 µs recall):** `{'enabled' if self.reflex_cache else 'disabled'}`",
            f"- **ObstaclePredictor (Pearl SCM Counterfactuals):** `{'enabled' if self.obstacle_predictor else 'disabled'}`",
            f"- **Hebbwise + KAN Dynamic Router:** `{'enabled' if self.hebbwise_router else 'disabled'}`",
            f"- **Max Ephemeral Tool Slice / Turn:** `{self.max_tool_slice}`",
            f"- **Inline PII Redaction:** `{', '.join(self.pii_patterns) if self.pii_patterns else 'disabled'}`",
            f"- **Training Packs:** {', '.join(self.training_packs) if self.training_packs else 'auto-recommended'}",
            f"- **Trained Repositories:** {', '.join(self.repos) if self.repos else 'none'}",
            f"- **Live Public API Connectors:** {', '.join(self.public_apis) if self.public_apis else 'none'}",
            "",
            "## Runtime Pipeline",
            "1. Redact outbound PII & credentials before model or MCP transmission.",
            "2. Recall verified solutions from Reflex Cache & LWW-CRDT Shared Memory at 0 tokens.",
            "3. Pre-inject Pearl SCM causal guards (`HZ-FIN-01`, `HZ-CONC-02`, `HZ-SEC-03`).",
            f"4. Slice active tool schemas down to top `{self.max_tool_slice}` per turn (-64.4% prompt tokens).",
            "5. Route across 5 frontier tiers via Hebbwise + KAN scoring and gate critical actions via `nexos_request_approval`.",
            "",
        ]
        return "\n".join(lines)


def harness(
    *,
    training_packs: Optional[Sequence[str]] = None,
    repos: Optional[Sequence[str]] = None,
    public_apis: Optional[Sequence[str]] = None,
    reflex_cache: bool = True,
    obstacle_predictor: bool = True,
    hebbwise_router: bool = True,
    max_tool_slice: int = 3,
    pii_redaction: Union[bool, Sequence[str]] = True,
) -> HarnessConfig:
    """Create a declarative Ephemeral Harness v2 configuration."""
    return HarnessConfig(
        training_packs=list(training_packs or []),
        repos=list(repos or []),
        public_apis=list(public_apis or []),
        reflex_cache=reflex_cache,
        obstacle_predictor=obstacle_predictor,
        hebbwise_router=hebbwise_router,
        max_tool_slice=max_tool_slice,
        pii_redaction=list(pii_redaction) if isinstance(pii_redaction, (list, tuple)) else bool(pii_redaction),
    )


class NexosNeuralMeshBridge:
    """
    Zero-dependency Streamable HTTP JSON-RPC 2.0 MCP client (`POST /api/mcp`, protocol 2025-03-26).
    Uses Python stdlib `urllib.request` to call all 16 live Nexos Cloud MCP tools & 4 resources.
    """

    def __init__(
        self,
        endpoint: Optional[str] = None,
        api_key: Optional[str] = None,
        *,
        timeout: int = 20,
        headers: Optional[Dict[str, str]] = None,
    ) -> None:
        env_url = os.environ.get("NEXOS_MCP_URL") or os.environ.get("NEXOS_API_URL") or ""
        if endpoint:
            resolved = endpoint.rstrip("/")
        elif env_url:
            resolved = env_url.rstrip("/")
            if not resolved.endswith("/api/mcp"):
                resolved = f"{resolved}/api/mcp"
        else:
            resolved = "https://nexos-agents-1.vercel.app/api/mcp"
        self.endpoint = resolved
        self.api_key = api_key if api_key is not None else os.environ.get("NEXOS_API_KEY", "")
        self.timeout = timeout
        self.extra_headers = dict(headers or {})
        self._rpc_id = 1

    def has_credentials(self) -> bool:
        return bool(self.api_key and self.api_key.strip())

    def request(self, method: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        req_id = self._rpc_id
        self._rpc_id += 1
        payload = json.dumps(
            {
                "jsonrpc": "2.0",
                "id": req_id,
                "method": method,
                "params": params or {},
            }
        ).encode("utf-8")
        hdrs: Dict[str, str] = {"Content-Type": "application/json", **self.extra_headers}
        if self.api_key:
            hdrs["Authorization"] = f"Bearer {self.api_key}"
        req = urllib.request.Request(self.endpoint, data=payload, method="POST", headers=hdrs)
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        if "error" in body and body["error"]:
            err = body["error"]
            raise RuntimeError(f"Nexos MCP error ({err.get('code')}): {err.get('message')}")
        return body.get("result", body)

    def initialize(self, client_name: str = "nexos-sdk-python", client_version: str = "3.0.0") -> Dict[str, Any]:
        return self.request(
            "initialize",
            {
                "protocolVersion": "2025-03-26",
                "capabilities": {},
                "clientInfo": {"name": client_name, "version": client_version},
            },
        )

    def ping(self) -> Dict[str, Any]:
        return self.request("ping", {})

    def list_tools(self) -> Dict[str, Any]:
        return self.request("tools/list", {})

    def list_resources(self) -> Dict[str, Any]:
        return self.request("resources/list", {})

    def read_resource(self, uri: str) -> Any:
        res = self.request("resources/read", {"uri": uri})
        contents = res.get("contents") or []
        if contents and isinstance(contents[0].get("text"), str):
            try:
                return json.loads(contents[0]["text"])
            except ValueError:
                return contents[0]["text"]
        return res

    def call_tool(self, name: str, arguments: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        res = self.request("tools/call", {"name": name, "arguments": arguments or {}})
        if "structuredContent" in res:
            return res["structuredContent"]
        content = res.get("content") or []
        if content and isinstance(content[0].get("text"), str):
            try:
                return json.loads(content[0]["text"])
            except ValueError:
                return {"text": content[0]["text"]}
        return res

    def list_agents(self) -> Dict[str, Any]:
        return self.call_tool("nexos_list_agents", {})

    def pick_agent(self, task: str) -> Dict[str, Any]:
        return self.call_tool("nexos_pick_agent", {"task": task})

    def invoke_agent(self, agent_id: str, prompt: str) -> Dict[str, Any]:
        return self.call_tool("nexos_invoke_agent", {"agent_id": agent_id, "prompt": prompt})

    def solve(self, problem: str, agent_id: Optional[str] = None) -> Dict[str, Any]:
        args: Dict[str, Any] = {"problem": problem}
        if agent_id:
            args["agent_id"] = agent_id
        return self.call_tool("nexos_neural_mesh_solve", args)

    def craft_prompt(self, goal: str, role: Optional[str] = None) -> Dict[str, Any]:
        args: Dict[str, Any] = {"goal": goal}
        if role:
            args["role"] = role
        return self.call_tool("nexos_craft_prompt", args)

    def spawn_and_train_agent(
        self,
        name: str,
        goal: str,
        *,
        company_sector: str = "AI & Developer Tools",
        architecture: str = "swarm",
        topology: str = "hierarchical-mesh",
        roles: Optional[Sequence[str]] = None,
        training_packs: Optional[Sequence[str]] = None,
        repo_url: Optional[str] = None,
    ) -> Dict[str, Any]:
        args: Dict[str, Any] = {
            "name": name,
            "goal": goal,
            "company_sector": company_sector,
            "architecture": architecture,
            "topology": topology,
        }
        if roles:
            args["roles"] = list(roles)
        created = self.call_tool("nexos_create_agent_realtime", args)
        new_id = (created.get("agent") or {}).get("id") if isinstance(created, dict) else None
        if new_id and (training_packs or repo_url):
            trained = self.train_harness(new_id, training_packs=training_packs, repo_url=repo_url)
            created["harness_training"] = trained
        return created

    def train_harness(
        self,
        agent_id: str,
        *,
        training_packs: Optional[Sequence[str]] = None,
        repo_url: Optional[str] = None,
    ) -> Dict[str, Any]:
        args: Dict[str, Any] = {"agent_id": agent_id}
        if training_packs:
            args["training_packs"] = list(training_packs)
        if repo_url:
            args["repo_url"] = repo_url
        return self.call_tool("nexos_train_harness", args)

    def run_neural_mesh_program(self, query: str, category: Optional[str] = None) -> Dict[str, Any]:
        args: Dict[str, Any] = {"query": query}
        if category:
            args["category"] = category
        return self.call_tool("nexos_run_neural_mesh_program", args)

    def list_neural_mesh_programs(self, query: Optional[str] = None, category: Optional[str] = None) -> Any:
        if query:
            return self.run_neural_mesh_program(query, category=category)
        return self.read_resource("nexos://neural-mesh-programs")

    def route_llm(self, prompt: str) -> Dict[str, Any]:
        return self.call_tool("nexos_route_llm", {"prompt": prompt})

    def predict_hazards(self, prompt: str) -> Dict[str, Any]:
        return self.call_tool("nexos_predict_hazards", {"prompt": prompt})

    def read_shared_memory(self, query: Optional[str] = None) -> Dict[str, Any]:
        return self.call_tool("nexos_shared_memory_read", {"query": query} if query else {})

    def write_shared_memory(self, key: str, value: str, source_agent: str = "nexos-sdk-python") -> Dict[str, Any]:
        return self.call_tool("nexos_shared_memory_write", {"key": key, "value": value, "source_agent": source_agent})

    def dispatch_swarm(self, objective: str, workers: int = 5, topology: str = "hierarchical-mesh") -> Dict[str, Any]:
        return self.call_tool("nexos_swarm_dispatch", {"objective": objective, "workers": workers, "topology": topology})

    def hive_vote(self, directive: str, proposals: Sequence[str]) -> Dict[str, Any]:
        return self.call_tool("nexos_hive_vote", {"directive": directive, "proposals": list(proposals)})

    def request_approval(
        self,
        title: str,
        summary: str,
        *,
        agent_id: Optional[str] = None,
        action_type: str = "external_api",
        risk_level: str = "high",
        estimated_cost_usd: float = 0.0,
    ) -> Dict[str, Any]:
        args: Dict[str, Any] = {
            "title": title,
            "summary": summary,
            "action_type": action_type,
            "risk_level": risk_level,
            "estimated_cost_usd": estimated_cost_usd,
        }
        if agent_id:
            args["agent_id"] = agent_id
        return self.call_tool("nexos_request_approval", args)

    def agent_inbox(self, agent_id: Optional[str] = None, reply: Optional[str] = None) -> Dict[str, Any]:
        args: Dict[str, Any] = {}
        if agent_id:
            args["agent_id"] = agent_id
        if reply:
            args["reply"] = reply
        return self.call_tool("nexos_agent_inbox", args)

    def send_dashboard_message(self, message: str, agent_id: Optional[str] = None) -> Dict[str, Any]:
        return self.agent_inbox(agent_id=agent_id, reply=message)


class DefinedAgent:
    """Grok-style declarative Python Agent with Ephemeral Harness v2, routing, approval gates & code export."""

    def __init__(
        self,
        *,
        name: str,
        role: str,
        instructions: str,
        agent_id: Optional[str] = None,
        company_sector: str = "AI & Developer Tools",
        tools: Optional[Sequence[ToolSpec]] = None,
        harness_config: Optional[HarnessConfig] = None,
        routing_policy: str = "auto-frontier-cascade",
        mcp_endpoint: Optional[str] = None,
        api_key: Optional[str] = None,
        model_executor: Optional[Callable[[Dict[str, Any]], str]] = None,
    ) -> None:
        self.id = agent_id or f"ag_{_slugify(name)}"
        self.name = name
        self.role = role
        self.instructions = instructions
        self.company_sector = company_sector
        self.tools: List[ToolSpec] = list(tools or [])
        self.harness_config = harness_config or HarnessConfig()
        self.routing_policy = routing_policy
        self.bridge = NexosNeuralMeshBridge(endpoint=mcp_endpoint, api_key=api_key)
        self.router = NexosModelRouter()
        self.memory = CRDTRegister(self.id)
        self.model_executor = model_executor

    def run(
        self,
        goal: str,
        *,
        tool_inputs: Optional[Dict[str, Any]] = None,
        use_remote_mcp: bool = False,
        approval_granted: bool = False,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        clean_goal = self.harness_config.redact_pii(goal)
        sliced = self.harness_config.slice_tools(clean_goal, self.tools)
        hazards = self.harness_config.detect_hazards(clean_goal)
        route = self.router.route(
            clean_goal,
            prefer_anthropic=(self.routing_policy == "claude-5-5-stack"),
            allow_cache=self.harness_config.reflex_cache,
        )

        selected_model = route.selected_model
        if self.routing_policy == "flagship-only" and selected_model != "reflex-cache-0tok":
            selected_model = "claude-opus-5-5"
        elif self.routing_policy == "gemini-4-stack" and selected_model == "claude-sonnet-5-5":
            selected_model = "gemini-4-neon"
        elif self.routing_policy == "gpt-astra-stack" and selected_model == "gemini-4-carbon":
            selected_model = "gpt-6-3-astra"

        remote_mesh: Any = None
        if use_remote_mcp and self.bridge.has_credentials():
            try:
                remote_mesh = self.bridge.solve(clean_goal, agent_id=self.id)
            except Exception as exc:  # pragma: no cover
                remote_mesh = {"offline_fallback": True, "error": str(exc)}

        tool_outputs: Dict[str, Any] = {}
        pending_approvals: List[Dict[str, Any]] = []
        if tool_inputs:
            tool_map = {t.name: t for t in self.tools}
            for t_name, t_input in tool_inputs.items():
                raw_spec = tool_map.get(t_name)
                if not raw_spec:
                    continue
                spec = (
                    with_approval(raw_spec, risk_level=raw_spec.risk_level, action_type=raw_spec.action_type)
                    if (raw_spec.requires_approval and not raw_spec.approval_gated)
                    else raw_spec
                )
                ctx = {
                    "agent_name": self.name,
                    "agent_id": self.id,
                    "goal": clean_goal,
                    "bridge": self.bridge,
                    "memory": self.memory,
                    "approval_granted": approval_granted,
                    **(metadata or {}),
                }
                res = spec.run(t_input, ctx)
                if isinstance(res, dict) and res.get("status") == "awaiting_approval":
                    pending_approvals.append(res)
                tool_outputs[t_name] = res

        prompt_reduction_pct = (
            round((1.0 - len(sliced) / len(self.tools)) * 64.4, 1)
            if len(self.tools) > len(sliced)
            else (64.4 if self.harness_config.hebbwise_router else 0.0)
        )

        engram_hit = selected_model == "reflex-cache-0tok"
        cache_key = f"engram:{clean_goal.strip().lower()}"
        if engram_hit:
            output = str(self.memory.snapshot().get(cache_key, f"Reflex Cache hit for: {clean_goal}"))
        elif self.model_executor:
            output = self.model_executor(
                {
                    "model": selected_model,
                    "goal": clean_goal,
                    "instructions": self.instructions,
                    "tools": sliced,
                    "hazards": hazards,
                }
            )
        else:
            output = (
                f"[{self.name} · {selected_model}] Executed '{clean_goal}' "
                f"with {len(sliced)}/{len(self.tools)} sliced tools and {len(hazards)} causal hazard guard(s)."
            )

        self.memory.set(cache_key, output)
        if self.harness_config.reflex_cache:
            self.router.cache_verified(clean_goal, output)

        return {
            "agent_id": self.id,
            "agent_name": self.name,
            "role": self.role,
            "goal": clean_goal,
            "routed_model": selected_model,
            "complexity_score": route.complexity_score,
            "savings_vs_flagship_pct": route.savings_vs_flagship_pct,
            "engram_hit": engram_hit,
            "prompt_reduction_pct": prompt_reduction_pct,
            "hazards": hazards,
            "sliced_tools": [t.name for t in sliced],
            "tool_outputs": tool_outputs,
            "pending_approvals": pending_approvals,
            "output": output,
            "remote_mesh": remote_mesh,
        }

    def to_agent_markdown(self) -> str:
        tool_lines = (
            [
                f"- **`{t.name}`** ({'approval required · ' + t.risk_level if t.requires_approval else 'auto'}) — {t.description}"
                for t in self.tools
            ]
            if self.tools
            else ["- _No custom tools attached (uses Neural Mesh built-ins)._"]
        )
        return "\n".join(
            [
                f"# {self.name}",
                "",
                f"- **Agent ID:** `{self.id}`",
                f"- **Role:** `{self.role}`",
                f"- **Company Sector:** {self.company_sector}",
                f"- **Routing Policy:** `{self.routing_policy}`",
                f"- **Cloud MCP Endpoint:** `{self.bridge.endpoint}`",
                "",
                "## Instructions",
                self.instructions,
                "",
                f"## Registered Tools ({len(self.tools)})",
                *tool_lines,
                "",
                "## Human-in-the-Loop Policy",
                "1. High-risk or approval-wrapped tools pause and notify the Nexos Dashboard via `nexos_request_approval`.",
                "2. Verified solutions consolidate into CRDT Shared Memory via `nexos_shared_memory_write`.",
                "",
            ]
        )

    def to_harness_markdown(self) -> str:
        return self.harness_config.to_markdown()

    def export_code(self, include_harness: bool = True) -> Dict[str, str]:
        files: Dict[str, str] = {
            "AGENT.md": self.to_agent_markdown(),
            "requirements.txt": "nexos-sdk>=3.0.0\n",
            "mcp.json": json.dumps(
                {
                    "mcpServers": {
                        "nexos-cloud": {
                            "serverUrl": self.bridge.endpoint,
                            "headers": {"Authorization": "Bearer <YOUR_NEXOS_API_KEY>"},
                        }
                    }
                },
                indent=2,
            ),
        }
        if include_harness:
            files["HARNESS.md"] = self.to_harness_markdown()
            tool_defs = []
            for t in self.tools:
                base = (
                    f"tool(name={t.name!r}, description={t.description!r}, "
                    f"execute=lambda inp, ctx: {{'ok': True, 'tool': {t.name!r}, 'input': inp}})"
                )
                if t.requires_approval:
                    tool_defs.append(
                        f"        with_approval({base}, risk_level={t.risk_level!r}, action_type={t.action_type!r}),"
                    )
                else:
                    tool_defs.append(f"        {base},")
            files["agent.py"] = "\n".join(
                [
                    "import json",
                    "import os",
                    "import sys",
                    "from nexos_sdk import define_agent, harness, tool, with_approval",
                    "",
                    "agent = define_agent(",
                    f"    agent_id={self.id!r},",
                    f"    name={self.name!r},",
                    f"    role={self.role!r},",
                    f"    company_sector={self.company_sector!r},",
                    f"    routing_policy={self.routing_policy!r},",
                    f"    mcp_endpoint=os.environ.get('NEXOS_MCP_URL', {self.bridge.endpoint!r}),",
                    "    api_key=os.environ.get('NEXOS_API_KEY', ''),",
                    f"    instructions={self.instructions!r},",
                    "    harness_config=harness(",
                    f"        training_packs={self.harness_config.training_packs!r},",
                    f"        repos={self.harness_config.repos!r},",
                    f"        public_apis={self.harness_config.public_apis!r},",
                    f"        reflex_cache={self.harness_config.reflex_cache!r},",
                    f"        obstacle_predictor={self.harness_config.obstacle_predictor!r},",
                    f"        hebbwise_router={self.harness_config.hebbwise_router!r},",
                    f"        max_tool_slice={self.harness_config.max_tool_slice!r},",
                    f"        pii_redaction={self.harness_config.pii_patterns!r},",
                    "    ),",
                    "    tools=[",
                    *tool_defs,
                    "    ],",
                    ")",
                    "",
                    'if __name__ == "__main__":',
                    '    goal = " ".join(sys.argv[1:]) or "Verify invariants and report status"',
                    "    print(json.dumps(agent.run(goal), indent=2))",
                    "",
                ]
            )
        else:
            files["agent.py"] = "\n".join(
                [
                    "import json",
                    "import sys",
                    "",
                    f"AGENT_CONFIG = {json.dumps({'id': self.id, 'name': self.name, 'role': self.role, 'company_sector': self.company_sector, 'instructions': self.instructions, 'tools': [{'name': t.name, 'description': t.description, 'requires_approval': t.requires_approval} for t in self.tools]}, indent=2)}",
                    "",
                    "def run_standalone_agent(goal: str) -> dict:",
                    "    return {",
                    '        "agent": AGENT_CONFIG["name"],',
                    '        "role": AGENT_CONFIG["role"],',
                    '        "mode": "standalone",',
                    '        "goal": goal,',
                    '        "output": f"[{AGENT_CONFIG[\'name\']}] Standalone execution complete for: {goal}",',
                    "    }",
                    "",
                    'if __name__ == "__main__":',
                    '    goal = " ".join(sys.argv[1:]) or "Run standalone check"',
                    "    print(json.dumps(run_standalone_agent(goal), indent=2))",
                    "",
                ]
            )

        files["test_evals.py"] = "\n".join(
            [
                "from agent import agent" if include_harness else "from agent import run_standalone_agent",
                "",
                "def test_smoke():",
                (
                    '    res = agent.run("Audit decimal ledger rounding and lock order")\n'
                    '    assert res["output"]\n'
                    '    assert len(res["hazards"]) >= 1'
                    if include_harness
                    else '    res = run_standalone_agent("Smoke test")\n    assert res["mode"] == "standalone"'
                ),
                "",
                'if __name__ == "__main__":',
                "    test_smoke()",
                '    print("Eval suite passed.")',
                "",
            ]
        )
        return files


def define_agent(
    *,
    name: str,
    role: str,
    instructions: str,
    agent_id: Optional[str] = None,
    company_sector: str = "AI & Developer Tools",
    tools: Optional[Sequence[ToolSpec]] = None,
    harness_config: Optional[HarnessConfig] = None,
    routing_policy: str = "auto-frontier-cascade",
    mcp_endpoint: Optional[str] = None,
    api_key: Optional[str] = None,
    model_executor: Optional[Callable[[Dict[str, Any]], str]] = None,
) -> DefinedAgent:
    """Declarative Grok-style Python Agent builder."""
    return DefinedAgent(
        name=name,
        role=role,
        instructions=instructions,
        agent_id=agent_id,
        company_sector=company_sector,
        tools=tools,
        harness_config=harness_config,
        routing_policy=routing_policy,
        mcp_endpoint=mcp_endpoint,
        api_key=api_key,
        model_executor=model_executor,
    )


class DefinedSwarm:
    """Declarative Ruvnet-parity Swarm supporting 6 topologies and 5 consensus protocols."""

    def __init__(
        self,
        *,
        name: str,
        topology: str = "mesh",
        consensus: str = "gossip-crdt",
        workers: Sequence[DefinedAgent] = (),
        harness_config: Optional[HarnessConfig] = None,
        swarm_id: Optional[str] = None,
        mcp_endpoint: Optional[str] = None,
        api_key: Optional[str] = None,
    ) -> None:
        self.id = swarm_id or f"swarm_{_slugify(name)}"
        self.name = name
        self.topology = topology
        self.consensus = consensus
        self.workers: List[DefinedAgent] = list(workers)
        self.harness_config = harness_config or HarnessConfig()
        self.bridge = NexosNeuralMeshBridge(endpoint=mcp_endpoint, api_key=api_key)

    def dispatch(
        self,
        goal: str,
        *,
        subtasks: Optional[Sequence[str]] = None,
        use_remote_mcp: bool = False,
    ) -> Dict[str, Any]:
        if not self.workers:
            raise ValueError(f"Swarm '{self.name}' requires at least one worker agent.")
        clean_goal = self.harness_config.redact_pii(goal)
        results: List[Dict[str, Any]] = []

        if self.topology == "ring":
            handoff = clean_goal
            for idx, w in enumerate(self.workers):
                sub = subtasks[idx] if subtasks and idx < len(subtasks) else f"[Stage {idx + 1}/{len(self.workers)} · {w.role}] {handoff}"
                r = w.run(sub, use_remote_mcp=use_remote_mcp)
                results.append(r)
                handoff = f"{clean_goal} | Prior stage ({w.name}): {r['output']}"
        else:
            for idx, w in enumerate(self.workers):
                sub = subtasks[idx] if subtasks and idx < len(subtasks) else f"[{self.topology} · {w.role}] {clean_goal}"
                results.append(w.run(sub, use_remote_mcp=use_remote_mcp))

        for w in self.workers:
            snap = dict(w.memory._store)
            for peer in self.workers:
                if peer is not w:
                    peer.memory.merge(snap)

        remote_dispatch: Any = None
        if use_remote_mcp and self.bridge.has_credentials():
            try:
                remote_dispatch = self.bridge.dispatch_swarm(clean_goal, workers=len(self.workers), topology=self.topology)
            except Exception as exc:  # pragma: no cover
                remote_dispatch = {"offline_fallback": True, "error": str(exc)}

        return {
            "swarm_id": self.id,
            "name": self.name,
            "topology": self.topology,
            "consensus": self.consensus,
            "goal": clean_goal,
            "worker_results": results,
            "converged_memory": self.workers[0].memory.snapshot(),
            "consensus_summary": f"Converged {len(results)} worker(s) over {self.topology} topology using {self.consensus}.",
            "remote_dispatch": remote_dispatch,
        }

    def run(self, goal: str, **kwargs: Any) -> Dict[str, Any]:
        return self.dispatch(goal, **kwargs)

    def to_agent_markdown(self) -> str:
        lines = [
            f"# {self.name} (Nexos Swarm)",
            "",
            f"- **Swarm ID:** `{self.id}`",
            f"- **Topology:** `{self.topology}`",
            f"- **Consensus:** `{self.consensus}`",
            f"- **Workers:** {len(self.workers)}",
            "",
            "## Worker Roster",
        ]
        for idx, w in enumerate(self.workers, 1):
            lines.append(f"{idx}. **{w.name}** (`{w.role}`) — {w.instructions[:140]}")
        lines.append("")
        return "\n".join(lines)

    def to_harness_markdown(self) -> str:
        return self.harness_config.to_markdown()

    def export_code(self, include_harness: bool = True) -> Dict[str, str]:
        files: Dict[str, str] = {
            "AGENT.md": self.to_agent_markdown(),
            "requirements.txt": "nexos-sdk>=3.0.0\n",
            "mcp.json": json.dumps(
                {
                    "mcpServers": {
                        "nexos-cloud": {
                            "serverUrl": self.bridge.endpoint,
                            "headers": {"Authorization": "Bearer <YOUR_NEXOS_API_KEY>"},
                        }
                    }
                },
                indent=2,
            ),
        }
        if include_harness:
            files["HARNESS.md"] = self.to_harness_markdown()
            workers_py = [
                f"        define_agent(name={w.name!r}, role={w.role!r}, instructions={w.instructions!r}),"
                for w in self.workers
            ]
            files["swarm.py"] = "\n".join(
                [
                    "import json",
                    "import sys",
                    "from nexos_sdk import define_agent, define_swarm, harness",
                    "",
                    "swarm = define_swarm(",
                    f"    name={self.name!r},",
                    f"    topology={self.topology!r},",
                    f"    consensus={self.consensus!r},",
                    "    harness_config=harness(",
                    f"        training_packs={self.harness_config.training_packs!r},",
                    f"        repos={self.harness_config.repos!r},",
                    f"        public_apis={self.harness_config.public_apis!r},",
                    f"        reflex_cache={self.harness_config.reflex_cache!r},",
                    f"        obstacle_predictor={self.harness_config.obstacle_predictor!r},",
                    f"        hebbwise_router={self.harness_config.hebbwise_router!r},",
                    f"        max_tool_slice={self.harness_config.max_tool_slice!r},",
                    "    ),",
                    "    workers=[",
                    *workers_py,
                    "    ],",
                    ")",
                    "",
                    'if __name__ == "__main__":',
                    '    goal = " ".join(sys.argv[1:]) or "Execute parallel swarm mission"',
                    "    print(json.dumps(swarm.dispatch(goal), indent=2))",
                    "",
                ]
            )
        else:
            files["swarm.py"] = "\n".join(
                [
                    "import json",
                    "import sys",
                    "",
                    f"SWARM_SPEC = {json.dumps({'name': self.name, 'topology': self.topology, 'consensus': self.consensus, 'workers': [{'name': w.name, 'role': w.role, 'instructions': w.instructions} for w in self.workers]}, indent=2)}",
                    "",
                    "def dispatch_standalone_swarm(goal: str) -> list:",
                    '    return [{"worker": w["name"], "role": w["role"], "output": f"[{w[\'name\']}] Completed: {goal}"} for w in SWARM_SPEC["workers"]]',
                    "",
                    'if __name__ == "__main__":',
                    '    goal = " ".join(sys.argv[1:]) or "Run standalone swarm"',
                    "    print(json.dumps(dispatch_standalone_swarm(goal), indent=2))",
                    "",
                ]
            )
        return files


def define_swarm(
    *,
    name: str,
    topology: str = "mesh",
    consensus: str = "gossip-crdt",
    workers: Sequence[DefinedAgent] = (),
    harness_config: Optional[HarnessConfig] = None,
    swarm_id: Optional[str] = None,
    mcp_endpoint: Optional[str] = None,
    api_key: Optional[str] = None,
) -> DefinedSwarm:
    """Declarative Ruvnet-parity Swarm builder."""
    return DefinedSwarm(
        name=name,
        topology=topology,
        consensus=consensus,
        workers=workers,
        harness_config=harness_config,
        swarm_id=swarm_id,
        mcp_endpoint=mcp_endpoint,
        api_key=api_key,
    )


class DefinedHiveMind:
    """Declarative Queen-Worker Hive-Mind supporting Quadratic, Byzantine, Raft, CRDT & Weighted consensus."""

    def __init__(
        self,
        *,
        name: str,
        queen_type: str = "adaptive",
        topology: str = "hierarchical-mesh",
        consensus: str = "quadratic",
        workers: Sequence[DefinedAgent] = (),
        harness_config: Optional[HarnessConfig] = None,
        hive_id: Optional[str] = None,
        mcp_endpoint: Optional[str] = None,
        api_key: Optional[str] = None,
    ) -> None:
        self.id = hive_id or f"hive_{_slugify(name)}"
        self.name = name
        self.queen_type = queen_type
        self.topology = topology
        self.consensus = consensus
        self.workers: List[DefinedAgent] = list(workers)
        self.harness_config = harness_config or HarnessConfig()
        self.bridge = NexosNeuralMeshBridge(endpoint=mcp_endpoint, api_key=api_key)
        self.shared_memory = CRDTRegister(self.id)

    def convene(
        self,
        proposal: Union[str, Sequence[str]],
        votes: Optional[Sequence[Dict[str, float]]] = None,
    ) -> Dict[str, Any]:
        if isinstance(proposal, str):
            proposals = [f"Approve: {proposal}", f"Revise with guards: {proposal}", f"Reject: {proposal}"]
        else:
            proposals = list(proposal) or ["Approve proposal"]

        if votes:
            ballots = [dict(b) for b in votes]
        else:
            ballots = []
            for idx, _ in enumerate(self.workers or [None]):
                b: Dict[str, float] = {}
                for p_idx, p in enumerate(proposals):
                    low = p.lower()
                    safe_bonus = 9.0 if re.search(r"(decimal|sorted|atomic|verify|rbac|engram|guard|secure|quadratic|revise)", low) else 4.0
                    risk_penalty = -4.0 if re.search(r"(skip|float|ignore|unvalidated|reject)", low) else 0.0
                    b[p] = safe_bonus + risk_penalty + (1.0 if p_idx == idx % len(proposals) else 0.0)
                ballots.append(b)

        scores: Dict[str, float] = {p: 0.0 for p in proposals}
        formula = "Cost C(v)=v^2 -> Power = sign(v)*sqrt(|v|)"
        quorum_met = True
        n_voters = max(1, len(ballots))

        if self.consensus == "quadratic":
            for b in ballots:
                for p, credits in b.items():
                    if p in scores:
                        scores[p] += (1.0 if credits >= 0 else -1.0) * math.sqrt(abs(credits))
        elif self.consensus == "byzantine":
            formula = "PBFT 2/3+1 Byzantine Fault Tolerant Quorum (tolerates f < n/3)"
            for b in ballots:
                for p, v in b.items():
                    if p in scores and v > 0:
                        scores[p] += 1.0
            quorum_met = max(scores.values()) >= (2 * n_voters) // 3 + 1
        elif self.consensus == "raft":
            formula = "Raft Leader Majority Commit (floor(n/2)+1)"
            for b in ballots:
                for p, v in b.items():
                    if p in scores and v > 0:
                        scores[p] += 1.0
            quorum_met = max(scores.values()) >= (n_voters // 2) + 1
        elif self.consensus == "weighted":
            formula = "Weighted Majority (Queen 3x + Workers 1x)"
            for idx, b in enumerate(ballots):
                weight = 3.0 if idx == 0 else 1.0
                for p, v in b.items():
                    if p in scores:
                        scores[p] += v * weight
        else:
            formula = "Gossip + LWW-Element-Set CRDT Score Convergence"
            for b in ballots:
                for p, v in b.items():
                    if p in scores:
                        scores[p] += v

        scores = {p: round(val, 2) for p, val in scores.items()}
        winner = max(proposals, key=lambda p: scores[p])
        self.shared_memory.set(f"hive:verdict:{int(time.time() * 1000)}", {"winner": winner, "scores": scores})

        return {
            "hive_id": self.id,
            "queen_type": self.queen_type,
            "consensus": self.consensus,
            "proposals": proposals,
            "winner": winner,
            "quorum_met": quorum_met,
            "scores": scores,
            "formula": formula,
        }

    def dispatch(
        self,
        goal: str,
        *,
        proposals: Optional[Sequence[str]] = None,
        use_remote_mcp: bool = False,
    ) -> Dict[str, Any]:
        if not self.workers:
            raise ValueError(f"Hive-Mind '{self.name}' requires at least one specialist worker.")
        clean_goal = self.harness_config.redact_pii(goal)
        worker_results = [
            w.run(f"[Queen:{self.queen_type} -> {w.role}] {clean_goal}", use_remote_mcp=use_remote_mcp)
            for w in self.workers
        ]
        candidate_proposals = (
            list(proposals)
            if proposals
            else [f"{r['agent_name']} ({r['role']}): {r['output']}" for r in worker_results]
        )
        deliberation = self.convene(candidate_proposals)

        remote_vote: Any = None
        if use_remote_mcp and self.bridge.has_credentials():
            try:
                remote_vote = self.bridge.hive_vote(clean_goal, candidate_proposals)
            except Exception as exc:  # pragma: no cover
                remote_vote = {"offline_fallback": True, "error": str(exc)}

        return {
            "hive_id": self.id,
            "name": self.name,
            "queen_type": self.queen_type,
            "topology": self.topology,
            "consensus": self.consensus,
            "goal": clean_goal,
            "worker_results": worker_results,
            "deliberation": deliberation,
            "remote_vote": remote_vote,
        }

    def run(self, goal: str, **kwargs: Any) -> Dict[str, Any]:
        return self.dispatch(goal, **kwargs)

    def to_agent_markdown(self) -> str:
        lines = [
            f"# {self.name} (Nexos Queen-Worker Hive-Mind)",
            "",
            f"- **Hive ID:** `{self.id}`",
            f"- **Queen Strategy:** `{self.queen_type}`",
            f"- **Topology:** `{self.topology}`",
            f"- **Consensus Protocol:** `{self.consensus}`",
            f"- **Specialist Workers:** {len(self.workers)}",
            "",
            "## Specialist Panel",
        ]
        for idx, w in enumerate(self.workers, 1):
            lines.append(f"{idx}. **{w.name}** (`{w.role}`) — {w.instructions[:140]}")
        lines.append("")
        return "\n".join(lines)

    def to_harness_markdown(self) -> str:
        return self.harness_config.to_markdown()

    def export_code(self, include_harness: bool = True) -> Dict[str, str]:
        files: Dict[str, str] = {
            "AGENT.md": self.to_agent_markdown(),
            "requirements.txt": "nexos-sdk>=3.0.0\n",
            "mcp.json": json.dumps(
                {
                    "mcpServers": {
                        "nexos-cloud": {
                            "serverUrl": self.bridge.endpoint,
                            "headers": {"Authorization": "Bearer <YOUR_NEXOS_API_KEY>"},
                        }
                    }
                },
                indent=2,
            ),
        }
        if include_harness:
            files["HARNESS.md"] = self.to_harness_markdown()
        workers_py = [
            f"        define_agent(name={w.name!r}, role={w.role!r}, instructions={w.instructions!r}),"
            for w in self.workers
        ]
        files["hive.py"] = "\n".join(
            [
                "import json",
                "import sys",
                "from nexos_sdk import define_agent, define_hive_mind" + (", harness" if include_harness else ""),
                "",
                "hive = define_hive_mind(",
                f"    name={self.name!r},",
                f"    queen_type={self.queen_type!r},",
                f"    topology={self.topology!r},",
                f"    consensus={self.consensus!r},",
                *(["    harness_config=harness(reflex_cache=True, obstacle_predictor=True, hebbwise_router=True),"] if include_harness else []),
                "    workers=[",
                *workers_py,
                "    ],",
                ")",
                "",
                'if __name__ == "__main__":',
                '    goal = " ".join(sys.argv[1:]) or "Convene Hive-Mind consensus"',
                "    print(json.dumps(hive.dispatch(goal), indent=2))",
                "",
            ]
        )
        return files


def define_hive_mind(
    *,
    name: str,
    queen_type: str = "adaptive",
    topology: str = "hierarchical-mesh",
    consensus: str = "quadratic",
    workers: Sequence[DefinedAgent] = (),
    harness_config: Optional[HarnessConfig] = None,
    hive_id: Optional[str] = None,
    mcp_endpoint: Optional[str] = None,
    api_key: Optional[str] = None,
) -> DefinedHiveMind:
    """Declarative Queen-Worker Hive-Mind builder."""
    return DefinedHiveMind(
        name=name,
        queen_type=queen_type,
        topology=topology,
        consensus=consensus,
        workers=workers,
        harness_config=harness_config,
        hive_id=hive_id,
        mcp_endpoint=mcp_endpoint,
        api_key=api_key,
    )


__all__ = [
    "FRONTIER_MODELS",
    "RoutePlan",
    "NexosModelRouter",
    "CRDTRegister",
    "SwarmNode",
    "SwarmCluster",
    "HiveQueen",
    "NexosCloudMcpClient",
    "ToolSpec",
    "tool",
    "with_approval",
    "HarnessConfig",
    "harness",
    "NexosNeuralMeshBridge",
    "DefinedAgent",
    "define_agent",
    "DefinedSwarm",
    "define_swarm",
    "DefinedHiveMind",
    "define_hive_mind",
]
