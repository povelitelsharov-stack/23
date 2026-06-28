import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser } from "@/lib/auth/session";
import { createModerationReport } from "@/lib/db";
import { consumeRateLimit } from "@/lib/abuse";

export async function POST(request: NextRequest) {
  const actor = await getServerAuthUser(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rateLimit = consumeRateLimit("accountActions", actor.id);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many reports. Please try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const targetType = body.targetType;
  const targetId = body.targetId;
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const details = typeof body.details === "string" ? body.details.trim() : undefined;

  if (!["listing", "user", "message"].includes(targetType)) {
    return NextResponse.json({ error: "Invalid target type" }, { status: 400 });
  }

  if (!targetId || !reason) {
    return NextResponse.json({ error: "Target id and reason are required" }, { status: 400 });
  }

  const report = await createModerationReport({
    reporterId: actor.id,
    targetType,
    targetId,
    reason,
    details,
  });

  return NextResponse.json({ report }, { status: 201 });
}
