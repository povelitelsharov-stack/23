"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { useAuth } from "@/hooks/useAuth";

export const Header = () => {
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    const loadNotifications = async () => {
      if (!user || user.role === "guest") {
        if (mounted) setUnreadCount(0);
        return;
      }

      try {
        const res = await fetch("/api/notifications", { credentials: "same-origin" });
        const data = await res.json().catch(() => null);
        if (!mounted) return;
        const notifications = Array.isArray(data?.notifications) ? data.notifications : [];
        setUnreadCount(
          notifications.reduce(
            (sum: number, item: { unreadCount?: number | string }) => sum + (Number(item.unreadCount) || 0),
            0
          )
        );
      } catch {
        if (mounted) setUnreadCount(0);
      }
    };

    loadNotifications();
    return () => {
      mounted = false;
    };
  }, [user]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#08090f]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 text-white">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/15 text-lg font-bold text-violet-300 shadow-[0_20px_80px_-60px_rgba(124,58,237,0.6)]">
            M
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-400">Marketflow</p>
            <p className="text-sm text-slate-300">Peer-to-peer marketplace</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/create"
            className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition duration-200 hover:border-white/20 hover:bg-white/10"
          >
            Sell
          </Link>
          {user ? (
            <>
              <Link
                href="/notifications"
                className="relative inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition duration-200 hover:border-white/20 hover:bg-white/10"
              >
                <span className="text-lg">🔔</span>
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
              </Link>
              <Link
                href={`/profile/${user.id}`}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition duration-200 hover:border-white/20 hover:bg-white/10"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/15 text-sm font-semibold text-violet-200">
                  👤
                </span>
                {user.displayName || user.username}
              </Link>
            </>
          ) : (
            <Link href="/auth" className="rounded-2xl bg-violet-500 px-3 py-2 text-sm font-semibold text-white">
              Sign in
            </Link>
          )}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href="/notifications"
                className="relative inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition duration-200 hover:border-white/20 hover:bg-white/10"
              >
                <span className="text-lg">🔔</span>
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
              </Link>
              <Link
                href={`/profile/${user.id}`}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition duration-200 hover:border-white/20 hover:bg-white/10"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/15 text-sm font-semibold text-violet-200">
                  👤
                </span>
                {user.displayName || user.username}
              </Link>
              <button type="button" onClick={() => logout()} className="text-sm font-medium text-slate-300 hover:text-white">
                Logout
              </button>
            </>
          ) : (
            <Link href="/auth" className="rounded-2xl bg-violet-500 px-3 py-2 text-sm font-semibold text-white">
              Sign in / Register
            </Link>
          )}
          <Link href="/create" className="text-sm font-medium text-slate-300 hover:text-white">
            Sell something
          </Link>
          <Link href="/create">
            <Button variant="primary">Create listing</Button>
          </Link>
        </div>
      </div>
    </header>
  );
};
