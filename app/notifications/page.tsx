import Link from "next/link";
import { Header } from "@/components/Header";
import { getServerAuthUserFromCookie, AUTH_COOKIE_NAME } from "@/lib/auth/session";
import { getUnreadNotificationsForUser } from "@/lib/db";
import { cookies } from "next/headers";

export default async function NotificationsPage() {
  const cookiesStore = await cookies();
  const authUser = getServerAuthUserFromCookie(cookiesStore.get(AUTH_COOKIE_NAME)?.value);
  if (!authUser) {
    return (
      <div className="min-h-screen bg-[#07080d] text-slate-100">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-[32px] border border-white/10 bg-[#0d111a] p-8 text-center">
            <p className="text-xl font-semibold text-white">Please sign in to view your notifications.</p>
            <Link href="/auth" className="mt-6 inline-flex rounded-2xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white">
              Sign in
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const notifications = await getUnreadNotificationsForUser(authUser.id);

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-[32px] border border-white/10 bg-[#0d111a] p-8 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Notifications</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Recent messages</h1>
          <p className="mt-2 text-sm text-slate-400">Tap a chat notification to open the conversation.</p>
        </div>

        <div className="space-y-4">
          {notifications.length === 0 ? (
            <div className="rounded-[28px] border border-white/10 bg-[#0b0f18] p-8 text-center text-slate-300">
              <p className="text-lg font-semibold text-white">No new notifications</p>
              <p className="mt-2 text-sm text-slate-400">Your messages will appear here when someone contacts you.</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <Link
                key={notification.conversationId}
                href={`/chat/${notification.conversationId}`}
                className="block rounded-[28px] border border-white/10 bg-[#0b0f18] p-6 transition duration-200 hover:border-white/20 hover:bg-white/5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.28em] text-slate-500">{notification.senderName}</p>
                    <h2 className="mt-2 text-xl font-semibold text-white">{notification.listingTitle}</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{notification.excerpt}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="rounded-full bg-violet-500/15 px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-violet-200">
                      {notification.unreadCount} unread
                    </div>
                    <p className="mt-3 text-xs text-slate-500">{new Date(notification.lastActivity).toLocaleString()}</p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
