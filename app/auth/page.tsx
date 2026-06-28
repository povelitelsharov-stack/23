"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Button } from "@/components/Button";
import { useAuth } from "@/hooks/useAuth";

export default function AuthPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [returnTo, setReturnTo] = useState("/");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    if (!next || !next.startsWith("/") || next.startsWith("//")) {
      setReturnTo("/");
      return;
    }
    setReturnTo(next);
  }, []);

  const title = useMemo(() => (mode === "login" ? "Sign in to Marketflow" : "Create your account"), [mode]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password, rememberMe);
      } else {
        await register({ email, username, password, displayName, rememberMe });
      }
      window.location.assign(returnTo);
      return;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />
      <main className="mx-auto flex max-w-5xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-xl rounded-[32px] border border-white/10 bg-[#0d111a] p-8 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Authentication</p>
              <h1 className="mt-2 text-2xl font-semibold text-white">{title}</h1>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300">
              {mode === "login" ? "Existing account" : "New account"}
            </div>
          </div>

          {error ? <div className="mb-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div> : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-sm text-slate-300">
              Email
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                required
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
              />
            </label>

            {mode === "register" ? (
              <>
                <label className="block text-sm text-slate-300">
                  Username
                  <input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    type="text"
                    required
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  Display name
                  <input
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    type="text"
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
                  />
                </label>
              </>
            ) : null}

            <label className="block text-sm text-slate-300">
              Password
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                required
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
              />
            </label>

            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 rounded border-white/10 bg-[#0b0f18] text-violet-500 focus:ring-violet-400"
              />
              Remember me
            </label>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
            <button type="button" className="hover:text-white" onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
            </button>
            <button type="button" className="hover:text-white" onClick={() => router.push("/")}>
              Continue as guest
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
