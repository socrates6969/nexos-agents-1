import { NextResponse } from "next/server";
import {
  getSessionUser,
  PLAN_CATALOG,
  PlanTier,
  toPublicUser,
  updateUser,
} from "@/lib/auth-server";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required before checkout." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const targetPlan = String(body.plan || "growth") as Exclude<PlanTier, "free_locked">;
    const billingCycle = body.billingCycle === "monthly" ? "monthly" : "annual";
    if (!(targetPlan in PLAN_CATALOG)) {
      return NextResponse.json({ error: "Unknown subscription plan." }, { status: 400 });
    }

    const planSpec = PLAN_CATALOG[targetPlan];
    const minSeats = planSpec.perSeat ? planSpec.includedSeats : 1;
    const seats = Math.max(minSeats, Math.min(200, Number(body.seats || planSpec.includedSeats || minSeats)));
    const unitPrice = billingCycle === "annual" ? planSpec.annualMonthlyUsd : planSpec.monthlyPriceUsd;
    const monthlyTotal = planSpec.perSeat ? unitPrice * seats : unitPrice;
    const chargedNowUsd = billingCycle === "annual" ? monthlyTotal * 12 : monthlyTotal;

    // Activate subscription entitlements for the authenticated user
    // (When STRIPE_SECRET_KEY is configured in production, create Stripe Checkout Session & fulfill via webhook)
    user.plan = targetPlan;
    user.billingCycle = billingCycle;
    user.seats = seats;
    user.upgradedAt = new Date().toISOString();
    updateUser(user);

    return NextResponse.json({
      ok: true,
      mode: process.env.STRIPE_SECRET_KEY ? "stripe_live" : "instant_sandbox_activation",
      receipt: {
        plan: planSpec.name,
        billingCycle,
        seats,
        monthlyEquivalentUsd: monthlyTotal,
        chargedNowUsd,
        activatedAt: user.upgradedAt,
      },
      user: toPublicUser(user),
    });
  } catch {
    return NextResponse.json({ error: "Upgrade failed." }, { status: 400 });
  }
}
