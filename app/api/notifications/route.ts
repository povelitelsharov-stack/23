import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser } from "@/lib/auth/session";
import { getUnreadNotificationsForUser } from "@/lib/db";

export async function GET(request: NextRequest) {
  const actor = await getServerAuthUser(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const notifications = await getUnreadNotificationsForUser(actor.id);
  return NextResponse.json({ notifications });
}
