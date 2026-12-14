import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSessionUser, toPublicUser, updateUser, UserAgentRecord } from "@/lib/auth-server";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const isAdmin = user.role === "admin";
  if (!isAdmin && user.plan === "free_locked") {
    return NextResponse.json(
      { error: "Active paid plan required to access the Nexos Control Plane.", paywall: true },
      { status: 402 }
    );
  }
  return NextResponse.json({
    user: toPublicUser(user),
    agents: user.agents,
    sharedMemory: user.sharedMemory,
    routingConfig: user.routingConfig,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const isAdmin = user.role === "admin";
  if (!isAdmin && user.plan === "free_locked") {
    return NextResponse.json({ error: "Active paid plan required.", paywall: true }, { status: 402 });
  }

  try {
    const body = await req.json();
    const action = String(body.action || "create_agent");

    if (action === "create_agent") {
      const arch = body.architecture || "swarm";
      if (!isAdmin && arch === "hive-mind" && user.plan === "builder") {
        return NextResponse.json(
          { error: "Hive-Mind clusters require Growth Team ($159/seat annual · $199/seat monthly) or higher.", paywall: true },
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
        monthlyRuns: 24000,
        monthlyCostUsd: 34,
        monthlySavedUsd: 420,
        cacheHitPct: 66.0,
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

    if (action === "write_memory") {
      const key = String(body.key || "").trim().slice(0, 80);
      const value = String(body.value || "").trim().slice(0, 400);
      if (!key || !value) {
        return NextResponse.json({ error: "Both memory key and value are required." }, { status: 400 });
      }
      const entry = {
        key,
        value,
        sourceAgent: String(body.sourceAgent || "Control Plane").slice(0, 60),
        verified: true,
        updatedAt: new Date().toISOString(),
      };
      user.sharedMemory = [entry, ...user.sharedMemory.filter((m) => m.key !== key)].slice(0, 50);
      updateUser(user);
      return NextResponse.json({ ok: true, sharedMemory: user.sharedMemory });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
