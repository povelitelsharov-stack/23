import { supabase } from "@/services/supabase/client";
import type { Message, ConversationPreview } from "@/types/chat";

export const fetchConversationsForUser = async (userId: string) => {
  const { data, error } = await supabase
    .from("conversations")
    .select(
      `id, listing_id, listing_title, buyer_id, seller_id, last_message, last_activity, unread_count, status, profiles!inner(username, avatar_url)`
    )
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as Array<Record<string, unknown>>;

  return rows.map((item) => {
    const counterpart = Array.isArray(item.profiles) ? item.profiles[0] : null;

    return {
      id: String(item.id),
      listingId: String(item.listing_id),
      listingTitle: String(item.listing_title),
      buyerId: String(item.buyer_id),
      sellerId: String(item.seller_id),
      lastMessage: String(item.last_message ?? ""),
      lastActivity: String(item.last_activity),
      unreadCount: Number(item.unread_count ?? 0),
      status: String(item.status) as ConversationPreview["status"],
      counterpartId: userId === String(item.buyer_id) ? String(item.seller_id) : String(item.buyer_id),
      counterpartName: counterpart ? String(counterpart.username ?? "") : "",
      counterpartAvatarUrl: counterpart ? String(counterpart.avatar_url ?? "") : undefined,
    };
  });
};

export const fetchMessages = async (conversationId: string) => {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data as Message[];
};

export const sendMessage = async (conversationId: string, senderId: string, content: string) => {
  const sanitizedContent = content.trim().slice(0, 2000);

  const { data, error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: senderId,
    content: sanitizedContent,
    read: false,
  }).select("*").single();

  if (error) {
    throw error;
  }

  const { data: conversationData, error: conversationError } = await supabase
    .from("conversations")
    .select("unread_count")
    .eq("id", conversationId)
    .single();

  if (conversationError) {
    throw conversationError;
  }

  const currentUnreadCount = Number(conversationData?.unread_count ?? 0);

  const { error: updateError } = await supabase
    .from("conversations")
    .update({
      last_message: sanitizedContent,
      last_activity: new Date().toISOString(),
      unread_count: currentUnreadCount + 1,
    })
    .eq("id", conversationId);

  if (updateError) {
    throw updateError;
  }

  return data as Message;
};
