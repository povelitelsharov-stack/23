import { NextRequest, NextResponse } from "next/server";
import { ensureSessionCookie, getServerAuthUser, sanitizeUser } from "@/lib/auth/session";
import { getUserById, getReviewsForUser, updateUserProfile } from "@/lib/db";
import { validateProfilePayload } from "@/lib/validation";
import type { UserProfile } from "@/types/user";

const guestProfile: UserProfile = {
  id: "guest",
  username: "guest",
  displayName: "Guest",
  role: "guest",
  rating: 0,
  trustScore: 0,
  worldIdVerified: false,
  createdAt: new Date().toISOString(),
};

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const authUser = await getServerAuthUser(request);
  const effectiveId = id === "me" ? authUser?.id : id;

  if (!effectiveId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (effectiveId === "guest") {
    return NextResponse.json({ user: guestProfile, reviews: [] });
  }

  const user = await getUserById(effectiveId);
  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const reviews = await getReviewsForUser(user.id);
  return NextResponse.json({ user: sanitizeUser(user), reviews });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const authUser = await getServerAuthUser(request);

  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (id !== "me" && id !== authUser.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const validation = validateProfilePayload(body);
  if (!validation.isValid || !validation.value) {
    return NextResponse.json({ error: "Validation failed", details: validation.errors }, { status: 422 });
  }

  const updates = Object.fromEntries(
    Object.entries(validation.value).filter(([, value]) => value !== undefined)
  ) as Partial<Pick<UserProfile, "displayName" | "bio" | "location" | "avatarUrl">>;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid profile fields provided." }, { status: 400 });
  }

  try {
    const updated = await updateUserProfile(authUser.id, updates);
    const response = NextResponse.json({ user: sanitizeUser(updated) });
    ensureSessionCookie(response, updated as UserProfile);
    return response;
  } catch (error) {
    return NextResponse.json({ error: "Unable to update profile" }, { status: 500 });
  }
}
