import type { UserProfile } from "@/types/user";

export const getCurrentUser = (): UserProfile => ({
  id: "guest",
  username: "guest",
  displayName: "Guest",
  role: "guest",
  rating: 0,
  trustScore: 0,
  worldIdVerified: false,
  createdAt: new Date().toISOString(),
} as UserProfile);

export const setCurrentUser = (_user: UserProfile) => {
  // Intentionally left empty: authentication state is resolved from the backend session.
};
