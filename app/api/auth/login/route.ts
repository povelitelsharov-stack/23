import { NextRequest, NextResponse } from "next/server";
import { ensureSessionCookie, sanitizeUser } from "@/lib/auth/session";
import { authenticateUser } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const emailOrUsername = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const rememberMe = Boolean(body?.rememberMe);

  if (!emailOrUsername || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const user = await authenticateUser(emailOrUsername, password);
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const response = NextResponse.json({ success: true, user: sanitizeUser(user) });
  ensureSessionCookie(response, user, rememberMe);
  return response;
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
