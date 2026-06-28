import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser, sanitizeUser } from "@/lib/auth/session";
import { getUserById } from "@/lib/db";

export async function GET(request: NextRequest) {
  const tokenUser = await getServerAuthUser(request);
  if (!tokenUser) {
    return NextResponse.json({ user: null });
  }

  const dbUser = await getUserById(tokenUser.id);
  return NextResponse.json({ user: dbUser ? sanitizeUser(dbUser) : null });
}
