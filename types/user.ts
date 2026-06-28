export type UserRole = "guest" | "user" | "seller" | "moderator" | "admin";

export type UserProfile = {
  id: string;
  username: string;
  email?: string;
  displayName: string;
  avatarUrl?: string;
  role: UserRole;
  rating: number;
  trustScore: number;
  bio?: string;
  location?: string;
  worldIdVerified: boolean;
  createdAt: string;
  passwordHash?: string;
};
