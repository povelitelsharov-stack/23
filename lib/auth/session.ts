import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { UserProfile } from "@/types/user";
import { getUserById } from "@/lib/db";

export const AUTH_COOKIE_NAME = "marketflow_session";
const AUTH_SECRET_FILE = path.join(process.cwd(), ".data", "auth-secret");

const getAuthSecret = (): string => {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret) {
    return envSecret;
  }

  try {
    fs.mkdirSync(path.dirname(AUTH_SECRET_FILE), { recursive: true });
    if (fs.existsSync(AUTH_SECRET_FILE)) {
      const existing = fs.readFileSync(AUTH_SECRET_FILE, "utf-8").trim();
      if (existing) {
        return existing;
      }
    }

    const secret = crypto.randomBytes(64).toString("hex");
    fs.writeFileSync(AUTH_SECRET_FILE, secret, "utf-8");
    return secret;
  } catch {
    return crypto.randomBytes(32).toString("hex");
  }
};

const AUTH_SECRET = getAuthSecret();
const SHORT_SESSION_TTL_MS = 1000 * 60 * 60; // 1 hour
const LONG_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const VALID_ROLES = new Set(["guest", "user", "seller", "moderator", "admin"]);

type PublicUser = Omit<UserProfile, "passwordHash">;

export const sanitizeUser = (user: UserProfile): PublicUser => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

const guestUser: UserProfile = {
  id: "guest",
  username: "guest",
  displayName: "Guest",
  role: "guest",
  rating: 0,
  trustScore: 0,
  worldIdVerified: false,
  createdAt: new Date().toISOString(),
};

const authenticatedUser: UserProfile = {
  id: "user-you",
  username: "you",
  displayName: "You",
  avatarUrl: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
  role: "user",
  rating: 4.9,
  trustScore: 100,
  worldIdVerified: false,
  createdAt: "2026-06-01T08:00:00.000Z",
};

type SessionPayload = {
  user: PublicUser;
  version: 1;
  iat: number;
  exp: number;
};

const createSignature = (value: string) =>
  crypto.createHmac("sha256", AUTH_SECRET).update(value).digest("base64url");

const encodeToken = (payload: SessionPayload) => {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const signature = createSignature(encoded);
  return `${encoded}.${signature}`;
};

const decodeToken = (token: string): SessionPayload | null => {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) {
    return null;
  }

  const expected = createSignature(encoded);
  if (signature.length !== expected.length) {
    return null;
  }

  try {
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return null;
    }
  } catch {
    return null;
  }

  try {
    const json = Buffer.from(encoded, "base64url").toString("utf-8");
    const payload = JSON.parse(json) as Partial<SessionPayload>;
    if (!payload || payload.version !== 1 || !payload.user || typeof payload.iat !== "number" || typeof payload.exp !== "number") {
      return null;
    }

    if (payload.exp <= Date.now()) {
      return null;
    }

    const user = payload.user;
    if (!user || typeof user.id !== "string" || !user.id.trim() || typeof user.role !== "string" || !VALID_ROLES.has(user.role)) {
      return null;
    }

    return payload as SessionPayload;
  } catch {
    return null;
  }
};

export const getServerAuthUserFromCookie = (cookieValue?: string): UserProfile | null => {
  if (!cookieValue) {
    return null;
  }

  const payload = decodeToken(cookieValue);
  return payload?.user ?? null;
};

export const getServerAuthUser = async (request: NextRequest): Promise<PublicUser | null> => {
  const cookieUser = getServerAuthUserFromCookie(request.cookies.get(AUTH_COOKIE_NAME)?.value);
  if (!cookieUser) {
    return null;
  }

  const dbUser = await getUserById(cookieUser.id);
  return dbUser ? sanitizeUser(dbUser) : null;
};

export const createSessionTokenForUser = (user: UserProfile, rememberMe = false): string => {
  const now = Date.now();
  const ttl = rememberMe ? LONG_SESSION_TTL_MS : SHORT_SESSION_TTL_MS;
  return encodeToken({
    user: sanitizeUser(user),
    version: 1,
    iat: now,
    exp: now + ttl,
  });
};

export const ensureSessionCookie = (response: NextResponse, user: UserProfile, rememberMe = false) => {
  const token = createSessionTokenForUser(user, rememberMe);
  const ttlSeconds = rememberMe ? LONG_SESSION_TTL_MS / 1000 : undefined;
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttlSeconds,
    expires: rememberMe ? new Date(Date.now() + LONG_SESSION_TTL_MS) : undefined,
  });
};

export const clearSessionCookie = (response: NextResponse) => {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    maxAge: 0,
    path: "/",
  });
};

export const getAuthenticatedUser = (): UserProfile => authenticatedUser;

export const getGuestUser = (): UserProfile => guestUser;
