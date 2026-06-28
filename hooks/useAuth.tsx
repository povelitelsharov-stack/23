"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { UserProfile } from "@/types/user";

type AuthContextValue = {
  user: UserProfile | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<UserProfile>;
  register: (input: { email: string; username: string; password: string; displayName?: string; rememberMe?: boolean }) => Promise<UserProfile>;
  logout: () => Promise<void>;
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

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshRequestIdRef = useRef(0);

  const refreshUser = useCallback(async () => {
    const requestId = ++refreshRequestIdRef.current;
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/session", { credentials: "same-origin" });
      const data = await res.json();
      if (requestId !== refreshRequestIdRef.current) {
        return;
      }

      if (res.ok && data?.user) {
        setUser(data.user as UserProfile);
      } else {
        setUser(null);
      }
    } catch {
      if (requestId === refreshRequestIdRef.current) {
        setUser(null);
      }
    } finally {
      if (requestId === refreshRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe = false) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ email, password, rememberMe }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.user) {
      throw new Error(data?.error || "Login failed.");
    }

    setUser(data.user as UserProfile);
    return data.user as UserProfile;
  }, []);

  const register = useCallback(async (input: { email: string; username: string; password: string; displayName?: string; rememberMe?: boolean }) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(input),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.user) {
      throw new Error(data?.error || "Registration failed.");
    }

    setUser(data.user as UserProfile);
    return data.user as UserProfile;
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    setUser(null);
  }, []);

  useEffect(() => {
    let mounted = true;
    refreshUser().then(() => {
      if (!mounted) return;
    });
    return () => {
      mounted = false;
    };
  }, [refreshUser]);

  const value = useMemo(() => ({ user, isLoading, refreshUser, setUser, login, register, logout }), [user, isLoading, refreshUser, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
