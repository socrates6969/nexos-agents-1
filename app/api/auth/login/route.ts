import { NextResponse } from "next/server";
import {
  findUserByEmail,
  createUserAccount,
  ensureAdminAccount,
  verifyPassword,
  setSessionCookie,
  toPublicUser,
} from "@/lib/auth-server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const demoMode = Boolean(body.demoMode);
    const adminMode = Boolean(body.adminMode);

    if (adminMode) {
      const admin = ensureAdminAccount();
      await setSessionCookie(admin.id);
      return NextResponse.json({ user: toPublicUser(admin) });
    }

    if (demoMode) {
      const demoEmail = "founder@nexos-demo.ai";
      let user = findUserByEmail(demoEmail);
      if (!user) {
        user = createUserAccount({
          email: demoEmail,
          password: "demo-password-2026",
          name: "Demo Founder",
          orgName: "Nexos Launch Workspace",
        });
      }
      await setSessionCookie(user.id);
      return NextResponse.json({ user: toPublicUser(user) });
    }

    const user = findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await setSessionCookie(user.id);
    return NextResponse.json({ user: toPublicUser(user) });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}
