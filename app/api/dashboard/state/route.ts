import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSessionUser, toPublicUser, updateUser, UserAgentRecord } from "@/lib/auth-server";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.plan === "free_locked") {
    return NextResponse.json(
      { error: "Active paid plan required to access the Nexos Control Plane.", paywall: true },
      { status: 402 }
    );
  }
  return NextResponse.json({
    user: toPublicUser(user),
    agents: user.agents,
    routingConfig: user.routingConfig,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.plan === "free_locked") {
    return NextResponse.json({ error: "Active paid plan required.", paywall: true }, { status: 402 });
  }

  try {
    const body = await req.json();
    const action = String(body.action || "create_agent");

    if (action === "create_agent") {
      const arch = body.architecture || "swarm";
      if (arch === "hive-mind" && user.plan === "builder") {
        return NextResponse.json(
          { error: "Hive-Mind clusters require Growth Team ($149/seat) or higher.", paywall: true },
          { status: 402 }
        );
      }
      const newAgent: UserAgentRecord = {
        id: `ag_${crypto.randomBytes(5).toString("hex")}`,
        name: String(body.name || "Untitled Nexos Agent").slice(0, 80),
        architecture: arch,
        routingPolicy: body.routingPolicy || "auto-frontier-cascade",
        tools: Array.isArray(body.tools) ? body.tools.slice(0, 8) : ["sandbox_pytest", "github_mcp"],
        repoSource: body.repoSource ? String(body.repoSource).slice(0, 120) : undefined,
        status: "running",
        monthlyRuns: 12500,
        monthlyCostUsd: 18,
        monthlySavedUsd: 142,
        cacheHitPct: 64.0,
        createdAt: new Date().toISOString(),
      };
      user.agents = [newAgent, ...user.agents];
      updateUser(user);
      return NextResponse.json({ ok: true, agent: newAgent, agents: user.agents });
    }

    if (action === "toggle_agent") {
      const id = String(body.id || "");
      user.agents = user.agents.map((a) =>
        a.id === id ? { ...a, status: a.status === "running" ? "paused" : "running" } : a
      );
      updateUser(user);
      return NextResponse.json({ ok: true, agents: user.agents });
    }

    if (action === "delete_agent") {
      const id = String(body.id || "");
      user.agents = user.agents.filter((a) => a.id !== id);
      updateUser(user);
      return NextResponse.json({ ok: true, agents: user.agents });
    }

    if (action === "update_routing") {
      user.routingConfig = {
        ...user.routingConfig,
        reflexCacheEnabled: Boolean(body.reflexCacheEnabled ?? user.routingConfig.reflexCacheEnabled),
        piiRedactionEnabled: Boolean(body.piiRedactionEnabled ?? user.routingConfig.piiRedactionEnabled),
        monthlyBudgetCapUsd: Math.max(100, Number(body.monthlyBudgetCapUsd ?? user.routingConfig.monthlyBudgetCapUsd)),
        easyModel: String(body.easyModel || user.routingConfig.easyModel),
        mediumModel: String(body.mediumModel || user.routingConfig.mediumModel),
        hardModel: String(body.hardModel || user.routingConfig.hardModel),
      };
      updateUser(user);
      return NextResponse.json({ ok: true, routingConfig: user.routingConfig });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
