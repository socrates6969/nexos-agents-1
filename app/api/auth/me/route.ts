import { NextResponse } from "next/server";
import { getSessionUser, toPublicUser } from "@/lib/auth-server";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, user: toPublicUser(user) }, { status: 200 });
}
