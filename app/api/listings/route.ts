import { NextRequest, NextResponse } from "next/server";
import { validateListingPayload } from "@/lib/validation";
import { createListing, getAllListings } from "@/lib/db";
import { getServerAuthUser } from "@/lib/auth/session";
import { generateListingId } from "@/lib/listing-service";
import { consumeRateLimit } from "@/lib/abuse";
import { canPerformAction } from "@/lib/security";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const ownerId = url.searchParams.get("ownerId");
  const listings = await getAllListings();

  if (ownerId) {
    return NextResponse.json(listings.filter((listing) => listing.ownerId === ownerId));
  }

  return NextResponse.json(listings);
}

export async function POST(request: NextRequest) {
  const user = await getServerAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!canPerformAction(user.role, "listing", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rateLimit = consumeRateLimit("listings", user.id);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many listings created. Please try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const validation = validateListingPayload(body);
  if (!validation.isValid || !validation.value) {
    return NextResponse.json({ error: "Validation failed", details: validation.errors }, { status: 422 });
  }

  const now = new Date().toISOString();
  const newListing = {
    id: generateListingId(),
    createdAt: now,
    updatedAt: now,
    ownerId: user.id,
    sellerName: user.displayName || user.username,
    sellerRating: user.rating,
    status: "active" as const,
    ...validation.value,
  };

  const created = await createListing(newListing as any);
  return NextResponse.json(created, { status: 201 });
}
