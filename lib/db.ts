import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { initialListings } from "@/data/listings";
import { initialUsers } from "@/data/users";
import type { Listing } from "@/types/listing";
import type { UserProfile } from "@/types/user";
import type { Review } from "@/types/review";
import type { Report, ModerationAction } from "@/types/moderation";
import type { Message } from "@/types/chat";

type StoredUser = UserProfile & { email?: string; passwordHash?: string };

type DatabaseSchema = {
  listings: Listing[];
  users: StoredUser[];
  reviews: Review[];
  reports: Report[];
  moderationActions: ModerationAction[];
  messages: Message[];
};

const DB_PATH = path.join(process.cwd(), ".data", "db.json");
const DB_TEMP_PATH = path.join(process.cwd(), ".data", "db.json.tmp");
const DB_BACKUP_PATH = path.join(process.cwd(), ".data", "db.json.bak");

const hashPassword = (password: string) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:$${salt}$${derived}`;
};

const verifyPassword = (password: string, storedHash?: string) => {
  if (!storedHash || !storedHash.startsWith("scrypt:")) {
    return false;
  }

  const [, salt, derived] = storedHash.split("$");
  if (!salt || !derived) {
    return false;
  }

  try {
    const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(derived));
  } catch {
    return false;
  }
};

const createDefaultDb = (): DatabaseSchema => ({
  listings: initialListings,
  users: initialUsers,
  reviews: [],
  reports: [],
  moderationActions: [],
  messages: [],
});

const normalizeDb = (value: unknown): DatabaseSchema => {
  const parsed = value && typeof value === "object" ? (value as Partial<DatabaseSchema>) : undefined;

  return {
    listings: Array.isArray(parsed?.listings) ? parsed.listings : initialListings,
    users: Array.isArray(parsed?.users) && parsed.users.length > 0 ? parsed.users : initialUsers,
    reviews: Array.isArray(parsed?.reviews) ? parsed.reviews : [],
    reports: Array.isArray(parsed?.reports) ? parsed.reports : [],
    moderationActions: Array.isArray(parsed?.moderationActions) ? parsed.moderationActions : [],
    messages: Array.isArray(parsed?.messages) ? parsed.messages : [],
  };
};

const ensureDb = async () => {
  try {
    await fs.mkdir(path.join(process.cwd(), ".data"), { recursive: true });

    try {
      await fs.access(DB_PATH);
    } catch {
      await fs.writeFile(DB_PATH, JSON.stringify(createDefaultDb(), null, 2), "utf-8");
      return;
    }

    const raw = await fs.readFile(DB_PATH, "utf-8");
    let parsed: unknown = null;

    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }

    const normalized = normalizeDb(parsed);
    await fs.writeFile(DB_PATH, JSON.stringify(normalized, null, 2), "utf-8");
  } catch (err) {
    throw new Error(`Unable to initialize database file: ${String(err)}`);
  }
};

const readDb = async (): Promise<DatabaseSchema> => {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, "utf-8");
  let parsed: unknown = null;

  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }

  return normalizeDb(parsed);
};

const writeDb = async (data: DatabaseSchema) => {
  await ensureDb();
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
};

export const getAllListings = async (includeRemoved = false): Promise<Listing[]> => {
  const db = await readDb();
  if (includeRemoved) {
    return db.listings;
  }
  return db.listings.filter((listing) => listing.status !== "removed");
};

export const getListingById = async (id: string): Promise<Listing | undefined> => {
  const db = await readDb();
  return db.listings.find((listing) => listing.id === id && listing.status !== "removed");
};

export const createListing = async (listing: Listing): Promise<Listing> => {
  const db = await readDb();
  db.listings.unshift(listing);
  await writeDb(db);
  return listing;
};

export const updateListing = async (id: string, payload: Partial<Listing>): Promise<Listing> => {
  const db = await readDb();
  const index = db.listings.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error("Listing not found");
  }
  const existing = db.listings[index];
  if (existing.status === "removed") {
    throw new Error("Cannot update a removed listing");
  }
  const updated = { ...existing, ...payload, updatedAt: new Date().toISOString() };
  db.listings[index] = updated;
  await writeDb(db);
  return updated;
};

export const removeListing = async (id: string): Promise<void> => {
  const db = await readDb();
  const index = db.listings.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error("Listing not found");
  }
  db.listings[index] = { ...db.listings[index], status: "removed", updatedAt: new Date().toISOString() };
  await writeDb(db);
};

export const getUserById = async (id: string): Promise<StoredUser | undefined> => {
  const db = await readDb();
  return db.users.find((user) => user.id === id);
};

export const getUserByEmail = async (email: string): Promise<StoredUser | undefined> => {
  const db = await readDb();
  return db.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
};

export const getUserByUsername = async (username: string): Promise<StoredUser | undefined> => {
  const db = await readDb();
  return db.users.find((user) => user.username.toLowerCase() === username.toLowerCase());
};

export const authenticateUser = async (emailOrUsername: string, password: string): Promise<StoredUser | null> => {
  const db = await readDb();
  const candidate = db.users.find(
    (user) => user.email?.toLowerCase() === emailOrUsername.toLowerCase() || user.username.toLowerCase() === emailOrUsername.toLowerCase()
  );

  if (!candidate || !verifyPassword(password, candidate.passwordHash)) {
    return null;
  }

  return candidate;
};

export const createUserAccount = async (input: {
  email: string;
  username: string;
  password: string;
  displayName?: string;
}): Promise<StoredUser> => {
  const db = await readDb();

  const email = input.email.trim().toLowerCase();
  const username = input.username.trim().toLowerCase();
  const displayName = input.displayName?.trim() || username;

  if (!email || !username || !input.password) {
    throw new Error("Email, username, and password are required.");
  }

  const existingEmail = await getUserByEmail(email);
  const existingUsername = await getUserByUsername(username);
  if (existingEmail || existingUsername) {
    throw new Error("That email or username is already in use.");
  }

  const nextUser: StoredUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    username,
    email,
    displayName,
    role: "user",
    rating: 5,
    trustScore: 100,
    worldIdVerified: false,
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(input.password),
  };

  db.users.unshift(nextUser);
  await writeDb(db);
  return nextUser;
};

export const updateUserProfile = async (
  id: string,
  updates: Partial<Pick<UserProfile, "displayName" | "bio" | "location" | "avatarUrl">>
): Promise<UserProfile> => {
  const db = await readDb();
  const index = db.users.findIndex((user) => user.id === id);
  if (index === -1) {
    throw new Error("User not found");
  }

  const existing = db.users[index];
  const updated: UserProfile = {
    ...existing,
    ...updates,
    displayName: updates.displayName ?? existing.displayName,
    bio: updates.bio ?? existing.bio,
    location: updates.location ?? existing.location,
    avatarUrl: updates.avatarUrl ?? existing.avatarUrl,
  };

  db.users[index] = updated;
  await writeDb(db);
  return updated;
};

export const getAllUsers = async (): Promise<UserProfile[]> => {
  const db = await readDb();
  return db.users;
};

export const getReviewsForUser = async (userId: string): Promise<Review[]> => {
  const db = await readDb();
  return db.reviews.filter((review) => review.reviewedUserId === userId);
};

export const createReviewForUser = async (
  reviewedUserId: string,
  review: Omit<Review, "id" | "reviewedUserId">
): Promise<Review> => {
  const db = await readDb();
  const nextReview: Review = {
    ...review,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    reviewedUserId,
  };
  db.reviews.unshift(nextReview);
  await writeDb(db);
  return nextReview;
};

export const updateUserRating = async (userId: string, reviews: Review[]): Promise<UserProfile> => {
  const db = await readDb();
  const userIndex = db.users.findIndex((user) => user.id === userId);
  if (userIndex === -1) {
    throw new Error("User not found");
  }

  const relevantReviews = reviews.filter((review) => review.reviewedUserId === userId);
  const averageRating = relevantReviews.length
    ? relevantReviews.reduce((sum, review) => sum + review.rating, 0) / relevantReviews.length
    : db.users[userIndex].rating;

  const updatedUser = {
    ...db.users[userIndex],
    rating: Number(averageRating.toFixed(1)),
  };

  db.users[userIndex] = updatedUser;
  await writeDb(db);
  return updatedUser;
};

export const createModerationReport = async (report: Omit<Report, "id" | "status" | "createdAt">): Promise<Report> => {
  const db = await readDb();
  const nextReport: Report = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    ...report,
  };
  db.reports.unshift(nextReport);
  await writeDb(db);
  return nextReport;
};

export const createModerationAction = async (action: Omit<ModerationAction, "id" | "createdAt">): Promise<ModerationAction> => {
  const db = await readDb();
  const nextAction: ModerationAction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
    ...action,
  };
  db.moderationActions.unshift(nextAction);
  await writeDb(db);
  return nextAction;
};

export const createMessageRecord = async (message: Omit<Message, "id" | "createdAt" | "read">): Promise<Message> => {
  const db = await readDb();
  const nextMessage: Message = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
    read: false,
    ...message,
  };
  db.messages.unshift(nextMessage);
  await writeDb(db);
  return nextMessage;
};

export const getMessagesForConversation = async (conversationId: string): Promise<Message[]> => {
  const db = await readDb();
  return db.messages.filter((message) => message.conversationId === conversationId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
};

export const getUnreadNotificationsForUser = async (userId: string) => {
  const db = await readDb();
  const unreadByConversation = new Map<string, { listingId: string; listingTitle: string; senderId: string; senderName: string; unreadCount: number; lastMessage: Message }>();

  const listingsById = new Map(db.listings.map((listing) => [listing.id, listing]));
  const usersById = new Map(db.users.map((user) => [user.id, user]));
  const conversationParticipants = new Map<string, boolean>();

  for (const message of db.messages) {
    if (message.read || message.senderId === userId) {
      continue;
    }

    const listing = listingsById.get(message.conversationId);
    if (!listing) {
      continue;
    }

    const participantKey = `${message.conversationId}:${userId}`;
    if (!conversationParticipants.has(participantKey)) {
      const isParticipant = listing.ownerId === userId || db.messages.some((msg) => msg.conversationId === listing.id && msg.senderId === userId);
      conversationParticipants.set(participantKey, isParticipant);
    }

    if (!conversationParticipants.get(participantKey)) {
      continue;
    }

    const existing = unreadByConversation.get(message.conversationId);
    const sender = usersById.get(message.senderId);
    const senderName = sender ? sender.displayName || sender.username : "Someone";

    if (!existing) {
      unreadByConversation.set(message.conversationId, {
        listingId: listing.id,
        listingTitle: listing.title,
        senderId: message.senderId,
        senderName,
        unreadCount: 1,
        lastMessage: message,
      });
      continue;
    }

    existing.unreadCount += 1;
    if (message.createdAt > existing.lastMessage.createdAt) {
      existing.lastMessage = message;
      existing.senderId = message.senderId;
      existing.senderName = senderName;
    }
  }

  return Array.from(unreadByConversation.entries()).map(([conversationId, item]) => ({
    conversationId,
    listingId: item.listingId,
    listingTitle: item.listingTitle,
    senderId: item.senderId,
    senderName: item.senderName,
    unreadCount: item.unreadCount,
    excerpt: item.lastMessage.content,
    lastActivity: item.lastMessage.createdAt,
  }));
};

export const markConversationMessagesAsRead = async (conversationId: string, userId: string): Promise<void> => {
  const db = await readDb();
  let updated = false;

  db.messages = db.messages.map((message) => {
    if (message.conversationId === conversationId && !message.read && message.senderId !== userId) {
      updated = true;
      return { ...message, read: true };
    }
    return message;
  });

  if (updated) {
    await writeDb(db);
  }
};
