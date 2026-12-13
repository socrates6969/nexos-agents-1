import { NextResponse } from "next/server";
import { createUserAccount, setSessionCookie, toPublicUser } from "@/lib/auth-server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const name = String(body.name || "").trim();
    const orgName = String(body.orgName || "").trim();

    if (!email.includes("@") || password.length < 6) {
      return NextResponse.json(
        { error: "Please provide a valid email and a password of at least 6 characters." },
        { status: 400 }
      );
    }

    const user = createUserAccount({ email, password, name, orgName });
    await setSessionCookie(user.id);
    return NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Signup failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
