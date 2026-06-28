import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser } from "@/lib/auth/session";
import { createReviewForUser, getUserById, getReviewsForUser, updateUserRating } from "@/lib/db";
import { consumeRateLimit, analyzeSpamSignals } from "@/lib/abuse";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const author = await getServerAuthUser(request);
  if (!author) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const targetUser = await getUserById(id);
  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (targetUser.id === author.id) {
    return NextResponse.json({ error: "Cannot review yourself" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body.rating !== "number") {
    return NextResponse.json({ error: "Rating and comment are required" }, { status: 400 });
  }

  const rateLimit = consumeRateLimit("accountActions", author.id);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Please wait before posting another review." }, { status: 429 });
  }

  const spamSignals = analyzeSpamSignals({
    text: typeof body.comment === "string" ? body.comment : "",
    repeated: typeof body.comment === "string" && body.comment.trim().length > 0 && body.comment.trim().toLowerCase().repeat(2).length > 0,
    rapid: true,
  });

  if (spamSignals.length > 0) {
    return NextResponse.json({ error: "Suspicious review detected" }, { status: 400 });
  }

  const review = await createReviewForUser(targetUser.id, {
    reviewerId: author.id,
    reviewerName: author.displayName || author.username,
    rating: Math.min(5, Math.max(1, body.rating)),
    comment: typeof body.comment === "string" ? body.comment.trim() : undefined,
    createdAt: new Date().toISOString(),
  });

  const reviews = await getReviewsForUser(targetUser.id);
  const updatedUser = await updateUserRating(targetUser.id, reviews);

  return NextResponse.json({ reviews, user: updatedUser });
}
