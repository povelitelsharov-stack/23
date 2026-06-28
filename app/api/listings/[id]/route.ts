import { NextRequest, NextResponse } from "next/server";
import { validateListingPayload } from "@/lib/validation";
import { getListingById, removeListing, updateListing } from "@/lib/db";
import { getServerAuthUser } from "@/lib/auth/session";
import { consumeRateLimit } from "@/lib/abuse";
import { canPerformAction } from "@/lib/security";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const item = await getListingById(id);
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(item);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const user = await getServerAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!canPerformAction(user.role, "listing", "update")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rateLimit = consumeRateLimit("listings", user.id);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many listing updates. Please try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const validation = validateListingPayload(body);
  if (!validation.isValid || !validation.value) {
    return NextResponse.json({ error: "Validation failed", details: validation.errors }, { status: 422 });
  }

  const existing = await getListingById(id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await updateListing(id, validation.value);
  return NextResponse.json(updated);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const user = await getServerAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!canPerformAction(user.role, "listing", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const existing = await getListingById(id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await removeListing(id);
  return NextResponse.json({ ok: true });
}
