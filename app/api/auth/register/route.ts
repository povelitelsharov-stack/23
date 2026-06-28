import { NextRequest, NextResponse } from "next/server";
import { ensureSessionCookie, sanitizeUser } from "@/lib/auth/session";
import { createUserAccount } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : undefined;
  const rememberMe = Boolean(body?.rememberMe);

  if (!email || !username || !password) {
    return NextResponse.json({ error: "Email, username, and password are required." }, { status: 400 });
  }

  try {
    const user = await createUserAccount({ email, username, password, displayName });
    const response = NextResponse.json({ success: true, user: sanitizeUser(user) });
    ensureSessionCookie(response, user, rememberMe);
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Registration failed." }, { status: 400 });
  }
}
