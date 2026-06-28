export type ConversationStatus = "active" | "archived";

export type ConversationPreview = {
  id: string;
  listingId: string;
  listingTitle: string;
  buyerId: string;
  sellerId: string;
  counterpartId: string;
  counterpartName: string;
  counterpartAvatarUrl?: string;
  lastMessage: string;
  lastActivity: string;
  unreadCount: number;
  status: ConversationStatus;
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  read: boolean;
};
