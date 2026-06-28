import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/services/supabase/client";

export type SessionUser = {
  id: string;
  email?: string;
  username?: string;
  role: string;
  worldIdVerified: boolean;
};

export const signUpWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    throw error;
  }

  return data;
};

export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    throw error;
  }

  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getSessionUser = async (): Promise<SessionUser | null> => {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  if (!session) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email ?? undefined,
    username: session.user.user_metadata?.username,
    role: session.user.user_metadata?.role ?? "user",
    worldIdVerified: Boolean(session.user.user_metadata?.worldIdVerified),
  };
};

export const verifyWorldIdSession = async (session: Session) => {
  return {
    id: session.user.id,
    email: session.user.email ?? undefined,
    role: session.user.user_metadata?.role ?? "user",
    worldIdVerified: Boolean(session.user.user_metadata?.worldIdVerified),
  };
};
