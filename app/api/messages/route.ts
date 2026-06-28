import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser } from "@/lib/auth/session";
import { consumeRateLimit, analyzeSpamSignals } from "@/lib/abuse";
import { createMessageRecord, getMessagesForConversation } from "@/lib/db";
import { canPerformAction } from "@/lib/security";

export async function POST(request: NextRequest) {
  const actor = await getServerAuthUser(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!canPerformAction(actor.role, "message", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const conversationId = typeof body.conversationId === "string" ? body.conversationId.trim() : "";
  const senderId = typeof body.senderId === "string" ? body.senderId.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";

  if (!conversationId || !senderId || !content) {
    return NextResponse.json({ error: "Conversation id, sender, and content are required" }, { status: 400 });
  }

  if (senderId !== actor.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rateLimit = consumeRateLimit("messages", actor.id);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many messages. Please slow down." }, { status: 429 });
  }

  const recentMessages = await getMessagesForConversation(conversationId);
  const senderMessages = recentMessages.filter((message) => message.senderId === senderId);
  const repeated = senderMessages.some((message) => message.content.toLowerCase() === content.toLowerCase());
  const lastMessage = senderMessages[senderMessages.length - 1];
  const rapid = Boolean(lastMessage && Date.now() - new Date(lastMessage.createdAt).getTime() < 5000);
  const spamSignals = analyzeSpamSignals({ text: content, repeated, rapid });
  if (spamSignals.length > 0) {
    return NextResponse.json({ error: "Suspicious message detected" }, { status: 400 });
  }

  const message = await createMessageRecord({
    conversationId,
    senderId,
    content,
  });

  return NextResponse.json({ message }, { status: 201 });
}
